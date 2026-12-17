class AnazhRealm_gelaende_boden {
    // ===== ATLAS · Gelaende/boden — Welt-Genese · Genesis-Platz · Boden-Sicht · Hang und Fels · Stufen-Kette · Höhe =====
    // DER GEZEICHNETE BODEN AM WELT-PUNKT (K07, der Chunk-Rand): je Punkt die OBERSTE tragende Fläche aller Meshe, die dort
    // zeichnen — das Gesetz der Boden-Karte (`_bodenKarteAusMesh`) über die Chunk-Naht hinweg. Am unteren Rand jedes Chunks
    // (je Achse ein halber Zellen-Schritt, 0,9 m) zeichnet das Mesh des NACHBARN (Surface-Nets: die Fläche zwischen seiner
    // letzten und der ersten eigenen Zelle gehört ihm); die Karte des Eigners ist dort leer oder trägt nur, was er darunter
    // zeichnet (einen Höhlen-Boden 60 m tiefer), und die Naht der Meshe liegt zwischen zwei Punkten des Rasters. Darum nimmt
    // jede Ecke der Raster-Zelle das Maximum aus Eigner und unteren Nachbarn: die Karten einer Stufe tasten dasselbe Raster der
    // Welt ab (Ursprung Chunk − Schritt, Abstand Schritt/Teilung, der Chunk ein Vielfaches davon), ihr Saum reicht zwei Schritte
    // herüber. Vorher las der Stand-Leser nur die Karte des Eigners und fiel im Streifen auf den Träger: 4,9 % der Fläche, ein
    // Netz aus 0,9-m-Streifen, auf dem Pfoten und Füße auf der Höhe des Leibs standen (am 30°-Hang 86 von 869 Stand-Pfoten im
    // Trab 12–22 cm über dem Boden, ein stehender Wolf hangauf mit den Hinterpfoten 0,40 m — gate:koerper-stand K6). null ohne
    // Karte (fern, ungebaut) oder ohne Boden an einer Ecke. DER EINE LESER DES GEZEICHNETEN BODENS (K21): Stand-Leser, Nah-Wiese
    // (Fuß, Hang, Grün) und Nah-Streu (Fuß, Hang) lesen nur ihn — bis K21 lasen Wiese und Streu nur die Karte des Eigners, im
    // Rand-Streifen fiel kaum ein Büschel (Dichte 0,11 gegen 1,31 je m², gate:koerper-stand K7). `aus` (optional) trägt das Grün
    // (0…1) des Gesetzes am gezeichneten Boden (`_bodenGruenAt`, mit dem Belag der Wege-Karte — nie das Grün der Karte einer
    // Stufe, w28-pop-treue); welche Karten ein Rechteck liest, nennt `_bodenSichtChunks`.
    // `stufe` (optional, 0…1) legt das Stufen-Gewicht fest, statt es am Auge zu messen: die Enden des Geomorphs, Lage (0) und
    // Ziel (1), zwischen denen der Fuß der Streu dem Auge folgt (`_streuFuss`).
    _bodenSichtAt(x, z, aus, stufe) {
        const vc = this.state.voxelChunks;
        if (!vc) return null;
        const span = this._voxelChunkConfig(0).span;
        const cx = Math.floor(x / span);
        const cz = Math.floor(z / span);
        const e = vc.get(`${cx},${cz}`);
        const lod = e ? e.lod || 0 : 0;
        const cfg = this._voxelChunkConfig(lod);
        const T = AnazhRealm.BODEN_KARTE_TEILUNG;
        const h = cfg.step / T;
        const gx = Math.floor(x / h);
        const gz = Math.floor(z / h);
        // DIE STUFEN-NAHT (K51, w28-pop-treue): JEDE Ecke der Raster-Zelle des Eigners nimmt die oberste Fläche ALLER Karten, die dort
        // zeichnen (`_bodenFlaeche`) — die Karten der Stufe des Eigners an ihrem Rasterpunkt, ein unterer Nachbar einer anderen Stufe an
        // DEMSELBEN Welt-Punkt (`_bodenKarteEcke`: die Raster der Stufen liegen ineinander). Bis K51 las der Leser über die
        // Stufen-Grenze nichts (gate:koerper-stand K6: 346 von 772 Punkten mehr als 25 cm neben dem gezeichneten Boden, Pfoten 24 cm);
        // bis w28-pop-treue trug der Nachbar seine Fläche nur am Punkt bei, bilinear in SEINEM Raster: dort, wo die beiden Netze sich
        // treffen, liegt die Zelle jeder Karte halb jenseits ihres Netzes — der Leser antwortete null, wo der Boden gezeichnet ist (die
        // Naht 1/0 bei 1,8–2,7 m, 2/1 bei 3,6–5,4 m, 1/2 bei 1,8–2,7 m im Eigner; 144 Nähte der Mess-Wiese). Am Wechsel einer Stufe fiel
        // und kam dort je Kachel der Ferne ein Büschel der Nah-Wiese (gate:pop „DER WURF DER STUFE“: 6 Büschel in 96 Kacheln, 526
        // Pop-Pixel). Die Karten der Lesung stehen im Satz `_bodenKarten` (ohne Zuteilung je Lesung): je Karte ihre Höhen, ihre
        // Stufe, ihre Kante und der Versatz ihres Rasters gegen das der Welt, dazu DER GEOMORPH DER STUFE (K51-2: im Übergangs-Band
        // zeichnet der Stoff zwischen der Karte der Lage und der des Ziels, `_bodenStufeMisch`) — ihn fragt erst die Karte, die
        // am Rasterpunkt trägt (`_bodenFlaeche`; der Punkt der Lesung steht am Satz).
        // DIE LESUNG KOSTET, WAS SIE LIEST: je Ecke EIN Gang über die Karten, der Geomorph je tragender Karte einmal, der Hang
        // des Grüns aus den vier Ecken derselben Zelle. Bis hier fragte jede Lesung jede der vier Karten nach ihrem Geomorph, je
        // Ecke und Karte ein eigenes Glied, und das Grün las für seinen Hang vier weitere Punkte: 175 Rufe je Punkt des EINEN
        // Stoff-Lesers (`_kontaktStoffAt`), die Zündung einer Zelle des Brands 1 347 Einheiten bei 12 brennenden (gate:stand-takt
        // BRAND-ZELLEN, Soll ≤ 64 je Zelle).
        const K = this._bodenKarten || (this._bodenKarten = [{}, {}, {}, {}]);
        [K.x, K.z, K.stufe] = [x, z, stufe];
        let n = 0;
        for (let q = 0; q < 4; q++) {
            const ax = cx - (q & 1);
            const az = cz - (q >> 1);
            const E = q === 0 ? e : vc.get(`${ax},${az}`);
            if (!E || !E.surfMap) continue;
            const el = E.lod || 0;
            const ce = el === lod ? cfg : this._voxelChunkConfig(el);
            const k = K[n++];
            k.m = E.surfMap;
            k.el = el;
            k.M = T * (ce.dim + 3) + 1;
            k.i0 = T - ax * ce.dim * T;
            k.j0 = T - az * ce.dim * T;
            [k.E, k.ax, k.az, k.st] = [E, ax, az, undefined];
        }
        let a = this._bodenFlaeche(n, gx, gz, lod),
            b = this._bodenFlaeche(n, gx + 1, gz, lod),
            c = this._bodenFlaeche(n, gx, gz + 1, lod),
            d = this._bodenFlaeche(n, gx + 1, gz + 1, lod);
        // DIE FUGE DER NETZE (w28-pop-treue): wo ein feines Netz an die Rand-Ecke eines groben stößt, klafft zwischen ihnen ein
        // Splitter (Mess-Wiese: 1–12 cm an 5 Ecken von 81 Chunks) — der Rasterpunkt in ihm trägt keine Karte. Trägt GENAU EINE Ecke
        // der Zelle nicht, liest die Zelle die Ebene ihrer drei tragenden Ecken; vorher fiel die ganze Zelle (3,2 m² in Stufe 2).
        // Tragen ZWEI Ecken EINER Kante nicht (der Riss läuft längs der Raster-Linie — gate:koerper-stand K6b: 59 Punkte in zwei
        // Zellen an einem 30-cm-Riss), setzt die Zelle die Ebene der Nachbar-Zelle hinter ihrer tragenden Kante fort (je Ecke
        // 2 · Kante − Nachbar); trägt auch die nicht, fehlt die Diagonale oder fehlen drei, bleibt die Zelle leer.
        const luecken =
            (a > -Infinity ? 0 : 1) + (b > -Infinity ? 0 : 1) + (c > -Infinity ? 0 : 1) + (d > -Infinity ? 0 : 1);
        let traegt = luecken <= 1;
        if (luecken === 1) {
            if (!(a > -Infinity)) a = b + c - d;
            else if (!(b > -Infinity)) b = a + d - c;
            else if (!(c > -Infinity)) c = a + d - b;
            else d = b + c - a;
        } else if (luecken === 2) {
            const F = (i, j) => this._bodenFlaeche(n, gx + i, gz + j, lod);
            const [A, B, C, D] = [a > -Infinity, b > -Infinity, c > -Infinity, d > -Infinity];
            // die zwei tragenden Ecken und ihre Nachbarn hinter der tragenden Kante
            const k =
                A && C ? [a, c, F(-1, 0), F(-1, 1)]
                : B && D ? [b, d, F(2, 0), F(2, 1)]
                : A && B ? [a, b, F(0, -1), F(1, -1)]
                : C && D ? [c, d, F(0, 2), F(1, 2)]
                : null; // prettier-ignore
            if (k && k[2] > -Infinity && k[3] > -Infinity) {
                const [u, v] = [2 * k[0] - k[2], 2 * k[1] - k[3]];
                if (A && C) [b, d] = [u, v];
                else if (B && D) [a, c] = [u, v];
                else if (A && B) [c, d] = [u, v];
                else [a, b] = [u, v];
                traegt = true;
            }
        }
        const fu = x / h - gx;
        const fv = z / h - gz;
        let y = traegt ? (a * (1 - fu) + b * fu) * (1 - fv) + (c * (1 - fu) + d * fu) * fv : -Infinity;
        // DIE SÄULE, DIE KEIN NETZ TRÄGT (`_saeuleVorlaeufig`): bis zum Neubau ihrer Chunks ist ihre Krone der gezeichnete Boden
        // über ihrem Grundriss (ohne Grün, `_bodenGruenAt`) — der Fuß auf dem Block, der Block auf dem Dachboden
        const S = this.state.saeulenVorlaeufig;
        if (S && S.size)
            for (const s of S.values()) if ((x - s.x) ** 2 + (z - s.z) ** 2 < s.rr && !(y >= s.krone)) y = s.krone;
        if (!(y > -Infinity)) return null;
        // DER HANG DES GRÜNS IST DER DER GELESENEN ZELLE: |∇| ihrer Fläche am Punkt, aus ihren vier Ecken (über einer Säule
        // ohne Netz trägt das Grün ohnehin nichts)
        if (aus)
            aus.gruen = this._bodenGruenAt(
                x,
                y,
                z,
                traegt ? Math.hypot((b - a) * (1 - fv) + (d - c) * fv, (c - a) * (1 - fu) + (d - b) * fu) / h : 0
            );
        return y;
    }
    // DIE FLÄCHE AM RASTERPUNKT (w28-pop-treue): die oberste Fläche, die eine der `n` Karten der Lesung (`_bodenKarten`) am
    // Rasterpunkt (G, J) des Rasters der Stufe `c` trägt (Welt-Punkt G · Schritt/Teilung); −Infinity, wo keine trägt. Eine Karte
    // derselben oder einer feineren Stufe trägt den Punkt selbst (die Raster aller Stufen liegen ineinander: Schritt
    // 1,8 · 2^Stufe, Ursprung Chunk − Schritt, der Chunk ein Vielfaches), eine gröbere in ihrer Zelle (`_bodenKarteEcke`). Den
    // Geomorph ihrer Stufe (`_bodenStufeMisch`) fragt eine Karte beim ersten Punkt, den sie trägt.
    _bodenFlaeche(n, G, J, c) {
        const K = this._bodenKarten;
        let y = -Infinity;
        for (let q = 0; q < n; q++) {
            const k = K[q];
            let v;
            if (k.el <= c) {
                const f = 1 << (c - k.el);
                const i = G * f + k.i0;
                const j = J * f + k.j0;
                if (i < 0 || j < 0 || i >= k.M || j >= k.M) continue;
                if (k.st === undefined) k.st = this._bodenStufeMisch(k.E, k.ax, k.az, K.x, K.z, K.stufe);
                v = k.st ? k.st(k.m, i + j * k.M) : k.m[i + j * k.M];
            } else v = this._bodenKarteEcke(k, n, G, J, c);
            if (v > y) y = v;
        }
        return y;
    }
    // DIE ECKE EINER GRÖBEREN KARTE (w28-pop-treue, die Stufen-Naht): die Höhe der Karte `k` der Lesung (ihre Stufe über `c`) am
    // Rasterpunkt (G, J) des Rasters der Stufe `c` — sie trägt ihn in ihrer Zelle, bilinear
    // mit den exakten Gewichten der Teilung (eine Ecke mit Gewicht 0 fragt sie nicht). Am Rand ihres Netzes trägt die gröbere Karte
    // eine Ecke ihrer Zelle nicht (dort zeichnet das Netz des Nachbarn): sie nimmt sie von den anderen Karten an DEMSELBEN
    // Welt-Punkt (`_bodenFlaeche` im eigenen Raster — die feinere trägt ihn selbst) und nur, wo sie selbst eine Ecke trägt; vorher
    // fiel der Punkt, den ihr Netz zwischen zwei Punkten ihres Rasters zeichnet.
    // −Infinity, wo die Karte keinen Boden trägt oder nicht hinreicht. Der Leser: `_bodenFlaeche`.
    _bodenKarteEcke(k, n, G, J, c) {
        const { m, M } = k;
        const K = this._bodenKarten;
        const f = 1 << (k.el - c);
        const i0 = Math.floor(G / f);
        const j0 = Math.floor(J / f);
        const u = (G - i0 * f) / f;
        const v = (J - j0 * f) / f;
        let s = 0;
        let eigen = false;
        let luecke = 0;
        for (let q = 0; q < 4; q++) {
            const w = (q & 1 ? u : 1 - u) * (q >> 1 ? v : 1 - v);
            if (!(w > 0)) continue;
            const i = i0 + (q & 1) + k.i0;
            const j = j0 + (q >> 1) + k.j0;
            let y = -Infinity;
            if (!(i < 0 || j < 0 || i >= M || j >= M)) {
                if (k.st === undefined) k.st = this._bodenStufeMisch(k.E, k.ax, k.az, K.x, K.z, K.stufe);
                y = k.st ? k.st(m, i + j * M) : m[i + j * M];
            }
            if (y > -Infinity) {
                s += y * w;
                eigen = true;
            } else luecke |= 1 << q;
        }
        if (!eigen) return -Infinity;
        for (let q = 0; luecke && q < 4; q++) {
            if (!(luecke & (1 << q))) continue;
            const y = this._bodenFlaeche(n, i0 + (q & 1), j0 + (q >> 1), k.el);
            if (!(y > -Infinity)) return -Infinity;
            s += y * ((q & 1 ? u : 1 - u) * (q >> 1 ? v : 1 - v));
        }
        return s;
    }
    // Die Karte EINES Chunks (ax, az) bilinear am Punkt in ihrem eigenen Raster (Schritt ihrer Stufe / Teilung): die Höhe oder
    // null (der Punkt liegt nicht über der Karte, eine Ecke ohne Boden). Die Leser: die Linsen, die eine Karte allein fragen
    // (gate:koerper-stand `eignerKarte`, diag-chunk-satz).
    _bodenKarteBilinear(E, ax, az, x, z, stufe) {
        const cfg = this._voxelChunkConfig(E.lod || 0);
        const T = AnazhRealm.BODEN_KARTE_TEILUNG;
        const h = cfg.step / T;
        const M = T * (cfg.dim + 3) + 1;
        const n = cfg.dim * T;
        const gx = Math.floor(x / h);
        const gz = Math.floor(z / h);
        const i = gx - ax * n + T;
        const j = gz - az * n + T;
        if (i < 0 || j < 0 || i + 1 >= M || j + 1 >= M) return null;
        const m = E.surfMap;
        const o = i + j * M;
        const st = this._bodenStufeMisch(E, ax, az, x, z, stufe);
        const a = st ? st(m, o) : m[o],
            b = st ? st(m, o + 1) : m[o + 1],
            c = st ? st(m, o + M) : m[o + M],
            d = st ? st(m, o + M + 1) : m[o + M + 1];
        if (!(a > -Infinity && b > -Infinity && c > -Infinity && d > -Infinity)) return null;
        const fu = x / h - gx;
        const fv = z / h - gz;
        return (a * (1 - fu) + b * fu) * (1 - fv) + (c * (1 - fu) + d * fu) * fv;
    }
    // DIE KARTE DES ZIELS (K51-2): die Boden-Karte des Chunks aus seinen Morph-Zielen (`aMorphTarget` — das Netz der nächst
    // gröberen Stufe, an der Naht der gröbere Nachbar) — der Faden schickt sie mit dem Netz und mit jedem Naht-Morph
    // (`_bodenTeilLegen`, w4-b-boden2). Der Stoff zeichnet Lage + (Ziel − Lage) · Faktor; Naht + Stufe − Naht · Stufe ist in
    // der Stufe linear: die Karte der Lage (`surfMap`, Naht eingerechnet) und die des Ziels, gemischt mit dem Stufen-Gewicht.
    // Liefert die Misch-Funktion (Karte, Index) → Höhe am Punkt (x, z), oder null, wo das Gewicht 0 ist; `stufe` legt es fest.
    _bodenStufeMisch(E, ax, az, x, z, stufe) {
        if (!E || !E.mesh || !E.mesh.geometry || (E.lod || 0) >= 3) return null;
        const w = stufe == null ? this._stufeGewichtAuge(E.lod || 0, x, z) : stufe;
        if (!(w > 0)) return null;
        if (!E.surfMapZiel) {
            const g = E.mesh.geometry;
            const k = this._bodenKarteNaht(g, ax, az, E.lod || 0, g.attributes.aMorphTarget.array, "ziel");
            E.surfMapZiel = k && k.hoehe;
            if (!E.surfMapZiel) return null;
        }
        const mz = E.surfMapZiel;
        return (m, o) => (m[o] > -Infinity && mz[o] > -Infinity ? m[o] + (mz[o] - m[o]) * w : m[o]);
    }
    // DIE KARTEN DES BODEN-LESERS über einem Rechteck (Welt-XZ): jeder Chunk, dessen Karte `_bodenSichtAt` dort liest — der
    // Eigner und, in den ersten zwei Zellen-Schritten des Chunks (so weit reicht der Saum einer Karte herüber), seine unteren
    // Nachbarn. Map Schlüssel → Karte (ein leerer Chunk mit undefined: baut er später Boden, ist das ein Neubau), dazu ihr
    // `rechteck`; null, solange einer davon noch keine Karte hat — die Kachel wartet auf ihren GANZEN Boden, nie nach
    // Streaming-Reihenfolge.
    _bodenSichtChunks(x0, z0, x1, z1) {
        const vc = this.state.voxelChunks;
        if (!vc) return null;
        const cfg = this._voxelChunkConfig(0);
        const out = new Map();
        out.rechteck = [x0, z0, x1, z1];
        // je Chunk die Lage-Karte, die die Kachel las, und ihr Stand bei der Lesung (`_bodenKarteNaht` rastert an Ort und Stelle),
        // dazu ihr Grün (`gruenMap`: die Wiesen-Wache über der Vertex-Farbe — wechselt es, malte das Gesetz den Boden neu)
        [out.lage, out.stand, out.gruen] = [new Map(), new Map(), new Map()];
        for (let cz = Math.floor((z0 - 2 * cfg.step) / cfg.span); cz <= Math.floor(z1 / cfg.span); cz++) {
            for (let cx = Math.floor((x0 - 2 * cfg.step) / cfg.span); cx <= Math.floor(x1 / cfg.span); cx++) {
                const k = `${cx},${cz}`;
                const e = vc.get(k);
                if (!e || !(e.surfMap || e.empty)) return null;
                out.set(k, e.surfMap);
                out.gruen.set(k, e.gruenMap);
                const L = e.mesh && e.mesh.geometry.userData.naht ? e.mesh.geometry.userData.naht.lage : null;
                out.lage.set(k, L);
                out.stand.set(k, L ? L.stand | 0 : 0);
            }
        }
        return out;
    }

    // DIE KACHEL LIEST IHREN BODEN (F3): tragen die Karten, die eine Kachel der Nah-Wiese/Nah-Streu las (`_bodenSichtChunks`),
    // über ihrem Rechteck noch denselben Boden? Ein neu gebauter Chunk fällt die Kachel nur, wenn sich seine Karte dort ändert
    // (die Zellen, die `_bodenSichtAt` im Rechteck liest); sonst liest sie ab jetzt die neue. Bis F3 fiel jede Kachel über
    // einem neu gebauten Chunk — ein Graben baut bis 3 × 3 Chunks neu, die Wiese daneben wuchs Kachel um Kachel neu, eine
    // je Takt (am Graben der Mess-Wiese 25 Fälle jenseits von 8 m: das Flackern).
    // DIE KARTE AN ORT UND STELLE (w4-b-boden): jede weitere Lage derselben Geometrie rastert in die Felder der Karte, die die
    // Kachel las (`_bodenKarteNaht`) — deren Werte sind dann nicht mehr die gelesenen. Die Kachel fragt darum den Stand je Zelle
    // ihres Rechtecks: wechselte eine seit der Lesung, fällt sie (hin und zurück zählt als Wechsel); jede andere Zelle trägt noch
    // den gelesenen Wert und vergleicht ihn mit der Karte, die der Chunk jetzt trägt — byte-gleich mit dem Vergleich einer Kopie.
    _bodenKartenStehen(karten) {
        const vc = this.state.voxelChunks;
        const [x0, z0, x1, z1] = karten.rechteck || [0, 0, -1, -1];
        for (const [ck, karte] of karten) {
            const e = vc && vc.get(ck);
            if (!e) return false;
            const L = karten.lage ? karten.lage.get(ck) : null;
            const gelesen = karten.stand ? karten.stand.get(ck) | 0 : 0;
            const S = L && (L.stand | 0) !== gelesen ? L.zelleStand : null;
            // DAS GRÜN DER KARTE (w28-funktion-welt-2): die Kachel liest neben der Höhe das Grün des Gesetzes (`_wieseGrund` über
            // `_bodenGruenAt`) — der Schnee, der mit der Uhr wandert, die Saison und der Belag malen es neu, bei gleicher Höhe. Bis
            // hier verglich die Wache nur die Höhe: ein Chunk, der mit neuem Grün neu baute, ließ jede Kachel über ihm stehen, und
            // was sie trug, hing an der Uhr ihres Baus (dorf: 34 Büschel auf Grün 0 am Auge, wiese: 0 Büschel auf Grün 1).
            const G = karten.gruen ? karten.gruen.get(ck) : e.gruenMap;
            if (e.surfMap === karte && !S && G === e.gruenMap) continue;
            if (!e.surfMap || !karte || e.surfMap.length !== karte.length) return false;
            if (G !== e.gruenMap && !(G && e.gruenMap && G.length === e.gruenMap.length)) return false;
            const cfg = this._voxelChunkConfig(e.lod || 0);
            const h = cfg.step / AnazhRealm.BODEN_KARTE_TEILUNG;
            const M = Math.round(Math.sqrt(karte.length));
            const c = ck.indexOf(",");
            const ox = Number(ck.slice(0, c)) * cfg.span - cfg.step;
            const oz = Number(ck.slice(c + 1)) * cfg.span - cfg.step;
            const i1 = Math.min(M - 1, Math.floor((x1 - ox) / h) + 1);
            const k1 = Math.min(M - 1, Math.floor((z1 - oz) / h) + 1);
            for (let k = Math.max(0, Math.floor((z0 - oz) / h)); k <= k1; k++)
                for (let i = Math.max(0, Math.floor((x0 - ox) / h)); i <= i1; i++) {
                    if (S && S[i + k * M] > gelesen) return false;
                    const a = karte[i + k * M];
                    const b = e.surfMap[i + k * M];
                    if (a !== b && !(a !== a && b !== b)) return false; // NaN = kein Boden, beide gleich
                    if (G !== e.gruenMap && G[i + k * M] !== e.gruenMap[i + k * M]) return false;
                }
            // die Kachel liest ab jetzt die Karte, die der Chunk trägt, in ihrem Stand
            const jetzt = e.mesh && e.mesh.geometry.userData.naht ? e.mesh.geometry.userData.naht.lage : null;
            karten.set(ck, e.surfMap);
            if (karten.gruen) karten.gruen.set(ck, e.gruenMap);
            if (karten.lage) karten.lage.set(ck, jetzt);
            if (karten.stand) karten.stand.set(ck, jetzt ? jetzt.stand | 0 : 0);
        }
        return true;
    }

    // Täler und Seen trägt das Flussnetz des Gelände-Gesetzbuchs (K16): ein See ist eine Senke des Netzes (Ebene 0),
    // die Hydrosphäre füllt sie — keine Erosions-Simulation, kein Tarn-Pass, das Gelände entwässert aus sich selbst.

    // DIE BEPFLANZTEN CHUNKS (speicher.K3): ein Stand trägt keinen Wurf des Gesetzes, nur die Chunks, deren Würfe ein älterer
    // Stand mitbrachte (`worldMeta.feldStand`) — jeder andere Chunk pflanzt neu, wie am ersten Tag. Ein Stand ohne die Liste
    // trug jeden Wurf: seine Chunks leiten sich aus dem Bestand ab (kein Doppel-Wurf) und reisen als Liste weiter. Die Chunks,
    // die schon stehen (ein Laden in der lebenden Seite, `_loadStateRestoreArchitectures`), pflanzen neu.
    // Vegetation streamt am Chunk-Lifecycle (`_populateVoxelChunkVegetation` in `_ensureVoxelChunkAt`).
    _worldgenBuildVoxelChunkCache() {
        try {
            const vspan = this._voxelChunkConfig().span;
            const wm = this.state.worldMeta || {};
            // V9.96 — Spawn-Queue beim Worldgen-Reset leeren. Pending-Tasks
            // aus der alten Welt sind nicht mehr relevant (Atlas + Surface
            // sind neu generiert, alte Positionen können kollidieren).
            this.state.pendingVegSpawns = [];
            this._saatOffen = null; // ebenso die Saat der alten Welt (`_tickSaat`)
            if (!Array.isArray(wm.feldStand)) {
                const alt = new Set();
                for (const a of this.state.architectures || [])
                    if (a && a.position)
                        alt.add(`${Math.floor(a.position.x / vspan)},${Math.floor(a.position.z / vspan)}`);
                wm.feldStand = [...alt];
            }
            this.state.voxelPopulatedChunks = new Set(wm.feldStand);
            for (const key of this.state.voxelChunks ? this.state.voxelChunks.keys() : [])
                if (!this.state.voxelPopulatedChunks.has(key))
                    (this.state.pendingFoliageChunks || (this.state.pendingFoliageChunks = new Set())).add(key);
            this.log(
                `Welle 6.G P2: voxel-basierte Welt — Vegetation streamt mit den Voxel-Chunks (${this.state.voxelPopulatedChunks.size} Chunks aus einem älteren Stand)`,
                "INFO"
            );
        } catch (e) {
            this.log(`populateChunkVegetation initial fehlgeschlagen: ${e.message}`, "ERROR");
        }
    }

    // Hydrosphären-Atlas (Drainage-Netz: Flüsse/Seen/Wasserfälle) + Render; Atlas VOR Render (Render liest state.hydrosphere).
    // DIE HEIMAT ENTSTEHT IM FADEN (Karte hydro-faden, Lehre 14): die Weltgen räumt die alte Wahrheit (die fernen Kacheln des
    // alten Seeds fallen mit, A3), gibt dem Voxel-Faden den Stand dieser Welt (`_voxelWorkerSyncWorldgenState`) und bestellt
    // die Heimat (`_hydroBestellen`). Das Versprechen trägt den Rest: mit ihr stehen Band und Wasser-Meshes, und erst dann
    // fragt der Strom den Faden (`voxelWorkerWorldgenSynced`). Bis zur Karte rechnete der Haupt-Faden sie hier synchron
    // (Kalt-Boot 168 ms headless). → Promise<Hydrosphäre | null> (null: eine neuere Welt kam ihr zuvor).
    _worldgenComputeAndBuildHydrosphere() {
        this._hydroWelt = (this._hydroWelt | 0) + 1;
        this._hydroKacheln();
        this.state.hydrosphere = null;
        this.state.voxelWorkerWorldgenSynced = false;
        this._computeHydroBand();
        this._voxelWorkerSyncWorldgenState();
        // die Heimat und der Genesis-Ort (sein Plan ist der Auftrag hinter ihr): erst mit beiden fragt der Strom den Faden
        return Promise.all([this._hydroBestellen("heim", null), this._genesisPlanBestellen()]).then(([hydro, ort]) => {
            if (!hydro || !ort) return null;
            this.log(
                `V9.43-b: Hydrosphäre aus dem Faden — ${hydro.fluesse} Flüsse, ${hydro.seen} Seen, ${hydro.waterfalls.length} Wasserfälle`,
                "INFO"
            );
            try {
                this._buildHydrosphereMeshes();
            } catch (e) {
                this.log(`Hydrosphäre-Rendering fehlgeschlagen: ${e.message}`, "ERROR");
            }
            // ab hier fragt der Strom den Faden (`_voxelFadenTraegt`): die Heimat steht in Main und Faden
            this.state.voxelWorkerWorldgenSynced = true;
            return hydro;
        });
    }

    // DIE BESTELLUNG EINER REGION (Karte hydro-faden): die Heimat (`key` "heim", `origin` null) oder eine ferne Kachel entsteht
    // im Faden — der EINE Sender des Zustands (`_voxelZustandPost`) trägt den Auftrag an jeden Faden an DERSELBEN Stelle seiner
    // Reihe (jeder Auftrag dahinter liest sie; ein später geborener Neben-Faden bekommt sie vom Voxel-Faden, `_nebenFaden`),
    // der Voxel-Faden antwortet per Transfer (`_hydroAn`). Der Haupt-Faden rechnet sie nie: ohne Faden bricht es laut
    // (`_bruchMelden`); kommt der Faden über den Blob-Weg, wartet die Bestellung auf ihn.
    // → das Versprechen der Region (eine schon bestellte gibt ihres zurück; null, wenn eine neuere Welt ihr zuvorkam).
    _hydroBestellen(key, origin) {
        const B = this._hydroBestellt || this._hydroKacheln().bestellt;
        const da = B.get(key);
        if (da) {
            // DIE GEPARKTE BESTELLUNG GEHT MIT DEM NÄCHSTEN RUF (w28-speicher-ring; gate:werk-im-wasser am 8b60d653: die Kachel
            // -1,-1 „vorBestellt true gepostet false worker true“, 15 000 Fragen in 900 s): eine Kachel, die ohne Faden bestellt
            // wurde, wartet auf seine Geburt (`_hydroWarte`) — steht der Faden beim nächsten Ruf schon, ohne geboren zu werden
            // (ein Bau im Haupt-Faden hängt ihn aus und wieder ein), reiste sie nie. Bis zum Ring fiel keine Kachel, also
            // bestellte dort niemand neu.
            if (!da.gepostet && this.state.voxelWorker) da.post();
            return da.zusage;
        }
        const welt = this._hydroWelt | 0;
        const e = { ab: null, origin, gepostet: false };
        const zusage = new Promise((ok, ab) => {
            e.ab = ab;
            e.post = () => {
                e.gepostet = true; // ein später geborener Voxel-Faden bekommt sie bestellt (`_getVoxelWorker`)
                const reihe = globalThis.__gelaendeCore.hydroWeltReiheHaelt(this._hydroWeltGesandt, welt);
                if (reihe) this._bruchMelden(`HYDRO-REIHE (${key}): ${reihe} — Schwelle 0 (HTML Web Messaging: ein Port in Reihe) · Täter der Rufer von _hydroBestellen`); // prettier-ignore
                const requestId = this.state.voxelWorkerNextRequestId++;
                // `nach`: geht der Faden im Tausch, fragt die Kachel den neuen (er rechnete sie schon, `_fadenTausch`) — auch die
                // Heimat, deren Zusage sonst verworfen für immer stünde (sie hat kein `catch`, das neu bestellt)
                const nach = () => this._voxelFadenAuftrag(this.state.voxelWorker, { type: "hydro", key, origin });
                this.state.voxelWorkerPending.set(requestId, { resolve: ok, reject: ab, nach });
                this._voxelZustandPost({ type: "hydro", key, origin, requestId });
            };
        });
        e.zusage = zusage.then((msg) => this._hydroAn(key, msg.region, welt));
        B.set(key, e);
        if (this.state.voxelWorker) e.post();
        else if (this._voxelWeltWartet)
            (this._hydroWarte || (this._hydroWarte = [])).push(() => e.gepostet || e.post());
        else {
            this._bruchMelden(
                `HYDRO-FADEN: die Hydrosphäre (${key}) ohne Voxel-Faden — der Haupt-Faden rechnet sie nie (Lehre 14)`
            );
            e.ab(new Error("kein Voxel-Faden für die Hydrosphäre"));
        }
        if (key !== "heim")
            e.zusage = e.zusage.catch((err) => {
                B.delete(key);
                this._bruchMelden(`HYDRO-FADEN: die Kachel ${key} kam nicht — ${(err && err.message) || err}`, err);
                return null;
            });
        return e.zusage;
    }

    // DER EMPFANG EINER REGION (Karte hydro-faden): die Region der eigenen Welt geht in den Zustand (Heimat oder Kachel), das
    // globale Band folgt (`_computeHydroBand`). Jeder Faden trägt sie schon (selbst gerechnet oder vom Voxel-Faden).
    _hydroAn(key, h, welt) {
        if (welt !== (this._hydroWelt | 0) || !h) return null; // eine Region einer alten Welt fällt
        if (key === "heim") this.state.hydrosphere = h;
        else {
            this.state.hydroTiles.set(key, h);
            this.log(`A3: Hydro-Kachel ${key} aus dem Faden (${h.fluesse} Fluesse, ${h.seen} Seen)`, "INFO");
        }
        this._computeHydroBand();
        return h;
    }

    // Globales Wasser-Y-Band: top = der höchste Spiegel JEDES Wasser-Körpers (waterLevel, jeder See, jeder Punkt jedes Flusses)
    // + 10 m, bottom = waterLevel − 10 m (reicht, weil die Iso nur die OBERE Wassergrenze rendert). Cells außerhalb werden ohne
    // Density-Sample klassifiziert (above=AIR, below=WATER) — dieselbe Regel wie der OOB-Live-Compute in
    // `_buildVoxelChunkWaterIsoSurface` → nahtfrei. DER FLUSS GEHÖRT HINEIN (K16): das Band kannte nur die Seen; seit die
    // Landform im Gelände-Gesetz liegt, steigen die Flüsse in die Täler des Mittelgebirges (Spiegel bis 55 m), das Band endete
    // bei 23,7 m (der höchste See + 10) — der Zell-Bau ließ jede Fluss-Zelle darüber AIR: in der Heimat 344 von 549 Fluss-
    // Segmenten ohne gezeichnetes Wasser (am Bach -744/-872 Wasser-Meshes 0, die Quellen trocken).
    // A3 (V18.132) — das Band ist GLOBAL (V9.77: alle Chunks teilen die Thresholds): die Spiegel der fernen Kacheln heben es
    // mit, sonst übersprünge der Band-Skip ihre Zellen als garantiert-AIR. Der Rechner ist der des Gelände-Kerns (`hydroBand`),
    // derselbe im Faden.
    _computeHydroBand() {
        const wl = typeof this.state.waterLevel === "number" ? this.state.waterLevel : 0;
        const regionen = [this.state.hydrosphere].concat(
            this.state.hydroTiles ? [...this.state.hydroTiles.values()] : []
        );
        this.state.hydroBand = globalThis.__gelaendeCore.hydroBand(wl, regionen);
    }

    // Das Wasser-Cell-Feld ist DERIVED (Worldgen-Density + voxelEdits + Architektur-Stempel): Spieler-
    // Mutationen propagieren via `_remeshVoxelChunksAround`, keine zweite Reaktiv-Schicht; der Atlas
    // (`state.hydrosphere`) bleibt worldgen-frozen.

    // DER GENESIS-ORT ENTSTEHT IM FADEN (Pflicht F, der Prüfplatz · B): der Plan des Ort-Gesetzes (fachwerk `genesisLayout` →
    // `ortPlan` art genesis) ist der erste Auftrag des Voxel-Fadens nach der Heimat-Hydrosphäre (voxel-worker `genesisPlan`,
    // `fest` an 0/0, ohne Ring-Suche und ohne Ort-Faden) — die Weltgen wartet auf beide, bevor der Strom einen Chunk fragt
    // (`_worldgenComputeAndBuildHydrosphere`): der Erdbau des Orts steht im Stand jedes Fadens vor dem ersten Chunk des
    // Spawn-Rings. Die Saat des Orts kommt aus der Saat der Welt (fachwerk `genesisSaat`), die Welten der Tore aus den
    // eingebauten Bauplänen (`_genesisWelten`). Ohne Faden bricht es laut wie die Hydrosphäre (`_bruchMelden`). Bis zum Plan
    // suchte der Haupt-Faden eine Spirale nach dem Ort einer Stein-Scheibe und legte sie nach der Heimat in einem `try/catch`,
    // der einen Fehlschlag nur protokollierte. → Promise des Plans v2 (null, wenn eine neuere Welt ihm zuvorkam).
    _genesisPlanBestellen() {
        const welt = this._hydroWelt | 0;
        const wm = this.state.worldMeta || {};
        const msg = {
            type: "genesis-plan",
            saat: globalThis.__fachwerkCore.genesisSaat(AnazhRealm._saatVon(wm)),
            welten: this._genesisWelten(),
            W: AnazhRealm.ORT_WAHL,
            M: AnazhRealm.WERK_LAND_M,
        };
        const post = () => this._voxelFadenAuftrag(this.state.voxelWorker, msg);
        let zusage;
        if (this.state.voxelWorker) zusage = post();
        else if (this._voxelWeltWartet)
            zusage = new Promise((ok, ab) =>
                (this._hydroWarte || (this._hydroWarte = [])).push(() => post().then(ok, ab))
            );
        else zusage = Promise.reject(new Error("kein Voxel-Faden für den Genesis-Ort (Lehre 14)"));
        return zusage.then(
            (r) => this._genesisPlanAn(r, welt),
            (e) => {
                this._bruchMelden(`GENESIS-ORT: der Plan kam nicht aus dem Faden — ${(e && e.message) || e}`, e);
                throw e;
            }
        );
    }

    // DER EMPFANG DES PLANS (Pflicht F): der Plan der eigenen Welt wird ihr Ort — `worldMeta.genesisOrt` {key, x, z, steht}
    // (der Schlüssel nennt Saat, Ort und den Abdruck des Erdbaus: ein anderer Plan derselben Welt zieht EINMAL um, der Erdbau
    // des alten fällt, `_erdbauOrtFaellt`), sein Erdbau liegt (`_erdbauSetzen`, je Schlüssel einmal), die Natur-Wand liest seine
    // Flächen (`_grundrissStand`). Die Messung des Fadens bleibt am Wirt (`_genesisPlanMs`, die Kalt-Zeile liest t(Plan)).
    // DIE PRÜFBÜHNE TRÄGT DEN KERN: wo die Wildnis nicht trägt (`_wildnisTraegt`, die Bühne der Stationen), stehen nur Tore
    // und Kern-Werke (`_genesisWerkListeBauen`) — und nur ihr Grund: Erdbau und Flächen des Plans enden am Freiraum der Tore
    // (fachwerk `GENESIS_ORT.freiraum`, die Mitte jedes Splats und jeder Fläche darin). Bis hierher legte die Bühne den vollen
    // Erdbau: der Teich (z 105–175) lag über der 30°-Rampe der Station S2 (z 132–164), ihre Neigung 0° (gate:kreatur-takt querhang).
    // DER FREMDE ORT TRÄGT KEINEN PRÜFPLATZ (Reise, w28-reise-ort; `ortGesetz(teil).siedlung.platz` 0): der Faden antwortet mit
    // der Ankunft allein (`r.ankunft`, der erste tragende Punkt seiner Spirale) — der Ort ist dann `worldMeta.genesisOrt` ohne Plan,
    // ohne Erdbau und ohne Fläche (die Ankunft und die Wache der Dörfer lesen ihn, `_genesisMitte`), der Spieler landet in der Natur.
    _genesisPlanAn(r, welt) {
        if (welt !== (this._hydroWelt | 0) || !r) return null;
        if (!r.plan && r.ankunft && !this._gelaende().ort.siedlung.platz) {
            const wm = this._weltMetaDa();
            const key = `ankunft:${Math.round(r.ankunft.x)},${Math.round(r.ankunft.z)}`;
            if (wm.genesisOrt && wm.genesisOrt.key !== key && typeof wm.genesisOrt.key === "string")
                this._erdbauOrtFaellt(wm.genesisOrt.key);
            wm.genesisOrt = { key, x: r.ankunft.x, z: r.ankunft.z, steht: true };
            this._genesisPlan = null;
            this._genesisPlanMs = r.ms;
            this.log(
                `GENESIS-ORT: der fremde Ort trägt keinen Prüfplatz — die Ankunft an ${key} (${r.ms.toFixed(1)} ms)`,
                "INFO"
            );
            return wm.genesisOrt;
        }
        if (!r.plan) return null;
        const FC = globalThis.__fachwerkCore;
        let v2 = r.plan;
        if (!this._wildnisTraegt(v2.ort.x, v2.ort.z)) {
            const [ox, oz, R] = [v2.ort.x, v2.ort.z, FC.GENESIS_ORT.freiraum.r];
            const innen = (x, z) => Math.hypot(x, z) <= R;
            v2 = Object.assign({}, v2, {
                erdbau: v2.erdbau.filter((p) =>
                    p.art === "trasse"
                        ? innen((p.x0 + p.x1) / 2 - ox, (p.z0 + p.z1) / 2 - oz)
                        : innen(p.cx - ox, p.cz - oz)
                ),
                zonen: v2.zonen.filter((q) => innen((q.huelle[0] + q.huelle[2]) / 2, (q.huelle[1] + q.huelle[3]) / 2)),
            });
        }
        const key = `genesis:${v2.seed}:${Math.round(v2.ort.x)},${Math.round(v2.ort.z)}:${FC.ortHash(v2.erdbau)}`;
        const wm = this._weltMetaDa();
        const alt = wm.genesisOrt && typeof wm.genesisOrt === "object" ? wm.genesisOrt : null;
        const altSplats =
            alt && alt.key !== key && wm.erdbau && Array.isArray(wm.erdbau[alt.key]) ? wm.erdbau[alt.key] : [];
        const folgen = wm.erdbau && wm.erdbau[key] ? null : this._bautenAmGrund(altSplats.concat(v2.erdbau));
        if (alt && alt.key !== key) this._erdbauOrtFaellt(alt.key);
        wm.genesisOrt = { key, x: v2.ort.x, z: v2.ort.z, steht: !!(alt && alt.key === key && alt.steht) };
        this._genesisPlan = v2;
        this._genesisPlanMs = r.ms;
        this._genesisWerkeFertig = null;
        this._genesisAbsagen = null;
        this._erdbauSetzen(key, v2.erdbau);
        const gefolgt = this._bautenFolgenDemGrund(folgen);
        if (gefolgt) this.log(`GENESIS-ORT: ${gefolgt} Bauten des Stands folgen dem Grund des Plans.`, "INFO");
        this._grundrissGitter = null; // die Flächen des Plans sind Grundriss der EINEN Natur-Wand
        this.log(
            `GENESIS-ORT: der Plan ${FC.ortHash(v2)} an ${v2.ort.x}/${v2.ort.z} aus dem Faden (${r.ms.toFixed(1)} ms)` +
                (r.gerueckt ? " — gerückt, das Gesetz trug den Kern an 0/0 nicht" : ""),
            "INFO"
        );
        return v2;
    }

    // DER ERDBAU EINES ORTS FÄLLT GANZ (der Umzug eines Plans): die Splats des Schlüssels `key` verlassen `worldMeta.erdbau`, die
    // Gedächtnisse am Ort fallen wie beim Legen (`_erdbauWirkt`), jeder Faden bekommt den Schlüssel als gefallen (`_erdbauReist`).
    // → ob er lag
    _erdbauOrtFaellt(key) {
        const E = this.state.worldMeta && this.state.worldMeta.erdbau;
        if (!E || !Array.isArray(E[key])) return false;
        const weg = E[key];
        delete E[key];
        this._erdbauWirkt(weg, this._erdbauAmWasser(globalThis.__gelaendeCore.erdbauNormal(weg)));
        return true;
    }

    // DIE NAHT DES ABSCHIEDS (K10 „Welt = Funktion + Abweichungen“, Gebot 7; Schöpfer 7.12.: „von ort zu ort springen können …
    // das system nicht mehr überlastet oder überfüllt“): der Erdbau aus dem GESETZ eines Orts ist Funktion — er fällt, wenn sein Ort
    // die Ferne der Dörfer verlässt (`STADT_FERNE.reichM`: so weit legt die Welt um den Spieler Grund, Bänke und Massen), und entsteht
    // beim Nahen neu; nur die Abweichung (ein Akt: `haus:`, `alt:`, `trasse:`, der Ort der Geburt `genesis:`) bleibt. Je Takt fragt
    // die Naht EINEN Schlüssel, dessen Kasten (`_erdbauKasten`) jenseits liegt, bei seinem Buch (Tafel `ERDBAU_ABSCHIED.gibHer`, je
    // Präfix eine Zeile): „gib her, was du aus dem Gesetz nahmst“ — das Buch urteilt an seinem Anker und lässt Grund samt Gedächtnis
    // fallen (der Ort schläft, die Bank fällt), die Fäden bekommen den Schlüssel als gefallen (`_erdbauReist`). Bis hier blieb jeder
    // besuchte Ort in `worldMeta.erdbau` und in der Normalform jedes Fadens (4496 7.12.: 3,7 km hinter dem Markt der wache Ort
    // 1496180800 mit 662 Splats, 7 ferne Bänke bis 5,4 km; Rest am Markt nach einer Reise 400 MB). Band: Unreal World Partition —
    // Zellen laden in der Loading Range (Vorgabe 25 600 cm) um die Quelle und fallen, wo keine Quelle mehr steht: der Speicher ist
    // eine Funktion der Reichweite, nie der besuchten Orte. Leser: der Takt der Orte (`_tickAutoSettlement`). → ob ein Buch hergab
    _erdbauAbschiedTakt(p) {
        const E = this._erdbauJe();
        if (!E || !p) return false;
        const [gibHer, R] = [AnazhRealm.ERDBAU_ABSCHIED.gibHer, AnazhRealm.STADT_FERNE.reichM];
        const K = this._erdbauKastenJe || (this._erdbauKastenJe = new WeakMap());
        // der gehaltene Ort (`_stromHalt`: wer fortblickt, die Schau) hält seinen Grund wie das Auge — jeder Abschied nach Abstand fragt ihn
        const H = this._stromHalt();
        const fern = (b, q) =>
            Math.max(b[0] - q.x, 0, q.x - b[1]) ** 2 + Math.max(b[2] - q.z, 0, q.z - b[3]) ** 2 > R * R;
        for (const k of Object.keys(E)) {
            const L = E[k];
            const art = k.slice(0, Math.max(0, k.indexOf(":")));
            if (!Object.hasOwn(gibHer, art) || !Array.isArray(L) || !L.length) continue;
            let b = K.get(L);
            if (!b) K.set(L, (b = this._erdbauKasten(L)));
            if (fern(b, p) && (!H || fern(b, H)) && this[gibHer[art]](k, p)) return true;
        }
        return false;
    }
    // der Kasten [x0, x1, z0, z1] der Flächen einer Splat-Liste (Platte, Grund, Brücke: der Umkreis ihrer Fläche; Trasse: ihre Strecke
    // samt halber Breite) — die Naht des Abschieds misst an ihm, wie fern der Ort liegt
    _erdbauKasten(L) {
        const b = [Infinity, -Infinity, Infinity, -Infinity];
        for (const q of L) {
            if (!q) continue;
            const t = q.art === "trasse";
            const r = t ? (q.w || 0) / 2 : Math.hypot(q.ex || 0, q.ez || 0);
            const [xa, xb, za, zb] = t ? [q.x0, q.x1, q.z0, q.z1] : [q.cx, q.cx, q.cz, q.cz];
            [b[0], b[1]] = [Math.min(b[0], xa - r, xb - r), Math.max(b[1], xa + r, xb + r)];
            [b[2], b[3]] = [Math.min(b[2], za - r, zb - r), Math.max(b[3], za + r, zb + r)];
        }
        return b;
    }

    // DIE BAUTEN FOLGEN DEM GRUND DES PLANS (der Umzug des Genesis-Orts, speicher.K5): ein Stand, dessen Grund ein anderer Plan
    // (oder keiner) trug, lädt seine Bauten VOR dem Plan (der Plan kommt aus dem Faden) — der Erdbau des neuen hob den Grund
    // unter ihnen, sie steckten darin (der Korpus 18.546.158: der Stein-Block an 0/15 14 cm im neuen Platz). Gemerkt wird je Bau
    // des Stands im Kasten der Splats (samt `ERDBAU.reichweiteM`) seine Höhe über Grund (`_ueberGrund`, das Maß des Saves), VOR
    // dem Wechsel; danach steht jeder, dessen Höhe über Grund sich änderte, in ihr neu auf (`removeArchitecture` und
    // `_bauAusStand`, der Weg des Rückspielens). → die Merkliste [{ e, u }] oder null (kein Bau im Kasten)
    // `nurWerk`: nur die Werke eines Worts (`werk`), ohne Wagen und freie Körper (sie stehen nach ihrem eigenen Gesetz neu,
    // `_wagenStandNeuIn`, `_freiWeckenIn`) — der Weg jedes Erdbaus, der in eine stehende Welt fällt (`_erdbauSetzen`)
    _bautenAmGrund(splats, nurWerk) {
        const L = this._standBauten();
        if (!L.length || !splats.length) return null;
        const R = globalThis.__gelaendeCore.ERDBAU.reichweiteM;
        let [x0, x1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity];
        for (const p of splats) {
            const q =
                p.art === "trasse"
                    ? [p.x0, p.x1, p.z0, p.z1, p.w / 2]
                    : [p.cx, p.cx, p.cz, p.cz, Math.hypot(p.ex, p.ez)];
            x0 = Math.min(x0, q[0] - q[4]);
            x1 = Math.max(x1, q[1] + q[4]);
            z0 = Math.min(z0, q[2] - q[4]);
            z1 = Math.max(z1, q[3] + q[4]);
        }
        const merk = [];
        for (const e of L) {
            const p = e && e.position;
            if (!p || p.x < x0 - R || p.x > x1 + R || p.z < z0 - R || p.z > z1 + R) continue;
            if (nurWerk && (e.werk !== true || e._frei || e._fahrAchseX)) continue;
            const u = this._ueberGrund(p);
            if (Number.isFinite(u)) merk.push({ e, u });
        }
        return merk.length ? merk : null;
    }
    // → die Zahl der Bauten, die neu aufstanden
    _bautenFolgenDemGrund(merk) {
        if (!merk) return 0;
        if (!AnazhRealm._werkFussGeprueft) {
            AnazhRealm._werkFussGeprueft = true;
            const f = AnazhRealm._werkFussSelbsttest();
            if (f.length) this._bruchMelden(`ERDBAU: der Nerv werkFussHaelt trägt nicht — ${f.join(" · ")}`);
        }
        const art = this._standTafel().find(([k]) => k === "architectures")[2];
        let n = 0;
        for (const { e, u } of merk) {
            const jetzt = this._ueberGrund(e.position);
            if (!Number.isFinite(jetzt) || Math.abs(jetzt - u) < 0.005 || !this.state.architectures.includes(e))
                continue;
            const g = art.glied(e);
            g.position.y += u - jetzt;
            this.removeArchitecture(e, { still: true });
            const neu = this._bauAusStand(g, { herkunft: 1 }, null);
            if (!neu) {
                this._bruchMelden(`ERDBAU: ${g.type} ${g.id} stand auf dem neuen Grund nicht wieder auf`);
                continue;
            }
            n++;
            // DER NERV (B10a, Ratsche): der Bau steht nach dem Folgen in SEINER Höhe über Grund — still, bis er reißt
            const riss = AnazhRealm._werkFussHaelt(u, this._ueberGrund(neu.position));
            if (riss) this._bruchMelden(`ERDBAU: ${g.type} ${g.id} ${riss} · Täter: stamm/gelaende-boden.js (_bautenFolgenDemGrund)`); // prettier-ignore
        }
        return n;
    }
    // (rein) HÄLT DER FUSS? Ein Werk steht in der Höhe über Grund, in der es gesetzt wurde — A und B, vor und nach jedem Erdbau,
    // tragen dasselbe Werk am selben Fuß (Bettner & Terrano 2001, „1500 Archers on a 28.8“: gleiche Eingaben, gleiche
    // Simulation, 0 Abweichungen, sonst out of sync); Toleranz 3 cm = `TEILEN.paarLageCm`. → null (hält) oder der Riss als Satz
    static _werkFussHaelt(uVor, uJetzt, tolM = 0.03) {
        if (!Number.isFinite(uVor) || !Number.isFinite(uJetzt)) return null;
        const d = uJetzt - uVor;
        return Math.abs(d) <= tolM ? null : `Fuß über Grund ${uVor.toFixed(3)} → ${uJetzt.toFixed(3)} m (Δ ${(d * 100).toFixed(1)} cm > ${(tolM * 100).toFixed(0)} cm)`; // prettier-ignore
    }
    // (rein) DER SELBSTTEST DES NERVS: provoziert (der Fuß der Kopie ohne Folgen, 0,5 → 0,14 m: die 36 cm der Kopie bei B, B10a)
    // feuert er, gefolgt (0,5 → 0,51) und ohne Grund (NaN) schweigt er. → [] oder die Liste der Fehler
    static _werkFussSelbsttest() {
        const f = [];
        if (!AnazhRealm._werkFussHaelt(0.5, 0.14)) f.push("36 cm Riss feuert nicht");
        if (AnazhRealm._werkFussHaelt(0.5, 0.51)) f.push("1 cm feuert");
        if (AnazhRealm._werkFussHaelt(NaN, 0.5)) f.push("ohne Grund feuert");
        return f;
    }

    // DIE ANKUNFT AM GENESIS-ORT (Pflicht F): der Spieler steht an der Mitte des Plans auf dem Grund (das EINE Boden-Gesetz samt
    // dem Erdbau des Kerns, `getTerrainHeightAt`) + 1,2 m, ruhend — die erste Ankunft einer Welt (die Weltgen) und jede Rückkehr
    // nach dem Tod (`_playerDeathRespawn`). Ohne Plan oder Grund bricht sie laut (`_bruchMelden`): der Plan entsteht mit der Welt
    // im Faden, nie ein Ersatz-Ort. → {x, y, z}
    _genesisAnkunft() {
        const M = this._genesisMitte();
        const g = M ? this.getTerrainHeightAt(M.x, M.z) : NaN;
        if (!Number.isFinite(g)) {
            const text = M
                ? `GENESIS-ORT: kein Grund an der Mitte ${M.x}/${M.z}`
                : "GENESIS-ORT: die Ankunft ohne Plan — der Plan entsteht mit der Welt im Faden";
            this._bruchMelden(text);
            throw new Error(text);
        }
        const a = { x: M.x, y: g + 1.2, z: M.z };
        const pm = this.state.playerMesh;
        if (pm) {
            pm.position.set(a.x, a.y, a.z);
            // Feld-nativ: Velocity nullen + vertikalen Feld-Zustand zurück (kein Ammo-Body).
            if (this.state.playerVel) this.state.playerVel.setValue(0, 0, 0);
            this.state._fieldVy = 0;
        }
        return a;
    }

    // DIE LAGE DES SPIELERS IST FUNKTION DES GRUNDS (A162, DENKWEISE Satz 8): der Stand trägt x, z und die Höhe über dem Boden
    // (`spielerUeberGrund`: die Fuß-Höhe zu Fuß, mehr nur, wer fliegt oder auf einem Bau steht); y ist Gesetz(x, z) + sie — für
    // Laden, Reise und Heimkehr derselbe Griff. Bis hier reiste das gespeicherte y samt jedem Boden, auf dem es stand: :4496
    // 05:39 kam der Spieler nach der Reise bei 137,6 an, das Gesetz sagt dort 167,6 — 30 m im Berg. `ueber` die Höhe des Stands
    // (fehlt sie, die Fuß-Höhe) → Δy in m | null (ohne Leib oder Grund)
    // `tat` die Tat der Höhle des Stands (`spielerHoehle`, A178): nur wer hineinging, steht wieder unter der Fläche
    _spielerAufGrund(ueber, tat) {
        const pm = this.state.playerMesh;
        if (!pm) return null;
        const p = pm.position;
        const g = this._voxelSurfaceY(p.x, p.z);
        if (!Number.isFinite(g)) return null;
        const fuss = AnazhRealm.PLAYER_FOOT_OFFSET;
        const u = Number.isFinite(ueber) ? ueber : fuss;
        const fest = u < fuss - 0.05 && this._fieldSolid(p.x, g + u - fuss + 0.05, p.z);
        const y = AnazhRealm.spielerLageY(g, ueber, fuss, fest, tat);
        const d = Math.round((y - p.y) * 100) / 100;
        p.y = y;
        this._spielerUeberSoll = y - g;
        // die Tat gilt nur, solange er unter der Fläche steht; die Zelle der Bewegung misst am neuen Ort neu
        this.state._spielerHoehle = y - g < fuss - 0.05 && tat ? tat : null;
        this.state._hoehleZelle = this.state._hoehleFlaecheY = null;
        if (Math.abs(d) > 0.005) {
            if (this.state.playerVel) this.state.playerVel.setValue(0, 0, 0);
            this.state._fieldVy = 0;
        }
        return d;
    }
    // (rein) DIE HÖHE DES SPIELERS über dem Gesetz `g`: seine Höhe über dem Boden `ueber` (ohne sie die Fuß-Höhe `fuss`); liegt sie
    // unter den Füßen, steht er auf der Fläche — außer er ging hinein (`tat`, die Tat der Höhle mit ihrer Zeit, A178) und dort ist
    // noch Luft (`fest`: der Fels einer Höhle, die ein neues Gesetz schloss). :OMEN 14:35 −50,51/−98,29 hielt die Luft allein
    // einen, der sank, solange der Boden fehlte, 26 m unter der Fläche im Schwarzen. → y
    static spielerLageY(g, ueber, fuss, fest, tat) {
        const u = Number.isFinite(ueber) ? ueber : fuss;
        return u < fuss - 0.05 && (fest || !tat) ? g + fuss : g + u;
    }
    // (rein) DIE TAT DER HÖHLE (A178, DENKWEISE Satz 8: GESCHICHTE, ein Ereignis mit Zeit): je Schritt, in dem der Spieler auf
    // Gelände steht. `unter` er steht mehr als 1 m unter der Fläche · `flaecheY` die Fuß-Höhe, auf der er zuletzt auf der Fläche
    // stand · `fussY` jetzt · `t` die Spielzeit. Die Tat entsteht nur, wenn er von der Fläche aus höchstens `fallM` tiefer kam —
    // ging, stieg oder sprang (Band: der Sturz aus ≤ 3 m ist der niedrige, ACS TQIP / Unfallchirurgie „low-level fall“ < 3 m); wer
    // tiefer fiel, sank durch fehlenden Boden. Zurück auf der Fläche endet sie. → tat | null
    static spielerHoehleTat(tat, unter, flaecheY, fussY, t, fallM = 3) {
        if (!unter) return null;
        if (tat) return tat;
        return Number.isFinite(flaecheY) && Number.isFinite(fussY) && flaecheY - fussY <= fallM ? { t } : null;
    }
    // (rein) DER NERV DER HÖHLE (A178, Ratsche): steht die Figur nach der Reise mehr als `tolM` unter der Fläche (`unterM`, das
    // Maß, das die Reise ohnehin misst), trägt der Stand die Tat — sonst ist es die Figur im Schwarzen. → null | Satz
    static spielerHoehleBruch(unterM, tat, tolM = 1) {
        if (!Number.isFinite(unterM) || unterM <= tolM || tat) return null;
        return `die Figur steht ${unterM.toFixed(1)} m unter der Fläche ohne Tat der Höhle (Band ${tolM} m)`;
    }
    // (rein) DER NERV DER FÜSSE (A162, Ratsche): nach „steht“ ist der Spieler in seiner Höhe über dem Gesetz — |y − (g + u)| ≤ 1 m
    // (Band: die Stufe des Leibs, `PLAYER_STEP_UP` ≈ 0,5 m, und der Rasterfehler der Fläche ±0,2 m, Lehre 22, mit Reserve); ein
    // altes y aus dem Speicher ist die Mutante (30 m). Liegt die Lage in der Luft (uSoll über der Fuß-Höhe), fällt er nach dem
    // Bau nach dem Gesetz der Schwere: das Band reicht nach unten bis auf den Grund (ort_5d8cf662: 12,9 m Lage, 1,4 m gefallen,
    // der Zeuge meldete den Fall statt eines Spielers im Berg). → null | Satz
    static spielerFussBruch(y, g, uSoll, tolM = 1) {
        if (!Number.isFinite(y) || !Number.isFinite(g) || !Number.isFinite(uSoll)) return null;
        const d = y - g - uSoll;
        const unten = Math.max(tolM, uSoll - AnazhRealm.PLAYER_FOOT_OFFSET + tolM);
        return d <= tolM && d >= -unten ? null : `der Spieler steht ${Math.abs(d).toFixed(1)} m ${d < 0 ? "unter" : "über"} seiner Lage über dem Gesetz (${(g + uSoll).toFixed(1)}, Band ${tolM} m)`; // prettier-ignore
    }
    // (rein) DER GEZEICHNETE BODEN UNTER DEN FÜSSEN (A162): „steht“ heißt, die Fläche, die das Auge sieht (`_bodenSichtAt`), liegt am
    // Spieler auf dem Gesetz des Ziels (`_voxelSurfaceY`), |Δ| ≤ 1 m (Band wie die Füße: Rasterfehler der Fläche ±0,2 m, Lehre 22,
    // mit Reserve) — :4496 −1168 −652 hing das Netz der Heimat 102 m über dem Gesetz (132,7 gegen 30,8). Ohne Fläche ist noch nichts
    // gezeichnet. → null | Satz
    static reiseSichtBruch(sicht, gesetz, tolM = 1) {
        if (!Number.isFinite(gesetz)) return null;
        if (!Number.isFinite(sicht)) return "unter den Füßen ist noch kein Boden gezeichnet";
        const d = sicht - gesetz;
        return Math.abs(d) <= tolM ? null : `der gezeichnete Boden liegt ${Math.abs(d).toFixed(1)} m ${d < 0 ? "unter" : "über"} dem Gesetz des Ziels (${sicht.toFixed(1)} gegen ${gesetz.toFixed(1)}, Band ${tolM} m)`; // prettier-ignore
    }
    // (rein) DER RING UM DAS AUGE (A162): zehn Stellen, je 36° gedreht, 12 bis 92 m vom Spieler — die Nähe, die ein Mensch beim
    // Ankommen zuerst sieht (Sehschärfe 1′: eine Stufe von 1 m ist bis ≈ 3 km sichtbar, die Nähe zuerst); `reiseSichtBruch` je Stelle
    static reiseSichtRing(x, z) {
        const r = [];
        for (let i = 0; i < 10; i++) {
            const a = (i * Math.PI) / 5;
            const d = 12 + (i % 5) * 20;
            r.push([x + Math.cos(a) * d, z + Math.sin(a) * d]);
        }
        return r;
    }
    // (rein) DER SELBSTTEST: das alte y (137,6 statt 167,6) feuert, der Griff schweigt, ohne Grund schweigt er; die Lage ohne Höhe
    // ist die Fuß-Höhe, im Fels die Fuß-Höhe, in der Höhle die Höhe des Stands. → [] | Fehler
    static _spielerGrundSelbsttest() {
        const f = [];
        if (!AnazhRealm.spielerFussBruch(137.6, 167.6, 0.9)) f.push("30 m im Berg feuert nicht");
        if (AnazhRealm.spielerFussBruch(168.6, 167.6, 0.9)) f.push("der Griff feuert");
        if (AnazhRealm.spielerFussBruch(137.6, NaN, 0.9)) f.push("ohne Grund feuert");
        if (AnazhRealm.spielerFussBruch(179.1, 167.6, 12.9)) f.push("der Fall aus der Lage in der Luft feuert");
        if (!AnazhRealm.spielerFussBruch(166.5, 167.6, 12.9)) f.push("unter dem Grund aus der Luft feuert nicht");
        // A178, die Mutante der OMEN: −26 m ohne Tat steht auf der Fläche, mit Tat in der Höhle, in geschlossenem Fels auf der Fläche
        const fu = AnazhRealm.PLAYER_FOOT_OFFSET;
        if (AnazhRealm.spielerLageY(55.3, -26, fu, false, null) !== 55.3 + fu)
            f.push("−26 ohne Tat bleibt in der Höhle");
        if (AnazhRealm.spielerLageY(55.3, -26, fu, false, { t: 1 }) !== 55.3 - 26)
            f.push("die Tat hält nicht in der Höhle");
        if (AnazhRealm.spielerLageY(55.3, -26, fu, true, { t: 1 }) !== 55.3 + fu) f.push("geschlossener Fels hält");
        if (!AnazhRealm.spielerHoehleBruch(26, null)) f.push("26 m unter der Fläche ohne Tat feuert nicht");
        if (AnazhRealm.spielerHoehleBruch(26, { t: 1 })) f.push("die Tat feuert");
        if (AnazhRealm.spielerHoehleBruch(0.4, null)) f.push("der Fuß auf der Fläche feuert");
        if (!AnazhRealm.spielerHoehleTat(null, true, 55.3, 55.0, 7)) f.push("hineingehen schreibt keine Tat");
        if (AnazhRealm.spielerHoehleTat(null, true, 55.3, 29.3, 7)) f.push("das Sinken schreibt eine Tat");
        if (AnazhRealm.spielerHoehleTat({ t: 7 }, false, 55.3, 55.3, 9)) f.push("die Fläche endet die Tat nicht");
        if (!AnazhRealm.reiseSichtBruch(132.73, 30.81)) f.push("das Netz der Heimat über dem Ziel feuert nicht");
        if (AnazhRealm.reiseSichtBruch(30.95, 30.81)) f.push("der gezeichnete Boden auf dem Gesetz feuert");
        if (!AnazhRealm.reiseSichtBruch(null, 30.81)) f.push("ohne gezeichneten Boden feuert nicht");
        const ring = AnazhRealm.reiseSichtRing(-110, 60);
        if (ring.length !== 10 || Math.round(Math.hypot(ring[4][0] + 110, ring[4][1] - 60)) !== 92)
            f.push("der Ring trägt nicht zehn Stellen bis 92 m");
        if (AnazhRealm.spielerLageY(100, undefined, 0.9, false) !== 100.9) f.push("ohne Höhe nicht die Fuß-Höhe");
        if (AnazhRealm.spielerLageY(100, -30, 0.9, true) !== 100.9) f.push("im Fels nicht auf dem Grund");
        if (AnazhRealm.spielerLageY(100, -8, 0.9, false, { t: 3 }) !== 92)
            f.push("die Höhle trägt den nicht, der hineinging");
        if (AnazhRealm.spielerLageY(100, -8, 0.9, false, null) !== 100.9) f.push("die Höhle hält einen ohne Tat");
        if (AnazhRealm.spielerLageY(100, 6, 0.9, false) !== 106) f.push("der Bau trägt nicht");
        return f;
    }

    // ### Terrain-Erweiterung ###
    // Höhen-Quelle ist `_voxelSurfaceY` (oberste Fest/Luft-Grenze im Dichte-Feld `_voxelDensityAt`);
    // `getTerrainHeightAt` + `findSurfaceAbove` routen darüber.

    // ### Das Dichte-Feld + Surface Nets ###
    // Tunnel/Höhlen/Überhänge brauchen ein 3D-Dichte-Feld — ein Heightfield hebt/senkt nur Säulen.

    // Dichte-Feld: > 0 fest, < 0 Luft, 0 Oberfläche = 2D-Makro-Oberfläche (`surf − y`) + zwei 3D-Noise-
    // Bänder (Höhlen, Überhänge); die Makro-Oberfläche ist die EINE Quelle für Dichte UND Hydrosphäre.
    // ===== FERNE BINNENGEWAESSER: die seed-deterministischen KACHELN =====
    // Die Heimat-Region (state.hydrosphere, ±1024 m) bleibt unangetastet; jenseits liefert eine
    // lazy Kachel (2048 m, dieselbe Maschinerie) Seen·Flüsse = f(seed, Kachel) — für jeden Peer
    // gleich. Der Kachel-Schlüssel wohnt im Gelände-Gesetzbuch (gelaende-core.js
    // `kachelSchluessel`), Stamm und voxel-worker lesen ihn dort; Kacheln sind DERIVED (nie im
    // Snapshot), Welt-Regen leert sie.
    // Die EINE Region-Aufloesung fuer alle Hydro-Leser: das Gesetz des Kerns (gelaende-core `hydroRegion`).
    _hydroFor(x, z) {
        return globalThis.__gelaendeCore.hydroRegion(this._gelaende(), x, z);
    }

    // Stellt sicher, dass jede Kachel, die [x±r, z±r] schneidet, da ist oder im Faden entsteht (Heimat "0,0" immer): eine
    // fehlende wird bestellt (`_hydroBestellen`). Am Chunk-Build-Eingang gerufen (`_hydroSteht`) = die HARTE Garantie: kein
    // Chunk baut vor seiner Wasser/Erosions-Wahrheit (keine Kachel-Naht durch Build-Reihenfolge). → die Zahl der Kacheln, die
    // noch fehlen (0 = alle da). Bis zur Karte hydro-faden rechnete der Haupt-Faden jede neue Kachel hier synchron (235 ms
    // headless) und klonte danach den ganzen Zustand samt aller Kacheln in jeden Faden (0,82 MB je Faden und Kachel).
    // DER FRAGENDE HÄLT (wasser-halter): jede Kachel des Kastens trägt den Halter dieses Rufs (`_hydroHalter`, die Zeit der
    // letzten Frage), und der Räum-Gang lässt eine gehaltene Kachel stehen (`_hydroGehalten`), auch jenseits der Reichweite
    // ihrer Leser um den Spieler. Bis hier bestellte die Frage ± 2 048 m (`wasserStrom`) Kacheln, die der Räum-Gang
    // jenseits von 1 280 m (`_hydroReichweite`) warf, und die Frage bestellte sie neu: am Fluss −258 | −1133 in 60 s neunmal
    // geworfen, 4 · 3 · 5-mal bestellt, die Wasser-Wand der Nachwache 900 s in `__wasserDamm`.
    // `zusagen` (optional): nimmt das Versprechen jeder fehlenden Kachel des Kastens auf (`_hydroKasten`)
    _ensureHydroTilesAround(x, z, r, zusagen) {
        const h = this.state.hydrosphere;
        if (!h || !h.ready) return 0; // vor dem Worldgen gibt es keine Wahrheit zu kacheln
        const size = AnazhRealm.HYDROSPHERE.regionSize;
        const half = size / 2;
        const r0x = Math.floor((x - r + half) / size);
        const r1x = Math.floor((x + r + half) / size);
        const r0z = Math.floor((z - r + half) / size);
        const r1z = Math.floor((z + r + half) / size);
        if (!this.state.hydroTiles) this._hydroKacheln();
        const H = this._hydroHalter || (this._hydroHalter = new Map());
        const jetzt = performance.now();
        let fehlt = 0;
        for (let rx = r0x; rx <= r1x; rx++) {
            for (let rz = r0z; rz <= r1z; rz++) {
                if (rx === 0 && rz === 0) continue;
                const key = `${rx},${rz}`;
                H.set(key, jetzt);
                if (this.state.hydroTiles.has(key)) continue;
                fehlt++;
                const zusage = this._hydroBestellen(key, { x: rx * size - half, z: rz * size - half });
                if (zusagen) zusagen.push(zusage);
            }
        }
        if (H.size > AnazhRealm.HYDRO_HALTER.decke) this._hydroHalterDecke(jetzt);
        return fehlt;
    }

    // DAS WASSER EINES KASTENS (B1d; Cesium 2019 „Faster 3D Tiles“: nur die Kacheln des Ziels laden, 3D-Bauten 5,5× schneller): ein
    // Leser (die Ort-Wahl, das Raster der Stadt, die Nachbarn eines Orts, sein Wegenetz) wartet auf die Kacheln SEINES Kastens, nie
    // auf jede bestellte der Welt — bis hier hielt das Dorf am Sprung jede Kachel, die der Weg dorthin bestellt hatte. → null (der
    // Kasten liegt) oder das Versprechen seiner fehlenden Kacheln; kommt es, fragt der Nerv (gelaende-core `hydroKastenHaelt`) den Kasten
    _hydroKasten(x, z, r) {
        const zusagen = [];
        if (!this._ensureHydroTilesAround(x, z, r, zusagen)) return null;
        const welt = this._hydroWelt | 0;
        return Promise.all(zusagen).then(() => {
            const T = this.state.hydroTiles;
            if (welt !== (this._hydroWelt | 0) || !T) return; // eine neuere Welt kam ihm zuvor: ihr Kasten fragt neu
            const K = globalThis.__gelaendeCore;
            const fehlt = K.hydroKastenLuecke((k) => T.has(k), AnazhRealm.HYDROSPHERE.regionSize, x, z, r).length;
            const grund = K.hydroKastenHaelt(fehlt, zusagen.length);
            if (grund)
                this._bruchMelden(
                    `WASSER-KASTEN um ${Math.round(x)}/${Math.round(z)} (${Math.round(r)} m): ${grund} — Schwelle 0 (Cesium 2019) · Täter gelaende-boden _hydroKasten`
                );
        });
    }

    // DER HALTER EINER KACHEL (Leser: der Räum-Gang der Zell-Gedächtnisse, `lebt` der Einträge `_hydroBestellt` und
    // `hydroTiles`): gehalten, solange die letzte Frage nach ihr nicht länger als `HYDRO_HALTER.fristMs` zurückliegt. Danach
    // fällt der Halter, und die Kachel geht wie jede andere mit der Reichweite. → das Ende des Halts (ms, `performance.now`;
    // der Gang kommt dann wieder) oder false.
    _hydroGehalten(key) {
        const t = this._hydroHalter && this._hydroHalter.get(key);
        if (t === undefined) return false;
        const bis = t + AnazhRealm.HYDRO_HALTER.fristMs;
        if (performance.now() <= bis) return bis;
        this._hydroHalter.delete(key);
        return false;
    }
    // DIE DECKE DER HALTER: über `HYDRO_HALTER.decke` fallen zuerst die Halter jenseits der Frist; halten danach noch mehr
    // Kacheln, bricht es laut beim Namen (kein Leck still: ein Fragender, der jenseits jeder Reichweite um mehr Kacheln fragt,
    // als die Decke trägt).
    _hydroHalterDecke(jetzt) {
        const { fristMs, decke } = AnazhRealm.HYDRO_HALTER;
        for (const [k, t] of this._hydroHalter) if (jetzt - t > fristMs) this._hydroHalter.delete(k);
        if (this._hydroHalter.size > decke)
            this._bruchMelden(
                `HYDRO-HALTER: mehr als ${decke} Kacheln binnen ${fristMs} ms gefragt (die Decke der Halter)`
            );
    }

    // DIE KACHELN FOLGEN DEM BLICK (w28-speicher-ring; Koordinator 16.11.: `state.hydroTiles` 4,4 → 48,5 MB in der Dreier-Fahrt,
    // die Fluss-Orte der K4-Probe ±6 km): die Kacheln und ihre Bestellungen stehen in der EINEN Tafel der
    // Zell-Gedächtnisse (`ZELL_GEDAECHTNISSE`, Zelle = die Kachel, `HYDROSPHERE.regionSize`, um die Hälfte versetzt wie `_ensureHydroTilesAround`) —
    // BEIDE fallen, das erfüllte Versprechen der Bestellung hielt die Kachel sonst ein zweites Mal. Eine Kachel geht erst, wenn
    // kein Teil von ihr mehr in der Reichweite ihrer Leser liegt (`_hydroReichweite`); ihr Abschied (`_hydroGeht`) nimmt sie
    // aus jedem Faden und rechnet das Band neu. Der nächste Bau bestellt sie neu. Geleert wird beides mit jeder Welt.
    _hydroKacheln() {
        this._hydroBestellt = new Map();
        this._hydroHalter = new Map();
        this.state.hydroTiles = new Map();
        return { bestellt: this._hydroBestellt, kacheln: this.state.hydroTiles };
    }
    // DIE REICHWEITE DER KACHEL-LESER um den Spieler (m): der Takt der Wache (Ring + ½ Chunk + 300 m), das Fern-Wasser
    // (`_ensureFarWaterSheet`: Ring + 2,5 Chunks, mindestens `FAR_WATER.maxRadius`), die Streu bis an ihren Horizont samt
    // Region und Polster (`_scatterRegion`), der Wald-Plan an ihrem Rand (`_forestCellDarts`: Urteil + 1 Zelle), die Stelle des
    // Orts (`_zellOrt`: die Probe-Ringe jeder Zelle im Reich, `_siedlungReichweite` — Radeon 17.11.: sie bestellte die Kachel
    // 1 248 m fern 27-mal nach, als die Reichweite sie bei 720 m räumte). Der Fern-Ring bestellt keine Kachel (jenseits trägt er
    // den Meeresspiegel) — er liest, was diese Reichweite hält.
    _hydroReichweite() {
        const span = this._voxelChunkConfig(0).span;
        const R = this._voxelChunkConfig().ringRadius;
        return Math.max(
            (R + 0.5) * span + 300,
            (R + 2.5) * span,
            AnazhRealm.FAR_WATER.maxRadius,
            this._streuReichweite(),
            AnazhRealm._siedlungReichweite(this)
        );
    }
    // DER HORIZONT DER STREU um den Spieler (m): ihre Regionen bis `SCATTER.outerM` samt halber Region und Polster
    // (`_scatterRegion`), der Wald-Plan an ihrem Rand (`_forestCellDarts`: Urteil + 1 Zelle) — so weit lesen Streu-Marke,
    // Lookup und Freistand ihre Zellen.
    _streuReichweite() {
        const S = AnazhRealm.SCATTER;
        return S.outerM + S.regionM / 2 + 16 + (AnazhRealm.WALD_PLAN.urteil + 1) * AnazhRealm.FOREST.cell;
    }
    // Der Abschied der gefallenen Kacheln: jeder Faden lässt sie (`hydro-geht`, der EINE Sender in der Reihe des Zustands), das
    // globale Band folgt den Kacheln, die bleiben.
    _hydroGeht(schluessel) {
        this._voxelZustandPost({ type: "hydro-geht", keys: schluessel });
        this._computeHydroBand();
    }

    // DIE WAHRHEIT VOR DEM BAU (Karte hydro-faden): die Heimat steht und jede Kachel um den Chunk (cx, cz) samt 64 m Polster
    // für die Leser über die Grenze ist da — sonst ist sie bestellt, und der Bau wartet (false).
    _hydroSteht(cx, cz) {
        const h = this.state.hydrosphere;
        if (!h || !h.ready) return false;
        const { span } = this._voxelChunkConfig(0);
        const half = span / 2;
        return !this._ensureHydroTilesAround(cx * span + half, cz * span + half, half + 64);
    }

    // Slope + Rock-Exposure als abgeleitete Welt-Felder direkt aus `_voxelSurfaceY` — am Genese-Leser
    // (Spawn/Streu/Boden/Material), NICHT in worldFieldAt (Hot-Path). Vier `_voxelSurfaceY`-Calls pro
    // Slope: OK für Punkt-Probes, nicht für Massen-Aufrufe.
    // h_dx, h_dz: Δ über 2 m → slope dimensionslos (m/m): ~0 flach, ~1 = 45°, ~2 Klippe.
    _slopeAt(x, z, surf, eps, aus, fuss) {
        // Die EINE Platzierungs-Slope-Quelle: |∇h| (m/m); Sampler + eps sind Parameter — Gras reicht die
        // gecachte surfMap, der Scatter-Bäcker getTerrainHeightAt ±2 m, Default _voxelSurfaceY. So lesen Gras
        // und Fels DIESELBE Steilheit. Die Fragment-Slope `aSlope`/`_steep` (Fels-FARBE) bleibt bewusst
        // getrennt (gerenderte Normale pro Pixel). `aus` (DARF) nimmt den Gradienten selbst (gx, gz: die Ebene des
        // Hangs, auf der ein Büschel der Nah-Wiese steht, `_nahWieseKachelDaten`).
        // DIE EBENE, DIE ÜBER KEINE KANTE KIPPT (w21-wiese-fern): reicht der Rufer die Höhe des Fußes (`fuss`), trägt `aus` je
        // Achse den MINMOD der einseitigen Steigungen — gleiches Vorzeichen: die flachere, sonst 0 (Kamm und Mulde tragen die
        // waagrechte Tangente). Auf dem gleichmäßigen Hang ist sie die zentrale; über einer Kante, einem Kamm oder einem Riss
        // der Boden-Karte kippt sie nicht in den Fall. Bis dahin las das Büschel die zentrale Differenz über ±1 m: neben einem
        // Riss von 24 m stand es auf einer Ebene mit Gradient 12,4, ein Büschel der Ferne spannte 72–84 m Höhe (Genesis-Ort,
        // Null-Renderer). Der Betrag (die Steilheit der Platzierung) bleibt der zentrale.
        const s = surf || ((px, pz) => this._voxelSurfaceY(px, pz));
        const e = eps || 1;
        const yE = s(x + e, z);
        const yW = s(x - e, z);
        const yN = s(x, z - e);
        const yS = s(x, z + e);
        if (!Number.isFinite(yE) || !Number.isFinite(yW) || !Number.isFinite(yN) || !Number.isFinite(yS)) {
            if (aus) aus.gx = aus.gz = 0;
            return 0;
        }
        const dxh = (yE - yW) / (2 * e);
        const dzh = (yS - yN) / (2 * e);
        const mm = (a, b) => (a * b <= 0 ? 0 : Math.abs(a) < Math.abs(b) ? a : b);
        if (aus && Number.isFinite(fuss))
            [aus.gx, aus.gz] = [mm((yE - fuss) / e, (fuss - yW) / e), mm((yS - fuss) / e, (fuss - yN) / e)];
        else if (aus) [aus.gx, aus.gz] = [dxh, dzh];
        return Math.hypot(dxh, dzh);
    }

    // Rock-Exposure: die Freilegung des Kerns (gelaende-core `felsFrei`, B19: 35° → 45°) am Gefälle tan β → [0, 1]
    _rockExposureAt(x, z) {
        const tan = this._slopeAt(x, z);
        return globalThis.__gelaendeCore.felsFrei(1 - 1 / Math.sqrt(1 + tan * tan));
    }

    // DIE EINE 2D-HÖHE der Welt: das Gelände-Gesetzbuch (gelaende-core.js `hoehe` — der Term-Auswerter des Erbguts,
    // der Wildnis-Term, der Makro-Anker) an der Lage dieser Welt. Liest jeder Leser der Höhe (Dichte, Hydrosphäre,
    // Fern-Ring, Spawn-Ort, Erosion); der voxel-worker ruft DASSELBE Gesetzbuch mit seinem Zustand (kein Spiegel).
    // `aus` (optional) trägt den Hang der Fläche (`hang`, tan) — der Spalten-Kontext liest ihn für die Höhlen-Mündung.
    _terrainMacroSurfaceY(x, z, includeDetail = true, aus) {
        return globalThis.__gelaendeCore.hoehe(this._gelaende(), x, z, includeDetail, aus);
    }

    // DIE HÖHE DER SAAT: dasselbe Gesetzbuch an derselben Lage OHNE den Erdbau der Orte (die Terme des Erbguts allein) — eine
    // Funktion von Saat und Gesetz, auf jeder Seite und nach jedem Reload dieselbe, gleich, wann ein Ort seinen Erdbau legt.
    // Leser: was aus der Saat allein würfelt (die Boden-Klasse des Bestands, `_bodenKlasseAt`). Die Lage ist eine Sicht auf
    // `_gelaende()` (kein zweiter Speicher: dieselben lebenden Leser, kopiert — eine Sicht erbt nie), nur ihr Erdbau ist leer.
    _terrainSaatY(x, z, includeDetail = true, aus) {
        const basis = this._gelaende();
        let S = this._gelaendeSaat;
        if (!S || S.basis !== basis) {
            const leser = Object.getOwnPropertyDescriptors(basis);
            leser.erdbau = { get: () => null, enumerable: true, configurable: true };
            S = this._gelaendeSaat = { basis, lage: Object.defineProperties({}, leser) };
        }
        return globalThis.__gelaendeCore.hoehe(S.lage, x, z, includeDetail, aus);
    }

    // DER HANG UNTER DEM REGEN (karte2.leben.kopplung.leben-formt-planet#2, „Wurzeln halten den Hang"): das Gesetz ist Kern
    // (gelaende-core `HANG`: der Regen füllt den Hangboden, die Wurzeln des Bewuchses halten ihn, FS < 1 rutscht er ab); der
    // Wirt trägt seine Zellen (Kante `HANG.zelleM`) im Ring `HANG.reichM` um den Spieler — die Kosten folgen dem Ort des Spielers
    // und der Änderung, nie der Welt: je Takt höchstens `HANG.takt` Zellen, nah zuerst, jede über die Zeit seit ihrem letzten
    // Schritt (der Regen am Ort `_wetterFeldAm`, Stück für Stück je Zug), ein Hang, der auch gesättigt ohne Wurzel hält
    // (`hangFest`), fragt nie wieder. Was abgeht, ist ein FELD-AKT der Seite (`_feldAkt` „hang", er reist): der Regen am Hang trägt
    // den Eingriff ihres Spielers (`_wetterFeldAm`), also ist die Rutschung ihre Eingabe — sie wirkt auf jeder Seite zu ihrem Stempel
    // in der EINEN Folge des Felds (`_feldTakt` → `_hangWirkt`), und erst das Wirken legt sie in die EINE Edit-Karte. Bis hier schrieb
    // jede Seite ihre eigenen Rutschungen direkt aus ihrem Ring und ihrem Regen (gate:mp-sync (e): „edits VERSCHIEDEN · boden
    // VERSCHIEDEN“, A 26 Edits für zwei Edits und einen Bau). Gibt zurück, ob ein Hang abging. Leser: der Takt
    // (`_loopWeatherAndGrowth`) und die Frage nach der Rutschung (`_rutschung`).
    _hangTakt(budget) {
        const st = this.state;
        if ((this._wandSeiten && this._wandSeiten.length) || (this._wandWerk && this._wandWerk.size)) this._wandWerkTakt(st.camera); // prettier-ignore
        const G = globalThis.__gelaendeCore;
        if (!st.worldMeta || !st.playerMesh || !G || !G.HANG) return false;
        const H = G.HANG;
        const jetzt = st.spielZeit || 0;
        let Z = this._hangStandJetzt();
        // DER SPRUNG DER UHR IST RECHNUNG, NIE GESCHICHTE (Satz 8; platz7 Fund 99df6ccab5: 43 Kegel aus einem Tausch, +22 je fremdem
        // Akt): ging die Welt-Uhr seit dem letzten Takt zurück oder weiter als EIN Wetter-Zug, vergisst der Stand seine Zellen — jede
        // entsteht neu wie beim kalten Laden (`_hangZelle`: was schon unter der Vorgeschichte nicht hält, ist still längst abgegangen).
        // Bis A136 rechnete der erste Schritt nach dem Sprung den Regen des ganzen Fensters nach und schrieb den Abriss als Erdbau.
        const sprung = AnazhRealm.hangUhrSprung(Z.uhr, jetzt, AnazhRealm.WETTER_ZUG_SEK);
        if (sprung) Z = this._hangStandNeu(Z, jetzt);
        Z.uhr = jetzt;
        const p = st.playerMesh.position;
        const s = H.zelleM;
        const [mx, mz] = [Math.floor(p.x / (4 * s)), Math.floor(p.z / (4 * s))];
        if (!Z.mitte || Z.mitte[0] !== mx || Z.mitte[1] !== mz) {
            // der Ring um den Spieler, nah zuerst (neu, wenn er in einen anderen Block von 4 Zellen tritt; der Ring trägt die Diagonale
            // des Blocks dazu, so deckt er `reichM` um jeden Stand bis zum nächsten Neubau)
            Z.mitte = [mx, mz];
            const RM = H.reichM + 4 * s * Math.SQRT2;
            const R = Math.ceil(RM / s);
            const [cx0, cz0] = [Math.floor(p.x / s), Math.floor(p.z / s)];
            const ring = [];
            for (let i = -R; i <= R; i++)
                for (let j = -R; j <= R; j++) {
                    const d = Math.hypot(i, j) * s;
                    if (d <= RM) ring.push([d, cx0 + i, cz0 + j]);
                }
            ring.sort((a, b) => a[0] - b[0]);
            Z.ring = ring.map((r) => [r[1], r[2]]);
            Z.i = 0;
            // was hinter dem Ring liegt, fällt (der Speicher folgt dem Ort, nie dem Weg; ein abgegangener Hang kehrt als `fest`
            // zurück — sein Abriss steht in der Edit-Karte)
            for (const [key, c] of Z.zellen) if (Math.hypot(c.x - p.x, c.z - p.z) > RM + 4 * s) Z.zellen.delete(key);
        }
        const n = Math.min(budget == null ? H.takt : budget, Z.ring.length);
        const neuMax = budget == null ? H.neuTakt : Infinity;
        let neu = 0;
        let ging = false;
        for (let k = 0; k < n; k++) {
            const [cx, cz] = Z.ring[Z.i];
            Z.i = (Z.i + 1) % Z.ring.length;
            const key = cx * 65536 + cz;
            let c = Z.zellen.get(key);
            if (!c) {
                if (neu >= neuMax) continue;
                neu++;
                c = this._hangZelle(cx, cz, jetzt);
                Z.zellen.set(key, c);
            }
            if (c.fest) continue;
            this._hangSchritt(c, jetzt);
            if (!ging && c.fs < 1) {
                c.fest = true; // die Seite fragt die Zelle nie wieder: ihr Akt ist gesandt, sein Wirken legt den Abriss
                // DER NERV AM ABGANG (die Ratsche, O(1)): Geschichte schreibt nur ein Schritt in der stetigen Uhr dieses Stands unter
                // dem Kern, unter dem er entstand — sonst ist der Abriss nachgerechnet (Schwelle aus Satz 8: 0 Edits aus Rechnung)
                const riss = AnazhRealm.hangAbgangHaelt(c, Z, G);
                if (riss)
                    this._bruchMelden(
                        `HANG AUS RECHNUNG: ${riss} an Zelle ${cx},${cz} fs ${c.fs.toFixed(3)} · Täter gelaende-boden _hangTakt (platz1 A136)`
                    );
                ging = this._feldAkt({ art: "hang", w: jetzt, x: c.x, z: c.z }, true);
            }
        }
        return ging;
    }

    // DER STAND DES HANGS dieser Welt (die Zellen im Ring, der Ring, die Rutschungen, die Wege): ein GEDÄCHTNIS, sein Schlüssel ist
    // `worldMeta` und der Kern des Geländes (`__gelaendeCore`, ein heißer Tausch legt ihn neu) — tauscht der Kern, entsteht jede
    // Zelle unter seinem Gesetz neu wie beim kalten Laden; die Rutschungen sind Geschichte und gehen mit (`_hangStandNeu`)
    _hangStandJetzt() {
        const wm = this.state.worldMeta;
        const Z = this._hangStand;
        if (Z && Z.wm === wm && Z.kern === globalThis.__gelaendeCore) return Z;
        return this._hangStandNeu(Z && Z.wm === wm ? Z : null, this.state.spielZeit || 0);
    }

    // DER STAND NEU ab der Welt-Uhr `seit` (die stetige Uhr beginnt): leer an Zellen, die Rutschungen von `alt` (derselben Welt) bleiben
    _hangStandNeu(alt, seit) {
        return (this._hangStand = {
            wm: this.state.worldMeta,
            kern: globalThis.__gelaendeCore,
            seit,
            uhr: seit,
            zellen: new Map(),
            ring: [],
            mitte: null,
            i: 0,
            rutsche: alt ? alt.rutsche : [],
            aus: {},
            pfad: null,
        });
    }

    // DER GRUND DER ZELLE (cx, cz): ihre Mitte, der Hang der Saat und das Korn mit seinem Boden (`hangBoden`) — der Boden ist `null`,
    // wo nichts abgehen kann: ein Graben (ein Edit „carve" über der Mitte: ein Abriss, ein Spaten) nahm ihn schon, oder der Hang
    // hält auch gesättigt ohne jede Wurzel (`hangFest`). Eine Funktion von Saat, Gesetz und Edit-Karte — auf jeder Seite dieselbe.
    // `vor` (mp-folge): der Schlüssel des Akts, der ihn fragt — es zählen nur die Edits vor ihm in der EINEN Folge (`editVor`)
    _hangGrund(cx, cz, vor = null) {
        const G = globalThis.__gelaendeCore;
        const H = G.HANG;
        const [x, z] = [(cx + 0.5) * H.zelleM, (cz + 0.5) * H.zelleM];
        const aus = this._hangGrundAus || (this._hangGrundAus = {});
        this._terrainSaatY(x, z, true, aus);
        const g = { x, z, tan: aus.hang || 0, boden: null };
        const wm = this.state.worldMeta;
        if (wm.voxelEdits && wm.voxelEdits.length) {
            const eds = G.editsAm(this._voxelEditKarte(), x, z) || [];
            if (
                eds.some(
                    (e) => e && e.mode === "carve" && Math.hypot(e.x - x, e.z - z) <= e.r && (!vor || G.editVor(e, vor))
                )
            )
                return g;
        }
        const boden = G.hangBoden(G.korn(this._gelaende(), x, z));
        if (!G.hangFest(g.tan, boden, this.state.gravity)) g.boden = boden;
        return g;
    }

    // DIE HANG-ZELLE (cx, cz): ihr Grund (`_hangGrund`) und ihr Wasser zur Welt-Uhr `jetzt` — die Vorfeuchte aus dem Regen, den die
    // Front der Welt trug (`_hangVorfeuchte`). Wo der Grund keinen Boden trägt, der abgehen könnte, ist sie fest.
    _hangZelle(cx, cz, jetzt) {
        const G = globalThis.__gelaendeCore;
        const g = this._hangGrund(cx, cz);
        const { x, z, tan } = g;
        const c = { x, z, tan, boden: g.boden, W: 0, t: jetzt, fs: Infinity, fest: true, sd: 0 };
        if (!c.boden) return c;
        c.fest = false;
        c.sd = this._forestStandDensity(x, z);
        c.W = this._hangVorfeuchte(c);
        c.fs = G.hangHalt(
            tan,
            c.boden,
            G.hangSattheit(c.W, tan),
            G.hangWurzel(this._hangDeckung(c)),
            this.state.gravity
        );
        // die Welt ist der Stand NACH ihrer Vorgeschichte: ein Hang, der schon unter dem Regen der Vorfeuchte nicht hält, ist
        // längst abgegangen (sein Boden liegt nicht mehr am Hang) — er rutscht nie bei der Ankunft, nur ein Regen über die
        // Vorgeschichte hinaus bringt einen haltenden Hang zu Fall
        if (!(c.fs >= 1)) c.fest = true;
        return c;
    }

    // DIE DECKUNG DES BEWUCHSES an der Zelle [0, 1]: die Bestandsdichte des Walds (der EINE Regler gerodet ↔ bewaldet, gelaende-core
    // `hangDeckung`), gelichtet von der Narbe eines Brands, bis sein Wald nachwuchs (`_brandNarbe`: m die Narbe, wald die Folge)
    _hangDeckung(c) {
        const f = globalThis.__gelaendeCore.hangDeckung(c.sd);
        const n = this._tatIndex().brand.length ? this._brandNarbe(c.x, c.z) : null;
        return n ? f * (1 - n.m * (1 - n.wald)) : f;
    }

    // DER SCHRITT EINER ZELLE bis zur Welt-Uhr `jetzt`: der Regen am Ort (`_wetterFeldAm` ohne Relief, die Stärke × `ABFLUSS_CN.mm`
    // mm/h) Stück für Stück je Wetter-Zug, das Wasser im Boden (`hangWasser`, exakt je Stück) und die Standsicherheit (`hangHalt`)
    _hangSchritt(c, jetzt) {
        const G = globalThis.__gelaendeCore;
        c.vor = c.t; // wo der Schritt begann (der Nerv am Abgang, `hangAbgangHaelt`)
        if (!(jetzt > c.t)) {
            c.t = jetzt;
            return;
        }
        const tagS = this._kalender().tagS;
        const Zs = AnazhRealm.WETTER_ZUG_SEK;
        const f = this._hangDeckung(c);
        const aus = this._hangStand.aus;
        let t = c.t;
        while (t < jetzt) {
            const t1 = Math.min(jetzt, t + Zs);
            const r = this._wetterFeldAm(c.x, c.z, (t + t1) / 2, aus, false).rain;
            c.W = G.hangWasser(c.W, r * G.ABFLUSS_CN.mm, ((t1 - t) * 24) / tagS, c.boden, c.tan, f);
            t = t1;
        }
        c.t = jetzt;
        c.fs = G.hangHalt(c.tan, c.boden, G.hangSattheit(c.W, c.tan), G.hangWurzel(f), this.state.gravity);
    }

    // DIE VORFEUCHTE einer neuen Zelle (mm): der Regen der Front über das Fenster des Pegels (`LAUF.fenster` Tage, `_regenVergangen`
    // an der Welt-Mitte — die Vorgeschichte ist EINE der Welt, wie die Nässe-Dosis `_regenSprung`), gefaltet durch den Speicher der
    // Zelle. Der Weg wird je Wetter-Zug einmal gelegt; die Zelle beginnt nie trocken, wenn die Welt vor ihr regnete.
    _hangVorfeuchte(c) {
        const G = globalThis.__gelaendeCore;
        const Z = this._hangStand;
        const { normS } = this._kalender();
        const k1 = this._kalenderZeit();
        const zug = Math.floor(k1 / AnazhRealm.WETTER_ZUG_SEK);
        if (!Z.pfad || Z.pfad.zug !== zug)
            Z.pfad = { zug, k1, S: this._regenVergangen(0, 0, k1 - G.LAUF.fenster * normS, k1, []) };
        const S = Z.pfad.S;
        const stunde = normS / 24;
        const f = this._hangDeckung(c);
        let W = 0;
        for (let i = 0; i + 1 < S.length; i += 2) {
            const t0 = S[i];
            const t1 = i + 3 < S.length ? S[i + 2] : Z.pfad.k1;
            if (!(t1 > t0)) continue;
            const r = i + 3 < S.length ? (S[i + 1] + S[i + 3]) / 2 : S[i + 1];
            W = G.hangWasser(W, r * G.ABFLUSS_CN.mm, (t1 - t0) / stunde, c.boden, c.tan, f);
        }
        return W;
    }

    // DER HANG GEHT AB (FS < 1): der Boden der Zelle gleitet auf seiner Gleitfläche, der Mächtigkeit `hangTiefe` unter der Fläche —
    // der Abriss sind Gräben im Gitter `HANG.rutschSchritt` über der Zelle (je ein Edit „carve", sein ebener Grund die Gleitfläche
    // unter seiner Mitte: hangab treppt er mit dem Hang), die Ablagerung Füllungen hangab am Fuß (je ein Edit „fill"), deren
    // Krone das Volumen des Abrisses trägt (gelaende-core `editHoehe` misst beide über demselben Gitter). Die Zellen, deren Mitte
    // im Abriss liegt, tragen danach keinen Boden mehr. Merkt die Rutschung (Lage, Volumen, ihre Edits, ihr Stempel `w`) für
    // `_rutschung`. Gerufen nur vom Wirken des Akts (`_hangWirkt`).
    _hangRutscht(c, w) {
        const G = globalThis.__gelaendeCore;
        const H = G.HANG;
        const Z = this._hangStandJetzt();
        const tiefe = G.hangTiefe(c.tan);
        // die Fallrichtung des Hangs (die Saat, zentrale Differenzen über 2 m)
        const e = 2;
        const gx = this._terrainSaatY(c.x + e, c.z) - this._terrainSaatY(c.x - e, c.z);
        const gz = this._terrainSaatY(c.x, c.z + e) - this._terrainSaatY(c.x, c.z - e);
        const gl = Math.hypot(gx, gz) || 1;
        const [fx, fz] = [-gx / gl, -gz / gl];
        // DIE FLÄCHE DER RUTSCHUNG ist eine Funktion von Saat, Gesetz und Edit-Karte (die Höhe der Saat `_terrainSaatY` unter den
        // Edits am Ort, gelaende-core `editHoehe`) — auf jeder Seite und nach jedem Reload dieselbe, gleich, welchen Erdbau eines
        // Orts und welche Hydro-Kachel die Seite beim Wirken schon trug. Bis heil-mp-akte las sie die Lage der Seite
        // (`_voxelSurfaceY`): gate:mp-sync (e) „edits VERSCHIEDEN · boden VERSCHIEDEN“ bei gleicher Zahl der Edits (CI 2 von 3
        // Läufen um main da8e1e70); eine Seite mit anderer Lage schrieb denselben Akt mit anderer Höhe (gate:wasser-leben R2)
        // … UND DER FOLGE (mp-folge): sie liest nur die Edits VOR ihrem Schlüssel (`vor`: ihr Stempel `w`, ihr Urheber die Zelle) —
        // ein Spieler-Edit, der später gestempelt ist, steht nach ihr, auch wenn ihn diese Seite schon trägt (der Gräber sieht seinen
        // Graben sofort, sein Mitspieler erst bei Ankunft: bis hier rechnete A die Rutschung über dem Graben, B ohne ihn)
        const K = this._voxelEditKarte();
        const von = `hang:${Math.floor(c.x / H.zelleM)},${Math.floor(c.z / H.zelleM)}`;
        const vor = { w, k: von + "|" };
        const davor = (L) => (L ? L.filter((e) => G.editVor(e, vor)) : []);
        const flaeche = (x, z) => G.editHoehe(this._terrainSaatY(x, z), x, z, davor(G.editsAm(K, x, z)));
        const abriss = [];
        const q = H.rutschSchritt;
        for (let i = -1; i <= 1; i++)
            for (let j = -1; j <= 1; j++) {
                const [x, z] = [c.x + i * q, c.z + j * q];
                const y = flaeche(x, z);
                if (!Number.isFinite(y)) continue;
                abriss.push({ x, y: y - tiefe + H.rutschR, z, r: H.rutschR, mode: "carve" });
            }
        if (!abriss.length) {
            c.fest = true;
            return false;
        }
        // die Ablagerung: EIN Schwemmfächer ab dem Fuß des Abrisses hangab; er trägt, was der Abriss nahm — EINE Bilanz (gelaende-core
        // `bilanzEdits`, Exner 1925) über die gemeinsame Fläche, dieselbe wie die der Spülung im Graben (`_grabenSpuelt`)
        const L = q + H.rutschR + 1;
        const fuss = [c.x + fx * L, c.z + fz * L];
        const { edits, A: V, D } = G.bilanzEdits(flaeche, abriss, { x: fuss[0], z: fuss[1], dx: fx, dz: fz, achse: (qx, qz) => this._kegelAchse(qx, qz) }); // prettier-ignore
        const gelegt = this._bilanzLegen(edits, V, D, (n) => ({ w, von, n }), `hang ${von}`);
        const rutsch = { x: c.x, z: c.z, V, tiefe, fuss, edits: gelegt, t: w };
        Z.rutsche.push(rutsch);
        c.fest = true;
        c.rutschM3 = V;
        // der Abriss nahm den Boden auch der Nachbarn, deren Mitte in ihm liegt
        for (const n of Z.zellen.values())
            if (!n.fest && abriss.some((a) => Math.hypot(a.x - n.x, a.z - n.z) <= a.r)) n.fest = true;
        return true;
    }

    // DIE BILANZ LEGT (Rutschung und Spülung): die Edits in die Karte, jede mit ihrer Folge; DER NERV (Exner 1925, Steinritz 2024
    // Gebiet 3: Ablage/Abtrag 0,92, Band ± 10 %) — still, solange die Bilanz hält und die Karte jede Edit nahm, sonst Ort, D/A und Täter
    _bilanzLegen(edits, A, D, folge, ort) {
        const G = globalThis.__gelaendeCore;
        const gelegt = edits.filter((ed, n) => this._addVoxelEdit(ed.x, ed.y, ed.z, ed.r, ed.mode, folge(n)));
        const riss = G.bilanzHaelt(A, D);
        if (riss || gelegt.length !== edits.length)
            this._bruchMelden(
                `bilanz ${ort}: Ablage/Abtrag ${riss ? riss.wert.toFixed(2) : (D / Math.max(1e-9, A)).toFixed(2)} (Band ${G.BILANZ.soll.toFixed(2)} ± ${G.BILANZ.band * 100} %, Schwebfracht ${G.BILANZ.schwebe.toFixed(3)}), Edits ${edits.length} → gelegt ${gelegt.length} · Täter gelaende-core bilanzEdits (platz7 C56)`
            );
        return gelegt;
    }

    // DAS WASSER IM GRABEN GRÄBT (planet.relief.wandel#1): ein Graben (`voxel_carve`), dessen Sohle unter dem Spiegel der Stelle liegt
    // (`_waterLevelAt`, eine Funktion von Saat und Ort), führt Wasser der Tiefe h über das Gefälle S der Saat; die Schubspannung trägt
    // nach Meyer-Peter & Müller 1948 Korn aus (gelaende-core `grabenSpuelung`), die Sohle sinkt um Δη nach `SPUEL.dauerS`, und was sie
    // verlor, liegt am Auslauf hangab (`bilanzEdits`). Eine GESCHICHTE am Edit des Grabens: auf jeder Seite derselbe Akt in derselben
    // Folge (`folge(n)` des DSL-Akts), danach gilt wieder die Edit-Karte. → { tiefeM, minuten, A, D } oder null (trocken, flach).
    _grabenSpuelt(x, y, z, r, folge) {
        const G = globalThis.__gelaendeCore;
        const P = G && G.SPUEL;
        if (!P || typeof this._waterLevelAt !== "function") return null;
        const spiegel = this._waterLevelAt(x, z);
        const h = Number(spiegel) - (y - r);
        if (!Number.isFinite(h) || h <= 0) return null;
        const { S } = this._kegelAchse(x, z);
        if (!(S > 0)) return null;
        const sp = G.grabenSpuelung(Math.min(h, r), S, P.kornMm, 2 * r);
        const { tauS, stufen } = G.spuelStufen(sp);
        if (!stufen.length) return null;
        // DIE GESCHICHTE (C56): der Graben zu seinem Stempel t0, danach die Sohle als Funktion der Uhr (`spuelStufen`, Sumer 1992:
        // d∞·(1 − e^(−t/τ))) — je 5 cm ein Feld-Akt „spuel“ zu seiner Zeit in der EINEN Folge (`_feldAkt`, `_spuelWirkt`); nach
        // einem Sprung der Uhr wirkt die Folge alle fälligen, wie ein kalter Lauf sie trüge. Bis C56 lag alles im Moment des Grabens.
        const t0 = folge().w;
        for (const s of stufen) this._feldAkt({ art: "spuel", w: t0 + s.dtS, x, z, a: [y, r, s.n] }, false);
        // die Bilanz der ersten Stufe, wie ihr Akt sie legen wird (dieselbe reine Rechnung, nichts gelegt)
        const { A, D } = this._spuelBilanz(x, y - stufen[0].d, z, r);
        return {
            tiefeM: G.spuelTiefeBei(P.dauerS, tauS),
            minuten: stufen[0].dtS / 60,
            tauS,
            A,
            D,
            tauStern: sp.tauStern,
        };
    }
    // die Bilanz einer Stufe: die Sohle auf ySohle über der Fläche der Karte JETZT (die Stufen davor stehen schon), der Fächer hangab
    _spuelBilanz(x, ySohle, z, r) {
        const G = globalThis.__gelaendeCore;
        const K = this._voxelEditKarte();
        const { dx: fx, dz: fz } = this._kegelAchse(x, z);
        const flaeche = (qx, qz) => G.editHoehe(this._terrainSaatY(qx, qz), qx, qz, G.editsAm(K, qx, qz) || []);
        const apex = {
            x: x + fx * (r + 1),
            z: z + fz * (r + 1),
            dx: fx,
            dz: fz,
            achse: (qx, qz) => this._kegelAchse(qx, qz),
        };
        return G.bilanzEdits(flaeche, [{ x, y: ySohle, z, r, mode: "carve" }], apex);
    }
    // DIE STUFE WIRKT (Feld-Akt „spuel“ zu seinem Stempel): nur, solange der Graben steht (zurückgenommen → nichts), und einmal
    // (die Sohle der Stufe liegt schon → nichts); sonst Sohle und Fächer mit ihrer Bilanz (`_bilanzLegen`, der Nerv)
    _spuelWirkt(akt) {
        const G = globalThis.__gelaendeCore;
        const [y, r, n] = akt.a || [];
        const ySohle = y - n * G.SPUEL.sichtbarM;
        const L = G.editsAm(this._voxelEditKarte(), akt.x, akt.z) || [];
        const gleich = (e, yy) => e.mode === "carve" && Math.abs(e.x - akt.x) < 0.02 && Math.abs(e.z - akt.z) < 0.02 && Math.abs(e.r - r) < 0.02 && Math.abs(e.y - yy) < 0.02; // prettier-ignore
        if (!L.some((e) => gleich(e, y)) || L.some((e) => gleich(e, ySohle))) return false;
        const { edits, A, D } = this._spuelBilanz(akt.x, ySohle, akt.z, r);
        const von = `spuel:${Math.round(akt.x)},${Math.round(akt.z)}`;
        this._bilanzLegen(edits, A, D, (i) => ({ w: akt.w, von, n: i }), `graben ${von} Stufe ${n}`);
        return true;
    }

    // DIE ACHSE DES FÄCHERS (C56): hangab der Saat am Ort, −∇ über ±2 m — eine FUNKTION von Saat und Ort, kein gehaltener Wert:
    // der Kegel-Edit trägt sie beim Setzen, nach dem Laden und im Worker aus derselben Rechnung (`kegelDicke` legt den Sektor
    // um sie). → { dx, dz (Einheit, 0 auf ebener Saat), S (Gefälle) }
    _kegelAchse(x, z) {
        const e = 2;
        const gx = this._terrainSaatY(x + e, z) - this._terrainSaatY(x - e, z);
        const gz = this._terrainSaatY(x, z + e) - this._terrainSaatY(x, z - e);
        const gl = Math.hypot(gx, gz);
        return gl > 0 ? { dx: -gx / gl, dz: -gz / gl, S: gl / (2 * e) } : { dx: 0, dz: 0, S: 0 };
    }
    // der Kegel-Edit mit seiner Achse (eine Kopie; andere Edits unverändert)
    _kegelMitAchse(e) {
        if (!e || e.mode !== "kegel") return e;
        const { dx, dz } = this._kegelAchse(e.x, e.z);
        return { ...e, dx, dz };
    }

    // DIE RUTSCHUNG WIRKT (der Feld-Akt „hang", `_feldAktWirkt`, zu seinem Stempel `w` in der EINEN Folge): am Grund der Zelle unter
    // (x, z) — auf jeder Seite derselbe aus Saat, Gesetz und Edit-Karte (`_hangGrund`), gleich, wessen Regen sie fällte. Das Wirken ist
    // EINES je Hang: ein zweiter Akt derselben Zelle (zwei Seiten fällten sie, ein Akt kam über den Stand oder das Nachholen erneut)
    // findet den Abriss über ihrer Mitte und schreibt nichts; ein Hang, der auch gesättigt ohne Wurzel hält, geht nie ab.
    _hangWirkt(x, z, w) {
        const H = globalThis.__gelaendeCore.HANG;
        const [cx, cz] = [Math.floor(x / H.zelleM), Math.floor(z / H.zelleM)];
        const c = this._hangStandJetzt().zellen.get(cx * 65536 + cz);
        if (c) c.fest = true;
        // die Grenze schließt die EIGENEN Edits des Akts ein (`hang:cx,cz|n|…` mit seinem w): wirkt derselbe Akt ein zweites Mal
        // (gate:wasser-leben R2 „jeder Akt zweimal: nichts“), nahm sein eigener Abriss den Grund schon — beim ersten Wirken gibt es sie nicht
        const g = this._hangGrund(cx, cz, { w, k: `hang:${cx},${cz}|\uffff` });
        return g.boden ? this._hangRutscht(g, w) : false;
    }

    // DIE RUTSCHUNG AM ORT (x, z): das Volumen (m³) der Rutschungen, deren Abriss oder Ablagerung den Ort deckt (0 ohne) — Leser:
    // die Station der Sprosse leben-formt-planet#2 („Rutschung sichtbar")
    _rutschung(x, z) {
        const Z = this._hangStand;
        if (!Z) return 0;
        let V = 0;
        for (const r of Z.rutsche) if (r.edits.some((e) => Math.hypot(e.x - x, e.z - z) <= e.r)) V += r.V;
        return V;
    }

    // DER RUFER GELÄNDE-FORM (A145, kette.md Glied 4): jede Entwurf-Seite, deren Welt-Block als VORKOMMEN die Gelände-Form nennt,
    // legt `WELT.KERN.feld` am Eintrag ihres Buchs (der Vulkan des Orts, planet-core `planetVulkanDesOrts`) in den Grund — ein Apparat,
    // nie ein Satz je Entwurf: Seite → `entwurfWeltBlock` → `entwurfEinKern` → `WELT.bindung(w)` → `KERN.derive` → zwei Gitter als
    // GEDÄCHTNIS im Term (`form`, Schlüssel sha · Eintrag · Tag · Prüfsumme; gleich → kein Neubau). Der Kegel des Planeten fällt dort
    // (`gross.kegel` → gelaende-core `grossNormal` `ohne`): EINE Form je Ort. Walker 1973 / Wood 1980: Kegel H/D ≈ 0,18, das Gitter
    // reicht bis 2 R (der Vorversuch: jenseits 1,5 R trägt das Feld nur noch sein Fernfeld, 7,5 m am Median-Eintrag).
    // `ohne`: derselbe Ruf ohne die Seiten — der Grund des Planeten mit seinem Kegel, das Vorher des Paars (`entwurf integriere`, Zweig Gelände-Form)
    // `reise`: der Ruf der Reise (`_ortTausch`) — er setzt das Gesetz und baut keinen Boden; die Reise baut ihn EINMAL mit Lage und
    // Form (bis hier baute die Form nach dem Bau der Reise ein zweites Mal, Fund 50e94e141e) und prüft dann `_gelaendeFormHaelt`
    // JEDES BUCH DER ART (A164): der Rufer liest jede Seite der Art gelaendeform, daheim wie am Planeten (Ort und Gesetz des Bodens
    // aus `_ortBodenHier`, wie `_linieRufen`); je Buch der Vertrag des Kerns (`FORM_BUECHER`): die Lage `formTafel` setzt eine Tafel
    // je Gestein (`_formTafelSetzen`), die Lage `formPolar` das Gitter am Eintrag des Planeten (unten). Bis A164 stieg er ohne Teil
    // `ort` aus und wählte nur die Seite am Buch planetVulkane — die Felswand des Entwurfs stand nie in der Welt, ihre Wand trug die
    // zweite Formel im Kern
    // DAS GEDÄCHTNIS DES PLANETEN AM ORT (A162, Satz 8): der Eintrag `planet-ort` ist eine reine Funktion seiner Frage (Samen, Breite,
    // Länge, Zeit-Achse) und des Planet-Fadens, der ihn rechnet — der Schlüssel trägt beide; die Reise an einen schon besuchten Ort
    // rechnete ihn neu (OMEN 16.12.: Planet 982 … 3 388 ms im Glied Form), wechselt der Faden, fällt das ganze Gedächtnis
    _formPlanet(frage, leser) {
        const k = JSON.stringify(frage);
        let G = this._formPlanetGed;
        if (!G || G.f !== this._planetFadenStand) G = this._formPlanetGed = { f: this._planetFadenStand, m: new Map() };
        const da = G.m.get(k);
        if (da) return da;
        const p = this._planetAuftrag(frage, leser);
        G.f = this._planetFadenStand;
        G.m.set(k, p);
        p.catch(() => G.m.get(k) === p && G.m.delete(k));
        if (G.m.size > 16) G.m.delete(G.m.keys().next().value);
        return p;
    }
    _gelaendeFormRufen(ohne = false, reise = false) {
        const wm = this.state.worldMeta;
        if (!wm) return Promise.resolve("keine Welt" + this._entwurfEreignisRufen(null));
        // DER SCHLÜSSEL TRÄGT DEN ORT (A162, Satz 8): die Reise behält die worldId — ein Rufer, der sich nur sie merkte, lief am
        // neuen Ort nie (:4496 16.12. 02:55: am Ziel nur Meer, wo Kegel und Aschefahne standen)
        const ortK = this._reiseOrtSchluessel();
        const t00 = performance.now();
        // die Glieder des Rufs (A162): Seiten · Faden · Planet · Werker in ms, die Zeile nennt sie beim Namen
        let tS = t00, tF = t00, tP = t00, tW = t00, tZ = t00, tH = t00, tL = t00; // prettier-ignore
        this._formRufGlieder = "";
        // die Reise wartet auf keinen Lauf davor (`_gelaendeFormStart`): ein alter Lauf, der seinen Ort verlor, nimmt das Ereignis nur
        // weg, solange kein neuerer lief — sonst nähme er das des neuen Orts
        const nr = (this._formLaufNr = (this._formLaufNr | 0) + 1);
        const wechselte = () => "der Ort wechselte" + (nr === this._formLaufNr ? this._entwurfEreignisRufen(null) : "");
        const glieder =() => ` (Seiten ${Math.round(tS - t00)} [Zug ${Math.round(tZ - t00)} · Html ${Math.round(tH - tZ)} · Lage ${Math.round(tL - tZ)}] · Faden ${Math.round(tF - tS)} · Planet ${Math.round(tP - tF)} · Werker ${Math.round(tW - tP)} ms)`; // prettier-ignore
        const GK = globalThis.__gelaendeCore;
        if (!this._entwurfSeiten && !this._entwurfSeitenZug) this._entwurfSeitenEin();
        // EINE SEITE AM SELBEN SHA IST EIN GEDÄCHTNIS (A162, OMEN 16.12.: Form 9 821 ms, davon 8 684 ms hinter dem Zug, der nach einem
        // Buch alle 23 Seiten der Reihe nach neu las): auf den Zug wartet nur der erste Leser; danach liest `_entwurfWeltSeiten` die
        // Seiten selbst, und ein neuer sha ruft die Form ohnehin (`_entwurfSeitenRufen`)
        const zug = this._entwurfWeltGed && this._entwurfWeltGed.size ? null : this._entwurfSeitenZug;
        return (
            Promise.resolve(zug)
                // der EINE Lader der Welt-Seiten (studio-bruecke _entwurfWeltSeiten, A161): Gedächtnis am sha, kein zweiter Import;
                // der Anker des Orts wird je Samen einmal gelesen (`_ortBodenLesen`), an jedem Ort
                .then(
                    () => (
                        (tZ = performance.now()),
                        (this._formZugMs = Math.round(tZ - t00)), // der Zeuge der Reise (`reiseFormWarteBruch`, netz-portal.js)
                        Promise.all([
                            this._entwurfWeltSeiten("gelaendeform").then((x) => ((tH = performance.now()), x)),
                            this._ortBodenLesen().then((x) => ((tL = performance.now()), x)),
                        ])
                    )
                ) // prettier-ignore
                .then(([alle]) => {
                    tS = tF = tP = tW = performance.now();
                    const je = this._formBuecherLesen(alle);
                    if (!this.state.worldMeta || this._reiseOrtSchluessel() !== ortK) return wechselte();
                    const Tf = this._formTafelSetzen(ohne ? {} : je);
                    // die Seiten, deren Buch die Form auf der Tafel legt (`lage: formTafel`), bauen ihr Werk an der Wand des Orts
                    this._wandSeiten = ohne ? [] : Object.keys(je).filter((b) => globalThis.__gelaendeCore.FORM_BUECHER[b].lage === "formTafel").map((b) => je[b]); // prettier-ignore
                    const q = AnazhRealm._weltGesetz(this.state.worldMeta);
                    // ein Ort ohne Teil `ort` (die Heimat) trägt keinen Eintrag des Planeten und kein Ereignis: das des verlassenen Orts geht
                    if (!q.ort || !q.gelaende) return this._formTafelBauen(Tf, reise, ortK, t00);
                    const t = q.ort;
                    // die Seite, deren Buch der Eintrag ist (Lage formPolar); zwei Seiten an einem Buch meldet `_formBuecherLesen`
                    const S = ohne ? [] : Object.keys(je).filter((b) => GK.FORM_BUECHER[b].lage === "formPolar").map((b) => je[b]); // prettier-ignore
                    return this._fadenQuelle()
                        .then(() => (tF = tP = tW = performance.now()))
                        .then(() =>
                            this._formPlanet(
                                {
                                    type: "planet-ort",
                                    samen: t.samen,
                                    breite: t.breite,
                                    laenge: t.laenge,
                                    zeitMa: t.zeitMa,
                                    gross: true,
                                    vulkan: true,
                                },
                                "Form"
                            )
                        ) // prettier-ignore
                        .then(async (o) => {
                            tP = tW = performance.now();
                            const v = o.vulkan;
                            let form = null;
                            let rand = 0;
                            let feld0 = 0;
                            let feldZeile = "";
                            let anker = null;
                            if (S.length && v) {
                                const { K, W, g, sha, block, namen: blockNamen } = S[0];
                                const w = Object.assign({}, v, {
                                    g: -o.schwere,
                                    regenMm: o.regen.mm,
                                    weltTag: this._weltTag(),
                                });
                                const wx = o.regen.windX, wz = o.regen.windZ; // prettier-ignore
                                if (Number.isFinite(wx) && Number.isFinite(wz) && (wx || wz)) w.windri = (((Math.atan2(wx, wz) * 180) / Math.PI) + 360) % 360; // prettier-ignore
                                // das Jahr des Ereignisses ist EINE Funktion der Zeit-Achse der Reise (`ort.zeitMa`, „10 ka“, „n a“),
                                // nie das Jahr des nächsten geladenen Dorfs (das ist dessen Kultur: derselbe Vulkan gab 1080 und 1791,
                                // das Fenster des Ausbruchs sprang von −8,3…3,9 auf −611…−595 Tage, A162) — ohne Zeit-Achse reicht die
                                // Welt kein Jahr, die Vorgabe der Seite gilt (vulkanausbruch-b `jahr` wert 2000 = das Jetzt, zeitMa 0)
                                if (Number.isFinite(t.zeitMa) && t.zeitMa) w.jahr = Math.round(2000 + t.zeitMa * 1e6);
                                // EIN polares Gitter um den Schlot (`AnazhRealm.formGitter`) im Form-Werker neben dem Bild — der
                                // Hauptfaden wartet nur auf die Antwort und rundet (RAIL 2015: ≤ 50 ms je Aufgabe)
                                const a = await this._gelaendeFormWerker(sha, block, blockNamen, w);
                                tW = performance.now();
                                const { WA, N, r0, rMax } = a;
                                const stoff = { w: WA / 2, n: (N + 1) / 2, r0, rMax, frisch: Array.from(a.frisch), lava: Array.from(a.lava), bewuchs: Array.from(a.bewuchs) }; // prettier-ignore
                                // der passive Zeuge des Felds: welche der 8 Ausgänge je einen Wert trugen (der Grund liest 0..3)
                                const spur = a.spur;
                                // das Fernfeld (der Mittelwert des äußersten Rings) ist der Grund, nicht die Form
                                let su = 0;
                                for (let i = 0; i < WA; i++) su += a.h[(N - 1) * WA + i];
                                rand = su / WA;
                                const h = new Array(a.h.length);
                                let pruef = 2166136261;
                                let nichtEndlich = 0;
                                for (let i = 0; i < h.length; i++) {
                                    if (!Number.isFinite(a.h[i])) nichtEndlich++;
                                    h[i] = Math.round((a.h[i] - rand) * 10) / 10;
                                    pruef = Math.imul(pruef ^ Math.round(h[i] * 10), 16777619) >>> 0;
                                }
                                const loch = AnazhRealm.formGitterHaelt(h.length, WA * N, nichtEndlich);
                                if (loch) this._bruchMelden(`GELÄNDE-FORM: ${loch} · Täter stamm/gelaende-boden.js formGitter (Seite ${g})`); // prettier-ignore
                                for (const A of [stoff.frisch, stoff.lava, stoff.bewuchs])
                                    for (const v2 of A) pruef = Math.imul(pruef ^ v2, 16777619) >>> 0;
                                feld0 = a.feld0;
                                const gitter = { w: WA, n: N, r0, rMax, h };
                                // der Schlüssel trägt die Gestalt (polar): ein Gedächtnis der Gestalt davor ist nie „gleich“
                                form = { quelle: `${g}:${sha}:${v.id}:${Math.floor(w.weltTag)}:polar:${pruef.toString(16)}`, x: v.x, z: v.z, gitter, stoff }; // prettier-ignore
                                const namen = ["Höhe", "Tephra", "Lava", "Bewuchs"];
                                const tot = [...spur]
                                    .map((b, c) => (b && c > 3 ? "out[" + c + "]" : ""))
                                    .filter(Boolean);
                                anker = { g, sha, K, W, w, x: v.x, z: v.z, feld0, rand, id: v.id };
                                feldZeile = ` · liest ${namen.length} von ${namen.length + tot.length} Werten des Felds (${namen.join(", ")})${tot.length ? ", ungelesen: " + tot.join(", ") : ""}`; // prettier-ignore
                            }
                            const wm2 = this.state.worldMeta;
                            // der Anker der alten Welt trägt kein Ereignis der neuen: es geht, der Ruf der neuen Welt setzt ihr eigenes
                            if (!wm2 || this._reiseOrtSchluessel() !== ortK) return wechselte();
                            this._gelaendeFormOrt = ortK; // der Nerv der Reise liest, an welcher Adresse die Form zuletzt lief
                            const vor = AnazhRealm._weltGesetz(wm2);
                            const w0 = vor.gelaende.terme[0];
                            const t2 = Object.assign({}, w0, o.gross ? { gross: o.gross } : {});
                            // das Gedächtnis liegt unter `formPolar` (gelaende-core `erbgutNormal`); `form` der Gestalt davor fällt
                            delete t2.form;
                            if (form) t2.formPolar = form;
                            else delete t2.formPolar;
                            const gleich = w0.form === undefined && JSON.stringify(t2.gross) === JSON.stringify(w0.gross) && (t2.formPolar ? t2.formPolar.quelle : "") === (w0.formPolar ? w0.formPolar.quelle : ""); // prettier-ignore
                            const ms = Math.round(performance.now() - t00);
                            this._formRufGlieder = glieder();
                            this._gelaendeFormPruef = form ? { form, x: v.x, z: v.z, rand, feld0 } : null;
                            if (gleich && !Tf.neu) return (form ? `Form gleich (${form.quelle}, ${ms} ms)` : `keine Form (${ohne ? "ohne Seite gerufen" : S.length ? "kein Vulkan am Ort" : "keine Seite"}, ${ms} ms)`) + this._entwurfEreignisRufen(anker); // prettier-ignore
                            AnazhRealm._weltGesetzSetzen(wm2, "gelaende", Object.assign({}, vor.gelaende, { terme: [t2].concat(vor.gelaende.terme.slice(1)) })); // prettier-ignore
                            // DAS EREIGNIS STEHT MIT DEM ANKER (A155): eine Funktion von Ort und Uhr, gerufen, sobald das Gesetz die Form trägt
                            // (der Bau liest die Höhe aus dem Gesetz, `hoeheMitHerkunft`) — nie erst nach dem Boden-Bau: warf der, wurde er
                            // überholt oder wechselte die Welt, kam der Ausbruch nie, und niemand meldete es (:4496, 7584f0cc27, 3 von 3 Bildern)
                            const ereignis = this._entwurfEreignisRufen(anker);
                            if (reise) return (form ? `Form ${form.quelle}: Vulkan ${v.id} (Art ${v.art}), ${ms} ms · Boden im Bau der Reise` : "Form fällt · Boden im Bau der Reise") + ereignis; // prettier-ignore
                            const boden = await this._bodenNeu("planet", null);
                            this._gelaendeFormHaelt();
                            this._formTafelHaelt(Tf);
                            return (form ? `Form ${form.quelle}: Vulkan ${v.id} (Art ${v.art}) ${(v.abstandKm || 0).toFixed(1)} km, Schlot ${(feld0 - rand).toFixed(0)} m über dem Fernfeld${feldZeile}, ${ms} ms · ${boden}` : `Form fällt · ${boden}`) + Tf.zeile + ereignis; // prettier-ignore
                        });
                })
        );
    }
    // DAS WERK DER WAND (A215; Selby 1993: die Wandhöhe ist die der zusammenhängenden Steilstufe, Kalk 10–150 m): eine Seite, deren
    // Buch die Form auf der Tafel legt, baut ihr Werk (`build` im Werker, `zeichne` im Einbau) auf DEMSELBEN Lebenslauf wie Linie und
    // Ereignis (samen-core entwurfLaufTat · entwurfWerkBauen · entwurfWerkSetzen · entwurfWerkWeg). Ihr Vorkommen nennt nur Ort,
    // Richtung, Höhe und Länge, alle aus dem Gesetz des Bodens: gelaende-core `wandOrtLinie` je Bild EINE Linie (22 um die Mitte des
    // Rasters), `wandOrtRichtung` (lokal +z das Gefälle hinauf), die Höhe über `derive` (`wandHoehe`), längs so weit die Stufe im Boden
    // steht. Jenseits von FERN oder unter WAND_ORT.werkMin wartet der Lauf; der Nerv `wandWerkHaelt`: Kopf des Werks gegen Kopf des Bodens.
    _wandWerkTakt(cam) {
        const st = this.state;
        const SC = globalThis.__samenCore;
        const GK = globalThis.__gelaendeCore;
        const S = this._wandSeiten || [];
        const M = this._wandWerk || (this._wandWerk = new Map());
        for (const R of [...M.values()]) if (!st.worldMeta || !S.some((s) => s.g === R.g && s.sha === R.sha)) this._wandWerkWeg(R, false); // prettier-ignore
        const OB = this._ortBodenHier();
        if (!cam || !st.worldMeta || !st.renderer || !OB || !SC || !GK || typeof SC.entwurfLaufTat !== "function") return; // prettier-ignore
        const RASTER = 200;
        const FERN = 600;
        const LG = this._gelaende();
        // DIE WAND STEHT, WO DER BODEN STEHT (Koordinator 17.12.): Grund samt Erdbau, ihr Schlüssel trägt seinen Stand — kommt ein Ort an,
        // sucht sie neu. An 28/148 schüttet eine Stadt die Schlucht zu (Grund 171 m, Erdbau 197 m): am gewachsenen Grund allein lag das
        // Werk in der Aufschüttung. Das Gewässer liest sie nicht: seine Kachel kommt je Ort später (8/-148: 21,8 m auf 0,5 m)
        const h = (x, z) => GK.hoeheHerkunft(LG, x, z, null).erdbau;
        const mx = Math.round(cam.position.x / RASTER) * RASTER;
        const mz = Math.round(cam.position.z / RASTER) * RASTER;
        const ort = `${OB.ort.samen},${OB.ort.breite},${OB.ort.laenge}`;
        const boden = `${ort}@${this._erdbauStand | 0}`;
        for (const s of S) {
            let R = M.get(s.g);
            if (!R) {
                R = { g: s.g, sha: s.sha, K: s.K, W: s.W, id: 0 };
                R.url = URL.createObjectURL(new Blob([SC.entwurfWerkerQuelle(s.block, SC.entwurfBlockNamen(s.block))], { type: "text/javascript" })); // prettier-ignore
                R.werker = new Worker(R.url, { type: "module" });
                R.werker.onmessage = (ev) => this._wandWerkAntwort(R, ev.data);
                R.werker.onerror = (ev) => ((R.tot = true), this._bruchMelden(`WAND-WERK ${R.g}: der Werker brach (${ev.message}) · Täter samen-core entwurfWerkerQuelle oder die Seite`)); // prettier-ignore
                M.set(s.g, R);
            }
            if (R.tot) continue;
            const mitte = `${mx}:${mz}`;
            // DIE SUCHE WIRD FERTIG (17.12., reise 30 120: 125 Bilder, Linie 12 von 22): regt sich der Boden mitten im Gang, geht er zu
            // Ende und beginnt danach neu; nur eine andere Mitte bricht ihn ab. Die Frist ist die des Belags: ein Zwanzigstel des
            // letzten Bilds, 0,8 bis 10 ms (RAIL), mindestens eine Linie. Bis die neue Wand steht, steht das alte Werk
            const n = GK.wandOrtLinien();
            if (R.mitte !== mitte || (R.boden !== boden && !(R.linie < n)))
                Object.assign(R, { mitte, boden, linie: 0, wand: { hoehe: 0 }, verlauf: null });
            if (R.linie < n) {
                const letzt = this._uhr && this._uhr.letzt;
                const ende = performance.now() + Math.min(10, Math.max(0.8, ((letzt && letzt.frameMs) || 0) / 20));
                do GK.wandOrtLinie(h, R.linie++, mx, mz, R.wand);
                while (R.linie < n && performance.now() < ende);
                if (R.linie < n) {
                    if (R.werk) this._wandWerkSetzen(R, cam);
                    continue;
                }
                GK.wandOrtRichtung(h, R.wand);
            }
            const b = R.wand;
            // ihr Verlauf längs (gelaende-core `wandOrtVerlauf`): die Seite baut darauf, der Boden weicht ihm
            if (b.hoehe >= GK.WAND_ORT.werkMin && !R.verlauf) R.verlauf = GK.wandOrtVerlauf(h, b);
            const ab = Math.hypot(b.xF - cam.position.x, b.zF - cam.position.z);
            const naehe = Math.max(8, Math.min(400, ab));
            // die Stufe der Nähe (Faktor 1,25): eine Eingabe des Schlüssels wie Seite, sha, Ort, Mitte und die Wand selbst
            const stufe = Math.round(Math.log(naehe) / Math.log(1.25));
            const E = !(b.hoehe >= GK.WAND_ORT.werkMin) ? { wartet: "keine Wand ab WAND_ORT.werkMin" } : ab > FERN ? { wartet: "jenseits von FERN" } : { ein: { g: R.g, sha: R.sha, ort, mitte, fuss: `${b.xF.toFixed(1)}:${b.zF.toFixed(1)}`, verlauf: R.verlauf && R.verlauf.hoehe.join(","), naehe: stufe } }; // prettier-ignore
            const tat = SC.entwurfLaufTat(R, E);
            if (tat === "wartet" && R.werk) this._wandWerkWeg(R, true);
            if (tat === "baue" && !R.baut) {
                const w = GK.wandWerkGroessen(R.K, R.W, LG, OB.ort, b);
                R.baut = performance.now();
                R.bestellt = { ein: E.ein, w, wand: Object.assign({}, b), verlauf: R.verlauf, naehe };
                R.werker.postMessage({ id: ++R.id, w, naehe, auge: null, lage: R.verlauf });
            }
            if (R.werk) this._wandWerkSetzen(R, cam);
        }
    }
    // je Bild der Einbau des Kerns (samen-core entwurfWerkSetzen): Licht und Blick der Welt im Raum des Werks
    _wandWerkSetzen(R, cam) {
        const O = R.werk.ort;
        const F = Object.assign(this._entwurfEreignisF({ x: O.x, y0: O.y, z: O.z }, cam, false), { tWelt: this.state.spielZeit || 0 }); // prettier-ignore
        const riss = globalThis.__samenCore.entwurfWerkSetzen(R.werk, R.K, R.W, R.p, F);
        if (riss && R.rissSetzen !== riss) this._bruchMelden(`WAND-WERK ${R.g}: ${riss}`);
        R.rissSetzen = riss;
    }
    // DER BODEN WEICHT DEM WERK (gelaende-core `wandBodenWeichtO`, im Skelett-Studio dasselbe Gesetz in Zahlen): der Verlauf der Wand als
    // Zeile einer Textur (zF · yF · Höhe · Lauf je Stütze, f32, ohne Sampler gelesen), Ort, Drehung und Schalter in der geteilten
    // Uniform-Heimat. Der Boden-Stoff (Chunk und Fern-Ring) liest sie je Ecke; `an` = 1 nur, solange das Werk im Bild steht
    _wandWeichtEnsure() {
        const st = this.state;
        if (st.wandWeicht) return st.wandWeicht;
        const T = THREE.TSL;
        const n = 256;
        const daten = new Float32Array(n * 4);
        const tex = new THREE.DataTexture(daten, n, 1, THREE.RGBAFormat, THREE.FloatType);
        tex.minFilter = tex.magFilter = THREE.NearestFilter;
        tex.generateMipmaps = false;
        tex.name = "wand-weicht";
        tex.needsUpdate = true;
        const U = this._uniformHeimatTeilen({
            fuss: T.uniform(new THREE.Vector4(0, 0, 0, 0)), // xF · yF · zF · an
            achse: T.uniform(new THREE.Vector4(0, 1, 0, 1)), // sin · cos der Richtung · x0 · dx
            stuetzen: T.uniform(2),
        });
        return (st.wandWeicht = { n, daten, tex, U });
    }
    _wandWeichtKnoten(T, lage) {
        const { tex, U } = this._wandWeichtEnsure();
        const GK = globalThis.__gelaendeCore;
        const O = AnazhRealm._felsRechenwerkTSL(T, this._rauschAtlas().raum);
        const w = T.modelWorldMatrix.mul(T.vec4(lage, 1)).xyz.sub(U.fuss.xyz).toVar();
        const [sn, cs, x0, dx] = [U.achse.x, U.achse.y, U.achse.z, U.achse.w];
        const x = w.x.mul(cs).sub(w.z.mul(sn));
        const z = w.x.mul(sn).add(w.z.mul(cs)).toVar();
        const t = x.sub(x0).div(dx).toVar();
        const i = T.clamp(t.floor(), 0, U.stuetzen.sub(2)).toVar();
        const lies = (k) => T.textureLoad(tex, T.ivec2(T.int(i.add(k)), T.int(0)), T.int(0));
        const q = T.mix(lies(0), lies(1), T.clamp(t.sub(i), 0, 1)).toVar();
        const rand = T.min(t, U.stuetzen.sub(1).sub(t)).mul(dx);
        const d = GK.wandBodenWeichtO(O, { zF: q.x, yF: q.y, hoehe: q.z, lauf: q.w, rand }, w.y, z).mul(U.fuss.w);
        return T.vec3(sn.mul(d), 0, cs.mul(d));
    }
    // der Verlauf `V` der Wand `b` (gelaende-core wandOrtVerlauf) geht in die Zeile; null: der Boden steht wieder allein
    _wandWeichtSetzen(b, V) {
        const W = this._wandWeichtEnsure();
        if (!b || !V) return void (W.U.fuss.value.w = 0);
        if (V.n > W.n) throw new Error(`_wandWeichtSetzen: ${V.n} Stützen, die Zeile trägt ${W.n}`);
        for (let k = 0; k < V.n; k++) W.daten.set([V.zF[k], V.yF[k], V.hoehe[k], V.lauf[k]], k * 4);
        W.tex.needsUpdate = true;
        W.U.fuss.value.set(b.xF, b.yF, b.zF, 1);
        W.U.achse.value.set(Math.sin(b.richtung), Math.cos(b.richtung), V.x0, V.dx);
        W.U.stuetzen.value = V.n;
    }
    // das Werk geht (Seite gewechselt, keine Wand, jenseits von FERN): der Kern räumt weg (samen-core entwurfWerkWeg); `bleibt` hält den Werker
    _wandWerkWeg(R, bleibt) {
        if (R.werk) {
            globalThis.__samenCore.entwurfWerkWeg(R.werk, this.state.scene);
            R.werk = R.G = null;
            this._wandWeichtSetzen(null, null);
        }
        if (bleibt) return;
        if (R.werker) R.werker.terminate();
        if (R.url) URL.revokeObjectURL(R.url);
        this._wandWerk.delete(R.g);
    }
    // die Antwort des Werkers: der Einbau des Kerns (samen-core entwurfWerkBauen), gedreht an die Wand; die Haut der Seite (`decke`,
    // ihr eigener Boden) trägt die Welt, längs bleibt, was in der Stufe steht; das Alte geht, wenn das Neue steht
    _wandWerkAntwort(R, a) {
        if (!this._wandWerk || this._wandWerk.get(R.g) !== R || a.id !== R.id) return;
        const msWerker = performance.now() - R.baut;
        R.baut = 0;
        if (a.fehler) {
            R.tot = true;
            this._bruchMelden(`WAND-WERK ${R.g}: build warf im Werker — ${a.fehler.split("\n")[0]} · Täter die Seite (build)`); // prettier-ignore
            return;
        }
        const SC = globalThis.__samenCore;
        const { ein, w, wand: b, verlauf, naehe } = R.bestellt;
        const cam = this.state.camera;
        const d = a.bau.d;
        R.p = (R.W.bindung || R.K.bindung)(w);
        const alt = R.werk;
        const O = globalThis.__gelaendeCore.wandWerkStand(R.K, a.bau, b);
        const F = Object.assign(this._entwurfEreignisF({ x: O.x, y0: O.y, z: O.z }, cam, true), {
            bau: a.bau,
            dreh: O.dreh,
        });
        R.werk = SC.entwurfWerkBauen(R.K, R.W, R.p, F);
        R.werk.schluessel = SC.entwurfLaufSchluessel(ein);
        let tri = 0;
        globalThis.__gelaendeCore.wandWerkPutzen(R.werk.G);
        for (const m of R.werk.G.children) {
            if (m.geometry) tri += SC.entwurfDreiecke(m);
        }
        if (alt) SC.entwurfWerkWeg(alt, this.state.scene);
        R.G = R.werk.G;
        this._wandWeichtSetzen(b, verlauf);
        const riss = globalThis.__gelaendeCore.wandWerkHaelt(b.yF + d.hoehe, b.yK, b.hoehe);
        if (riss && R.riss !== riss) this._bruchMelden(`WAND-WERK ${R.g} bei ${b.xF.toFixed(0)}:${b.zF.toFixed(0)}: ${riss} · Täter stamm/gelaende-boden.js _wandWerkTakt (wandHoehe über derive)`); // prettier-ignore
        R.riss = riss;
        Object.assign(R, { dreiecke: tri, msWerker });
        this._wandWerkSetzen(R, cam);
        const T = R.werk.teile;
        this.log(`WAND-WERK ${R.g}: ${R.werk.schluessel} · Wand ${b.hoehe.toFixed(1)} m (Werk ${d.hoehe.toFixed(1)} m) · längs ${verlauf.x0}…${verlauf.x0 + (verlauf.n - 1) * verlauf.dx} m · Nähe ${naehe.toFixed(0)} m · Teile ${T.n} von ${T.m} · ${Math.round(tri)} Dreiecke · Werker ${msWerker.toFixed(0)} ms`, "INFO"); // prettier-ignore
    }
    // die Seiten je Buch: das Buch, das das VORKOMMEN einer Seite nennt, gegen den Vertrag des Kerns (`FORM_BUECHER`), nie hier;
    // zwei Seiten an einem Buch sind ein Bruch, nie ein Los; eine Seite an einem Buch ohne Vertrag nennt die Zeile des Rufers.
    // Die Naht jeder gerufenen Seite (Teile n von m) steht in `state.entwurfNaht`. → { buch: seite }
    _formBuecherLesen(alle) {
        const SC = globalThis.__samenCore;
        const B = globalThis.__gelaendeCore.FORM_BUECHER;
        const je = {};
        this._formOhneVertrag = [];
        for (const s of alle) {
            const V = String(s.V.buch);
            const buch = Object.keys(B).find((b) => new RegExp("\\b" + b + "\\b").test(V));
            if (!buch) {
                this._formOhneVertrag.push(s.g);
                continue;
            }
            if (je[buch]) {
                this._bruchMelden(`GELÄNDE-FORM: ${je[buch].g} und ${s.g} legen beide die Form des Buchs ${buch} — die erste (${je[buch].g}) gilt · Täter die Welt-Blöcke der Seiten`); // prettier-ignore
                continue;
            }
            je[buch] = { g: s.g, sha: s.sha, K: s.K, W: s.W, buch: V, block: s.block, namen: s.namen };
            (this.state.entwurfNaht || (this.state.entwurfNaht = {}))[s.g] = Object.assign({ sha: s.sha }, SC.entwurfTeile({ K: s.K, W: s.W }, Object.keys(SC.ENTWURF_RUFT))); // prettier-ignore
        }
        return je;
    }
    // DIE TAFEL IST EINE FUNKTION DER SEITE UND DES ORTS (synchron, n Ableitungen je Buch): je Buch der Lage `formTafel` eine Zeile
    // je Stütze — die Größen der Welt (`welt`) binden die gleichnamigen GROESSEN der Seite, der Rest trägt ihren Wert; `bindung` →
    // `derive`, je Spalte der Wert, den der Leser des Buchs liest (`x.y`: das Feld y der Funktion x des Kerns, `K.x(p, d)`).
    // GEDÄCHTNIS am sha im Wildnis-Term (`formTafel`), gesetzt, nie gebaut: den Bau trägt, wer ruft. → { neu, zeilen, quelle, zeile }
    _formTafelSetzen(je) {
        const wm = this.state.worldMeta;
        const OB = this._ortBodenHier();
        if (!OB)
            throw new Error(
                `der Ort ${this._reiseOrtSchluessel()} trägt nach dem Lesen des Ankers keinen Ort des Bodens`
            );
        const GK = globalThis.__gelaendeCore;
        const LG = this._gelaende();
        const tafeln = {};
        const zeilen = [];
        for (const buch of Object.keys(je).sort()) {
            const B = GK.FORM_BUECHER[buch];
            if (B.lage !== "formTafel") continue;
            const { K, W, g, sha } = je[buch];
            const { g0, n } = B.stuetzen;
            const namen = new Set((W.GROESSEN || []).map((x) => x && x.name));
            const spalten = Object.keys(B.quer);
            const tafel = { n };
            for (const k of spalten) tafel[k] = new Array(n);
            let gebunden = 0;
            let aus = 0;
            let pruef = 2166136261;
            for (let i = 0; i < n; i++) {
                const welt = B.welt(LG, g0 + i, OB.ort);
                const w = {};
                for (const k of Object.keys(welt)) if (namen.has(k)) w[k] = welt[k];
                gebunden = Object.keys(w).length;
                const p = W.bindung(w);
                const d = K.derive(p);
                const fn = {};
                aus = Object.keys(d).length;
                for (const k of spalten) {
                    const [f, feld] = B.quer[k].aus.split(".");
                    const v = feld ? (fn[f] || (fn[f] = K[f](p, d)))[feld] : d[f];
                    tafel[k][i] = Math.round(v * 100) / 100;
                    pruef = Math.imul(pruef ^ Math.round(tafel[k][i] * 100), 16777619) >>> 0;
                }
            }
            tafel.quelle = `${g}:${sha.slice(0, 16)}:${pruef.toString(16)}`;
            tafeln[buch] = tafel;
            zeilen.push(`${buch} ← ${tafel.quelle} · Größen der Welt ${gebunden} von ${namen.size} · liest ${spalten.length} von ${aus} Werten der Ableitung · ${spalten.map((k) => k + " " + tafel[k].join("/")).join(" · ")}`); // prettier-ignore
            // DIE RATSCHE des Buchs (gelaende-core `formTafelHaelt`), wo das Gesetz den Wert setzt
            const r = B.haelt(tafel);
            if (r) this._bruchMelden(`GELÄNDE-FORM: ${r.was} ${r.wert.toFixed(2)} (Schwelle ${r.schwelle}) — die Tafel ${tafel.quelle} am Buch ${buch} trägt ihr Gesetz nicht · Täter der Entwurf ${g} über stamm/gelaende-boden.js _formTafelSetzen`); // prettier-ignore
        }
        const quelle = (m) => Object.keys(m || {}).sort().map((b) => b + "=" + m[b].quelle).join(" "); // prettier-ignore
        const naht = Object.keys(je).map((b) => { const N = this.state.entwurfNaht && this.state.entwurfNaht[je[b].g]; return `${je[b].g} Teile ${N ? N.n : 0} von ${N ? N.m : 0}`; }); // prettier-ignore
        const ohne = (this._formOhneVertrag || []).length
            ? ` · ohne Vertrag im Kern: ${this._formOhneVertrag.join(", ")}`
            : "";
        const zeile = ` · Tafel ${zeilen.length ? zeilen.join(" | ") : "keine"} · ${naht.join(", ") || "keine Seite"}${ohne}`;
        const G0 = OB.gelaende;
        const w0 = G0.terme[0];
        if (quelle(w0.formTafel) === quelle(tafeln)) return { neu: false, zeilen, quelle: quelle(tafeln), zeile };
        const t2 = Object.assign({}, w0);
        if (zeilen.length) t2.formTafel = tafeln;
        else delete t2.formTafel;
        AnazhRealm._weltGesetzSetzen(wm, "gelaende", Object.assign({}, G0, { terme: [t2].concat(G0.terme.slice(1)) })); // prettier-ignore
        return { neu: true, zeilen, quelle: quelle(tafeln), zeile };
    }
    // daheim (kein Eintrag des Planeten): nur die Tafel; nur wenn sie sich änderte, baut der Boden neu — nie über einen Bau, der
    // noch läuft (wie `_linieRufen`); die Reise baut ihn selbst
    async _formTafelBauen(Tf, reise, ortK, t00) {
        this._gelaendeFormPruef = null;
        this._gelaendeFormOrt = ortK;
        const ereignis = this._entwurfEreignisRufen(null);
        const ms = Math.round(performance.now() - t00);
        if (!Tf.neu) return `Tafel gleich (${Tf.quelle || "keine"}, ${ms} ms)${Tf.zeile}${ereignis}`;
        if (reise) return `Tafel neu, ${ms} ms · Boden im Bau der Reise${Tf.zeile}${ereignis}`;
        const offen = () => { const s = this._bodenNeuStand ? this._bodenNeuStand() : null; return s && s.offen > 0 && s.s < 30; }; // prettier-ignore
        while (offen()) await new Promise((r) => setTimeout(r, 250));
        if (this._reiseOrtSchluessel() !== ortK) return "der Ort wechselte" + ereignis;
        const boden = await this._bodenNeu("planet", null);
        this._formTafelHaelt(Tf);
        return `Tafel neu, ${ms} ms · ${boden}${Tf.zeile}${ereignis}`;
    }
    // der Grund trägt jede Tafel (gelaende-core `formTafelNormal` ließ sie stehen)
    _formTafelHaelt(Tf) {
        const L0 = this._gelaende().erbgut.terme[0];
        for (const z of Tf.zeilen) {
            const b = z.split(" ")[0];
            if (!(L0.formTafel && L0.formTafel[b])) this._bruchMelden(`GELÄNDE-FORM: der Grund der Welt trägt die Tafel am Buch ${b} nicht (der Term verlor sie) · Täter gelaende-core.js formTafelNormal`); // prettier-ignore
        }
    }
    // DER FORM-WERKER: EIN Modul-Werker je Block einer Seite (Schlüssel sha, `AnazhRealm.formWerkerQuelle`) rechnet das Gitter neben
    // dem Bild; eine neue Seite beendet den alten. Ein Werker, der beim Laden oder Rechnen wirft, verwirft jede offene Frage — der
    // Rufer meldet es als Bruch, nie ein stilles Gitter aus dem Hauptfaden
    _gelaendeFormWerker(sha, block, namen, w) {
        let F = this._formWerker;
        if (!F || F.sha !== sha) {
            if (F) {
                F.w.terminate();
                URL.revokeObjectURL(F.url);
                for (const f of F.offen.values()) f.nein(new Error("die Seite der Form wechselte"));
            }
            const url = URL.createObjectURL(new Blob([AnazhRealm.formWerkerQuelle(block, namen, globalThis.__samenCore.entwurfEinKern)], { type: "text/javascript" })); // prettier-ignore
            const G =
                (F =
                this._formWerker =
                    { sha, url, w: new Worker(url, { type: "module" }), n: 0, offen: new Map() });
            G.w.onmessage = (ev) => {
                const f = G.offen.get(ev.data.id);
                if (!f) return;
                G.offen.delete(ev.data.id);
                if (ev.data.fehler) f.nein(new Error("der Form-Werker warf — " + ev.data.fehler));
                else f.ja(ev.data);
            };
            G.w.onerror = (ev) => {
                const e = new Error("der Form-Werker warf beim Laden — " + ((ev && ev.message) || "ohne Satz"));
                for (const f of G.offen.values()) f.nein(e);
                G.offen.clear();
                G.w.terminate();
                URL.revokeObjectURL(G.url);
                if (this._formWerker === G) this._formWerker = null;
            };
        }
        const id = ++F.n;
        return new Promise((ja, nein) => {
            F.offen.set(id, { ja, nein });
            F.w.postMessage({ id, w });
        });
    }
    // der Ruf beim ersten Lesen einer Welt und nach jedem Tausch eines Buchs, das die Form trägt — O(1) je Lesen der Lage. EIN Lauf
    // zur Zeit: ein Ruf, während einer läuft, ruft ihn nach ihm einmal neu (bis hier liefen zwei nebeneinander, und jeder baute)
    // `reise` (der Ruf von `_ortTausch`): er wartet NIE auf einen laufenden Ruf — der rechnet den alten Ort, sein Ergebnis wirft
    // `_gelaendeFormRufen` am Ortsschlüssel weg (gemessen A162: die Reise wartete 8 866 ms hinter einem Lauf, der „der Ort wechselte“
    // endete); er gibt den Lauf zurück — die Reise baut den Boden, wenn er steht
    _gelaendeFormStart(reise = false) {
        if (this._gelaendeFormLauf && !reise) {
            this._gelaendeFormNochmal = true;
            return 0;
        }
        // die Sekunden des Glieds Form der Reise (A162): das Warten vor dem Ruf und der Ruf selbst, beim Namen
        const t0 = performance.now();
        let warte = 0;
        const ortS = this.state && this.state.worldMeta ? this._reiseOrtSchluessel() : null;
        const lauf = (this._gelaendeFormLauf = Promise.resolve(reise ? null : this._gelaendeFormLauf)
            .then(() => {
                warte = Math.round(performance.now() - t0);
                return this._gelaendeFormRufen(false, reise);
            })
            .then(
                (s) => {
                    this._gelaendeFormStand = s;
                    this.log(`GELÄNDE-FORM: ${s}`, "INFO");
                    this._formFassungMelden(reise);
                    if (reise) this._gelaendeFormGlied = `Warten ${warte} ms · Ruf ${Math.round(performance.now() - t0) - warte} ms${this._formRufGlieder || ""}`; // prettier-ignore
                },
                (e) => {
                    this._gelaendeFormFehl = ortS; // der Wurf ist laut und ruft nicht im Kreis: erst ein neuer Ort ruft wieder
                    this._bruchMelden("GELÄNDE-FORM: der Rufer warf — " + (e && e.message), e);
                }
            )
            .then(() => {
                if (this._gelaendeFormLauf !== lauf) return;
                this._gelaendeFormLauf = null;
                if (!this._gelaendeFormNochmal) return;
                this._gelaendeFormNochmal = false;
                this._gelaendeFormStart();
            }));
        return reise ? lauf.then(() => this._gelaendeFormGlied) : 1;
    }
    // DIE FORM IST EIN BUCH (A200): steht eine neue Form im Erbgut oder fällt eine (anderer sha, Ort, Stand), geht EINE Meldung „form“
    // durch das Verzeichnis (`_fassungTausch`), kam dieselbe wieder, keine — wer vor der Form pflanzte, pflanzt neu (del Moral & Wood
    // 1993: frische Lahar-Fläche trägt nach 11 Jahren 5,8 % Deckung). Auf der Reise pflanzt die Kette selbst (netz-portal Glied „Pflanzen“).
    _formFassungMelden(reise) {
        const wm = this.state && this.state.worldMeta;
        if (!wm) return 0;
        const t = AnazhRealm._weltGesetz(wm).gelaende.terme[0] || {};
        const T = t.formTafel || {};
        const k = (t.formPolar ? t.formPolar.quelle : "") + "|" + Object.keys(T).sort().map((b) => b + "=" + T[b].quelle).join(" "); // prettier-ignore
        if (k === (this._formFassungSchluessel || "|")) return 0;
        this._formFassungSchluessel = k;
        if (reise) {
            AnazhRealm._fassungTafel().set("form", AnazhRealm._fassungHash([k]));
            return 0;
        }
        this._formLeserMelden();
        this.log(`FORM-FASSUNG ${k}: ${this._fassungTausch("form", [k])}`, "INFO");
        return 1;
    }
    // DIE LESER DER FORM (A201) im EINEN Verzeichnis (`_abgeleitetMelden`, Buch „form“): jeder zählt, was er unter einer anderen
    // Fassung trägt (`alt`), und legt es neu (`erneuere`) — der Tausch der Form (`_fassungTausch`) ruft sie alle, kein Leser sieht
    // selbst nach. Die Pflanzen (A200), die Orte und ihre Stelle (`_zellOrt` trägt die Fassung im Schlüssel, `formBauland`), die
    // Massen der Ferne (`_stadtFerneBauen` stempelt die Fassung), der Belag der Entwürfe (seine Adresse trägt sie). Boden, Ferne
    // (Farbe, Höhe) und Läufe baut noch der Rufer vor der Meldung (`_bodenNeu` in `_gelaendeFormRufen`), in dieser Folge: erst der
    // Grund, dann die Leser auf ihm. Band: salsa/Bazel (die Revision je Eingabe, s. Verzeichnis)
    _formLeserMelden() {
        const M = this._abgeleitete;
        const f = () => AnazhRealm.fassung("form");
        const GK = globalThis.__gelaendeCore;
        // ein gemeldeter Ort ohne Erdbau, dessen Stelle die Form verwehrt — er fällt aus dem Register, der Takt der Ferne meldet
        // seine Zelle neu (`_zellOrt` unter der neuen Fassung: eine andere Stelle oder keine)
        const orteAufForm = () => {
            const [B, E, L] = [this._bewohnerSiedlungen, (this.state.worldMeta || {}).erdbau || {}, this._gelaende()];
            const aus = [];
            for (const S of B ? B.values() : [])
                if (S.gemeldet && S.plan && S.plan.ort && !Array.isArray(E[AnazhRealm._ortSchluessel(S.plan, { x: S.ox, z: S.oz })]) && !GK.formBauland(L, S.ox, S.oz)) aus.push(S); // prettier-ignore
            return aus;
        };
        if (!(M && M.has("orteForm")))
            this._abgeleitetMelden("orteForm", {
                buecher: ["form"],
                zaehle: () => ({ alt: orteAufForm().length + (this._zellOrtMemo && this._zellOrtMemo.form !== f() ? 1 : 0), neu: 0, offen: 0 }), // prettier-ignore
                erneuere: () => {
                    const aus = orteAufForm();
                    for (const S of aus) this._bewohnerSiedlungen.delete(S.key);
                    this._zellOrtMemo = null;
                    return aus.length + this._flurOrteNeu(null);
                },
            });
        if (!(M && M.has("ferneForm")))
            this._abgeleitetMelden("ferneForm", {
                buecher: ["form"],
                zaehle: () => {
                    const F = this.state.stadtFerne;
                    let [alt, neu] = [0, 0];
                    for (const e of F ? F.je.values() : []) e.form === f() ? neu++ : alt++;
                    return { alt, neu, offen: F ? F.flug.size : 0 };
                },
                erneuere: () => {
                    const F = this.state.stadtFerne;
                    if (F) F.ohneOrt.clear(); // das Urteil „kein Ort“ fiel unter der alten Stelle (`_zellOrt`)
                    return this._stadtFerneFallen((e) => e.form !== f());
                },
            });
        if (!(M && M.has("belagForm")))
            this._abgeleitetMelden("belagForm", {
                buecher: ["form"],
                zaehle: () => {
                    let [alt, neu] = [0, 0];
                    const adr = this._entwurfFlaecheAdresse();
                    for (const R of (this._entwurfFlaeche || new Map()).values())
                        if (!R.tot && R.gussAdr) R.gussAdr === adr ? neu++ : alt++;
                    return { alt, neu, offen: 0 };
                },
                // die Adresse trägt die Fassung: das nächste Bild findet sie neu und legt Zellen und Güsse neu (`_entwurfFlaecheTakt`)
                erneuere: () => {
                    let n = 0;
                    for (const R of (this._entwurfFlaeche || new Map()).values()) if (!R.tot && R.gussAdr) ((R.gussAdr = null), n++); // prettier-ignore
                    return n;
                },
            });
        if (!(M && M.has("pflanzenForm")))
            this._abgeleitetMelden("pflanzenForm", {
                buecher: ["form"],
                zaehle: () => ({ alt: 0, neu: this._pflanzenNeuLauf && this._pflanzenNeuLauf.kern === "form" ? 1 : 0, offen: this._saatOffen ? this._saatOffen.size : 0 }), // prettier-ignore
                erneuere: () => {
                    this._pflanzenNeu("form").catch((e) => this._bruchMelden("PFLANZEN nach neuer Form: _pflanzenNeu warf — " + (e && e.message), e)); // prettier-ignore
                    return 1;
                },
            });
        return this._abgeleitete.size;
    }
    // FEHLT DER RUF DER FORM? (A193) das Ergebnis am Schlüssel des Orts, unterwegs sind Lauf, Zug und Reise; der Nerv prüft beim
    // ersten Fragen den Lebenslauf (`_rufLebenslaufSelbsttest`), sonst schweigt er
    _gelaendeFormFehlt() {
        if (!AnazhRealm._rufLebenslaufGeprueft) {
            AnazhRealm._rufLebenslaufGeprueft = true;
            const f = AnazhRealm._rufLebenslaufSelbsttest();
            if (f.length) this._bruchMelden(`RUF-LEBENSLAUF: der Nerv rufFehlt trägt nicht — ${f.join(" · ")} · Täter stamm/gelaende-boden.js rufFehlt`); // prettier-ignore
        }
        if (!(this.state && this.state.worldMeta)) return false;
        const unterwegs = this._gelaendeFormLauf || this._gelaendeFormZug || this._reiseLauf;
        return AnazhRealm.rufFehlt(
            this._reiseOrtSchluessel(),
            this._gelaendeFormOrt,
            this._gelaendeFormFehl,
            unterwegs
        );
    }
    // (rein, A193) DER RUF FEHLT, WENN SEIN ERGEBNIS FEHLT (Satz 8: der Schlüssel ist das Ergebnis, nie der Ruf): `soll` der Schlüssel
    // jetzt (Wert oder {Feld: Wert}), `ist` der, unter dem der Rufer zuletzt ein Ergebnis setzte, `fehl` der seines letzten Wurfs (laut
    // gemeldet, er ruft nicht im Kreis), `unterwegs` ein Lauf, ein Zug oder die Reise → ob gerufen werden muss. Bis 16.12. fragte ein
    // Merker, gesetzt VOR dem Ruf: er war ein Feld der Seite und überlebte den Weltwechsel (`_weltAbschied`), Lauf und Stand nicht —
    // nach LADUNG 28 rief an :4496 10 min niemand die Form, Vulkan und Felswand fehlten, ein Hand-Ruf (519 ms) stellte sie
    static rufFehlt(soll, ist, fehl, unterwegs) {
        const gleich = (a, b) =>
            a === b || (!!a && !!b && typeof a === "object" && Object.keys(a).every((k) => a[k] === b[k]));
        return !unterwegs && soll != null && !gleich(soll, ist) && !gleich(soll, fehl);
    }
    // (rein, A193) DER LEBENSLAUF EINES RUFERS: `regel(W, soll)` entscheidet am Zustand W {merk, ist, fehl, lauf}, ob er ruft; ein Ruf
    // setzt `lauf`, sein Ende `ist` (fällt er aus — der Ort wechselte, er warf — bleibt `ist` leer); der Weltwechsel löscht, was nach
    // der Seite geboren wurde (ist, fehl, lauf), ein Feld der Seite (merk) bleibt. `schritte` je ["frage"|"ende"|"ausfall"|"wurf"|
    // "laden", soll] → die Zahl der Rufe je Schritt
    static rufLebenslauf(regel, schritte) {
        const W = { merk: undefined, ist: undefined, fehl: undefined, lauf: null };
        return schritte.map(([was, soll]) => {
            if (was === "laden") return (Object.assign(W, { ist: undefined, fehl: undefined, lauf: null }), 0);
            if (was === "ende") return (Object.assign(W, { ist: W.lauf, lauf: null }), 0);
            if (was === "ausfall") return ((W.lauf = null), 0);
            if (was === "wurf") return (Object.assign(W, { fehl: W.lauf, lauf: null }), 0);
            if (!regel(W, soll)) return 0;
            W.lauf = soll;
            return 1;
        });
    }
    // (rein) DER SELBSTTEST: der Lebenslauf mit ausgefallenem erstem Ruf und einem Laden derselben Welt ruft nach jedem Laden einmal;
    // die Mutante (der alte Merker vor dem Ruf) ruft danach nie — sie muss fehlen, sonst trägt die Probe nicht; ein Wurf ruft nicht im
    // Kreis, ein neuer Ort ruft wieder → [] oder die Liste der Fehler
    static _rufLebenslaufSelbsttest() {
        const neu = (W, soll) => AnazhRealm.rufFehlt(soll, W.ist, W.fehl, W.lauf);
        const alt = (W, soll) => W.merk !== soll && ((W.merk = soll), true);
        const L = [["frage", "w@heim"], ["ausfall"], ["frage", "w@heim"], ["ende"], ["frage", "w@heim"], ["laden"], ["frage", "w@heim"], ["ende"], ["frage", "w@heim"]]; // prettier-ignore
        const f = [];
        const n = AnazhRealm.rufLebenslauf(neu, L).join("");
        if (n !== "101000100") f.push(`der Lebenslauf ruft ${n}, Soll 101000100`);
        const m = AnazhRealm.rufLebenslauf(alt, L).join("");
        if (m !== "100000000") f.push(`die Mutante (Merker vor dem Ruf) ruft ${m}, Soll 100000000`);
        const w = AnazhRealm.rufLebenslauf(neu, [["frage", "a"], ["wurf"], ["frage", "a"], ["frage", "b"]]).join("");
        if (w !== "1001") f.push(`nach dem Wurf ruft er ${w}, Soll 1001`);
        if (!AnazhRealm.rufFehlt({ o: "a", n: 2 }, { o: "a", n: 1 }, null, null))
            f.push("ein neuer Stand der Seiten ruft nicht");
        if (AnazhRealm.rufFehlt("a", null, null, {})) f.push("ein Lauf unterwegs ruft");
        return f;
    }
    // DER SCHLÜSSEL JEDES GEDÄCHTNISSES, DAS VOM ORT HÄLT (A162, Satz 8: der Schlüssel trägt jede Eingabe): worldId UND Adresse — die
    // Reise behält die worldId, ein Merker „je Welt einmal“ (Form, Querschnitt, Lage) lief am neuen Ort nie. Er wohnt beim Boden, dem
    // ersten Leser (Form, Querschnitt und Lage lesen ihn, die Reise setzt ihn). O(1) je Lesen: gemerkt an worldMeta, Gesetz und Saat
    // (dieselben Objekte → derselbe Schlüssel, `_ortAdresse` hasht nur beim Wechsel)
    _reiseOrtSchluessel() {
        const wm = this.state.worldMeta || {};
        const m = this._ortSchluesselJe;
        if (m && m.wm === wm && m.g === wm.gesetz && m.s === wm.seed && m.id === wm.worldId) return m.k;
        const k = `${wm.worldId}@${this._ortAdresseHier()}`;
        this._ortSchluesselJe = { wm, g: wm.gesetz, s: wm.seed, id: wm.worldId, k };
        return k;
    }
    // DIE RATSCHE DER FORM (gelaende-core `formZwillingHaelt`, `formSchlotHaelt`, `formKlimaHaelt`) nach dem Bau des Bodens: der Grund
    // trägt EINE Form, am Schlot die des Gesetzes, und die Zunge des Schnees hebt ihn um sv·Form, nie um die Form
    _gelaendeFormHaelt() {
        const GK = globalThis.__gelaendeCore;
        const P = this._gelaendeFormPruef;
        const form = P && P.form;
        const L0 = this._gelaende().erbgut.terme[0];
        const zwei = GK.formZwillingHaelt(L0);
        if (zwei) this._bruchMelden(`GELÄNDE-FORM: ${zwei.was} ${zwei.wert} (Schwelle ${zwei.schwelle}) — der Groß-Term trägt den Kegel des Planeten neben der Form ${form && form.quelle} · Täter stamm/gelaende-boden.js _gelaendeFormRufen`); // prettier-ignore
        if (!form) return;
        if (!L0.form) return this._bruchMelden(`GELÄNDE-FORM: der Grund der Welt trägt die Form ${form.quelle} nicht (der Term verlor sie) · Täter gelaende-core.js formNormal`); // prettier-ignore
        const fT = GK.formTerm(L0.form, P.x, P.z);
        const schlot = GK.formSchlotHaelt(fT, -P.rand, P.feld0);
        if (schlot) this._bruchMelden(`GELÄNDE-FORM: ${schlot.was} ${schlot.wert.toFixed(2)} (Schwelle ${schlot.schwelle}) — das Gedächtnis trägt das Feld des Gesetzes nicht · Täter gelaende-core.js formTerm`); // prettier-ignore
        const kappe = GK.formKappeHaelt(L0.form.gitter);
        if (kappe) this._bruchMelden(`GELÄNDE-FORM: ${kappe.was} ${kappe.wert.toFixed(1)} (Schwelle ${kappe.schwelle.toFixed(1)}) — der Gipfel von ${form.quelle} läuft in eine Spitze statt in Kappe und Krater · Täter: die Seite der Form (korrigiere, Kappe)`); // prettier-ignore
        const LG = this._gelaende();
        const dS = GK.schneeZunge(LG, P.x, P.z) - GK.schneeZunge(Object.assign({}, LG, { erbgut: null }), P.x, P.z) + fT; // prettier-ignore
        const kl = GK.formKlimaHaelt(dS, fT, Math.min(1, 0.0065 / LG.ort.kuehlungKJeM));
        if (kl) this._bruchMelden(`GELÄNDE-FORM: ${kl.was} ${kl.wert.toFixed(1)} (Schwelle ${kl.schwelle}) — der Schnee liest den Kegel in Erd-m · Täter gelaende-core.js schneeZunge`); // prettier-ignore
    }

    // DIE GELÄNDE-LAGE: was das Gesetzbuch liest, unter den Namen des Worker-Zustands — eine LEBENDE Sicht auf
    // `state` (jeder Zugriff liest den Stand von jetzt; kein zweiter Speicher, nichts zu synchronisieren). Der Rausch-
    // Strom entsteht beim ersten Lesen aus der Saat und steht im Gedächtnis der Saat (`_saatJe`, er fällt mit ihr); `erbgut` ist
    // die gemerkte Normalform (sie trägt die Regler der Landform), `regionSize` die Kachel-Kante der Hydrosphäre.
    // DIE LAGE IST EINE FUNKTION DER SAAT (same.massstab.spanne#1, M4: die Sicht fragt die Welt als Funktion der Adresse): ohne
    // Saat oder mit der geladenen die lebende Sicht; jede andere Saat trägt die Lage der Welt, die aus ihr entstünde, bevor ein Ort sie
    // formt (gelaende-core `lageGrund`: Basis, Meer, Erbgut, Rausch-Strom der Saat, kein Erdbau) — gemerkt im Gedächtnis der Saat
    // (höchstens GELAENDE_SAATEN Lagen, die älteste weicht). Vorher trug nur die geladene Saat einen Grund: 1 von 21 Adressen.
    _gelaende(saat) {
        if (saat != null && saat !== AnazhRealm._saatJe(this)) {
            const M = AnazhRealm._saatJe(this, "gelaende.saaten", () => new Map());
            let L = M.get(saat);
            if (L) M.delete(saat);
            else L = globalThis.__gelaendeCore.lageGrund(saat, SimplexNoise);
            M.set(saat, L);
            if (M.size > AnazhRealm.GELAENDE_SAATEN) M.delete(M.keys().next().value);
            return L;
        }
        // die Lage eines Reise-Orts ist Gedächtnis von planet-ort (B20, `_reiseLageNeu`): der Tausch des Planeten fragt sie neu —
        // gemeldet vor dem Merker der Lage, damit auch eine stehende Welt (heißer Tausch dieses Buchs) ihren Leser trägt
        if (!(this._abgeleitete && this._abgeleitete.has("reiseLage"))) {
            const probe = AnazhRealm.reiseLageBruch; // der Selbsttest des Nervs: ein Riss feuert, die gehaltene Lage schweigt
            const vor = { ort: { delta: { wildnis: { lager: 1 } } }, gelaende: { terme: [{ lager: 1 }] } };
            const o = { lagerstaette: { fels: 3 }, delta: { wildnis: { lager: 3 } } };
            const gut = { ort: { delta: { wildnis: { lager: 3 } } }, gelaende: { terme: [{ lager: 3 }] } };
            const riss = { ort: { delta: { wildnis: { lager: 3 } } }, gelaende: { terme: [{ lager: 1 }] } };
            if (probe(vor, gut, o) !== null || probe(vor, riss, o) === null)
                throw new Error("reiseLageBruch: der Selbsttest des Nervs hält nicht");
            this._abgeleitetMelden("reiseLage", {
                buecher: ["planet"],
                zaehle: () => ({ alt: 0, neu: this._reiseLageStand ? 1 : 0, offen: this._reiseLageLauf ? 1 : 0 }),
                erneuere: () => {
                    this._reiseLageLauf = this._reiseLageNeu().then(
                        (s) => {
                            this._reiseLageLauf = null;
                            this._reiseLageStand = s;
                            this.log(`Lage nach dem Planet-Tausch: ${s}`, "INFO");
                        },
                        (e) => {
                            this._reiseLageLauf = null;
                            this._bruchMelden("LAGE: der Leser nach dem Planet-Tausch warf — " + (e && e.message), e);
                        }
                    );
                    return 1;
                },
            });
            this._abgeleitetMelden("gelaendeForm", {
                buecher: ["planet", "gelaende", "boden"],
                zaehle: () => ({ alt: 0, neu: this._gelaendeFormStand ? 1 : 0, offen: this._gelaendeFormLauf ? 1 : 0 }),
                // die Form ist ein Gedächtnis der Seite (sha) und von planet-ort (Buch planet) — nie des Buchs gelaende: dessen Tausch
                // baut den Boden EINMAL mit der stehenden Form (Leser `_bodenNeu`, KERN_TAUSCH.gelaende, dienst.js); bis hier rief er
                // die Form dazu, und ihr eigener Bau verwarf die Aufträge im Flug (platz4, Fund f2bd70f6a0: zwei Bauten je Tausch)
                erneuere: (buch) => (buch === "gelaende" ? 0 : this._gelaendeFormStart()),
            });
        }
        // eine Form der Gestalt davor (`form`, grob/fein, von einem Rufer vor dem Tausch dieses Buchs) ruft den Rufer wie eine neue
        // Welt — einmal je Gedächtnis: er streicht sie und legt `formPolar`
        const wmF = this.state && this.state.worldMeta;
        const tF = wmF && wmF.gesetz && wmF.gesetz.gelaende && wmF.gesetz.gelaende.terme;
        const formAlt = tF && tF[0] && tF[0].form && tF[0].form !== this._gelaendeFormAlt ? tF[0].form : null;
        // der Schlüssel ist die Adresse mit der worldId (A162), gefragt wird das ERGEBNIS (A193, `rufFehlt`): die Form stand an diesem
        // Ort (`_gelaendeFormOrt`), oder ein Lauf, ein Zug, die Reise ist unterwegs — nie ein Merker vor dem Ruf
        if (wmF && (formAlt || this._gelaendeFormFehlt())) {
            if (formAlt) [this._gelaendeFormAlt, this._gelaendeFormAltRuf] = [formAlt, true];
            if (!this._gelaendeFormZug)
                this._gelaendeFormZug = setTimeout(() => {
                    const alt = this._gelaendeFormAltRuf;
                    [this._gelaendeFormZug, this._gelaendeFormAltRuf] = [null, false];
                    if (alt || this._gelaendeFormFehlt()) this._gelaendeFormStart();
                }, 0);
        }
        if (this._gelaendeLage) return this._gelaendeLage;
        const realm = this;
        this._gelaendeLage = {
            get seed() {
                return AnazhRealm._saatJe(realm);
            },
            get noise() {
                return AnazhRealm._saatJe(realm, "gelaende.rausch", (s) =>
                    globalThis.__gelaendeCore.lageRausch(s, SimplexNoise)
                );
            },
            get baseHeight() {
                return realm.state.terrainBaseHeight;
            },
            get waterLevel() {
                return realm.state.waterLevel;
            },
            // DAS ORT-GESETZ DER WELT (Reise): die Tafel des Gelände-Kerns (`ortGesetz`) am Teil `ort` ihres Gesetzes — die Heimat
            // (null) trägt die Konstanten, eine Reise-Welt Heimat + Δ. Ohne worldMeta die Heimat wie die Saat oben.
            get ort() {
                const wm = realm.state.worldMeta;
                return globalThis.__gelaendeCore.ortGesetz(wm ? AnazhRealm._weltGesetz(wm).ort : null);
            },
            get erbgut() {
                return realm._erbgutCache || realm._erbgut();
            },
            get regionSize() {
                return AnazhRealm.HYDROSPHERE.regionSize;
            },
            get erdbau() {
                return realm._erdbauLage();
            },
            // die Hydrosphäre (Heimat, Kacheln, ihr Gesetz) — die Dichte und der Spiegel des Kerns lesen sie
            get hydrosphere() {
                return realm.state.hydrosphere;
            },
            get hydroTiles() {
                return realm.state.hydroTiles;
            },
            get hydroGesetz() {
                return AnazhRealm.HYDROSPHERE;
            },
            // der Stau der Werke (`_stauFelder`: beim Edit und je Takt, wenn sich ein Werk änderte) — der Spiegel des Kerns liest
            // ihn; während seiner eigenen Rechnung das Gesetz ohne Stau
            get stau() {
                return realm._stauRechnet ? null : realm.state.waterStau || null;
            },
            // der Pegel der Binnen-Gewässer (stoffe.K3-2, `_pegelGilt`: die Tafel des Tags) — der Spiegel des Kerns liest ihn
            get pegel() {
                return realm._pegelGilt();
            },
            // das Klima des Abflusses (`_regenMittel`: das Mittel des abfließenden Regens) — der Lauf des Pegels liest es
            get abflussMittel() {
                realm._regenMittel();
                return realm._regenKlima.abfluss;
            },
            // die Gezeit des Meers (planet.wasser.gezeiten, `_gezeitGilt`: { stunde, k } zur Welt-Uhr) — der Spiegel des Kerns liest sie
            get gezeit() {
                return realm._gezeitGilt();
            },
        };
        return this._gelaendeLage;
    }

    // DER ERDBAU DER ORTE (K10, Welt = Funktion + Abweichungen): `worldMeta.erdbau` trägt je Ort (Schlüssel) die Splats seines
    // Plans v2 (fachwerk `ortPlan`); die Gelände-Funktion liest sie als letzten Term (gelaende-core `erdbauY`) — Stamm und
    // voxel-worker dieselbe Liste in derselben Reihenfolge (die Reihenfolge, in der die Orte entstanden). Reist im Snapshot
    // (worldMeta) und zum Gast; jeder Peer, der denselben Akt ausführt, legt denselben Erdbau.
    // Liste und Teile leitet EIN Gesetz aus demselben Stand ab (gelaende-core `erdbauStand`, relief10) — dasselbe, das jeder Faden liest
    _erdbauRoh() {
        return globalThis.__gelaendeCore.erdbauStand(this._erdbauJe()).roh;
    }
    // DIE HERREN DER REIHE (relief2): je Schlüssel der Reihe die Zahl seiner Splats in `_erdbauRoh` — die Normalform legt den Knoten,
    // wo sich Trassen zweier Herren kreuzen (gelaende-core `erdbauNormal` teile); jeder Faden leitet sie selbst aus dem Stand ab.
    _erdbauTeile() {
        return globalThis.__gelaendeCore.erdbauStand(this._erdbauJe()).teile;
    }
    // der Stand des Erdbaus je Schlüssel (`worldMeta.erdbau`) oder null
    _erdbauJe() {
        const wm = this.state.worldMeta;
        return wm && wm.erdbau && typeof wm.erdbau === "object" ? wm.erdbau : null;
    }
    // DER ERDBAU REIST GANZ JE SCHLÜSSEL (relief10; Band: Quake 3, Carmack 1999 — jedes geänderte Feld reist mit seinem ganzen Wert
    // gegen die Basis, die der Empfänger hält; eine verlorene Änderung reist in der nächsten mit): gegen das Bild, das zuletzt an jeden
    // Faden reiste (`_erdbauGereist`: Schlüssel → die Liste, die er trug), je Schlüssel, dessen Liste eine andere ist, die ganze Liste,
    // je gefallenem null — gleich, WER den Stand änderte und ob er es meldete. Gelesen vom EINEN Sender (`_voxelZustandPost`): jede
    // Zustands-Nachricht trägt, was seit der letzten geschah; ein voller Stand (`ganz`) legt das Bild neu. → die Änderung oder null.
    // Bis relief10 baute jeder Rufer seinen Zuwachs selbst (die Stellen in der Reihe, erdbauDazu · erdbauAn · erdbauOhne, fünf
    // Rufer), und wer keinen meldete, ließ jeden Faden halb (`_ortErdbauAbleiten` mit leerer Mengen-Differenz `wirkt`).
    _erdbauReist(ganz = false) {
        const E = this._erdbauJe() || {};
        const vorher = this._erdbauGereist || new Map();
        const jetzt = new Map();
        const aus = {};
        let n = 0;
        for (const k of Object.keys(E)) {
            if (!Array.isArray(E[k])) continue;
            jetzt.set(k, E[k]);
            if (vorher.get(k) === E[k]) continue;
            aus[k] = E[k];
            n++;
        }
        for (const k of vorher.keys())
            if (!jetzt.has(k)) {
                aus[k] = null;
                n++;
            }
        this._erdbauGereist = jetzt;
        return ganz || !n ? null : aus;
    }
    // DIE REIHE DER ORTE IM ERDBAU (mp-folge 3): die Schlüssel mit Splats in der Folge des Gesetzes (gelaende-core `erdbauFolge`:
    // die Orte des Gesetzes, dann die Akte, je Rang nach dem Schlüssel), nie in der Folge des Legens — derselbe Boden aus dem Stand
    // und aus dem Neu-Legen. Jeder Leser der Reihe liest sie hier: die Splats (`_erdbauRoh`), die Stelle eines Falls und eines neuen
    // Orts im Faden, die Ränder, die Fremd-Slots.
    _erdbauReihe(E) {
        if (!E || typeof E !== "object") return [];
        return Object.keys(E)
            .filter((k) => Array.isArray(E[k]))
            .sort(globalThis.__gelaendeCore.erdbauFolge);
    }
    // Die Normalform des Erdbaus (gemerkt je Stand; null = kein Ort) — die Gelände-Lage liest sie je Höhe.
    _erdbauLage() {
        const wm = this.state.worldMeta;
        const roh = wm ? wm.erdbau : undefined;
        if (
            this._erdbauGemerkt === true &&
            this._erdbauGemerktRoh === roh &&
            this._erdbauGemerktStand === this._erdbauStand
        )
            return this._erdbauNorm;
        this._erdbauNorm = globalThis.__gelaendeCore.erdbauNormal(this._erdbauRoh(), this._erdbauTeile());
        this._erdbauGemerkt = true;
        this._erdbauGemerktRoh = roh;
        this._erdbauGemerktStand = this._erdbauStand;
        return this._erdbauNorm;
    }
    // Ein Ort legt seinen Erdbau (einmal je Schlüssel): die Gelände-Funktion, ihre Caches, der Worker, die Chunks und Felder im
    // Umkreis folgen, und der Wald plant den Ort frei. Fail-closed: eine fremde Splat-Art wirft, bevor die Welt sie trägt.
    // DER ERDBAU FÄLLT AM ORT (K69, das Gesetz der Edits seit K23): der Term wirkt nur bis `ERDBAU.reichweiteM` um seine
    // Flächen (gelaende-core `erdbauY`) — so fallen nur die Gedächtnisse, die er ändern kann: Dichte, Basis-Dichte und Mesh
    // der Chunks im Umkreis, die Antworten des Workers im Flug nur dort (`_voxelStand`), der Wald seiner Zellen samt allem,
    // was sie liest (`_forestDartsFallen`). Bis K69 warf jeder Erdbau die Gedächtnisse der ganzen Welt: der Gang in ein Dorf
    // (der Dorf-Zug legt das nächste) plante danach 2 579 Wald-Zellen synchron neu, der längste Takt 880 ms (Null-Renderer,
    // Dorfweg gehend), an der Radeon ein Frame von 3,1 s (`_forestCellDarts › planForestCell`, die Hänger-Linse).
    // `nass`: das Urteil, das die Raten des Erwachens schon fällten (`_dorfErwachen`). `ausGesetz`: der Erdbau aus dem Gesetz
    // eines Orts (sein Vorlauf, sein Erwachen; wie der Bau `ausGesetz`) — seine Splats stehen in `_erdbauAusGesetz`, der Stand
    // trägt ihn nie (die Stand-Zeile worldMeta, speicher.K3), der nächste Vorlauf legt ihn neu.
    _erdbauSetzen(key, splats, nass, ausGesetz) {
        const wm = this._weltMetaDa();
        if (!wm.erdbau || typeof wm.erdbau !== "object") wm.erdbau = {};
        if (wm.erdbau[key] || !Array.isArray(splats) || !splats.length) return false;
        const G = globalThis.__gelaendeCore;
        // gefragt VOR dem Eintrag: ändert dieser Erdbau den Grund an gezeichnetem Wasser? (`_erdbauAmWasser`)
        const amWasser = nass === undefined ? this._erdbauAmWasser(G.erdbauNormal(splats)) : nass;
        // DIE WERKE FOLGEN IHREM GRUND (B10a, Satz 8): ein Werk ist Fuß über Grund, nie ein gehaltenes y — fällt ein Erdbau unter ein
        // stehendes Werk (das Dorf erwacht NACH dem geteilten Werk an seinem Ort), steht es in seiner Höhe über Grund neu, wie es
        // kalt geladen stünde. Bis hier folgten nur Wagen und freie Körper (`_erdbauWirkt`): die Kopie bei B stand 36–45 cm
        // anders als bei A. Nur der Grund eines Orts (`ort:`) fällt unter Fremdes; der Genesis-Ort nimmt seine Bauten selbst mit,
        // der Grund eines Hauses (`haus:`, `alt:`) steigt zu seinem Haus, das bleibt.
        this._grundWechselt(key, splats, () => {
            wm.erdbau[key] = splats; // der Faden bekommt ihn je Schlüssel ganz (`_erdbauReist`) und reiht ihn selbst nach dem Gesetz
            if (ausGesetz) (this._erdbauAusGesetz || (this._erdbauAusGesetz = new WeakSet())).add(splats);
            this._ortRandSetzen(key); // eine Siedlung legt mit ihrem Grund ihren Rand (die Waldgrenze am Siedlungsrand)
            this._erdbauWirkt(splats, amWasser, true);
        });
        this._ortFremdPruefen(key, splats); // ein gesetztes Haus im Ortsradius: die Gasse weicht ihm (bauen.K2 Staffel 2)
        return true;
    }
    // DER GRUND EINES ORTS WECHSELT — EIN Weg für Kommen UND Gehen (B10b, Satz 8): der Fuß jedes Werks im Kasten wird VOR dem Wechsel
    // gemerkt (Höhe über dem alten Grund, `_bautenAmGrund`), `wechsel()` setzt oder nimmt den Grund samt `_erdbauWirkt`, danach steht
    // jedes Werk in seiner Höhe über dem neuen Grund (`_bautenFolgenDemGrund`, der Nerv `_werkFussHaelt`). Bis B10b folgte es nur dem
    // Kommen: schlief die Kachel eines Orts (`_ortFaellt`) oder ging sein Vorrat, fiel der Grund unter dem Werk fort, ohne dass es
    // folgte — kam er wieder, merkte das Setzen den schwebenden Fuß und hob das Werk um den ganzen Hub (an der OMEN 25,76 m, Median
    // 2,57 m). Nur der Grund eines Orts (`ort:`) fällt unter Fremdes. → die Zahl der Werke, die folgten
    _grundWechselt(key, splats, wechsel) {
        const folgen = /^ort:/.test(key) && Array.isArray(splats) ? this._bautenAmGrund(splats, true) : null;
        wechsel();
        const n = this._bautenFolgenDemGrund(folgen);
        if (n) this.log(`ERDBAU ${key}: ${n} Werke folgen ihrem Grund.`, "INFO");
        return n;
    }
    // DER RAND EINER SIEDLUNG (w20-wald-kosten, die Waldgrenze am Siedlungsrand — phyto-core `forestOrt`): legt ein Ort des
    // Ort-Gesetzes seinen Erdbau (Schlüssel `ort:`, `_ortSchluessel`; jeder Weg dorthin trägt seinen Plan v2 in `_ortPlaene`:
    // der Akt, der Vorlauf, das Erwachen, die Wiederkehr nach dem Reload), legt er [x, z, rand] — die Mitte seines Plans (`ort`)
    // und seine Reichweite nach dem Ort-Gesetz (fachwerk `siedlungsReich` über die Häuser des Plans, `slots`). Der Genesis-Ort
    // (der Prüfplatz mit seinem Wald, `genesis:`) und das gesetzte Haus (`haus:`) tragen keinen Rand. Ein Ort ohne Plan oder
    // ohne Gesetz ist ein Bruch beim Namen, nie still ein Ort ohne Rand.
    _ortRandSetzen(key) {
        if (!/^ort:/.test(key)) return;
        const v2 = this._ortPlaene && this._ortPlaene.get(key);
        const S = AnazhRealm._siedlungGesetz();
        if (!v2 || !v2.ort || !Array.isArray(v2.slots) || !S)
            return void this._bruchMelden(
                `ORT: der Rand des Orts ${key} fehlt — ` +
                    (!S ? "das Ort-Gesetz ist kalt (fachwerk SIEDLUNG)" : "sein Erdbau liegt ohne Plan v2")
            );
        // OHNE HAUS KEIN ORT, OHNE ORT KEIN RAND (16.12.): liegt sein Grund ganz im Wasser, trägt der Plan 0 Häuser (Reise 0 116,
        // 182/4342 im See: `rodungOrte` warf 730-mal, die Welt stand gesperrt)
        if (!v2.slots.length) return void (this._ortRandVon && this._ortRandVon.delete(key));
        // DER RAND TRÄGT SEINE HÄUSER (w28-orte-horizont): nie enger als das fernste Haus des Plans von seiner Mitte — das Gesetz
        // schätzt die Reichweite aus der Zahl der Häuser, der große Plan streut weiter (-6,-6 an der Wiese: 45 von 124 Häusern
        // jenseits 275 m, bis 410 m, im Wald)
        let weit = 0;
        for (const sl of v2.slots) if (sl && Number.isFinite(sl.x) && Number.isFinite(sl.z)) weit = Math.max(weit, Math.hypot(sl.x, sl.z)); // prettier-ignore
        const rand = Math.max(AnazhRealm.Gesetz("stadt:siedlungsReich")(S, v2.slots.length), weit);
        // DERSELBE RAND BLEIBT DERSELBE (ankunftg3): legt der gemeldete Ort seinen Grund, steht sein Rand mit denselben Zahlen schon —
        // ein neu gefrorener Eintrag galt als Rand, der ging, und einer, der kam (`_ortRandWirkt`, `_erdbauWirkt` vergleichen die
        // Einträge), und der Wald fiel bis in den Saum des ganzen Orts (4490 7.12.: 91 × 90 Zellen, zwei Fälle in EINEM Stand)
        const M = this._ortRandVon || (this._ortRandVon = new Map());
        const alt = M.get(key);
        if (!(alt && alt[0] === v2.ort.x && alt[1] === v2.ort.z && alt[2] === rand)) M.set(key, Object.freeze([v2.ort.x, v2.ort.z, rand])); // prettier-ignore
        // RAND UND PLAN TRETEN ZUSAMMEN EIN (A162): der Eintrag merkt seine Häuser im Augenblick seiner Geburt (phyto-core
        // `rodungOrte` merkt sie je Eintrag, danach darf der Plan fallen) — bis hier merkte er sie erst beim ersten Leser der Rodung,
        // und fiel der Plan davor (siedlung-ort `_ortPlaene.delete`, der Wechsel des Orts), warf jedes Bild (:4851 08:23, 2 980 Würfe)
        if (v2.slots.length) globalThis.__phytoCore.rodungOrte([], new Map([[key, M.get(key)]]), new Map([[key, v2]])); // prettier-ignore
    }
    // DER RAND DES GEMELDETEN ORTS (w28-orte-horizont): ein Ort, dessen Plan v2 steht (`_ortMelden`: Plan und Namen, kein Grund),
    // legt seinen Rand wie ein erwachter (`_ortRandSetzen`, derselbe Eintrag) — EINE Quelle für „hier ist Ort, kein Wald“ in jedem
    // Faden (`_ortRandWirkt`). Bis hier galt der Rand erst mit dem Erdbau: über den gemeldeten Orten am Horizont stand das Dach des
    // Walds (`_fernDachLift`) über ihren Häusern, 23 von 185 Massen auf 1,6–2,5 km ganz in ihm.
    // Der Eintrag gilt mit SEINEM Plan (`V`: Schlüssel → Plan v2): fällt das Gedächtnis der Orte (der Wechsel der Welt) oder der Plan,
    // fällt er aus der Liste.
    _ortRandMelden(key) {
        const v2 = this._ortPlaene && this._ortPlaene.get(key);
        const V = this._ortRandGemeldeteOrte || (this._ortRandGemeldeteOrte = new Map());
        if (!/^ort:/.test(key) || !v2 || V.get(key) === v2) return;
        this._ortRandSetzen(key);
        if (!this._ortRandVon || !this._ortRandVon.has(key)) return;
        V.set(key, v2);
        this._ortRandMeldStand = (this._ortRandMeldStand | 0) + 1;
        this._ortRandWirkt();
    }
    // DIE RÄNDER DER SIEDLUNGEN, deren Erdbau liegt ([x, z, rand] je Ort, `_ortRandSetzen`), in der Reihe des Erdbaus, danach die der
    // gemeldeten Orte ohne Erdbau nach ihrem Schlüssel (`_ortRandMelden`) — EINE Liste je Stand des Erdbaus (`_erdbauStand`): der
    // Wald-Plan des Wirts liest sie (`_forestGeborene`, ctx.ort), jeder Faden trägt sie (`orte` im Stand und in der Änderung des
    // Erdbaus, voxel-worker `waldOrt`).
    _ortRaender() {
        const wm = this.state.worldMeta;
        const E = wm && wm.erdbau && typeof wm.erdbau === "object" ? wm.erdbau : null;
        const [L, V, P, vn] = [
            this._ortRandListe,
            this._ortRandGemeldeteOrte,
            this._ortPlaene,
            this._ortRandMeldStand | 0,
        ];
        if (L && L.stand === (this._erdbauStand | 0) && L.von === E && L.vn === vn && L.plaene === P) return L.liste;
        const liste = [];
        const M = this._ortRandVon;
        if (E && M)
            for (const k of this._erdbauReihe(E)) {
                const r = M.get(k);
                if (r) liste.push(r);
            }
        if (V && P && M)
            for (const k of [...V.keys()].sort()) {
                const r = (E && Array.isArray(E[k])) || P.get(k) !== V.get(k) ? null : M.get(k);
                if (r) liste.push(r);
            }
        this._ortRandListe = { stand: this._erdbauStand | 0, von: E, vn, plaene: P, liste };
        return liste;
    }
    // DER RAND WIRKT (w28-orte-horizont): kam ein Rand ohne Erdbau (`_ortRandMelden`), geht er die Wege des Rands im Erdbau
    // (`_erdbauWirkt`): ein neuer Stand, der Wald fällt im Kasten des Rands samt Saum (phyto-core `bestand.saum`), die Liste reist an
    // jeden Faden, der gepflanzte Wald folgt (`_saumRaeumen`), und der Ring bestellt die Ecken unter ihm neu (sein Dach, `_fernRingUmKreis`)
    _ortRandWirkt() {
        this._erdbauStand = (this._erdbauStand || 0) + 1;
        const vorher = this._ortRandGemeldet || [];
        const raender = (this._ortRandGemeldet = this._ortRaender());
        const wechsel = raender.concat(vorher).filter((r) => raender.includes(r) !== vorher.includes(r));
        if (!wechsel.length) return void this._forestDartsFallen([]); // EIN Fall je Stand, auch der leere (`_erdbauFielSeit`)
        const saum = globalThis.__phytoCore.FOREST_PACK.bestand.saum;
        const w = (r) => r[2] + saum;
        // je Rand sein Kasten in EINEM Fall (zwei Ränder weit auseinander sind nie EIN Kasten über das Land zwischen ihnen)
        const waldFall = this._forestDartsFallen(
            wechsel.map((r) => [r[0] - w(r), r[0] + w(r), r[1] - w(r), r[1] + w(r)])
        );
        this._voxelZustandPost({ type: "state-update", delta: { waldFall, orte: raender } });
        for (const r of wechsel) this._saumRaeumen(r);
        const fr = this.state.fernRing;
        if (fr) for (const r of wechsel) this._fernRingUmKreis(fr, r[0], r[1], w(r), "Rand");
    }
    // DER GRUND FÄLLT MIT DEM BAU (S4, Lehre 3): der Erdbau `grund` eines Hauses — der eigene Schlüssel des gesetzten Hauses
    // (`haus:`, `_hausGrundSetzen`) oder ein Splat im Erdbau seines Orts (`ortPlan`) — liegt mit der Mitte auf dem Eintrag;
    // `removeArchitecture` nimmt ihn mit, die Gedächtnisse am Ort fallen wie beim Legen (`_erdbauWirkt`). Die Platte des Orts
    // (seine Fläche) bleibt; der Ein-Slot-Ort des gesetzten Hauses (`haus:`: Platte, Grund, Vorplatz, bauen.K2) fällt ganz —
    // sonst trüge sein Schlüssel die Platte weiter, und ein Haus am selben Ort legte nie wieder einen Grund. Vorher überlebte der Grund den Bau: der gezeichnete Boden blieb geschnitten, der Keller hohl —
    // ein Loch in der Welt, wo das Haus stand.
    _erdbauGrundFaellt(entry) {
        const wm = this.state.worldMeta;
        const p = entry && entry.position;
        if (!p || !wm || !wm.erdbau || typeof wm.erdbau !== "object") return false;
        const amOrt = (q) => Math.abs(q.x - p.x) < 0.05 && Math.abs(q.z - p.z) < 0.05;
        // DER GRUND GEHÖRT DEM ORT, NIE DEM EINEN HAUS (mp-folge 3): ein Ort trägt EINEN Grund (`_hausGrundSetzen` legt keinen
        // zweiten, wo einer liegt) — steht ein anderes Haus auf ihm, fällt er nicht. Bis hier nahm der Abriss des einen den Grund
        // des stehenden mit (mp-sync k7-schnitt-1: A riss das Werk 1gfxlog an 0,23.68 ab, der Grund haus:0,2368 des Hauses
        // 1i3v7ua am selben Ort fiel, B trug ihn weiter — die Welt am Haus geteilt).
        const traegt = (e) => {
            const art = e !== entry && e.position && amOrt(e.position) ? this._grundrissGesetz(e.type) : null;
            return !!art && art.rec.kind === "haus";
        };
        if ((this.state.architectures || []).some(traegt)) return false;
        const sein = (q) => q && q.art === "grund" && amOrt({ x: q.cx, z: q.cz });
        const weg = [];
        const haus = []; // die Schlüssel gesetzter Häuser, die ganz fallen (die Gasse ihres Orts liegt wieder, wie sie lag)
        for (const k of this._erdbauReihe(wm.erdbau)) {
            const liste = wm.erdbau[k];
            if (!liste.some(sein)) continue;
            const ganz = k.startsWith("haus:");
            for (const q of liste) if (ganz || sein(q)) weg.push(q);
            const rest = ganz ? [] : liste.filter((q) => !sein(q));
            if (rest.length) wm.erdbau[k] = rest;
            else delete wm.erdbau[k];
            if (ganz) haus.push([k, liste]);
        }
        if (!weg.length) return false;
        this._erdbauWirkt(weg, this._erdbauAmWasser(globalThis.__gelaendeCore.erdbauNormal(weg)));
        for (const [k, liste] of haus) this._ortFremdPruefen(k, liste);
        return true;
    }
    // Was ein gelegter oder gefallener Erdbau (seine Splats) am Ort ändert, fällt dort: Stand, Caches und Wald im Umkreis,
    // der Worker, die Chunks, die Wege-Karte, das Wasser, die Bakes, der Save. DIE WIRKUNG IST DER KASTEN (S4, Lehre 25): je
    // Splat die Achsen-Box seiner gedrehten Fläche (Platte, Grund, frei) oder seiner Strecke (Trasse) samt der Reichweite des
    // Terms (`ERDBAU.reichweiteM`: weiter liest weder `erdbauY` noch `erdbauWand` ihn); ein Chunk fällt in der Stufe, deren Gitter
    // (Probe-Rand und Glätten: 3 Zellen über die Spanne) einen Kasten trifft, gezeichnet wird nur er neu. Bis S4 fiel der Kreis
    // um den Umkreis-Kreis samt einem Chunk Rand: der Grund des Vorschau-Hauses am Tor (4,1 × 4,9 m) warf beim Boot 16
    // gezeichnete Chunks um den Spieler, verändert hat er einen.
    // `dazu`: die Splats kamen als neuer Ort dazu (die Stufe der Wege-Karte malt nur seine Gründe). Die Fäden bekommen den Stand je
    // Schlüssel ganz vom EINEN Sender (`_voxelZustandPost` → `_erdbauReist`), nie einen Zuwachs des Rufers.
    // DER SAUM FÄLLT MIT DEM ORT (w20-wald-kosten): kam oder ging mit diesem Erdbau der Rand einer Siedlung (`_ortRaender`
    // gegen die zuletzt gemeldete Liste, `_ortRandGemeldet`), fällt der Wald bis in die Tiefe ihres Saums (phyto-core
    // `bestand.saum`) — der Wald-Plan im Vorlauf dünnt um den künftigen Ort, bevor seine Bäume in den Kegel treten; die Liste
    // reist mit der Änderung an jeden Faden, und der schon gepflanzte Wald im Saum folgt dem neuen Plan (`_saumRaeumen`).
    _erdbauWirkt(splats, amWasser, dazu = false) {
        const G = globalThis.__gelaendeCore;
        // DER KNOTEN WIRKT ÜBER DEN ORT HINAUS (relief2): kam oder ging mit diesem Erdbau ein Knoten fremder Trassen (gelaende-core
        // `erdbauNormal`), hebt oder senkt seine Rampe das Netz des Nachbarn bis |Δ| / 6 % weit — sein Kasten fällt mit
        const knotenVorher = this._erdbauGemerkt && this._erdbauNorm ? this._erdbauNorm.knoten || [] : [];
        this._erdbauStand = (this._erdbauStand || 0) + 1;
        const knotenNachher = (this._erdbauLage() || {}).knoten || [];
        const knotenSchl = (k) => `${k.x},${k.z},${k.y}`;
        const [schlVorher, schlNachher] = [
            new Set(knotenVorher.map(knotenSchl)),
            new Set(knotenNachher.map(knotenSchl)),
        ];
        const knotenKaesten = knotenVorher
            .filter((k) => !schlNachher.has(knotenSchl(k)))
            .concat(knotenNachher.filter((k) => !schlVorher.has(knotenSchl(k))))
            .map((k) => k.kasten);
        const raenderVorher = this._ortRandGemeldet || [];
        const raender = (this._ortRandGemeldet = this._ortRaender());
        const R = G.ERDBAU.reichweiteM;
        const kaesten = splats.map((p) => {
            if (p.art === "trasse") {
                const w = p.w / 2;
                return [
                    Math.min(p.x0, p.x1) - w,
                    Math.max(p.x0, p.x1) + w,
                    Math.min(p.z0, p.z1) - w,
                    Math.max(p.z0, p.z1) + w,
                ];
            }
            const [c, s] = [Math.abs(Math.cos(p.phi || 0)), Math.abs(Math.sin(p.phi || 0))];
            const [hx, hz] = [p.ex * c + p.ez * s, p.ex * s + p.ez * c];
            return [p.cx - hx, p.cx + hx, p.cz - hz, p.cz + hz];
        });
        for (const k of knotenKaesten) kaesten.push(k);
        const x0 = Math.min(...kaesten.map((k) => k[0]));
        const x1 = Math.max(...kaesten.map((k) => k[1]));
        const z0 = Math.min(...kaesten.map((k) => k[2]));
        const z1 = Math.max(...kaesten.map((k) => k[3]));
        const { span } = this._voxelChunkConfig();
        const rand = [0, 1, 2, 3].map((lod) => 3 * this._voxelChunkConfig(lod).step);
        // die Kästen je Chunk, den sie in der gröbsten Stufe erreichen (Lehre 25: ein Chunk fragt nur seine — bis stadt-erwachen
        // fragte jeder Chunk des Umkreises jeden Kasten, der Erdbau nH 300 ~1 200 Chunks × 4 Stufen × ~2 000 Kästen)
        const mMax = R + Math.max(...rand);
        const jeChunk = new Map();
        for (const k of kaesten)
            for (let a = Math.floor((k[0] - mMax) / span); a <= Math.floor((k[1] + mMax) / span); a++)
                for (let b = Math.floor((k[2] - mMax) / span); b <= Math.floor((k[3] + mMax) / span); b++) {
                    const l = jeChunk.get(`${a},${b}`);
                    if (l) l.push(k);
                    else jeChunk.set(`${a},${b}`, [k]);
                }
        // trifft das Gitter des Chunks (a, b) in der Stufe lod die Wirkung eines Splats?
        const trifft = (a, b, lod) => {
            const m = R + rand[lod];
            const [u0, u1, v0, v1] = [a * span - m, (a + 1) * span + m, b * span - m, (b + 1) * span + m];
            return (jeChunk.get(`${a},${b}`) || []).some((k) => k[0] < u1 && k[1] > u0 && k[2] < v1 && k[3] > v0);
        };
        const ka = Math.floor((x0 - R - rand[3]) / span);
        const kb = Math.floor((x1 + R + rand[3]) / span);
        const la = Math.floor((z0 - R - rand[3]) / span);
        const lb = Math.floor((z1 + R + rand[3]) / span);
        const caches = [this.state.voxelBaseDensityCache, this.state.voxelDensityCache, this.state.voxelMeshCache];
        // DER STAND STEIGT, WO DER KASTEN TRIFFT (A16b-stillstand, Fund ca04fe334f): je Chunk und Stufe die Generation des
        // Erdbaus, der das Gitter DIESER Stufe trifft (`_erdbauGenKarte`, gelesen von `_voxelStand` ohne Nachbarn: die Reichweite
        // des Terms und der Rand der Stufe stehen schon im Kasten). Bis hier stieg der Stand jedes Chunks, den die gröbste Stufe
        // traf, und `_voxelStand` las ihn im 3×3 — der Grund eines Hauses (4 × 5 m) hob 36 Kacheln, ein Dorf, das nach einem Tausch
        // je 0,5 s ein Haus legte, ließ den Boden an der OMEN nie ruhen (offene Kacheln 134 → 133 in 12 s)
        const genKarte = this._erdbauGenKarte || (this._erdbauGenKarte = new Map());
        let gehoben = 0; // die Chunks, deren feinste Stufe der Stand hob (der Nerv `erdbauHubHaelt`)
        this._editGenZaehler = (this._editGenZaehler || 0) + 1; // EIN steigender Zähler mit den Edits (nie wiederholt)
        this._freiWeckenIn(x0 - R, x1 + R, z0 - R, z1 + R); // was über dem Edit ruht, wacht auf und fragt seinen Grund neu
        // … und der ruhende Wagen stellt sich auf den neuen Grund (`_wagenStandNeuIn`; das Gesetz liest den Erdbau schon im
        // neuen Stand, `_erdbauLage` je `_erdbauStand`): ein Ort legt seine Terrassen NACH seinen Wagen
        this._wagenStandNeuIn(x0 - R, x1 + R, z0 - R, z1 + R);
        const gezeichnet = this.state.voxelChunks;
        if (gezeichnet && gezeichnet.size && !this.state.dirtyVoxelChunks) this.state.dirtyVoxelChunks = new Set();
        if (!this.state.grassDirtyChunks) this.state.grassDirtyChunks = new Set();
        const boden = new Set(); // die Chunks, deren Boden der Erdbau in der feinsten Stufe trifft
        for (let a = ka; a <= kb; a++)
            for (let b = la; b <= lb; b++) {
                if (!trifft(a, b, 3)) continue;
                const key = `${a},${b}`;
                const sk = (a + 32768) * 65536 + (b + 32768);
                const je = genKarte.get(sk) || genKarte.set(sk, [0, 0, 0, 0]).get(sk);
                for (let lod = 0; lod <= 3; lod++)
                    if (trifft(a, b, lod)) {
                        je[lod] = this._editGenZaehler;
                        for (const c of caches) if (c && c.size) c.delete(`${key},${lod}`);
                    }
                if (trifft(a, b, 0)) gehoben++;
                const ch = gezeichnet && gezeichnet.get(key);
                if (ch && trifft(a, b, Number.isFinite(ch.lod) ? ch.lod : 0)) this.state.dirtyVoxelChunks.add(key);
                if (!trifft(a, b, 0)) continue;
                this.state.grassDirtyChunks.add(key);
                boden.add(key);
            }
        const m0 = R + rand[0];
        const hub = AnazhRealm.erdbauHubHaelt(gehoben, x0 - m0, x1 + m0, z0 - m0, z1 + m0, span);
        if (hub) this._bruchMelden(`ERDBAU-STAND: ${hub}`);
        this._saatFolgtGrund(x0 - R, x1 + R, z0 - R, z1 + R, boden); // die Saat dieser Chunks sät am neuen Grund
        // der Wald fällt je Kasten eines Splats und je Rand, der kam oder ging — nie im Umriss über sie alle (ankunftg3: der Umriss
        // der Flur warf den Wald zwischen ihren Feldern, um den Spieler, `_forestDartsFallen`)
        const saum = globalThis.__phytoCore.FOREST_PACK.bestand.saum;
        const wechsel = raender.concat(raenderVorher).filter((r) => raender.includes(r) !== raenderVorher.includes(r));
        const waldFall = this._forestDartsFallen(
            kaesten.concat(
                wechsel.map((r) => [r[0] - r[2] - saum, r[0] + r[2] + saum, r[1] - r[2] - saum, r[1] + r[2] + saum])
            )
        );
        // der Erdbau reist an JEDEN Faden am Zustand (Voxel- und Wald-Faden) über den EINEN Sender (`_voxelZustandPost`) — je
        // geändertem Schlüssel seine Liste (`_erdbauReist`, voxel-worker `standNeu`), nie als Klon der Welt je Haus (Gebot 7;
        // stadt-erwachen: im Zug nH 300 klonte jeder gefallene Slot ~2 000 Splats an jeden Faden, 5–28 ms je Takt); mit ihm der
        // Kasten der Wald-Zellen, deren geborene Darts er fällt (`waldFall`, w14-strom-tempo) — im selben Zustand, nie davor
        this._voxelZustandPost({ type: "state-update", delta: { waldFall, orte: raender } });
        // der gepflanzte Wald im Saum folgt dem neuen Plan (`_saumRaeumen`), nachdem jeder Faden Ränder und Fall trägt
        for (const r of wechsel) this._saumRaeumen(r);
        const cx = (x0 + x1) / 2;
        const cz = (z0 + z1) / 2;
        const rad = Math.hypot(x1 - x0, z1 - z0) / 2 + R;
        // der Grund eines Hauses ist Erde in der Wege-Karte (S4, `_wegeStufeMalen`): die Stufe, deren Fenster er trifft, malt
        // beim nächsten Takt neu — nur ein Grund mit einer Box, deren Boden der Grund ist, nie jede Platte und Trasse
        // EIN GELEGTER GRUND MALT NUR SICH (w28-stadt-netz, Gebot 7): kam der Erdbau dazu (`dazu`), malt die Stufe im
        // nächsten Takt nur SEINE Gründe (`grundDazu`, `_wegeStufeMalen` mit `nurGruende`) — der Maler nimmt je Texel das
        // Maximum, die Folge der Formen zählt nicht: dieselben Bytes wie ein Neu-Malen. Fällt ein Grund (oder plant ein Ort neu),
        // malt sie ganz (`grundNeu`). Bis hier malte jeder gelegte Grund die ganze Stufe neu, jede Form in ihrem Fenster: in der
        // Stadt der Kacheln (rund 8 000 Formen in 512 m) 281 ms nah und 136 ms fern in EINEM Bild je erwachter Kachel (GTX,
        // 15.11., `_wegeKarteMale › _wegeFormGewicht` 11 Bilder über 100 ms, Σ 5,3 s in 120 s Gang).
        if (this.state.wegeKarte && splats.some((p) => p.art === "grund" && p.boxen.some((b) => !b[4]))) {
            const N = dazu ? G.erdbauNormal(splats) : null;
            for (const st of this.state.wegeKarte.stufen) {
                const h = st.S.fensterM / 2 + R;
                if (!(x1 > st.mitteX - h && x0 < st.mitteX + h && z1 > st.mitteZ - h && z0 < st.mitteZ + h)) continue;
                if (N && N.gruende && !st.grundNeu) (st.grundDazu || (st.grundDazu = [])).push(...N.gruende);
                else st.grundNeu = true;
            }
        }
        if (amWasser) this._invalidateWaterCapsAround(cx, cz, rad);
        if (typeof this._scheduleEditSave === "function") this._scheduleEditSave();
    }
    // DAS WASSER DES ERDBAUS (K10): ändert der Erdbau E (die Normalform seiner Splats) den Grund an gezeichnetem Wasser? Die
    // Regel des Zell-Stempels — ein Bau weckt den Automaten nur, wenn er eine Wasser-Zelle berührt (gate:werk-im-wasser R:
    // das Dorf am Seerand weckte ihn, ohne Wasser zu verdrängen). Je Zelle seiner Reichweite (gelaende-core `zellen`) ein
    // 2-m-Raster: an jeder nassen Spalte (`_nassAt`) rückt E den Grund in eine andere Sim-Zelle (DIESELBEN Zellen, die der
    // Automat liest — ein Grund, der in seiner Zelle bleibt, ändert kein Wasser), oder eine Sim-Zelle daneben schneidet E ihn
    // eine Zelle tiefer unter den Spiegel (ein Schnitt öffnet dem Wasser einen Weg; eine Schüttung daneben verdrängt keins).
    // `ab`, `n`: nur die Zellen ab der `ab`-ten, höchstens `n` (die Raten des Erwachens, `_dorfErwachen`).
    _erdbauAmWasser(E, ab = 0, n = Infinity) {
        if (!E) return false;
        const G = globalThis.__gelaendeCore;
        const Z = G.ERDBAU.zelleM;
        const cfg = this._voxelChunkConfig(0);
        const d = cfg.step;
        const oy = (this.state.terrainBaseHeight || 0) - cfg.floorDrop;
        const zelle = (h) => Math.floor((h - oy) / d);
        let spiegel = -Infinity;
        const aendert = (x, z, nurSchnitt) => {
            const h0 = this._terrainMacroSurfaceY(x, z, true);
            const h1 = G.erdbauY(E, x, z, h0);
            return nurSchnitt ? zelle(h1) < zelle(h0) && h1 < spiegel : zelle(h1) !== zelle(h0);
        };
        let i = 0;
        for (const key of E.zellen.keys()) {
            if (i++ < ab) continue;
            if (i > ab + n) break;
            const a = Math.floor(key / 65536) - 32768;
            const b = (key % 65536) - 32768;
            for (let i = 1; i < Z; i += 2)
                for (let j = 1; j < Z; j += 2) {
                    const x = a * Z + i;
                    const z = b * Z + j;
                    if (!this._nassAt(x, z)) continue;
                    if (aendert(x, z, false)) return true;
                    spiegel = this._atlasWaterLevelAt(x, z, -1e9);
                    if (
                        aendert(x + d, z, true) ||
                        aendert(x - d, z, true) ||
                        aendert(x, z + d, true) ||
                        aendert(x, z - d, true)
                    )
                        return true;
                }
        }
        return false;
    }
    // DIE ORT-WAHL (K10 · siedlung.K5): der Plan v2 des Exports `plan` am nächsten Ort der Ringe um den Wunsch `origin`, der
    // jedes Haus trägt. Die Kandidaten rechnet der Ort-Faden (`_nebenAuftrag("ort")`, voxel-worker `ortWahl`: fachwerk
    // `ortPlan` und das Wasser-Urteil `ortTraegt` am Zustand des Gesetzes); der Wirt urteilt am Sieger des groben Rasters, was nur
    // er kennt (`_ortTraegtWirt`: die Bauten, der Spieler jetzt), erst dann zahlt der Faden das Raster der Wand (`wand`); fällt
    // der Ort an einem davon, rechnet der Faden ab dem nächsten weiter. Bis K5 rechnete der
    // Haupt-Thread jeden Kandidaten in 3-ms-Scheiben (Teleport ins Erwachen nH 300: 70 761 Haus-Pläne, 18,7 s bis zum ersten
    // Haus; nH 12: 300, 1,4 s). Je Ort EIN Plan v2 (der zweite Akt am selben Anker liest sonst den Erdbau des ersten als
    // Gelände); zwei Rufer desselben Orts teilen EINE Wahl. `legen` false (der Vorlauf, `_dorfBereiten`): ihr Erdbau liegt erst,
    // wenn der Ort Welt wird (`_ortPlanSetzen`). `frei`: der Ort, den kein Haus berühren darf — ohne Angabe der Spieler (der
    // Akt vor ihm), null keiner (die Zelle der Welt: ihr Ort ist eine Funktion von Saat und Gesetz, Lehre 7). `fest`: der Ort
    // steht schon (er kehrt aus seinem Gedächtnis wieder, speicher.K3) — der Plan v2 an genau ihm, keine Wahl. Rückgabe: Promise
    // des Plans v2, `origin` rückt an seinen Ort.
    async _ortWahl(plan, origin, legen = true, frei, fest) {
        if (plan && plan.version === 2) return plan;
        const key = AnazhRealm._ortSchluessel(plan, origin);
        const ple = this._ortPlaene || (this._ortPlaene = new Map());
        // DER ALTE PLAN BLEIBT, BIS DER NEUE DA IST (huelle 6.12., die Fassung der Pläne): ein Plan, den ein Tausch erreichte
        // (`_ortPlanAlt`, `_flurOrteNeu`), steht weiter im Gedächtnis und heißt alt — die Wahl rechnet ihn neu, und erst ihre Antwort
        // ersetzt ihn; eine Antwort, deren Schlüssel nach der Bestellung alt wurde, entstand am alten Buch: sie trägt sich nicht ein,
        // die Wahl bestellt neu. Bis hier fiel der Plan beim Tausch aus dem Gedächtnis (OMEN 6.12.: Ortspläne 17 → 1 nach 90 s)
        const A = this._ortPlanAltStand();
        if (!ple.has(key) || A.has(key)) {
            const flug = this._ortWahlFlug || (this._ortWahlFlug = new Map());
            let wahl = flug.get(key);
            if (!wahl) {
                const stand = this._ortPlanStand | 0;
                wahl = this._ortWahlImFaden(plan, { x: origin.x, z: origin.z }, frei, fest).then(
                    (v2) => {
                        flug.delete(key);
                        if (A.has(key) && A.get(key) > stand) return null; // nach der Bestellung alt: das Alte bleibt
                        // ein NEUER Ort, dessen Wahl über einen Stand der Pläne flog: sein Plan kann am alten Buch stehen — er steht
                        // im Gedächtnis, heißt aber alt (der nächste Ruf wählt neu)
                        const ueber = !ple.has(key) && (this._ortPlanStand | 0) !== stand;
                        ple.set(key, v2);
                        if (ueber) A.set(key, this._ortPlanStand | 0);
                        else A.delete(key);
                        this._ortFremdPruefen(key);
                        return v2;
                    },
                    // ging der Ort-Faden im Tausch (`tausch`, `_fadenTausch`: das Raster reiste mit ihm), wählt der Ruf neu
                    (e) => (flug.delete(key), e && e.tausch ? null : Promise.reject(e))
                );
                flug.set(key, wahl);
            }
            if ((await wahl) === null) return this._ortWahl(plan, origin, legen, frei, fest);
        }
        return this._ortPlanSetzen(plan, origin, legen);
    }
    // die alten Pläne (`_ortWahl`): Schlüssel → der Stand der Pläne (`_ortPlanStand`), an dem ein Tausch oder ein neuer Nachbar
    // (`_flurOrteNeu`) den Plan erreichte. Beim ersten Ruf trägt sich das Gedächtnis als Abgeleitetes des Buchs fachwerk ein
    // (`_abgeleitetMelden`, die Naht des Tauschs zählt es: alt · neu · offen). Seine Fassung ist der Stand der Pläne, nicht der Text
    // des Buchs — ihn hebt nur ein Urteil, das `ortPlan` oder `exportSettlement` erreicht (GEMERKTE_PLAENE), ein Tausch, der den
    // Plan nicht berührt, lässt jeden Plan gelten (salsa: die Revision der Eingabe, die das Abgeleitete liest)
    // — die Tafel hängt am Gedächtnis selbst (`_ortPlaene.alt`, wie `_bewohnerSiedlungen.flug`) und fällt mit ihm beim Wechsel der Welt
    _ortPlanAltStand() {
        const P = this._ortPlaene || (this._ortPlaene = new Map());
        const A = P.alt || (P.alt = new Map());
        if (typeof this._abgeleitetMelden === "function" && !(this._abgeleitete && this._abgeleitete.has("ortplaene")))
            this._abgeleitetMelden("ortplaene", {
                buecher: ["fachwerk"],
                zaehle: () => {
                    const [Q, F] = [this._ortPlaene || new Map(), this._ortWahlFlug || new Map()];
                    const B = Q.alt || new Map();
                    const alt = [...B.keys()].filter((k) => Q.has(k)).length;
                    return { alt, neu: Q.size - alt, offen: [...F.keys()].filter((k) => B.has(k)).length };
                },
                erneuere: () => ((this._ortPlaene && this._ortPlaene.alt) || new Map()).size, // ihr Leser (`_ortePlaeneNeu`, vom Urteil gerufen) bestellt neu, nie leer
            });
        return A;
    }
    static _ortSchluessel(plan, origin) {
        return "ort:" + (plan.seed >>> 0) + ":" + Math.round(origin.x) + "," + Math.round(origin.z);
    }
    // Der Faden rechnet mit den Fremd-Slots um den Ort (`_ortFest`: die gesetzten Häuser, um die der Plan seine Wege legt, bauen.K2
    // Staffel 2); `ohne` [von, bis): die Stellen des Erdbaus, die die Höhe nicht trägt (der eigene des Orts, `_ortNeuPlanen`).
    // DIE UNBERÜHRTE WAHL (speicher.K3, `_ortReistNicht`): fragte die Wahl keinen Spieler, keinen Fremd-Slot und wies der Wirt
    // keinen Kandidaten ab, ist ihr Plan v2 eine Funktion von Saat und Gesetz — er steht in `_ortWahlUnberuehrt`.
    async _ortWahlImFaden(plan, origin, frei, fest, ohne) {
        const W = fest ? Object.assign({}, AnazhRealm.ORT_WAHL, { ringe: 0 }) : AnazhRealm.ORT_WAHL;
        const mass = (this._ortWahlMass = {
            kandidaten: 0,
            scheiben: 0,
            ms: 0,
            maxMs: 0,
            abstandM: null,
            faellt: {},
            wirt: 0,
        });
        let reich = 0; // so weit reicht der Plan um seinen Ursprung (das Wasser jedes Kandidaten muss gekachelt sein)
        for (const s of plan.slots) reich = Math.max(reich, Math.hypot(s.x || 0, s.z || 0) + 16);
        // das Wasser der ganzen Suche ist gekachelt, bevor der Faden urteilt: jede fehlende Kachel rechnet der Faden
        // (`_hydroBestellen`), die Wahl wartet auf ihre Ankunft — ein Ort-Faden, der nach der Bestellung geboren wurde, trägt
        // sie erst mit ihr (`_hydroAn`). Erst wenn der Faden rechnet (`_ortWahlGeholt`: die Platte trug die Antwort nicht) —
        // die Antwort von der Platte liest kein Wasser.
        const suche = reich + W.ringe * W.schrittM;
        let gekachelt = null;
        const wasser = () =>
            gekachelt ||
            (gekachelt = (async () => {
                const kasten = this._hydroKasten(origin.x, origin.z, suche); // nur das Wasser der Suche, nie das der Welt (B1d)
                if (!kasten) return;
                await kasten;
                if (this._ensureHydroTilesAround(origin.x, origin.z, suche))
                    throw new Error(
                        `ORT: das Wasser um ${Math.round(origin.x)}/${Math.round(origin.z)} kam nicht aus dem Faden`
                    );
            })());
        let unberuehrt = !fest;
        // DIE GEMARKUNG (flur4, erdbau S3): die Anker des Gesetzes um den Ort (`_ortGemarkung`) — sein Land endet an der
        // Mittelsenkrechten zu jedem Nachbarn; eine Funktion von Saat und Gesetz, ein Eingang des Plans (flur-core `flurPlan` liest
        // `plan.gemarkung`, flur9): die Wahl legt die von jetzt in ihren Auftrag, der Plan v2 trägt sie wie der Export am Ort
        plan = Object.assign({}, plan, { gemarkung: this._ortGemarkung(plan, origin) });
        // DER EIGENE ORT IST KEINE BELEGUNG (Plan einer Zelle = Same + Gesetz): die Zelle der Welt (`frei` null) wählt frisch und
        // stehend denselben Ort — ihre eigenen Häuser, ihre Ausstattung und ihr Erdbau (`_ortEigen`: die Pläne ihres Samens, deren
        // Erdbau liegt) weisen sie nicht ab und heben nicht ihre Höhe. Bis hier wies der Wirt die Lesung eines Orts, der Welt war,
        // an dessen eigenen Häusern ab: `_fernOrt("2,-14")` rückte nach dem Erwachen 672,0/−3513,4 → 682,9/−3522,0, andere Türme
        const eigen = frei === null && !ohne ? this._ortEigen(plan.seed) : null;
        if (eigen && eigen.ohne) ohne = eigen.ohne;
        for (let ab = 0, wand = -1; ;) {
            const pm = frei === undefined ? this.state.playerMesh && this.state.playerMesh.position : frei;
            const raster = this._ortRaster(plan);
            const festSlots = this._ortFest(origin, suche);
            if (pm || festSlots.length) unberuehrt = false;
            // die stehenden Bauten um die Suche: der Faden weist den Ort, an dem ein Haus sicher in einem steht, vor dem Plan ab
            const bauten = this._ortBauten(origin, suche, eigen && eigen.bauten);
            const r = await this._ortWahlGeholt(
                {
                    type: "ort-wahl",
                    plan,
                    origin,
                    ab,
                    wand,
                    W,
                    M: AnazhRealm.WERK_LAND_M,
                    spieler: pm ? { x: pm.x, z: pm.z, frei: AnazhRealm.STRUCTURE_PLAYER_CLEAR_MARGIN } : null,
                    raster,
                    fest: festSlots.concat(this._genesisFest(origin, suche)), // (das Rund der Tore: kein Akt, unberührt)
                    bauten,
                    ohne,
                },
                [raster.lx.buffer, raster.lz.buffer, raster.fp.buffer, bauten.quader.buffer],
                suche,
                wasser
            );
            // ein Kandidat, den der Faden an einem stehenden Bau abwies, ist ein Urteil des Wirts: die Wahl ist berührt
            if (r.imBau) unberuehrt = false;
            mass.kandidaten += r.kandidaten;
            for (const [n, v] of Object.entries(r.faellt || {})) mass.faellt[n] = (mass.faellt[n] || 0) + v; // woran sie fielen
            mass.scheiben++;
            mass.ms += r.geholt ? 0 : r.ms; // von der Platte geholt: kein ms im Faden
            if (fest) return r.v2;
            if (r.index < 0) {
                this.log(
                    `ORT: der Plan „${plan.name || "?"}" findet binnen ${W.ringe * W.schrittM} m um ` +
                        `${Math.round(origin.x)}/${Math.round(origin.z)} keinen Ort, der jedes Haus trocken trägt — die Wand ` +
                        "wirft die nassen Häuser",
                    "WARN"
                );
                return r.v2;
            }
            if (r.wand) {
                mass.abstandM = r.abstandM;
                if (unberuehrt) (this._ortWahlUnberuehrt || (this._ortWahlUnberuehrt = new WeakSet())).add(r.v2);
                return r.v2;
            }
            const t0 = performance.now();
            const traegt = this._ortTraegtWirt(r.v2, pm, eigen && eigen.bauten);
            if (!traegt) unberuehrt = false;
            if (!traegt) mass.wirt++; // den wies der Wirt ab (ein stehender Bau, der Spieler)
            mass.maxMs = Math.max(mass.maxMs, performance.now() - t0);
            ab = traegt ? r.index : r.index + 1;
            wand = traegt ? r.index : -1;
        }
    }
    // EIN ORTSPLAN WIRD EINMAL GERECHNET (einheit17; Schöpfer 6.12.: „die omen wartet gerade 12min bis die welt geladen“): die
    // Antwort des Ort-Fadens auf die Frage `msg` (`ort-wahl`, jede Runde jeder Wahl — Vorlauf, Meldung, Wiederkehr, Kachel, ferne
    // Lesung) ist eine Funktion ihrer Frage, des Gesetzes, das der Faden lädt, und der Welt, an der er rechnet — sie liegt auf der
    // EINEN Platte der Schale (`ortplan`, stamm/studio-bruecke.js) unter dem SHA der ganzen Frage samt Stempel (`_ortPlanStempel`).
    // Geholt wird Platte → Draht (ein Geschwister trug sie); nur was keiner trägt, rechnet der Faden — erst dann kachelt die Wahl
    // ihr Wasser (`wasser`) — und die Antwort geht auf die Platte. Bis hier rechnete JEDES Laden jeden Plan neu im EINEN Ort-Faden,
    // einen nach dem anderen (Node, Faden wie im Spiel: der Markt Daetert, 137 Häuser, 16,3–18,5 s; ein Dorf 3,2–3,8 s; byte-gleich
    // bei gleicher Frage 3 von 3; OMEN 17 Orte, Ankunft 12 min). Band: OpenStreetMap-Kacheln (Ops-Team 2025: der Dienst liefert 97 %
    // der Bytes aus dem Speicher, der Render-Server > 95 % lokal) — einmal gerechnet, unter seinem Schlüssel geholt.
    // `/akt.ankunft.glieder.plaene`: von der Platte · vom Draht · gerechnet · der längste im Faden (s).
    async _ortWahlGeholt(msg, transfer, suche, wasser) {
        const L = this._ortPlanZahl();
        const f = this._foundry;
        // (nur eine Schale, die Ortspläne trägt — `ortplan-kann`; eine ältere hörte die Frage nie)
        const stempel = f && f.ready && f.worker && f.ortplanKann ? this._ortPlanStempel(msg.origin, suche) : null;
        let rest = null;
        if (stempel) {
            const wort = "FOUNDRY TIMEOUT: ortplan nach 45 s ohne Antwort → der Ort-Faden rechnet";
            const frage = { type: "ortplan", frage: Object.assign({}, msg, { stempel }) };
            const m = await this._foundryAuftrag(f, "orp", frage, this._foundryRang(msg.origin, true, 1), 45000, wort); // prettier-ignore
            const w = m && m.wert;
            if (w && Number.isInteger(w.index) && w.v2) {
                L[m.draht ? "draht" : "platte"]++;
                return Object.assign(w, { geholt: m.draht ? "draht" : "platte" });
            }
            rest = m && typeof m.rest === "string" ? m.rest : null;
        } else L.ohnePlatte++;
        await wasser();
        const r = await this._ortFadenAuftrag(msg, transfer, msg.origin);
        L.gerechnet++;
        L.laengsterS = Math.max(L.laengsterS, Math.round((r.ms || 0) / 10) / 100);
        if (rest && f && f.worker) {
            const wert = Object.assign({}, r);
            delete wert.type;
            delete wert.requestId;
            f.worker.postMessage({ type: "ortplan-ablage", rest, wert });
        }
        return r;
    }
    // die Zahl der Pläne dieser Welt (`/akt.ankunft.glieder.plaene`, `_ortWahlGeholt`)
    _ortPlanZahl() {
        const L = this._ortPlanLauf;
        if (L && L.welt === this.state) return L;
        return (this._ortPlanLauf = {
            welt: this.state,
            platte: 0,
            draht: 0,
            gerechnet: 0,
            laengsterS: 0,
            ohnePlatte: 0,
        });
    }
    // DER STEMPEL EINES ORTSPLANS (`_ortWahlGeholt`): wovon die Antwort des Fadens außer ihrer Frage abhängt — das Gesetz seiner Tafel
    // (`_quelleStand().gesetz`: SHA-256 über die Quellen, die er lädt), die Fassung seiner Bücher nach einem heißen Tausch
    // (`fassungStempel`, „boot“ davor), die Welt seines Stands (Saat, Erbgut, Grund, Wasser, der Teil des Planeten, das Gesetz der
    // Hydrosphäre) und der Erdbau, der die Suche erreichen kann (Schlüssel und Länge; ein Ort nur, wenn sein Rand samt Reichweite des
    // Erdbaus die Suche berührt). Ohne Gesetz der Tafel: null — dann rechnet der Faden.
    _ortPlanStempel(o, suche) {
        const S = this._quelleStand();
        if (!S || typeof S.gesetz !== "string") return null;
        const Q = AnazhRealm.FADEN_QUELLE;
        const dateien = [...Q.kerne, ...Object.values(Q.spaet), Q.faden];
        const buecher = [...AnazhRealm._fassungTafel().keys()].filter((b) =>
            dateien.some((d) => d === b + "-core.js" || d.startsWith(b + "-"))
        );
        const E = (this.state.worldMeta && this.state.worldMeta.erdbau) || {};
        const R = this._ortRandVon;
        const weit = suche + globalThis.__gelaendeCore.ERDBAU.reichweiteM;
        const erdbau = [];
        for (const k of this._erdbauReihe(E)) {
            const r = R && R.get(k);
            if (!r || Math.hypot(r[0] - o.x, r[1] - o.z) <= weit + r[2]) erdbau.push(k + "#" + E[k].length);
        }
        return {
            gesetz: S.gesetz,
            fassung: AnazhRealm.fassungStempel(...buecher),
            saat: AnazhRealm._saatJe(this),
            erbgut: this._erbgut(),
            gen: typeof this._genVersion === "function" ? this._genVersion() : 1,
            grund: [
                this.state.terrainBaseHeight || 0,
                typeof this.state.waterLevel === "number" ? this.state.waterLevel : 0,
            ],
            ort: this._gelaende().ort.teil,
            hydro: AnazhRealm.HYDROSPHERE,
            erdbau,
        };
    }
    // DER NÄCHSTE ORT ZUERST (einheit17): jeder Auftrag an den Ort-Faden (das Raster des Exports, die Wahl, der Feldweg) wartet beim
    // Wirt und geht EINZELN in den Faden, der nach dem EINEN Rang (`_bedarfWeg`: die Zeit, bis der Spieler ihn braucht) vorderste
    // zuerst — ein später bestellter naher Ort überholt die fernen. Bis hier reihte der Faden jeden Auftrag in der Folge seines
    // Eintreffens: der Plan des Orts am Spieler stand hinter jedem fernen Plan, der vor ihm bestellt war (16–18 s je Markt).
    // Wechselt die Welt, fallen die Wartenden der alten (ihre Antwort fände niemanden). → das Versprechen der Antwort.
    _ortFadenAuftrag(msg, transfer, wo) {
        let Q = this._ortFadenReihe;
        if (!Q || Q.welt !== this.state) {
            for (const a of (Q && Q.warte) || [])
                a.fall(new Error("ORT: die Welt wechselte, bevor der Faden den Auftrag nahm"));
            Q = this._ortFadenReihe = { welt: this.state, warte: [], flug: null };
        }
        return new Promise((ok, fall) => {
            Q.warte.push({ msg, transfer, wo, ok, fall });
            this._ortFadenPumpe(Q);
        });
    }
    _ortFadenPumpe(Q) {
        if (Q !== this._ortFadenReihe || Q.flug || !Q.warte.length) return;
        const bahn = this._bedarfBahn();
        let [i, d] = [0, Infinity];
        Q.warte.forEach((a, j) => {
            const dj = a.wo && Number.isFinite(a.wo.x) ? this._bedarfWeg(a.wo.x, a.wo.z, bahn) : -1;
            if (dj < d) [i, d] = [j, dj];
        });
        const a = Q.warte.splice(i, 1)[0];
        const flug = (Q.flug = this._nebenAuftrag("ort", a.msg, a.transfer));
        const weiter = () => {
            if (Q.flug === flug) Q.flug = null;
            this._ortFadenPumpe(Q);
        };
        flug.then(
            (r) => (weiter(), a.ok(r)),
            (e) => (weiter(), a.fall(e))
        );
    }
    // DAS RASTER DER ORT-WAHL je Slot des Exports (plan-lokal, haus-lokal vor seiner Gier): das Fundament-Raster des Wirts
    // (`_fundamentRaster`: Grundriss samt Saum `ORT_GESETZ.saumM` und Vorplatz) im Schritt `ORT_WAHL.grobM` und in dem der
    // Wand (0,5 m, `_fundamentLand`), `radius` die Reichweite des Grundrisses (NaN ohne) — der Ort-Faden legt es je Kandidat an.
    // `fp`: je Slot der Grundriss selbst (ox, oz, ex, ez; ohne: NaN) — die Bau-Wand vor dem Plan liest ihn (fachwerk `ortImBau`).
    _ortRaster(plan) {
        const grobM = AnazhRealm.ORT_WAHL.grobM;
        const lx = [];
        const lz = [];
        const grobN = [];
        const wandN = [];
        const radius = [];
        const fps = new Float64Array(4 * plan.slots.length).fill(NaN);
        for (const [si, sl] of plan.slots.entries()) {
            const fp = this._grundrissVon(sl);
            if (fp) fps.set([fp.ox, fp.oz, fp.ex, fp.ez], 4 * si);
            let nG = 0;
            let nW = 0;
            if (fp) {
                const s = fp.saum || 0;
                const raster = { ex: fp.ex + s, ez: fp.ez + s, ox: fp.ox, oz: fp.oz };
                const grob = AnazhRealm._fundamentRaster(raster, sl.tuer, grobM);
                const wand = AnazhRealm._fundamentRaster(raster, sl.tuer, 0.5);
                for (const p of grob.concat(wand)) {
                    lx.push(p[0]);
                    lz.push(p[1]);
                }
                nG = grob.length;
                nW = wand.length;
            }
            grobN.push(nG);
            wandN.push(nW);
            radius.push(fp ? Math.hypot(fp.ex, fp.ez) : NaN);
        }
        return { lx: Float64Array.from(lx), lz: Float64Array.from(lz), grobN, wandN, radius, fp: fps };
    }
    // DAS URTEIL DES WIRTS am Sieger des Ort-Fadens: kein Haus berührt den Ort `p` (der Spieler JETZT beim Akt, Reichweite +
    // `STRUCTURE_PLAYER_CLEAR_MARGIN`, das Dorf vor dir, `_siedlungsAnker`; null: die Zelle der Welt) und keins steht in einem
    // Bau (`_bauFrei`, die zweite Wand der Slot-Quelle: der Genesis-Platz, ein früheres Dorf). `eigen`: die Bauten des eigenen Orts.
    _ortTraegtWirt(k, p, eigen) {
        const frei = AnazhRealm.STRUCTURE_PLAYER_CLEAR_MARGIN;
        for (const sl of k.slots) {
            const fp = this._grundrissVon(sl);
            if (!fp) continue;
            const wx = k.ort.x + sl.x;
            const wz = k.ort.z + sl.z;
            if (p && Math.hypot(p.x - wx, p.z - wz) < Math.hypot(fp.ex, fp.ez) + frei) return false;
            if (!this._bauFrei(wx, wz, sl.phi || 0, fp, sl.tuer, sl.y, undefined, eigen)) return false;
        }
        return true;
    }
    // DIE ALTEN ORTE ZIEHEN UM (K10 × Entscheid §5.4: „alte Welten ziehen um, ihre Bauten werden auf das neue Gelände
    // geerdet"): ein Haus eines Orts (`fundament`), das kein Erdbau trägt — ein Save vor dem Plan v2 stellte es auf die höchste
    // Ecke seines Grunds über ein Podest, das mit dem Erdbau fiel —, erhält die Platte seines Grundrisses samt Saum (fachwerk
    // `ORT_GESETZ.saumM`) auf seinem Boden (`yVon(haus)` − 0,5): der Grund steigt zum Haus, das Haus bleibt, wo es stand.
    // `liste` sind die Bauten (gespeichert oder lebend), `yVon` ihre Höhe. Der Boden-Umzug ruft es, BEVOR er die Höhen aller
    // Bauten rechnet (`_bodenUmzug`: Baum, Brunnen und Bau neben einem Haus stehen dann auf dem geerdeten Grund), das Laden
    // danach für die Häuser eines Saves desselben Bodens. Gibt die Zahl der geerdeten Häuser.
    _erdbauAltOrte(liste, yVon) {
        const platten = [];
        for (const e of liste) {
            // ein Haus eines Orts trägt sein Fundament samt Saum (`_grundrissVon`: `saum`)
            const f = e && e.position ? this._grundrissVon(e) : null;
            if (!f || !f.saum) continue;
            const y = yVon(e);
            if (!Number.isFinite(y)) continue;
            const ry = Number.isFinite(e.rotationY) ? e.rotationY : 0;
            const c = Math.cos(ry);
            const s = Math.sin(ry);
            const cx = e.position.x + f.ox * c + f.oz * s;
            const cz = e.position.z - f.ox * s + f.oz * c;
            if (!this._ortFrei(cx, cz, 0.01)) continue; // ein Erdbau trägt das Haus schon
            platten.push({ art: "platte", cx, cz, phi: ry, ex: f.ex + f.saum, ez: f.ez + f.saum, y: y - 0.5 });
        }
        if (!platten.length) return 0;
        const p0 = platten[0];
        this._erdbauSetzen(`alt:${platten.length}:${Math.round(p0.cx)},${Math.round(p0.cz)}`, platten);
        return platten.length;
    }
    // Trägt der Grund an (x, z) eine Krone vom Radius T, ohne einen Ort zu berühren? (der Erdbau ist der reservierte Grund:
    // Grundrisse, Vorplätze, Platz, Gassen). Leser: der Wald-Plan (phyto `planForestCell`, ctx.ortFrei).
    _ortFrei(x, z, T) {
        const E = this._erdbauLage();
        if (!E) return true;
        const Z = globalThis.__gelaendeCore.ERDBAU.zelleM;
        const liste = E.zellen.get((Math.floor(x / Z) + 32768) * 65536 + (Math.floor(z / Z) + 32768));
        if (!liste) return true;
        for (const i of liste) {
            const p = E.splats[i];
            if (p.frei) continue; // unter einer Brücke ist der Grund frei
            if (p.acker) continue; // die Bank der Terrasse ist Acker (fachwerk `flurErdbau`), nie Grundriss, Vorplatz, Platz oder Gasse
            let d;
            if (p.platte) {
                const dx = x - p.cx;
                const dz = z - p.cz;
                const u = Math.max(0, Math.abs(dx * p.c - dz * p.s) - p.ex);
                const v = Math.max(0, Math.abs(dx * p.s + dz * p.c) - p.ez);
                d = Math.hypot(u, v);
            } else {
                let q = p.len2 > 0 ? ((x - p.x0) * p.dx + (z - p.z0) * p.dz) / p.len2 : 0;
                q = q < 0 ? 0 : q > 1 ? 1 : q;
                d = Math.max(0, Math.hypot(x - (p.x0 + p.dx * q), z - (p.z0 + p.dz * q)) - p.hw);
            }
            if (d < T) return false;
        }
        return true;
    }

    // DAS ERBGUT der Welt — das Gelände ihres Gesetzes (`worldMeta.gesetz.gelaende`, `_weltGesetz`; ultiversum.K1), validiert und
    // gemerkt: { terme, wildnis, hash }. Fehlt es, ist die Welt [wildnis] (jeder heutige Save). Die Empfänger-Wand ist fail-closed und
    // ohne stillen Ersatz: eine unbekannte Term-Art, eine fehlende Zahl oder eine Form außerhalb der Regeln WIRFT — die
    // Welt erwacht nicht und sagt es auf dem Ladeschirm (init), nie still Wildnis. `wildnis` ist das Gewicht des
    // Wildnis-Terms (1 = die Welt trägt ihn, 0 = nicht); `_wildnisTraegt` und die Spalte lesen es.
    _erbgut() {
        const wm = this.state.worldMeta;
        const gel = wm ? AnazhRealm._weltGesetz(wm).gelaende : null;
        const roh = gel == null ? undefined : gel;
        // der Tausch des Kerns leert das Gedächtnis (`KERN_TAUSCH.gelaende` → `_bodenNeu`, studio-bruecke.js); kein Feld hält das Buch
        if (this._erbgutCache && this._erbgutRoh === roh) return this._erbgutCache;
        const terme = globalThis.__gelaendeCore.erbgutNormal(roh);
        this._erbgutRoh = roh;
        this._erbgutCache = {
            terme,
            wildnis: terme[0].art === "wildnis" ? 1 : 0,
            hash: this._fastHash(JSON.stringify(terme)),
        };
        return this._erbgutCache;
    }

    // DER SPALTEN-KONTEXT (x, z) der Dichte: das Gesetz des Kerns (gelaende-core `dichteSpalte`: die Höhe, das Wildnis-Gewicht,
    // die Decke der Höhle, Kanal und See-Becken — EINMAL je Spalte, `dichteBasis` liest sie über das y-Band), dazu DER KELLER
    // DER SPALTE (S4): die Lage des Erdbaus, wenn (x, z) über einem Keller liegt (`erdbauKeller`), sonst null — das Feld
    // (`_fieldDensityAt`) liest ihn je Probe als einen Blick, das Gitter nie. Die Basis-Dichte OHNE Edits ist worldgen-frozen →
    // je Chunk+LOD cachebar (`state.voxelBaseDensityCache`), Edits legen nur ihre Form drauf.
    _terrainColumnContext(x, z) {
        return this._terrainColumnContextIn(x, z, {});
    }
    // Füll-Variante: der Aufrufer stellt den Behälter (der ctx-lose Heiß-Pfad `_terrainBaseDensityAt` seinen Scratch).
    // DIE SPALTE EINMAL (w27-ankunft-faden, Lehre 14: einmal statt je Takt): der Kontext ist eine reine Funktion von (x, z) und dem
    // Stand, den `dichteSpalte` liest — Rausch der Saat, Basis-Höhe, Wasserspiegel, Erbgut, Erdbau (mit ihm der Keller), die
    // Hydrosphäre und ihre Kacheln. Das Gedächtnis (`_spalten`) hält je Platz (x und z genau, direkt abgebildet auf
    // SPALTEN_PLAETZE) die Felder des Kerns — welche, nennt der Kern selbst (die Schlüssel einer frischen Spalte); wechselt ein
    // Stück des Stands, fällt es ganz. Befund kalt (swiftshader, main 6aa7a5a6, 25 s vor dem Weltbild): 34 608 Spalten, 6 130
    // verschieden — der stehende Leib fragte je Fix-Schritt dieselben fünf (die Mitte und ±FIELD_GRAD_EPS: `_fieldResolveSphere`,
    // `_fieldGradient`, `_fieldSurfaceBelow`) ~20-mal, 26 234 Rufe, 506 ms Haupt-Faden.
    _terrainColumnContextIn(x, z, out) {
        const st = this.state;
        const L = this._gelaende();
        const G = globalThis.__gelaendeCore;
        const S = this._spalten || (this._spalten = { v: [], jetzt: [], gen: 0, felder: null, plaetze: [], neu: 0 });
        const h = st.hydrosphere;
        const t = st.hydroTiles;
        const j = S.jetzt;
        j[0] = L;
        j[1] = L.noise;
        j[2] = st.terrainBaseHeight;
        j[3] = st.waterLevel;
        j[4] = this._erbgutCache;
        j[5] = this._erdbauLage();
        j[6] = h;
        j[7] = !!(h && h.ready);
        j[8] = t;
        j[9] = t ? t.size : 0;
        for (let k = 0; k < j.length; k++)
            if (!Object.is(j[k], S.v[k])) {
                [S.v, S.jetzt, S.gen] = [j, S.v, S.gen + 1];
                break;
            }
        if (!S.felder) S.felder = Object.keys(G.dichteSpalte(L, x, z, {})).concat("keller");
        const q = Math.imul((x * 8) | 0, 0x9e3779b1) ^ Math.imul((z * 8) | 0, 0x85ebca77);
        const i = (q ^ (q >>> 16)) & (AnazhRealm.SPALTEN_PLAETZE - 1);
        const p = S.plaetze[i] || (S.plaetze[i] = { x: NaN, z: NaN, gen: -1, f: {} });
        const F = S.felder;
        if (p.gen === S.gen && Object.is(p.x, x) && Object.is(p.z, z)) {
            for (let k = 0; k < F.length; k++) out[F[k]] = p.f[F[k]];
            return out;
        }
        G.dichteSpalte(L, x, z, out);
        out.keller = this._kellerLage(x, z);
        p.x = x;
        p.z = z;
        p.gen = S.gen;
        S.neu++;
        for (let k = 0; k < F.length; k++) p.f[F[k]] = out[F[k]];
        return out;
    }

    // Die EINE-Punkt-API ohne Edits (Gradient-, Raycast-, Kreatur-Proben): die Spalte im privaten SCRATCH (der Konsum in
    // `dichteBasis` ist rein synchron, kein Aufrufer hält diesen ctx), die Dichte des Kerns (`dichteBasis`).
    _terrainBaseDensityAt(x, y, z) {
        const s = this._fieldCtxScratch || (this._fieldCtxScratch = {});
        return globalThis.__gelaendeCore.dichteBasis(x, y, z, this._terrainColumnContextIn(x, z, s));
    }

    // Volle Terrain-Dichte = Basis mit den Edits für Punkt-Samples (Wasser-Iso-OOB, `_voxelSurfaceY`, direkte Aufrufer); der
    // Chunk-Grid-Pfad nutzt `_voxelEditedDensityGrid` (base-gecacht, dieselbe Form je Ecke).
    _terrainDensityAt(x, y, z) {
        // Die Edits liest `_mitEdits`, damit der feld-native Kollisions-Pfad (`_fieldDensityAt`) DIESELBE Edit-Wahrheit
        // liest; die Form ist das Gesetz des Kerns (gelaende-core `mitEdits`, `editsImGitter` — Punkt, Gitter und Worker
        // rufen es; gate:worker-dichte Teil H: Main = Worker = Gesetz, LOD 0–3, mit Edits über dem Band).
        // DER KELLER IST HOHL (S4, gelaende-core `erdbauHohl`): das Feld trägt den Raum des Hauses, das Gitter des Netzes nicht
        const d = this._mitEdits(this._terrainBaseDensityAt(x, y, z), x, y, z);
        const K = this._kellerLage(x, z);
        return K ? globalThis.__gelaendeCore.erdbauHohl(K, x, y, z, d) : d;
    }
    // Die Lage des Erdbaus, wenn (x, z) über einem Keller liegt (gelaende-core `erdbauKeller`), sonst null.
    _kellerLage(x, z) {
        const E = this._erdbauLage();
        return E && E.hohl && globalThis.__gelaendeCore.erdbauKeller(E, x, z) ? E : null;
    }

    // DIE EDIT-KARTE (K23): die Edits der Welt je Chunk — das Gesetz des Kerns (gelaende-core `editKarte`) über der EINEN Liste
    // `worldMeta.voxelEdits` (persistiert, in Setz-Reihenfolge, ohne Deckel — kein Edit fällt still). Je Chunk eine Generation
    // aus EINEM steigenden Zähler (`_editGenZaehler`, nie wiederholt; der Erdbau zieht denselben) — der Stale-Filter der
    // Worker-Antworten (`_voxelStand`). Jede Dichte-Probe fragt die Karte: steht sie (gelaende-core `editKarteSteht`),
    // kostet die Frage zwei Vergleiche, erst ein neuer Edit zieht Maß und Generation (ek-schleife, Lehre 25 — bis dahin
    // baute jede Probe `_voxelChunkConfig`: im Fall-Wächter 60 Mio. Mal, der Edit-Weg 48 % der Feld-Dichte).
    _voxelEditKarte() {
        const meta = this.state.worldMeta;
        const edits = meta && Array.isArray(meta.voxelEdits) ? meta.voxelEdits : null;
        const G = globalThis.__gelaendeCore;
        if (G.editKarteSteht(this._editKarte, edits)) return this._editKarte;
        // ein geladener Kegel (der Stand trägt x, y, z, r) nimmt seine Achse aus dem Ort, bevor ein Leser ihn sieht
        for (let i = 0; edits && i < edits.length; i++)
            if (edits[i] && edits[i].mode === "kegel" && edits[i].dx === undefined)
                edits[i] = this._kegelMitAchse(edits[i]);
        const gen = this._editGen || (this._editGen = () => (this._editGenZaehler = (this._editGenZaehler || 0) + 1));
        const span = this._voxelChunkConfig().span;
        return (this._editKarte = G.editKarte(this._editKarte, edits, span, gen));
    }

    // Die Edits, die den Chunk (cx, cz) samt einem Chunk Rand berühren können — in Setz-Reihenfolge, leer ohne.
    _voxelEditsNah(cx, cz) {
        return globalThis.__gelaendeCore.editsNah(this._voxelEditKarte(), cx, cz);
    }

    // Die Edits, die den waagrechten Kasten [x0, x1] × [z0, z1] berühren können (gelaende-core `editsImKasten`).
    _voxelEditsImKasten(x0, x1, z0, z1) {
        return globalThis.__gelaendeCore.editsImKasten(this._voxelEditKarte(), x0, x1, z0, z1);
    }

    // Der Stand eines Chunks für den Stale-Filter der Worker- und Platten-Antworten: der Welt-Sync
    // (`voxelWorkerStateGen`) und die jüngste Generation eines Edits oder eines Staus (`_stauAn`, `_chunkGenKarte`) im 3×3 um
    // ihn, dazu die des Erdbaus (`_erdbauWirkt`, `_erdbauGenKarte`) am Chunk selbst in seiner Stufe `lod` (ohne Stufe: die
    // jüngste aller) — sein Kasten trägt Reichweite und Rand schon. Ein Edit, ein Ort und ein Stausee verwerfen nur die
    // Antworten, deren Gitter sie treffen, nie die der ganzen Welt.
    _voxelStand(cx, cz, lod) {
        const gen = this._voxelEditKarte().gen;
        const erd = this._chunkGenKarte;
        const je = this._erdbauGenKarte && this._erdbauGenKarte.get((cx + 32768) * 65536 + (cz + 32768));
        let g = je ? (lod >= 0 && lod <= 3 ? je[lod] : Math.max(...je)) : 0;
        for (let dx = -1; dx <= 1; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
                const k = (cx + dx + 32768) * 65536 + (cz + dz + 32768);
                const v = gen.get(k);
                if (v > g) g = v;
                const w = erd ? erd.get(k) : undefined;
                if (w > g) g = w;
            }
        }
        return `${this.state.voxelWorkerStateGen}|${g}`;
    }

    // Die Dichte über der Basis `basis` an (x, y, z) mit den Edits (EINE Quelle): sie leben in worldMeta.voxelEdits
    // (persistiert) und gelten ZULETZT — der Spieler-Wille überschreibt Terrain UND Hydrosphäre-Sculpting. Gefragt werden nur
    // die Edits, deren Reichweite den Chunk der Probe berührt (der Kern der Karte); die Form ist das Gesetz des Kerns
    // (gelaende-core `mitEdits`: die Säule `editForm`, Graben und Aufschütten, mode-lose Alt-Edits graben).
    // Ohne Edit die Basis; die stehende Karte fragt die Probe direkt (`editKarteSteht`), ihr letzter Chunk bleibt
    // gemerkt (`editsAm`) — ABAB je Spalten-Probe mit 147 Edits 238 → 134 ns, ohne Edit 89 → 90 ns (ek-schleife).
    _mitEdits(basis, x, y, z) {
        const meta = this.state.worldMeta;
        const edits = meta && meta.voxelEdits;
        if (!edits || !edits.length) return basis;
        const G = globalThis.__gelaendeCore;
        const k = G.editKarteSteht(this._editKarte, edits) ? this._editKarte : this._voxelEditKarte();
        return G.mitEdits(basis, x, y, z, G.editsAm(k, x, z));
    }

    // Base-gecachter Density-Grid-Pfad: das Gitter des Kerns (gelaende-core `dichteGitter`, Band und Basis-Dichte), je Chunk+LOD
    // gecacht; der Edit-Rebuild legt nur die Form der Edits auf eine Kopie (`gitterMitEdits`, ~2 ms statt ~126 ms) — die Edits
    // des Gitter-Kastens (`_voxelEditsImKasten`; der Worker fragt denselben Kasten). Ohne Edits: read-only-Reuse.
    _voxelEditedDensityGrid(cacheKey, gox, goy, goz, dimX, dimY, dimZ, step) {
        const G = globalThis.__gelaendeCore;
        const L = this._gelaende();
        const [Nx, Ny, Nz] = [dimX + 1, dimY + 1, dimZ + 1];
        if (!this.state.voxelBaseDensityCache) this.state.voxelBaseDensityCache = new Map();
        let baseGrid = this.state.voxelBaseDensityCache.get(cacheKey);
        if (!baseGrid || baseGrid.length !== Nx * Ny * Nz) {
            baseGrid = G.dichteGitter(L, gox, goy, goz, Nx, Ny, Nz, step);
            this.state.voxelBaseDensityCache.set(cacheKey, baseGrid);
        }
        const edits = this._voxelEditsImKasten(gox, gox + dimX * step, goz, goz + dimZ * step);
        return G.gitterMitEdits(L, baseGrid, gox, goy, goz, Nx, Ny, Nz, step, edits);
    }

    // DER FLUSS-KANAL an xz → `{ P, L, k }` oder null (gelaende-core `flussKanal`): die Dichte nimmt das weiche Maximum aus
    // Gelände und Damm und davon das weiche Minimum mit dem Kanal — so schneidet der Kanal Buckel und überbrückt Senken, und
    // die Krone hält das Wasser. See-Becken: `_hydrosphereLakeAt`.
    _hydrosphereCarveAt(x, z) {
        return globalThis.__gelaendeCore.flussKanal(this._gelaende(), x, z);
    }

    // Der nächste Fluss-Rand an (x,z) → { dist, halfW, spiegel } (gelaende-core `flussRand`, die 3×3-Buckets: die
    // Feuchte reicht weiter als die Bank).
    _hydroDistAt(x, z) {
        return globalThis.__gelaendeCore.flussRand(this._gelaende(), x, z);
    }

    // Γ1 (genese-plan) — die GENESE-Version der Welt: fehlend = 1 (Legacy —
    // bestehende Welten behalten ihr Gesicht; das Drainage-Netz-Gesetz
    // konsequent: Genese ist Welt-Identität). Neue Welten werden mit 2 geboren.
    _genVersion() {
        return (this.state.worldMeta && this.state.worldMeta.genVersion) || 1;
    }

    // Das Feuchte-Feld, abgeleitet aus der HYDROSPHÄRE (Terrain → Wasser → Feuchte → Leben), nicht aus
    // Noise. Lebt am Genese-Leser (Spawn/Scatter/Boden), NICHT in worldFieldAt (Bucket-Walk nicht in den
    // Hot-Path; der Höhen-Term braucht surfY). max() aus (a) Fluss-Nähe (smoothstep über die Segment-
    // Distanz) und (b) Höhe über dem Wasserspiegel (feuchte Niederungen). Die Fläche der Ferne (`fussM`, das Mittel der
    // Fluss-Bänder über den Abdruck) rechnet der Fern-Faden (`feuchteAt` im voxel-worker, B2).
    _feuchteAt(x, z, surfY) {
        if (this._genVersion() < 2) return 0;
        this._hydroKachelSteht(x, z, "FEUCHTE: _feuchteAt");
        const F = AnazhRealm.FEUCHTE;
        let fluss = 0;
        const r = this._hydroDistAt(x, z);
        if (Number.isFinite(r.dist)) {
            const inner = Math.max(1, r.halfW);
            const outer = inner + F.flussReichweite;
            const t = Math.max(0, Math.min(1, (outer - r.dist) / (outer - inner)));
            fluss = t * t * (3 - 2 * t);
        }
        let hoehe = 0;
        const sy = Number.isFinite(surfY) ? surfY : this._voxelSurfaceY ? this._voxelSurfaceY(x, z) : null;
        if (Number.isFinite(sy)) {
            // die Ufer-Bänder über beiden Bezügen (`_waterLevelAt`): See/Meer voll, der Fluss mit seiner Kronen-Blende
            const uf = { see: 0, fluss: null, ufer: 0 };
            this._waterLevelAt(x, z, uf);
            const band = (above) => {
                const t = Math.max(0, Math.min(1, (F.hoeheFern - above) / (F.hoeheFern - F.hoeheNah)));
                return t * t * (3 - 2 * t) * F.hoeheGewicht;
            };
            hoehe = band(sy - uf.see);
            if (uf.fluss !== null) hoehe = Math.max(hoehe, uf.ufer * band(sy - uf.fluss));
        }
        return Math.max(0, Math.min(1, Math.max(fluss, hoehe)));
    }

    // DIE SAAT DER REISE-WELT (K5, w28-reise-ort): die Reihe der Ort-Saaten des Gelände-Kerns (`ortSaatWahl`) am Teil `ort` mit
    // dem Erbgut, das die Geburt schreibt (`ortErbgut` aus dem Gelände der Heimat `heimGelaende`, der Teil `gelaende` ihres
    // Gesetzes, mit dem Feld des Groß-Terms `gross`) — die erste Saat, deren Gesetz an der Ankunft Grund trägt. Leser: die Geburt
    // (`_reiseBetreten`). → die Saat
    _reiseSaat(ort, heimGelaende, gross) {
        const K = globalThis.__gelaendeCore;
        const erbgut = K.erbgutNormal(
            K.ortErbgut(K.erbgutNormal(heimGelaende == null ? undefined : heimGelaende), ort.delta.wildnis, gross)
        );
        const w = K.ortSaatWahl(ort, erbgut, SimplexNoise);
        if (w.k) this.log(`Reise: die Saat ${w.k} der Reihe trägt Grund an der Ankunft (${w.saat})`, "INFO");
        return w.saat;
    }

    // DIE SICHTBARE NÄSSE an (x, z) ∈ [0, 1] (Reise, w28-reise-ort): die Feuchte des Bodens (`_feuchteAt`) über die Kurve, die
    // die Boden-Farbe sieht (`FEUCHTE.sichtbarLo/Hi`) — der Eingang des Ort-Gesetzes am Wasser (gelaende-core `ortKraut`,
    // `ortBaum`: die Oase). Leser: der Acker und der Grund eines Dorfs (`_stlWegeBuild`, `_autoSettlementSiteOk`), der Hof-Baum
    // (`_dorfErlebnis`), der Baum des Plans (`_genesisWerkListeBauen`).
    _ortNass(x, z, y) {
        const F = AnazhRealm.FEUCHTE;
        const t = Math.max(0, Math.min(1, (this._feuchteAt(x, z, y) - F.sichtbarLo) / (F.sichtbarHi - F.sichtbarLo)));
        return t * t * (3 - 2 * t);
    }

    // Pfad-Feld: Fluss-Bänke sind getrampelte Erde — knapp außerhalb der Wasserkante (dist ∈ [halfW,
    // halfW+bankW]) auf niedriger Bank (0..5 m über dem Spiegel) → Pfad ∈ [0,1]. Render-only (Boden-
    // Farbe, Gras unterdrückt); liest den worker-gespiegelten _hydroDistAt → P2P bit-identisch. Die Bank der Ferne (das
    // Mittel über die Fläche, `fussM`) rechnet der Fern-Faden (`pathFieldAt` im voxel-worker, B2).
    _pathFieldAt(x, z, surfY) {
        if (this._genVersion() < 2) return 0;
        const bankW = 4.5;
        const niedrig = (above) => (above < 0 || above > 5 ? 0 : 1);
        const r = this._hydroDistAt(x, z);
        if (!Number.isFinite(r.dist)) return 0;
        const inner = Math.max(1, r.halfW);
        const d = r.dist - inner;
        if (d < 0 || d > bankW) return 0;
        const band = 1 - d / bankW;
        if (!Number.isFinite(surfY)) return band * band;
        // niedrige Bank (0..5 m) über einem der beiden Bezüge (`_waterLevelAt`): See/Meer voll, der Fluss mit seiner
        // Kronen-Blende
        const uf = { see: 0, fluss: null, ufer: 0 };
        this._waterLevelAt(x, z, uf);
        let w = niedrig(surfY - uf.see);
        if (uf.fluss !== null) w = Math.max(w, uf.ufer * niedrig(surfY - uf.fluss));
        return band * band * w;
    }

    // See-Becken an xz → `{bedY, w}` oder null (gelaende-core `seeBecken`): `bedY` die flache, dichte Bett-Höhe, `w` die
    // Becken-Zugehörigkeit — die Dichte blendet mit `w` zur Bett-Ebene (lückenloser Boden, keine Rauheit im Becken).
    _hydrosphereLakeAt(x, z) {
        return globalThis.__gelaendeCore.seeBecken(this._gelaende(), x, z);
    }

    // Surface Nets: (1) je Zelle mit Oberflächen-Schnitt EIN Vertex (Mittel der Kanten-Kreuzungen);
    // (2) je Gitter-Kante mit Vorzeichenwechsel ein Quad aus 4 Zell-Vertices → BufferGeometry oder null.
    // dimX/dimY/dimZ = Zell-Zahlen; der Chunk ist bewusst nicht würfelförmig (`span` breit, aber hoch
    // genug fürs ganze Oberflächen-Band — sonst ein Loch, wo die Oberfläche aus dem Kasten tritt).
    _voxelChunkGeometry(
        ox,
        oy,
        oz,
        dimX,
        dimY,
        dimZ,
        step,
        densityFn,
        cropMargin = 0,
        preDensity = null,
        smoothIters = 1,
        hoehle = null,
        masche = true
    ) {
        const sample = densityFn || ((x, y, z) => this._terrainDensityAt(x, y, z));
        // `preDensity`: hat der Aufrufer das Grid schon (Cell-Klassifikation), läuft die teure Sample-
        // Schleife (~90k `_terrainDensityAt`-Calls) nur einmal pro Chunk-Build.
        // ein eigener Sampler (`densityFn`, die Naht-Probe mit vollem Sampler) ist nicht der Boden: er trägt dessen Band nicht
        const density =
            preDensity || this._voxelSampleDensityGrid(ox, oy, oz, dimX, dimY, dimZ, step, sample, !densityFn);
        const { positions, vertCells, cellVert, sharp } = this._voxelExtractSurfaceVertices(
            density,
            ox,
            oy,
            oz,
            dimX,
            dimY,
            dimZ,
            step
        );
        if (positions.length === 0) return null;
        // `hoehle` (der Höhlen-Graph des Boden-Chunks, `_voxelHoehlenGraph`): je Dreieck die Zelle seiner Luft
        const triZelle = hoehle ? [] : null;
        const indices = this._voxelEmitQuadIndices(
            density,
            cellVert,
            dimX,
            dimY,
            dimZ,
            hoehle ? hoehle.lab : null,
            triZelle
        );
        // DIE STUFE IM NETZ (A164, gelaende-core `steilKanten`, derselbe Code wie im Voxel-Faden); ein eigener Sampler ist nicht der Boden
        if (!densityFn)
            globalThis.__gelaendeCore.steilKanten(this._gelaende(), density, ox, oy, oz, dimX, dimY, dimZ, step, positions, vertCells, sharp); // prettier-ignore
        this._voxelLaplacianSmoothPositions(positions, indices, smoothIters, sharp);
        this._voxelCropPad(positions, indices, vertCells, dimX, dimZ, cropMargin, triZelle);
        // DER BODEN FÄLLT IM GRUND DES HAUSES (S4, gelaende-core `erdbauSchnitt`, derselbe Code wie im Voxel-Faden); ein eigener
        // Sampler (`densityFn`) ist nicht der Boden
        if (!densityFn) globalThis.__gelaendeCore.erdbauSchnitt(this._erdbauLage(), positions, indices, triZelle);
        if (positions.length === 0) return null;
        // DIE MASCHE AM EDIT (relief6, gelaende-core `editVerfeinern`, derselbe Code wie im Voxel-Faden): fein, wo ein Edit die
        // Fläche ändert, die Ecken auf ihr, eine Ecke an jeder Grenze des Profils; ihre Normale ist die der Dichte dort
        // (das Ziel der gröberen Stufe, `_stufeZielNetz`, baut wie der Faden ohne sie)
        const fein =
            densityFn || !masche
                ? null
                : globalThis.__gelaendeCore.editVerfeinern(
                      this._gelaende(),
                      positions,
                      indices,
                      triZelle,
                      this._voxelEditsImKasten(ox, ox + dimX * step, oz, oz + dimZ * step),
                      step
                  );
        // Gradient-Normals nutzen das geteilte preDensity-Grid (statt ~18k Dichte-Calls);
        // _voxelGradientNormals interpoliert trilinear, Out-of-Bounds → sample().
        const Nx = dimX + 1;
        const Ny = dimY + 1;
        const Nz = dimZ + 1;
        const preGrid = { density, ox, oy, oz, Nx, Ny, Nz, step };
        const normals = this._voxelGradientNormals(positions, sample, step, preGrid);
        if (fein)
            for (let i = 0; i < fein.ecken.length; i++)
                normals.set(fein.normalen.subarray(3 * i, 3 * i + 3), 3 * fein.ecken[i]);
        const geom = new THREE.BufferGeometry();
        geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        if (indices.length > 0) geom.setIndex(indices);
        geom.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
        // JEDE Terrain-Geometrie trägt die Morph-Attribute — WebGPU-strikt: ein NodeMaterial-`attribute()`
        // MUSS auf jedem Mesh existieren (sonst Pipeline-Crash), darum ZENTRAL hier. Default Identität
        // (Ziel = Position, Gewicht 0), bis der Naht-Morph des Fadens (gelaende-core `bodenMorph`) Cross-LOD-Boundary-Vertices
        // auf die grobe Nachbar-Oberfläche zieht. Render-only (Vertex-Shader), Physik-Position unberührt.
        geom.setAttribute("aMorphTarget", new THREE.Float32BufferAttribute(new Float32Array(positions), 3));
        geom.setAttribute("aMorphWeight", new THREE.Float32BufferAttribute(new Float32Array(positions.length / 3), 1));
        geom.setAttribute(
            "aHimmel",
            new THREE.Float32BufferAttribute(
                globalThis.__gelaendeCore.himmelsSicht(indices, triZelle, positions.length / 3, step),
                1
            )
        );
        if (hoehle)
            geom.hoehle = {
                tri: Int32Array.from(triZelle),
                n: hoehle.n,
                knoten: hoehle.knoten,
                muend: hoehle.muend,
                seiten: hoehle.seiten,
                kanten: hoehle.kanten,
                rand: hoehle.rand,
                step,
            };
        return geom;
    }

    // DIE BODEN-KARTE (V18.508): die Höhe des GERENDERTEN Bodens je Chunk, gerastert aus dem fertigen
    // Mesh (Surface-Nets-Vertices nach Glättung + Crop) auf ein Gitter von step/BODEN_KARTE_TEILUNG (LOD 0:
    // 0,45 m, Origin chunk − step, über das Pad (dim+3)·step); je Punkt die OBERSTE nicht-steile Fläche (Wände
    // tragen nichts), NaN ohne Boden, dazu der Grün-Kanal (Uint8). Vorher las die Karte die Dichte-Spalten
    // (Nulldurchgang an den Gitter-Ecken) — gemessen 01.10.: an der Mess-Wiese −1004/−790 liegt der gerenderte
    // Boden ±0,22 m (q05–q95, max +0,43) neben dem Gesetz, im Spawn-Chunk Median 45 cm; das 1,8-m-Netz trägt
    // die Feinform der Funktion nicht, die Glättung verdoppelt die Abweichung. Die Karte trifft das Mesh im
    // Median auf 0,9 cm. Ein Halm von 8–24 cm auf der
    // Gesetzes-Höhe steckte so halb im sichtbaren Boden. Wer etwas AUF den sichtbaren Boden stellt (Gras,
    // Streu, Deko), liest diese Karte; Körper (Spieler, Tiere, Bäume) stehen weiter auf dem Gesetz
    // (`_voxelSurfaceY`, deterministisch für den Lockstep — die Karte hängt am Streaming-Zustand).
    // DIE NAHT (gehen-takt, `_bodenKarteNaht`): `basis` ist die vorige Karte derselben Geometrie (`hoehe`, `gruen`, ihre Lage
    // `ref`, je Dreieck sein Zellen-Rechteck `zellen`). Neu gerastert werden nur die Zellen unter den Dreiecken, die gegen `ref`
    // ihre Lage ändern (ihr Rechteck alt und neu), dort jedes Dreieck mit markierter Zelle in der Reihe des Netzes; jede andere
    // Zelle sieht dieselben Dreiecke in derselben Lage — byte-gleich mit der ganzen Karte. `rand` (fahrt-takt): bewegen kann nur
    // der Saum (`_bodenNaht`: `rand` die Vertices, `randTri` ihre Dreiecke) — die Suche nach bewegten geht nur ihn.
    // DIE RECHNUNG IST DER KERN (w4-b-boden, gelaende-core `bodenKarte`): der voxel-worker rastert die Karte jedes Netzes, das
    // er baut (der Einbau setzt sie nur ein); hier rastern der Sync-Bau, der Naht-Morph und die vorläufige Gestalt eines Edits.
    _bodenKarteAusMesh(pos, idx, col, cx, cz, lod, basis = null, rand = null, anOrt = false) {
        if (!pos || !idx || idx.length < 3) return null;
        const G = globalThis.__gelaendeCore;
        const gs = AnazhRealm.TERRAIN_GEOLOGY.gruenSchwelle;
        const T = AnazhRealm.BODEN_KARTE_TEILUNG;
        return G.bodenKarte(pos, idx, col, cx, cz, this._voxelChunkConfig(lod || 0), T, gs, basis, rand, anOrt);
    }

    // Pass 0 — Density-Grid: Nx*Ny*Nz Eck-Werte vom Sample. Float32Array,
    // Indizierung gi = i + j*Nx + k*Nx*Ny.
    // DAS BAND IST DAS DES BODENS (`boden`): ein Feld mit eigenem Sampler (`_voxelChunkGeometry` mit `densityFn`) sampelt
    // jede Ecke — das Band des Bodens gilt nur dem Boden (bis 10.10. schnitt es jedes Feld, ein Feld in eigenen Koordinaten
    // verlor dort Ecken, und `new THREE.Mesh(null)` riss den Boot ab).
    // Der Chunk des Bodens sampelt das Gitter des Kerns (`_voxelEditedDensityGrid`); hier sampelt `sample` jede Ecke im Band
    // (Sync-Bau ohne Vorab-Gitter: der Punkt `_terrainDensityAt` mit den Edits, deren Reichweite das Band deckt).
    _voxelSampleDensityGrid(ox, oy, oz, dimX, dimY, dimZ, step, sample, boden = true) {
        const Nx = dimX + 1;
        const Ny = dimY + 1;
        const Nz = dimZ + 1;
        const density = new Float32Array(Nx * Ny * Nz);
        // BAND-SKIP: pro Spalte (i,k) nur die j-Ebenen um die Oberfläche sample()-n — über dem Band garantiert Luft, unter
        // ihm garantiert Fels → −1/+1 statt sample(), ~60–70 % weniger Calls. Das Band ist EIN Gesetz des Kerns
        // (`bandOben`/`bandUnten`); wo ein Edit seine Fläche hinlegt, deckt es seine Reichweite (`bandUmEdits`).
        const G = globalThis.__gelaendeCore;
        const base = this.state.terrainBaseHeight || 0;
        for (let k = 0; k < Nz; k++) {
            const wz = oz + k * step;
            for (let i = 0; i < Nx; i++) {
                const wx = ox + i * step;
                const surf = boden ? this._terrainMacroSurfaceY(wx, wz) : 0;
                const bandTopJ = boden ? G.bandOben(surf, oy, step) : Ny;
                const bandBotJ = boden ? G.bandUnten(surf, base, oy, step) : -1;
                const colBase = i + k * Nx * Ny;
                for (let j = 0; j < Ny; j++) {
                    const idx = colBase + j * Nx;
                    if (j > bandTopJ) density[idx] = -1;
                    else if (j < bandBotJ) density[idx] = 1;
                    else density[idx] = sample(wx, oy + j * step, wz);
                }
            }
        }
        if (boden) {
            const edits = this._voxelEditsImKasten(ox, ox + dimX * step, oz, oz + dimZ * step);
            const spalte = (x, z) => this._terrainColumnContext(x, z);
            G.bandUmEdits(density, ox, oy, oz, Nx, Ny, Nz, step, edits, base, spalte, (x, y, z) => sample(x, y, z));
        }
        return density;
    }

    // Pass 1 — ein Vertex pro oberflächen-schneidender Zelle. Liefert positions (x/y/z-Tripel),
    // cellVert (Zell-Index → Vertex-Index, -1 ohne Oberfläche), vertCells (i/j/k pro Vertex, Crop-Filter).
    _voxelExtractSurfaceVertices(density, ox, oy, oz, dimX, dimY, dimZ, step) {
        const Nx = dimX + 1;
        const Ny = dimY + 1;
        const gi = (i, j, k) => i + j * Nx + k * Nx * Ny;
        const ci = (i, j, k) => i + j * dimX + k * dimX * dimY;
        // Die 12 Würfel-Kanten als Eck-Paare (Eck c: bit0=x, bit1=y, bit2=z).
        const EDGES = [
            [0, 1],
            [0, 2],
            [0, 4],
            [1, 3],
            [1, 5],
            [2, 3],
            [2, 6],
            [3, 7],
            [4, 5],
            [4, 6],
            [5, 7],
            [6, 7],
        ];
        const solid = (v) => v > 0;
        const cellVert = new Int32Array(dimX * dimY * dimZ).fill(-1);
        const positions = [];
        const vertCells = [];
        const sharp = []; // T3 — pro Vertex: 1, wenn das QEF eine echte FEATURE-Ecke fand (scharf)
        // T3 (Manifold Dual Contouring): LAMBDA regularisiert das QEF Richtung Mass-Point (=der
        // alte Surface-Nets-Mittel-Vertex). Klein → scharf (QEF dominiert, Feature-Ecken); gross →
        // glatt (Mass-Point). Browser-justierbar; das Clamp auf die Zelle bannt Self-Intersection.
        const LAMBDA = AnazhRealm.DC_LAMBDA;
        for (let k = 0; k < dimZ; k++) {
            for (let j = 0; j < dimY; j++) {
                for (let i = 0; i < dimX; i++) {
                    const corner = new Array(8);
                    let mask = 0;
                    for (let c = 0; c < 8; c++) {
                        const cx = i + (c & 1);
                        const cy = j + ((c >> 1) & 1);
                        const cz = k + ((c >> 2) & 1);
                        corner[c] = density[gi(cx, cy, cz)];
                        if (solid(corner[c])) mask |= 1 << c;
                    }
                    if (mask === 0 || mask === 0xff) continue;
                    // Mass-Point (Mittel der Kanten-Kreuzungen) + QEF (Dual Contouring): jede Kreuzung p_i mit Hermite-
                    // Normale n_i (analytischer Trilinear-Gradient) spannt n_i·(x−p_i)=0; das Minimum von
                    // Σ(n_i·(x−p_i))² sitzt am Feature-Eckpunkt.
                    let vx = 0;
                    let vy = 0;
                    let vz = 0;
                    let count = 0;
                    let a00 = 0,
                        a01 = 0,
                        a02 = 0,
                        a11 = 0,
                        a12 = 0,
                        a22 = 0;
                    let b0 = 0,
                        b1 = 0,
                        b2 = 0;
                    for (const [a, b] of EDGES) {
                        if (solid(corner[a]) === solid(corner[b])) continue;
                        const da = corner[a];
                        const db = corner[b];
                        const denom = da - db;
                        const t = Math.abs(denom) > 1e-9 ? da / denom : 0.5;
                        const ax = a & 1;
                        const ay = (a >> 1) & 1;
                        const az = (a >> 2) & 1;
                        const bx = b & 1;
                        const by = (b >> 1) & 1;
                        const bz = (b >> 2) & 1;
                        const px = ax + (bx - ax) * t;
                        const py = ay + (by - ay) * t;
                        const pz = az + (bz - az) * t;
                        vx += px;
                        vy += py;
                        vz += pz;
                        count++;
                        // analytischer Trilinear-Gradient an (px,py,pz) aus den 8 Ecken
                        let gx =
                            (corner[1] - corner[0]) * (1 - py) * (1 - pz) +
                            (corner[3] - corner[2]) * py * (1 - pz) +
                            (corner[5] - corner[4]) * (1 - py) * pz +
                            (corner[7] - corner[6]) * py * pz;
                        let gy =
                            (corner[2] - corner[0]) * (1 - px) * (1 - pz) +
                            (corner[3] - corner[1]) * px * (1 - pz) +
                            (corner[6] - corner[4]) * (1 - px) * pz +
                            (corner[7] - corner[5]) * px * pz;
                        let gz =
                            (corner[4] - corner[0]) * (1 - px) * (1 - py) +
                            (corner[5] - corner[1]) * px * (1 - py) +
                            (corner[6] - corner[2]) * (1 - px) * py +
                            (corner[7] - corner[3]) * px * py;
                        const glen = Math.sqrt(gx * gx + gy * gy + gz * gz);
                        if (glen < 1e-9) continue; // flacher Punkt → nur Mass-Point
                        gx /= glen;
                        gy /= glen;
                        gz /= glen;
                        const d = gx * px + gy * py + gz * pz;
                        a00 += gx * gx;
                        a01 += gx * gy;
                        a02 += gx * gz;
                        a11 += gy * gy;
                        a12 += gy * gz;
                        a22 += gz * gz;
                        b0 += gx * d;
                        b1 += gy * d;
                        b2 += gz * d;
                    }
                    if (count === 0) continue;
                    const s = 1 / count;
                    const cx = vx * s,
                        cy = vy * s,
                        cz = vz * s; // Mass-Point (= der alte Surface-Nets-Vertex)
                    // QEF + Mass-Point-Regularisierung (λ), dann 3×3 via Cramer (deterministisch)
                    a00 += LAMBDA;
                    a11 += LAMBDA;
                    a22 += LAMBDA;
                    b0 += LAMBDA * cx;
                    b1 += LAMBDA * cy;
                    b2 += LAMBDA * cz;
                    let fx = cx,
                        fy = cy,
                        fz = cz,
                        isSharp = 0;
                    const det =
                        a00 * (a11 * a22 - a12 * a12) - a01 * (a01 * a22 - a12 * a02) + a02 * (a01 * a12 - a11 * a02);
                    if (Math.abs(det) > 1e-9) {
                        const inv = 1 / det;
                        const m00 = a11 * a22 - a12 * a12,
                            m01 = a02 * a12 - a01 * a22,
                            m02 = a01 * a12 - a02 * a11;
                        const m11 = a00 * a22 - a02 * a02,
                            m12 = a01 * a02 - a00 * a12;
                        const m22 = a00 * a11 - a01 * a01;
                        fx = (m00 * b0 + m01 * b1 + m02 * b2) * inv;
                        fy = (m01 * b0 + m11 * b1 + m12 * b2) * inv;
                        fz = (m02 * b0 + m12 * b1 + m22 * b2) * inv;
                        if (fx < 0) fx = 0;
                        else if (fx > 1) fx = 1;
                        if (fy < 0) fy = 0;
                        else if (fy > 1) fy = 1;
                        if (fz < 0) fz = 0;
                        else if (fz > 1) fz = 1;
                        // „scharf" = das QEF zog den Vertex spürbar vom Mass-Point weg (ein echtes
                        // Feature, kein flaches Mittel) → der feature-bewusste Laplacian verschont ihn.
                        const dxm = fx - cx,
                            dym = fy - cy,
                            dzm = fz - cz;
                        if (dxm * dxm + dym * dym + dzm * dzm > AnazhRealm.DC_SHARP_MOVE2) isSharp = 1;
                    }
                    cellVert[ci(i, j, k)] = positions.length / 3;
                    vertCells.push(i, j, k);
                    sharp.push(isSharp);
                    positions.push(ox + (i + fx) * step, oy + (j + fy) * step, oz + (k + fz) * step);
                }
            }
        }
        return { positions, vertCells, cellVert, sharp };
    }

    // Pass 2 — je Gitter-Kante mit Vorzeichenwechsel ein Quad; die Diagonale alterniert mit der
    // Zell-Parität `(i+j+k) & 1` (sonst Streifen-Muster auf flachen Hügeln). cv() ist die Out-of-Range-
    // Wand: ohne sie aliast `ci(dim, j, k)` in einen fremden Zell-Slot → Streck-Dreieck an jeder Naht.
    // Mit `lab` (je Gitter-Punkt die Höhlen-Zelle, `_voxelHoehlenGraph`) trägt `triZelle` je Dreieck die Zelle des
    // LUFT-Endes seiner Kante (−1: Himmels-Luft) — die Fläche gehört der Luft, aus der man sie sieht.
    _voxelEmitQuadIndices(density, cellVert, dimX, dimY, dimZ, lab = null, triZelle = null) {
        const Nx = dimX + 1;
        const Ny = dimY + 1;
        const gi = (i, j, k) => i + j * Nx + k * Nx * Ny;
        const ci = (i, j, k) => i + j * dimX + k * dimX * dimY;
        const solid = (v) => v > 0;
        const cv = (i, j, k) => {
            if (i < 0 || j < 0 || k < 0 || i >= dimX || j >= dimY || k >= dimZ) return -1;
            return cellVert[ci(i, j, k)];
        };
        const indices = [];
        const quad = (a, b, c, d, parity, zelle) => {
            if (a < 0 || b < 0 || c < 0 || d < 0) return;
            if (parity & 1) {
                indices.push(a, b, d, b, c, d);
            } else {
                indices.push(a, b, c, a, c, d);
            }
            if (triZelle) triZelle.push(zelle, zelle);
        };
        // die Zelle des Luft-Endes der Kante p0–p1 (s0: p0 fest)
        const luft = (p0, p1, s0) => (lab ? lab[s0 ? p1 : p0] : -1);
        for (let k = 0; k <= dimZ; k++) {
            for (let j = 0; j <= dimY; j++) {
                for (let i = 0; i <= dimX; i++) {
                    const p0 = gi(i, j, k);
                    const s0 = solid(density[p0]);
                    const parity = (i + j + k) & 1;
                    // +x-Kante → 4 Zellen bei (i, j-1..j, k-1..k)
                    if (i < dimX && j > 0 && k > 0 && s0 !== solid(density[gi(i + 1, j, k)])) {
                        quad(
                            cv(i, j - 1, k - 1),
                            cv(i, j, k - 1),
                            cv(i, j, k),
                            cv(i, j - 1, k),
                            parity,
                            luft(p0, gi(i + 1, j, k), s0)
                        );
                    }
                    // +y-Kante → 4 Zellen bei (i-1..i, j, k-1..k)
                    if (j < dimY && i > 0 && k > 0 && s0 !== solid(density[gi(i, j + 1, k)])) {
                        quad(
                            cv(i - 1, j, k - 1),
                            cv(i, j, k - 1),
                            cv(i, j, k),
                            cv(i - 1, j, k),
                            parity,
                            luft(p0, gi(i, j + 1, k), s0)
                        );
                    }
                    // +z-Kante → 4 Zellen bei (i-1..i, j-1..j, k)
                    if (k < dimZ && i > 0 && j > 0 && s0 !== solid(density[gi(i, j, k + 1)])) {
                        quad(
                            cv(i - 1, j - 1, k),
                            cv(i, j - 1, k),
                            cv(i, j, k),
                            cv(i - 1, j, k),
                            parity,
                            luft(p0, gi(i, j, k + 1), s0)
                        );
                    }
                }
            }
        }
        return indices;
    }

    // DIE HÖHLEN-SCHICHT (Welle 7) — der Sicht-Graph der Höhlen-Luft aus dem Dichte-Gitter des Chunks (MUSS bit-identisch
    // im Worker, `hoehlenGraph`). Befund (echte GPU, Mess-Wiese −900/−850, Gitter-Probe): 68 % der Boden-Kanten trennen Fels
    // von HÖHLEN-Luft, und der Boden-Satz zeichnete sie in jedem Pass; eine Tiefen-Grenze unter der Oberfläche risse an
    // Mündungen, Überhängen und Klippen Löcher. Die Wahrheit liegt in der Luft: HIMMELS-Luft ist ein Luft-Punkt über der
    // obersten festen Ecke seiner Spalte, HÖHLEN-Luft einer darunter. Senkrecht unter Himmels-Luft liegt nur Himmels-Luft
    // oder Fels — ein Strahl aus dem Himmel betritt Höhlen-Luft nur WAAGERECHT, durch eine MÜNDUNG (Höhlen-Luft neben
    // Himmels-Luft). Eine ZELLE ist eine Höhlen-Luft-Komponente (6-Nachbarschaft, wie Surface-Nets die Luft trennt) je
    // Chunk-Teil (Kachel × Lage); ein PORTAL sind zwei 6-benachbarte Punkte verschiedener Zellen (über eine Teil-Grenze); das RAND-BAND
    // trägt die Punkte bis einen Schritt jenseits jeder Chunk-Kante (dort verknüpft der Haupt-Thread die Nachbar-Chunks,
    // `_hoehlenVerknuepfe`). Zelle 0 sammelt die versiegelten Komponenten (keine Mündung, kein Portal, kein Rand-Band — von
    // außen nie zu sehen). Rückgabe: `lab` (je Gitter-Punkt die Zelle, −1 = keine Höhlen-Luft), `n` Zellen, `knoten` (je
    // Zelle ihre Luft-Box, min xyz · max xyz, leer = +∞/−∞), `muend` (je Zelle und Fach von 4³ Punkten eine Mündungs-Box:
    // Zelle · Box), `seiten` (je Zelle und Seite −x · +x ·
    // −z · +z die Box ihrer Rand-Band-Punkte), `kanten` (je Portal Zelle a · Zelle b · Box), `rand` (die Höhlen-Punkte auf
    // den Chunk-Kanten, `_hoehlenVerknuepfe`).
    _voxelHoehlenGraph(density, ox, oy, oz, dimX, dimY, dimZ, step) {
        const Nx = dimX + 1;
        const Ny = dimY + 1;
        const Nz = dimZ + 1;
        const NxNy = Nx * Ny;
        const N = NxNy * Nz;
        // die oberste feste Ecke je Spalte (−1: keine)
        const top = new Int32Array(Nx * Nz).fill(-1);
        for (let k = 0; k < Nz; k++)
            for (let i = 0; i < Nx; i++)
                for (let j = Ny - 1; j >= 0; j--)
                    if (density[i + j * Nx + k * NxNy] > 0) {
                        top[i + k * Nx] = j;
                        break;
                    }
        const hoehle = (p, i, j, k) => density[p] <= 0 && j < top[i + k * Nx];
        // DIE TEILUNG der Zellen (MUSS gleich in Main und Worker): je Chunk-Seite TEIL Kacheln, je SCHICHT Gitter-Ebenen eine
        // Lage — eine kleine Zelle hält das Rechteck der Portal-Sicht eng (Werkbank 06.10., Mess-Wiese: Viertel ohne Lagen
        // 13,8k, 4 × 4 Kacheln mit Lagen 7,5k Höhlen-Dreiecke im Hauptbild bei derselben Mündungs-Wahl).
        const TEIL = 4,
            SCHICHT = 8;
        const kachel = (i, dim) => {
            const t = Math.floor(((i - 1) * TEIL) / dim);
            return t < 0 ? 0 : t >= TEIL ? TEIL - 1 : t;
        };
        const teil = (i, j, k) =>
            kachel(i, dimX - 3) + TEIL * kachel(k, dimZ - 3) + TEIL * TEIL * Math.floor(j / SCHICHT);
        // (1) die Komponenten je Teil (Breitensuche über einen Stapel, Punkte in Index-Folge — deterministisch)
        const lab = new Int32Array(N).fill(-1);
        const stapel = new Int32Array(N);
        let nRoh = 0;
        for (let p = 0; p < N; p++) {
            if (lab[p] >= 0) continue;
            const i = p % Nx;
            const j = ((p / Nx) | 0) % Ny;
            const k = (p / NxNy) | 0;
            if (!hoehle(p, i, j, k)) continue;
            const v = teil(i, j, k);
            lab[p] = nRoh;
            let sp = 0;
            stapel[sp++] = p;
            const tritt = (q, qi, qj, qk) => {
                if (lab[q] >= 0 || !hoehle(q, qi, qj, qk) || teil(qi, qj, qk) !== v) return;
                lab[q] = nRoh;
                stapel[sp++] = q;
            };
            while (sp > 0) {
                const q = stapel[--sp];
                const qi = q % Nx;
                const qj = ((q / Nx) | 0) % Ny;
                const qk = (q / NxNy) | 0;
                if (qi + 1 < Nx) tritt(q + 1, qi + 1, qj, qk);
                if (qi > 0) tritt(q - 1, qi - 1, qj, qk);
                if (qj + 1 < Ny) tritt(q + Nx, qi, qj + 1, qk);
                if (qj > 0) tritt(q - Nx, qi, qj - 1, qk);
                if (qk + 1 < Nz) tritt(q + NxNy, qi, qj, qk + 1);
                if (qk > 0) tritt(q - NxNy, qi, qj, qk - 1);
            }
            nRoh++;
        }
        // (2) je Komponente: Luft-Box, Mündungs-Boxen je Fach, Rand-Bänder (Gitter-Indizes) und die Portale zu den Nachbar-Teilen
        const LEER = [2147483647, -2147483648];
        const luftB = new Int32Array(nRoh * 6);
        // die Mündungen je Komponente und Fach (4 × 4 × 4 Gitter-Punkte): eine kleine Box hält die Horizont-Probe und das Licht-
        // Rechteck eng (eine Komponente trägt oft Mündungen über die ganze Höhe einer Schlucht-Wand)
        const mundM = new Map();
        const mund = (c, i, j, k, i2, k2) => {
            const key = c * 4096 + (i >> 2) + 8 * ((k >> 2) + 8 * (j >> 2));
            let B = mundM.get(key);
            if (!B) mundM.set(key, (B = [c, LEER[0], LEER[0], LEER[0], LEER[1], LEER[1], LEER[1]]));
            dehne(B, 1, i, j, k);
            dehne(B, 1, i2, j, k2);
        };
        const seitB = new Int32Array(nRoh * 24);
        for (let c = 0; c < nRoh; c++) {
            for (let a = 0; a < 3; a++) {
                luftB[c * 6 + a] = LEER[0];
                luftB[c * 6 + 3 + a] = LEER[1];
            }
            for (let sd = 0; sd < 4; sd++)
                for (let a = 0; a < 3; a++) {
                    seitB[c * 24 + sd * 6 + a] = LEER[0];
                    seitB[c * 24 + sd * 6 + 3 + a] = LEER[1];
                }
        }
        const dehne = (B, o, i, j, k) => {
            if (i < B[o]) B[o] = i;
            if (j < B[o + 1]) B[o + 1] = j;
            if (k < B[o + 2]) B[o + 2] = k;
            if (i > B[o + 3]) B[o + 3] = i;
            if (j > B[o + 4]) B[o + 4] = j;
            if (k > B[o + 5]) B[o + 5] = k;
        };
        const offen = new Uint8Array(nRoh); // Mündung, Portal oder Rand-Band → nicht versiegelt
        const paare = []; // je Portal-Fund [a, b, i, j, k, i2, k2]
        const himmel = (q, qi, qj, qk) => density[q] <= 0 && qj > top[qi + qk * Nx];
        for (let p = 0; p < N; p++) {
            const c = lab[p];
            if (c < 0) continue;
            const i = p % Nx;
            const j = ((p / Nx) | 0) % Ny;
            const k = (p / NxNy) | 0;
            dehne(luftB, c * 6, i, j, k);
            if (i <= 2) dehne(seitB, c * 24, i, j, k);
            if (i >= dimX - 3) dehne(seitB, c * 24 + 6, i, j, k);
            if (k <= 2) dehne(seitB, c * 24 + 12, i, j, k);
            if (k >= dimZ - 3) dehne(seitB, c * 24 + 18, i, j, k);
            if (i <= 2 || i >= dimX - 3 || k <= 2 || k >= dimZ - 3) offen[c] = 1;
            // die Mündung: ein waagerechter Nachbar in Himmels-Luft
            if (i + 1 < Nx && himmel(p + 1, i + 1, j, k)) {
                mund(c, i, j, k, i + 1, k);
                offen[c] = 1;
            }
            if (i > 0 && himmel(p - 1, i - 1, j, k)) {
                mund(c, i, j, k, i - 1, k);
                offen[c] = 1;
            }
            if (k + 1 < Nz && himmel(p + NxNy, i, j, k + 1)) {
                mund(c, i, j, k, i, k + 1);
                offen[c] = 1;
            }
            if (k > 0 && himmel(p - NxNy, i, j, k - 1)) {
                mund(c, i, j, k, i, k - 1);
                offen[c] = 1;
            }
            // das Portal: der +x-, +y- bzw. +z-Nachbar in einer anderen Zelle (nur über eine Teil-Grenze möglich)
            if (i + 1 < Nx && lab[p + 1] >= 0 && lab[p + 1] !== c) {
                paare.push(c, lab[p + 1], i, j, k, i + 1, j, k);
                offen[c] = offen[lab[p + 1]] = 1;
            }
            if (j + 1 < Ny && lab[p + Nx] >= 0 && lab[p + Nx] !== c) {
                paare.push(c, lab[p + Nx], i, j, k, i, j + 1, k);
                offen[c] = offen[lab[p + Nx]] = 1;
            }
            if (k + 1 < Nz && lab[p + NxNy] >= 0 && lab[p + NxNy] !== c) {
                paare.push(c, lab[p + NxNy], i, j, k, i, j, k + 1);
                offen[c] = offen[lab[p + NxNy]] = 1;
            }
        }
        // (3) Zellen: die versiegelten → 0, jede offene Komponente ihre Zelle 1…n−1 (in Fund-Folge)
        const zelleVon = new Int32Array(nRoh);
        let n = 1;
        for (let c = 0; c < nRoh; c++) zelleVon[c] = offen[c] ? n++ : 0;
        for (let p = 0; p < N; p++) if (lab[p] >= 0) lab[p] = zelleVon[lab[p]];
        const wx = (i) => ox + i * step;
        const wy = (j) => oy + j * step;
        const wz = (k) => oz + k * step;
        const knoten = new Float32Array(n * 6);
        const seiten = new Float32Array(n * 24);
        for (let z = 0; z < n; z++) {
            for (let a = 0; a < 3; a++) {
                knoten[z * 6 + a] = Infinity;
                knoten[z * 6 + 3 + a] = -Infinity;
            }
            for (let sd = 0; sd < 4; sd++)
                for (let a = 0; a < 3; a++) {
                    seiten[z * 24 + sd * 6 + a] = Infinity;
                    seiten[z * 24 + sd * 6 + 3 + a] = -Infinity;
                }
        }
        // eine Gitter-Box (Int32, leer: min > max) in eine Welt-Box (Float32) vereinen
        const vereine = (Z, zo, B, bo) => {
            if (B[bo] > B[bo + 3]) return;
            const v = [wx(B[bo]), wy(B[bo + 1]), wz(B[bo + 2]), wx(B[bo + 3]), wy(B[bo + 4]), wz(B[bo + 5])];
            for (let a = 0; a < 3; a++) {
                if (v[a] < Z[zo + a]) Z[zo + a] = v[a];
                if (v[3 + a] > Z[zo + 3 + a]) Z[zo + 3 + a] = v[3 + a];
            }
        };
        for (let c = 0; c < nRoh; c++) {
            const z = zelleVon[c];
            vereine(knoten, z * 6, luftB, c * 6);
            for (let sd = 0; sd < 4; sd++) vereine(seiten, z * 24 + sd * 6, seitB, c * 24 + sd * 6);
        }
        // (4) die Portale je Zellen-Paar (a < b) als EINE Box beider Punkte, in Fund-Folge
        const portal = new Map();
        for (let q = 0; q < paare.length; q += 8) {
            const a = zelleVon[paare[q]];
            const b = zelleVon[paare[q + 1]];
            const lo = a < b ? a : b;
            const hi = a < b ? b : a;
            const key = lo * n + hi;
            let B = portal.get(key);
            if (!B) portal.set(key, (B = [lo, hi, Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]));
            const pts = [
                [paare[q + 2], paare[q + 3], paare[q + 4]],
                [paare[q + 5], paare[q + 6], paare[q + 7]],
            ];
            for (const [i, j, k] of pts) {
                const x = wx(i),
                    y = wy(j),
                    zz = wz(k);
                if (x < B[2]) B[2] = x;
                if (y < B[3]) B[3] = y;
                if (zz < B[4]) B[4] = zz;
                if (x > B[5]) B[5] = x;
                if (y > B[6]) B[6] = y;
                if (zz > B[7]) B[7] = zz;
            }
        }
        // die Mündungs-Boxen [Zelle, Box] in Fund-Folge (eine versiegelte Komponente trägt keine)
        const muend = new Float32Array(mundM.size * 7);
        let om = 0;
        for (const B of mundM.values()) {
            muend[om++] = zelleVon[B[0]];
            muend[om++] = wx(B[1]);
            muend[om++] = wy(B[2]);
            muend[om++] = wz(B[3]);
            muend[om++] = wx(B[4]);
            muend[om++] = wy(B[5]);
            muend[om++] = wz(B[6]);
        }
        const kanten = new Float32Array(portal.size * 8);
        let o = 0;
        for (const B of portal.values()) for (let a = 0; a < 8; a++) kanten[o++] = B[a];
        // (5) die RAND-EBENEN: je Höhlen-Punkt auf einer Chunk-Kante (−x: i = 1 · +x: i = dimX − 2 · −z: k = 1 · +z: k = dimZ − 2)
        // [Seite, j, u (k bzw. i), Zelle] — derselbe Welt-Punkt liegt im Gitter des Nachbarn auf seiner Gegen-Kante (gleiche
        // Stufe: dieselben Indizes), dort verknüpft der Haupt-Thread die Zellen exakt (`_hoehlenVerknuepfe`).
        const randL = [];
        for (let k = 0; k < Nz; k++)
            for (let j = 0; j < Ny; j++) {
                const a = lab[1 + j * Nx + k * NxNy];
                if (a > 0) randL.push(0, j, k, a);
                const b = lab[dimX - 2 + j * Nx + k * NxNy];
                if (b > 0) randL.push(1, j, k, b);
            }
        for (let i = 0; i < Nx; i++)
            for (let j = 0; j < Ny; j++) {
                const a = lab[i + j * Nx + NxNy];
                if (a > 0) randL.push(2, j, i, a);
                const b = lab[i + j * Nx + (dimZ - 2) * NxNy];
                if (b > 0) randL.push(3, j, i, b);
            }
        const rand = Int32Array.from(randL);
        return { lab, n, knoten, muend, seiten, kanten, rand };
    }

    // Laplacian-Smooth MUTIERT positions in place (Surface-Nets-Treppen → sanfte Schrägen).
    // Naht: N Iterationen propagieren N Zellen → pad+crop MUSS N Zellen breit sein, sonst Risse zwischen
    // Nachbar-Chunks (Seam-Test). Alle Pfade nutzen 1 (cropMargin 1); mehr braucht einen breiteren pad
    // im geteilten Density-Grid (auch von den Wasser-Cells indiziert).
    _voxelLaplacianSmoothPositions(positions, indices, iterations = 1, sharp = null) {
        if (indices.length < 3) return;
        const vertCount = positions.length / 3;
        const neighborSets = new Array(vertCount);
        for (let v = 0; v < vertCount; v++) neighborSets[v] = new Set();
        for (let t = 0; t + 2 < indices.length; t += 3) {
            const ia = indices[t];
            const ib = indices[t + 1];
            const ic = indices[t + 2];
            neighborSets[ia].add(ib);
            neighborSets[ia].add(ic);
            neighborSets[ib].add(ia);
            neighborSets[ib].add(ic);
            neighborSets[ic].add(ia);
            neighborSets[ic].add(ib);
        }
        const lambda = 0.5;
        const smoothed = new Array(positions.length);
        for (let iter = 0; iter < iterations; iter++) {
            for (let v = 0; v < vertCount; v++) {
                const nbrs = neighborSets[v];
                const cnt = nbrs.size;
                // T3 — feature-bewusst: ein scharfer QEF-Vertex (Feature-Ecke) bleibt UNgesmootht,
                // sonst rundet der Laplacian die Kante wieder weg (er fügte vor T3 die Blobigkeit zu).
                if (cnt === 0 || (sharp && sharp[v])) {
                    smoothed[v * 3] = positions[v * 3];
                    smoothed[v * 3 + 1] = positions[v * 3 + 1];
                    smoothed[v * 3 + 2] = positions[v * 3 + 2];
                    continue;
                }
                let sx = 0;
                let sy = 0;
                let sz = 0;
                for (const n of nbrs) {
                    sx += positions[n * 3];
                    sy += positions[n * 3 + 1];
                    sz += positions[n * 3 + 2];
                }
                const ax = sx / cnt;
                const ay = sy / cnt;
                const az = sz / cnt;
                smoothed[v * 3] = positions[v * 3] + lambda * (ax - positions[v * 3]);
                smoothed[v * 3 + 1] = positions[v * 3 + 1] + lambda * (ay - positions[v * 3 + 1]);
                smoothed[v * 3 + 2] = positions[v * 3 + 2] + lambda * (az - positions[v * 3 + 2]);
            }
            for (let i = 0; i < positions.length; i++) positions[i] = smoothed[i];
        }
    }

    // Crop-Pass: die äußersten `cropMargin` Zell-Ebenen in X/Z (nur Smooth-Stützen) verwerfen. MUTIERT
    // positions + indices in place (.length=0 + push — der Aufrufer hält Referenzen).
    // `triZelle` (die Höhlen-Zelle je Dreieck, `_voxelEmitQuadIndices`) fällt mit seinen Dreiecken.
    _voxelCropPad(positions, indices, vertCells, dimX, dimZ, cropMargin, triZelle = null) {
        if (cropMargin <= 0 || positions.length === 0) return;
        const vc = positions.length / 3;
        const remap = new Int32Array(vc).fill(-1);
        const keptPos = [];
        let kept = 0;
        for (let v = 0; v < vc; v++) {
            const ciV = vertCells[v * 3];
            const ckV = vertCells[v * 3 + 2];
            if (ciV < cropMargin || ciV >= dimX - cropMargin || ckV < cropMargin || ckV >= dimZ - cropMargin) {
                continue;
            }
            remap[v] = kept++;
            keptPos.push(positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]);
        }
        const keptIdx = [];
        const keptZelle = [];
        for (let t = 0; t + 2 < indices.length; t += 3) {
            const a = remap[indices[t]];
            const b = remap[indices[t + 1]];
            const c = remap[indices[t + 2]];
            if (a >= 0 && b >= 0 && c >= 0) {
                keptIdx.push(a, b, c);
                if (triZelle) keptZelle.push(triZelle[t / 3]);
            }
        }
        positions.length = 0;
        for (let i = 0; i < keptPos.length; i++) positions.push(keptPos[i]);
        indices.length = 0;
        for (let i = 0; i < keptIdx.length; i++) indices.push(keptIdx[i]);
        if (triZelle) {
            triZelle.length = 0;
            for (let i = 0; i < keptZelle.length; i++) triZelle.push(keptZelle[i]);
        }
    }

    // Normalen = −∇d des Dichtefelds (die wahre Iso-Normale, facettierungs-unabhängig) statt
    // `computeVertexNormals` (nimmt jede Quad-Diagonal-Faltung auf → Rauten-Facetten). Mit preGrid
    // trilinear aus den 8 Corner-Densities (spart 6 Dichte-Calls/Vertex); nicht abgedeckt → sample().
    _voxelGradientNormals(positions, sample, step, preGrid = null) {
        const normals = new Float32Array(positions.length);
        // NIE up-Normalen in die Geometrie backen: die Geometrie trägt die echte Oberflächen-Normale (der Boden-Stoff
        // liest sie als `normalWorldGeometry` — das Bump-Tor nach Hangneigung und die Licht-Normale selbst, ferne.K4). Der
        // Schatten-Versatz liest NICHT die
        // Geometrie, sondern die End-Normale dieses normalNode (r184 `normalWorld`).
        const eps = step * 1.5;
        // Schneller Trilinear-Sampler aus dem Grid. Wenn preGrid==null oder
        // Sample-Punkt out-of-bounds → fallback auf sample(x,y,z).
        let lookup;
        if (preGrid) {
            const d = preGrid.density;
            const gOx = preGrid.ox;
            const gOy = preGrid.oy;
            const gOz = preGrid.oz;
            const gStep = preGrid.step;
            const Nx = preGrid.Nx;
            const Ny = preGrid.Ny;
            const Nz = preGrid.Nz;
            const NxNy = Nx * Ny;
            const NxMax = Nx - 1;
            const NyMax = Ny - 1;
            const NzMax = Nz - 1;
            lookup = (x, y, z) => {
                const fx = (x - gOx) / gStep;
                const fy = (y - gOy) / gStep;
                const fz = (z - gOz) / gStep;
                const i = Math.floor(fx);
                const j = Math.floor(fy);
                const k = Math.floor(fz);
                // Beide Bounds-Seiten prüfen (i+1 muss noch im Grid liegen).
                if (i < 0 || j < 0 || k < 0 || i >= NxMax || j >= NyMax || k >= NzMax) {
                    return sample(x, y, z);
                }
                const tx = fx - i;
                const ty = fy - j;
                const tz = fz - k;
                const base = i + j * Nx + k * NxNy;
                const d000 = d[base];
                const d100 = d[base + 1];
                const d010 = d[base + Nx];
                const d110 = d[base + 1 + Nx];
                const d001 = d[base + NxNy];
                const d101 = d[base + 1 + NxNy];
                const d011 = d[base + Nx + NxNy];
                const d111 = d[base + 1 + Nx + NxNy];
                const d00 = d000 * (1 - tx) + d100 * tx;
                const d10 = d010 * (1 - tx) + d110 * tx;
                const d01 = d001 * (1 - tx) + d101 * tx;
                const d11 = d011 * (1 - tx) + d111 * tx;
                const d0 = d00 * (1 - ty) + d10 * ty;
                const d1 = d01 * (1 - ty) + d11 * ty;
                return d0 * (1 - tz) + d1 * tz;
            };
        } else {
            lookup = sample;
        }
        // Konforme Rand-Normale: Same-LOD-Nachbarn teilen Rand-Verts float-exakt, aber trilinear (lokales
        // Grid) vs. sample()-Fallback (Nachbar out-of-bounds) ergibt verschiedene Normalen → Lichtungs-Naht.
        // Darum in der RAND-SCHALE (≤3 Zellen vom Grid-Rand) den ganzen Gradienten via sample() = reine
        // Funktion der Welt-Position → identische Normale; das Innere bleibt trilinear. Worker-Mirror
        // (`gradientNormals`), maxDiff 0. gridBound* nur mit preGrid (sonst ist lookup schon sample).
        const hasGrid = !!preGrid;
        let gx0 = 0,
            gx1 = 0,
            gz0 = 0,
            gz1 = 0,
            boundMargin = 0;
        if (hasGrid) {
            const gStep = preGrid.step;
            gx0 = preGrid.ox;
            gx1 = preGrid.ox + (preGrid.Nx - 1) * gStep;
            gz0 = preGrid.oz;
            gz1 = preGrid.oz + (preGrid.Nz - 1) * gStep;
            boundMargin = 3 * gStep;
        }
        for (let v = 0; v < positions.length; v += 3) {
            const px = positions[v];
            const py = positions[v + 1];
            const pz = positions[v + 2];
            // Rand-Schale → sample() (konforme Normale); sonst der schnelle Grid-Trilinear.
            const useSample =
                hasGrid &&
                (px - gx0 < boundMargin || gx1 - px < boundMargin || pz - gz0 < boundMargin || gz1 - pz < boundMargin);
            const L = useSample ? sample : lookup;
            const gx = L(px + eps, py, pz) - L(px - eps, py, pz);
            const gy = L(px, py + eps, pz) - L(px, py - eps, pz);
            const gz = L(px, py, pz + eps) - L(px, py, pz - eps);
            const len = Math.hypot(gx, gy, gz);
            if (len < 1e-6) {
                // Gradient ~0 (sehr seltener Sattelpunkt) → Default „oben".
                normals[v] = 0;
                normals[v + 1] = 1;
                normals[v + 2] = 0;
            } else {
                normals[v] = -gx / len;
                normals[v + 1] = -gy / len;
                normals[v + 2] = -gz / len;
            }
        }
        return normals;
    }
    // Welt-Feld-Farbe pro Voxel-Vertex als `color`-Attribut: jeder Vertex durch DIE EINE BODEN-FARBE — ohne den Schnee, den der
    // Boden-Stoff mit dem Band der Welt über die Zunge der Ecke legt (`aZunge`, gelaende-core `schneeZunge`, schnee2; der Faden
    // ebenso, voxel-worker `schneeZungen`).
    _attachVoxelFieldColors(geom) {
        const pos = geom && geom.getAttribute ? geom.getAttribute("position") : null;
        if (!pos || typeof this.worldFieldAt !== "function") return;
        const n = pos.count;
        const colors = new Float32Array(n * 3);
        const zunge = new Float32Array(n);
        const out = [0, 0, 0];
        const L = this._gelaende();
        for (let i = 0; i < n; i++) {
            this._bodenFarbeAt(pos.getX(i), pos.getY(i), pos.getZ(i), out, true);
            colors[i * 3] = out[0];
            colors[i * 3 + 1] = out[1];
            colors[i * 3 + 2] = out[2];
            zunge[i] = globalThis.__gelaendeCore.schneeZunge(L, pos.getX(i), pos.getZ(i));
        }
        geom.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
        geom.setAttribute("aZunge", new THREE.Float32BufferAttribute(zunge, 1));
        this._felsStoff(geom);
    }

    // DER FELS HAT STOFF (K17; davor K02a „unter Fels wächst nichts"): das EINE Gesetz rechnet ihn — gelaende-core `felsStoff`
    // (die Pakete, die Rinde aus der Krümmung, Mulden, Flechte, Moos und der Schutt des Schicht-Gesetzes, Gewicht aus Himmels-
    // Sicht und Steile). Er entsteht, wo das Netz entsteht (K17-2): der Streaming-Pfad bekommt ihn fertig vom voxel-worker
    // (`buildChunkMesh`, per Transfer — `_buildVoxelChunkDataFromWorkerMesh` setzt nur die Attribute), der Haupt-Thread rechnet
    // ihn nur im Sync-Bau (`_attachVoxelFieldColors`: Spieler-Chunk, Graben, Voxel-Test). Bis K17-2 rechnete `_felsStoff` je
    // Worker-Bau im Haupt-Thread (Mess-Wiese Σ 59,4 ms je Ring, max 7,3 ms je Chunk, `gate:hoehlen-sicht` (n)).
    _felsStoff(geom) {
        const col = geom.attributes.color;
        const him = geom.attributes.aHimmel;
        const nor = geom.attributes.normal;
        const pos = geom.attributes.position;
        if (!col || !nor || !pos)
            throw new Error("_felsStoff: der Boden trägt nicht color · normal · position (fail-closed)");
        // Ohne Höhlen-Graph (nur der Voxel-Test `_voxelTest`: ein Gitter ohne Sicht-Graph) steht jeder Vertex unter dem
        // Himmel — jeder Chunk trägt `aHimmel` (`_buildVoxelChunkData*` bauen den Graph fail-closed).
        const S = globalThis.__gelaendeCore.felsStoff(
            this._gelaende(),
            AnazhRealm.FELS_STOFF.basis,
            AnazhRealm.FELS_STOFF.netz,
            pos.array,
            nor.array,
            geom.index ? geom.index.array : null,
            him ? him.array : null,
            col.array,
            pos.count,
            (x, z, y) => this._feuchteAt(x, z, y)
        );
        // DER NERV DER FREILEGUNG (B19): jede Ecke unter dem Himmel steiler als 45° trägt den Fels — still bis zum Bruch
        const riss = globalThis.__gelaendeCore.felsFreiHaelt(S.frei[0], S.frei[1]);
        if (riss) this._bruchMelden(`FELS OHNE FREILEGUNG (gelaende-core felsFreiHaelt, B19): ${S.frei[1]} von ${S.frei[0]} Ecken über 45° tragen den Fels (${riss.wert.toFixed(3)} < ${riss.schwelle}) · Täter gelaende-core felsFrei`); // prettier-ignore
        // die Linse (`gate:hoehlen-sicht` (k)) liest, womit das Moos gerechnet wurde
        if (S.feuchte !== undefined) geom.userData.felsFeuchte = S.feuchte;
        // DER BODEN UNTER DER DECKE (relief4, gelaende-core `editAnschnitt`, wie der Faden in `buildChunkMesh`): die Edits des
        // Kastens des Netzes; die Mulde (`_muldeStoff`) trägt die Decke weiter, der Schutt das Skelett des Profils (relief6)
        const P = pos.array;
        let [x0, x1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity];
        for (let i = 0; i < P.length; i += 3) {
            if (P[i] < x0) x0 = P[i];
            if (P[i] > x1) x1 = P[i];
            if (P[i + 2] < z0) z0 = P[i + 2];
            if (P[i + 2] > z1) z1 = P[i + 2];
        }
        geom.userData.unterDecke =
            x1 >= x0
                ? globalThis.__gelaendeCore.editAnschnitt(
                      this._gelaende(),
                      AnazhRealm.FELS_STOFF.basis,
                      AnazhRealm.FELS_STOFF.netz,
                      P,
                      nor.array,
                      col.array,
                      pos.count,
                      this._voxelEditsImKasten(x0, x1, z0, z1),
                      S.schutt
                  )
                : null;
        geom.setAttribute("aSchutt", new THREE.Float32BufferAttribute(S.schutt, 1));
        // das Moos des Gesetzes je Ecke (B15): der Stoff legt dort kein Gras (`_wiese`, stoff-material)
        geom.setAttribute("aMoos", new THREE.Float32BufferAttribute(S.moosW, 1));
        col.needsUpdate = true;
    }

    // DIE MULDE DES BODENS (wetter.K2, das Pfützen-Gesetz): gelaende-core `muldeEcken` — je Vertex die Senke des Gesetzes, in der
    // der Regen als Pfütze steht (0 … 1 in Einheiten von `MULDE.tiefeM`), nur in den nahen Stufen. Sie entsteht, wo das Netz
    // entsteht: der Faden rechnet sie beim Chunk-Bau (`buildChunkMesh`), der Haupt-Thread nur im Sync-Bau; das Gedächtnis des
    // Gitters (`_muldeMemo`) leert der Kern je Lage. Leser: der Boden-Stoff (`_pfuetzeKnoten`, die vierte Komponente der Normale).
    _muldeStoff(geom, lod) {
        const pos = geom.attributes.position;
        const M = globalThis.__gelaendeCore.muldeEcken(
            this._gelaende(),
            pos.array,
            pos.count,
            lod,
            this._muldeMemo || (this._muldeMemo = new Map()),
            geom.userData.unterDecke || null
        );
        geom.setAttribute("aMulde", new THREE.Float32BufferAttribute(M, 1));
        return M;
    }

    // DIE EINE BODEN-FARBE (V18.530): die Welt-Feld-Farbe eines Boden-Punkts aus derselben fraktalen Sprache
    // (worldFieldAt) → dieselben Biom-Regionen wie der Boden. Der Voxel-Chunk färbt jeden Vertex durch sie, der
    // Fern-Ring und das Feld-Panorama lesen sie für die Ferne (kein vereinfachter Fern-Zwilling); der Worker
    // rechnet sie bit-identisch (`attachFieldColors`) mit DERSELBEN Palette (`bodenPalette` im Schnappschuss).
    // Die Farben sind die Studio-Palette nach dem FARB-GESETZ (`BODEN_FARBE`): bis V18.530 trug der Boden Absichts-
    // Werte roh als linear (der Stein 0,42/0,44/0,49 mit dem Magie-Violett darüber: weiß-lavendel, Blick-Tour 05).
    // Magie ist ein AKZENT in Flecken, der Seegrund unter jedem Wasser Schlick. Die Laubstreu liegt NICHT hier: sie
    // folgt den echten Kronen (`_kronenStreuNeu` → `_wegeBodenFarbe`). `out` = [r, g, b] (linear, wie das Vertex-
    // Attribut). Die Ferne (das Mittel der Flecken und Bänder über eine Fläche) rechnet der Fern-Faden (`bodenFarbe` im
    // voxel-worker mit `fussM`, B2) — ohne fussM dieselben Zahlen wie hier.
    _bodenFarbeAt(x, y, z, out, ohneSchnee) {
        this._hydroKachelSteht(x, z, "BANK: _bodenFarbeAt");
        // V9.60-b.2 — Sand-Variation: lazy-laden des deterministischen
        // Welt-Noises (gleiche Instanz wie `_terrainMacroSurfaceY`). Macht
        // Strand-Breite + Intensität regional variabel statt überall gleich.
        const L = this._gelaende();
        const sandNoise = L.noise;
        // die Erde in der Farbe des Klimas (gelaende-core `ortErde`, die Heimat die Studio-Palette selbst; der Worker liest dasselbe)
        const P = globalThis.__gelaendeCore.ortErde(AnazhRealm.BODEN_FARBE, L);
        const stone = P.rock;
        const earth = P.mead;
        const dampEarth = P.wet;
        const lava = P.basalt;
        const violet = P.magie;
        const snow = P.schnee;
        const sed = P.sediment;
        const sand = P.sand;
        const packedDirt = P.dirt;
        const ss = (e0, e1, x) => {
            let t = (x - e0) / (e1 - e0);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            return t * t * (3 - 2 * t);
        };
        // Feuchte-Sichtbarkeitskurve aus AnazhRealm.FEUCHTE (im Main justierbar); der Worker-Spiegel
        // hardkodiert sie — eine Runtime-Tunable bräche den bit-Vertrag.
        const F_VIS_LO = AnazhRealm.FEUCHTE.sichtbarLo;
        const F_VIS_HI = AnazhRealm.FEUCHTE.sichtbarHi;
        const f = this.worldFieldAt(x, z);
        const c = [stone[0], stone[1], stone[2]];
        const mix = (target, t) => {
            c[0] += (target[0] - c[0]) * t;
            c[1] += (target[1] - c[1]) * t;
            c[2] += (target[2] - c[2]) * t;
        };
        mix(earth, ss(0.25, 0.85, f.lebendig));
        // Feuchte schiebt den Boden Richtung dampEarth. Reihenfolge im mix-Stack ist Pflicht: nach earth, VOR
        // lava/snow/sed/strand. genVersion-Schleuse via _feuchteAt (< 2 → 0); Vertex-y ist die Surface.
        const feuchte = typeof this._feuchteAt === "function" ? this._feuchteAt(x, z, y) : 0;
        // die Feuchte dieses Punkts für den nächsten Leser desselben Punkts (`_bodenGruenAt` → das Moos in `felsStoffPunkt`)
        [this._bfFx, this._bfFz, this._bfFy, this._bfF] = [x, z, y, feuchte];
        const nass = ss(F_VIS_LO, F_VIS_HI, feuchte);
        mix(dampEarth, nass);
        // Kein Kronendach im Vertex: bis 06.10. dunkelte das Kronenlicht-Feld der Platzierung (`_canopyLightAt`, wo
        // Bäume wachsen DÜRFEN) den Boden × (0,58 + 0,46 · Licht) — zu 98 % ohne Baum darüber, unter einem Baum
        // zusätzlich zu seinem echten Schatten. Die Laubstreu unter den echten Kronen legt `_wegeBodenFarbe` auf.
        // Lichen: grüne Patina = feuchte × dichte (Stein, nicht Erde/Lava) × cluster (Flecken). Im Mix-Stack
        // NACH dampEarth, VOR lava/snow/sed/strand (die überschreiben den Stein). Schwellen in
        // AnazhRealm.LICHEN (der Worker spiegelt sie hardkodiert), die Farbe ist die Flechte der Palette.
        const LCH = AnazhRealm.LICHEN;
        const lichenCluster = (sandNoise.noise2D(x * 0.04 + 7.7, z * 0.04 - 3.3) + 1) * 0.5; // [0..1]
        // DER WUCHS DES ORTS (Reise, Welle 3: die Tafel `ortGesetz(teil).wuchs`, die Heimat 1): vor der Zeit der Gräser liegt Streu
        // statt Wiesen-Grund (`gras`); wo der Regen die Krautschicht nicht trägt (`decke`), liegt der Grund kahl (gelaende-core
        // `kahlGrund`: Fels ↔ Sand nach der Wärme des Orts, der Fleck der Flechte als Pflaster ↔ Sandfeld) — die Feuchte des Bodens
        // hält ihn am Wasser (die Oase). Die Wiesen-Wache liest das Ergebnis: kein Grün, kein Halm. In der Heimat beide Gewichte 0;
        // der Faden rechnet dieselben Zeilen (voxel-worker `bodenFarbe`).
        const W = this._gelaende().ort.wuchs;
        mix(P.lit, 1 - W.gras);
        const kahl = 1 - (W.decke + (W.oase - W.decke) * nass);
        if (kahl > 0) mix(globalThis.__gelaendeCore.kahlGrund(P, W, lichenCluster, [0, 0, 0]), kahl);
        const lichenMix =
            ss(LCH.feuchteLo, LCH.feuchteHi, feuchte) *
            ss(LCH.dichteLo, LCH.dichteHi, f.dichte || 0) *
            lichenCluster *
            LCH.strength;
        mix(P.flechte, lichenMix);
        mix(lava, ss(0.48, 1.02, f.glut) * 0.65); // dunkles Basalt, gekappt — kein flaches Rot
        globalThis.__gelaendeCore.formStoffMisch(this._gelaende(), x, z, c); // A154: der Stoff der Gelände-Form — wie der Worker
        // Der Magie-Akzent: Flecken (λ ≈ 11 m, ein Sechstel der Fläche, höchstens 30 %) in den Magie-Regionen — nie die Grundfarbe.
        const magieFleck = ss(0.6, 0.85, (sandNoise.noise2D(x * 0.09 + 3.1, z * 0.09 - 8.7) + 1) * 0.5);
        mix(violet, ss(0.55, 1.0, f.magieleitung) * magieFleck * 0.3);
        // Der Seegrund: unter JEDEM Wasser (Meer, See, Fluss — der Spiegel des Orts) liegt Schlick, im stehenden voll ab 4 m
        // Tiefe (bis V18.530 nur unter dem Meeresspiegel y < −2: die Bergseen lagen auf Wiese und Streu), im fließenden voll ab
        // 0,3 m (gelaende-core `flussSohle`: unter der Mittelwasser-Linie wurzelt keine Landpflanze).
        // Schlick und Strand sind Ufer-Bänder über beiden Bezügen (`_waterLevelAt`): See/Meer voll, der Fluss mit seiner
        // Kronen-Blende — stetig über die Krone, wo der Fluss-Spiegel endet.
        const uf = { see: 0, fluss: null, ufer: 0 };
        this._waterLevelAt(x, z, uf);
        const aboveWater = y - uf.see;
        const aboveFluss = uf.fluss !== null ? y - uf.fluss : null;
        let schlick = ss(-0.5, -4, aboveWater);
        // DAS KORN DER SOHLE (karte2.planet.relief.boden#2): wo der Fluss den Grund trägt, ist das Sediment sein Korn (gelaende-core
        // `korn` → `sedimentFarbe`: Kies grau, Sand hell, Schluff der Schlick) — EINE Frage des Felds je Vertex, nur am Fluss; See,
        // Meer und Watt bleiben Schlick und Strand (byte-gleich). Der Faden rechnet dieselben Zeilen (voxel-worker `bodenFarbe`).
        const flussSchlick = aboveFluss !== null ? uf.ufer * globalThis.__gelaendeCore.flussSohle(aboveFluss) : 0;
        const seeSchlick = schlick;
        if (flussSchlick > schlick) schlick = flussSchlick;
        let kornFarbe = null;
        const kornAm = () =>
            kornFarbe ||
            (kornFarbe = globalThis.__gelaendeCore.sedimentFarbe(
                P,
                globalThis.__gelaendeCore.korn(this._gelaende(), x, z),
                [0, 0, 0]
            ));
        const amFluss = (f, s0, z0) => (f > s0 ? z0.map((v, k) => v + (kornAm()[k] - v) * (1 - s0 / f)) : z0);
        // Das Watt (die Gezeit, gelaende-core `wattSchlick`): wo das Meer den Grund mehr als ein Achtel der Zeit deckt, liegt Schlick
        if (uf.watt) schlick = Math.max(schlick, globalThis.__gelaendeCore.wattSchlick(aboveWater));
        // Strand: Glocken-Profil über dem Wasser (`_waterLevelAt` O(1) für Ozean; See-Vertices bekommen den
        // See-Spiegel). Drei Noise-Modulationen statt einer Schwelle: (a) Breite (λ~570 m), (b) Intensität
        // (λ~290 m), (c) karge Fels-Patches ohne Sand. Die Glocke trägt bis 0,6 + 1,9 m — das Fenster schneidet sie nie
        // (bis Welle L endete es bei 2,0 m: ein Sprung im Strand jeder breiten Glocke).
        const imStrand = (a) => a !== null && a > -1.3 && a < 2.5;
        mix(amFluss(flussSchlick, seeSchlick, sed), schlick);
        // DIE BANK DES KANALS (gelaende-core `flussBank`): jenseits der Krone endet der Fluss-Spiegel, die Bank, die der Kanal
        // schneidet, trägt ihr Ufer-Band über dem Spiegel ihres Segments (das Gewicht 1 bis zur Krone, 0 am Saum ins Gelände) —
        // der Strand des Flusses hängt an der Höhe, nie an der Krone; sein Sediment ist das Korn des Orts.
        const bank = globalThis.__gelaendeCore.flussBank(this._gelaende(), x, z);
        const aboveBank = bank !== null ? y - bank.spiegel : null;
        if (imStrand(aboveWater) || (uf.ufer > 0 && imStrand(aboveFluss)) || imStrand(aboveBank)) {
            const widthNoise = (sandNoise.noise2D(x * 0.0018, z * 0.0018) + 1) * 0.5; // [0, 1]
            const intenseNoise = (sandNoise.noise2D(x * 0.0034 + 17, z * 0.0034 - 9) + 1) * 0.5;
            if (widthNoise > 0.18) {
                const width = 0.5 + 1.4 * widthNoise; // [0.5, 1.9] m
                const intensity = 0.25 + 0.55 * intenseNoise; // [0.25, 0.8]
                const glocke = (a) => Math.max(0, 1 - Math.abs(a - 0.6) / width);
                let shoreBlend = glocke(aboveWater);
                const seeBlend = shoreBlend;
                let flussBlend = aboveFluss !== null ? uf.ufer * glocke(aboveFluss) : 0;
                if (bank !== null) flussBlend = Math.max(flussBlend, bank.w * glocke(aboveBank));
                if (flussBlend > shoreBlend) shoreBlend = flussBlend;
                mix(amFluss(flussBlend, seeBlend, sand), shoreBlend * intensity);
            }
            // widthNoise <= 0.18 → karge Stelle, Sand bleibt aus (Stone/
            // Earth gewinnt). Spielt mit den V9.60-b.1-Hochseen zusammen:
            // jeder See hat sein eigenes Mix aus Sand-Strand und Fels-Ufer.
        }
        // V18.230 (Ω-OPSIS Säule II Ω-O6) — die PFADE: die Fluss-Bänke sind
        // getrampelte, gepackte Erde (Gras wird zusätzlich unterdrückt, s.
        // _buildVoxelChunkGrass). Lawful aus dem Drainage-Netz (_pathFieldAt).
        const pathF = this._pathFieldAt(x, z, y);
        if (pathF > 0.01) mix(packedDirt, pathF * 0.6);
        // DER WIESEN-GRUND (K53, `WIESEN_GRUND`): wo die Wache Grün sagt, deckt das Mittel des Halms den Grund, der Fleck
        // (λ 7,7 m) lässt karge Stellen.
        const WG = AnazhRealm.WIESEN_GRUND;
        const gruen = ss(0, WG.schwelle, c[1] - 0.5 * (c[0] + c[2]));
        if (gruen > 0) {
            const fleck = (sandNoise.noise2D(x * 0.13 + 5.3, z * 0.13 - 2.9) + 1) * 0.5;
            // der Tint des Orts im Mittel (w28-wiese-schale, WIESEN_GRUND.tint an der Feuchte des Vertex) — derselbe wie die
            // Büschel über ihm; der Faden rechnet dieselbe Zeile (voxel-worker bodenFarbe)
            const tw = Math.min(8, Math.max(0, feuchte * 8)),
                tj = Math.min(7, Math.floor(tw)),
                tf = tw - tj;
            const tc = (k) =>
                WG.farbe[k] * (WG.tint[tj * 3 + k] + (WG.tint[tj * 3 + 3 + k] - WG.tint[tj * 3 + k]) * tf);
            mix([tc(0), tc(1), tc(2)], gruen * (0.5 + 0.5 * fleck));
        }
        // DER SCHNEE DECKT ZULETZT (schnee2): die Schneegrenze ist Gesetz (gelaende-core `schnee`: die Höhe über dem Meer, dieselbe
        // Funktion ruft der Worker in `bodenFarbe`) und liest den Pegel des Schnees (stoffe.K3-2): den Versatz der Welt
        // (`_schneeGilt`). Er liegt über allem, was der Grund trägt. Das Netz des Bodens trägt ihn nicht (`ohneSchnee`): sein Stoff
        // legt ihn mit dem Band der Welt über die Zunge der Ecke (`aZunge`, `_bodenStufenKnoten`), dieselbe Mischung am Ende.
        if (!ohneSchnee) mix(snow, this._schneeAm(x, y, z));
        out[0] = c[0];
        out[1] = c[1];
        out[2] = c[2];
        return out;
    }

    // DAS GRÜN DES GESETZES AM PUNKT (w28-pop-treue): die Wiesen-Wache (`gruenSchwelle`: smoothstep(0, gs, g − (r+b)/2), dieselbe
    // wie das Boden-Fragment) über der Farbe, die das Gesetz dem Boden an (x, y, z) gibt — DIE EINE BODEN-FARBE (`_bodenFarbeAt`)
    // mit dem Fels-Stoff am Punkt (gelaende-core `felsStoffPunkt`; die Steile aus `hang` = |∇h| des gezeichneten Bodens —
    // `_bodenSichtAt` reicht den der Zelle, die er las, der Wurf der Wiese den seines Fußes; ohne ihn misst `_slopeAt` über
    // ±1 m), dazu der Belag der Wege-Karte (der Rasen grünt, das Pflaster deckt); 0 auf der Krone einer
    // Säule ohne Netz (`saeulenVorlaeufig`). Eine Funktion der Welt, nie der Stufe ihrer Chunks: bis hier las `_bodenSichtAt` das
    // Grün aus der Boden-Karte der Stufe (die Vertex-Farbe, über die Dreiecke der Stufe gerastert, ohne ihren Geomorph) — an jedem
    // Wechsel der Stufe warfen die neu gebauten Kacheln der Wiese an denselben Zellen andere Büschel (gate:pop „DER WURF DER
    // STUFE“: 23 Kacheln, die Mess-Wiese 0,0604 % Pop-Pixel/s an der GTX 1050). In Stufe 0 tragen Karte und Gesetz dasselbe Grün
    // (1 667 Zellen der Nähe, Mittel |Δ| 0), fern kippten 442 von 17 836 Zellen. Leser: `_bodenSichtAt(…, aus).gruen` (das Auge,
    // Messort), das Grün unter dem Kontakt (`_bodenGruenUnter`: Rad, Schritt, Stoß, Brand-Bett) und der Wurf der Nah-Wiese mit
    // seinem eigenen Hang (`_nahWieseKachelBueschel`).
    _bodenGruenAt(x, y, z, hang) {
        const S = this.state.saeulenVorlaeufig;
        if (S && S.size)
            for (const s of S.values()) if ((x - s.x) ** 2 + (z - s.z) ** 2 < s.rr && !(y > s.krone)) return 0;
        // DER BELAG ZUERST (Kopf Grün der Kachel, Nami 5.12.): das Grün ist max(Wache, Rasen) × (1 − Pflaster), die Wache ≤ 1 —
        // deckt das Pflaster ganz, ist es 0, grünt der Rasen ganz, ist es der Rasen; die Farbe und der Fels-Stoff am Punkt (74 µs
        // je Zelle, `felsStoffPunkt` davon 46) fragt nur, wer zwischen beiden liegt. In Nami 58 % der Zellen Rasen, 17 % Pflaster:
        // 16 Kacheln der Ferne im Ort 704 → 150 ms, die längste 162 → 21 ms, dieselben Büschel Bit für Bit
        const B = this._bodenBelagAus || (this._bodenBelagAus = {});
        this._wegeBelagAt(x, z, B);
        // der offene Boden einer Grube trägt keine Narbe (relief5, `_wegeBelagAt` … `decke`): das Grün ist das der Decke
        if (B.pflaster >= 1 || !(B.decke > 0)) return 0;
        // DER BLOSSE FELS TRÄGT KEINEN BODEN (B20, gelaende-core `felsBoden`: 0 wo Steile oder Ausbiss den Fels freilegen): das
        // Grün × der Anteil mit Boden — keine Halme, kein Gras unter Rad und Fuß, auch nicht aus dem gemalten Rasen. Bis hier trugen
        // an lager:2 758 von 758 Punkten des Ausbisses Grün > 0,05 (Grasrest des Mixes, frei 0,9) und 330 von 418 Punkten des
        // freien Steilfelses (Rasen der Wege-Karte 0,95 über dem Fels).
        // Die Steile liest hier noch st 0: `_slopeAt` vor dem Rasen-Ausgang hielt den Fege-Takt der Nah-Wiese > 180 s (Akt 6169).
        const GK = globalThis.__gelaendeCore;
        const deckt = GK.felsBoden(GK.felsGeologie(this._gelaende()), 0, x, y, z);
        if (!(deckt > 0)) return 0;
        if (B.rasen >= 1) return B.rasen * (1 - B.pflaster) * B.decke * deckt;
        const c = this._bodenGruenFarbe || (this._bodenGruenFarbe = [0, 0, 0]);
        this._bodenFarbeAt(x, y, z, c);
        const boden = (px, pz) => {
            const v = this._bodenSichtAt(px, pz);
            return v === null ? NaN : v;
        };
        const h = hang == null ? this._slopeAt(x, z, boden, 1) : hang;
        const ny = 1 / Math.sqrt(1 + h * h);
        const FS = AnazhRealm.FELS_STOFF;
        // die Feuchte am Punkt: `_bodenFarbeAt` hat sie eben gerechnet (dieselben x, z, y), sonst der Wirt
        const fe =
            this._feuchteLeser ||
            (this._feuchteLeser = (px, pz, py) =>
                px === this._bfFx && pz === this._bfFz && py === this._bfFy ? this._bfF : this._feuchteAt(px, pz, py));
        globalThis.__gelaendeCore.felsStoffPunkt(this._gelaende(), FS.basis, FS.netz, x, y, z, ny, c, fe);
        const t = Math.max(0, Math.min(1, (c[1] - 0.5 * (c[0] + c[2])) / AnazhRealm.TERRAIN_GEOLOGY.gruenSchwelle));
        const g = t * t * (3 - 2 * t);
        // hier liegt der Hang ohnehin vor (der Rasen der Wege-Karte 0,95 < 1 kommt hierher): die Steile legt den Fels frei
        const frei = ny < 1 ? GK.felsBoden(GK.felsGeologie(this._gelaende()), 1 - ny, x, y, z) : deckt;
        return (g > B.rasen ? g : B.rasen) * (1 - B.pflaster) * B.decke * frei;
    }

    // DAS GRÜN UNTER DEM KONTAKT (fahrt-weltzeit 22.11.): das Grün des GESETZES (`_bodenGruenAt`), auf dem ein Rad, ein Fuß oder ein
    // gleitender Leib bei (x, z) in der Höhe y steht — die EINE Quelle der Wiese für Reibung und Stoff (`_fahrHaft`, `_kontaktStoffAt`),
    // an jedem Gerät dieselbe Zahl, nie die Karte des Bodens (sie bleibt Bild: Wiese, Streu, Stand-Leser). Der Hang ist der des
    // Felds am Kontakt — die Normale der Dichte (`_fieldGradient`, sie trägt Edit, Höhle und Gewässer) —, oder der, den der Rufer
    // kennt (`hang`, tan: die Ebene des Brand-Betts aus der 2D-Höhe, die Ebene unter dem freien Körper). Gemessen Karte ↔ Gesetz
    // (GTX, Kreuzungen der Schwelle ½): Mess-Wiese Stufe 0 0 von 1 677, Stufe 1 0 von 414, Stufe 2 2 von 992, Steilhang (−62/−37)
    // 1 von 1 500; eine frisch gegrabene Grube vor dem Neubau ihres Chunks 45 von 400 (die Karte zeigt den alten Boden, das Gesetz
    // die Grube). Bis hier galt ohne Karte Grün 0, darüber das Grün der Karte: die Reibung hing am Bau-Stand der Chunks, also am
    // Gerät — der GT fuhr T1 auf der Mess-Wiese (Grün 1) an der GTX ohne Karte auf Erde (μ 0,7) 59,32 m / 23,6 m/s, mit Karte auf
    // Gras (μ 0,4) 39,62 m / 17,85 m/s. Je Ruf 81 Einheiten der Stand-Linse (die Karte 40, der Hang über `_slopeAt` 201: vier
    // Spalten-Scans; die Brand-Zündung stieg damit auf 1 240 bei Soll 456).
    _bodenGruenUnter(x, z, y, hang) {
        const yy = Number.isFinite(y) ? y : this._voxelSurfaceY(x, z);
        if (!(hang >= 0)) {
            const n = this._fieldGradient(x, yy, z, this._bodenGruenUnterN || (this._bodenGruenUnterN = {}));
            hang = n.y > 0 ? Math.hypot(n.x, n.z) / n.y : Infinity;
        }
        return this._bodenGruenAt(x, yy, z, hang);
    }

    // Test-Chunk (`voxel test`): ein Voxel-Chunk wird neben dem Spieler gemesht und in die Szene gestellt
    // (begehbar über die feld-native Kollision); ein zweiter Aufruf ersetzt den alten.
    _spawnVoxelTestChunk() {
        if (!this.state.scene) return null;
        if (this._voxelTestMesh) {
            this.state.scene.remove(this._voxelTestMesh);
            // V10.0-j.f — Defer (WebGPU Submit-Race-frei).
            if (this._voxelTestMesh.geometry) this._queueDispose(this._voxelTestMesh.geometry);
            if (this._voxelTestMesh.material) this._queueDispose(this._voxelTestMesh.material);
            this._voxelTestMesh = null;
        }
        const pm = this.state.playerMesh;
        const px = pm ? pm.position.x : 0;
        const pz = pm ? pm.position.z : 0;
        const dim = 24;
        const stepSize = 1.6;
        const ox = px + 22;
        const oz = pz - dim * stepSize * 0.5;
        // V14.7 — das vertikale Band straddelt die ECHTE Oberfläche am Chunk-Zentrum
        // (vorher fix `base-20`; die V14.7-Massive heben surf weit über base → ein
        // festes Tiefband läge ganz unter Grund → leeres Mesh). Robust für jede Höhe.
        const oy = Math.round(this._terrainMacroSurfaceY(ox + dim * stepSize * 0.5, oz + dim * stepSize * 0.5)) - 20;
        const geom = this._voxelChunkGeometry(ox, oy, oz, dim, dim, dim, stepSize);
        if (!geom) {
            this.log("Voxel-Test: das Dichte-Feld war hier leer.", "INFO");
            return null;
        }
        this._attachVoxelFieldColors(geom);
        // V10.0-g — Voxel-Test-Mesh nutzt den ToonNodeMaterial-Helper (WebGPU-kompatibel).
        const mat = this._buildToonNodeMaterial({ vertexColors: true, side: THREE.DoubleSide });
        const mesh = new THREE.Mesh(geom, mat);
        mesh.name = "voxel-testchunk";
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        this.state.scene.add(mesh);
        this._voxelTestMesh = mesh;
        const vCount = geom.getAttribute("position").count;
        this.log(
            `Voxel-Test-Chunk gemesht: ${vCount} Vertices (Surface Nets) — begehbar (feld-native Kollision).`,
            "INFO"
        );
        return mesh;
    }

    // ### Der Voxel-Chunk-Ring ###
    // Voxel-Chunks streamen um den Spieler.

    // Konfiguration des Voxel-Chunk-Rings — eine Quelle der Wahrheit, optional per `lod`.
    // span = dim·step = 43.2 m ist LOD-invariant → Chunks sind über LOD-Grenzen world-aligned, ebenso die
    // vertikale Spanne. Jede gröbere LOD verdoppelt step (weniger Cells), Fog tarnt die Differenz;
    // Pad+Crop gilt nur innerhalb einer LOD. EINE Geometrie-Maschinerie (`_voxelChunkGeometry`),
    // mehrere step-Varianten.
    _voxelChunkConfig(lod = 0) {
        // ringRadius folgt dem Sicht-Ring-Regler (Default 4), beim Boot gedeckelt durch `_activeRingRadius`:
        // der startet klein und wächst, sobald der aktuelle Ring VOLL steht (`_ringWaechst`) — eine kleine
        // settled Basis statt 81 Chunks auf einmal.
        const targetRing = Math.max(1, Math.min(12, this.state.chunkRingRadius || 4));
        const activeRing = this.state._activeRingRadius != null ? this.state._activeRingRadius : targetRing;
        // Der Boot-Ring darf 0 sein (EIN Chunk, RING_RAMP_START=0) — ein `Math.max(1,…)`-Floor erzwänge 3×3.
        // Der Nebel/Void-Boden trägt den Rand, bis Ring 1 nachzieht.
        const ringRadius = Math.max(0, Math.min(targetRing, activeRing));
        // LOD-Pyramide: alle Stufen teilen Horizontal-Span (dim·step = 43.2 m) UND Vertikal-Span → LOD-
        // invariant; LOD2/LOD3 sind die fernen Ringe. Das Vertikal-Gitter ist FEST und ausgerichtet (kein
        // per-Chunk-`oy` — das bräche die Ausrichtung → neue Nähte): Band floorDrop 135 .. Decke +282.6
        // (417.6 m) umfasst Gipfel ~+247 m und Tiefsee bis ~−144 m; der Band-Skip hält die Hülle billig.
        if (lod >= 3) {
            // LOD 3 — step 14.4, dim 3 (64× weniger Cells als LOD0). Fernster Ring. span 29·14.4 = 417.6.
            return { dim: 3, step: 14.4, span: 43.2, ringRadius, dimY: 29, floorDrop: 135, lod: 3 };
        }
        if (lod >= 2) {
            // LOD 2 — step 7.2, dim 6 (16× weniger Cells als LOD0). span 58·7.2 = 417.6.
            return { dim: 6, step: 7.2, span: 43.2, ringRadius, dimY: 58, floorDrop: 135, lod: 2 };
        }
        if (lod >= 1) {
            // LOD 1 — Half-Resolution (8× weniger Cells). span 116·3.6 = 417.6.
            return { dim: 12, step: 3.6, span: 43.2, ringRadius, dimY: 116, floorDrop: 135, lod: 1 };
        }
        // LOD 0 — volle Auflösung, Band base−135 .. base+282.6; der Band-Skip sampelt nur um die Oberfläche
        // (die Hülle kostet nur Allokation). Vertikal-Span 232·1.8 = 116·3.6 = 58·7.2 = 29·14.4 = 417.6 m —
        // LOD-invariant, damit Wasser-Zellen/Cross-Chunk-Logik ausgerichtet bleiben.
        return { dim: 24, step: 1.8, span: 43.2, ringRadius, dimY: 232, floorDrop: 135, lod: 0 };
    }
    // DER BODEN DES BANDS DER KACHEL (cx, cz) — A169: das Band folgt dem Ort (gelaende-core `kachelBandY`, Vielfaches von 144 m,
    // 0 im Tiefland); jede Stelle, die das Gitter einer Kachel liest, nimmt hier ihr oy. Der Spiegel ist voxel-worker `kachelOy`.
    _voxelKachelOy(cx, cz, cfg = this._voxelChunkConfig(0)) {
        return (
            (this.state.terrainBaseHeight || 0) -
            cfg.floorDrop +
            globalThis.__gelaendeCore.kachelBandY(this._gelaende(), cx, cz)
        );
    }

    // ===== DIE DETAIL-KASKADE — die EINE Distanz-Quelle =====
    // EIN kamera-relatives Distanz-Feld (`r` = Chebyshev-Chunk-Distanz vom Spieler), das alle Welt-
    // Schichten für „wie viel Detail HIER" lesen (Farbe, Geometrie-LOD, Schatten, Deko/Kreaturen,
    // Draw-Calls). EINE frozen Tabelle (`DETAIL_CASCADE`); jedes Band-Feld braucht einen verifizierten
    // Leser. Alles ist `f(r)`, derived → kein State, kein Drift.
    _detailBand(r) {
        const c = AnazhRealm.DETAIL_CASCADE;
        for (let i = 0; i < c.length; i++) if (r <= c[i].maxRing) return c[i];
        return c[c.length - 1];
    }

    // DIE STUFE EINES CHUNKS (K51-2, CDLOD): aus dem KASTEN-Abstand des Spielers (px, pz in Metern) zum Chunk-Quadrat
    // (Chebyshev) — verfeinert, sobald er unter `bis + vorlauf` seiner Stufe fällt (`BODEN_STUFEN`), mit `currentLod`
    // (Streaming-Takt) hält die Hysterese einen feineren Chunk, bis der Abstand `bis + vorlauf + halt` erreicht. Der
    // Wechsel geschieht so nur, wo jeder Vertex des Chunks ganz auf der gröberen Fläche liegt (Gewicht 1, `_stufeGewicht`):
    // der Ring der Stufe-0-Zone (r ≤ 1) war für die CDLOD-Bedingung zu grob — ein Chunk-Ring trägt 2 Spannen Abstand.
    // `bahn` (optional): die Stufe gilt am Kasten-Abstand der Bahn (`_bedarfKasten`, der EINE Rang) — der kleinste entlang der
    // Strecke, die der Spieler binnen des Vorlaufs fährt: was die Bahn fein braucht, baut fein, bevor sie ankommt, und bleibt
    // fein, bis sie vorbei ist. Weit voraus steht so erst die Grobstufe, die feinere folgt mit der Ankunft (Grob zuerst). Bis
    // w14-strom-tempo galt der nähere der Endpunkte (Spieler, Ende des Vorlaufs): im GT fiel ein Chunk der Bahnmitte zurück
    // auf die gröbere Stufe und baute neu, sobald das Ende des Vorlaufs an ihm vorbei war.
    // DER ABSTAND IN 3D (Schöpfer 6.12.: „sobald du ein fliegendes auge … kommt meist das bild nicht hinterher“): der Kasten-Abstand
    // in XZ mit der Höhe des Auges der Stufen über dem höchsten Grund des Rings (`state.stufeAuge.h`, `_stufeAugeTakt`). Strugar 2009
    // (CDLOD, `nodeBoundingBox.IntersectsSphere(ranges[lod])`: die Kugel um das Auge gegen den Kasten mit Höhe, Stufen-Verhältnis
    // 2,0) — die Höhe ist für jeden Punkt des Rings eine untere Schranke seines Abstands vom Auge, darum trägt die Hypotenuse jede
    // Bedingung der Stufen-Kette, die der Kasten-Abstand trug (sie ist 1-Lipschitz in ihm). Am Boden ist sie 0 (das Auge steht unter
    // dem Kamm des Rings): die Wahl ist dort die der Kette in XZ. Lindstrom 1996 (der Fehler × waagrechter ÷ 3D-Abstand²) ist
    // verworfen: von oben fiele der Fehler auf 0, aber Normale und Farbe des Morphs tragen das Licht auch von oben.
    // DER EINE ABSTAND (wuchs5): Boden, Baum, Streu und Wiese lesen ihn hier, die Rechnung ist die des Kerns (`LOD_AUGE.abstand`)
    _stufeAbstand(d) {
        return globalThis.__terrainCore.LOD_AUGE.abstand(d, this._stufeHoehe());
    }
    // die Höhe des Auges der Stufen über dem höchsten Grund des Rings (`_stufeAugeTakt`; ohne Takt 0)
    _stufeHoehe() {
        const a = this.state.stufeAuge;
        return a && a.h > 0 ? a.h : 0;
    }
    // die Schwelle `t` des 3D-Abstands in XZ (`_stufenZelle`, die Zeit bis Bedarf): −1, wo die Höhe allein sie überschreitet
    _stufeXZ(t) {
        const h = this._stufeHoehe();
        return !(t < Infinity) ? t : t > h ? Math.sqrt(t * t - h * h) : -1;
    }
    // DIE GRENZE DER STUFE `lod` am Schirm (m): der Abstand, an dem der Fehler der nächst gröberen Stufe (Kern `LOD_AUGE`, Zeile
    // `boden`) einen Bildpunkt trägt, an der Brennweite des Schirms, der zeichnet — höchstens so grob wie am Schirm des Solls: die
    // Spanne des Chunks (43,2 m) trägt die CDLOD-Bedingung (36 + 7 + 43,2 + 1,8 ≤ 100 − 12) nur für Grenzen ≥ der des Solls. Die
    // Stufe 3 reicht ohne Grenze. Je Takt EINMAL gerechnet (`_stufeAugeTakt`), jeder Leser liest denselben Satz.
    _bodenStufeBis(lod) {
        const a = this.state.stufeAuge;
        const b = a && a.bis ? a.bis : this._bodenStufenGrenzen();
        return b[Math.min(3, Math.max(0, lod | 0))];
    }
    _bodenStufenGrenzen() {
        const K = AnazhRealm._stufeKern();
        const T = AnazhRealm.LOD_SCHIRM;
        const fov = AnazhRealm.KAM_FOV_GRAD;
        const zeilen = this.state.renderer && this._schirm ? this._schirm().hoehe : 0;
        const f = Math.max(AnazhRealm._brennweite(zeilen), K.brennweite(T, 0, fov));
        const g = (s) => K.wechsel(T, "boden", s, 1, f, fov, null, undefined, AnazhRealm._kernPflichtBruch);
        return [g(1), g(2), g(3), Infinity];
    }

    _voxelChunkLodFor(cx, cz, px, pz, currentLod = null, bahn = false) {
        const B = AnazhRealm.BODEN_STUFEN;
        const S = this._voxelChunkConfig(0).span;
        const [x0, x1, z0, z1] = [cx * S, (cx + 1) * S, cz * S, (cz + 1) * S];
        const d = this._stufeAbstand(
            bahn
                ? this._bedarfKasten(x0, x1, z0, z1, { x: px, z: pz })
                : Math.max(Math.max(x0 - px, 0, px - x1), Math.max(z0 - pz, 0, pz - z1))
        );
        const st = B.stufen;
        let lod = st[st.length - 1].lod;
        for (let i = 0; i < st.length; i++)
            if (d < this._bodenStufeBis(st[i].lod) + B.vorlauf) {
                lod = st[i].lod;
                break;
            }
        // Hysterese nur beim VERGRÖBERN; verfeinern greift sofort — Detail erscheint prompt, nur das Entfernen ist träge
        if (currentLod === null || !Number.isFinite(currentLod) || currentLod >= lod) return lod;
        const halt = st.find((x) => x.lod === currentLod);
        return halt && d < this._bodenStufeBis(halt.lod) + B.vorlauf + B.halt ? currentLod : lod;
    }

    // DIE STUFEN-ZELLE (K51-3): wo sich die Wahl des Rings ändern KANN — die Spieler-Zelle und je Achse das Fach der Lage
    // in ihr zwischen den kritischen Brüchen. Der Kasten-Abstand zu einem Chunk ist je Achse i·S − f (vorne) oder
    // f + (|i| − 1)·S (hinten), er kreuzt eine Schwelle t (`bis + vorlauf`, `bis + vorlauf + halt`, in XZ `_stufeXZ`) nur bei
    // f = S − t mod S oder f = t mod S; dazwischen trägt jeder Chunk dieselbe Stufe. Die Höhe des Auges (halbe Meter) und die
    // Grenze der Stufe 0 am Schirm gehören zum Stempel: steigt das Auge, wandern die Schwellen in XZ (am Boden ruht beides). Der
    // Stempel der Strom-Wache (`_tickVoxelStreaming`) und die Gehen-Probe der Stand-Linse lesen sie: Gehen kostet die Änderung,
    // nie die 2-m-Spur.
    _stufenZelle(px, pz) {
        const B = AnazhRealm.BODEN_STUFEN;
        const S = this._voxelChunkConfig(0).span;
        const cx = Math.floor(px / S),
            cz = Math.floor(pz / S);
        const schwellen = [];
        for (const s of B.stufen) {
            const bis = this._bodenStufeBis(s.lod);
            if (!(bis < Infinity)) continue;
            for (const t of [bis + B.vorlauf, bis + B.vorlauf + B.halt]) {
                const x = this._stufeXZ(t);
                if (x >= 0) schwellen.push(x % S);
            }
        }
        const fach = (f) => {
            let n = 0;
            for (const m of schwellen) {
                if (f >= m) n++;
                if (f >= S - m) n++;
            }
            return n;
        };
        const a = this.state.stufeAuge;
        const auge = a && a.h > 0 ? Math.round(a.h * 2) : 0;
        return (
            cx +
            "," +
            cz +
            ":" +
            fach(px - cx * S) +
            "," +
            fach(pz - cz * S) +
            ":" +
            auge +
            "," +
            Math.round(this._bodenStufeBis(0))
        );
    }

    // DAS GEWICHT DER STUFE am Welt-Punkt (x, z): 0 im Inneren der Stufe `lod`, 1 an ihrer Grenze `bis` — smoothstep über das
    // Übergangs-Band `band` im Abstand der Stufen (`_stufeAbstand`) zum Auge der Stufen (`state.stufeAuge`, das Auge des
    // Streaming-Takts). Der CPU-Spiegel des Boden-Stoffs (`_buildPbrNodeMaterial` geomorph); Leser: der Boden-Leser und die Sprung-Linse.
    _stufeGewicht(lod, x, z) {
        const st = AnazhRealm.BODEN_STUFEN.stufen[Math.min(2, Math.max(0, lod | 0))];
        const a = this.state.stufeAuge;
        const bis = this._bodenStufeBis(st.lod);
        if (!a || !(bis < Infinity)) return 0;
        const d = this._stufeAbstand(Math.max(Math.abs(x - a.x), Math.abs(z - a.z)));
        const t = Math.max(0, Math.min(1, (d - (bis - st.band)) / st.band));
        return t * t * (3 - 2 * t);
    }

    // DER MORPH-CODE DES BODENS (K51-2): EIN Float je Vertex (`aMorphWeight`) trägt die Stufe des Chunks und das Naht-Gewicht
    // (0…1, der Geomorph im Faden, gelaende-core `bodenMorph`) — 2 · Stufe + Naht. Der Stoff liest beide: die Stufe wählt das
    // Übergangs-Band, die Naht zieht die Grenz-Zeile an den gröberen Nachbarn; der Faktor ist Naht + Stufe − Naht · Stufe
    // (`_morphFaktor`). EINE Quelle mit dem Faden: gelaende-core `morphCode` · `morphNaht`.
    _morphCode(lod, naht) {
        return globalThis.__gelaendeCore.morphCode(lod, naht);
    }
    _morphNaht(code) {
        return globalThis.__gelaendeCore.morphNaht(code);
    }
    _morphFaktor(code, x, z) {
        const s = this._morphNaht(code);
        const w = this._stufeGewicht(Math.floor(code * 0.5), x, z);
        const U = this.state.atmoUniforms;
        const gm = U && U.geomorph ? U.geomorph.value : 1;
        return (s + w - s * w) * gm;
    }
    // das Gewicht, das der Stoff zeichnet: das der Stufe × der Geomorph-Regler (Leser: der Boden-Leser, der Fuß der Streu)
    _stufeGewichtAuge(lod, x, z) {
        const U = this.state.atmoUniforms;
        return this._stufeGewicht(lod, x, z) * (U && U.geomorph ? U.geomorph.value : 1);
    }

    // DAS AUGE DER STUFEN: das Auge des Streaming-Takts — die Stufen-Wahl und der Boden-Stoff lesen denselben Punkt, dieselbe Höhe
    // `h` (über dem höchsten Grund des Rings, `_ringGrundHoch`; ohne Höhe des Punkts 0) und dieselben Grenzen am Schirm `bis`
    _stufeAugeTakt(p) {
        const a = this.state.stufeAuge || (this.state.stufeAuge = { x: 0, z: 0, h: 0, bis: null });
        a.x = p.x;
        a.z = p.z;
        const grund = Number.isFinite(p.y) ? this._ringGrundHoch() : -Infinity;
        a.h = grund > -Infinity ? Math.max(0, p.y - grund) : 0;
        a.bis = this._bodenStufenGrenzen();
        const U = this.state.atmoUniforms;
        if (U && U.stufeAuge) U.stufeAuge.value.set(p.x, p.z);
        if (U && U.stufeHoehe) U.stufeHoehe.value = a.h;
        if (U && U.stufeBis) U.stufeBis.value.set(a.bis[0], a.bis[1], a.bis[2]);
        this._streuFussAuge(); // der Fuß der Streu folgt demselben Auge wie der Geomorph des Stoffs (Gelände H5)
        this._wagenSichtAuge(); // … und der stehende Wagen im Übergangs-Band (`_wagenSicht`)
    }

    // DER HÖCHSTE GRUND DES RINGS (m): die Oberkante der gebauten Chunks (der Kasten ihres Netzes, je Netz einmal gemessen) — unter
    // ihr liegt jeder Punkt, dessen Stufe der Ring wählt; ohne Chunk −Infinity (die Höhe des Auges zählt dann nicht: 0)
    _ringGrundHoch() {
        const C = this.state.voxelChunks;
        let y = -Infinity;
        if (C)
            for (const c of C.values()) {
                const g = c && c.mesh && c.mesh.geometry;
                if (!g || !g.attributes || !g.attributes.position) continue;
                if (!g.boundingBox) g.computeBoundingBox();
                y = Math.max(y, g.boundingBox.max.y + c.mesh.position.y);
            }
        return y;
    }

    // DAS ZIEL DER GRÖBEREN STUFE im Sync-Bau (Spiegel von `stufeZielNetz` im voxel-worker): das Netz der Stufe `grobLod` um
    // den Chunk-Ursprung mit einer Zelle Polster vor der Kante, die Ziele über das EINE Gesetz (gelaende-core `stufeZiel`)
    _stufeZielNetz(fein, feinNormal, feinFarbe, cx, cz, grobLod) {
        const g = this._voxelChunkConfig(grobLod);
        const gs = g.step;
        const ox = cx * g.span - 2 * gs;
        const oz = cz * g.span - 2 * gs;
        const oy = this._voxelKachelOy(cx, cz, g);
        const gd = g.dim + 4;
        const dichte = this._voxelEditedDensityGrid(`${cx},${cz},${grobLod},ziel`, ox, oy, oz, gd, g.dimY, gd, gs);
        const hoehle = this._voxelHoehlenGraph(dichte, ox, oy, oz, gd, g.dimY, gd, gs);
        const geo = this._voxelChunkGeometry(ox, oy, oz, gd, g.dimY, gd, gs, undefined, 1, dichte, 1, hoehle, false);
        const G = globalThis.__gelaendeCore;
        const leer = new Float32Array(0);
        if (!geo)
            return G.stufeZiel(fein, leer, new Uint32Array(0), gs, [
                { fein: feinNormal, grob: leer, einheit: true },
                { fein: feinFarbe, grob: leer },
            ]);
        this._attachVoxelFieldColors(geo);
        const A = geo.attributes;
        const ziel = G.stufeZiel(fein, A.position.array, geo.index.array, gs, [
            { fein: feinNormal, grob: A.normal.array, einheit: true },
            { fein: feinFarbe, grob: A.color.array },
        ]);
        geo.dispose();
        return ziel;
    }

    // Inline-Kollision beim Stream (`buildBVH`)? Entscheidet die Chebyshev-Distanz r zum Spieler-Chunk.
    _voxelChunkLazyBVHFor(cx, cz, pcx, pcz) {
        const r = Math.max(Math.abs(cx - pcx), Math.abs(cz - pcz));
        // NUR der Spieler-Chunk (r===0) baut inline — ein Kollisions-Baum kostet ~10 ms/Chunk, 9 inline in
        // einem Frame waren ein ~300-ms-Lauf-Spike.
        return r === 0;
    }

    // explore-Magnitude emergiert aus Neuheit (erste Begegnung > Wiederkehr) + Distanz vom Ursprung +
    // Kühnheit (karge/glut-Aura via auraAt): ein neuer, ferner, karger Vorstoß bewegt viel, vertrautes
    // Pendeln wenig. `state.visitedRegions` ist reaktiv (nicht persistiert), bounded.
    _exploreMagnitude(pcx, pcz) {
        const cfg = AnazhRealm.EXPLORE;
        if (!this.state.visitedRegions) this.state.visitedRegions = new Set();
        const regions = this.state.visitedRegions;
        const key = pcx + "," + pcz;
        const novel = !regions.has(key);
        regions.add(key);
        if (regions.size > cfg.maxRegions) {
            const it = regions.values(); // Set hält Insertion-Order → die ältesten zuerst
            for (let i = 0; i < cfg.pruneRegions; i++) {
                const next = it.next();
                if (next.done) break;
                regions.delete(next.value);
            }
        }
        const pm = this.state.playerMesh && this.state.playerMesh.position;
        const dist = pm ? Math.hypot(pm.x, pm.z) : 0;
        const distTerm = Math.min(1, dist / cfg.distScale) * cfg.distWeight; // das epische Reisen
        let boldTerm = 0;
        if (pm) {
            const aura = this.auraAt(pm.x, pm.z, this.state.spielZeit);
            const bold = Math.max(0, Math.min(1, (1 - (aura.lebendig || 0)) * 0.5 + (aura.glut || 0) * 0.5));
            boldTerm = bold * cfg.boldWeight; // Kühnheit: in das Karge/Glühende wagen
        }
        const noveltyTerm = novel ? cfg.noveltyNew : cfg.noveltyRevisit;
        return Math.max(cfg.min, Math.min(cfg.max, cfg.base + noveltyTerm + distTerm + boldTerm));
    }

    // Der gebaute zusammenhängende Ring: größtes k, dessen Ringe 0..k VOLL stehen (mesh ODER empty;
    // pending/fehlend bricht; ≤ ~81 Map-Gets); null solange der Spieler-Chunk unbekannt ist.
    _builtRingRadius() {
        const st = this.state;
        if (!st || !st.voxelChunks || !st.lastPlayerVoxelChunk) return null;
        const cfg = this._voxelChunkConfig();
        const { cx, cz } = st.lastPlayerVoxelChunk;
        let k = -1;
        outer: for (let ring = 0; ring <= cfg.ringRadius; ring++) {
            for (let dx = -ring; dx <= ring; dx++) {
                for (let dz = -ring; dz <= ring; dz++) {
                    if (Math.max(Math.abs(dx), Math.abs(dz)) !== ring) continue;
                    const e = st.voxelChunks.get(`${cx + dx},${cz + dz}`);
                    if (!e || (!e.mesh && !e.empty)) break outer;
                }
            }
            k = ring;
        }
        return k;
    }

    // DER RING IST EXISTENZ (Lehre 13): der aktive Ring wächst bis zu seinem Ziel (`chunkRingRadius`, der Regler des Spielers
    // unter dem Holz-Deckel), eine Schale, sobald die jetzige steht (gebaut, kein Rückstau, das Gras nach) — nie an Bildrate
    // oder Regler und nie zurück unter Last (Gebot 7: die Kosten tragen Schirm und Änderung, nie die Größe der Welt). Unter
    // dem Ladeschirm springt er auf den Boden des ersten Weltbilds (`RING_EXIST_FLOOR`), die Arbeit trägt der Strom; headless
    // steht er sofort am Ziel. Der Strom ruft ihn je Takt (prio 0). Bis hierher wuchs er im Aktuator des PID: über dem Boden
    // nur bei anhaltendem Kopfraum (frameMs < 13 ms, an 60 Hz nie) und gar nicht bei ruhendem Regler (`__weltStehtNach`) —
    // die Mess-Wiese stand auf der Radeon mit Ring 2 von 4 und 89–95 Streu-Kontakten (gelaende.K5#2).
    // DER RING DES ERSTEN BILDS STEHT GANZ, BEVOR DER NÄCHSTE KOMMT (w22-ankunft-ganz, ankunft.K2): nach dem Bild wächst er erst,
    // wenn der Nachlauf endet (`_nachlaufTakt`: rundum steht, was das Bild im Blick verlangte, oder sein Deckel) — „steht“ heißt
    // für den Ring des Bilds sein Wald, seine Bauten und seine Streu rundum, nie nur sein Boden. Bis hier wuchs er im ersten Takt
    // nach dem Bild auf Schale 3: ihre Chunks im Blick landeten 0,6 s später, die Maske regte sich (der Horizont wird geteilt),
    // ihr Laub wuchs im Radius des Bilds (110 und 126 m: 2 Wald-Böden werden bepflanzt, bis +2,4 s) — mitten in der Kontrolle
    // (Radeon kalt an 34e04548 und e475c6b4 ROT, an cbe910ed dasselbe Fenster, nur verfehlt). Der Laub-Radius folgt dem Ring
    // (`_nexusPerfActuate`: die Kappe an `_activeRingRadius`) und steht mit ihm.
    _ringWaechst() {
        const st = this.state;
        const ziel = Math.max(1, Math.min(12, st.chunkRingRadius || 4));
        let ring = Math.min(ziel, st._activeRingRadius ?? AnazhRealm.RING_RAMP_START);
        // DER RING WÄCHST AUCH UNTER DEM LADESCHIRM (auge 8, same.preis S1 „die Welt steht“): nach dem Sprung auf den Existenz-Boden
        // Schale um Schale nach demselben Gesetz wie im Spiel — der Ladeschirm trägt die Arbeit mit seinem Budget ohne Frist. Bis
        // hier stand er dort auf dem Boden (2), während der Schirm noch 30 s auf anderes wartete (Meister-Welt 4.12. 21:05: Ring 2
        // bis 7 s nach dem Bild, dann 819 Würfe der Schalen 3–4 im Spiel — der Wald stand erst 92 s nach dem Laden). So lädt die
        // Ankunft wie die Profis: was im Lade-Bereich liegt, steht, wenn der Schirm weicht (Unreal World Partition: Loading Range).
        if (st.renderer && st.renderer._isHeadlessNull) ring = ziel;
        else if (this._ladeTakt() && ring < Math.min(ziel, AnazhRealm.RING_EXIST_FLOOR))
            ring = Math.min(ziel, AnazhRealm.RING_EXIST_FLOOR);
        else if (
            ring < ziel &&
            st._nachlauf == null &&
            (this._builtRingRadius() ?? -1) >= ring &&
            !(st.voxelMeshPending && st.voxelMeshPending.size) &&
            !(st.pendingGrass && st.pendingGrass.size)
        )
            ring++;
        // DER RING REGT DIE WELT (w28-nadel-bestand): sein Schritt rückt den Laub-Rand (`_laubRand`, Haushalt ∩ gebauter Ring) —
        // das EINE Ereignis des Gesetzes (der Haushalt ist Konstante), das jeden Schläfer weckt, der an ihm misst (der Wuchs,
        // `_tickFoliageGrowth`). Bis hier fragte der Wuchs das Gesetz in jedem Bild (gate:stand-takt RUHE-SIM: 7 200 Einheiten in 60 s).
        if (ring !== st._activeRingRadius) {
            st._activeRingRadius = ring;
            this._weltRegt();
        }
    }

    _setLastPlayerVoxelChunk(pcx, pcz) {
        if (!this.state) return;
        // Erkundung: betritt der Spieler einen anderen Chunk, heben sich awe + hope — rate-limitiert (~6 s)
        // und graduiert über `_exploreMagnitude` (Neuheit + Distanz + Kühnheit).
        const prev = this.state.lastPlayerVoxelChunk;
        if (prev && (prev.cx !== pcx || prev.cz !== pcz)) {
            const now = this.state.spielZeit;
            if (now - (this.state.lastExploreFelt ?? -Infinity) >= 6) {
                this.state.lastExploreFelt = now;
                this._feelAction("explore", { magnitude: this._exploreMagnitude(pcx, pcz) });
            }
        }
        this.state.lastPlayerVoxelChunk = { cx: pcx, cz: pcz };
    }

    // DER FELS-STOFF DER WELT (K17): das EINE Gesetz (gelaende-core `FELS`, `felsFarbe`) mit dem Stein der Boden-Palette als
    // Grundton (`felsBasis`: die dunkle Lage und die helle Bank aus ihm), der Kante des Nah-Netzes (1,8 m: was es nicht trägt,
    // trägt sein Mittel) und dem Mittel für die Ferne (`felsMittel`). Ohne den Kern bricht der Boden laut (Kern-Pflicht).
    static get FELS_STOFF() {
        // das Gedächtnis je Namensraum beider Kerne (B19, `_gemerkt`): ein heißer Tausch der Palette oder des Fels-Gesetzes trägt
        const GK = globalThis.__gelaendeCore;
        const m = AnazhRealm._gemerkt("FELS_STOFF", GK, globalThis.__terrainCore);
        if (m) return m;
        if (
            !GK ||
            typeof GK.felsFarbe !== "function" ||
            typeof GK.felsKruemmung !== "function" ||
            typeof GK.felsFein !== "function" ||
            typeof GK.schuttKorn !== "function" ||
            !GK.FELS
        )
            AnazhRealm._kernPflichtBruch("gelaende:felsFarbe");
        // der Grundton des Felsens und die Erde der Palette (der Anschnitt des Erdbaus, gelaende-core `anschnittErde`)
        const basis = GK.felsBasis(AnazhRealm.BODEN_FARBE.rock, null, null, AnazhRealm.BODEN_FARBE.dirt);
        const G = AnazhRealm.TERRAIN_GEOLOGY;
        return AnazhRealm._merke(
            "FELS_STOFF",
            Object.freeze({
                gesetz: GK.FELS,
                basis,
                // die Kante des Nah-Netzes (1,8 m) lebt EINMAL in `netz.fuss` (bis K17-2 NB1 stand ein ungelesener Zwilling daneben)
                // die Geologie des Boden-Netzes für gelaende-core `felsStoff` — der Stamm (Sync-Bau) und der voxel-worker (der
                // Init-Schnappschuss `felsStoff`) lesen DIESELBEN Zahlen
                netz: Object.freeze({
                    schuttKandidat: G.schuttKandidat,
                    schuttGitter: G.schuttGitter,
                    schutt: G.schutt,
                    fuss: 1.8,
                }),
                mittel: Object.freeze(GK.felsMittel(basis)),
                mittelWerte: GK.felsMittelWerte(),
            }),
            GK,
            globalThis.__terrainCore
        );
    }

    // DER BODEN-UMZUG (K16, Schöpfer-Entscheid §5.4): ein Save einer anderen Boden-Generation (vor K16: keine) schrieb seine
    // Höhen auf einen Boden, den es nicht mehr gibt (Basis → K16 im Umkreis ±500 m: |Δh| p50 37,7 m). Jeder Bau und der
    // Spieler stehen nach dem Laden auf dem Boden des Gesetzes in ihrer Höhe über Grund — `ueberGrund` des Saves, sonst die
    // Fuß-Höhe, auf der jeder Bau und jeder Spieler gesetzt wird (`PLAYER_FOOT_OFFSET`). Liefert die neuen Höhen je Bau-Index
    // (null: derselbe Boden) und nennt die Zahl (`state.bodenUmzug`, Log): wie viele Bauten sich bewegen, um wie viel.
    _bodenUmzug(state) {
        const gen = globalThis.__gelaendeCore.BODEN_GENERATION;
        if (!state || state.bodenGeneration === gen) return null;
        const fuss = AnazhRealm.PLAYER_FOOT_OFFSET;
        const hoehen = new Map();
        const dh = [];
        const liste = Array.isArray(state.architectures) ? state.architectures : [];
        // DIE ALTEN ORTE ZUERST (K10): der Erdbau des alten Bodens fällt (seine Höhen standen auf einem Gelände, das es nicht
        // mehr gibt), die Häuser jedes Orts legen ihre Platten auf den neuen Boden in ihrer Höhe über Grund — erst danach fallen
        // die Höhen aller Bauten, auf dem geerdeten Grund (vorher stand der Baum am Rand eines Orts bis 2,28 m neben seinem Boden).
        const wmU = this.state.worldMeta;
        if (wmU && wmU.erdbau) {
            delete wmU.erdbau;
            this._erdbauStand = (this._erdbauStand || 0) + 1;
            this._erdbauGanz = (this._erdbauGanz || 0) + 1; // ein Erdbau ohne Kasten: der Stand des Walds wechselt (`_waldStandSchluessel`)
        }
        // DIE GRUBEN ZIEHEN MIT, vor den Bauten (die auf dem gegrabenen Grund stehen): der Hieb traf den alten Boden, die oberste
        // Grube (die unterste Schüttung) einer Säule lag an ihm. Jeder Edit steht danach in seiner Lage zu ihr auf dem Gesetz
        // (`_terrainMacroSurfaceY`, ohne Edits) — bis 24.10. blieb er in der Höhe des alten Bodens, ~30 m unter dem neuen (der
        // Korpus, speicher.K5: kein Loch des Spielers kam sichtbar zurück).
        const eds = wmU && Array.isArray(wmU.voxelEdits) ? wmU.voxelEdits : [];
        const zelle = new Map();
        const schluessel = (x, z) => Math.floor(x / 4) + "," + Math.floor(z / 4);
        for (const e of eds) zelle.set(schluessel(e.x, e.z), (zelle.get(schluessel(e.x, e.z)) || []).concat(e));
        if (eds.length)
            wmU.voxelEdits = eds.map((e) => {
                if (e.mode === "kegel") return { ...this._kegelMitAchse(e), y: this._terrainMacroSurfaceY(e.x, e.z) }; // y = Grund am Scheitel
                const fuellt = e.mode === "fill";
                let ref = e.y;
                for (let i = -4; i <= 4; i += 4)
                    for (let j = -4; j <= 4; j += 4)
                        for (const f of zelle.get(schluessel(e.x + i, e.z + j)) || [])
                            if (
                                f.mode !== "kegel" &&
                                (f.mode === "fill") === fuellt &&
                                Math.hypot(f.x - e.x, f.z - e.z) < f.r
                            )
                                ref = fuellt ? Math.min(ref, f.y) : Math.max(ref, f.y);
                return { ...e, y: this._terrainMacroSurfaceY(e.x, e.z) + e.y - ref };
            });
        const geerdet = this._erdbauAltOrte(liste, (a) => {
            const p = a.position;
            const g = Number.isFinite(p.x) && Number.isFinite(p.z) ? this._voxelSurfaceY(p.x, p.z) : NaN;
            return g + (Number.isFinite(a.ueberGrund) ? a.ueberGrund : fuss);
        });
        for (let i = 0; i < liste.length; i++) {
            const a = liste[i];
            const p = a && a.position;
            if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.z)) continue;
            const g = this._voxelSurfaceY(p.x, p.z);
            if (!Number.isFinite(g)) continue;
            const y = g + (Number.isFinite(a.ueberGrund) ? a.ueberGrund : fuss);
            hoehen.set(i, y);
            dh.push(Number.isFinite(p.y) ? Math.abs(y - p.y) : 0);
        }
        // der Spieler steht auf jedem Boden durch den EINEN Griff des Ladens (`_spielerAufGrund`), nie hier
        dh.sort((p, q) => p - q);
        const q = (f) =>
            dh.length ? Math.round(dh[Math.min(dh.length - 1, Math.floor(f * dh.length))] * 100) / 100 : 0;
        const bericht = {
            von: Number.isFinite(state.bodenGeneration) ? state.bodenGeneration : 0,
            nach: gen,
            bauten: dh.length,
            bewegt: dh.filter((d) => d > 0.05).length,
            geerdet,
            dhP50: q(0.5),
            dhMax: q(1),
        };
        this.state.bodenUmzug = bericht;
        this.log(
            `BODEN-UMZUG: ${bericht.bewegt} von ${bericht.bauten} Bauten stehen auf dem Boden der Generation ${gen} ` +
                `(|Δh| p50 ${bericht.dhP50} m, max ${bericht.dhMax} m)`,
            "INFO"
        );
        return hoehen;
    }
    // Der Same, dessen Gestalt der Ort wählt (K20): `_foundryVariantFor` liest h = Same × 2654435761 in T Eimern; der Ort
    // legt den Eimer fest (frei: der Solitär T, Bestand: 1..T−1 = die V Bestand-Gestalten nach dem eigenen Wurf), die Lage
    // im Eimer bleibt die des Samens, und das Inverse des Knuth-Faktors gibt den Samen zurück. Synchron am Spawn aus dem
    // Kern (der Bestand pflanzt vor dem Buch). Eine Art ohne Solitär behält ihren Samen; `stehtFrei` fragt den Ort nur dann.
    _foundryGestaltSame(seed, preset, stehtFrei) {
        if (!AnazhRealm._ortWaehlt(preset)) return seed >>> 0;
        const T = AnazhRealm._studioGestaltenKern(preset);
        const h = Math.imul(seed >>> 0 || 0, 2654435761) >>> 0;
        const lage = h / 4294967296;
        const eimer = stehtFrei() ? T - 1 : Math.floor(lage * (T - 1));
        const h2 = Math.ceil((eimer * 4294967296) / T) + Math.floor(lage * (Math.floor(4294967296 / T) - 1));
        return Math.imul(h2 >>> 0, AnazhRealm.KNUTH_INVERS) >>> 0;
    }

    // ### 6.G3.c — Fauna-Lifecycle ###

    // Raycast-Helper: der Aufrufer übergibt einen Extractor (Normale, hitPoint oder nur hasHit) —
    // der Lifecycle bleibt in dieser EINEN Funktion. `o` reicht die Optionen des Feld-Strahls durch (`_fieldRaycast`).
    _runRaycast(rayStart, rayEnd, extractor, o) {
        // Feld-nativer Raycast (DDA durch das Dichtefeld + Struktur-Box-Ray, kein Ammo). Ein synthetisches
        // `cb` mit derselben Schnittstelle (get_m_hitPointWorld/get_m_hitNormalWorld/hasHit) hält alle
        // Aufrufer unverändert. rayStart/rayEnd in skalierten Einheiten → × sf rein, ÷ sf im cb raus.
        const sf = this.state.scaleFactor || 1;
        const rc = this._fieldRaycast(
            rayStart.x() * sf,
            rayStart.y() * sf,
            rayStart.z() * sf,
            rayEnd.x() * sf,
            rayEnd.y() * sf,
            rayEnd.z() * sf,
            o
        );
        const cb = {
            get_m_hitPointWorld: () => ({ x: () => rc.x / sf, y: () => rc.y / sf, z: () => rc.z / sf }),
            get_m_hitNormalWorld: () => ({ x: () => rc.nx, y: () => rc.ny, z: () => rc.nz }),
            hasHit: () => rc.hit,
        };
        return extractor(cb, rc.hit);
    }

    // DIE HÖHE EINES ORTS (relief3, „EINE Quelle oder ein lauter Bruch“): die Oberfläche des Felds (`_voxelSurfaceY`: dieselbe
    // Dichte, die Leib, Netz und Wasser tragen — Grund, Erdbau, Gewässer, Höhle, Edits). Zwei Fälle sagen es laut, beim Namen der
    // Wasser-Kachel (der Text ist der Schlüssel im Bruch-Buch): (x, z) liegt jenseits der Heimat ohne seine Kachel — die Antwort trägt
    // kein Gewässer, die Frage bestellt die Kachel; das Feld trägt an (x, z) keine Oberfläche im Band — die Antwort ist die Höhe mit
    // Herkunft (`hoeheMitHerkunft`, dieselben Schichten in 2D). Bis hier fiel der Leser dort still auf `terrainBaseHeight || 0`
    // (0 m, die Grundform). Gemessen an der stehenden Meister-Welt (5.12.): 104 214 Rufe in 20 s, keiner ohne Kachel, keiner ohne Feld.
    getTerrainHeightAt(x, z) {
        const vy = this._voxelSurfaceY(x, z);
        this._hydroKachelSteht(x, z, "HÖHE: getTerrainHeightAt", true);
        if (typeof vy === "number" && Number.isFinite(vy)) return vy;
        const H = this.hoeheMitHerkunft(x, z);
        this._bruchMelden(
            `HÖHE: das Feld trägt an der Kachel ${globalThis.__gelaendeCore.kachelSchluessel(this._gelaende(), x, z)} keine ` +
                `Oberfläche im Band — getTerrainHeightAt antwortet mit der Höhe des Gesetzes (${H.schichten.join(" + ")})`
        );
        return H.y;
    }
    // DIE KACHEL DES GEWÄSSERS an (x, z) (relief3 → relief5, „EINE Quelle oder ein lauter Bruch“): jenseits der Heimat ohne ihre
    // Wasser-Kachel antwortet gelaende-core `hydroRegion` mit der Heimat — Höhe, Bank und Feuchte kennen dort keinen Fluss. Der
    // Leser (`leser`, sein Name ist der Schlüssel im Bruch-Buch) sagt es laut beim Namen der Kachel; die Höhe bestellt sie
    // (`bestellen`: der Ort des Leibs und der Werke), Bank und Feuchte fragen auch fern und bestellen nie. Leser: die
    // Höhe (`getTerrainHeightAt`), die Feuchte (`_feuchteAt`), die Bank im Boden-Stoff (`_bodenFarbeAt`); bis relief5 sagte es
    // nur die Höhe, Bank und Feuchte fielen still auf die Heimat. → true, wo die Antwort ihr Gewässer trägt.
    _hydroKachelSteht(x, z, leser, bestellen = false) {
        const h = this.state.hydrosphere;
        if (!h || !h.ready) return true;
        const m = h.dim * h.cell;
        if (x >= h.originX && z >= h.originZ && x < h.originX + m && z < h.originZ + m) return true;
        const G = globalThis.__gelaendeCore;
        const k = G.kachelSchluessel(this._gelaende(), x, z);
        const t = this.state.hydroTiles && this.state.hydroTiles.get(k);
        if (t && t.ready) return true;
        if (bestellen) this._ensureHydroTilesAround(x, z, 0);
        this._bruchMelden(
            `${leser} liest an der Kachel ${k} ohne ihre Hydrosphäre — die Antwort trägt kein Gewässer` +
                (bestellen ? " (die Kachel ist bestellt)" : "")
        );
        return false;
    }
    // DIE HÖHE MIT HERKUNFT an (x, z) (relief3, das Werkzeug jedes Machers: ein Haus schwebt, ein Wagen steht an einer Stufe — welche
    // Schicht fehlt?): gelaende-core `hoeheHerkunft` an der Lage dieser Welt mit den Edits am Punkt — { y, grund, erdbau, flaeche,
    // gewaesser, edit, kachel, schichten } — dazu `feld`, die Oberfläche des Felds (`_voxelSurfaceY`, null ohne), und `bild`, der
    // gezeichnete Boden (`_bodenSichtAt`, null ungebaut). Feld und y gehen nur über einer Höhle oder einem Überhang auseinander
    // (das Feld ist 3D); jede andere Abweichung nennt die Schicht, die ein Leser auslässt.
    hoeheMitHerkunft(x, z) {
        const G = globalThis.__gelaendeCore;
        const meta = this.state.worldMeta;
        const edits =
            meta && meta.voxelEdits && meta.voxelEdits.length ? G.editsAm(this._voxelEditKarte(), x, z) : null;
        const H = G.hoeheHerkunft(this._gelaende(), x, z, edits);
        H.feld = this._voxelSurfaceY(x, z);
        H.bild = this._bodenSichtAt ? this._bodenSichtAt(x, z) : null;
        return H;
    }
    // DER BODEN AN (x, z) IN TIEFE t (relief5, das Werkzeug jedes Machers: „welcher Belag, welche Schicht?“): gelaende-core `bodenAn`
    // an der Lage dieser Welt mit den Edits am Punkt — { gesetz, feld, y, tief, decke, horizont, stoff, gestein, alterMa, milieu }
    // (t m unter dem Feld; das Gestein des R aus der Schichtfolge der Welt, sobald `_schichtfolgeDerWelt` sie trägt) — dazu
    // `belag`, der Belag der Wege-Karte am Punkt nach der Decke (`_wegeBelagAt`: erde · rasen · acker · pflaster · fahr), und
    // `kontakt`, der Stoff, der dort den Fuß trägt (`_kontaktStoffAt`).
    bodenProfilAn(x, z, tiefeM = 0) {
        const G = globalThis.__gelaendeCore;
        const meta = this.state.worldMeta;
        const edits =
            meta && meta.voxelEdits && meta.voxelEdits.length ? G.editsAm(this._voxelEditKarte(), x, z) : null;
        const B = G.bodenAn(this._gelaende(), x, z, tiefeM, edits, this._schichtfolgeSteht || null);
        B.belag = {};
        this._wegeBelagAt(x, z, B.belag);
        B.kontakt = this._kontaktStoffAt(x, z, B.y);
        return B;
    }
    // DIE PROBE DES GEZEICHNETEN ERDBAUS (relief6, das Werkzeug jedes Machers am Boden: „wo endet die Decke im Bild, welche Schichten
    // zeigt die Wand?“): am GEZEICHNETEN Netz der Chunks um (x, z) — Lage, Farbe und Mulde je Ecke, wie der Boden-Stoff sie liest
    // (`_bodenStufenKnoten`: Tiefe −min(Mulde, 0) · codeM, Decke, das Ah je Fragment) — je Richtung (48) der Rand der Decke im Bild
    // gegen den Rand des Gesetzes (`bodenDecke` der Tiefe des Felds), der Ring dazwischen, und an der Wand (8 Richtungen, waagrechte
    // Strahlen je 2 cm Tiefe) die Farbe je Horizont des Bodenprofils samt den Tiefen ihrer Grenzen. Rein lesend.
    erdbauProbe(x, z, r) {
        const G = globalThis.__gelaendeCore;
        const L = this._gelaende();
        const BP = G.BODEN_PROFIL;
        const edits = G.editsAm(this._voxelEditKarte(), x, z);
        const R = r + G.EDIT_FORM.rundM + 2;
        const span = this._voxelChunkConfig(0).span;
        const tris = [];
        const Z = 0.5;
        const nz = Math.ceil((2 * R) / Z);
        const zellen = new Map();
        for (const ent of this.state.voxelChunks.values()) {
            const m = ent && ent.mesh;
            const g = m && m.geometry;
            if (!g || !g.index || !g.attributes.aMulde) continue;
            const cx = m.userData.voxelChunkX * span;
            const cz = m.userData.voxelChunkZ * span;
            if (cx > x + R + 2 || cx + span < x - R - 2 || cz > z + R + 2 || cz + span < z - R - 2) continue;
            const P = g.attributes.position.array;
            const I = g.index.array;
            for (let t = 0; t < I.length; t += 3) {
                const [a, b, c] = [I[t], I[t + 1], I[t + 2]];
                const xs = [P[3 * a], P[3 * b], P[3 * c]];
                const zs = [P[3 * a + 2], P[3 * b + 2], P[3 * c + 2]];
                const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
                if (x1 < x - R || x0 > x + R || z1 < z - R || z0 > z + R) continue;
                const k = tris.push({ g, a, b, c }) - 1;
                for (
                    let i = Math.max(0, Math.floor((x0 - x + R) / Z));
                    i <= Math.min(nz - 1, Math.floor((x1 - x + R) / Z));
                    i++
                )
                    for (
                        let j = Math.max(0, Math.floor((z0 - z + R) / Z));
                        j <= Math.min(nz - 1, Math.floor((z1 - z + R) / Z));
                        j++
                    ) {
                        const s = i * nz + j;
                        if (!zellen.has(s)) zellen.set(s, []);
                        zellen.get(s).push(k);
                    }
            }
        }
        const ub = G.ERDE_KLIMA.unterboden;
        const glatt = (a, b, v) => {
            const q = Math.min(1, Math.max(0, (v - a) / (b - a)));
            return q * q * (3 - 2 * q);
        };
        // der Stoff am Fragment, wie der Boden-Stoff ihn liest: die Tiefe der Mulde, die Decke, die Farbe × das Ah
        const frag = (T, u, v, w) => {
            const g = T.g;
            const M = g.attributes.aMulde.array;
            const C = g.attributes.color.array;
            const mu = M[T.a] * u + M[T.b] * v + M[T.c] * w;
            const tief = -Math.min(mu, 0) * BP.codeM;
            const decke = 1 - glatt(BP.deckeM[0], BP.deckeM[1], tief);
            const ah = (1 - decke) * (1 - glatt(BP.ahM - 0.015, BP.ahM + 0.015, tief));
            const f = [0, 1, 2].map((k) => (C[3 * T.a + k] * u + C[3 * T.b + k] * v + C[3 * T.c + k] * w) * (1 + (1 / ub[k] - 1) * ah)); // prettier-ignore
            return { tief, decke, f };
        };
        // die oberste gezeichnete Fläche über (px, pz)
        const oben = (px, pz) => {
            const s = Math.floor((px - x + R) / Z) * nz + Math.floor((pz - z + R) / Z);
            let best = null;
            for (const k of zellen.get(s) || []) {
                const T = tris[k];
                const P = T.g.attributes.position.array;
                const [ax, az, bx, bz, qx, qz] = [
                    P[3 * T.a],
                    P[3 * T.a + 2],
                    P[3 * T.b],
                    P[3 * T.b + 2],
                    P[3 * T.c],
                    P[3 * T.c + 2],
                ];
                const d = (bz - qz) * (ax - qx) + (qx - bx) * (az - qz);
                if (Math.abs(d) < 1e-12) continue;
                const u = ((bz - qz) * (px - qx) + (qx - bx) * (pz - qz)) / d;
                const v = ((qz - az) * (px - qx) + (ax - qx) * (pz - qz)) / d;
                const w = 1 - u - v;
                if (u < -1e-6 || v < -1e-6 || w < -1e-6) continue;
                const y = P[3 * T.a + 1] * u + P[3 * T.b + 1] * v + P[3 * T.c + 1] * w;
                if (!best || y > best.y) best = { y, T, u, v, w };
            }
            return best;
        };
        const gesetzAm = (px, pz) => G.bodenY(L, px, pz, G.hoehe(L, px, pz, true), null, null);
        // DER RAND: von außen nach innen bis zur ersten offenen Decke (< 0,5), im Bild und im Gesetz
        const N = 48;
        const rand = [];
        for (let i = 0; i < N; i++) {
            const [cs, sn] = [Math.cos((2 * Math.PI * i) / N), Math.sin((2 * Math.PI * i) / N)];
            let [rb, rg] = [NaN, NaN];
            for (let q = r + G.EDIT_FORM.rundM + 1.5; q > r - 1 && (rb !== rb || rg !== rg); q -= 0.01) {
                const [px, pz] = [x + cs * q, z + sn * q];
                if (rb !== rb) {
                    const o = oben(px, pz);
                    if (o && frag(o.T, o.u, o.v, o.w).decke < 0.5) rb = q;
                }
                if (rg !== rg) {
                    const gg = gesetzAm(px, pz);
                    if (G.bodenDecke(gg - G.editHoehe(gg, px, pz, edits)) < 0.5) rg = q;
                }
            }
            rand.push({ rb, rg });
        }
        const ok = rand.filter((e) => e.rb === e.rb && e.rg === e.rg);
        const d = ok.map((e) => e.rb - e.rg);
        const mitte = d.reduce((s, v) => s + v, 0) / Math.max(1, d.length);
        // DIE WAND: waagrechte Strahlen aus der Mitte je 2 cm Tiefe unter dem Gesetz (8 Richtungen)
        const gm = gesetzAm(x, z);
        const strahl = (y, cs, sn) => {
            let best = null;
            for (const T of tris) {
                const P = T.g.attributes.position.array;
                const A = [P[3 * T.a], P[3 * T.a + 1], P[3 * T.a + 2]];
                const e1 = [P[3 * T.b] - A[0], P[3 * T.b + 1] - A[1], P[3 * T.b + 2] - A[2]];
                const e2 = [P[3 * T.c] - A[0], P[3 * T.c + 1] - A[1], P[3 * T.c + 2] - A[2]];
                const dir = [cs, 0, sn];
                const p = [
                    dir[1] * e2[2] - dir[2] * e2[1],
                    dir[2] * e2[0] - dir[0] * e2[2],
                    dir[0] * e2[1] - dir[1] * e2[0],
                ];
                const det = e1[0] * p[0] + e1[1] * p[1] + e1[2] * p[2];
                if (Math.abs(det) < 1e-9) continue;
                const s = [x - A[0], y - A[1], z - A[2]];
                const v = (s[0] * p[0] + s[1] * p[1] + s[2] * p[2]) / det;
                if (v < 0 || v > 1) continue;
                const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]];
                const w = (dir[0] * q[0] + dir[1] * q[1] + dir[2] * q[2]) / det;
                if (w < 0 || v + w > 1) continue;
                const t = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / det;
                if (t > 0.5 && (!best || t < best.t)) best = { t, T, u: 1 - v - w, v, w };
            }
            return best;
        };
        const kern = { Ah: [0.07, 0.15], Bv: [0.25, 0.42], Cv: [0.6, 1.3], R: [1.75, r - 0.4] };
        const proben = { Ah: [], Bv: [], Cv: [], R: [] };
        const profile = [];
        for (let i = 0; i < 8; i++) {
            const [cs, sn] = [Math.cos((2 * Math.PI * (i + 0.5)) / 8), Math.sin((2 * Math.PI * (i + 0.5)) / 8)];
            const pr = [];
            for (let t = 0.02; t < r - 0.3; t += 0.02) {
                const h = strahl(gm - t, cs, sn);
                if (!h) continue;
                const hx = x + cs * h.t;
                const hz = z + sn * h.t;
                const tg = gesetzAm(hx, hz) - (gm - t);
                const f = frag(h.T, h.u, h.v, h.w).f;
                pr.push({ t: tg, f });
                for (const k of Object.keys(kern)) if (tg >= kern[k][0] && tg <= kern[k][1]) proben[k].push(f);
            }
            profile.push(pr);
        }
        const luma = (f) => 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2];
        const stat = (L) => {
            if (!L.length) return null;
            const m = [0, 1, 2].map((k) => L.reduce((s, f) => s + f[k], 0) / L.length);
            const sd = Math.sqrt(L.reduce((s, f) => s + (luma(f) - luma(m)) ** 2, 0) / L.length);
            return { f: m.map((v) => +v.toFixed(4)), luma: +luma(m).toFixed(4), sd: +sd.toFixed(4), n: L.length };
        };
        const H = {};
        for (const k of Object.keys(proben)) H[k] = stat(proben[k]);
        // zwei Horizonte sind unterscheidbar, wenn ihr Abstand in Farbe (linear, euklidisch) das Doppelte ihres Rauschens übersteigt
        const ab = (A, B) => Math.hypot(A.f[0] - B.f[0], A.f[1] - B.f[1], A.f[2] - B.f[2]);
        const reihe = ["Ah", "Bv", "Cv", "R"];
        let unterscheidbar = H.Ah ? 1 : 0;
        const grenzen = {};
        for (let i = 1; i < 4; i++) {
            const [A, B] = [H[reihe[i - 1]], H[reihe[i]]];
            if (!A || !B) continue;
            const dist = ab(A, B);
            const ja = dist > 2 * (A.sd + B.sd) && dist > 0.004;
            if (ja) unterscheidbar++;
            // die Tiefe der Grenze je Profil: wo die Farbe den halben Weg von A nach B überschreitet
            const soll = [BP.ahM, BP.bvM, BP.cvM][i - 1];
            const dv = [0, 1, 2].map((k) => B.f[k] - A.f[k]);
            const nn = dv.reduce((s, v) => s + v * v, 0) || 1;
            const tiefen = [];
            for (const pr of profile) {
                const hit = pr.find((p) => p.t > kern[reihe[i - 1]][0] && [0, 1, 2].reduce((s, k) => s + (p.f[k] - A.f[k]) * dv[k], 0) / nn > 0.5); // prettier-ignore
                if (hit) tiefen.push(hit.t);
            }
            const tm = tiefen.length ? tiefen.reduce((s, v) => s + v, 0) / tiefen.length : NaN;
            grenzen[reihe[i - 1] + "/" + reihe[i]] = { abstand: +dist.toFixed(4), unterscheidbar: ja, tiefe: +tm.toFixed(3), soll, n: tiefen.length }; // prettier-ignore
        }
        return {
            dreieckeNah: tris.length,
            rand: {
                richtungen: ok.length,
                ringMittelM: +mitte.toFixed(3),
                ringMaxM: +Math.max(0, ...d).toFixed(3),
                abweichungMaxM: +Math.max(0, ...d.map(Math.abs)).toFixed(3),
                gesetzM: +(ok.reduce((s, e) => s + e.rg, 0) / Math.max(1, ok.length)).toFixed(3),
            },
            horizonte: H,
            unterscheidbar,
            grenzen,
        };
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_gelaende_boden]);

// ===== ATLAS · Gelaende/boden — Außen-Konstanten =====
// Die leere Edit-Liste eines Chunks ohne Edits (`_voxelEditsNah`, `_voxelEditsImKasten`): eingefroren, nie beschrieben.
AnazhRealm.KEINE_EDITS = Object.freeze([]);
// (rein) DAS POLARE GITTER EINER FORM (`_gelaendeFormRufen`): 256 Winkel × 129 Reihen um den Schlot, r = r0·(e^(j·k) − 1) bis 2 R,
// r0 = max(4 m, R/200) — dicht am Krater, weit an der Flanke (A154: Fehler der Form an der Flanke 11,8 m RMS mit grob 129² + fein
// 65² → 1,7–2,4 m, koord form-polar.cjs). Der STOFF (out[1..3]: frische Tephra, Lava, Bewuchs) fällt an jedem zweiten Knoten mit ab
// (128 × 65, in Hundertsteln) — der Grund liest ihn (gelaende-core `formStoffMisch`). Ohne Namen von außen: der Form-Werker trägt
// sie als Text (`formWerkerQuelle`). K das Gesetz der Seite, p seine Parameter, d `K.derive(p)` → { WA, N, r0, rMax, h, frisch,
// lava, bewuchs, spur, feld0 } (spur: welche der 8 Ausgänge des Felds je einen Wert trugen, der passive Zeuge)
AnazhRealm.formGitter = function formGitter(K, p, d) {
    const WA = 256, N = 129, r0 = Math.max(4, d.R / 200), rMax = 2 * d.R; // prettier-ignore
    const ws = WA / 2, ns = (N + 1) / 2; // prettier-ignore
    const kf = Math.log(rMax / r0 + 1) / (N - 1);
    const q = (v) => Math.max(0, Math.min(100, Math.round(v * 100)));
    const aus = new Float32Array(8);
    const h = new Float64Array(WA * N);
    const frisch = new Uint8Array(ws * ns), lava = new Uint8Array(ws * ns), bewuchs = new Uint8Array(ws * ns); // prettier-ignore
    const spur = new Uint8Array(8);
    const cs = Float64Array.from({ length: WA }, (_, i) => Math.cos((2 * Math.PI * i) / WA));
    const sn = Float64Array.from({ length: WA }, (_, i) => Math.sin((2 * Math.PI * i) / WA));
    for (let j = 0; j < N; j++) {
        const r = j === N - 1 ? rMax : r0 * (Math.exp(j * kf) - 1);
        for (let i = 0; i < WA; i++) {
            const o2 = K.feld(p, r * cs[i], r * sn[i], aus);
            h[j * WA + i] = o2[0];
            if (!(i & 1) && !(j & 1)) {
                const k = (j >> 1) * ws + (i >> 1);
                frisch[k] = q(o2[1]);
                lava[k] = q(o2[2]);
                bewuchs[k] = q(o2[3]);
                for (let c = 0; c < 8; c++) if (o2[c]) spur[c] = 1;
            }
        }
    }
    return { WA, N, r0, rMax, h, frisch, lava, bewuchs, spur, feld0: K.feld(p, 0, 0, aus)[0] };
};
// (rein) DIE QUELLE DES FORM-WERKERS: der Block der Seite ohne three (das Feld ist rein, die Gestalt liest three nie), ihr EINER
// Kern (`einKern` = samen-core `entwurfEinKern`) und das Gitter; Nachricht { id, w } → { id, WA, N, r0, rMax, h, … } oder
// { id, fehler } — bindung und derive im Werker wie bis hier im Hauptfaden. Bis hier hielt das Gitter den Hauptfaden am Bogen-Ort
// 1,8 s am Stück (platz8, Fund 9b14dc7a30: 33 024 Knoten zu ≈ 0,9 ms in Scheiben je 8 Reihen); Band: web.dev RAIL (Google 2015) —
// eine Aufgabe des Hauptfadens ≤ 50 ms
AnazhRealm.formWerkerQuelle = (block, namen, einKern) => {
    const T = namen.includes("T") ? "" : "\nconst T = { ...__TSL, THREE: __THREE };";
    return "const __THREE = {};\nconst __TSL = {};\n" + block + T + "\nconst __E = (" + einKern.toString() + ")({ " + namen.join(", ") + " });\n" + // prettier-ignore
        "const __gitter = " + AnazhRealm.formGitter.toString() + ";\n" + // prettier-ignore
        "self.onmessage = (ev) => { const q = ev.data; try { const p = __E.W && __E.W.bindung ? __E.W.bindung(q.w) : q.w; const a = __gitter(__E.K, p, __E.K.derive(p)); a.id = q.id; self.postMessage(a, [a.h.buffer, a.frisch.buffer, a.lava.buffer, a.bewuchs.buffer]); } catch (e) { self.postMessage({ id: q.id, fehler: String((e && e.stack) || e) }); } };\n"; // prettier-ignore
};
// DER NERV DES GITTERS (Ratsche, O(1)): die Antwort des Werkers trägt an JEDEM der WA·N Knoten eine endliche Höhe — eine Lücke der
// Übergabe (ein Puffer, der nicht ankam, ein Feld, das NaN gab) setzte ein Loch in den Grund. `nichtEndlich` zählt der Leser beim
// Runden ohnehin; Schwelle 0 (die Form ist eine Funktion: jeder Knoten hat einen Wert). → null (still) oder der Satz des Bruchs
AnazhRealm.formGitterHaelt = (n, soll, nichtEndlich) =>
    n === soll && nichtEndlich === 0
        ? null
        : `das Gitter der Form trägt ${n} von ${soll} Knoten, ${nichtEndlich} ohne endliche Höhe (Schwelle 0)`;
if (
    AnazhRealm.formGitterHaelt(33024, 33024, 0) ||
    !AnazhRealm.formGitterHaelt(33024, 33024, 1) ||
    !AnazhRealm.formGitterHaelt(0, 33024, 0)
)
    // prettier-ignore
    throw new Error("gelaende-boden.js: Selbsttest des Nervs des Gitters (formGitterHaelt)");
// DER NERV DES ERDBAU-STANDS (A16b-stillstand, `_erdbauWirkt`): ein Erdbau hebt den Stand der feinsten Stufe höchstens in den
// Chunks, die sein Kasten samt Reichweite [u0, u1] × [v0, v1] im Gitter der Spanne `span` überdeckt (Guttman 1984, R-Tree: eine
// Kasten-Anfrage trifft genau die Zellen ihres umschreibenden Rechtecks) — hebt er mehr (ein Nachbar-Ring, ein Umkreis), fällt
// jede Antwort im Flug ohne Grund und der Boden ruht nie. → null (still) oder der Satz des Bruchs.
AnazhRealm.erdbauHubHaelt = (n, u0, u1, v0, v1, span) => {
    const zellen =
        (Math.floor(u1 / span) - Math.floor(u0 / span) + 1) * (Math.floor(v1 / span) - Math.floor(v0 / span) + 1);
    if (n <= zellen) return null;
    return `der Erdbau hob ${n} Chunks der feinsten Stufe, sein Kasten überdeckt ${zellen} (Guttman 1984) — Täter gelaende-boden _erdbauWirkt`;
};
// Selbsttest: der Grund eines Hauses (4 × 5 m, Reichweite 48 m, Spanne 43,2 m) überdeckt 16 — 4 schweigt, 36 (der alte 3×3-Ring) feuert
if (AnazhRealm.erdbauHubHaelt(4, -50, 54, -50, 55, 43.2) || !AnazhRealm.erdbauHubHaelt(36, -50, 54, -50, 55, 43.2))
    throw new Error("NERV erdbauHubHaelt: der Selbsttest hält nicht");
// DER RING (`_ringWaechst`): er beginnt beim Boot mit EINEM Chunk (V18.397, Schöpfer „1 Chunk statt 9!" — ein großer
// Start-Ring von 25 Chunks fror den Boot ein; der Fern-Ring und `_softFloorWhileChunkLoading` tragen den Rand) und springt
// unter dem Ladeschirm auf den Boden des ersten Weltbilds (2 = 5×5 Chunks, `_weltbildLuecken`; auf kienspan zugleich das Ziel).
AnazhRealm.RING_RAMP_START = 0;
AnazhRealm.RING_EXIST_FLOOR = 2;
// Die Plätze des Gedächtnisses der Spalte (`_terrainColumnContextIn`, eine Zweier-Potenz): die fünf Spalten des stehenden Leibs
// überleben die Spalten, die ein Takt daneben fragt (Saat, Streu, Wiese: einige hundert verschiedene je Takt).
AnazhRealm.SPALTEN_PLAETZE = 4096;
// DIE ORT-WAHL eines Plans (K10, `_ortWahl`): Ringe um den Wunsch-Anker (`ringe` × `schrittM` = 128 m, die halbe
// Siedlungs-Zelle fachwerk `SIEDLUNG.cellM`; auf jedem Ring Orte im Abstand ≤ `schrittM`), der nächste Ort, an dem der Plan
// jedes Haus trägt (Ort-Faden `ortTraegt`, am Wirt `_ortTraegtWirt`), gewinnt. `grobM`: das Raster des ersten Urteils (die
// Wand urteilt im halben Meter). `bodenTolM`: so weit darf die Gestalt des Gewässers (gelaende-core `gewaesserForm`) den Boden des Plans
// unter einem Haus verschieben. `trasseRunden`: so oft rechnet der Export am gewählten Ort neu (`_ortMitTrasse`, siedlung.K3).
AnazhRealm.ORT_WAHL = Object.freeze({ schrittM: 16, ringe: 8, grobM: 2, bodenTolM: 0.05, trasseRunden: 6 });
// DIE LAGEN FREMDER SAATEN (`_gelaende(saat)`): so viele hält das Gedächtnis der Saat (eine Lage ist ihr Rausch-Strom, < 1 ms im
// Bau; der Fächer einer Sprosse ruft jede Saat einmal), die älteste weicht der neuen.
AnazhRealm.GELAENDE_SAATEN = 8;

// DIE BODEN-STUFEN (K51, K51-2 CDLOD) — die Stufen-Kette des Chunk-Netzes (`_voxelChunkConfig(lod)`: Schritt 1,8 · 3,6 · 7,2 ·
// 14,4 m) nach dem KASTEN-Abstand des Spielers zum Chunk-Quadrat (Chebyshev, `_voxelChunkLodFor`): `bis` die Grenze der Stufe,
// `band` ihr Übergangs-Band davor — darin wandert jeder Vertex stetig auf das Netz der nächst gröberen Stufe (`stufeZiel`,
// `_stufeGewicht`), an `bis` liegt er ganz auf ihr. Verfeinert wird unter `bis + vorlauf` (der Bau hat den Vorlauf Zeit, das
// feine Netz erscheint ganz gemorpht), vergröbert erst ab `bis + vorlauf + halt` (Hysterese). Die CDLOD-Bedingung: ein Chunk
// der Stufe L reicht bis `bis(L) + vorlauf + halt + Spanne + Saum-Zelle` — dort darf das Band von L+1 noch nicht beginnen
// (36 + 7 + 43,2 + 1,8 = 88 ≤ 100 − 12; 100 + 7 + 43,2 + 3,6 = 153,8 ≤ 388,8 − 40). Die Ring-Kette (K51: L0 bis Ring 1, L1
// Ring 2) konnte sie nie halten — ein Ring trägt zwei Spannen Abstand, der Wechsel sprang sichtbar bei 43–65 m (Gang über die
// Kante an der Mess-Wiese, Radeon: p99,9 der Luma-Änderung 17 gegen 5 im Rauschen). Stufe 0 trägt das Auge bis 24 m ganz
// (Nah-Wiese 14 m, Nah-Streu 24 m, `_bodenSichtAt`), Stufe 3 erst jenseits 388,8 m (Ring 10).
// DIE GRENZE `bis` STEHT NICHT HIER (Schöpfer 6.12.: „die lod stufen … an das auge gebunden“): sie ist die Grenze am Schirm der Zeile
// `boden` im Kern (`LOD_AUGE`, `_bodenStufeBis`), gemessen im 3D-Abstand vom Auge (`_stufeAbstand`) — bis hier hielt die Tafel
// 36 / 100 / 388,8 m im Abstand nur in XZ: aus 340 m Höhe über Daetert stand der Grund unter dem Auge in L0.
AnazhRealm.BODEN_STUFEN = Object.freeze({
    vorlauf: 3,
    halt: 4,
    stufen: Object.freeze([
        Object.freeze({ lod: 0, band: 12 }),
        Object.freeze({ lod: 1, band: 12 }),
        Object.freeze({ lod: 2, band: 40 }),
        Object.freeze({ lod: 3, band: 0 }),
    ]),
});

// LICHEN: grüne Patina auf alten/feuchten Steinen — reine Render-Schicht im
// `_bodenFarbeAt`-Mix-Stack (kein Tag). Der Worker hardkodiert diese Schwellen
// spiegelbildlich (bit-Vertrag: jede Änderung in BEIDE); die Farbe ist die Flechte der Boden-Palette.
AnazhRealm.LICHEN = Object.freeze({
    // Feuchte muss ≥ feuchteLo sein für Lichen-Wachstum (trockene Steine bleiben blank).
    feuchteLo: 0.5,
    feuchteHi: 0.9,
    // Dichte (Stein-Achse) muss ≥ dichteLo sein (kein Lichen auf Erde/Glut/Quarz).
    dichteLo: 0.5,
    dichteHi: 0.85,
    // Maximaler Mix-Anteil (sehr subtil — Lichen ist eine Tönung, kein
    // Decken-Anstrich).
    strength: 0.22,
});
// Compound-Bonus-Faktoren (SPATIAL_*_BONUS, weiter unten): multiplikativ auf die aggregierten
// Compound-Tags nach Standard-MAX, konservativ — der große Effekt entsteht aus der Kombination.
// MACRO_ANKER wohnt im Gelände-Gesetzbuch (gelaende-core.js, K09a).
// FEUCHTE (unten) — die fünfte Welt-Stimme (aus der Hydrosphäre abgeleitet, nicht Noise).
AnazhRealm.FEUCHTE = Object.freeze({
    flussReichweite: 26, // m jenseits der Fluss-Halbbreite, smoothstep-Fade
    hoeheNah: 1.5, // ≤ so hoch überm Wasserspiegel = voll feucht (Niederung)
    hoeheFern: 7, // ab so hoch überm Spiegel = trocken (der Höhen-Fade)
    hoeheGewicht: 0.85, // V6 (Look-Finale, 3): 0.6→0.85 — das FEUCHTE-DACH gehoben (breitere, sattere Niederungen → dichtere Wald-/Wiesen-Nähe); bit-identisch im Worker FEUCHTE_HOEHE_GEWICHT
    affinitaetGewicht: 0.8, // feuchte × lebendig in der Spawn-Affinität
    erdeGewicht: 0.35, // Γ1-Lesart Boden: feuchte hebt die erde-Achse beim Graben
    // Feuchte sichtbar: Vertex-Color-Mix einer dunkleren, satteren Erd-Schicht über der lebendig-Erde —
    // ein Ufer liest sich als Ufer, auch ohne Wasser im Frame. sichtbarLo/sichtbarHi = schmale, deutliche
    // Kurve (Niederungen kippen, trockener Boden bleibt earth). Bit-identisch im Worker
    // `attachFieldColors` (dort hardkodiert — jede Änderung in BEIDE).
    sichtbarLo: 0.3,
    sichtbarHi: 0.85,
});
// Der Keil der Hüllen-Form im Welt-March: die First-Kante → der Typ der Kapsel-Liste (pB.w; 0 Kasten · 1 Ellipsoid). Der
// Walm (0..1) reist im Bruchteil (Typ + 0,49 · walm), das WGSL (`sdKeil`) schneidet die zwei Stirnen mit der Dach-Neigung.
AnazhRealm.HUELLE_KEIL_TYP = Object.freeze({ "+z": 2, "-z": 3, "+x": 4, "-x": 5 });
// Die Codes des gepackten Hüllen-Speichers (`_huellePacken`, `_huelleLauf`): Art · Rolle · First je Index.
AnazhRealm.HUELLE_ART = Object.freeze(["box", "keil", "kapsel"]);
AnazhRealm.HUELLE_ROLLE = Object.freeze(["fest", "sicht", "wurf", "beide", "strahl"]);
AnazhRealm.HUELLE_FIRST = Object.freeze(Object.keys(AnazhRealm.HUELLE_KEIL_TYP));

// === Der emotionale Kern — das ABENTEUER GRADUIERT ===
// Die explore-Magnitude emergiert aus NEUHEIT (erste Begegnung mit einer Region,
// `state.visitedRegions`), DISTANZ vom Ursprung und KÜHNHEIT (in eine karge/glut-Aura wagen, via
// auraAt). Die Appraisal wertet das Ziel, dies den Akt des Wagens.
AnazhRealm.EXPLORE = Object.freeze({
    base: 0.3, // der Grund-Beitrag jedes Chunk-Wechsels
    noveltyNew: 0.7, // erste Begegnung mit einer Region → starkes Staunen
    noveltyRevisit: 0.05, // Wiederkehr → kaum (du kennst den Ort)
    distScale: 600, // m — die Distanz vom Ursprung, ab der das Reisen episch wird
    distWeight: 0.4, // der Distanz-Beitrag (geklemmt auf 1× distWeight)
    boldWeight: 0.5, // die Kühnheit (karge/glut-Aura) als Mut-Beitrag
    min: 0.3,
    max: 1.8, // ein neuer, ferner, karger Wagnis bewegt ~6× ein vertrautes Pendeln
    maxRegions: 4000, // die visitedRegions-Map bounded halten
    pruneRegions: 1000, // beim Überlauf die ältesten Regionen vergessen
});
// DER HALTER DER HYDRO-KACHELN (`_ensureHydroTilesAround` → `_hydroGehalten`): eine Kachel bleibt `fristMs` nach der letzten
// Frage nach ihr stehen (ein Wartender fragt je 50 ms, ein ferner Leser der Siedlung je Runde nach der Antwort des Fadens);
// mehr als `decke` gehaltene Kacheln brechen laut (ein Kasten ± 2 048 m trägt höchstens 9 Kacheln).
AnazhRealm.HYDRO_HALTER = Object.freeze({ fristMs: 20000, decke: 64 });
// DER SPRUNG DER HANG-UHR (rein, O(1)): "" oder der Grund — die Welt-Uhr ging seit dem letzten Takt `vor` zurück oder weiter als
// EIN Wetter-Zug `zugS` (dieselbe Schwelle wie der Sprung des Regens, bild-himmel `_tickRain`); `vor` null ist der erste Takt
AnazhRealm.hangUhrSprung = function (vor, jetzt, zugS) {
    if (vor == null || !Number.isFinite(vor)) return "";
    if (jetzt < vor) return `Uhr zurück ${vor.toFixed(0)} → ${jetzt.toFixed(0)} s`;
    if (jetzt - vor > zugS) return `Uhr vor um ${(jetzt - vor).toFixed(0)} s über ${zugS} s`;
    return "";
};
// DER NERV AM ABGANG (rein, O(1)): "" oder der Riss — eine Zelle geht nur aus einem Schritt ab, der in der stetigen Uhr ihres Stands
// `Z` begann (`c.vor` ≥ `Z.seit`), unter dem Kern `G`, unter dem der Stand entstand
AnazhRealm.hangAbgangHaelt = function (c, Z, G) {
    if (Z.kern !== G) return "der Kern des Geländes tauschte unter dem Stand";
    if (!(c.vor >= Z.seit)) return `Schritt ab ${c.vor} vor der stetigen Uhr seit ${Z.seit}`;
    return "";
};
// DER SELBSTTEST DES SPRUNGS (rein, Millisekunden): die Uhr stetig, zurück, über einen Zug; der Nerv still am stetigen Schritt und
// feuernd am getauschten Kern und am Schritt aus der Zeit vor dem Stand → [Fehler]
AnazhRealm._hangSprungSelbsttest = function () {
    const f = [];
    const S = AnazhRealm.hangUhrSprung;
    if (S(null, 50, 120) || S(100, 100, 120) || S(100, 220, 120)) f.push("Sprung an stetiger Uhr");
    if (!S(100, 99, 120)) f.push("Uhr zurück still");
    if (!S(100, 221, 120)) f.push("Uhr über einen Zug still");
    const G = {};
    const Z = { kern: G, seit: 1000 };
    const N = AnazhRealm.hangAbgangHaelt;
    if (N({ vor: 1000 }, Z, G) || N({ vor: 1500 }, Z, G)) f.push("Nerv feuert am stetigen Schritt");
    if (!N({ vor: 1500 }, Z, {})) f.push("Nerv still am getauschten Kern");
    if (!N({ vor: 999 }, Z, G) || !N({}, Z, G)) f.push("Nerv still am Schritt vor dem Stand");
    return f;
};
// DIE NAHT DES ABSCHIEDS (`_erdbauAbschiedTakt`): je Präfix eines Erdbau-Schlüssels aus dem Gesetz die Methode des Buchs, das ihn
// hergibt — (Schlüssel, Spieler) → ob er fiel; das Buch urteilt an seinem Anker, ein Nein fragt im nächsten Takt neu. Ein Buch,
// das Erdbau aus dem Gesetz legt, hängt sich hier mit EINER Zeile ein. Es bleiben, was ein Akt legte (Abweichung): `haus:` (das
// gesetzte Haus), `alt:` (der Boden-Umzug), `trasse:` (die gelegte Trasse, `worldMeta.trassen` reist) und der Ort der Geburt
// (`genesis:`, EINER je Welt).
AnazhRealm.ERDBAU_ABSCHIED = Object.freeze({
    gibHer: Object.freeze({
        ort: "_ortGibtHer", // siedlung-ort: der Vorrat lässt seinen Grund, der wache Ort schläft (`_ortFaellt`)
        flur: "_ferneBankGibtHer", // siedlung-wege: die Bänke des gemeldeten Orts (`_ferneBankFaellt`)
    }),
});
