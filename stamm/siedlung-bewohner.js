class AnazhRealm_siedlung_bewohner {
    // ===== ATLAS · Siedlung/bewohner — Bewohner · Tag · Wege · Tür · Kamin-Rauch =====
    // ═══ KAMIN-RAUCH ═══
    // Quellen aus Settlement-Einträgen mit rauchQuelle; Lab-Partikel (matte Box) wenn THREE+scene da,
    // sonst Quellen-Liste + einmaliger Log/Flugschreiber-Stempel. Invariante: Rauch ⟺ chimney.
    // Haus-Türen: _tickHausTueren dreht nahe Häuser (< 40 m) durch DENSELBEN _tickTorFluegel.
    _updateDorfRauch(dt) {
        // RAUCH_VIS.host = "weich": das Steigen und Vergehen des Labors (RAUCH_GESETZ), gezeichnet vom EINEN Rauch-Bild der Welt
        const st = this.state;
        if (!st) return;
        let dr = st.dorfRauch;
        if (!dr || typeof dr !== "object") {
            dr = st.dorfRauch = { quellen: [], teilchen: [] };
        }
        if (!Array.isArray(dr.quellen)) dr.quellen = [];
        if (!Array.isArray(dr.teilchen)) dr.teilchen = [];
        // Quellen neu aus Architectures mit rauchQuelle (world tip = origin + φ-rotate).
        // WAS STEHT, KOSTET NICHTS (takt 17, Gebot 7): die Kamine stehen — ihre Spitzen rechnen neu, wenn das Verzeichnis eine neue
        // Liste gibt (`_blockerMit`: dieselbe Liste, bis ein Kamin kommt oder geht) oder ein Bau sich regt (`_bauRegung`). Bis hier
        // baute jeder Takt die Spitzen aller Kamine neu: Markt Daetert 155 Kamine, zwei Takte je Bild.
        const archs = Array.isArray(st.architectures) ? this._blockerMit("rauch") : null;
        const bauR = this._bauRegung | 0;
        if (dr._archs === archs && dr._bauR === bauR && archs) return this._dorfRauchTakt(st, dr, dr.quellen, dt);
        [dr._archs, dr._bauR] = [archs, bauR];
        const quellen = [];
        // die Kamine aus dem Verzeichnis (`_blockerMit("rauch")`, in der Ordnung des Bestands) — vorher je Frame jeder Eintrag
        if (archs) {
            for (let i = 0; i < archs.length; i++) {
                const e = archs[i];
                if (!e || !e.position) continue;
                const tip =
                    (e.userData && e.userData.rauchQuelle) ||
                    (e.chimney && Number.isFinite(e.chimney.x) ? e.chimney : null);
                if (!tip || !Number.isFinite(tip.x) || !Number.isFinite(tip.y) || !Number.isFinite(tip.z)) continue;
                const phi = Number.isFinite(e.rotationY) ? e.rotationY : 0;
                const c = Math.cos(phi);
                const s = Math.sin(phi);
                const ox = e.position.x || 0;
                const oz = e.position.z || 0;
                // Mesh-Fuß = position.y − 0.5 (spawnArchitecture-Kalibrierung); Lab y=0.
                const oy = (Number.isFinite(e.position.y) ? e.position.y : 0) - 0.5;
                quellen.push({
                    id: e.id,
                    x: ox + tip.x * c + tip.z * s,
                    y: oy + tip.y,
                    z: oz - tip.x * s + tip.z * c,
                });
            }
        }
        dr.quellen = quellen;
        if (quellen.length && !this._dorfRauchLogged) {
            this._dorfRauchLogged = true;
            try {
                this.log(`KAMIN-RAUCH: ${quellen.length} Quelle(n) live (chimney→rauchQuelle)`, "INFO");
            } catch (_e) {
                /* log optional */
            }
            try {
                const fr = st.flightRecorder;
                if (fr && typeof fr === "object") {
                    fr.rauchQuellen = quellen.length;
                    fr.rauchStamp = Date.now();
                }
            } catch (_e2) {
                /* flight recorder optional */
            }
        }
        return this._dorfRauchTakt(st, dr, quellen, dt);
    }
    // DER RAUCH JE BILD (`_updateDorfRauch` reicht die stehenden Quellen): Wurf, Steigen, Wind und Bild der Teilchen
    _dorfRauchTakt(st, dr, quellen, dt) {
        const scene = st.scene;
        if (typeof THREE === "undefined" || !scene) {
            // Residual renderer: Quellen stehen; kein Mesh-Pfad (headless / no THREE).
            dr.teilchen.length = 0;
            return;
        }
        // Das Rauch-Gesetz wohnt im fachwerk-Gesetzbuch (EINE Quelle für Lab
        // und Welt) — fail-closed wie jeder Kern-Leser, kein Literal-Zwilling.
        const G =
            AnazhRealm.Gesetz("fachwerk:RAUCH_GESETZ", null) || AnazhRealm._kernPflichtBruch("fachwerk:RAUCH_GESETZ");
        // DER RAUCH JE KAMIN (w12-brand-rauch): das Labor zeigt EIN Haus — RAUCH_GESETZ trägt sein Steigen, Streuen, Wachsen und
        // Vergehen je Bild bei `RAUCH_BILD.labHz` und `maxTeilchen` je Kamin. Die Welt rechnet es in der Zeit (f = dt × labHz Bilder
        // des Labors: dasselbe Gefühl bei jeder Bildrate — bis w12-brand-rauch stieg der Rauch an der Radeon mit 120 Hz doppelt so
        // schnell) und gibt es den `kamine` Kaminen nächst dem Auge binnen `kamineM` (die Kosten trägt der Schirm) — bis dahin teilten
        // sich alle Kamine der Welt die 26 Teilchen eines Hauses (das Dorf der Mess-Orte, 34 Kamine: an keinem stand Rauch).
        // Ein Teilchen ist Daten (Lage, Größe, Deckkraft, Kamin, Same); ohne Quelle entsteht keins, die lebenden steigen weiter.
        const W = AnazhRealm.RAUCH_BILD;
        const auge = this._lodAuge(); // das EINE Auge der Stufen
        // (die nächsten Kamine wählt das Auge neu, wenn es einen Meter ging oder die Quellen wechselten — bis hier je Bild über
        // jeden Kamin der Welt, Markt Daetert 155, mit Feld, Filter und Sortierung)
        const neuWahl = !auge || dr._nahQ !== quellen || (auge.x - dr._nahX) ** 2 + (auge.z - dr._nahZ) ** 2 > 1;
        if (neuWahl)
            [dr._nahQ, dr._nahX, dr._nahZ, dr._nah] = [quellen, auge ? auge.x : NaN, auge ? auge.z : NaN, auge ? quellen.map((q) => [Math.hypot(q.x - auge.x, q.z - auge.z), q]).filter(([d]) => d <= W.kamineM).sort((a, b) => a[0] - b[0]).slice(0, W.kamine) : []]; // prettier-ignore
        const nah = dr._nah;
        const s = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
        const f = s * W.labHz;
        const je = this._rauchJeKamin || (this._rauchJeKamin = new Map());
        je.clear();
        for (const t of dr.teilchen) je.set(t.q, (je.get(t.q) || 0) + 1);
        const p = 1 - Math.pow(1 - G.spawnChance, f);
        // DER WURF DES RAUCHS (w28-funktion-welt): EIN Strom je Kamin und Takt, das Wechselnde vorn (hinten: Gleichschritt ×1,45)
        const uhr = `${Math.round((st.spielZeit || 0) * 1000)}:${AnazhRealm._saatJe(this)}-rauch`;
        for (const [, qq] of nah) {
            const w = this._streamRng(`${Math.round(qq.x * 10)},${Math.round(qq.z * 10)}:${uhr}`);
            if ((je.get(qq.id) || 0) < G.maxTeilchen && w() < p)
                dr.teilchen.push({
                    x: qq.x,
                    y: qq.y,
                    z: qq.z,
                    kx: qq.x, // der Kamin: dort fragt der Rauch das Feld (`feldAm`)
                    kz: qq.z,
                    g: this._terrainMacroSurfaceY(qq.x, qq.z, false), // der Grund unter dem Kamin: die Höhe des Teilchens über ihm
                    s: 1,
                    vy: G.vyBase + w() * G.vyRange,
                    dx: (w() - 0.5) * G.dxSpread,
                    a: G.a0,
                    q: qq.id,
                });
        }
        // DER RAUCH DES FEUERS ZIEHT MIT DEM EINEN WIND (`_windAt` am Kamin, `_rauchWindAt` in seiner Höhe über dem Grund des
        // Kamins, die Bild-Uhr) in m/s × dt windab, in EIN Objekt (`aus`, w27-takt-gc); die Phase der Böe EINMAL je Ruf (takt-schirm-1).
        // Es liest die ANTWORT, nie das Objekt (ein Leser, der den Wind umhüllt, gate:kopplung F3 „×0", gibt eine eigene)
        // DAS FELD JE KAMIN (CPU-Takt): das Wetter-Feld fragt der Rauch EINMAL je Kamin und Bild an seinem Kamin (`kx`, `kz` — der
        // Ort, an dem das Teilchen entstand), nie je Teilchen: die Kosten tragen die Kamine am Auge (`RAUCH_BILD.kamine`), nie die
        // Teilchen. DER WIND JE KAMIN (bewohner23, Gebot 7): ebenso der Wind am Boden (`_windAt`: Richtung, Feld, Form, Gasse, Böe)
        // — einmal je Kamin und Bild an seinem Kamin, jedes Teilchen liest ihn in seiner Höhe (`_rauchWindAt`). Bis hier fragte jedes
        // der bis zu 208 Teilchen den Wind an seinem Ort, die Gasse über jedes Netz der Siedlungen: am Markt Daetert 4496 7.12.
        // das Glied des Rauchs 1,8–1,9 ms je Bild, das größte des Buchs. Ein Teilchen lebt ≈ 2,5 s und zieht ≈ 10 m: die Böe
        // (λ ≈ 164 m, WIND_BOE) wandert dort um ≤ 0,38 rad, die Form trägt Zellen von 16 m — der Kamin spricht für seinen Rauch.
        const felder = this._rauchFelder || (this._rauchFelder = new Map());
        if (felder.size > 4 * W.kamine) felder.clear();
        // ein Teilchen, das vor dem Feld je Kamin entstand (heißer Tausch, ein Stand aus der Ablage), trägt kein `kx`: es nimmt den
        // Ort seines Kamins aus den Quellen dieses Bilds (`q` = die Id des Kamins); steht sein Kamin nicht mehr, ist sein Ort der Ort
        // des Teilchens (das Feld dort, wie bis zum Feld je Kamin)
        let jeId = null;
        const windAm = (T2, phase) => {
            if (T2.kx === undefined) {
                jeId = jeId || new Map(quellen.map((qq) => [qq.id, qq]));
                const qq = jeId.get(T2.q);
                [T2.kx, T2.kz] = qq ? [qq.x, qq.z] : [T2.x, T2.z];
            }
            let e = felder.get(T2.q);
            // (ein Eintrag ohne Wind stammt vom Buch vor dem Wind je Kamin — der heiße Tausch erbt die Karte: er wird neu, nie
            // gelesen. Bis hier gab er `undefined` als Wind, und `_rauchWindAt` fragte für jedes Teilchen den ganzen Wind samt
            // Feld und Böe an seinem Ort: am Markt Daetert 4496 7.12. nach der Landung 1,07 → 7,89 ms je Bild)
            if (!e || !e.w) felder.set(T2.q, (e = { t: NaN, x: NaN, z: NaN, f: {}, w: {} }));
            if (e.t !== tb || e.x !== T2.kx || e.z !== T2.kz) {
                [e.t, e.x, e.z] = [tb, T2.kx, T2.kz];
                this._wetterFeldAm(T2.kx, T2.kz, Number.isFinite(tb) ? tb : 0, e.f, false);
                this._windAt(T2.kx, T2.kz, tb, e.w, phase(), e.f); // am Boden des Kamins
            }
            return e.w;
        };
        const aus = this._rauchWind || (this._rauchWind = {});
        const tb = this._bildZeit;
        let ph = null;
        const phase = () => (ph ??= this._boePhase(Number.isFinite(tb) ? tb : 0)); // (die Phase der Böe EINMAL je Ruf)
        for (let k = dr.teilchen.length - 1; k >= 0; k--) {
            const T2 = dr.teilchen[k];
            const g = windAm(T2, phase); // am Boden seines Kamins
            const w = this._rauchWindAt(T2.x, T2.z, this._bildZeit, T2.y - T2.g, g, aus); // der Wind in seiner Höhe
            T2.y += T2.vy * f;
            T2.x += T2.dx * f + w.x * w.ms * s;
            T2.z += w.z * w.ms * s;
            [T2.zx, T2.zy, T2.zz] = [T2.dx * W.labHz + w.x * w.ms, T2.vy * W.labHz, w.z * w.ms]; // sein Zug in m/s
            T2.a -= G.fade * f;
            T2.s *= Math.pow(G.scaleMul, f);
            if (T2.a <= G.aKill) dr.teilchen.splice(k, 1);
        }
        this._rauchZeichnen(
            G,
            dr.teilchen,
            "dorfRauchSatz",
            G.maxTeilchen * W.kamine,
            (G.vyBase + G.vyRange / 2) * W.labHz
        );
    }

    // DAS EINE RAUCH-BILD (w12-brand-rauch): Kamin (`dorfRauchSatz`, RAUCH_GESETZ des Labors) und Fahne des Brands
    // (`brandRauchSatz`, BRAND.bild.rauch) zeichnen dasselbe Gesetz — je Satz EINE Instanz-Senke, je Teilchen eine Fläche
    // quer zur Sicht (`_rauchStoff`), ihr Radius G.size × s, ihr Ort, und im Attribut `aRauch` (je Instanz): seine Deckung a
    // im Kern (der Stoff liest sie als optische Dicke τ = −ln(1 − a), Beer-Lambert: Dichte × Weg, dünn am Rand), sein
    // Radius in Metern (der Saum gegen die Tiefe und gegen das Auge) und sein Alter als Weg der Ausdünnung von a0 bis
    // aKill; im Attribut `aZug` sein Zug (die Richtung seiner Geschwindigkeit × Streckung, `RAUCH_BILD.zug`: jedes Teilchen
    // trägt `zx, zy, zz` in m/s). `steigMs` ist das Steigen der Quelle (das Muster der Fahne steigt mit ihr). Bis w12-brand-rauch zeichnete der Kamin die Kiste des Labors und die Fahne facettierte Ikosaeder (fast deckend
    // braun, Kugelketten in der Luft, eine Kugelreihe am Boden). Gleichfarbige Teilchen mischen ohne Tiefen-Schreiben fast
    // unabhängig von der Reihenfolge — ohne Sortierung.
    _rauchZeichnen(G, teilchen, satz, kap, steigMs) {
        const st = this.state;
        let R = st[satz];
        if ((!R && !teilchen.length) || typeof THREE === "undefined" || !st.scene) return; // kein Rauch, kein Mesh
        if (!R || R.cap < kap) {
            if (R) {
                if (R.mesh.parent) R.mesh.parent.remove(R.mesh);
                this._instanzAbschied(R.mesh); // die Instanz-Puffer verlassen die GPU (W6, r184s Register)
                R.geo.dispose();
                R.mat.dispose();
            }
            const cap = kap;
            const geo = new THREE.PlaneGeometry(2, 2);
            const daten = new THREE.InstancedBufferAttribute(new Float32Array(3 * cap), 3);
            geo.setAttribute("aRauch", daten);
            const zug = new THREE.InstancedBufferAttribute(new Float32Array(3 * cap), 3);
            geo.setAttribute("aZug", zug);
            const uZeit = THREE.TSL.uniform(0);
            const mat = this._rauchStoff(G, uZeit, steigMs);
            this._leuchtStoff(mat, null); // der Rauch streut das Licht des Feuers (K11, der Licht-Pool)
            const mesh = AnazhRealm._instanzMesh(geo, mat, cap);
            mesh.name = mat.name = G.name || "dorf-rauch"; // der Stoff trägt den Namen seiner Art (A143b)
            mesh.userData.inventar = G.inventar || mesh.name; // Identitäts-Stempel (gate:asset-inventory: Welt-Substanz)
            mesh.castShadow = false;
            mesh.receiveShadow = false;
            AnazhRealm._instanzZahl(mesh, 0);
            st.scene.add(mesh);
            R = st[satz] = { mesh, geo, mat, daten, zug, cap, uZeit };
        }
        // je Teilchen nur Radius und Ort in seine Matrix (die Senke beginnt mit Einheits-Matrizen, die übrigen Glieder bleiben 0)
        const n = Math.min(teilchen.length, R.cap);
        const [M, d, z, weg] = [
            R.mesh.instanceMatrix.array,
            R.daten.array,
            R.zug.array,
            Math.max(1e-6, G.a0 - G.aKill),
        ];
        const [zugS, zugMax] = AnazhRealm.RAUCH_BILD.zug;
        for (let k = 0; k < n; k++) {
            const t = teilchen[k];
            const r = G.size * t.s;
            const [o, i] = [16 * k, 3 * k];
            M[o] = M[o + 5] = M[o + 10] = d[i + 1] = r;
            M[o + 12] = t.x;
            M[o + 13] = t.y;
            M[o + 14] = t.z;
            d[i] = t.a;
            d[i + 2] = Math.min(1, Math.max(0, (G.a0 - t.a) / weg));
            // die Streckung längs seines Zugs: der Weg von `zug[0]` Sekunden je Radius, höchstens `zug[1]`
            const v = Math.hypot(t.zx, t.zy, t.zz);
            const e = v > 0 ? Math.min(zugMax, (v * zugS) / r) / v : 0;
            [z[i], z[i + 1], z[i + 2]] = [t.zx * e, t.zy * e, t.zz * e];
        }
        AnazhRealm._instanzZahl(R.mesh, n);
        R.uZeit.value = this._bildZeit || 0;
        if (n > 0) {
            R.mesh.instanceMatrix.needsUpdate = true;
            R.daten.needsUpdate = true;
            R.zug.needsUpdate = true;
            R.mesh.boundingSphere = null; // die Teilchen steigen: die Hülle folgt (three cullt die Wolke als Ganzes)
        }
    }

    // DER STOFF DES RAUCH-BILDS (`_rauchZeichnen`, RAUCH_BILD): die Fläche steht in den Achsen der Kamera (ihre Ecken ±1 längs
    // rechts und oben, `cameraWorldMatrix`; die Instanz trägt Radius und Ort — r184 rechnet den positionNode vor der Instanz,
    // Lehre 22), längs des Zugs gestreckt. Ihre Dicke fällt zum Rand wie die Sehne einer weichen Kugel, (1 − ρ²)^profil, vom
    // Rausch-Gesetz zerfasert — zwei Oktaven des EINEN Rausch-Atlas im Raum der WELT, mit der Fahne steigend (`rausch`: Skala je
    // Größe, Hub jung/alt, Anteil des Steigens): bis w28-rauch-bild trug jeder Ballen sein eigenes Muster um seinen Samen und
    // stand als Scheibe für sich. Die Deckung ist 1 − exp(−τ · Dicke) (Beer-Lambert) mal dem Saum gegen die Tiefe
    // (`_tiefenSaum`, `saum` × Radius: kein Schnitt an Gras und Boden) und gegen das Auge (`nah` × Radius). Das Licht ist das
    // der Welt — Sonne, Himmel und Licht-Pool auf rau-Standard (Albedo G.color) —, die Normale die eines Ballens
    // (`woelbung`): seine Unterseite sieht hinab ins Feuer, die Oberseite in den Himmel.
    _rauchStoff(G, uZeit, steigMs) {
        const T = THREE.TSL;
        const W = AnazhRealm.RAUCH_BILD;
        if (!(steigMs > 0)) throw new Error("_rauchStoff: der Rauch ohne Steigen (m/s) trägt kein Muster");
        const mat = new THREE.MeshStandardNodeMaterial({
            color: G.color,
            transparent: true,
            depthWrite: false,
            roughness: 1,
            metalness: 0,
        });
        const D = T.attribute("aRauch", "vec3");
        // die Dicke im Kern τ = −ln(1 − a) je Teilchen (im Vertex; die Deckung a höchstens `deckMax`)
        const tau = T.varying(T.float(1).sub(D.x.clamp(0, W.deckMax)).log().negate());
        // DER BALLEN IST LÄNGS SEINES ZUGS GESTRECKT (`aZug`: seine Richtung × Streckung, im Blick auf die Fläche gelegt —
        // längs des Blicks bleibt er rund): aufeinander folgende Ballen einer Quelle schließen zur Fahne
        // — er wird dabei schmaler (`schmal`: längs × (1 + m)^(1 − schmal), quer ÷ (1 + m)^schmal, m die Streckung im Blick):
        // der Schirm zahlt die Fahne nicht mit der vollen Fläche der Streckung
        const zv = T.cameraViewMatrix.mul(T.vec4(T.attribute("aZug", "vec3"), 0)).xy;
        const m = zv.length();
        const ecke = T.positionGeometry.xy;
        const flach = T.cameraWorldMatrix.mul(
            T.vec4(ecke.add(zv.mul(ecke.dot(zv).div(m.max(1e-4)))).div(m.add(1).pow(W.schmal)), 0, 0)
        ).xyz;
        mat.positionNode = flach;
        const naht = this._weltNaht(T);
        const lage = T.varying(naht.anker.add(flach.mul(naht.skala)));
        const q = T.uv().mul(2).sub(1);
        const ra = this._rauschAtlas();
        const [skala, hub, zug] = W.rausch;
        // das Muster steht in der WELT und steigt mit der Fahne (`steigMs` × `zug`): zwei Ballen, die sich decken, lesen an
        // derselben Stelle dasselbe Rauschen — ihre Löcher und Wülste gehen ineinander über, die Fahne ist EIN Körper.
        // EIN PROGRAMM FÜR JEDEN SATZ (druckwelle-bild): das Steigen der Quelle und die Skala des Musters je Größe sind
        // Uniformen des Satzes, keine Zahlen im Shader-Text — r184 schlüsselt Programm und Pipeline am Text
        // (`Pipelines.getForRender`), Kamin, Fahne und Staub der Druckwelle zeichnen mit DEMSELBEN Programm. Bis dahin baute
        // jeder Satz sein eigenes Fragment-Programm (gate:post-kette (k5): f114 · f115 · f116). Das erste Bild eines Satzes
        // hält dennoch: sein Ruck ist der Knoten-Bau beim Eintritt der Senke (GTX 1050, Mess-Wiese: Fahne 71 ms, Staub 132 ms
        // CPU; mit EINEM geteilten Stoff baut die Arena beim Eintritt des zweiten Glieds neu, 110 ms) — nicht das Programm.
        const [uSteig, uSkala] = [T.uniform(steigMs * zug), T.uniform(skala / G.size)];
        const p = lage.sub(T.vec3(0, uZeit.mul(uSteig), 0)).mul(uSkala);
        // die grobe Oktave im Raum (6 Texel), die feine als Ebene der Welt (x + z | y, 2 Texel)
        const rausch = ra
            .raum(p)
            .add(ra.ebene(T.vec2(p.x.add(p.z), p.y).mul(2.03).add(T.vec2(17.1, 5.3)), 7, "y").mul(0.5));
        const faser = T.float(1).add(rausch.mul(D.z.mul(hub[1] - hub[0]).add(hub[0])));
        const rr = q.dot(q);
        const dicke = T.float(1).sub(rr).max(0).pow(W.profil).mul(faser.max(0));
        mat.opacityNode = T.float(1)
            .sub(T.exp(tau.mul(dicke).negate()))
            .mul(this._tiefenSaum(D.y.mul(W.saum)))
            // und gegen das Auge: ein Ballen, in dem das Auge steht, läuft aus statt den Schirm zu verhängen (`nah` × Radius)
            .mul(T.positionView.z.negate().div(D.y.mul(W.nah)).clamp(0, 1));
        // die Normale der Kugel im Blick: die Unterseite des Ballens sieht hinab (das Feuer leuchtet sie an), die Oberseite
        // in den Himmel (nachts dunkel, am Tag in der Sonne)
        mat.normalNode = T.vec3(q.mul(W.woelbung), T.float(1).sub(rr).max(0.02)).normalize();
        // jung dicht und dunkel (Ruß im Kern der Fahne), mit dem Alter heller: die Albedo × mix(dunkel, 1, Alter)
        mat.colorNode = T.vec4(T.materialColor.mul(T.mix(T.float(W.dunkel), T.float(1), D.z)), 1);
        return mat;
    }

    // ═══ DIE BEWOHNER (Meisterkarte mensch.K1): der Plan des Fachwerk-Studios wird Leib ═══
    // Jede Siedlung meldet sich, wo ihr Erlebnis steht (`_spawnSettlementErlebnis`: der Akt, der Dorf-Zug, der Wege-Rebuild nach
    // dem Reload — die EINE Stelle, an der die Welt eine Siedlung je Sitzung kennt). Ihre Bewohner sind eine FUNKTION des Plans
    // und keine Save-Byte: je stehendem Haus so viele, wie das Gesetzbuch nennt (fachwerk-core `leuteVon`), jeder aus dem
    // Genom-Roller (`_rollGenome`, Same „Plan:Haus:Person") und einer der Gestalten seiner Siedlung (`_bewohnerGestalten`); der
    // Leib ist der EINE Mensch-Bau (`_buildHumanGroup`: Mensch-Ofen, Gelenk-Gestalt mit Grobstufe, Rig) wie Spieler und
    // Mitspieler. Ihr Budget ist der Plan (Σ leute), nie der Tier-Deckel `maxCreatures`.
    // DER ORT KENNT SEINE NACHBARN (Karte 2 mensch.kultur.sprache#1): erwacht ein Ort (sein Erlebnis steht), meldet er
    // jeden Ort des Gesetzes binnen der Reichweite des Wegenetzes (`WEGENETZ.maxM`: so nah sind zwei Orte Nachbarn) — die Zelle
    // (`_autoSettlementCellInfo` an ihrer Stelle `_zellOrt`, ohne die Zelle im Reich eines Worts, `_wortOrtVerdraengt`) oder das
    // Gedächtnis eines Orts (`settlementCells`, `_ortDp`) — mit dem Plan seines Exports (Region, Name, Häuser; im Faden, Lehre 14):
    // ein gemeldeter Ort trägt Plan und Namen, keine Leiber, keinen Weg und keinen Wind, bis er selbst erwacht (dann trägt er den
    // Plan seines Erlebnisses). Die Welt ist eine Funktion: der Nachbar steht im Gesetz, ehe sein Erlebnis lädt. Das Band: in der
    // dichtesten Sprachlandschaft der Erde spricht fast jedes Dorf seine eigene Sprache (Ethnologue 2024, Papua-Neuguinea: 839 Sprachen
    // auf 462 840 km², eine je 552 km², die meisten unter 1 000 Sprechern um ein Dorf oder wenige Weiler) — die Welt würfelt die
    // Region je Ort (fachwerk `regionImKlima`), der nächste Nachbar ist darum die nächste Sprache. Bis hier kannte die Welt nur, was
    // geladen war: an stadt-voll eine Stadt, eine Saat der Namen (die Station: „Saaten der Namen 1 verfehlt ≥ 2“).
    _bewohnerMelden(plan, origin, key) {
        if (!plan || !Array.isArray(plan.slots) || !origin || !key) return;
        const B = this._bewohnerSiedlungen || (this._bewohnerSiedlungen = new Map());
        const S0 = B.get(key);
        if (S0 && !S0.gemeldet) return;
        // (die Kachel, die schlief, `_kachelSchlafTakt`, erwacht wie ein gemeldeter Nachbar)
        const wach = { gemeldet: false, schlaeft: false, netz: null, netzGrund: null };
        if (S0) Object.assign(S0, { plan, ox: origin.x, oz: origin.z }, wach);
        else B.set(key, { key, plan, ox: origin.x, oz: origin.z, liste: null, gestalten: null, wirt: this });
        const SG = AnazhRealm._siedlungGesetz();
        if (!SG) return;
        const [welt, maxM] = [this.state, AnazhRealm.WEGENETZ.maxM];
        const [cx, cz, R] = [
            Math.floor(origin.x / SG.cellM),
            Math.floor(origin.z / SG.cellM),
            Math.ceil(maxM / SG.cellM) + 1,
        ];
        const melde = (k, dp, ort) => {
            if (B.has(k) || Math.hypot(ort.x - origin.x, ort.z - origin.z) > maxM) return;
            this._ortMelden(k, dp, ort, `der Nachbar ${k} von ${key}`);
        };
        const nachbarn = (runde) => {
            if (this.state !== welt || this._bewohnerSiedlungen !== B) return;
            const cells = (welt.worldMeta && welt.worldMeta.settlementCells) || {};
            for (const k in cells) {
                const c = cells[k];
                if (
                    c &&
                    typeof c === "object" &&
                    Number.isFinite(c.x) &&
                    Number.isFinite(c.z) &&
                    Number.isFinite(c.seed)
                )
                    melde(k, this._ortDp(k, c), c); // der Eingang des Gedächtnisses wie `_dorfAkt`
            }
            let offen = false;
            const warten = [];
            for (let dz = -R; dz <= R; dz++)
                for (let dx = -R; dx <= R; dx++) {
                    const k = cx + dx + "," + (cz + dz);
                    if (B.has(k) || cells[k] || (this._autoSettlementRejected && this._autoSettlementRejected.has(k)))
                        continue;
                    const info = this._autoSettlementCellInfo(cx + dx, cz + dz);
                    // die Stelle liegt in ihrer Zelle: ein Zellpunkt jenseits der Reichweite und einer Zelle bestellt kein Wasser
                    if (!info || Math.hypot(info.x - origin.x, info.z - origin.z) > maxM + SG.cellM || this._wortOrtVerdraengt(info)) continue; // prettier-ignore
                    const o = this._zellOrt(k, warten); // undefined: das Wasser der Stelle ist bestellt
                    if (o === undefined) offen = true;
                    else if (o) melde(k, { seed: info.seed, nH: info.nH, ...this._zellEingang(k, info.seed), ort: { x: o.x, z: o.z } }, o); // prettier-ignore
                }
            // eine offene Stelle wartet auf ihr Wasser und fragt neu (wie `_wegenetzAnschluss`)
            if (offen && runde < 8)
                Promise.all(warten).then(() => nachbarn(runde + 1)); // nur das Wasser der eigenen Stellen (B1d)
            else if (offen) this._bruchMelden(`ORT: die Nachbarn von ${key} bleiben offen — ihr Wasser kam nicht`);
        };
        nachbarn(0);
    }

    // ═══ DER LEBENSLAUF (bewohner-satz): der Satz des Bewohners ist eine FUNKTION seines Samens ═══
    // Lebenslauf(Orts-Same, Bewohner-Index, Jahr): wer er ist (sein Name in der Sprache seines Orts, seine Familie — der Haushalt
    // seines Hauses), wen er kennt (die Sympathie-Gruppe), was er kann (die Übung in drei Künsten), wohin er will (das Ziel über
    // Jahre), ob er an diesem Tag krank ist, welche Waffe er als Wache trägt. KEIN Feld liegt im Satz: es rechnet, wenn ein Leser
    // fragt — jeder Satz trägt die EINE Tafel `BEWOHNER_SATZ`, deren Getter hierher fragen (`b.name`, `b.freunde`, `b.waffe` …);
    // die Kosten gehören dem Leser, nie der Zahl der Köpfe. `feld` nennt das Feld, `tag` (die Krankheit) den Tag der Sicht (ohne
    // ihn: heute). Die Bänder und ihre Quellen: `LEBENSLAUF`. Leser: der Besuch und die Wache (`_bewohnerListe`), das Soll
    // (`_bewohnerSoll`: der Kranke bleibt daheim), das Werk (`_bestandAnlegen`: das Können), die Hand (`_stoffstromHand`: die
    // Waffe), der Zeuge (`_bewohnerZeuge`: die Wache naht), der Ruf und die Persona (`_findCreatureByName`,
    // `_buildCreaturePersonaPrompt`).
    // DIE SEUCHE DER STADT (mensch.menge.seuche#2, koerper SEUCHE_GESETZ): der Ausbruch k einer Siedlung ist eine FUNKTION ihres
    // Samens und der Ketten ihrer Bewohner — wer wen trifft, sagt der Tag jedes Bewohners (`_bewohnerSeucheKontakte`), wer wen
    // ansteckt, der Kern (`seucheAusbruch`); gerechnet beim ersten Leser im Fenster des Ausbruchs, gehalten an der Siedlung
    // (`S.seuche`, bis ihre Liste sich ändert). Leser: der Kranke des Tags (`_bewohnerSeucheKrank` → `_bewohnerLauf` „krank“ →
    // `tagesPlan`: er liegt daheim), die Station seuche#2.
    _bewohnerSeuche(S, k) {
        const KC = window.__koerperCore;
        const L = S.liste || [];
        let c = S.seuche;
        if (!c || c.n !== L.length) c = S.seuche = { n: L.length, K: this._bewohnerSeucheKontakte(S), wer: new Map(L.map((b, i) => [b, i])), aus: new Map() }; // prettier-ignore
        if (!c.aus.has(k)) c.aus.set(k, KC.seucheAusbruch(c.K, S.plan.seed >>> 0, k));
        return c.aus.get(k);
    }
    // DIE KONTAKTE AUS DER KETTE (seuche#2): je Bewohner, gezeichnet oder nicht, sein gesunder und sein kranker Tag (koerper
    // `tagesKette` ohne Regen, die Wege ohne Zeit) je Viertelstunde als Ort — drinnen das Haus, draußen die Zelle `zellM` seines
    // Stands (bis hier je Stunde ein Augenblick: an stadt-voll 3,79 Kontakte je Bewohner, β an der Decke)
    // IN RATEN IM WERK DER LISTE (bewohner5, Lehre 14): die Tage der Bewohner rechnet das Werk der Liste vor ihrem Leben, je Bewohner
    // ein Schritt (`_bewohnerSeucheTage`, `_bewohnerListeWerk`); wer fragt, bevor sie stehen (die Folge, der Null-Renderer), rechnet
    // dasselbe Werk am Stück. Bis hier rechnete der erste Leser (`_bewohnerBlickOffen` → `_bewohnerLauf` „krank“) alle Tage in EINEM
    // Bild: am Markt Daetert (695 Bewohner, 2 × 96 Ziele je Kopf) ein Bild von 200–250 ms beim Leben der Liste
    _bewohnerSeucheKontakte(S) {
        const KC = window.__koerperCore;
        const L = S.liste || [];
        if (!(S.seucheTage && S.seucheTage.liste === L && S.seucheTage.n === L.length))
            for (const _ of this._bewohnerSeucheTage(S));
        const T = S.seucheTage;
        // (je Eintrag sein Haus: der Kern teilt die Ansteckungen eines Hauses auf seine Fälle, koerper `seucheAusbruch`)
        return KC.seucheKontakte(T.gesund, T.krank).map((k, i) => ((k.heim = L[i].heim), k));
    }
    *_bewohnerSeucheTage(S) {
        const KC = window.__koerperCore;
        const zM = KC.SEUCHE_GESETZ.zellM;
        const zelle = (z) =>
            z && z.ort ? (z.drinnen ? "d" : "o") + Math.round(z.ort.x / zM) + "/" + Math.round(z.ort.z / zM) : null;
        const tag = (b, krank) => {
            const K = KC.tagesKette(b.same, b.rolle, b.orte, 0, krank, () => 0);
            const je = [];
            for (let q = 0; q < 96; q++) je.push(zelle(KC.tagesZiel(K, (q + 0.5) / 4)));
            return je;
        };
        const L = S.liste || [];
        const T = { liste: L, n: L.length, gesund: [], krank: [] };
        for (const b of L) {
            T.gesund.push(tag(b, false));
            T.krank.push(tag(b, true));
            yield;
        }
        S.seucheTage = T;
    }
    // krank am Tag d durch die Seuche: der Ausbruch, dessen Fenster d trägt, hält ihn mit Symptomen ansteckend
    _bewohnerSeucheKrank(S, b, d) {
        const KC = window.__koerperCore;
        const G = KC.SEUCHE_GESETZ;
        // (die vorab lebende Liste kennt die Kontakte ihrer Leute noch nicht — die Seuche liest erst die ganze, bewohner15)
        if (!S || !S.plan || !Number.isFinite(d) || S.vorLeben) return false;
        const k = Math.floor(d / G.zyklusT);
        const t = Math.floor(d) - KC.seucheBeginn(S.plan.seed >>> 0, k);
        if (t < 0 || t >= G.zyklusT - G.beginnT) return false;
        const A = this._bewohnerSeuche(S, k);
        const i = A && S.seuche.wer.get(b);
        if (i == null) return false;
        const a = A.tag[i];
        return A.symptom[i] && a >= 0 && t >= a + G.latentT && t < a + G.latentT + G.ansteckT;
    }
    _bewohnerLauf(S, b, feld, tag) {
        const L = AnazhRealm.LEBENSLAUF;
        if (feld === "krank") {
            // je Spanne von `krank.tage` Tagen (versetzt um seinen Samen) EIN Wurf: krank mit dem Anteil der Kranken-Kassen. Der
            // Tag ist der der Prozesse (`_weltTag`): die Uhr des Spielers bewegt keine Krankheit (bis hier der Tag der Sicht
            // `worldMeta.tag` — ein Zug am Regler über Mitternacht machte den Kranken gesund, die Wiederkehr fand ihn 34 m fort)
            const d = Number.isFinite(tag) ? tag : Math.floor(this._weltTag());
            const sp = Math.floor((d + (b.same % L.krank.tage)) / L.krank.tage);
            let h = (b.same ^ Math.imul(sp, 0x9e3779b1)) >>> 0;
            h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
            h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
            return ((h ^ (h >>> 16)) >>> 0) / 4294967296 < L.krank.anteil || this._bewohnerSeucheKrank(S, b, d);
        }
        if (feld === "waffe") {
            if (!L.wache.rollen.includes(b.rolle)) return null;
            return L.wache.waffe.find((w) => b.epoche.jahr < w.bis).art;
        }
        const plan = S.plan;
        const ps = plan.seed >>> 0;
        if (feld === "vorname" || feld === "familie" || feld === "name") {
            // DIE SPRACHE DES ORTS (kultur-aus-klima): das EINE Sprachgesetz des Fachwerk-Studios (fachwerk `spracheVon`: die Region
            // des Plans ist die Familie, die Mundart seines Orts — `plan.mundart`, sprache#4 — die Blätter ihres Stammbaums) —
            // dasselbe, das den Ort nennt (`ORTSNAME`): Ort und Leute einer Region klingen verwandt, Nachbarn im Tal sprechen gleich
            const FC = globalThis.__fachwerkCore;
            if (!FC || typeof FC.sprachName !== "function") return AnazhRealm._kernPflichtBruch("fachwerk:sprachName");
            const S2 = FC.spracheVon(plan.region, plan.mundart);
            const vorname = FC.sprachName(S2, "vorname", b.seed);
            // die Familie ist der Haushalt (Laslett): der Stamm aus dem Samen des Hauses, die Endung das Wort der Sprache für das Haus
            const familie = FC.sprachName(S2, "familie", `${ps}:${b.heim}`);
            return feld === "vorname" ? vorname : feld === "familie" ? familie : `${vorname} ${familie}`;
        }
        if (feld === "rede") {
            // DER SATZ, DEN ER SPRICHT (sprache#2): die `tag`-te Rede des Bewohners in der Sprache des Orts — dasselbe Gesetz, das ihn
            // nennt (fachwerk `sprachSatz`: die Wörter der Grundliste seiner Sprache in der Folge ihrer Familie). Leser: die Rede der
            // Menge (klang.js `_bewohnerLautTakt`: ihre Silben sind die Laute seiner Stimme). Der Satz spricht von seinem Akt
            // (`b.akt`, SATZ_GESETZ.handlung — sprache#5 „Satz ↔ Handlung“)
            const FC = globalThis.__fachwerkCore;
            if (!FC || typeof FC.sprachSatz !== "function") return AnazhRealm._kernPflichtBruch("fachwerk:sprachSatz");
            return FC.sprachSatz(FC.spracheVon(plan.region, plan.mundart), `${b.seed}:${tag}`, b.akt);
        }
        if (feld === "freunde" || feld === "kreis") {
            // die Sympathie-Gruppe ohne den Haushalt: je Platz ein Mensch eines anderen Hauses des Plans, das Leute trägt. `kreis`
            // nennt eine Schicht der Dunbar-Folge (`tag` trägt ihre Größe, LEBENSLAUF.freunde.schichten): dieselben Züge, weiter
            // gezählt — jede Schicht enthält die innere
            const SC = globalThis.__stadtCore; // die Leute eines Hauses (stadt-core `leuteVon`, stadt-core-1)
            const g = this._rollGenome(b.seed, "freunde");
            const aus = [];
            const gr = feld === "kreis" ? tag : L.freunde.gruppe;
            for (let m = 0, F = Math.max(0, gr - (b.epoche.n - 1)); m < F; m++) {
                const si = Math.floor(g.axis(`${m}:haus:freund`) * plan.slots.length) % plan.slots.length;
                const sl = plan.slots[si];
                const n = sl ? SC.leuteVon(sl.ov) : 0;
                if (!(n > 0) || sl.seed >>> 0 === b.heim) continue;
                // ein Mensch zählt einmal: ein zweiter Zug auf denselben Kopf fällt (die Gruppe ist eine Obergrenze)
                const k = Math.floor(g.axis(`${m}:kopf:freund`) * n) % n;
                if (!aus.some((f) => f.si === si && f.k === k)) aus.push({ si, k, heim: sl.seed >>> 0 });
            }
            return aus;
        }
        // das Alter, das sein Leib zeigt (die Epoche des Plans), und die Jahre, die die Welt seither lebt (der Kalender)
        const alter = this._bewohnerJahre(this._rollGenome(b.seed, "humanoid"), b.epoche);
        if (feld === "alter") return alter;
        const seit = this._kalenderZeit() / this._kalender().jahrK;
        const U = L.uebung;
        if (feld === "uebung") {
            // die Stunden je Kunst: die Kunst seines Werks im Band der Profis (Lehrer bis die Besten), jede andere im Band der
            // Liebhaber — je Jahr seit ihrem Beginn; das Können ist das Potenzgesetz der Übung, 1 = das Band der Guten
            const haupt = L.wache.rollen.includes(b.rolle) ? "kampf" : b.rolle === "kind" || b.beruf === "hof" ? null : "handwerk"; // prettier-ignore
            const g = this._rollGenome(b.seed, "uebung");
            const aus = { haupt };
            for (const art of U.kuenste) {
                const proJ = (art === haupt ? U.lehrerH + g.axis(art) * (U.besteH - U.lehrerH) : g.axis(art) * U.amateurH) / U.ueberJ; // prettier-ignore
                const h = proJ * Math.max(0, alter + seit - U.ab[art]);
                aus[art] = { h, koennen: Math.pow(Math.max(h, 1) / U.guteH, U.alpha[art] / (1 - U.alpha[art])) };
            }
            return aus;
        }
        if (feld === "absicht") {
            // DAS ZIEL ÜBER JAHRE: das Kind bis zum Beginn seiner Lehre, der Lehrling bis zum Gesellen (die Jahre der Lehre), der
            // Geselle bis zum Meister (die Stunden der Besten) — der Fortschritt wächst mit dem Kalender der Welt
            const k = this._bewohnerLauf(S, b, "uebung");
            const J = alter + seit;
            if (!k.haupt) return { ziel: "lehre", art: "handwerk", fortschritt: Math.min(1, J / U.ab.handwerk) };
            const lehrJ = Math.max(0, J - U.ab[k.haupt]);
            if (lehrJ < L.ziel.lehreJ) return { ziel: "geselle", art: k.haupt, fortschritt: lehrJ / L.ziel.lehreJ };
            return { ziel: "meister", art: k.haupt, fortschritt: Math.min(1, k[k.haupt].h / U.besteH) };
        }
        if (feld === "satz") {
            // DER LEBENSLAUF IN WORTEN (die Persona des Gesprächs): jede Angabe aus diesem Gesetz, keine erfunden
            const k = this._bewohnerLauf(S, b, "uebung");
            const z = this._bewohnerLauf(S, b, "absicht");
            const L0 = S.liste || [];
            const fr = this._bewohnerLauf(S, b, "freunde").map((f) => L0.find((x) => x.seed === `${ps}:${f.si}:${f.k}`)).filter(Boolean); // prettier-ignore
            const haus = L0.filter((x) => x !== b && x.heim === b.heim).map((x) => x.vorname);
            const q = (x) => x.toFixed(2);
            const waffe = b.waffe;
            return (
                `Du heißt ${b.name}, bist ${Math.round(alter + seit)} Jahre alt und lebst in „${plan.name || "?"}" im Jahr ` +
                `${Math.round(plan.jahr + seit)}; dein Werk: ${b.beruf}. In deinem Haus (Familie ${b.familie}) leben: ` +
                `${haus.join(", ") || "nur du"}. Deine Freunde: ${
                    fr
                        .slice(0, 5)
                        .map((x) => x.name)
                        .join(", ") || "keine im Ort"
                }. ` +
                `Dein Ziel: ${z.ziel} (${z.art}, ${Math.round(z.fortschritt * 100)} %). Dein Können: Handwerk ${q(k.handwerk.koennen)} · ` +
                `Tanz ${q(k.tanz.koennen)} · Kampf ${q(k.kampf.koennen)}.` +
                (this._bewohnerLauf(S, b, "krank") ? " Du bist heute krank." : "") +
                (waffe ? ` Du hältst die Wache, deine Waffe: ${waffe}.` : "")
            );
        }
        throw new Error(`LEBENSLAUF: das Feld „${feld}" kennt das Gesetz nicht`);
    }

    // DIE GESTALTEN EINER SIEDLUNG: `BEWOHNER.gestalten` Genome aus dem Samen des Plans (beide Geschlechter im Wechsel), je
    // Gestalt die Dials des Bauplans (`_koerperStudioDials` ohne die Übergabe des Spielers — der Sentinel des Mitspielers)
    // unter dem Genom, ihre Farben aus dem EINEN Farb-Münzer und die Ofen-Schlüssel beider Stufen — derselbe Merge wie der
    // Bau (`_buildHumanGroup` → `_buildHumanoidRig`), damit die Geburt das Memo warm trifft. DIE GESTALT IST DIE FORM (mensch.K4):
    // Geschlecht, Bau, Muskel, der Schnitt des Haars, seine Länge und Fülle, das Alter, das Gesicht (Auge, Mund, Braue, Haar-Ansatz:
    // koerper GESICHT_GENOM) — die Farben trägt jeder Bewohner aus seinem eigenen Samen (`_bewohnerGenome`, die Ton-Tafel); bis
    // mensch.K4 vier Gestalten, ein Schnitt; bis w7-gesicht trug jede Gestalt dasselbe Gesicht (Iris 0,00621–0,00625 Hk).
    // DIE GESTALT IST DIE NAH-WAHL (w26-leib-raum): die Gestalten tragen die Stufen 0 und 1 (`keys`) — die Menge (Stufen 2 und 3)
    // ist der Leib-Raum der Siedlung (`_bewohnerRaum`), jeder Bewohner dort sein eigener Punkt.
    _bewohnerGestalten(S) {
        const kc = window.__koerperCore;
        if (!kc || !kc.START_PARAMS) return AnazhRealm._kernPflichtBruch("koerper:START_PARAMS");
        const buch = this._bewohnerBuch();
        // DIE TRACHT DER EPOCHE (siedlung.K4): der Plan trägt die Kleidung seines Jahrs (fachwerk `kleidung`) — ihr Schnitt
        // kleidet jede Gestalt, die Farbe des Genoms fällt in ihre Farben
        const T = S.plan.kleidung;
        if (!T || !Array.isArray(T.farben) || !T.farben.length || !kc.CLOTH_COLORS)
            return AnazhRealm._kernPflichtBruch("fachwerk:kleidung");
        const tuch = Object.keys(kc.CLOTH_COLORS);
        const aus = [];
        const von = AnazhRealm.BEWOHNER.gestalten;
        for (let gi = 0; gi < von; gi++) {
            const { gen, ov } = this._bewohnerGestaltAus(S.plan, gi, von, (d) =>
                this._bewohnerTracht(d, T, tuch, { x: S.ox, z: S.oz })
            );
            const dB = Object.assign({}, buch || {}, ov);
            const dK = Object.assign({}, kc.START_PARAMS, dB);
            const f = this._menschGussFarben(dB);
            const keys = [0, 1].map((lod) => this._ofenMenschKey(dK, f.skin, f.hair, lod));
            aus.push({ gen, ov, dK, f, keys, bestellt: keys.map(() => false), tonZeile: 0 });
        }
        return aus;
    }
    // DIE GESTALT AUS IHREM GENOM (E2 Teil 2, die Bühne nimmt den Leib der Welt): die Gestalt `gi` von `von` des Plans `plan`
    // ({ seed, jahr }) — ihr Genom, ihre Dials, die Tracht des Tags (`tracht(d)`: die Welt `_bewohnerTracht` am Ort der Siedlung,
    // das Körperstudio `_bewohnerTrachtIn` an einem Tag ohne Ort), das Gesicht; den Bau trägt jeder Bewohner selbst. Leser: die
    // Gestalten jeder Siedlung (`_bewohnerGestalten`) und der Leib, mit dem das Körperstudio beginnt (worlds/koerperstudio `leibDerWelt`).
    _bewohnerGestaltAus(plan, gi, von, tracht) {
        const kc = window.__koerperCore;
        // (DAS ALTER DER GESTALT, koerper ALTER_GESETZ: geschichtet über die Pyramide der Epoche des Plans — die Gestalten
        // tragen die Lebensphasen ihrer Siedlung, Kind bis Greis; das Geschlecht der Gestalt in der Reife ihres Alters,
        // koerper `alterGeschlecht`)
        const gen = this._rollHumanoidGenome(`${plan.seed >>> 0}:${gi}`, { jahr: plan.jahr, gestalt: gi, von });
        gen.sex = kc.alterGeschlecht(gi % 2 ? 0.75 + gen.sex * 0.25 : gen.sex * 0.25, gen.jahre);
        const ov = Object.assign(tracht(this._dialsAusGenom(gen)), {
            hairStyle: gen.schnitt,
            hairLen: gen.haarLaenge,
            hairVol: gen.haarFuelle,
            age: gen.alter,
            auge: gen.auge,
            mund: gen.mund,
            braue: gen.braue,
            haaransatz: gen.haaransatz,
        });
        // DIE GESTALT GIESST IM KANON DES SKELETTS (w28-leib-genom, koerper BAU_GESETZ): sie ist die Form des Weichen — den Bau
        // trägt jeder Bewohner selbst auf seinen Knochen (`_bewohnerGeburt`), in der Menge sein Punkt im Leib-Raum
        for (const a of kc.BAU_GESETZ.achsen) delete ov[a.achse];
        return { gen, ov };
    }
    // Das Buch der Gestalt ohne die Übergabe des Spielers (der Sentinel des Mitspielers): die Dials des Bauplans jeder Gestalt und
    // der Vorlage der Siedlung
    _bewohnerBuch() {
        const alt = this._activePeerUebergabe;
        this._activePeerUebergabe = {};
        try {
            return this._koerperStudioDials();
        } finally {
            this._activePeerUebergabe = alt;
        }
    }
    // DER LEIB-RAUM EINER SIEDLUNG (w26-leib-raum, REFERENZ-ATLAS §4 — SMPL: ein Körper ist ein Punkt in EINEM Raum): die Menge (der
    // Satz, Stufen 2 und 3) ist EINE Vorlage in der Tracht ihres Plans, jede Achse des Raums am Mittel-Knoten (koerper
    // `leibRaumVorlage`, Höhe 1: die Größe jedes Bewohners trägt die Matrix seines Satzes), mit ihrer Formziel-Tafel aus dem Ofen —
    // und jeder Bewohner ihr Punkt (`_bewohnerGenome`: `raumPunkt` in der Zeile seiner Palette). Kein Guss je Gestalt: zwei
    // Vorlagen je Tracht, die das Memo teilt. Bis w26-leib-raum goss jede der 8 Gestalten beide Mengen-Stufen (16 Güsse je Siedlung),
    // und jeder Bewohner trug die nächste von ihnen.
    // DIE TRACHT DER FRAU IN DER MENGE (leib-ruhe-1 15, fachwerk TRACHT `frau`): `frau` legt der Vorlage die Tracht der Frau an (Kleid und
    // Trägerrock statt Tunika und Hose) — der Leib bleibt der Mittel-Knoten jeder Achse, nur der Schnitt wechselt (`_bewohnerRaeume`).
    _bewohnerRaum(S, frau = false) {
        const kc = window.__koerperCore;
        if (!kc || typeof kc.leibRaumVorlage !== "function" || !kc.CLOTH_COLORS)
            return AnazhRealm._kernPflichtBruch("koerper:leibRaumVorlage");
        const T = S.plan.kleidung;
        if (!T || !Array.isArray(T.farben) || !T.farben.length)
            return AnazhRealm._kernPflichtBruch("fachwerk:kleidung");
        const P = kc.START_PARAMS;
        const tracht = this._bewohnerTracht(
            { topColor: P.topColor, bottomColor: P.bottomColor, shoeColor: P.shoeColor, gender: frau ? 0 : 1 },
            T,
            Object.keys(kc.CLOTH_COLORS),
            { x: S.ox, z: S.oz }
        );
        delete tracht.gender; // (das Geschlecht wählt nur den Schnitt — der Leib der Vorlage steht am Mittel-Knoten)
        const dB = Object.assign({}, this._bewohnerBuch() || {}, tracht, { height: 1 });
        const dK = kc.leibRaumVorlage(Object.assign({}, P, dB));
        const f = this._menschGussFarben(dB);
        const keys = [2, 3].map((lod) => this._ofenMenschKey(dK, f.skin, f.hair, lod));
        return { dK, f, keys, bestellt: keys.map(() => false), tonZeile: 0, pose: null };
    }
    // DIE VORLAGEN DER MENGE EINER SIEDLUNG (leib-ruhe-1 15): je Tracht ihres Plans eine — der Mann, und wo die Tracht der Frau einen
    // eigenen Schnitt trägt (fachwerk TRACHT `frau`), die Frau. Jeder Bewohner trägt die seines Schnitts (`raumI`, `_bewohnerGenome`:
    // dasselbe Urteil wie `_bewohnerTracht` — Männlichkeit unter der Mitte). Bis hier war die Vorlage der Menge allein die des Manns:
    // fern trug jede Frau Tunika und Hose, nah ihr Kleid (Fresnid 904, 6 von 22 Leibern des Satzes).
    _bewohnerRaeume(S) {
        return S.plan.kleidung && S.plan.kleidung.frau
            ? [this._bewohnerRaum(S), this._bewohnerRaum(S, true)]
            : [this._bewohnerRaum(S)];
    }
    // DIE TRACHT DES TAGS an einem Satz Dials (leib-liest-satz, mensch.kopplung.leib 1): der Schnitt der Epoche (fachwerk
    // `kleidung`) unter der Luft und dem Regen an seinem Ort `ort` ({x, z}, Pflicht: die Tracht ohne Ort bricht laut) — koerper
    // `trachtDesTags`: die Luft um 6 Uhr an der Höhe des Orts (der Gelände-Kern `temperaturAus` zur Saison der Welt unter dem Wetter
    // am Ort, `_wetterFeldAm`), die Lagen, die das Soll der Kleidung trifft; die Farben des Genoms in die Farben der Epoche. Bis hier
    // trug jeder Bewohner den Schnitt der Epoche, ob Sommer, Winter oder Regen (Lagen-Anteil 0,889 in jedem). Gemerkt je Schnitt,
    // Ort, Uhr, Saison und Wetter (die Liste ruft je Bewohner).
    _bewohnerTracht(d, T, tuch, ort) {
        const kc = window.__koerperCore;
        if (!kc || typeof kc.trachtDesTags !== "function") return AnazhRealm._kernPflichtBruch("koerper:trachtDesTags");
        const st = this.state;
        if (!ort || !Number.isFinite(ort.x) || !Number.isFinite(ort.z))
            throw new Error(
                "BEWOHNER: die Tracht des Tags ohne ihren Ort (_bewohnerTracht liest Luft und Regen am Ort {x, z})"
            );
        const [x, z] = [ort.x, ort.z];
        const wt = st.weatherTransition;
        const fort = wt && wt.from && wt.to ? wt.progress : null;
        let M = this._bewohnerTrachtMerk;
        if (
            !M ||
            M.T !== T ||
            M.x !== x ||
            M.z !== z ||
            M.t !== st.spielZeit ||
            M.phase !== st.seasonPhase ||
            M.w !== st.weather ||
            M.fort !== fort
        ) {
            const w = this._wetterFeldAm(x, z);
            const grad = globalThis.__gelaendeCore.temperaturAus(
                this._temperaturFeld(this.getTerrainHeightAt(x, z)),
                st.seasonPhase,
                kc.LEIB_SATZ.tracht.uhr,
                w,
                this._luftmasseWaerme(x, z, 0)
            );
            M = this._bewohnerTrachtMerk = { T, x, z, t: st.spielZeit, phase: st.seasonPhase, w: st.weather, fort };
            M.k = kc.trachtDesTags(T, grad, w.rain);
            M.kf = T.frau ? kc.trachtDesTags(T, grad, w.rain, true) : M.k;
            M.grad = grad;
            M.regen = w.rain;
        }
        return this._bewohnerTrachtIn(d, T, tuch, M);
    }
    // DIE TRACHT AN EINEM TAG (E2 Teil 2): die Dials `d` im Schnitt `M` ({ k, kf }: koerper `trachtDesTags` für Mann und Frau) der
    // Epoche `T` — Schnitt, Umhang, die Farben aus der Tafel der Tracht. Leser: `_bewohnerTracht` (der Tag am Ort der Siedlung) und
    // das Körperstudio (`leibDerWelt`: ein Tag ohne Ort, Luft und Regen wie seine Reihe).
    _bewohnerTrachtIn(d, T, tuch, M) {
        const kc = window.__koerperCore;
        // (DIE TRACHT DER FRAU, fachwerk TRACHT `frau`: die Gestalt mit weiblicher Form — Männlichkeit unter der Mitte — trägt ihren Schnitt)
        const K = d.gender < 0.5 ? M.kf : M.k;
        const ov = Object.assign(d, { top: K.top, bottom: K.bottom, shoes: K.shoes });
        // (der Umhang über dem Oberteil, koerper `trachtDesTags` `ueber` — nur, wer ihn trägt, trägt den Schlüssel)
        if (K.ueber) ov.ueber = K.ueber;
        else delete ov.ueber;
        // DIE FARBE AUS DER TAFEL DER TRACHT (koerper `trachtFarbe`, fachwerk TRACHT `farben` · `anteil` · `schuhe`): der Wurf des Genoms
        // (seine Farbe als Stelle in der Palette des Tuchs) fällt in die Farben der Region im Jahr nach ihrem Anteil — bis leib-ruhe-1 13
        // behielt der Bewohner seine gewürfelte Farbe, wo die Tracht sie trug, und jede Farbe der Tracht galt gleich (Fresnid 904:
        // Senf, Petrol, Navy in gleicher Zahl wie das ungefärbte Grau); der Schuh trägt das Leder der Tracht, nie das Tuch
        const u = (k) => (Math.max(0, tuch.indexOf(d[k])) + 0.5) / tuch.length;
        const [tc, bc, sc] = [u("topColor"), u("bottomColor"), u("shoeColor")];
        // (die Farben des Kleids nach der EINEN Regel des Kerns, koerper `trachtFarben`: das Bein nie in der Farbe des Oberteils, der Schuh
        // im Leder der Tracht, das Stück darüber aus dem gespiegelten Wurf des Beins — dieselbe Regel liest die Reihe des Körperstudios)
        if (typeof kc.trachtFarben !== "function") return AnazhRealm._kernPflichtBruch("koerper:trachtFarben");
        const fa = kc.trachtFarben(T, ov, tc, bc, sc);
        Object.assign(ov, { topColor: fa.topColor, bottomColor: fa.bottomColor, shoeColor: fa.shoeColor });
        if (fa.ueberColor) ov.ueberColor = fa.ueberColor;
        else delete ov.ueberColor;
        return ov;
    }
    // DIE NÄHE EINES GENOMS a ZU EINER GESTALT t (die Wahl der Gestalt, `_bewohnerGenome`): Geschlecht, Bau, Muskel, Kopf, der Schnitt
    // des Haars, das Gesicht — und das Alter nach dem Gesetz der Lebensphase (koerper `alterAbstand`: ein Kind trägt nie die Gestalt
    // eines Erwachsenen, unter Kindern zählt der Wuchs). Bis generationen-band der Abstand im Regler allein (Gewicht 1 neben 3 für das
    // Geschlecht): das Kind hätte den Leib des Erwachsenen seines Geschlechts getragen, nur kleiner.
    _bewohnerAbstand(a, t) {
        return (
            3 * Math.abs(a.sex - t.sex) +
            Math.abs(a.build - t.build) +
            Math.abs(a.muscle - t.muscle) +
            Math.abs(a.headRatio - t.headRatio) / 0.24 +
            window.__koerperCore.alterAbstand(a.alter, t.alter) +
            (a.schnitt === t.schnitt ? 0 : 0.5) +
            0.25 * (Math.abs(a.auge - t.auge) + Math.abs(a.mund - t.mund) + Math.abs(a.braue - t.braue) + Math.abs(a.haaransatz - t.haaransatz)) // prettier-ignore
        );
    }

    // DAS GENOM JEDES BEWOHNERS (mensch.K4, die EINE Quelle seines Leibs): sein Same („Plan:Haus:Person") rollt sein Genom
    // (`_rollHumanoidGenome`); er trägt die Gestalt seiner Siedlung, deren FORM seinem Genom am nächsten ist (Geschlecht, Bau,
    // Muskel, Kopf, der Schnitt des Haars, das Alter, das Gesicht — die Typen backt der Ofen, Lehre 23: die Befehle hängen an den Typen, nie an
    // der Kopfzahl), und seine eigenen Maße als Rest: die Höhe seines Genoms (`groesse` = seine Höhe ÷ die des Typs) und Breite
    // und Tiefe aus seinem Bau gegen den des Typs (`breite`, `tiefe`, je ±`restMax`). SEINE FARBEN sind seine eigenen: Haut, Haar
    // und die Farben seiner Tracht aus seinem Samen (`farben`), als Palette in der Ton-Tafel (`tonZeilen` [Kopf, Gestalt],
    // koerper `menschPalette`) — Leib, Satz und Feld zeigen sie (bis mensch.K4 trug jeder die Farben seiner Gestalt).
    *_bewohnerGenome(S, liste = S.liste) {
        const BW = AnazhRealm.BEWOHNER;
        const kc = window.__koerperCore;
        if (typeof kc.menschPalette !== "function") return AnazhRealm._kernPflichtBruch("koerper:menschPalette");
        const ab = (a, t) => this._bewohnerAbstand(a, t);

        if (typeof kc.leibRaumPunkt !== "function") return AnazhRealm._kernPflichtBruch("koerper:leibRaumPunkt");
        if (typeof kc.leibKoennen !== "function") return AnazhRealm._kernPflichtBruch("koerper:leibKoennen");
        const rest = (x) => 1 + Math.max(-BW.restMax, Math.min(BW.restMax, x));
        const tuch = Object.keys(kc.CLOTH_COLORS);
        for (const G of S.gestalten)
            if (!G.tonZeile) G.tonZeile = this._tonZeile(kc.menschPalette(G.dK, G.f.skin, G.f.hair));
        // der Leib-Raum der Siedlung entsteht mit den Punkten ihrer Bewohner (`_bewohnerRaeume`: je Tracht eine Vorlage)
        const RR = S.raeume || (S.raeume = this._bewohnerRaeume(S));
        for (const R of RR) if (!R.tonZeile) R.tonZeile = this._tonZeile(kc.menschPalette(R.dK, R.f.skin, R.f.hair));
        let nK = 0;
        for (const b of liste) {
            if (nK++ % 32 === 0) yield; // (in Raten zu 32 Köpfen ≈ 5 ms — bewohner12: an Daetert 695 Köpfe in EINEM Schritt, 104 ms)
            const gen = (b.genom = this._rollHumanoidGenome(b.seed, b.epoche));
            b.ableitStand = S.ableitStand; // (der Kopf trägt den Stand des Körper-Buchs, aus dem er ableitete — `_bewohnerAbleitEintritt`)
            let best = 0;
            S.gestalten.forEach((G, gi) => {
                if (ab(gen, G.gen) < ab(gen, S.gestalten[best].gen)) best = gi;
            });
            const G = S.gestalten[best];
            const t = G.gen;
            b.gestalt = best;
            // (die Vorlage seines Schnitts: die der Frau, wo seine Gestalt ihre Tracht trägt — `_bewohnerTracht`, `_bewohnerRaeume`)
            b.raumI = RR.length > 1 && G.dK.gender < 0.5 ? 1 : 0;
            const R = RR[b.raumI];
            b.groesse = gen.kh / t.kh;
            b.breite = rest(BW.restBau[0] * (gen.build - t.build) + BW.restBau[1] * (gen.muscle - t.muscle));
            b.tiefe = rest(BW.restBau[2] * (gen.build - t.build) + BW.restBau[3] * (gen.muscle - t.muscle));
            const d = this._bewohnerTracht(
                {
                    skinTone: gen.skinTone,
                    hairColor: gen.hairColor,
                    topColor: gen.topColor,
                    bottomColor: gen.bottomColor,
                    shoeColor: gen.shoeColor,
                },
                S.plan.kleidung,
                tuch,
                { x: S.ox, z: S.oz }
            );
            b.farben = { skinTone: d.skinTone, hairColor: d.hairColor, topColor: d.topColor, bottomColor: d.bottomColor, shoeColor: d.shoeColor }; // prettier-ignore
            const f = this._menschGussFarben(d);
            // SEIN BAU (w28-leib-genom): die Achsen seines Skeletts — sein Punkt trägt sie in die Menge, die Geburt auf seine Knochen.
            // SEIN MASS IST EIN RUF (bewohner11, koerper `leibEigen`): Bau UND Kopf seines Genoms — nah wächst der Kopf-Knochen (`leibBauAuf`),
            // fern trägt der Punkt dieselbe Zahl (`leibRaumPunkt`). Bis hier trug er den Kopf seiner Gestalt: 523 von 695 am Markt
            // Daetert mehr als 2 % neben dem eigenen, das Kind von 2 J den Kopf der Gestalt von 3,9 J.
            const dE = this._dialsAusGenom(gen);
            if (typeof kc.leibEigen !== "function") return AnazhRealm._kernPflichtBruch("koerper:leibEigen");
            b.bau = kc.leibEigen(dE);
            // SEIN KÖNNEN (mensch-zahlen, koerper `leibKoennen`): die Kraft seiner Beine über seinem Gewicht aus den Dials seines
            // Genoms und seinem Alter — das Tempo seines Gangs liest `lauf` (`_bewohnerGeburt`)
            b.koennen = kc.leibKoennen(Object.assign({}, dE, { age: gen.alter }));
            // SEIN PUNKT IM LEIB-RAUM IST DER SEINES NAHEN LEIBS (w28-gestalt, koerper `leibRaumPunkt`): das Weiche seiner GESTALT
            // (Geschlecht, Bau, Muskel, Alter, Haar — `G.dK`, der Guss, in dem er nah steht) auf SEINEN Knochen (`bau`); Breite und
            // Tiefe seines Genoms trägt die Matrix seines Satzes wie die Hüllen seines Leibs (`_bewohnerLeibAn`). Bis hier stand im
            // Satz der Punkt seines eigenen Genoms: beim Näherkommen sprang die Figur auf den Leib der nächsten Gestalt.
            b.raumPunkt = kc.leibRaumPunkt(Object.assign({}, G.dK, b.bau));
            b.raumSkala = dE.height / R.dK.height;
            if (b.tonZeilen) this._tonZeileFrei(b.tonZeilen[0]);
            // seine Zeile trägt seine Palette und seinen Punkt; die Nah-Wahl und das Feld färben gegen die Gestalt, der Satz gegen
            // die Vorlage (`satzZeilen`)
            b.tonZeilen = [
                // (sein Ton des Tuchs, koerper `tuchTon`; `b.ton` liest der Kennwert der Erscheinungen, `_bewohnerBlickStand`)
                this._tonZeile(
                    (b.ton = kc.menschPalette(Object.assign({}, G.dK, b.farben), f.skin, f.hair, b.seed)),
                    b.raumPunkt
                ),
                G.tonZeile,
            ];
            b.satzZeilen = [b.tonZeilen[0], R.tonZeile];
        }
    }
    // DER LEIB, DEN DER BEWOHNER ZEIGT (stimme-leib, Gebot 4 — was das Ohr hört, kommt aus dem Leib, den das Auge sieht): die Höhe
    // seines Genoms (8 · kh: `groesse` skaliert seine Gestalt auf sie), das Geschlecht seiner GESTALT (die Form des Weichen, in der
    // er gegossen steht — Brust, Hüfte, Schulter, `G.dK`; an ihr ist das Stimm-Gesetz geeicht, klang-core STIMME.bezug sex 0,125
    // nach Peterson & Barney 1952: f0 Mann 124–139 Hz, Frau 208–235 Hz) und die Jahre seines Lebenslaufs (`_bewohnerJahre`, = `b.alter`:
    // sein Wuchs, seine Beine und sein Haar tragen sie; die Gestalt steht in derselben Lebensphase, koerper `alterAbstand`). Keine
    // Kopie am Satz: die Gestalt liest er je Frage über seine Siedlung (`sied`) und die EINE Zuordnung `b.gestalt` (`_bewohnerGenome`).
    // Ohne Gestalt kein Leib — ein benannter Bruch, nie der Rückfall auf den Wurf des Genoms. Bis stimme-leib las die Stimme
    // `b.genom.sex` (ein Mann mit Gestalt sex 0,19 sprach mit 0,46): am Dorf der Zelle −4,−4 sprachen 15 von 28 Erwachsenen ±15 %
    // nach der Tafel (max 65,1 %), danach 22 von 28 (max 20,8 %: der Rest ist das Gesetz, `stimmLeib`). Leser: die Stimme
    // (`_bewohnerLaut`), die Klasse im Spiel (`_spielProgramm`).
    _bewohnerZeigt(b) {
        const G = b && b.sied && b.sied.gestalten ? b.sied.gestalten[b.gestalt] : null;
        if (!b || !b.genom || !G || !G.gen || !Number.isFinite(G.gen.sex))
            throw new Error(
                `BEWOHNER: ${b && b.seed} trägt keine Gestalt seiner Siedlung (gestalt ${b && b.gestalt}) — kein Leib, den er zeigt`
            );
        return { hoeheM: 8 * b.genom.kh, sex: G.gen.sex, jahre: b.genom.jahre };
    }

    // DIE LISTE DER BEWOHNER (einmal je Siedlung, wenn ihre Häuser stehen): je stehendem Haus (der Bau mit dem Samen des
    // Slots an seinem Ort) `leuteVon` Personen, jede mit den ORTEN ihres Tags (mensch.K2, koerper-core `tagesPlan`): die Tür
    // (drinnen), der Stand vor ihr (heim, vom Grundriss fort), ein Stand auf dem Dorfplatz des Plans (platz, zur Mitte
    // gewandt) und je Bedürfnis der Ort ihrer BINDUNG (die Ziel-Kette: koerper-core `tagesOrte` · `tagesBindung` über
    // tetrapoda `zielWahl` — der Kern wählt den Ort, der Wirt stellt nur den Stand an ihm): das Werk, der Mittagstisch, der
    // Abend — vor der Tür eines Hauses mit Rolle (die Station der eigenen Leute, der Ring der Fremden am Rand der Gasse), auf
    // dem Platz, im Acker. Trägt ein Ort keinen freien Stand mehr, bindet der Kern ohne ihn neu (`ohne`). Bis w28-ziel-plan
    // wählte hier eine Wenn-Kette aus drei Berufen (markt · feld · hof). Jeder Stand ist frei: kein Grundriss eines Baus (`_imGrundriss`, mit dem Saum des Leibs), Land
    // (`_landAt`), der persönliche Raum (`BEWOHNER.raumM`) zu jedem anderen und ein Knoten des Wege-Netzes in gerader Linie
    // frei (die Frage von `_bewohnerAnschluss`: wer dort steht, geht von dort fort); wer im Ring um die Tür
    // keinen findet, steht weiter draußen — nie still weg. Wo er bei seiner Geburt steht, sagt die Uhr (`_bewohnerZiel`).
    // IN RATEN NACH ZEIT (Lehre 14: frame-adaptiv): jede Frage an das Netz, die nicht trägt, jede Probe eines Stands, die
    // nicht trägt, und jede Person geben den Takt zurück (`yield`), der Takt-Planer rechnet je Takt unter der EINEN Frist der
    // Bau-Arbeit (`_bewohnerWerkTakt`). Bis bewohner-takt gab sie ihn je Haus und je acht Besuche zurück, der Takt legte vier Häuser: am
    // Start-Dorf suchten acht Besuche 1,5 s, die längste Aufgabe des Bewohner-Takts trug 2,1 s (swiftshader kalt, Median aus 3)
    // — die Stände sind dieselben, die Rate ist die Zeit.
    *_bewohnerListe(S) {
        const [FC, SC] = [globalThis.__fachwerkCore, globalThis.__stadtCore];
        if (!SC || typeof SC.leuteVon !== "function") return AnazhRealm._kernPflichtBruch("stadt:leuteVon");
        if (!FC) return AnazhRealm._kernPflichtBruch("fachwerk");
        const [KC, TC] = [window.__koerperCore, globalThis.__tetrapodaCore];
        if (!KC || typeof KC.tagesBindung !== "function") return AnazhRealm._kernPflichtBruch("koerper:tagesBindung");
        if (!TC || typeof TC.zielWahl !== "function") return AnazhRealm._kernPflichtBruch("tetrapoda:zielWahl");
        if (typeof TC.wegLaengen !== "function") return AnazhRealm._kernPflichtBruch("tetrapoda:wegLaengen");
        if (typeof KC.tagesWege !== "function") return AnazhRealm._kernPflichtBruch("koerper:tagesWege");
        const BW = AnazhRealm.BEWOHNER;
        const plan = S.plan;
        const belegt = new Map(); // das Raster des Raums (`frei`): je Zelle x, z, x, z …
        // DIE GASSE BLEIBT FREI (mensch.K3 Staffel 2): kein Stand näher als `gasseFreiM` an der Mitte einer Straße oder eines
        // Feldwegs des Plans — wer steht, steht am Rand, die Spuren der Gehenden (`spurM`) gehen an ihm vorbei. DIE FAHRBAHN IST
        // KEIN STAND: die Gasse reicht so weit wie ihre Breite (`rd.w` / 2 + die Kapsel des Leibs, wenigstens `gasseFreiM`), und
        // kein Stand gibt sie auf. Bis hier hielt jede Gasse 1,6 m von ihrer Mitte frei — die Straße des Dorfs ist 3,9–5 m breit —,
        // und wer am Rand keinen fand, stand zuletzt IN ihr: an 8 Plänen (dorf 1 30 … 7 300) 257 Stände vor der Tür auf der
        // Fahrbahn, 185 in der Gasse
        const gassen = [];
        const knoten = []; // die Knoten des Wege-Netzes (`_bewohnerNetz`: je Punkt der Straßen und Feldwege)
        for (const rd of (plan.roads || []).concat(plan.feldwege || []))
            for (let i = 0; i < (rd.pts || []).length; i++) {
                const [a, e] = [rd.pts[i - 1], rd.pts[i]];
                if (e && Number.isFinite(e.x) && Number.isFinite(e.z)) knoten.push({ x: S.ox + e.x, z: S.oz + e.z });
                if (a && e) gassen.push([S.ox + a.x, S.oz + a.z, S.ox + e.x, S.oz + e.z, Math.max(BW.gasseFreiM, (rd.w || 0) / 2 + AnazhRealm.PLAYER_WALL_RADIUS)]); // prettier-ignore
            }
        // DIE NÄCHSTEN KNOTEN AUS DEM RASTER (Lehre 25: der billige Filter zuerst): je Zelle (`gasseZelleM` × 3) ihre Knoten; die
        // Frage eines Punkts geht Ring um Ring, bis seine n nächsten näher liegen als der nächste Ring — dieselben n wie die
        // Reihe über alle, nah zuerst. Bis w28-ziel-plan ordnete jede Probe eines Stands jeden Knoten des Plans (an der
        // Metropole 1 765), mit den Ständen der Bindung (bis zu drei mehr je Kopf) trug die Liste 135 statt 80 s Probe.
        const knotenRaster = AnazhRealm._knotenRaster;
        // DAS RASTER DER GASSEN (Lehre 25: der billige Filter zuerst, nie über alle): jede Gasse liegt in jeder Zelle
        // (`gasseZelleM`), die ihr Rahmen samt `gasseFreiM` deckt — die Frage eines Punkts liest nur die Gassen seiner Zelle, das
        // Urteil je Gasse ist dasselbe. Bis hier ging jede Frage jede Gasse des Plans durch: an der Stadt (`dorf 7 120`, 531
        // Gassen) trug das Gesetz der Stände (`gilt`) 1,56 von 2,39 s einer ganzen Prüfung der Stände (Radeon, headless)
        const GZ = BW.gasseZelleM;
        const gassenRaster = new Map();
        for (const g of gassen) {
            const [ax, az, ex, ez, r] = g;
            for (let i = Math.floor((Math.min(ax, ex) - r) / GZ); i <= Math.floor((Math.max(ax, ex) + r) / GZ); i++)
                for (
                    let j = Math.floor((Math.min(az, ez) - r) / GZ);
                    j <= Math.floor((Math.max(az, ez) + r) / GZ);
                    j++
                ) {
                    const k = i * 2097152 + j;
                    const l = gassenRaster.get(k);
                    if (l) l.push(g);
                    else gassenRaster.set(k, [g]);
                }
        }
        const amWeg = (x, z) => {
            const zelle = gassenRaster.get(Math.floor(x / GZ) * 2097152 + Math.floor(z / GZ));
            if (!zelle) return false;
            const pkt = { minX: x, maxX: x, minZ: z, maxZ: z };
            return zelle.some(
                ([ax, az, ex, ez, r]) =>
                    x > Math.min(ax, ex) - r &&
                    x < Math.max(ax, ex) + r &&
                    z > Math.min(az, ez) - r &&
                    z < Math.max(az, ez) + r &&
                    this._streckeBoxAbstand2(pkt, ax, az, ex, ez) < r * r
            );
        };
        // DER PUNKT VOR JEDER TÜR BLEIBT FREI (mensch.K3 Staffel 2): über ihn geht jeder hinein und hinaus (`vorM`). Die
        // Regeln der Liste lesen nur den Plan und seine Bauten — was der Wald-Takt später bringt (Baum, Busch, Fels), richtet
        // der Stand selbst (`_bewohnerStandPruefen`): die Liste nach der Abwesenheit ist dieselbe Funktion
        // DER RAUM (Lehre 25: der billige Filter zuerst, nie über alle): jeder vergebene Stand und der Platz vor jeder Tür
        // liegt im Raster von `raumM` — wer frei fragt, liest die 3 × 3 Zellen um sich statt aller Stände der Stadt
        const raumZelle = (ix, iz) => ix * 2097152 + iz;
        const legen = (x, z) => {
            const k = raumZelle(Math.floor(x / BW.raumM), Math.floor(z / BW.raumM));
            const l = belegt.get(k);
            if (l) l.push(x, z);
            else belegt.set(k, [x, z]);
        };
        const realm = this;
        const planGesperrt = this._planGesperrt(plan);
        // KEIN STAND WIRD IN DER SPUR EINES WAGENS GEBOREN (Leiter mensch.netz.verkehr, `_verkehrAufSpur`: wer stundenlang steht,
        // steht nie in ihr): `frei` fragt dasselbe Gesetz wie die Wache der Stände (`_bewohnerStandPruefen`) an den Spuren des Plans
        // (`_bewohnerSpurDesPlans`) — der Verkehr der Stadt steht erst nach der Liste. Bis hier gebar die Liste ohne die Spur, und die
        // Wache rückte danach: der Markt von Lusi (stadt-voll, 34 × 22 m) liegt zu 27 % in ihr — nach jedem Laden „der Platz trägt
        // 118/133/123 Stände neben der Spur nicht“ (OMEN A 4.12.); am Plan „dorf 7 300“ (node, flacher Grund) standen 164 von 1 387
        // Ständen vor der Tür in ihr
        const spur = this._bewohnerSpurDesPlans(plan);
        const inSpur = spur ? (x, z) => realm._verkehrAufSpur(spur, x, z) : () => false;
        // DER STAND HÄNGT NAHE SEINER TÜR AM NETZ (pendler-anschluss): wer an einer Tür steht (`ringStand`), erreicht sie über das
        // Wege-Netz des Plans (`S.netzGrund`, sein erster frei erreichter Knoten wie `_bewohnerAnschluss`, die Länge über das Netz
        // tetrapoda `wegLaengen`) höchstens auf `standUmweg` × der Luftlinie plus einer Naht (`naehtM`) — sonst hängt er jenseits
        // einer Wand am Netz, die die Gerade nicht sieht (die Klippe, der Block). An stadt-voll stand eine Werkstatt an der
        // Kante der Klippe, ihre Tür (948/168) auf der Terrasse: 21 Stände ihrer Station lagen 17–28 m vor der Tür am Fuß der
        // Klippe, frei erreicht hing jeder an einem Knoten unten — der Weg von der Tür ging 630–730 m um den Ring, 21 ihrer
        // Leute kamen um 10 Uhr nicht an (mit der Bindung nach dem Weg 22 → 1 von 1 336 nicht angekommen; der Richter:
        // gate:kreatur-takt zielplan „Stand jenseits der Wand", an der Stadt dorf 7 120 ohne diese Frage 231 von 1 902).
        // EIN INDEX IN EIN NETZ ÜBERLEBT SEIN NETZ NIE (netz-index): die Liste fragt den Grund, der JETZT gilt (`grundVon`), und
        // hält von ihm nur Orte — den Punkt vor der Tür (`tuerVor`) und den Knoten des Stands als Punkt (`tuerKnoten`); die Tür am
        // Netz und ihre Längen merkt der Grund selbst (`_bewohnerTuerAm`, `_bewohnerAnTuer`)
        const grundVon = () => S.netzGrund || (S.netzGrund = realm._wegeNetzGrund(plan, S.ox, S.oz));
        let freiKnoten = null;
        // JEDER ORT SEINES TAGS IST EIN GANG (`seine`: die Stände des Menschen, für den `standAm` eben stellt — sein Heim, sein
        // Platz, jeder schon gebundene): der neue liegt `gangM` von jedem, sonst ist die Wende seines Plans kein Weg. Bis hier
        // trennte die Stände nur der Raum (`raumM`, je zwei Stände der Liste): die Station des Wirts im Ring seines Hauses
        // stand 1,54 m vor seinem Heim-Stand, Werk und Abend lagen einen Schritt auseinander (Steintal 5 von 89, Stadt 21 von
        // 1 391; gate:kreatur-takt bewohner: 3 Wege des Tags, Soll 4–10)
        let seine = null;
        // (`raumR`: der Stand nimmt seinen Raum gegen jeden vergebenen, `raumM` — der Punkt einer Runde nur zwei Kapseln, `marktStand`
        // mit `gang`: wer an ihm steht, berührt keinen an seinem Stand. Ohne den Abstand lag der Punkt von wohnhaus #351993 0,28 m
        // neben dem Stand von kind #846868 — er trat beiseite und stand 3 m vor seinem Punkt, bis die Runde weiterging: ein
        // Steckenbleiber, Kreatur-Linse bewohner, Stadt 7,87 Uhr)
        // (`eigene`: die Stellen, gegen die allein `raumR` gilt — die Reihen der Andacht stehen zwei Kapseln voneinander, gegen jeden
        // fremden Stand aber im Raum der Liste, `raumM`. Bis hier nahm der Block seinen engen Raum gegen jeden vergebenen Stand: in
        // der Stadt der Kreatur-Linse lagen Heim, Werk und Platz von 27 Fremden binnen 1,5 m der Reihen der Kirche bei 648.7/429.3)
        // (`spurFrei`: die Spur gilt — nur der Stand vor der eigenen Tür gibt sie zuletzt auf, `ringStand`)
        // DIE LISTE FRAGT NUR PLAN UND BAUTEN (tag 3; ihr Gesetz oben: „was der Wald-Takt später bringt, richtet der Stand selbst“,
        // `_bewohnerStandPruefen`): jede Wand der Liste — der Stand, sein Knoten, die Tür am Netz, der Schritt zur Seite, der Ort am
        // Netz — fragt nur die Bauten (`bauten`, `_istNatur` zählt nicht). Bis hier sagte der Kommentar Plan und Bauten, und der Gang
        // zum Knoten fragte jeden Baum: dieselbe Liste kostete an der Meister-Welt 4.12. (Debaunert, 45 Leute, gleiche Stände) 4,2 s
        // bei 5 Bäumen und 18,2 s bei geladenem Wald, ein Schritt der Liste je Strecke durch den Wald 4–7 ms — `leute` stand bei 47,
        // solange der Wald um den Ort wuchs (Folge 19:57–20:00 und 20:15)
        const frei = function* (x, z, amRand = true, tuer = null, raumR = BW.raumM, eigene = null, spurFrei = true) {
            const [ix, iz] = [Math.floor(x / BW.raumM), Math.floor(z / BW.raumM)];
            for (let i = -1; i <= 1; i++)
                for (let j = -1; j <= 1; j++)
                    for (let n = 0, l = belegt.get(raumZelle(ix + i, iz + j)) || []; n < l.length; n += 2) {
                        const r = !eigene || eigene.has(`${l[n]},${l[n + 1]}`) ? raumR : BW.raumM;
                        if ((l[n] - x) ** 2 + (l[n + 1] - z) ** 2 < r * r) return false;
                    }
            for (const p of seine || []) if (p && (p.x - x) ** 2 + (p.z - z) ** 2 < BW.gangM * BW.gangM) return false;
            if ((amRand && amWeg(x, z)) || (spurFrei && inSpur(x, z))) return false;
            // (kein Stand in einem Stück des Platzes: der Tritt eines Marktstands, der Kreis eines Brunnens — aus dem PLAN, die
            // Stücke selbst stehen erst mit dem Erlebnis des Dorfs; an stadt-voll lagen 30 Stände in einem, fachwerk `imPlatzStueck`)
            if (!ohneStueck(x, z)) return false;
            // JEDER PLATZ, DEN DIE LISTE VERGIBT, IST EIN ORT MIT WEG (menge-rot-1): nichts, was dem Plan im Weg steht (`_planGesperrt`,
            // dieselbe Frage wie die Tafel) — Laterne, Baum, Marktkreuz stehen erst mit dem Erlebnis des Dorfs, die Wand fragt sie
            // vorher nicht (die Tafel fand so in Mitana das Marktkreuz auf ihrer Bank, leib-ruhe-1 11)
            if (planGesperrt(x - S.ox, z - S.oz)) return false;
            const g = realm._imGrundriss(x, z, BW.saumM);
            const q = { x, z };
            if (g === "haus" || g === "bau" || !realm._landAt(x, z, 0.2) || realm._bewohnerWand(q, q, true, 0, true))
                return false;
            // DER STAND HÄNGT AM NETZ (siedlung.K3): am Hang lag der Stand des Besuchs hinter dem Haus, dessen Tür er besuchte —
            // frei, Land, ohne Wand, und keiner der `anschlussN` nächsten Knoten in gerader Linie frei (das Start-Dorf am Hang,
            // haus_schwarzwald #724672: vier Besuchs-Stände 16–20 m hinter seiner Rückwand, die Knoten jenseits). Der Weg
            // dorthin riss (`_bewohnerStrecke`: kein Weg), der Leib blieb am Acker stehen (wohnhaus/feld #45665: 80 % seiner
            // Soll-Orte, 54 m neben sich nach der Wiederkehr). Ohne Netz (ein Plan ohne Wege) trägt die Gerade allein. Je Frage an
            // das Netz ein Schritt der Liste (`yield`): eine Probe, die scheitert, fragt `anschlussN` Strecken — am Start-Dorf
            // 478 von 765 Proben, unter swiftshader-Last eine Probe bis 180 ms
            if (!knoten.length) return true;
            // DER STAND AN EINER TÜR HÄNGT AM NETZ, DAS MAN GEHT (pendler-anschluss): sein Knoten ist der erste frei erreichte des
            // Grunds (`_bewohnerGrundGang`, `S.netzGrund` — das Netz des Gangs, `_bewohnerNetz`), und an ihm misst die Tür ihren
            // Weg (`_bewohnerAnTuer`). Bis hier fragte der Stand erst die Punkte der Straßen des Plans und danach den Grund noch einmal:
            // zwei Netze, die Wände je Probe doppelt — an stadt-voll 15 621 statt 7 208 Läufe über die Knoten, 245 480 statt
            // 114 335 Wände, die Liste 10,6 s gegen 7,2 s an main (Radeon headless, je drei Läufe)
            // DAS GESETZ DER TÜR BEGRENZT DIE FRAGE (tag 3, Lehre 25 — die Kosten an der Änderung, nie an der Größe des Netzes):
            // `_bewohnerAnTuer` hält d(Tür) + L(Netz) + |q − K| ≤ standUmweg · |T − q| + naehtM, und d, L ≥ 0 — ein Knoten K weiter
            // als standUmweg · |T − q| + naehtM − d trägt den Stand nie, die Wand zu ihm fragt nichts. Die Tür am Netz geht darum
            // VOR dem Knoten des Stands (gemerkt je Tür, `_bewohnerTuerAmGang`); hängt sie an keinem, urteilt die Gerade allein (wie
            // `_bewohnerAnTuer`). Bis hier fragte jede Probe die 48 nächsten Knoten, wie fern auch: Meister-Welt 4.12. (Debaunert,
            // 45 Leute) 89 206 Wände zu Knoten ≥ 40 m in einer Liste, `leute` stand minutenlang bei 47
            if (tuer) {
                const G = grundVon();
                const a = yield* realm._bewohnerTuerAmGang(G, tuer, true); // die Tür am Netz in Raten (`_bewohnerAnTuer` liest sie gemerkt)
                const bis = a ? BW.standUmweg * Math.hypot(tuer.x - x, tuer.z - z) + BW.naehtM - a.d : Infinity;
                const e = bis >= 0 ? yield* realm._bewohnerGrundGang(G, q, bis, true) : null;
                freiKnoten = e ? e.k : null; // (sein Knoten als Ort: der Stand merkt ihn, `ringStand` — die Wache prüft den Strich zu ihm)
                return !!e && realm._bewohnerAnTuer(G, { tuerVor: tuer }, q, e.i, true);
            }
            // DER STAND OHNE TÜR HÄNGT AM SELBEN NETZ (menge-rot-1): der erste frei erreichte Knoten des Grunds (`_bewohnerGrundGang`,
            // die Frage der Welt: `_bewohnerAnschluss`, `_bewohnerAmNetz`) — nur gegen die Bauten des Plans. Bis hier
            // fragte er die Punkte der Straßen des Plans ohne die Nähte des Grunds: ein zweites Netz, an dem der Stand hing und die
            // Welt ihn nicht fand (Mitana: kind #503670 und schmiede #643909 in der Lücke zwischen zwei Häusern, alle 48 nächsten
            // Knoten hinter Wand — kein Weg und kein Ausweg)
            return !!(yield* realm._bewohnerGrundGang(grundVon(), q, Infinity, true));
        };
        // DAS GESETZ DES STANDS (`gilt`): was er bei seiner Geburt hielt, hält er auch gerückt (`_bewohnerStandPruefen`) — die
        // Gasse frei (`amRand`), dazu das Gesetz seiner Art (`art`, der Platz); wie die Geburt steht er erst am Rand der Gasse,
        // dann auch in ihr, nie jenseits seiner Art
        // KEIN STAND IN EINEM STÜCK DES PLATZES, AUCH DER GERÜCKTE NICHT (w28-stadt-grammatik, fachwerk `imPlatzStueck`): die
        // Regel gehört zur Art jedes Stands. Bis hier trug sie nur die Hülle des gebauten Stücks: an stadt-voll lagen 14
        // gerückte Stände im Tritt eines Brunnens und einer in dem eines Marktstands, 3 Leiber standen um 12 Uhr darin
        const ohneStueck = (x, z) => !FC.imPlatzStueck(plan, x - S.ox, z - S.oz, BW.saumM, false);
        const nimm = (o, amRand = true) => {
            if (!o) return o;
            legen(o.x, o.z);
            const eigen = o.gilt || null;
            // (`gesetz`: das Gesetz seines Platzes selbst, allen seinen Ständen EINES — `gilt` und `art` sind je Stand gebaut;
            // die Prüfung liest daran, welcher Platz voll ist, `_bewohnerStandPruefen`)
            o.gesetz = eigen;
            const art = (o.art = eigen ? (x, z) => eigen(x, z) && ohneStueck(x, z) : ohneStueck);
            o.gilt = !amRand ? art : (x, z) => art(x, z) && !amWeg(x, z);
            return o;
        };
        const steht = new Map();
        for (const e of this.state.architectures || [])
            if (e && Number.isFinite(e.seed))
                steht.set(`${e.seed >>> 0}@${Math.round(e.position.x)},${Math.round(e.position.z)}`, e);
        const pz = plan.platz && Number.isFinite(plan.platz.cx) ? plan.platz : null;
        // (das Rechteck des Platzes samt `platzRandM`: das Gesetz des Platz-Stands und des Markt-Stands, `gilt`)
        const amPlatzRand = (x, z) => {
            const [pc, ps, dx, dz] = [Math.cos(pz.phi || 0), Math.sin(pz.phi || 0), x - S.ox - pz.cx, z - S.oz - pz.cz];
            const [lx, lz] = [dx * pc - dz * ps, dx * ps + dz * pc];
            return Math.hypot(Math.max(0, Math.abs(lx) - pz.ex), Math.max(0, Math.abs(lz) - pz.ez)) <= BW.platzRandM;
        };
        // DER STAND AM MARKT (w28-stadt-grammatik, fachwerk `platzAnziehung`): wen der Tag an den Platz BINDET (das Werk, der
        // Mittagstisch, der Abend — koerper `tagesBindung`), der steht, wo der Plan die Menge anzieht: vor einem Stand, dem
        // Stand zugewandt (hinter der Theke steht sein Händler, unten); nie in einem Stand, einem Brunnen
        // oder im freien Kern der Markt-Gasse (`imPlatzStueck`). Ist vor jedem Stand einer, steht er auf dem Platz wie bisher
        // (`platzStand`); ein Platz ohne Stand im Plan trägt keinen Markt-Stand. Bis hier stand jeder gleichverteilt über das
        // Rechteck: an stadt-voll (34 × 22 m) standen um 12 Uhr 6 Leute binnen 15 m der Pose (main, 34 × 9,4 m: 35).
        const AZ = pz ? (typeof FC.platzAnziehung === "function" ? FC.platzAnziehung(plan) : null) : { punkte: [] };
        if (!AZ) return AnazhRealm._kernPflichtBruch("fachwerk:platzAnziehung");
        // (der Punkt hinter jeder Theke gehört ihrem Händler: er liegt im Raster des Raums, bevor ein Stand gewürfelt wird)
        for (const P of AZ.punkte) if (P.art === "haendler") legen(S.ox + P.x, S.oz + P.z);
        // DER PUNKT EINER RUNDE (`gang`, die Runde des Einkaufs unten): vor einer Bude wie der Stand, aber er nimmt keinen Raum —
        // die Front der Buden ist der Raum, den die Gäste teilen (das Ausweichen der Leiber hält jede Kapsel frei,
        // `_bewohnerAusweichen`), zu jedem vergebenen Stand hält er zwei Kapseln (`frei`); je Punkt seine Bude (`budeVon`), die
        // Runde geht jede einmal ab (`ohne`)
        const budeVon = new WeakMap();
        let zugVon = null; // (der Zug jeder Bude für die Runde, Stunde × Ware — gesetzt, wenn die Halter stehen, unten)
        // (die Front ist voll wie der Platz, `platzVoll`: fanden die 40 Würfe von drei Ständen in Folge vor den Buden keinen Ort
        // — einer allein kann an den eigenen Ständen scheitern, `seine` —, wirft kein weiterer; die Punkte der Runde, `gang`, nehmen
        // keinen Raum und werfen weiter)
        let marktLeer = 0;
        const marktStand = function* (g, ohne = null, gang = false) {
            if (marktLeer >= 3 && !gang) return null;
            const vorn = AZ.punkte.filter(
                (p) => p.art === "gast" && !(ohne && ohne.has(p)) && !(gang && zugVon && !(zugVon.get(p) > 0))
            );
            if (!vorn.length) return null;
            const zug = vorn.map((p) => (gang && zugVon ? zugVon.get(p) : 1));
            const summe = zug.reduce((s, x) => s + x, 0);
            const raumR = gang ? 2 * AnazhRealm.PLAYER_WALL_RADIUS + 0.01 : BW.raumM;
            // (der Punkt einer Runde hält den Tritt der Laterne wie der Ring der Zuschauer, `_spielProgramm`: der Streifen vor der
            // Theke ist schmal, ein Mast des Plans steht in ihm — stadt-voll: einkauf #883 stand im Mast)
            const mastR = FC.AUSSTATTUNG.laterne.tritt.r + BW.saumM;
            const masten = gang
                ? (plan.laternen || []).filter((l) => l && !l.wand && Number.isFinite(l.x) && Number.isFinite(l.z))
                : [];
            const amRand = true;
            for (let v = 0; v < 40; v++) {
                // (die Bude nach ihrem Zug: der Wurf fällt in ihren Anteil an der Summe)
                let j = 0;
                for (let u = g.axis(`${v}:stand:markt`) * summe; j < vorn.length - 1 && u >= zug[j]; j++) u -= zug[j];
                const P = vorn[j];
                // DER KUNDE STEHT AN DER THEKE (leib-ruhe 4, BEWOHNER.kundeTiefM): der Punkt einer Runde liegt am nahen Rand der
                // Fläche vor der Bude, eine Armlänge tief und vor ihrer Theke (ohne den Saum seitlich, MARKT_GESETZ.seitM) — bis
                // hier stand er irgendwo in ihren 3,2 m (stadt-voll: 3,4–4,5 m vor der Mitte seiner Bude, bis 2,4 m neben ihr)
                const a =
                    (g.axis(`${v}:quer:markt`) * 2 - 1) *
                    (gang ? Math.max(0, P.halb[0] - FC.MARKT_GESETZ.seitM) : P.halb[0]);
                const b = gang
                    ? -P.halb[1] + g.axis(`${v}:laengs:markt`) * Math.min(BW.kundeTiefM, 2 * P.halb[1])
                    : (g.axis(`${v}:laengs:markt`) * 2 - 1) * P.halb[1];
                const [lx, lz] = [P.x + P.qx * a + P.fx * b, P.z + P.qz * a + P.fz * b];
                const [x, z] = [S.ox + lx, S.oz + lz];
                if (
                    !FC.imPlatzStueck(plan, lx, lz, FC.MARKT_GESETZ.saumM, true) &&
                    !masten.some((l) => Math.hypot(lx - l.x, lz - l.z) < mastR) &&
                    (yield* frei(x, z, amRand, null, raumR))
                ) {
                    const zu = { x: S.ox + P.zu.x, z: S.oz + P.zu.z };
                    const st = { x, z, blick: Math.atan2(zu.x - x, zu.z - z), anker: zu, theke: P.stand };
                    if (!gang) marktLeer = 0;
                    budeVon.set(st, P);
                    return gang ? st : nimm(Object.assign(st, { gilt: amPlatzRand }), amRand);
                }
                yield;
            }
            if (!gang) marktLeer++;
            return null;
        };
        // der Stand auf dem Platz (ein gedrehtes Rechteck um seine Mitte, zur Mitte gewandt); ist er voll, der Rand des Platzes
        // (Ringe bis `platzRandM` um das Rechteck, zur Mitte gewandt), dann der Rand seiner Gassen (die Straßen des Plans bis
        // `platzRandM` vom Rand, je Seite neben der Fahrbahn, dem Gegenüber zugewandt) — wem der Tag den Platz gibt, der steht dort
        // DIE GRUPPE AM PLATZ (mensch.menge, das Gesetz der Menge `menge:gruppe` · `menge:kreis`): wer am Platz einen Stand sucht,
        // tritt in die offene Gruppe seines Worts (`wort`: der Platz des Tags, das Werk, der Mittag, der Abend, je Rolle — die zur
        // selben Stunde dort stehen; das Kind spielt mit Kindern) oder öffnet eine: ihre Größe würfelt das Gesetz, ihr Kreis steht
        // ganz frei (jeder Platz nimmt seinen Raum, `raumM`, gegen jeden fremden Stand), jeder sieht zu ihrer Mitte. Bis hier stand
        // jeder für sich, gleichverteilt: an der Stadt (dorf 7 120) um 12 Uhr stand keiner der 90 am Platz 1,3 m neben einem anderen.
        const gruppen = new Map();
        // DIE FRONT DER BUDE GEHÖRT DEM KUNDEN (`marktStand`): kein Stand am Platz in der Fläche vor einer Theke (fachwerk
        // `platzAnziehung` „gast“, mit dem Saum des Leibs) — bis hier standen um 12 Uhr 22 Kinder dort, keines der Theke zugewandt
        const vorBude = (x, z) =>
            AZ.punkte.some((P) => {
                if (P.art !== "gast") return false;
                const [lx, lz] = [x - S.ox - P.x, z - S.oz - P.z];
                return (
                    Math.abs(lx * P.qx + lz * P.qz) <= P.halb[0] + BW.saumM &&
                    Math.abs(lx * P.fx + lz * P.fz) <= P.halb[1] + BW.saumM
                );
            });
        const platzStand = function* (g, wort = "platz") {
            if (!pz) return null;
            const pc = Math.cos(pz.phi || 0);
            const ps = Math.sin(pz.phi || 0);
            const mx = S.ox + pz.cx;
            const mz = S.oz + pz.cz;
            const zurMitte = (x, z) => Math.atan2(mx - x, mz - z) + (g.axis("dreh") - 0.5) * 2.4;
            // DAS GESETZ DES PLATZ-STANDS: höchstens `platzRandM` vom Rechteck (`gilt`) — es gilt auch dem gerückten
            // (`_bewohnerStandPruefen`), und sein Blick dreht um den Punkt, auf den er sieht (`anker`: die Mitte, das Gegenüber)
            const amPlatz = amPlatzRand;
            const mitte = { x: mx, z: mz };
            const stand = (x, z, blick, amRand, anker = mitte) => nimm({ x, z, blick, anker, gilt: amPlatz }, amRand);
            // (der Stand im Kreis trägt ihn: `kreis` die Gruppe {mitte, u}, `k` sein Platz in ihr — der Blick liest sie, `_bewohnerReiz`;
            // im Kreis gilt der Abstand der Gruppe, menge `GRUPPE.abstandM`, gegen jeden anderen Stand der Raum `raumM`)
            const imK = (st, o, K) => (st && K ? Object.assign(st, { kreis: K, k: o.k }) : st);
            const offen = gruppen.get(wort);
            while (offen && offen.orte.length) {
                const o = offen.orte.shift();
                if (!(seine || []).some((p) => p && (p.x - o.x) ** 2 + (p.z - o.z) ** 2 < BW.gangM * BW.gangM))
                    return imK(stand(o.x, o.z, o.blick, o.amRand, offen.mitte), o, offen.K);
            }
            // EIN VOLLER PLATZ BLEIBT VOLL, AUCH VOR DER BINDUNG (bewohner2; das Gesetz `platzVoll` unten): fand eine Suche über den
            // ganzen Platz, seinen Rand und seine Gassen keinen Ort, sucht keine weitere — die offenen Kreise oben füllen sich weiter.
            // Bis hier galt es nur der Bindung: der Stand am Platz jedes Menschen suchte den vollen Platz ab, an Daetert (Meister-Welt
            // 5.12., 699 Leute) 8,8 s und 827 000 Schritte der Liste zwischen dem letzten Heim-Stand und der ersten Bindung
            if (platzVoll) return null;
            const [n0, kreis] = [AnazhRealm.Gesetz("menge:gruppe")(g.axis("gruppe")), AnazhRealm.Gesetz("menge:kreis")];
            // die Gruppe von n um den Punkt (x, z), im Rechteck wie an seinem Rand — wer allein steht, sieht zur Mitte des Platzes
            const imKreis = function* (x, z, amRand, n) {
                const zu = n > 1 ? { x, z } : mitte;
                const orte = kreis(n, g.axis("kreis")).map((k, i) => ({ x: x + k.dx, z: z + k.dz, blick: n > 1 ? k.blick : zurMitte(x, z), amRand, k: i })); // prettier-ignore
                for (const o of orte)
                    if (!(amPlatz(o.x, o.z) && !vorBude(o.x, o.z) && (yield* frei(o.x, o.z, amRand)))) return null;
                const [o, ...rest] = orte;
                for (const q of rest) legen(q.x, q.z);
                const K = n > 1 ? { mitte: zu, u: g.axis("kreis") } : null;
                gruppen.set(wort, { orte: rest, mitte: zu, K });
                return imK(stand(o.x, o.z, o.blick, amRand, zu), o, K);
            };
            // erst die Gruppe ganz, über den Platz und seinen Rand; trägt er sie nirgends, die kleinere — allein auch am Rand der
            // Gassen (Platz, sein Rand, die Gassen an ihm), nie in ihnen
            const amRand = true;
            for (let n = n0; n >= 1; n--) {
                for (let v = 0; v < 64; v++) {
                    const lx = (g.axis(`${v}:quer:platz`) * 2 - 1) * pz.ex;
                    const lz = (g.axis(`${v}:laengs:platz`) * 2 - 1) * pz.ez;
                    const x = mx + lx * pc + lz * ps;
                    const z = mz - lx * ps + lz * pc;
                    const st = yield* imKreis(x, z, amRand, n);
                    if (st) return st;
                    yield;
                }
                for (let v = 0; v < 192; v++) {
                    const rand = 0.6 + ((v >> 5) / 5) * BW.platzRandM * 0.5;
                    const ex = pz.ex + rand;
                    const ez = pz.ez + rand;
                    let u = g.axis(`${v}:rand:platz`) * 4 * (ex + ez);
                    let lx;
                    let lz;
                    if (u < 2 * ex) [lx, lz] = [u - ex, ez];
                    else if ((u -= 2 * ex) < 2 * ez) [lx, lz] = [ex, u - ez];
                    else if ((u -= 2 * ez) < 2 * ex) [lx, lz] = [ex - u, -ez];
                    else [lx, lz] = [-ex, ez - (u - 2 * ex)];
                    const x = mx + lx * pc + lz * ps;
                    const z = mz - lx * ps + lz * pc;
                    const st = yield* imKreis(x, z, amRand, n);
                    if (st) return st;
                    yield;
                }
                if (n > 1) continue;
                for (const rd of plan.roads || [])
                    for (let i = 1; i < (rd.pts || []).length; i++) {
                        const a = rd.pts[i - 1];
                        const e = rd.pts[i];
                        const l = Math.hypot(e.x - a.x, e.z - a.z);
                        if (!(l > 0.5)) continue;
                        const nx = -(e.z - a.z) / l;
                        const nz = (e.x - a.x) / l;
                        // das Stück fern vom Platz zieht keine Würfe (Lehre 25): sein Kasten im Raum des Platzes, um den Abstand
                        // der Seite gewachsen, liegt weiter als `platzRandM` vom Rechteck — kein Punkt auf ihm steht am Platz
                        const ecken = [a, e].map((q) => [S.ox + q.x - mx, S.oz + q.z - mz]);
                        const [kx, kz] = [0, 1].map((m) =>
                            ecken.map(([x, z]) => (m ? x * ps + z * pc : x * pc - z * ps))
                        );
                        const fernX = Math.max(0, Math.min(...kx) - pz.ex, -pz.ex - Math.max(...kx));
                        const fernZ = Math.max(0, Math.min(...kz) - pz.ez, -pz.ez - Math.max(...kz));
                        if (Math.hypot(fernX, fernZ) > BW.platzRandM + (rd.w || 3) / 2 + 0.81) continue;
                        for (let v = 0; v < 12; v++) {
                            const t = g.axis(`${i}:${v}:lauf:gasse`);
                            const sd = g.axis(`${i}:${v}:seite:gasse`) < 0.5 ? -1 : 1;
                            const qx = S.ox + a.x + (e.x - a.x) * t;
                            const qz = S.oz + a.z + (e.z - a.z) * t;
                            const o = (rd.w || 3) / 2 + 0.8;
                            const x = qx + sd * nx * o;
                            const z = qz + sd * nz * o;
                            if (!amPlatz(x, z)) continue;
                            if (yield* frei(x, z, amRand))
                                return stand(x, z, Math.atan2(-sd * nx, -sd * nz), amRand, {
                                    x: qx - sd * nx * o,
                                    z: qz - sd * nz * o,
                                });
                            yield;
                        }
                    }
            }
            platzVoll = true;
            return null;
        };
        // der Stand im Ring vor der Tür (`wort` trennt den Heim-Stand von der Station des Werks) am Rand der Gasse, sonst in ihr
        // und weiteren Ringen; `gilt` (x, z): was er darüber trägt; `anker`: die Tür, der er gehört (beim Hof-Haus: Ring vor dem Tor)
        // DER RING IST EIN HALBRING UM DIE TÜR (BEWOHNER.ring): Versuch v liegt r = vor0M + ⌊v / jeStufe⌋ · stufeM (+ bis streuM) von
        // ihr, im Winkel bis `winkelRad` zu beiden Seiten ihrer Richtung, nie näher an der Wand als `vorMinM` — wer vor seiner Tür
        // steht, steht auch längs der Front. Bis hier war er ein Keil, der mit jeder Stufe 1,5 m weiter hinaus und nur 1 m breiter
        // ging: die Türen der Stadt stehen 2,06 m vom Rand der Fahrbahn (Median 2,11), der Punkt vor der Tür hält 1,5 m Raum —
        // jede Stufe ab der zweiten lag in der Gasse, auf der Fahrbahn oder jenseits (am Plan „dorf 7 300“ 325 von 1 387 Ständen
        // auf der Fahrbahn, Median 5,7 m von der Tür); in Lusi fanden 4–7 Bewohner je Laden keinen (OMEN A 4.12.)
        // (`haus`: die Stände der Seinen als Set „x,z“ — der Heim-Stand hält zu ihnen nur die persönliche Distanz, koerper
        // ZUGANG_GESETZ.hausRaumM; zu jedem Fremden `raumM`)
        const ringStand = function* (
            g,
            wort,
            tx,
            tz,
            ux,
            uz,
            gilt = null,
            nurRand = false,
            anker = { x: tx, z: tz },
            haus = null
        ) {
            const tuer = { x: tx + ux * BW.vorM, z: tz + uz * BW.vorM }; // der Punkt vor der Tür: dort geht jeder Weg hinein
            // (die Maße des Rings: BEWOHNER.ring — dieselbe Tafel liest gate:kreatur-takt zielplan als Schranke eines Stands). Der Gast (`nurRand`) geht am Rand ALLE Ringe bis an die Schranke: bis hier endete er nach `amRand` Versuchen (±9 m), an der 9,3-m-Gasse vor gasthaus #846868 (die Stadt dorf 7 30) fand 19 von 22 keinen Stand, kein Fremder kam an (zielplan) // prettier-ignore
            const RG = BW.ring;
            const T = { ex: tx, ez: tz, ux, uz }; // (der Punkt des Rings: koerper `zugangRingPunkt`, dieselbe Folge wie der Plan in node)
            const raumR = haus ? AnazhRealm.STAND_ZUGANG.hausRaumM : BW.raumM;
            // (zuletzt, wo der Plan vor der Tür nur Spur trägt, steht er am Rand der Spur wie die Wache ihn lässt — der Wagen hält
            // vor ihm, `_bewohnerStandPruefen`; am Plan „dorf 8 300“ (node) drei Leute des Hauses #614620, 502 von 784 Punkten binnen
            // 12 m Spur) — nie auf der Fahrbahn, nie in der Gasse: alle Ringe am Rand
            const amRand = true;
            for (const spurFrei of nurRand ? [true] : [true, false])
                for (let v = 0; v < RG.alle; v++) {
                    const { x, z } = KC.zugangRingPunkt(T, v, g.axis(wort + "vor" + v), g.axis(wort + "quer" + v));
                    if (gilt && !gilt(x, z)) continue;
                    if (yield* frei(x, z, amRand, tuer, raumR, haus, spurFrei))
                        return nimm(
                            {
                                x,
                                z,
                                blick: Math.atan2(ux, uz) + (g.axis(wort + "dreh") - 0.5) * 1.6,
                                anker, // er sieht von seiner Tür fort
                                // seine Tür am Netz (`_bewohnerAnTuer`: auch gerückt hängt er nahe ihr am Netz)
                                ...(knoten.length && { tuerVor: tuer, tuerKnoten: freiKnoten }),
                            },
                            amRand
                        );
                    yield;
                }
            return null;
        };
        // der Stand im Acker F (fachwerk `flurErdbau`: die lange Achse ex längs (cos φ, −sin φ), welt = mitte + (lx·c + lz·s,
        // −lx·s + lz·c) — bis hier drehte der Stand den Acker gegen den Plan: an schmalen Streifen stand er neben ihm)
        const feldStand = function* (g, F) {
            const c = Math.cos(F.phi || 0);
            const s = Math.sin(F.phi || 0);
            for (let v = 0; v < 32; v++) {
                // (im STÜCK, nie im Rechteck: die Gehre ist ein Keil, flur `flurImStueck` — `_flurImStueck` rückt den Wurf hinein)
                const P = realm._flurImStueck(F, (g.axis(`${v}:quer:feld`) * 2 - 1) * F.ex * 0.85, (g.axis(`${v}:laengs:feld`) * 2 - 1) * F.ez * 0.85, BW.saumM); // prettier-ignore
                if (!P) {
                    yield;
                    continue;
                }
                const [lx, lz] = P;
                const x = S.ox + F.cx + lx * c + lz * s;
                const z = S.oz + F.cz - lx * s + lz * c;
                if (yield* frei(x, z)) return nimm({ x, z, blick: g.axis("fdreh") * Math.PI * 2 });
                yield;
            }
            return null;
        };
        // DIE TÜREN der stehenden Häuser (die Tür, die Richtung aus dem Haus, die Rolle) — die Tür des Heims und die des Besuchs; und
        // DER EINGANG (fachwerk `eingangVon`, die EINE Regel von Plan, Vorplatz und Wirt): beim HOF-Haus das Tor vor dem Hof — dort hängt der
        // Gang am Netz und stehen die Stände, über den Hof geht er auf der Achse der Front (`orte.ein`); bis w28-bau-rezept lag sein Punkt im Hof
        const tueren = [];
        for (const [si, sl] of plan.slots.entries()) {
            const wx = S.ox + sl.x;
            const wz = S.oz + sl.z;
            const haus = steht.get(`${sl.seed >>> 0}@${Math.round(wx)},${Math.round(wz)}`);
            if (!haus) continue; // kein Haus, keine Leute
            const E = FC.eingangVor(sl); // wo man vor die Tür tritt — dieselbe Regel liest die Linse (fachwerk `eingangVor`)
            const [tx, tz, ex, ez] = [S.ox + E.tx, S.oz + E.tz, S.ox + E.ex, S.oz + E.ez];
            tueren.push({ si, sl, haus, tx, tz, ux: E.ux, uz: E.uz, ex, ez });
        }
        for (const T of tueren) legen(T.ex + T.ux * BW.vorM, T.ez + T.uz * BW.vorM);
        // DER REST DES WERKS (`_weltOffen` leute): je Person ihr Stand und ihr Besuch — er fällt mit jedem gestellten
        S.listeRest = 2 * tueren.reduce((a, T) => a + Math.max(0, SC.leuteVon(T.sl.ov) | 0), 0);
        // DIE ORTE DES PLANS (koerper-core `tagesOrte`: je stehendem Haus sein Slot mit seiner Rolle, der Platz, die Äcker —
        // jeder mit seinem Angebot) und der Stand eines Menschen an einem Ort: am eigenen Haus die Station (ein zweiter Stand
        // vor der Tür), an einem fremden der Ring am Rand der Gasse, auf dem Platz sein Stand dort, im Acker ein Stand in ihm
        const tuerVon = new Map(tueren.map((T) => [T.si, T]));
        // DAS UFER DES ORTS (rollen-des-tages, koerper `tagesOrte` wild.ufer): wo der Ort seinen Steg hat — der Anleger
        // (`_anlegerOrt`, Karte 2 planet.kopplung.siedlungslage#1: die erste nasse Stelle, an der das Wasser das Boot trägt), sein
        // Land-Ende plan-lokal; liegt dort kein Anleger, hat der Ort kein Ufer und keinen Fischer
        const anl =
            this._anleger && this._anleger.has("dorf:" + S.key) ? this._anleger.get("dorf:" + S.key) : undefined;
        const steg = anl === undefined ? this._anlegerOrt(S.ox, S.oz) : anl && anl.a;
        // (und die Tafeln am Platz, `_ortTafeln`: der Platz mit Tafel bietet Mahl und Treff, koerper `tagesOrte`)
        const tafelN = (S.tafelN = plan.platz ? this._ortTafeln(plan).length : 0); // (der Takt sieht, wenn sich das Feld ändert)
        const wild = { ...(steg && steg.a && { ufer: { x: steg.a.x - S.ox, z: steg.a.z - S.oz } }), tafeln: tafelN };
        // der Acker ist ein Ort, wo der Wirt ihn liegen lässt (`_ackerLiegt`, dasselbe Urteil wie das Register der Äcker). DIE GEHRE
        // LIEGT MIT IHREM STREIFEN (flur `flurMass`: EIN Besitz, EINE Parzelle — `gehre` {cx, cz} ist der Ort ihres Streifens): sie
        // fragt das Urteil an ihm, nie an der eigenen Mitte; fehlt ihr Streifen im Plan, ist sie kein Besitz und kein Ort (Fund
        // flur 26: bis hier urteilte die Gehre an ihrer eigenen Mitte und lag auch ohne ihren Streifen)
        const fe = plan.felder || [];
        const streifen = new Map(fe.filter((F) => F && !F.gehre).map((F) => [F.cx + "," + F.cz, F]));
        const liegt = (F) => !!F && this._ackerLiegt(S.ox + F.cx, S.oz + F.cz);
        const orte = KC.tagesOrte(
            plan,
            (si) => tuerVon.has(si),
            wild,
            (j) => liegt(fe[j].gehre ? streifen.get(fe[j].gehre.cx + "," + fe[j].gehre.cz) : fe[j])
        );
        const ortVon = new Map(orte.map((o, i) => [o.slot, i]));
        // KEIN ZIEL OHNE PLAN (tetrapoda `wegTeile` über den Grund des Wege-Netzes, `_wegeNetzGrund`): der Teil, an dem ein Stand
        // hängt — sein nächster frei erreichter Knoten, die Frage von `_bewohnerAnschluss`; zerfällt das Netz des Plans, trägt
        // ein Ort jenseits des Teils der eigenen Tür keinen Stand (der Kern bindet ohne ihn neu). An der Metropole (dorf 7 300)
        // liegen zwei Feldweg-Stücke 40 m und 87 m vom Straßennetz: 37 Feldarbeiter standen um 10 Uhr vor ihrer Tür, 49 am Abend
        // im Acker — „kein Weg im Dorf-Plan" (Probe zielplan).
        const NG = S.netzGrund || (S.netzGrund = this._wegeNetzGrund(plan, S.ox, S.oz));
        const teile = TC.wegTeile(NG.knoten.length, NG.kanten);
        const zerfaellt = teile.some((t) => t > 0);
        const teilVon = (o) => {
            if (!zerfaellt || !o) return 0;
            const c = realm._bewohnerGrundAn(NG, o, true);
            return c ? teile[c.i] : -1;
        };
        // DER ANSCHLUSS EINES ORTS ANS NETZ (pendler-anschluss): ein Haus hängt dort, wo man vor seine Tür tritt (der Punkt vor dem
        // Eingang, die Stände), an seinem ersten Knoten hinter keiner Wand (`_bewohnerGrundAn`) — Platz und Acker an ihrer Mitte. Bis
        // pendler-anschluss nahmen Bindung und Teil den nächsten Knoten der Mitte des Hauses: an der Werkstatt an der Kante der
        // Klippe lag er am Fuß der Wand (36 m), die Wahl sah dort den kurzen Weg, der Mensch ging 640 m. Sieht der Punkt vor der
        // Tür keinen Knoten, tritt man zur Seite (`_bewohnerTuerAm`) — ohne auch das an keinem: laut, und keiner wählt es (`tagesWege`:
        // Infinity). Die erste Fassung wog ein solches Haus nach der Luftlinie: an stadt-voll band eine Scheune, deren Tür keinen
        // Knoten sah, 9 Leute der Terrasse 60–122 m Luft, 536–644 m Weg — keiner kam um 10 Uhr an.
        let ortTeil = null;
        let wegZu = null;
        // (in Raten: je Ort ein Schritt der Liste — an stadt-voll 15 ms in EINEM Schritt über 1 000 Orte)
        const PLATZ_ANKER = [[0, -0.5], [0, 0.5], [0.5, 0], [-0.5, 0], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5], [-0.5, -0.5]]; // prettier-ignore
        const anschliessen = function* () {
            const [ortAm, ohneKnoten] = [[], []];
            for (const o of orte) {
                yield;
                const T = o.art === "platz" || o.art === "feld" ? null : tuerVon.get(o.slot);
                const p = T ? { x: T.ex + T.ux * BW.vorM, z: T.ez + T.uz * BW.vorM } : { x: S.ox + o.x, z: S.oz + o.z };
                // (der Platz hängt an seiner Mitte — steht dort eine Tafel, `_ortTafeln`, an der ersten freien Stelle seines
                // Rechtecks: im zweiten Dorf des Messorts stand die Tafel auf der Mitte, und der Platz hing an keinem Knoten)
                // DER ACKER HÄNGT AN SEINEM RECHTECK, NIE AM SCHRITT ZUR SEITE (omen-d-leute): wie der Platz an der Mitte und an
                // den acht Ankern seines Rechtecks, je der erste Knoten hinter keiner Wand (`_bewohnerGrundGang`). Bis hier ging jeder
                // Acker den Gang der Tür — der Schritt zur Seite (2–25 m, 16 Richtungen, je Punkt die 48 nächsten Knoten) trug in der
                // Flur, bis 550 m vom Netz des Dorfs, ≈ 600 Schritte je Acker: an Nami (343 Äcker im Plan) ≈ 200 000 Schritte unter der
                // Frist, `leute` stand bei 89 über eine Viertelstunde. Mit den Ankern ≈ 21 000, an keinem Knoten 9 statt 8 der ersten 165.
                const feld = o.art === "feld";
                const am = function* (q) {
                    if (!feld) return yield* realm._bewohnerTuerAmGang(NG, q, true);
                    const g = yield* realm._bewohnerGrundGang(NG, q, Infinity, true);
                    return g && { i: g.i, d: Math.hypot(q.x - g.k.x, q.z - g.k.z) };
                };
                let c = yield* am(p);
                const P = o.art === "platz" ? plan.platz : feld ? plan.felder[o.feld] : null;
                for (let k = 0; !c && P && k < PLATZ_ANKER.length; k++) {
                    const [u, w] = PLATZ_ANKER[k];
                    const [pc, ps] = [Math.cos(P.phi || 0), Math.sin(P.phi || 0)];
                    const [lu, lw] = [u * P.ex, w * P.ez];
                    c = yield* am({ x: p.x + lu * pc + lw * ps, z: p.z - lu * ps + lw * pc });
                }
                if (!c) ohneKnoten.push(`${o.art} ${feld ? "Acker " + o.feld : "#" + ((plan.slots[o.slot] || {}).seed >>> 0)} bei ${p.x.toFixed(1)}/${p.z.toFixed(1)}`); // prettier-ignore
                ortAm.push(c ? { k: c.i, d: c.d } : null);
            }
            // DIE ORTE OHNE KNOTEN: EINE Zeile je Liste mit ihrer Zahl und den ersten drei beim Namen (der Acker mit seiner Zahl im Plan,
            // nie dem Samen eines Slots — bis hier hieß jeder Acker „feld #0“, eine Zeile je Ort, an Daetert 48 je Liste)
            if (ohneKnoten.length)
                realm._bruchMelden(`BEWOHNER: ${ohneKnoten.length} Orte in „${plan.name || "?"}" hängen an keinem Knoten des Netzes (${ohneKnoten.slice(0, 3).join(" · ")}${ohneKnoten.length > 3 ? " …" : ""}) — keiner wählt sie`); // prettier-ignore
            // (vorab je Ort der Teil seines Knotens: wer wählt, wählt nur am Teil seiner Tür — der Stand prüft danach genau)
            ortTeil = ortAm.map((a) => (!zerfaellt ? 0 : a ? teile[a.k] : -1));
            // DER WEG ZU EINEM ORT (koerper `tagesWege`): die Bindung wählt nach dem Weg, den der Mensch über das Wege-Netz des
            // Plans GEHT, nie nach der Luftlinie (pendler-anschluss)
            wegZu = KC.tagesWege(TC, orte, NG, S.ox, S.oz, (o, i) => ortAm[i]);
        };
        // der Stand des Menschen P am Ort i, einen Gang von jedem seiner Stände (`seine`). Am Platz ohne freien Markt-Stand ein
        // eigener Stand auf dem Platz (`platzStand`): bis hier stand er dort, wo ihn der Morgengang hinstellte — sein Werk am
        // Platz WAR sein Platz-Stand (Steintal 22 Kinder), das Spiel nach dem Morgen am Markt kein Weg. Trägt auch der Platz
        // keinen mehr, bleibt er an seinem Stand vom Morgen; ein voller Platz bleibt voll (`platzVoll`: die Liste stellt nur
        // hinzu) — an stadt-voll suchte sonst jedes der 208 Kinder vergebens den ganzen Platz ab (die Liste 6,1 → 8,5 s)
        let platzVoll = false;
        // DER PLATZ AN DER TAFEL (tag-der-bewohner, koerper TAGES_GESETZ.tafel): wen der Tag mittags oder abends an den Platz
        // bindet, der sitzt an einer Tafel des Orts (`_ortTafeln` — dieselben, die die Welt dort stellt), Tafel um Tafel gefüllt,
        // dem Gegenüber zugewandt; erst wenn jeder Platz vergeben ist, steht er in der Gruppe am Platz (`platzStand`). Sein Stand
        // ist der Platz selbst (`sitz`: er rückt nie, `_bewohnerStandPruefen`). Die Tafel nimmt ihren Raum vor jedem Stand der Liste.
        // Bis hier stand das Mahl in Gruppen am Platz und saß ab leib-ruhe 9 einzeln am blanken Boden.
        // (`tafelKanon`: die Plätze in der Folge der Tafeln — Tafel ti, Platz pi; die Runde verteilt sie am Ende der Liste neu)
        // (je Stunde der Tafel eigene Plätze: der Mittag und der Abend füllen jeder die Tafeln von der ersten an)
        const tafelPlaetze = { mahl: [], abend: [] };
        const tafelKanon = [];
        for (const [ti, T] of (pz ? this._ortTafeln(plan) : []).entries()) {
            const anker = { x: S.ox + T.x, z: S.oz + T.z };
            legen(anker.x, anker.z);
            for (const [pi, p] of T.plaetze.entries()) {
                const q = { x: S.ox + p.x, z: S.oz + p.z, blick: p.blick, anker, ti, pi };
                legen(q.x, q.z);
                tafelKanon.push(q);
                for (const wo of ["mahl", "abend"]) tafelPlaetze[wo].push({ ...q, sitz: true });
            }
        }
        // DIE REIHEN DER ANDACHT (koerper `andachtBlock`): wer zur Abendglocke an den Bau seines Glaubens geht, steht in den Reihen vor
        // seiner Tür, der Tür zugewandt. Die Reihen stehen als EIN Block (TAGES_GESETZ.andacht.reihe `reihen` × `je`): der erste Fromme
        // sucht die Lage, an der jede Stelle des Blocks frei ist (`andachtWeiche`: der ganze Block weicht vor und quer), und legt sie
        // alle (`legen`) — die Folgenden füllen sie, die vordere Reihe zuerst, von der Achse nach außen. Trägt der Grund keinen Block
        // mit allen Reihen, steht einer mit weniger; wer über den Block hinaus kommt, steht in der nächsten freien Stelle dahinter.
        // Bis leib-ruhe-1 12 übersprang jede Reihe ihre belegte Stelle einzeln: der Stand des Kirchendieners hielt die erste Reihe,
        // am Messort standen 5 Fromme in 3 Reihen zu 1 · 3 · 1 — ein Haufen mit Lücken, keine Reihe
        const reihenBlock = new Map();
        const RAUM_REIHE = 2 * KC.LEIB.kapsel.radiusM + 0.01;
        const reihenStand = function* (i) {
            const T = tuerVon.get(orte[i].slot);
            if (!T) return null;
            const tuer = { x: T.ex + T.ux * BW.vorM, z: T.ez + T.uz * BW.vorM };
            const stelle = (A) => [T.ex + T.ux * A.vor - T.uz * A.quer, T.ez + T.uz * A.vor + T.ux * A.quer];
            const stand = (x, z, kn, rang) => nimm({ x, z, blick: Math.atan2(-T.ux, -T.uz), anker: { x: T.tx, z: T.tz }, reihe: rang, ...(knoten.length && { tuerVor: tuer, tuerKnoten: kn }) }); // prettier-ignore
            let B = reihenBlock.get(i);
            if (!B) {
                // (die Lage des Blocks gilt für alle — kein Stand eines Einzelnen, `seine`, entscheidet sie)
                const [mein, R] = [seine, KC.TAGES_GESETZ.andacht.reihe];
                B = { stellen: [], n: 0, vor: 0, quer: 0, k: 0, eigene: new Set() };
                seine = null;
                try {
                    suche: for (let r = R.reihen; r >= 1; r--)
                        for (const [vor, quer] of KC.andachtWeiche()) {
                            const st = [];
                            for (const A of KC.andachtBlock(r, vor, quer)) {
                                const [x, z] = stelle(A);
                                if (!(yield* frei(x, z, true, tuer, RAUM_REIHE, B.eigene))) break;
                                st.push({ x, z, kn: freiKnoten, rang: st.length + 1 });
                            }
                            if (st.length < r * R.je) continue;
                            for (const p of st) (legen(p.x, p.z), B.eigene.add(`${p.x},${p.z}`));
                            Object.assign(B, { stellen: st, vor, quer, k: r * R.je });
                            break suche;
                        }
                } finally {
                    seine = mein;
                }
                reihenBlock.set(i, B);
            }
            // (die nächste Stelle des Blocks, die einen Gang von seinen übrigen Ständen liegt, `seine`)
            for (let j = B.n; j < B.stellen.length; j++) {
                const p = B.stellen[j];
                if ((seine || []).some((q) => q && (q.x - p.x) ** 2 + (q.z - p.z) ** 2 < BW.gangM * BW.gangM)) continue;
                [B.stellen[j], B.stellen[B.n]] = [B.stellen[B.n], B.stellen[j]];
                B.n++;
                return stand(p.x, p.z, p.kn, p.rang);
            }
            for (; B.k < 60; B.k++) {
                const A = KC.andachtPlatz(B.k);
                const [x, z] = stelle({ vor: A.vor + B.vor, quer: A.quer + B.quer });
                if (yield* frei(x, z, true, tuer, RAUM_REIHE, B.eigene))
                    return (B.k++, B.eigene.add(`${x},${z}`), stand(x, z, freiKnoten, 1000 + B.k));
                yield;
            }
            return null;
        };
        // (der Schlüssel des Stands je Ort: die Tafel und die Reihe sind eigene Stände am Ort — der Abend nimmt den Platz des Mittags)
        const tafelDa = tafelKanon.length > 0;
        // (den Platz am Mittag bekommt nur, wer mittags an den Tisch seiner Bindung geht — der Posten und der Fleißige fern vom
        // Haus essen am Werk, koerper `_tagesWenden` mittagAmWerk: am Messort hielten die vier Leute des Gasthofs vier Plätze leer)
        const amWerk = (P) => {
            const [G, R] = [KC.TAGES_GESETZ, KC.TAGES_GESETZ.rollen[P.rolle] || {}];
            return !!R.mittagAmWerk || (!R.spiel && !!(G.zuege[KC.tagesZug(P.same)] || {}).mittagAmWerk && P.bind.werk !== P.heimI); // prettier-ignore
        };
        const tafelWo = (wo, i, P) =>
            tafelDa && (wo === "abend" || (wo === "mahl" && !amWerk(P))) && orte[i].art === "platz";
        // (die Reihen der Andacht trägt jeder, der am Abend an den Bau des Glaubens geht — der Fromme zur Glocke wie der Gast des
        // Abends: am Messort standen um 18.15 Uhr die Gäste der Kirche im Ring, von der Tür fort gewandt, zwischen den Reihen)
        const reiheWo = (wo, i) =>
            (wo === "andacht" || wo === "abend") && !!orte[i].bietet && orte[i].bietet.andacht > 0;
        const schluessel = (wo, i, P) => (reiheWo(wo, i) ? "a" + i : tafelWo(wo, i, P) ? wo[0] + i : i);
        const standAm = function* (P, i, wo) {
            const o = orte[i];
            seine = [P.heim, P.platz, ...P.am.values()];
            try {
                if (tafelWo(wo, i, P) && tafelPlaetze[wo].length) return nimm(tafelPlaetze[wo].shift(), false);
                if (reiheWo(wo, i) && o.art !== "platz" && o.art !== "feld") {
                    const st = yield* reihenStand(i);
                    if (st) return st;
                }
                // (das Kind spielt am Platz in der Gruppe seiner Kinder, `platzStand` oben: steht sein Stand am Platz in einem Kreis,
                // IST er sein Spiel — allein steht es am Stand, der Theke zugewandt, wie jeder, den der Tag an den Platz bindet)
                if (o.art === "platz" && P.rolle === "kind" && P.platz && P.platz.kreis) return P.platz;
                if (o.art === "platz") {
                    const st = (yield* marktStand(P.g)) || (yield* platzStand(P.g, wo + "|" + P.rolle));
                    return st || P.platz;
                }
                if (o.art === "feld") return yield* feldStand(P.g, plan.felder[o.feld]);
                const T = tuerVon.get(o.slot);
                return yield* ringStand(P.g, i === P.heimI ? "w" : "o" + i, T.ex, T.ez, T.ux, T.uz, null, i !== P.heimI, { x: T.tx, z: T.tz }); // prettier-ignore
            } finally {
                seine = null;
            }
        };
        // DIE BINDUNG (der Kern wählt, `tagesBindung`): je Bedürfnis `namen` der Ort des Menschen P; der Wirt stellt den Stand
        // (je Ort einen, `am`) — trägt ein Ort keinen freien mehr oder hängt sein Stand an einem anderen Teil des Netzes (`voll`),
        // bindet der Kern ohne ihn neu, höchstens achtmal; daheim (der Index seines Hauses) trägt der Stand vor der Tür, den
        // Tisch drinnen die Tür (koerper-core `tagesPlan`). Liefert (wo) → sein Stand dort oder null.
        const binden = function* (P, namen) {
            for (let v = 0, neu = true; neu && v < 8; v++) {
                // (`freund`: ein Haus, das Besuch bietet, nimmt ihn nur, wenn dort einer der Seinen wohnt — unten, der Besuch)
                P.bind = KC.tagesBindung(TC, P.same, P.rolle, P.heimI, orte, (o, i) => P.voll.has(i) || (i !== P.heimI && ortTeil[i] !== P.heimTeil) || (P.freund && i !== P.heimI && o.bietet && o.bietet.besuch > 0 && !P.freund.has(i)), wegZu, P.jahre, P.bauer); // prettier-ignore
                neu = false;
                for (const wo of namen) {
                    const i = P.bind[wo];
                    if (i < 0 || P.am.has(schluessel(wo, i, P)) || (i === P.heimI && wo !== "werk")) continue;
                    const st = i === P.heimI && P.rolle === "wohnhaus" ? null : yield* standAm(P, i, wo);
                    P.am.set(schluessel(wo, i, P), st);
                    if (i !== P.heimI && (!st || teilVon(st) !== P.heimTeil)) neu = P.voll.add(i);
                }
            }
            // DAHEIM TRÄGT NUR DAS WERK EINEN STAND (mensch-zahlen): der Abend daheim sitzt vor der Tür, der Tisch daheim ist
            // drinnen — der Plan ohne Ort (`tagesPlan`). Bis hier reichte der Griff den Stand des Werks vor dem eigenen Haus auch
            // als Abend und als Tisch durch: wer in einem Haus mit Rolle wohnt, aß mittags draußen an seinem Werk, und sein Abend
            // daheim las sich als Treff (an stadt-voll 10 der ersten 100, gate:kreatur-takt bewohner „daheim am Werk")
            return (wo) => {
                const i = P.bind[wo];
                return i < 0 || P.voll.has(i) || (i === P.heimI && wo !== "werk") ? null : P.am.get(schluessel(wo, i, P)) || null; // prettier-ignore
            };
        };
        const liste = [];
        const besuche = [];
        const pendel = [];
        // ERST STEHT JEDER VOR SEINER EIGENEN TÜR (pendler-anschluss): der Stand vor der Tür und der am Platz für jeden Bewohner
        // jedes Hauses, dann erst die Bindung (deren Stationen und Gäste stehen in den Ringen fremder Türen). Bis hier band jeder,
        // sobald er stand — die Station eines Werks nahm den Ring einer Tür, deren Leute noch nicht standen; seit der Stand nahe
        // seiner Tür am Netz hängt (`frei`), fand an stadt-voll so mancher Bewohner nur noch Stände jenseits (1 368 → 1 349
        // Leute; erst die eigene Tür: 1 366, je 17 und 19 ohne Stand vor der Tür, laut).
        const geboren = [];
        for (const T of tueren) {
            const { si, sl, haus, tx, tz, ux, uz, ex, ez } = T;
            const n = SC.leuteVon(sl.ov);
            if (!(n > 0)) continue;
            const rolle = typeof sl.rolle === "string" ? sl.rolle : "wohnhaus";
            const [tuer, vor] = [{ x: tx, z: tz, blick: Math.atan2(-ux, -uz), haus }, { x: tx + ux * BW.vorM, z: tz + uz * BW.vorM }]; // prettier-ignore
            const ein = ex !== tx || ez !== tz ? { x: ex + ux * BW.vorM, z: ez + uz * BW.vorM } : null; // vor dem Hof-Tor
            const heimI = ortVon.get(si);
            // DIE STÄNDE DES HAUSHALTS (koerper ZUGANG_GESETZ: der Haushalt steht beisammen und teilt seine Stände): je Haus seine
            // Heim-Stände (`daheim`, die persönliche Distanz zu den Seinen) — wer im Ring keinen eigenen findet, steht am Stand eines der
            // Seinen (`hausStaende`, der Reihe nach: der Slot gehört dem, der ihn gerade nutzt). Ein Haus OHNE jeden Stand hat keinen
            // Zugang: EINE Zeile je Haus mit dem Grund am Plan (koerper `hausZugang`), und seine Leute stehen vor der Tür (`vor` — der
            // Punkt, an dem jeder Weg des Hauses hängt). Bis hier ließ der Wirt jeden ohne Stand still weg, mit einer Zeile je Kopf: an
            // der Stadt Sewert (GTX 5.12.) 15 Häuser, am Markt Daetert das pfarrhaus #16036.
            const [daheim, hausStaende, ohne] = [new Set(), [], []];
            for (let k = 0; k < n; k++) {
                yield;
                S.listeRest--;
                const g = this._rollGenome(`${plan.seed >>> 0}:${si}:${k}`, "bewohner");
                // SEIN ALTER (koerper ALTER_GESETZ: die Epoche des Plans, sein Platz im Haushalt — die erste Person erwachsen): wer
                // jünger ist als kindJ, trägt die Rolle des Kinds (TAGES_GESETZ.rollen.kind: das Spiel; sein Alter geht in die Bindung — das fleißige hilft am Werk seines Hauses erst ab kindHilftAbJ)
                const epoche = { jahr: plan.jahr, rang: k, n };
                const jahre = this._bewohnerJahre(
                    this._rollGenome(`${plan.seed >>> 0}:${si}:${k}`, "humanoid"),
                    epoche
                );
                const kind = jahre < KC.ALTER_GESETZ.kindJ;
                const heim = yield* ringStand(g, "", ex, ez, ux, uz, null, false, { x: tx, z: tz }, daheim);
                if (heim) (daheim.add(`${heim.x},${heim.z}`), hausStaende.push(heim));
                const P = { sl, si, k, g, rolle: kind ? "kind" : rolle, jahre, epoche, tuer, vor, ein, heimI, heim, platz: null }; // prettier-ignore
                if (!heim) ohne.push(P);
                geboren.push(P);
            }
            for (const [j, P] of ohne.entries()) P.heim = hausStaende[j % hausStaende.length] || null;
            if (ohne.length && !hausStaende.length) {
                // (die Leute des Hauses ohne Zugang stehen vor seiner Tür: der Punkt vor dem Eingang, sein Knoten wie jeder Stand)
                const st = { x: (ein || vor).x, z: (ein || vor).z, blick: Math.atan2(ux, uz), anker: { x: tx, z: tz } };
                for (const P of ohne) P.heim = st;
                this._bruchMelden(`BEWOHNER: ${rolle} #${sl.seed >>> 0} in „${plan.name || "?"}“ bei ${tx.toFixed(1)}/${tz.toFixed(1)} hat keinen Zugang — kein Stand vor der Tür für ${n} Leute (${this._bewohnerZugangGrund(S, si)}); sie stehen vor der Tür`); // prettier-ignore
            }
        }
        // DER SATZ STEHT MIT SEINEM STAND VOR DER TÜR (bewohner15, Gebot 7: ein Ort lebt, sobald sein erster Mensch steht): je Person
        // ihr Satz, sobald jeder vor seiner Tür steht — Platz, Bindung und Besuch füllen DENSELBEN Satz danach (unten), und die Liste
        // lebt ab hier (`_bewohnerVorLeben`): wer im Blick steht, wird geboren und steht, wo sein Tag ihn ohne Bindung sieht (vor
        // seiner Tür, drinnen daheim). Die Stände sind dieselben wie zuvor — nur die Stunde, ab der man sie sieht, rückt vor. Bis hier
        // entstand der Satz erst in der Bindung, und die Siedlung lebte erst nach der ganzen Liste: am Markt Daetert (695 Leute,
        // Meister-Welt 6.12. nach dem Laden) 1 022 Takte Werk, 50 Leute im Bild nach 74,3 s. Das Band: Cournoyer 2015 (GDC, „Massive
        // Crowd on Assassin's Creed Unity“) — der Mensch steht als Puppe im Bild (12–40 m), bevor seine volle KI ihn trägt
        for (const P of geboren) {
            const { sl, si, k, g, rolle, epoche, tuer, vor, ein, heim, jahre } = P;
            const u = undefined;
            // prettier-ignore
            // (die Zeilen wie der Satz der Bindung sie trug: wer er ist · der Leib · der Takt der Köpfe · der Tag · der Gang · Steuer und Bestand)
            const satz = {
                    sied: S,
                    heim: sl.seed >>> 0, rolle, beruf: rolle === "kind" ? "kind" : "hof", same: Math.floor(g.axis("tag") * 4294967296) >>> 0, epoche,
                    orte: { tuer, vor, ein, heim, platz: null, werk: null, mahl: null, abend: null, andacht: null, besuch: null, spiel: null, einkauf: null, einkaufRunde: null, hilft: false, streife: null, tag: Math.floor(+(this.state.worldMeta && this.state.worldMeta.tag) || 0), jahre },
                    seed: `${plan.seed >>> 0}:${si}:${k}`, atem: g.axis("atem") * 10, leib: null, uhr: 0, takt: 0, frist: null,
                    genom: u, gestalt: u, groesse: u, breite: u, tiefe: u, farben: u, tonZeilen: u, koennen: u, beinL: u, tempo: u, tempoBand: u, gangTempo: u, gangBand: 0, satzOrt: u,
                    nr: u, ruht: u, rk: u, uhrAb: u, animDt: u, d2: u, kreis: u, nah: u, lageNeu: u, ankunft: u, x: u, z: u,
                    blick: u, begegnet: u, kopfY: u,
                    ziel: u, akt: u, drinnenSoll: u, drinnen: u, da: u, hinaus: u, stand: u, tagVon: u, tagAb: u, zielUhr: u, planT: u,
                    drehen: u, platz: u, weichen: null, brand: null, gegner: null, gruss: null,
                    kette: null, pfadM: null,
                    weg: u, wi: u, linie: u, tag: u, wegRest: u, wegRestAb: u, gegangen: u, gehDt: u, gehE: u, rueck: u,
                    tempoTag: u, tempoJetzt: u, vx: u, vz: u, _gait: u, _gaitW: u, walkPhase: u,
                    sohleG: u, sohleY: u, sichtK: u, wagen: u, amSteuer: u, bestand: null, bestandBild: null, werkzeug: null, beuteTag: u,
                };
            liste.push(Object.defineProperties(satz, AnazhRealm.BEWOHNER_SATZ));
        }
        yield* this._bewohnerVorLeben(S, liste);
        // DER STAND AM MARKT GEHT ZUERST AN DEN EINKÄUFER (tages-gesetz, koerper `tagesEinkaeufer`): je Haushalt — die Leute hinter
        // EINER Tür — steht erst der, den der Kern zum Einkauf am Markt-Morgen wählt (nach der Rolle seines Hauses; `_einkaufAnlegen`
        // wählt nach der letzten Rolle neu, unter denen mit Stand), dann jeder andere in der Reihe der Türen. Der Platz trägt nur so
        // viele Stände, wie Raum ist (`platzStand`, an stadt-voll 377 für 1 356 Menschen); bis hier nahm ihn die Reihe der Türen,
        // und von 295 Einkäufern standen 221 ohne Stand am Markt: sie kauften nie (um 8 Uhr 11 im Akt einkauf statt ≈ 40).
        if (typeof KC.tagesEinkaeufer !== "function") return AnazhRealm._kernPflichtBruch("koerper:tagesEinkaeufer");
        const jeTuer = new Map();
        for (const P of geboren) {
            const L = jeTuer.get(P.tuer);
            if (L) L.push(P);
            else jeTuer.set(P.tuer, [P]);
        }
        const zuerst = new Set();
        for (const L of jeTuer.values()) {
            const glieder = L.map((P) => ({ same: Math.floor(P.g.axis("tag") * 4294967296) >>> 0, rolle: P.rolle }));
            const w = KC.tagesEinkaeufer(glieder);
            if (w >= 0) zuerst.add(L[w]);
        }
        // DAS KIND STEHT NACH IHM, VOR DER REIHE DER TÜREN (TAGES_GESETZ.rollen.kind: es spielt den Tag über am Platz, in der Gruppe
        // der Kinder, `platzStand`): der Markt-Morgen gehört dem Einkäufer (der Kern wählt ihn, `tagesEinkaeufer`), die Gruppen der
        // Kinder nehmen, was der Platz danach trägt. Stand das Kind vor ihm (menge-voll-1), nahmen die Kreise der Kinder das Rechteck:
        // an stadt-voll trugen 27 Einkäufer einen Stand am Platz (danach 192), um 8 Uhr standen 43 Menschen im Bild (danach 131), der
        // Bewohner traf 2,82 andere je Tag (danach 10,4; gate:kreatur-takt mengebild · seuche)
        const kind = (P) => P.rolle === "kind";
        for (const P of [
            ...[...zuerst].filter((P) => !kind(P)),
            ...geboren.filter(kind),
            ...geboren.filter((P) => !kind(P) && !zuerst.has(P)),
        ])
            P.platz = yield* platzStand(P.g, "platz|" + P.rolle);
        yield* anschliessen();
        for (const { g, rolle, jahre, heimI, heim, platz } of geboren) {
            yield;
            const same = Math.floor(g.axis("tag") * 4294967296) >>> 0;
            // DIE BINDUNG (`binden`): das Werk, der Tisch, der Abend — der Besuch folgt, wenn jeder steht
            const P = {
                g,
                same,
                rolle,
                jahre,
                heimI,
                heim,
                heimTeil: teilVon(heim),
                platz,
                am: new Map(),
                voll: new Set(),
                freund: null,
                bind: null,
                bauer: false,
                pendelI: -1,
            };
            const ort = yield* binden(P, ["werk", "mahl", "abend", "andacht"]);
            const bind = P.bind;
            // (der Weg zum Werk, den er geht — die Pendel-Form der Siedlung, `pendelKS` unten)
            if (bind.werk >= 0 && bind.werk !== heimI && !kind(P))
                P.pendelI = pendel.push(wegZu(orte[heimI], orte[bind.werk], bind.werk)) - 1;
            const werk = ort("werk") || (bind.werk === heimI && rolle !== "wohnhaus" ? heim : null);
            // der Beruf nennt das Werk: die Rolle seines Hauses, der Markt, der Acker, die Art des Orts — ohne Ort der Hof
            const wA = werk && bind.werk !== heimI ? orte[bind.werk].art : rolle;
            const beruf = rolle === "kind" ? "kind" : !werk ? "hof" : wA === "platz" ? "markt" : wA;
            // DIE BINDUNG FÜLLT DEN SATZ, DER SCHON LEBT (bewohner15): Beruf und die Orte der Bindung gehen in DENSELBEN Satz und
            // in DIESELBEN Orte (seine Felder trägt er seit dem Stand vor der Tür, oben — Lehre 25: EINE versteckte Klasse; was der
            // Takt indes an ihnen schrieb, das Spiel des Abends, bleibt); wer schon steht, liest seinen Tag neu, sobald die Liste ganz ist
            // (`_bewohnerVollAb`)
            const satz = liste[besuche.length];
            satz.beruf = beruf;
            Object.assign(satz.orte, { platz, werk, mahl: ort("mahl"), abend: ort("abend"), andacht: ort("andacht"), hilft: !!bind.hilft }); // prettier-ignore
            besuche.push(P);
        }
        // DIE KREISE DER SPIELENDEN (menge `gruppe` · `kreis`): der Kreis eines Kinds steht mit seinem Stand am Platz, bevor der Tag sein
        // Spiel bindet — erst danach ist bekannt, wer dort spielt (sein Werk IST sein Platz, `standAm`). Die Spielenden nehmen die
        // Plätze der Kreise, die größten zuerst, ganz; wer anderswo spielt oder hilft, die übrigen (gangM von jedem seiner Stände —
        // auch vom Platz an der Tafel und in der Reihe der Andacht, die der Tag zuerst nimmt —, im Teil seiner Tür). Bis hier
        // spielte um 12 Uhr in 15 von 26 Kreisen der Kinder höchstens einer (Stadt, dorf 7 120)
        {
            const inKreis = liste.filter((b) => b.rolle === "kind" && b.orte.platz && b.orte.platz.kreis);
            const spielt = (b) => b.orte.werk === b.orte.platz;
            const kreise = new Map();
            for (const b of inKreis) (kreise.get(b.orte.platz.kreis) || kreise.set(b.orte.platz.kreis, []).get(b.orte.platz.kreis)).push(b.orte.platz); // prettier-ignore
            const plaetze = [...kreise.values()].sort((a, c) => c.length - a.length).flat();
            const frei = [...inKreis.filter(spielt), ...inKreis.filter((b) => !spielt(b))];
            const passt = (b, st) =>
                teilVon(st) === teilVon(b.orte.heim) &&
                [b.orte.heim, b.orte.werk, b.orte.mahl, b.orte.abend, b.orte.andacht].every(
                    (o) => !o || o === b.orte.platz || (o.x - st.x) ** 2 + (o.z - st.z) ** 2 >= BW.gangM * BW.gangM
                );
            const neu = new Map();
            for (const st of plaetze) {
                const i = frei.findIndex((b) => passt(b, st));
                if (i >= 0) neu.set(frei.splice(i, 1)[0], st);
            }
            // (die Zuordnung gilt nur ganz: trägt ein Kind keinen der Plätze, sagt es die Liste laut und jedes behält seinen)
            if (frei.length)
                this._bruchMelden(
                    `BEWOHNER: die Kreise der Spielenden in „${plan.name || "?"}“ tragen ${frei.length} Kinder nicht`
                );
            else
                for (const [b, st] of neu) {
                    const alt = b.orte.platz;
                    for (const k of Object.keys(b.orte)) if (b.orte[k] === alt) b.orte[k] = st;
                }
        }
        for (const [i, b] of liste.entries()) {
            yield;
            S.listeRest--;
            // DER BESUCH (koerper-core `tagesBindung`: die Tür eines anderen Hauses, `besuchFernM` fern von seiner Tür und seinem
            // Markt) — gebunden, wenn jeder seinen Stand vor der eigenen Tür, am Platz und am Werk hat (er nimmt keinem den Platz).
            // DER BESUCH GILT DEN SEINEN (mensch.geist.netz#1, bewohner-satz): nur ein Haus, in dem einer seiner Sympathie-Gruppe
            // wohnt (`b.freunde`, der Lebenslauf) — unter ihnen wählt der Kern wie bisher nach Weg und Angebot. Bis hier wählte er
            // jedes Haus fern von Heim und Platz: am Messstand Steintal 0 von 89 Besuchen bei einem Bekannten.
            // DIE SCHICHTEN DES BESUCHS (Dunbar: 15 · 50 · 150, LEBENSLAUF.freunde.schichten): wohnt keiner der Sympathie-Gruppe in
            // einem Haus, das der Kern fern genug nennt, gilt der Besuch der nächsten Schicht. Bis hier blieb er dann ohne Besuch
            // und ging einen Weg weniger (CI voll 11/18: Steintal gasthaus #419347 3 Wege, Soll 4–10; main 4).
            const P = besuche[i];
            for (const n of AnazhRealm.LEBENSLAUF.freunde.schichten) {
                P.freund = new Set();
                for (const f of this._bewohnerLauf(S, b, "kreis", n))
                    if (ortVon.has(f.si)) P.freund.add(ortVon.get(f.si));
                b.orte.besuch = (yield* binden(P, ["besuch"]))("besuch");
                if (b.orte.besuch) break;
            }
        }
        // JEDER STAND TRÄGT SEINEN HÄNDLER (w28-stadt-grammatik; koerper TAGES_GESETZ.rollen.haendler, fachwerk `platzAnziehung`
        // „haendler"): je Stand des Plans EIN Bewohner mit der Rolle des Händlers — sein Werk ist der Punkt hinter der Theke,
        // über sie den Gästen zugewandt, das Mittag hält er durch (wie der Wirt des Gasthauses). Gewählt aus dem Plan: wer
        // sein Werk am Platz hat (der Kaufmann), sonst wer in einem Wohnhaus wohnt — je der, dessen Tür dem Stand am nächsten
        // liegt; nie die zwei, die einen Wagen tragen (`amWagen`). Bis hier stand hinter der Theke, wer zufällig zuerst dorthin
        // gewürfelt wurde: im ersten Bild des Markts stand ein Stand ohne Händler.
        // DIE ZWEI AM WAGEN sind die eines Hauses, das einen Wagen trägt (fachwerk `verkehrVon`: je `hausJeWagen` Häuser EINER, der
        // Erste fährt bei Tag, der Zweite bei Nacht, `_verkehrAnlegen`). Bis hier galten die ersten zwei JEDES Hauses der Stadt als
        // Fahrer: kein Stand, keine Wache, kein Jäger, kein Bauer unter ihnen — am Ort Miwert (10 Köpfe, 42 Äcker) 0 Bauern und
        // 0 Händler an drei Ständen.
        // DER RANG DES TRÄGERS steht im Kern (fachwerk `marktTraeger`, MARKT_GESETZ.traeger: Markt, Wohnhaus, Kaufmann, jedes Haus des
        // Lebens): bis hier kannte die Wahl nur Markt und Wohnhaus, und ein Platz ohne beide trug keinen Händler
        const wagenHaus = new Set(FC.verkehrVon(plan).slots);
        const amWagen = (b) => wagenHaus.has(+b.seed.split(":")[1]) && +b.seed.split(":")[2] < 2;
        if (typeof FC.marktTraeger !== "function") return AnazhRealm._kernPflichtBruch("fachwerk:marktTraeger");
        const kandidaten = liste.filter((b) => b.rolle !== "haendler" && !amWagen(b));
        const traeger = FC.marktTraeger(
            plan,
            kandidaten.map((b) => ({
                rolle: b.rolle,
                beruf: b.beruf,
                x: b.orte.tuer.x - S.ox,
                z: b.orte.tuer.z - S.oz,
            }))
        );
        for (const P of AZ.punkte) {
            if (P.art !== "haendler") continue;
            const T = traeger.find((t) => t.stand === P.stand);
            const wer = T && T.wer >= 0 ? kandidaten[T.wer] : null;
            if (!wer) {
                this._bruchMelden(
                    `BEWOHNER: Marktstand ${P.stand} in „${plan.name || "?"}" — kein Händler (keiner trägt ihn)`
                );
                continue;
            }
            const [x, z] = [S.ox + P.x, S.oz + P.z];
            wer.rolle = wer.beruf = "haendler";
            wer.orte.werk = {
                x,
                z,
                blick: Math.atan2(P.fx, P.fz),
                anker: { x: x + P.fx * 4, z: z + P.fz * 4 },
                gilt: amPlatzRand,
                art: amPlatzRand,
                stand: P.stand,
            };
        }
        // DIE WACHE (mensch.macht.recht#1, bewohner-satz; koerper TAGES_GESETZ.rollen.waechter · nachtwaechter): je Posten ein Wächter
        // am Tag und einer in der Nacht. Die Zahl der Posten ist das Band des Lebenslaufs (LEBENSLAUF.wache: ein Posten je `jeKoepfe`
        // Köpfe, die ummauerte Siedlung mindestens einen), ihre Orte nennt der Plan: das erste Tor der Mauer, der Platz, die
        // übrigen Tore, dann wieder der Platz. Gewählt wie der Händler: der Erwachsene, dessen Tür dem Posten am nächsten liegt (wer
        // im Wohnhaus wohnt vor dem Werk eines Hauses, nie die zwei am Wagen, `amWagen`); sein Werk ist sein Stand am
        // Posten, seine Waffe trägt der Lebenslauf (`waffe`, die Hand: `_stoffstromHand`). Bis hier trug kein Bewohner die Rolle,
        // die das Gesetz des Tags kennt: am Messstand Steintal (89 Köpfe, vier Tore) 0 Wachen.
        const WL = AnazhRealm.LEBENSLAUF.wache;
        const tore = [];
        for (const t of (plan.mauer && plan.mauer.gates) || []) {
            const R = plan.mauer.R || 0;
            const [gx, gz] = Number.isFinite(t.x) ? [t.x, t.z] : [Math.cos(t.th) * R, Math.sin(t.th) * R];
            const l = Math.hypot(gx, gz);
            if (!(l > WL.torInnenM)) continue;
            const k = 1 - WL.torInnenM / l;
            tore.push({ x: S.ox + gx * k, z: S.oz + gz * k, fort: Math.atan2(gx, gz) });
        }
        const amPlatz = pz ? { x: S.ox + pz.cx, z: S.oz + pz.cz } : null;
        // DIE WACHE IST IHR POSTEN (Meisterkarte 2 mensch.macht.megastadt#1): trägt der Plan einen Bau der Wache (fachwerk
        // BAU_NUTZUNG.wache), ist die Tür jedes solchen Baus ein Posten vor allen anderen, den Blick vom Bau fort — die Zahl der
        // Posten mindestens die der Wachen. Bis hier nannten allein Tore und Platz die Posten: die Megastadt hat keins von beiden,
        // und keiner rückte aus der Wache aus (die Station: „1 Bauten mit der Rolle Wache … 0 davon bewaffnet“).
        const anWache = new Map();
        for (const b of liste)
            if (b.rolle === "wache" && !anWache.has(b.heim)) {
                const t = b.orte.tuer;
                anWache.set(b.heim, { x: t.x, z: t.z, fort: t.blick + Math.PI });
            }
        const posten = [...anWache.values(), ...tore.slice(0, 1), ...(amPlatz ? [amPlatz] : []), ...tore.slice(1)];
        const nPosten = Math.max(anWache.size, tore.length ? 1 : 0, Math.round(liste.length / WL.jeKoepfe));
        // DER POSTEN IM FREIEN IST EINE FUNKTION VON PLAN UND BAUTEN (jaeger-stand): sein Wurf fragt nur die Bauten (`frei` mit
        // `bauten`), die Natur richtet der Stand selbst vom Ursprung (`_bewohnerStandPruefen`). Bis hier las der Wurf das
        // Blocker-Netz, wie es beim Werk der Liste stand: die erste Liste gab dem Jäger am Revier den Ursprung 118,2/−192,3 (Stufe 1
        // des Rings), jede Liste nach der Abwesenheit 114,8/−186,1 (Stufe 4; gate:kreatur-takt bewohner, Wiederkehr 4 von 1424
        // über ±2 m, max 8,589 m, jaeger #773347 — unter swiftshader wanderte die Zahl, 5 × 11,513 m).
        // DER STAND LIEGT AN EINER SÄULE MIT EINEM BODEN, DEN JEDER GANG ERREICHT: der Stand trägt den Boden, auf den die Ankunft
        // ihn stellt (die Oberkante der Säule, `_bewohnerStellen`), nur wenn der Gang dort ankommt — von JEDEM Knoten, an dem der
        // Leib anschließen kann (die `anschlussN` nächsten des Grunds mit einer Geraden frei von Bauten: unter ihnen wählt
        // `_bewohnerAnschluss`, sobald der Wald steht), Schritt für Schritt (`WL.ring.schrittM`, der Halt des Grunds) auf dem
        // Boden, den jeder Schritt liest (`_koerperBodenUnter` ab der Sohle des letzten: in der Luft abwärts zum nächsten Boden,
        // im Fels die Säule — der Leser von `_bewohnerSchritt`). Bis hier ging ein gerader Zwilling von EINEM Knoten
        // (`_bewohnerTuerAm`): der Leib kam 90 m über Land von einem anderen, fiel an der Kante der Schlucht auf ihren Grund und
        // stand unter dem Überhang (Sohle 36,17 m, Säule 45,14 m: „Stand nach dem Gang“ 8965 mm). Der gerückte Stand hält dasselbe
        // (`gilt`): vom Boden des Ursprungs erreicht der Gang seinen Boden. Die erste Wand fragte jeden Meter bis 64 m unter dem
        // Stand nach Fels — sie verwarf jede Höhle im Grund und mit ihr den Posten am Tor der Stadt (zielplan: „der Posten 0 in
        // Villaalto — kein freier Stand“); die zweite fragte nur den Boden des Ankers — das Revier liegt oben, der Jäger kam von unten
        // (in Raten: je `WL.ring.rateN` Schritte des Gangs ein Schritt der Liste — bis hier trug EIN Schritt der Liste den Gang von
        // einem Knoten ganz: Meister-Welt 4.12., Debaunert, Schritte der Liste bis 23 ms, 141 429 Böden in einer Liste)
        // DER SCHRITT LIEST DAS HÖHENFELD DER WEGE (`_bodenFeldUnter`, bewohner8), der letzte den Boden selbst — die Antwort am Stand
        // ist das Gesetz (bis hier fragte jeder Schritt den Boden: 349 200 der 578 663 Böden einer Liste am Markt Daetert)
        const bodenGangIn = function* (ax, az, y, ex, ez, h) {
            const n = Math.max(1, Math.ceil(Math.hypot(ex - ax, ez - az) / WL.ring.schrittM));
            for (let i = 1; i <= n && Number.isFinite(y); i++) {
                const [qx, qz] = [ax + ((ex - ax) * i) / n, az + ((ez - az) * i) / n];
                y = i < n ? realm._bodenFeldUnter(qx, y, qz) : realm._bodenFeldStand(qx, y, qz);
                if (i % WL.ring.rateN === 0) yield;
            }
            return !(Math.abs(y - h) > AnazhRealm.PLAYER_STEP_UP);
        };
        const bodenGang = (ax, az, y, ex, ez, h) => {
            const it = bodenGangIn(ax, az, y, ex, ez, h);
            for (let w = it.next(); ; w = it.next()) if (w.done) return w.value;
        };
        // DER GANG KOMMT VOM KNOTEN DER NAHT (bewohner2, Gebot 7: die Kosten an der Änderung, nie an der Ferne des Netzes): gegangen
        // wird von jedem Knoten, an dem der Leib anschließen kann, der höchstens `naehtM` hinter dem ersten frei erreichten liegt —
        // dieselbe Naht, die das Gesetz des Zugangs einem Stand als Umweg zur Tür lässt (koerper ZUGANG_GESETZ.naehtM); wen Baum und
        // Fels weiter fort drängen, der geht einen Umweg, den kein Stand trägt. Bis hier ging der Boden von jedem der 48 nächsten
        // Knoten, wie fern auch: am Markt Daetert (Meister-Welt 5.12., 152 Leute) trug `_koerperBodenUnter` 8,8 s von 11,0 s der
        // Liste — 347 388 Böden für die Posten, die Runden der Wache und den Jäger am Revier hinter den Äckern
        // (→ der Boden des Stands, wenn jeder Gang ihn erreicht, sonst NaN; der Boden jedes Knotens EINMAL je Liste, `knotenBoden`)
        const knotenBoden = new Map();
        const kBoden = (k) => knotenBoden.get(k) ?? knotenBoden.set(k, realm._koerperBodenUnter(k.x, NaN, k.z)).get(k); // prettier-ignore
        const erreicht = function* (x, z) {
            const h = realm._koerperBodenUnter(x, NaN, z);
            if (!Number.isFinite(h)) return NaN;
            const q = { x, z };
            let bis = Infinity;
            for (const c of (NG.raster || (NG.raster = knotenRaster(NG.knoten)))(x, z, BW.anschlussN)) {
                if (c.d > bis * bis) break;
                if (realm._bewohnerWand(q, c.k, false, 0, true)) continue;
                if (bis === Infinity) bis = Math.sqrt(c.d) + BW.naehtM;
                if (!(yield* bodenGangIn(c.k.x, c.k.z, kBoden(c.k), x, z, h))) return NaN;
                yield;
            }
            return h;
        };
        const postenStand = function* (g, P) {
            for (let v = 0; v < WL.ring.alle; v++) {
                const r = WL.ring.r0M + Math.floor(v / WL.ring.jeStufe) * WL.ring.stufeM;
                const a = g.axis(`${v}:postenstand`) * 2 * Math.PI;
                const [x, z] = [P.x + Math.cos(a) * r, P.z + Math.sin(a) * r];
                // am Tor sieht er hinaus
                const h = (yield* frei(x, z, true, null)) ? yield* erreicht(x, z) : NaN;
                if (Number.isFinite(h)) {
                    const gilt = (qx, qz) => bodenGang(x, z, h, qx, qz, realm._koerperBodenUnter(qx, NaN, qz));
                    return nimm({ x, z, blick: P.fort, anker: { x: P.x, z: P.z }, gilt });
                }
                yield;
            }
            return null;
        };
        // DIE RUNDE DER WACHE (rollen-des-tages, koerper `tagesStreife`): die Punkte ihres Reviers sind Knoten des Netzes, das man
        // geht (`S.netzGrund`), gewählt nach dem Weg vom Posten über das Netz (tetrapoda `wegLaengen` vom Knoten des Postens, je
        // Knoten einmal gemessen) — je Punkt ein Stand am Rand der Gasse (`postenStand`, der Blick fort vom Posten)
        const laengen = new Map();
        const lang = (i) => laengen.get(i) || laengen.set(i, TC.wegLaengen(NG.knoten.length, NG.kanten, i)).get(i);
        const waechter = [];
        for (let pi = 0; pi < nPosten && posten.length; pi++) {
            const P = posten[pi % posten.length];
            for (const rolle of WL.rollen) {
                // am Platz hält ihn, wer dort schon steht: sein Stand ist der, den ihm das Gesetz des Platzes gab (`platzStand` — der
                // Platz der Stadt ist voll, wenn die Wache gewählt wird); am Tor ein freier Stand im Ring um den Posten
                const amPl = P === amPlatz;
                let [wer, dMin, guete] = [null, Infinity, 0];
                for (const b of liste) {
                    if (b.rolle === "kind" || b.rolle === "haendler" || WL.rollen.includes(b.rolle)) continue;
                    const q = amPl ? b.orte.platz : b.orte.tuer;
                    if (!q || amWagen(b)) continue;
                    // DIE WACHE RÜCKT AUS IHREM BAU AUS (rollen-des-tages, megastadt#1): wer im Bau der Wache wohnt (fachwerk
                    // BAU_NUTZUNG.wache, die Hauptwache: 4 Personen) geht vor jedem anderen auf Posten — bis hier wählte das Gesetz
                    // den Wächter aus dem Wohnhaus nächst dem Posten, und keiner rückte aus der Wache aus
                    const g = b.rolle === "wache" ? 3 : b.rolle === "wohnhaus" ? 2 : 1;
                    const d = Math.hypot(q.x - P.x, q.z - P.z);
                    if (g > guete || (g === guete && d < dMin)) [wer, dMin, guete] = [b, d, g];
                }
                const st = wer && (amPl ? wer.orte.platz : yield* postenStand(this._rollGenome(wer.seed, "posten"), P));
                if (!st) {
                    this._bruchMelden(`BEWOHNER: der Posten ${pi} in „${plan.name || "?"}" — ${wer ? "kein freier Stand" : "keiner trägt ihn"}`); // prettier-ignore
                    continue;
                }
                wer.rolle = wer.beruf = rolle;
                wer.orte.werk = st;
                const an = yield* realm._bewohnerTuerAmGang(NG, st, true);
                const ks = KC.tagesStreife(NG.knoten, st, rolle, an ? (i) => an.d + lang(an.i)[i] : null);
                const runde = [];
                for (const [k, i] of ks.entries()) {
                    const K = NG.knoten[i];
                    const s = yield* postenStand(this._rollGenome(wer.seed, "streife:" + k), { x: K.x, z: K.z, fort: Math.atan2(K.x - st.x, K.z - st.z) }); // prettier-ignore
                    if (s) runde.push(s);
                }
                if (!runde.length) this._bruchMelden(`BEWOHNER: der Posten ${pi} in „${plan.name || "?"}" — keine Runde (kein Punkt des Netzes um ihn)`); // prettier-ignore
                wer.orte.streife = runde;
                // (der Weg der Runde über das Netz: vom Stand am Posten Punkt um Punkt und zurück — `_bewohnerStreifeRuft` liest ihn)
                const pfad = [st, ...runde, st];
                let streifeM = 0;
                for (let j = 1; j < pfad.length; j++) {
                    const a = yield* realm._bewohnerTuerAmGang(NG, pfad[j - 1], true);
                    const c = yield* realm._bewohnerTuerAmGang(NG, pfad[j], true);
                    streifeM += a && c ? a.d + lang(a.i)[c.i] + c.d : Infinity;
                }
                waechter.push({ b: wer, posten: { x: st.x, z: st.z }, pfad, streifeM });
            }
        }
        S.streife = { waechter, antworten: [] };
        // DER JÄGER UND DER FISCHER (rollen-des-tages, koerper TAGES_GESETZ.rollen.jaeger · fischer, `tagesJagdWahl`): je Ort des
        // Plans, der eine Tat anbietet (`werkAm`: das Revier hinter dem Saum der Äcker, das Ufer am Steg), so viele Haushalte, wie das
        // Gesetz nennt — je der erste Erwachsene eines Wohnhauses (nie die zwei am Wagen), dessen Tür dem Ort am
        // nächsten liegt; sein Werk ist sein Stand dort (`postenStand`, den Blick hinaus). Bis hier trug kein Bewohner eine Rolle, die
        // jagt oder fischt: 0 Jäger in 8 Saaten.
        const RO = KC.TAGES_GESETZ.rollen;
        const nHaus = new Set(liste.map((b) => b.orte.tuer)).size;
        for (const [rolle, R] of Object.entries(RO)) {
            const o = R.tat && R.werkAm && orte.find((x) => x.art === R.werkAm); // (die Rolle mit Tat — nie der Kaufmann am Platz)
            if (!o) continue;
            const P = { x: S.ox + o.x, z: S.oz + o.z, fort: Math.atan2(o.x, o.z) };
            // (je Haus die Erwachsenen, die eine Rolle tragen können; der Haushalt stellt den, dessen Woche die meisten Tage der Tat
            // trägt — die Woche des Gesetzes in der Rolle, `tagesFrei`; gleich viele: der erste. Wie viele Jäger die Siedlung trägt,
            // folgt aus diesen Tagen, `tagesJagdWahl`)
            const haus = new Map();
            for (const b of liste)
                if (b.rolle === "wohnhaus" && !amWagen(b)) (haus.get(b.orte.tuer) || haus.set(b.orte.tuer, []).get(b.orte.tuer)).push(b); // prettier-ignore
            const haeuser = [...haus.values()];
            const tageVon = (b) => [0, 1, 2, 3, 4, 5, 6].filter((d) => !KC.tagesFrei(b.same, rolle, Object.assign({}, b.orte, { tag: b.orte.tag + d }))).length; // prettier-ignore
            const kand = haeuser.map((h) => h[0]);
            const tageDerTat = (i) => {
                let best = -1;
                for (const b of haeuser[i]) {
                    const n = tageVon(b);
                    if (n > best) [best, kand[i]] = [n, b];
                }
                return best;
            };
            for (const wer of KC.tagesJagdWahl(
                kand.map((b) => b.orte.tuer),
                nHaus,
                P,
                tageDerTat,
                R.tat
            ).map((i) => kand[i])) {
                const st = yield* postenStand(this._rollGenome(wer.seed, rolle), P);
                if (!st) {
                    this._bruchMelden(
                        `BEWOHNER: ${R.werkAm} in „${plan.name || "?"}" — kein freier Stand für ${rolle}`
                    );
                    continue;
                }
                wer.rolle = wer.beruf = rolle;
                wer.orte.werk = st;
            }
        }
        // DIE HÄNDE DER FLUR (koerper `tagesBauern`, TAGES_GESETZ.bauern; mensch.kopplung.kreislauf S1): je Hof (die Scheune,
        // `_hofTore`; ohne Scheune der Ort) legt der Kern so viele seiner Erwachsenen auf den Acker, wie seine Esser brauchen. Wer
        // eine Rolle des Tags trägt (Händler, Wache, Jäger — ihr Gesetz wählte oben), bleibt bei ihr, ebenso der Erste jedes Hauses
        // mit eigenem Werk (der Meister hält Schmiede, Schenke, Kirche) und die zwei am Wagen (`amWagen`);
        // die Leute der Höfe der Flur (fachwerk FLUR_GESETZ.hofRollen) zuerst, die nächsten am Acker vor den fernen. Sein Werk ist
        // der Acker seiner Wahl (`tagesBindung` `bauer`), sein Beruf „feld“: er erntet in die Scheune seines Hofs.
        {
            if (typeof KC.tagesBauern !== "function") return AnazhRealm._kernPflichtBruch("koerper:tagesBauern");
            const hofRollen = window.__fachwerkCore.FLUR_GESETZ.hofRollen;
            const aecker = orte.map((o, i) => (o.art === "feld" ? i : -1)).filter((i) => i >= 0);
            const tore = this._hofTore(tueren);
            const hoefe = new Map();
            for (const [i, b] of liste.entries()) {
                const [B, hi] = [geboren[i], this._hofAnTuer(tore, geboren[i].tuer)];
                const H = hoefe.get(hi) || hoefe.set(hi, { esser: 0, erw: 0, kand: [], wer: [] }).get(hi);
                H.esser++;
                if (b.rolle !== "kind") H.erw++;
                const hof = hofRollen.includes(B.rolle);
                if (!aecker.length || b.rolle === "kind" || b.rolle !== B.rolle || amWagen(b) || (!hof && B.k < 1))
                    continue;
                let d = Infinity;
                for (const a of aecker) d = Math.min(d, wegZu(orte[B.heimI], orte[a], a));
                H.kand.push({ same: b.same, rolle: b.rolle, d, rang: hof ? 0 : 1, jahre: B.jahre });
                H.wer.push(i);
                yield;
            }
            for (const H of hoefe.values())
                for (const j of KC.tagesBauern(H.kand, H.esser, H.erw)) {
                    const [b, P, B] = [liste[H.wer[j]], besuche[H.wer[j]], geboren[H.wer[j]]];
                    P.bauer = true;
                    const ort = yield* binden(P, ["werk"]);
                    const w = P.bind.werk >= 0 && orte[P.bind.werk].art === "feld" ? ort("werk") : null;
                    if (!w) {
                        P.bauer = false; // (kein Stand an einem Acker seines Teils: er bleibt an seinem Werk)
                        continue;
                    }
                    [b.orte.werk, b.beruf] = [w, "feld"];
                    const m = wegZu(orte[B.heimI], orte[P.bind.werk], P.bind.werk);
                    if (P.pendelI >= 0) pendel[P.pendelI] = m;
                    else P.pendelI = pendel.push(m) - 1;
                }
        }
        // DIE RUNDE AM TISCH (koerper `tafelRunde`, TAGES_GESETZ.tafel): der Haushalt sitzt zusammen — am Mittag zuerst, wer zur
        // Stunde der Tafel dort isst (koerper `tafelIsst`), Haus für Haus, die größte Runde zuerst, dann die übrigen Plätze des
        // Mittags; am Abend ebenso, von der ersten Tafel an. Die Liste vergab die Plätze, wie die Bindung kam (um 12.30 Uhr saßen am
        // Messort 7 Esser über drei Tafeln, um 21 Uhr 7 über zwei); hier bekommt jeder Stand der Tafel seinen Platz der Runde.
        // EIN PLATZ, EIN LEIB ZUR STUNDE (koerper `tafelStunden`): Mittag und Abend teilen die Bänke über EIN Register der Stunden
        // (`belegt`); wer keinen Platz mit freier Stunde findet, hat keinen Platz an der Tafel — sein Plan führt ihn heim. Bis
        // leib-ruhe-1 12 behielt er den Platz, den ihm die Liste gab: um 12.30 Uhr saß der Jäger auf dem Platz eines Essers.
        if (tafelKanon.length) {
            const TF = KC.TAGES_GESETZ.tafel;
            const nT = tafelKanon.length / (2 * TF.je);
            let wo = "mahl";
            const sitzVon = (b) => (b.orte[wo] && b.orte[wo].sitz === true ? b.orte[wo] : null);
            const isst = (b) => KC.tafelIsst(b.same, b.rolle, b.orte);
            const belegt = new Map();
            const runde = (wer) => {
                const H = new Map();
                for (const b of wer) H.has(b.orte.tuer) ? H.get(b.orte.tuer).push(b) : H.set(b.orte.tuer, [b]);
                const G = [...H.values()];
                const P = KC.tafelRunde(
                    nT,
                    G.map((L) => L.map((b) => KC.tafelStunden(b.same, b.rolle, b.orte, wo))),
                    belegt
                );
                G.forEach((L, gi) =>
                    L.forEach((b, j) => {
                        if (P[gi][j] == null) b.orte[wo] = null;
                        else Object.assign(sitzVon(b), tafelKanon[P[gi][j]]);
                    })
                );
            };
            runde(liste.filter(isst));
            runde(liste.filter((b) => sitzVon(b) && !isst(b)));
            wo = "abend";
            runde(liste.filter(sitzVon));
        }
        // DIE REIHE ZUR GLOCKE (koerper `andachtDa`): die Stellen des Blocks vergab die Bindung, wie sie kam — wer zur Stunde der
        // Andacht nicht kommt (der Gast des Abends, dessen Abend später liegt), hielt eine Stelle der vorderen Reihe leer. Je Bau
        // bekommen die Stellen in ihrer Folge (`reihe`: die vordere Reihe, von der Achse nach außen) zuerst, wer zur Glocke dort
        // steht, dann die übrigen; der Ort jeder Stelle bleibt, nur ihr Halter wechselt.
        const glocke = new Map();
        for (const b of liste)
            for (const wo of ["andacht", "abend"]) {
                const st = b.orte[wo];
                if (!st || !(st.reihe > 0)) continue;
                const k = st.anker.x + "," + st.anker.z;
                const L = glocke.get(k) || glocke.set(k, new Map()).get(k);
                L.set(st, L.get(st) || KC.andachtDa(b.same, b.rolle, b.orte, wo));
            }
        for (const L of glocke.values()) {
            const st = [...L.keys()].sort((a, b) => a.reihe - b.reihe);
            const orte = st.map((s) => ({ x: s.x, z: s.z, tuerKnoten: s.tuerKnoten, reihe: s.reihe }));
            const folge = st.filter((s) => L.get(s)).concat(st.filter((s) => !L.get(s)));
            folge.forEach((s, k) => Object.assign(s, orte[k]));
        }
        this._bestandAnlegen(liste);
        // DIE RUNDE DES EINKAUFS (menge-gang, mensch.menge.bild#2; koerper `tagesEinkaufStaende`, `tagesKette`): je Haushalt die
        // Punkte vor den Buden, die sein Einkäufer nach seinem Stand am Platz abgeht — je Bude des Markts einer, in der Folge
        // seines Samens, jeder `gangM` von den Ständen seines Hauses am Platz und voneinander (`seine`), gewählt, wenn jede Rolle
        // steht; wie viele er abgeht, misst der Kern (die Kauf-Buden vorn, dann so viele, wie sein Gehen trägt). Ein Punkt der
        // Runde nimmt keinen Raum (`marktStand` mit `gang`): die Front der Buden trägt an stadt-voll keinen freien Stand mehr —
        // Werk, Tisch und Abend am Platz nehmen sie, ein exklusiver Stand je Punkt fand für 452 Punkte der 204 Einkäufer keinen
        // einzigen. Die Runde gehört dem Haus (EIN Feld `orte.einkaufRunde` für jeden hinter der Tür): wählt `_einkaufAnlegen`
        // einen anderen, geht er sie; was ihm an Kauf-Buden fehlt, zählt es beim Namen (`S.rundeKurz`)
        if (typeof KC.tagesEinkaufStaende !== "function")
            return AnazhRealm._kernPflichtBruch("koerper:tagesEinkaufStaende");
        // DIE DICHTE AM STAND (Stunde × Ware, mensch.menge.bild#2): die Bude zieht die Runden nach dem, was ihr Stand am
        // Markt-Morgen verkauft (koerper BESTAND_GESETZ: der Verbrauch leert den Stand in den Stunden seines Händlers) — die
        // Rate seines Halters über die Stunden, in denen sein Fenster den Markt-Morgen (TAGES_GESETZ.einkauf auf–schluss)
        // trifft, höchstens der Bestand seiner Ware (`b.bestand.ware`, der Halter ist ihre EINE Quelle). Eine Bude ohne Händler
        // oder ohne Ware zieht keinen; darum stehen die Runden erst nach den Haltern (`_bestandAnlegen`). Bis hier zog jede
        // Bude gleich (die Runde ging sie in der Folge des Samens ab, gleichverteilt über den Platz)
        const E = KC.TAGES_GESETZ.einkauf;
        const halterAn = new Map();
        for (const b of liste)
            if (b.rolle === "haendler" && b.bestand && b.orte.werk && b.orte.werk.stand != null)
                halterAn.set(b.orte.werk.stand, b.bestand);
        zugVon = new Map(
            AZ.punkte.map((P) => {
                const H = halterAn.get(P.stand);
                const n = H ? Math.min(H.n[H.ware] || 0, H.rate * KC.bestandStunden(H.fenster, E.auf, E.schluss)) : 0;
                return [P, n];
            })
        );
        const haeuser = new Map();
        for (const b of liste) {
            const L = haeuser.get(b.orte.tuer);
            if (L) L.push(b);
            else haeuser.set(b.orte.tuer, [b]);
        }
        for (const L of haeuser.values()) {
            const mit = L.filter((b) => b.orte.platz);
            const w = KC.tagesEinkaeufer(mit.map((b) => ({ same: b.same, rolle: b.rolle })));
            if (w < 0) continue;
            const R = [];
            const buden = new Set();
            for (let r = 1; ; r++) {
                yield;
                seine = [...mit.map((b) => b.orte.platz), ...R];
                let st = null;
                try {
                    st = yield* marktStand(this._rollGenome(`${mit[w].seed}:${r}`, "runde"), buden, true);
                } finally {
                    seine = null;
                }
                if (!st) break;
                buden.add(budeVon.get(st));
                R.push(st);
            }
            for (const b of L) b.orte.einkaufRunde = R;
        }
        this._kultbauPlaetze(S, liste, orte, tuerVon);
        this._scheuneAnlegen(S, liste, tueren);
        this._stoffstromAnlegen(S, liste);
        // DIE PENDEL-FORM (mensch.menge.rhythmus#3, koerper TAGES_GESETZ.pendel): der Weg Heim → Werk jedes Erwachsenen, der nicht
        // daheim arbeitet, skalenfrei gegen die gedruckte Verteilung des Zensus — ohne sie steht die Zeile offen (Band fehlt).
        // DAS WORT ÜBER DIE SAATEN („KS ≤ 0,15 je Saat in ≥ 0,8 von 20 Saaten“): je Saat (der Same des Plans) ihr KS im Sammler der
        // Welt (`_pendelSaaten`); die Zeile spricht über alle gesehenen Saaten (raum „welt“) und schweigt unter 20 — der KS ist das
        // 0,8-Quantil (≤ 0,15 genau dann, wenn ≥ 0,8 der Saaten halten), der Anteil der gehaltenen Saaten das zweite Wort. Bis hier
        // urteilte sie je Ort: KS und 0/1 EINER Saat, die erste Stadt hielt das Wort von 20
        const PK = KC.pendelKS(pendel);
        const PS = this._wirtSammler("_pendelSaaten", () => new Map());
        if (PK.ks != null) PS.set(plan.seed >>> 0, PK.ks);
        const ks = [...PS.values()].sort((a, b) => a - b);
        const q80 = ks.length ? ks[Math.ceil(0.8 * ks.length) - 1] : null;
        const gehalten = ks.length ? ks.filter((k) => k <= 0.15).length / ks.length : null;
        this._sprosse("mensch.menge.rhythmus", 3, [{ wort: "pendeldistanz_zensus_ks", wert: q80, richtung: "≤", soll: 0.15, einheit: "zahl" }, { wort: "saaten_ks_gehalten_anteil", wert: gehalten, richtung: "≥", soll: 0.8, einheit: "zahl" }], "", { saaten: ks.length, zuletzt: { saat: plan.seed >>> 0, ks: PK.ks, pendeln: PK.n, medianM: PK.medianM }, quelle: KC.TAGES_GESETZ.pendel.quelle ? "zensus" : "Band fehlt" }, "welt", ks.length < 20 ? `${ks.length} von 20 Saaten gesehen` : null); // prettier-ignore
        S.listeRest = 0;
        return liste;
    }

    // DER BESTAND DER STADT (koerper BESTAND_GESETZ, Meisterkarte 2 mensch.wirtschaft markt S1 · handel S1): je Mensch, dessen
    // Beruf herstellt (`herstellung`: der Acker Kraut, die Schmiede Eisen), sein Werk als Halter — leer zur Stunde seiner Geburt,
    // es füllt sich in den Stunden seiner Arbeit; je Händler sein Stand — voll zur Geburt der Liste, die Waren der Stadt der Reihe
    // nach, er leert sich in seinen Stunden. Die Uhr ist der Tag der Prozesse (`_weltStunde`): der Bestand altert an der
    // Welt-Uhr, nie am Regler des Spielers. Der EINE Schreiber jedes Halters ist der Kern (`bestandNimm`, `bestandGib`,
    // `bestandAnkunft`), gerufen nur vom Tausch (`_bestandTausch`) und der Lieferung (`_bestandAnkunft`); ein Stoff, den die Welt
    // nicht kennt, bricht laut.
    _bestandAnlegen(liste) {
        const KC = window.__koerperCore;
        if (!KC || typeof KC.bestandHalter !== "function") return AnazhRealm._kernPflichtBruch("koerper:bestandHalter");
        const B = KC.BESTAND_GESETZ;
        const h = this._weltStunde();
        const waren = new Set();
        for (const b of liste) {
            const P = B.herstellung[b.beruf];
            if (!P || !b.orte.werk) continue;
            if (!this.state.materials || !this.state.materials[P.ware])
                throw new Error(`BESTAND: die Ware ${P.ware} des Berufs ${b.beruf} ist kein Stoff der Welt`);
            // (wer herstellt, arbeitete schon vor dem Blick: BESTAND_GESETZ.vorlaufTage — seine Uhr steht so viele Tage früher)
            const h0 = P.jeStunde > 0 ? h - 24 * B.vorlaufTage : h;
            b.bestand = KC.bestandHalter("werk", P.ware, h0, 0, b.same, b.rolle, b.beruf);
            // DAS KÖNNEN TRÄGT DAS WERK (mensch.sport.koennen#2, bewohner-satz): die Herstellung je Stunde ist die des Gesetzes mal
            // dem Können seiner Kunst (der Lebenslauf, `uebung.handwerk`: das Potenzgesetz der Übung, 1 = das Band der Guten) — der
            // Meister füllt sein Werk schneller als der Lehrling, und jedes Jahr der Welt hebt es (`absicht`). Bis hier stellte
            // jeder Mensch desselben Berufs gleich viel her. DIE GÜTE FOLGT DER ÜBUNG (leib-liest-satz, koennen#2): die Rate ist eine
            // Funktion seines Satzes zur Zeit des Lesens (der Lebenslauf rechnet beim Lesen, `b.uebung`) — bis hier las sie das Können
            // EINMAL beim Bau der Liste, über 100 Stunden Übung stand seine Güte still (R² 0).
            // DIE HAND IM WERK (kunst#2): dasselbe Können ist die Hand des Halters (`koennen`) — die Rate liest sie, die Kette der
            // Schmiede trägt sie in jedes Stück, das sie schmiedet (koerper `stoffstromFassen`, schmiede `gueteAnteil(…, hand)`)
            const jeStunde = b.bestand.rate;
            Object.defineProperty(b.bestand, "koennen", {
                get: () => b.uebung.handwerk.koennen,
                enumerable: true,
            });
            Object.defineProperty(b.bestand, "rate", {
                get: () => jeStunde * b.bestand.koennen,
                enumerable: true,
            });
            waren.add(P.ware);
        }
        const W = [...waren].sort();
        let i = 0;
        for (const b of liste)
            if (b.rolle === "haendler" && b.orte.werk && b.orte.werk.stand != null && W.length)
                b.bestand = KC.bestandHalter("stand", W[i++ % W.length], h, B.lager.stand, b.same, b.rolle, b.beruf);
    }

    // DIE SCHEUNE DES HOFS (koerper `scheuneHalter` · `scheuneFassen`, Meisterkarte 2 mensch.nahrung.strom S1): je stehende Scheune
    // des Plans EIN Halter des Bestands mit der Ware des Ackers (BESTAND_GESETZ.herstellung.feld) — leer zur Stunde der Liste. Ihr
    // Hof sind die Leute, deren Tür ihr näher liegt als jeder anderen Scheune des Plans: sie essen aus ihr (`esser`), und wer von
    // ihnen am Acker arbeitet (sein Werk stellt die Ware her), trägt am Ende seiner Arbeit die Ernte in sie (`werke`). Ein Plan ohne
    // Scheune lagert nichts. Die Kisten vor ihrem Tor zeigen den Vorrat (`_bestandBild`, dasselbe Kistenmaß wie am Stand).
    // DER SPEICHER DES ORTS OHNE SCHEUNE (mensch.kopplung.kreislauf S1): trägt der Plan keine Scheune, ist der Ort EIN Hof (wie
    // die Hände der Flur ihn zählen, `_hofAnTuer` −1) und sein Vorrat liegt im Haus — der Halter ohne Tor, sein Bild steht
    // drinnen (`orte.werk` null: keine Kisten vor einer Tür). Bis hier lagerte ein solcher Ort nichts, was seine Bauern ernteten,
    // und kein Mensch aß dort vom Feld (am Ort Miwert, 42 Äcker, keine Scheune: mahl_feld_pct 0).
    // DIE UHR DES HOFS (BESTAND_GESETZ.vorlaufTage): die Scheune steht so viele Tage vor der Liste — mit den Werken ihrer Bauern
    // (`_bestandAnlegen`), der erste Leser legt die Tage davor an.
    _scheuneAnlegen(S, liste, tueren) {
        const KC = window.__koerperCore;
        if (!KC || typeof KC.scheuneHalter !== "function") return AnazhRealm._kernPflichtBruch("koerper:scheuneHalter");
        const ware = KC.BESTAND_GESETZ.herstellung.feld.ware;
        if (!this.state.materials || !this.state.materials[ware])
            throw new Error(`SCHEUNE: die Ware ${ware} des Ackers ist kein Stoff der Welt`);
        const h = this._weltStunde() - 24 * KC.BESTAND_GESETZ.vorlaufTage;
        const tore = this._hofTore(tueren);
        const hof = (slot, werk) => ({ slot, orte: { werk }, leute: [], werke: [], bestand: null, bestandBild: null });
        const hoefe = tore.length ? tore.map((werk) => hof(werk.slot, werk)) : liste.length ? [hof(null, null)] : [];
        const von = this._scheuneVon || (this._scheuneVon = new WeakMap());
        if (hoefe.length)
            for (const b of liste) {
                const H = hoefe[tore.length ? this._hofAnTuer(tore, b.orte.tuer) : 0];
                H.leute.push(b);
                (this._hofVon || (this._hofVon = new WeakMap())).set(b, H); // (das Gedeck der Tafel liest seinen Hof)
                if (b.bestand && b.bestand.art === "werk" && b.bestand.ware === ware) H.werke.push(b.bestand);
            }
        for (const H of hoefe) {
            H.bestand = KC.scheuneHalter(ware, h, 0, H.leute.length);
            for (const W of H.werke) von.set(W, H);
        }
        S.scheunen = hoefe;
    }
    // DIE TORE DER HÖFE (die Scheune `_scheuneAnlegen`, die Hände der Flur `_bewohnerListe`): je stehende Scheune des Plans der
    // Stand vor ihrem Tor {slot, x, z, blick}; der Hof einer Tür ist die Scheune, deren Tor ihr am nächsten liegt (`_hofAnTuer`:
    // der Index in `tore`, −1 ohne Scheune)
    _hofTore(tueren) {
        const vorM = AnazhRealm.BEWOHNER.vorM;
        return tueren
            .filter((T) => T.sl.rolle === "scheune")
            .map((T) => ({
                slot: T.si,
                x: T.tx + T.ux * vorM,
                z: T.tz + T.uz * vorM,
                blick: Math.atan2(-T.ux, -T.uz),
            }));
    }
    _hofAnTuer(tore, t) {
        let [best, bd] = [-1, Infinity];
        for (let i = 0; i < tore.length; i++) {
            const d = Math.hypot(tore[i].x - t.x, tore[i].z - t.z);
            if (d < bd) [best, bd] = [i, d];
        }
        return best;
    }

    // DIE ERNTE BIS JETZT (koerper `scheuneFassen`): die Scheune des Hofs legt jede Ernte seit ihrer Uhr an — vor jedem Leser
    // ihres Bestands und vor jedem, der am Werk eines ihrer Bauern nimmt (die Lieferung des Wagens): wer zuerst kommt, nimmt
    // nach der Uhr, nie nach der Reihe der Leser. `x` ein Hof (`S.scheunen`) oder ein Werk-Halter eines seiner Bauern.
    _scheuneFassen(x, h = this._weltStunde()) {
        const hof = x && x.werke ? x : this._scheuneVon && this._scheuneVon.get(x);
        return hof ? window.__koerperCore.scheuneFassen(hof.bestand, hof.werke, h) : 0;
    }

    // DIE STOFFSTROM-KETTE DES ORTS (koerper `stoffstromHalter`, schmiede `STOFFSTROM`; Meisterkarte 2 mensch.wirtschaft.stoffstrom#1):
    // Erz → Barren → Werkzeug. Die Öfen sind die Werke der Leute, deren Beruf aus Erz herstellt (BESTAND_GESETZ.herstellung, `aus`:
    // die Schmiede) — sie stellen nichts aus dem Nichts her. Das Erz liegt, wo die Geologie den Fels legt: der erste Ort der Suche
    // (`stoffstromOrte`, Ringe um den Plan ab seinem Samen), an dem der Hang anstehenden Fels trägt (`_rockGeologyClass`: Aufschluss
    // oder Talus — dieselbe Regel, die den Fels der Streu stellt), trocken und frei von jedem Grundriss; dort liegt die Halde. Die
    // Ausbeute und das Eisen eines Werkzeugs reicht das Stoff-Gesetz der Schmiede (die Verhüttung nach der Element-Bilanz, das
    // Beil aus ihrer Messung); die Hände sind die Leute des Orts außer den Kindern, wer der Schmiede am nächsten wohnt, zuerst.
    // Ohne Schmiede oder ohne Fels binnen `lager.bisM` trägt der Ort keine Kette (`S.stoffstrom` null — die Geologie entscheidet).
    _stoffstromAnlegen(S, liste) {
        const KC = window.__koerperCore;
        const SC = globalThis.__schmiedeCore;
        if (!KC || typeof KC.stoffstromHalter !== "function")
            return AnazhRealm._kernPflichtBruch("koerper:stoffstromHalter");
        if (!SC || !SC.STOFFSTROM) return AnazhRealm._kernPflichtBruch("schmiede:STOFFSTROM");
        const H = KC.BESTAND_GESETZ.herstellung;
        const ST = SC.STOFFSTROM;
        S.stoffstrom = null;
        const schmiede = liste.filter(
            (b) => b.bestand && b.bestand.art === "werk" && H[b.beruf] && H[b.beruf].aus === ST.erz
        );
        if (!schmiede.length) return;
        const basis = this.state.terrainBaseHeight || 0;
        let lager = null;
        for (const P of KC.stoffstromOrte(S.ox, S.oz, S.plan.seed >>> 0)) {
            const y = this._voxelSurfaceY(P.x, P.z);
            if (!Number.isFinite(y)) continue;
            const geologie = this._rockGeologyClass(this._slopeAt(P.x, P.z), y - basis);
            if (geologie !== "aufschluss" && geologie !== "talus") continue;
            if (this._imGrundriss(P.x, P.z, 2) || this._nassAt(P.x, P.z)) continue;
            lager = { x: P.x, z: P.z, r: P.r, geologie };
            break;
        }
        if (!lager) return;
        const w = schmiede[0].orte.werk;
        const haende = liste
            .filter((b) => b.rolle !== "kind" && !b.waffe) // (die Wache hält ihre Waffe, `_stoffstromHand`)
            .map((b) => [b, Math.hypot(b.orte.tuer.x - w.x, b.orte.tuer.z - w.z)])
            .sort((a, b) => a[1] - b[1])
            .map((e) => e[0]);
        // DER RENNOFEN BRENNT KOHLE (energie#1): je kg Erz die Kohle des Feuers (schmiede `STOFFSTROM.feuer`) — ohne sie keine Luppe
        const F = ST.feuer(1, ST.erz);
        const K = KC.stoffstromHalter(
            schmiede.map((b) => b.bestand),
            this._weltStunde(),
            ST.ausbeute(),
            ST.werkEisen(ST.werkzeug),
            haende.length,
            S.plan.seed >>> 0,
            F.kohle
        );
        // DER KOHLE-STAPEL AM OFEN: neben dem Schmied des ersten Ofens, gegenüber seinen Barren (`_bestandKisten` stellt sie zur
        // Rechten seines Blicks), der volle Schüttkegel der Kohle (die Dichte der Zeile `glut`) — der erste Fuß der Ringe um das
        // Werk, der frei von Haus und Bau ist, zuerst auch frei vom Weg; der Boden darunter ist das gezeichnete Mesh (Lehre 22)
        const rhoKohle = SC.STOFF_GESETZ.zeile(ST.kohle).rho;
        const R = KC.stoffstromHaldeForm(K.kohle0, rhoKohle).r;
        const [sx, sz] = [-Math.cos(w.blick), Math.sin(w.blick)];
        let stapel = null;
        let notfall = null;
        for (let ring = 0; ring < 4 && !stapel; ring++)
            for (const g of [0, -1, 1, -2, 2, -3, 3, 4]) {
                const [c, n] = [Math.cos((g * Math.PI) / 4), Math.sin((g * Math.PI) / 4)];
                const d = AnazhRealm.BESTAND_BILD.seiteM + R * (1 + ring);
                const P = { x: w.x + (sx * c - sz * n) * d, z: w.z + (sx * n + sz * c) * d };
                const art = this._imGrundriss(P.x, P.z, R);
                if (!art) {
                    stapel = P;
                    break;
                }
                if (!notfall && art !== "haus" && art !== "bau") notfall = P;
            }
        S.stoffstrom = {
            K,
            lager,
            schmiede,
            haende,
            gegeben: 0,
            rho: SC.STOFF_GESETZ.zeile(ST.erz).rho,
            rhoKohle,
            mjJeKohle: F.energie / F.kohle / 1e6,
            stapel: stapel || notfall,
            bild: null,
            stapelBild: null,
        };
        const von = this._stoffstromVon || (this._stoffstromVon = new WeakMap());
        for (const b of schmiede) von.set(b.bestand, S.stoffstrom);
    }

    // DIE KETTE BIS JETZT (koerper `stoffstromFassen`): sie legt ihre Schritte seit ihrer Uhr an — vor jedem Leser eines Ofens (der
    // Wagen, der Barren lädt; das Bild; der Zensus), gleich in wie vielen Rufen. Wer neu ein Werkzeug hält (die Hände der Reihe
    // nach), trägt es: `b.werkzeug` der Bauplan der Schmiede, nah an seinem Handgelenk (`_stoffstromHand`). `x` die Kette eines
    // Orts (`S.stoffstrom`) oder ein Ofen.
    _stoffstromFassen(x, h = this._weltStunde()) {
        const Z = x && x.K ? x : this._stoffstromVon && this._stoffstromVon.get(x);
        if (!Z) return 0;
        const n = window.__koerperCore.stoffstromFassen(Z.K, h);
        while (Z.gegeben < Z.K.haende) {
            const b = Z.haende[Z.gegeben];
            b.werkzeug = globalThis.__schmiedeCore.STOFFSTROM.werkzeug;
            b.werkzeugHand = Z.K.hand[Z.gegeben++]; // die Hand, die es schmiedete (sein Können zur Stunde des Stücks)
            this._stoffstromHand(b);
        }
        return n;
    }

    // DER ZENSUS DER KETTE (der Leser der Stationen mensch.wirtschaft.stoffstrom#1 und energie#1 und der Konsum-Probe): die Halde (kg,
    // und zur Geburt der Liste), die Barren an den Öfen (der Bestand jedes Ofens zur Stunde), die Werkzeuge in den Händen der Leute,
    // die Bücher der Kette, der Kohle-Stapel und die Ofenreisen samt der Energie ihrer Kohle; ohne Kette null.
    _stoffstromZensus(S) {
        const Z = S && S.stoffstrom;
        if (!Z) return null;
        const KC = window.__koerperCore;
        const h = this._weltStunde();
        this._stoffstromFassen(Z, h);
        const K = Z.K;
        let barren = 0;
        for (const O of K.oefen) barren += KC.bestandAm(O, h);
        return {
            lager: { x: +Z.lager.x.toFixed(1), z: +Z.lager.z.toFixed(1), r: Z.lager.r, geologie: Z.lager.geologie },
            oefen: K.oefen.length,
            haldeKg: +K.haldeKg.toFixed(1),
            halde0Kg: +K.halde0.toFixed(1),
            barren,
            werkzeug: Z.haende.filter((b) => b.werkzeug).length,
            geschmiedet: K.werkzeug,
            // DIE STÜCKE IN DEN HÄNDEN (kunst#2): je Werkzeug die Hand, die es schmiedete, und seine Güte (schmiede `gueteAnteil` des
            // Werkzeugs der Kette mit dieser Hand) — die EINE Güte eines Schmiede-Geräts, nun mit der Hand
            stuecke: Z.haende.slice(0, Z.gegeben).map((b) => ({
                hand: +b.werkzeugHand.toFixed(4),
                guete: +globalThis.__schmiedeCore
                    .gueteAnteil(globalThis.__schmiedeCore.STOFFSTROM.werkzeug, null, b.werkzeugHand)
                    .toFixed(4),
            })),
            erzKg: +K.erz.toFixed(3),
            eisenKg: +K.eisen.toFixed(3),
            barrenGegossen: K.barren,
            werkzeugKg: +K.werkzeugKg.toFixed(3),
            kohleKg: +K.kohleKg.toFixed(1),
            kohle0Kg: +K.kohle0.toFixed(1),
            kohleVerbranntKg: +K.kohle.toFixed(3),
            kohleJeErz: K.kohleJeErz,
            reisen: K.reisen,
            imOfenKg: +K.imOfen.reduce((a, x) => a + x, 0).toFixed(3),
            imSchacht: K.imOfen.filter((x) => x > 0).length,
            kaltH: +K.kalt.toFixed(2),
            energieMJ: +(K.kohle * Z.mjJeKohle).toFixed(1),
            stapel: Z.stapel ? { x: +Z.stapel.x.toFixed(1), z: +Z.stapel.z.toFixed(1) } : null,
            stunde: +h.toFixed(3),
        };
    }

    // DAS WERKZEUG IN DER HAND (der nahe Leib, `_bewohnerLeibAn`): wer ein Werkzeug der Kette hält und einen Leib mit Handgelenk
    // trägt, dem hängt die EINE Hand des Spiels (`_geraetInHand`, derselbe Bau wie das Gerät des Spielers) den Bauplan der Schmiede
    // an die rechte Hand; ohne Leib trägt er es im Zustand (`b.werkzeug`), sein Leib zeigt es, sobald er ihn trägt. DIE WACHE TRÄGT
    // IHRE WAFFE (mensch.macht.krieg#1, bewohner-satz): wer kein Werkzeug der Kette hält, dem hängt dieselbe Hand die Waffe seines
    // Lebenslaufs an (`b.waffe`: die Waffe der Epoche, nur die Wache) — die Klinge der Schmiede, derselbe Bau wie die des Spielers.
    _stoffstromHand(b) {
        const g = b && b.leib;
        const art = b.werkzeug || b.waffe;
        if (!art || !g || !g.userData.rig || g.userData.werkzeugMesh) return;
        const bp = this._stoffstromBauplan(art);
        if (!bp) return;
        g.userData.werkzeugMesh = this._geraetInHand(g, bp, "right") || null;
    }

    // der Bauplan des Werkzeugs der Kette in der Welt: die Gattung der Schmiede trägt den Präfix ihrer Domäne (die Waffen- und
    // Werkzeug-Domäne `klinge_`, AnazhRealm.KIND_POLICY.weapon); fehlt er, bricht es laut — EINMAL je Name, nie je Hand
    _stoffstromBauplan(art) {
        const name = AnazhRealm.KIND_POLICY.weapon.prefix + art;
        if (this.state.blueprints && this.state.blueprints[name]) return name;
        const gemeldet = this._stoffstromOhneBauplan || (this._stoffstromOhneBauplan = new Set());
        if (!gemeldet.has(name)) {
            gemeldet.add(name);
            this._bruchMelden(`STOFFSTROM: das Werkzeug ${art} der Kette hat keinen Bauplan der Welt (${name})`);
        }
        return null;
    }

    // DAS BILD DER HALDE UND DES STAPELS (nah, der Rand am Schirm `ware` vom Auge, `_randSchirm`): der Schüttkegel des Erzes am Ort der Geologie und der
    // der Kohle am Ofen (koerper `stoffstromHaldeForm`, die Dichte ihrer Zeile im Stoff-Gesetz — `erz`, `glut`), gebaut aus dem EINEN
    // Bau-Pfad (`_buildFromBlueprint`, ein Kegel: Stein, der Fels, aus dem das Erz gebrochen ist; Holz im Ton der kalten Kohle,
    // `STOFFSTROM.FEUER.kohleTon` — der Stoff `glut` leuchtet) und skaliert auf seine Form: beide schrumpfen mit jeder Ofenreise.
    _stoffstromBild(S, p) {
        const Z = S.stoffstrom;
        if (!Z || !this.state.scene) return;
        const KC = window.__koerperCore;
        const ST = globalThis.__schmiedeCore.STOFFSTROM;
        this._stoffstromFassen(Z);
        const kegel = [
            ["bild", "halde", Z.lager, Z.K.haldeKg, Z.rho, { material: "stein" }],
            [
                "stapelBild",
                "kohlestapel",
                Z.stapel,
                Z.K.kohleKg,
                Z.rhoKohle,
                { material: "holz", color: ST.FEUER.kohleTon },
            ],
        ];
        for (const [feld, name, ort, kg, rho, stoff] of kegel) {
            if (!ort) continue;
            if (Math.hypot(ort.x - p.x, ort.z - p.z) >= this._randSchirm("ware")) {
                if (Z[feld]) Z[feld].visible = false;
                continue;
            }
            const F = KC.stoffstromHaldeForm(kg, rho);
            if (!Z[feld]) {
                const y = this._bodenSichtAt(ort.x, ort.z);
                if (y == null) continue; // der Boden, auf dem er liegt, ist das gezeichnete Mesh (Lehre 22) — das Bild wartet auf den Takt
                const teil = { shape: "cone", ...stoff, size: { x: 2, y: 1, z: 2 }, position: { x: 0, y: 0.5, z: 0 } };
                Z[feld] = this._buildFromBlueprint({ name, parts: [teil] });
                Z[feld].position.set(ort.x, y, ort.z);
                this.state.scene.add(Z[feld]);
            }
            Z[feld].scale.set(F.r, F.h, F.r);
            Z[feld].visible = F.r > 0;
        }
    }

    // DER TAUSCH (markt S1: Spieler ↔ Bewohner, nur, was er hat): die Taste des Verbs (`einsteigen`, E) vor einem Stand, dessen
    // Händler an ihm steht — der Spieler gibt EINE Einheit eines Stoffs aus seinem Inventar (den ersten, der nicht die Ware des
    // Stands ist), der Händler gibt EINE seiner Ware, wenn er sie hat. Beide Seiten gehen durch den Kern (`bestandNimm` ·
    // `bestandGib`): kein Tausch erzeugt Ware. Liefert true, wenn ein Stand in Reichweite war (die Taste ist dann verbraucht),
    // auch ohne Tausch (leerer Stand, leeres Inventar — beide laut im Tagebuch).
    _bestandTausch() {
        const KC = window.__koerperCore;
        const st = this.state;
        const pm = st.playerMesh && st.playerMesh.position;
        if (!pm || !this._bewohnerSiedlungen || !st.player || !Array.isArray(st.player.inventory)) return false;
        if (st.player.mountedArch != null) return false; // wer reitet, steigt mit der Taste ab
        const R = AnazhRealm.BESTAND_BILD.tauschM;
        let wer = null;
        let dMin = R;
        for (const S of this._bewohnerSiedlungen.values())
            for (const b of S.liste || []) {
                if (!b.bestand || b.bestand.art !== "stand") continue;
                const d = Math.hypot(b.orte.werk.x - pm.x, b.orte.werk.z - pm.z);
                if (d < dMin) [wer, dMin] = [b, d];
            }
        if (!wer) return false;
        const H = wer.bestand;
        const ware = H.ware;
        const g = wer.leib;
        const da =
            !!g && !wer.drinnen && Math.hypot(g.position.x - wer.orte.werk.x, g.position.z - wer.orte.werk.z) < 1.5;
        const h = this._weltStunde();
        const inv = st.player.inventory;
        const i = inv.findIndex((s) => s && s.kind === "material" && s.material !== ware && (s.count || 0) >= 1);
        const vorher = KC.bestandAm(H, h);
        const sag = (k, w) => this.journalAppend("note", [k, w], { ware, bestand: Math.floor(KC.bestandAm(H, h)) });
        if (!da) return (sag("journal.tausch-zu", { ware }), true);
        if (i < 0) return (sag("journal.tausch-nichts", { ware }), true);
        if (KC.bestandNimm(H, ware, 1, h) < 1) return (sag("journal.tausch-leer", { ware }), true);
        const gabe = inv[i].material;
        if (!this.addMaterialToInventory(ware, 1)) {
            KC.bestandGib(H, ware, 1, h); // das Inventar ist voll: die Ware bleibt am Stand
            return (sag("journal.tausch-voll", { ware }), true);
        }
        this.removeFromInventory(i, 1);
        KC.bestandGib(H, gabe, 1, h);
        const n = Math.floor(KC.bestandAm(H, h) + 1e-9);
        this.journalAppend("growth", ["journal.tausch", { gabe, ware, n }], {
            ware,
            gabe,
            vorher,
            nachher: KC.bestandAm(H, h),
        });
        this.log(`Tausch: 1 ${gabe} gegen 1 ${ware} — der Stand trägt noch ${n} ${ware}`, "INFO");
        this._bestandBild(wer, true);
        return true;
    }

    // DAS BILD DES BESTANDS (das Kistenmaß des Gesetzes, BESTAND_GESETZ.kiste): je angefangene Kiste eine Kiste der Welt (der
    // Bauplan `kiste`, sein Stoff) — am Stand neben dem Händler in zwei Lagen, auf dem Wagen auf seinem Dach (`_verkehrLadung`).
    // Gezeichnet nur, was nah steht (der Rand am Schirm `ware` vom Auge der Stufen, `_randSchirm`): die Kosten trägt der Schirm, nie die Stadt; je
    // Halter EINE Gruppe, ihre Kisten werden sichtbar oder nicht, nie neu gebaut. `jetzt` zeichnet sofort (nach einem Ereignis),
    // sonst prüft der Takt (`_bestandBildTakt`) die Stände im Kreis je `taktS`.
    _bestandBild(b, jetzt = false) {
        const H = b.bestand;
        if (!H || (H.art !== "stand" && H.art !== "scheune" && !this._stoffstromOfen(H))) return;
        const KC = window.__koerperCore;
        if (H.art === "scheune")
            this._scheuneFassen(b); // die Scheune trägt die Ernten bis jetzt (vor dem Tor der Hof)
        else if (H.art === "werk") this._stoffstromFassen(H); // der Ofen trägt die Barren der Kette bis jetzt (neben dem Schmied)
        const n = KC.bestandAm(H, this._weltStunde());
        const k = Math.ceil(n / KC.BESTAND_GESETZ.kiste - 1e-9);
        const G = this._bestandKisten(b, Math.ceil(H.cap / KC.BESTAND_GESETZ.kiste));
        if (!G) return;
        if (!jetzt && G.userData.kisten === k) return;
        G.userData.kisten = k;
        for (const s of G.children) AnazhRealm._instanzZahl(s, k); // die ersten k Plätze jeder Senke (`_bestandKisten`)
        G.visible = k > 0;
    }

    // die Gruppe der Kisten eines Stands (einmal gebaut, an seinem Ort): seitlich des Händlers, quer zu seinem Blick, in zwei Lagen;
    // trägt ein Halter mehr als sechs Kisten (die Scheune), stehen die weiteren in Reihen dahinter (je Reihe wieder drei in zwei Lagen)
    _bestandKisten(b, m) {
        if (b.bestandBild) return b.bestandBild;
        const bp = this.state.blueprints && this.state.blueprints.kiste;
        if (!bp || !this.state.scene) return null;
        const w = b.orte.werk;
        const [fx, fz] = [Math.sin(w.blick), Math.cos(w.blick)];
        const kM = AnazhRealm.BESTAND_BILD.kisteM;
        // DIE KISTEN STEHEN NIE IM HAUS (strom S1, acker-kette 2): die Reihen wachsen vom Werk-Ort fort, seitlich des Blicks —
        // am Start-Dorf lag die vierte Reihe zweier von drei Scheunen in der Wand des Nachbarn (6 bzw. 4 von 24 Plätzen im
        // Grundriss „haus“, dort trägt kein gezeichneter Boden), `_bodenSichtAt` antwortete null und das Bild des Vorrats kam
        // NIE (die Scheune voll 62 Einheiten, vor dem Tor keine Kiste; keine der vier Seiten war ganz frei, die Reihen dahinter
        // liefen bis 7 m tief durch das Nachbarhaus). Nun nimmt jede Kiste den nächsten FREIEN Fuß: zuerst die bisherigen
        // Reihen (drei breit, nach hinten), danach das Feld daneben (seitlich bis 8 Füße, 4 nach hinten, 2 zum Tor) nach
        // Abstand vom ersten Fuß (beide Seiten des Händlers, sein Fuß bleibt frei); ein Fuß im Grundriss eines Hauses oder Baus
        // (mit dem Rand einer halben Kiste) fällt aus — auch dort, wo Boden gezeichnet ist (am Start-Dorf standen so 12 von 24
        // Kisten des dritten Hofs in einer Wand). Wo nichts im Weg steht, ist die Lage die bisherige
        const fussLage = ([c, r]) => {
            const a = AnazhRealm.BESTAND_BILD.seiteM + c * kM;
            const d = r * kM;
            return [w.x + fz * a + fx * d, w.z - fx * a + fz * d];
        };
        const fuss = (j) => (j % 3) + 3 * Math.floor(j / 6); // der Platz der Kiste j am Boden (die Folge der freien Füße)
        // (die Folge der Füße steigt nicht: j = 3–5 stehen auf 0–2 als zweite Lage — die Füße zählt der GRÖSSTE über alle Kisten;
        // bis hier nahm n den Fuß der letzten: ein Stand mit 4–5 Kisten hatte 1–2 Füße und warf je Frame an `lage(2)`, OMEN)
        let n = 0;
        for (let j = 0; j < m; j++) n = Math.max(n, fuss(j) + 1);
        const plaetze = [];
        for (let q = 0; q < n; q++) plaetze.push([q % 3, -Math.floor(q / 3)]);
        const feld = [];
        const s0 = AnazhRealm.BESTAND_BILD.seiteM / kM; // (der Fuß des Händlers: a = 0 bleibt frei)
        for (let c = -8; c < 8; c++) for (let r = -6; r <= 4; r++) if (Math.abs(s0 + c) >= 1) feld.push([c, r]);
        feld.sort((A, B) => Math.hypot(A[0], A[1]) - Math.hypot(B[0], B[1]));
        for (const P of feld) if (!plaetze.some((Q) => Q[0] === P[0] && Q[1] === P[1])) plaetze.push(P);
        // (der Boden, auf dem sie stehen, ist das gezeichnete Mesh, Lehre 22 — solange er nicht steht, wartet das Bild auf den Takt)
        const fuesse = [];
        const y = [];
        for (let q = 0; fuesse.length < n && q < plaetze.length; q++) {
            const p = fussLage(plaetze[q]);
            const g = this._imGrundriss(...p, kM / 2);
            if (g === "haus" || g === "bau") continue;
            const h = this._bodenSichtAt(...p);
            if (h == null) return null;
            fuesse.push(p);
            y.push(h);
        }
        if (fuesse.length < n) return null;
        const lage = (j) => fuesse[fuss(j)];
        const orte = [];
        for (let j = 0; j < m; j++) {
            const [x, z] = lage(j);
            orte.push([x, y[fuss(j)] + (Math.floor(j / 3) % 2) * kM, z]);
        }
        const G = this._senken(bp, orte, w.blick, "bestand-kiste");
        if (!G) return null;
        G.userData.kisten = -1;
        this.state.scene.add(G);
        return (b.bestandBild = G);
    }

    // DER TAKT DES BILDS DER STÄNDE (je `taktS` der Welt-Uhr `spielZeit`, nur die Stände im Kreis `nahM` um das Auge): der Verbrauch
    // leert den Stand an der Welt-Uhr, das Bild folgt ihm; ein Stand, der den Kreis verlässt, verbirgt seine Kisten. Bis getreide-feld
    // zählte er an der Bild-Uhr, die die Bühne hält (`uhrHalten`): nach einem Sprung an einen Stand folgte das Bild nie
    _bestandBildTakt(S) {
        const t = this.state.spielZeit || 0;
        if (S.bestandTakt != null && t - S.bestandTakt < AnazhRealm.BESTAND_BILD.taktS) return;
        S.bestandTakt = t;
        const p = this._lodAuge() || this.state.playerMesh.position;
        const R = this._randSchirm("ware");
        for (const b of [...(S.liste || []), ...(S.scheunen || [])]) {
            const H = b.bestand;
            if (!H || !b.orte.werk || (H.art !== "stand" && H.art !== "scheune" && !this._stoffstromOfen(H))) continue;
            const nah = Math.hypot(b.orte.werk.x - p.x, b.orte.werk.z - p.z) < R;
            if (nah) this._bestandBild(b);
            else if (b.bestandBild && b.bestandBild.visible)
                [b.bestandBild.visible, b.bestandBild.userData.kisten] = [false, -1];
        }
        this._tafelGedeckTakt(S, p, R);
        // die Kette läuft an der Welt-Uhr, auch fern jedes Auges (die Hände empfangen ihre Werkzeuge); ihre Halde zeigt sich nah
        if (S.stoffstrom) {
            this._stoffstromFassen(S.stoffstrom);
            this._stoffstromBild(S, p);
        }
    }

    // DAS GEDECK DER TAFELN (koerper `tafelGedeck`, TAGES_GESETZ.tafel.gedeck; im Takt des Bilds der Stände, nur nah `R`): an jeder
    // Tafel, an der einer sitzt, der Krug (der Ort hat einen Brunnen); am Mittag je Esser, dessen Haushalt Vorrat trägt — die
    // Scheune seines Hofs (`_hofVon` · `_scheuneFassen`) oder der Mehlboden des Orts (`_mehlImOrt`: der Brei) —, eine Schüssel an
    // seinem Platz, und das Brot, wenn der Mehlboden Mehl trägt. Am Messort stellt kein Bewohner Kraut her (kein Beruf am Acker):
    // die Scheunen bleiben leer, die Schüssel trägt den Brei aus der Mühle; ohne Mühle und ohne Ernte bleibt der Platz leer. Gebaut wird nur, wenn sich das Gedeck einer Tafel ändert (`key`); fern fällt es.
    _tafelGedeckTakt(S, p, R) {
        const KC = window.__koerperCore;
        const T = S.plan && S.plan.platz && S.liste ? this._ortTafeln(S.plan) : [];
        // DAS FELD DER TAFELN WECHSELTE (bewohner28, `_ortTafeln` gemerkt am Stand des Bodens): fand der Platz seinen Boden erst nach
        // dem Erlebnis und der Liste, stellt der Ort die Tafeln (`_ortTafelnSetzen`), das Gedeck fällt, und die Liste zieht um
        // (`_bewohnerUmzug`: die Folge rechnet am selben Plan mit den Plätzen, der Tag bindet das Mahl wieder an den Platz). Eine
        // Liste der Fassung davor nennt ihr Feld nicht: sie trug Plätze, wenn einer ihrer Leute einen Sitz an einer Tafel hat.
        if (S.liste && S.plan && S.plan.platz) {
            if (S.tafelN === undefined)
                S.tafelN = S.liste.some((b) => b.orte && Object.values(b.orte).some((q) => q && q.sitz === true && q.ti != null)) ? T.length : 0; // prettier-ignore
            if (T.length !== S.tafelN) {
                for (const g of S.gedeck || []) if (g.bild) this._senkenWeg(g.bild);
                [S.gedeck, S.tafelN] = [null, T.length];
                this._ortTafelnSetzen(S.plan, { x: S.ox, z: S.oz });
                this._bewohnerUmzug(S);
            }
        }
        if (!T.length) return;
        const G = S.gedeck || (S.gedeck = T.map(() => ({ key: "", bild: null })));
        const nah = Math.hypot(S.ox + T[0].x - p.x, S.oz + T[0].z - p.z) < R;
        const h = this._weltStunde();
        const sch = T.map(() => []);
        const da = T.map(() => false);
        let brot = false;
        if (nah) {
            const mehl = S.muehlen && S.muehlen.length ? this._mehlImOrt(S.key, h) : null;
            brot = !!mehl && KC.bestandAm(mehl, h, "mehl") >= 1;
            for (const b of S.liste) {
                const z = b.ziel;
                if (!z || z.sitz !== true || z.ti == null || !b.da || b.drinnen) continue;
                da[z.ti] = true;
                const hof = b.akt === "mittag" && this._hofVon && this._hofVon.get(b);
                if (b.akt !== "mittag") continue;
                if (brot || (hof && (this._scheuneFassen(hof, h), KC.bestandAm(hof.bestand, h) > 0)))
                    sch[z.ti].push(z.pi);
            }
        }
        const krug = (S.plan.brunnen || []).length > 0;
        T.forEach((t, ti) => {
            const s = sch[ti].sort((a, b) => a - b);
            const key = da[ti] ? `${s.join(",")}|${brot && s.length ? 1 : 0}${krug ? 1 : 0}` : "";
            const g = G[ti];
            if (g.key === key) return;
            g.key = key;
            if (g.bild) {
                this._senkenWeg(g.bild);
                g.bild = null;
            }
            const bp = key && KC.tafelGedeck(s, brot && s.length > 0, krug);
            if (!bp) return;
            const [x, z] = [S.ox + t.x, S.oz + t.z];
            const y = this.getTerrainHeightAt(x, z); // (die Tafel steht wie jedes Stück des Orts auf dem Gelände, `_dorfErlebnis`)
            if (!Number.isFinite(y)) return void (g.key = "");
            g.bild = this._senken(bp, [[x, y, z]], t.th || 0, "tafel-gedeck"); // je Stoff eine Senke (`_senken`)
            if (!g.bild) return;
            this.state.scene.add(g.bild);
        });
    }

    // ist der Halter H ein Ofen einer Stoffstrom-Kette? (sein Bild sind die Barren neben dem Schmied, im Kistenmaß des Bestands)
    _stoffstromOfen(H) {
        return !!(H && H.art === "werk" && this._stoffstromVon && this._stoffstromVon.has(H));
    }

    // die Kisten eines Halters fort (die Liste geht, `_bewohnerFort`)
    _bestandFort(S) {
        for (const b of [...(S.liste || []), ...(S.scheunen || [])])
            if (b.bestandBild) {
                this._senkenWeg(b.bestandBild);
                b.bestandBild = null;
            }
        for (const g of S.gedeck || [])
            if (g.bild) {
                this._senkenWeg(g.bild);
                g.bild = null;
            }
        S.gedeck = null;
        if (S.ballBild) {
            this.state.scene.remove(S.ballBild);
            this._disposeSoulGroup(S.ballBild);
            S.ballBild = null;
        }
        for (const t of S.toreBild || []) {
            this.state.scene.remove(t);
            this._disposeSoulGroup(t);
        }
        S.toreBild = null;
        const Z = S.stoffstrom;
        if (Z)
            for (const feld of ["bild", "stapelBild"])
                if (Z[feld]) {
                    this.state.scene.remove(Z[feld]);
                    this._disposeSoulGroup(Z[feld]);
                    Z[feld] = null;
                }
    }

    // DIE HÄUSER STEHEN MIT IHRER HÜLLE (siedlung.K3): die Liste entsteht, wenn jedes Haus ihres Plans seine Studio-Hülle trägt
    // (`_hausHuelleSetzen`: die Boxen seiner Wände im Blocker-Netz) — ihre Regeln fragen die Wände (`frei`, die Linie zum Netz).
    // Bis siedlung-k3-hang entstand die erste Liste vor den Hüllen (das Start-Dorf am Hang: 18 von 18 Häusern ohne Hülle), jede
    // nach einer Abwesenheit mit ihnen: die erste stellte Stände hinter Hauswände, die zweite andere (die Wiederkehr 21 m).
    // EINE HÜLLE JE HAUS (eine-huelle): es wartet JEDES Haus des Plans, und die Liste holt, worauf sie wartet (`_hausHuelleHolen`:
    // die Lieferung des Fernkörpers trägt die Hülle wie jede Stufe) — je Takt `huellenJeTakt` Häuser, reihum. Bis hier wartete
    // sie nur auf die Häuser in der Mesh-Zone (`architectureCullingRadius`) und die gezeichneten: ein kaltes Haus jenseits
    // stand in vier Wänden aus seiner Tür-Zeile, trug seine Hülle erst, wenn der Spieler nahte, und die Wache rückte dann die
    // Stände um es (0,3–2,9 m, 28 während einer Zählung am Start-Dorf — die Station menge.bevoelkerung#1 verlor ihr Soll).
    // Die Ausnahme kam mit w3u-stadt-leben: der Fernkörper trug keine Hülle, die Metropole an stadt-voll (295 Häuser bis 409 m
    // vom Markt, 165 kalt) blieb ohne einen Bewohner.
    // DER SCHIRM HOLT DIE HÜLLEN (stadt-core-1 K2, Gebot 7): gewartet wird nur auf die Häuser in der Mesh-Zone
    // (`architectureCullingRadius` um den Spieler) — die Häuser, die der Schirm mit einer gezeigten Stufe braucht; jenseits trägt ein
    // Haus seine Tür-Zeile, bis es naht (die Wache prüft die Stände, sobald die Hülle kommt). Bis hier wartete die Liste auf JEDES Haus
    // des Plans: an stadt-gross bestellte sie die Stufe 3 von 766 Häusern einzeln (Median 13,8 s je Auftrag im Worker, 0,4 je s) —
    // die Schlange der Foundry wuchs mit der Stadt (1 096 wartend nach 240 s), die Welt stand nie.
    // DIE WAND KENNT KEINEN KEGEL (w28-huelle-kegel): gewartet wird auf JEDES Haus der Mesh-Zone, auch das hinter dem Blick — die
    // Stände fragen seine Wände, wohin das Auge auch schaut; was der Kegel des Schirms (`_stadtAusserKegel`) nicht zeigt, holt seine
    // Hülle aus der Lieferung des Fernkörpers (`_hausHuelleHolen`), nie aus der gezeigten Stufe. Seit stadt-core-1 K3 wartete die
    // Liste nur im Kegel: das Start-Dorf stand mit 11 von 18 Häusern ohne Hülle (alle hinter dem Auge, 32–95 m), die Welt nannte
    // nichts offen (bewohner, Null-Renderer, rot an jedem Merge seit K3). Offen bleibt, was fehlt: `_weltOffen().haeuser`.
    // STEHT DIE MENGE DER SIEDLUNG? (Koordinator 4.12., der Leser des Messorts mit `imBild.bewohner`): ihre Liste steht, der Job
    // `bewohner` ist mit ihr fertig — kein Werk der Liste läuft mehr (`listeWerk`: die Liste, die Prüfung der Stände, die Pfade,
    // `_bewohnerWerkTakt`) —, UND ihre Leute stehen wie `_weltOffen` `leute` sie zählt: kein Leib, auf den die Nah-Wahl wartet
    // (`leibOffen`), keiner ungeboren (`leib` null; `false` heißt ohne Leib) oder in der Ankunft (`ankunft`) — dieselbe EINE
    // Definition; ohne Zeichnung (der Null-Renderer) zählt `leute` nichts, dann gilt die Liste allein. Die Liste stand an der 4851
    // 150–190 s nach Loop-an, `leute` fiel erst ≈ 400 s danach: mit der Liste allein mäße die Probe eine halbe Menge.
    // Ein reiner Leser: er fragt, er wartet nie; wer auf die Menge wartet, gibt der Welt Takte, bis er ja sagt.
    // `S`: die Siedlung oder ihr Schlüssel. Bis hier las der Messort stadt-voll seine Leute gleich nach dem Umstellen: die Liste
    // entsteht erst im Takt, wenn der Spieler naht (`_tickBewohner`), und zwischen zwei Befehlen der Werkbank steht die Welt —
    // absicht#1, absicht#2 und generationen#1 lasen „keine Bewohner am Messort“
    _bewohnerMengeSteht(S) {
        const T = typeof S === "string" ? this._bewohnerSiedlungen && this._bewohnerSiedlungen.get(S) : S;
        if (!(T && T.liste && !T.listeWerk && T.lebt)) return false;
        const R = this.state.renderer;
        if (!R || R._isHeadlessNull) return true;
        return !(T.leibOffen | 0) && !this._bewohnerOffen(T); // (wen der Blick trägt, `_bewohnerBraucht`)
    }

    _bewohnerHuellenDa(S) {
        const samen = S.hausSamen || (S.hausSamen = new Set(S.plan.slots.map((sl) => sl.seed >>> 0)));
        const offen = [];
        const p = this._daseinAuge();
        const R = this.state.architectureCullingRadius;
        const imSchirm = (e) =>
            !p || !(R > 0) || !e.position || (e.position.x - p.x) ** 2 + (e.position.z - p.z) ** 2 <= R * R;
        for (const e of this.state.architectures || [])
            if (e && e.tuer && !e._hausHuelle && samen.has(e.seed >>> 0) && imSchirm(e)) offen.push(e);
        S.huellenOffen = 0;
        if (!offen.length) return true;
        const n = AnazhRealm.BEWOHNER.huellenJeTakt;
        const ab = (S.huellenAb = (S.huellenAb | 0) % offen.length);
        let da = 0;
        for (let i = 0; i < Math.min(n, offen.length); i++)
            if (this._hausHuelleHolen(offen[(ab + i) % offen.length])) da++;
        S.huellenAb = ab + n;
        S.huellenOffen = offen.length - da; // die Welt nennt sie (`_weltOffen().haeuser`), das erste beim Namen
        if (S.huellenOffen) S.huellenZeuge = offen.find((e) => !e._hausHuelle);
        return da === offen.length;
    }

    // DIE VORLAGEN DER GESTALTEN im Faden (der Mensch-Ofen der Foundry, nah zuerst — nie ein Guss im Haupt-Faden): je Stufe
    // EIN Auftrag; die Antwort legt die Vorlage `fest` ins Memo (die Geburt bindet sie, `_bewohnerFort` gibt sie frei).
    // Die Vorlagen des Leib-Raums (Stufen 2 und 3, `_bewohnerRaeume`) gehen denselben Weg.
    // (das Memo der Güsse `_tierOfenMemo` gehört dem Leib-Buch, `_ofenVorlage` legt es an und füllt es — dieses Buch liest es nur.
    // Bis hier legte es das Memo auch selbst an, und der Tausch dieses Buchs hielt es für sein Erzeugnis: „alt bleibt …
    // AnazhRealm._tierOfenMemo (30)“, jeder Schub von siedlung-bewohner.js stand an jeder folgenden Welt ROT)
    // DIE BESTELLUNG IST DER FLUG (ankunftg1, Meister-Welt GTX 7.12.): `bestellt[i]` heißt „der Auftrag fliegt“ und fällt, sobald seine
    // Zusage löst — mit Körper, leer oder geworfen; fehlt die Vorlage danach im Memo (ein Kern-Tausch warf sie, `_ofenKernFaellt`, oder
    // die Räumung), bestellt der nächste Takt sie neu, wie der Wagen seine Vorlage (siedlung-verkehr: `finally` → `Q.delete`). Nur ein
    // GEBROCHENER Körper bleibt bestellt — unter seiner Kennung (`_foundryKoerperKey`), solange `f.gebrochen` sie trägt: der Tausch, der
    // den Bruch nimmt, gibt ihn frei. Bis hier blieb `bestellt` nach der Antwort wahr: an 4490 warf ein Tausch das Memo (4 Vorlagen der
    // Gestalten in `_ofenGefallen`), 8 Gestalten und 2 Räume standen bestellt mit 0 Aufträgen im Flug, 19 Ungeborene der Liste Debaunert
    // warteten auf keine Antwort mehr, und die Stufe leute hielt jede Ankunft seit 08:07 (592 s, 472 s, ≥ 247 s) offen; dazu hielt
    // EIN gebrochener Körper irgendwo (`f.gebrochen.size`) jede Gestalt jeder Siedlung für immer bestellt.
    // Band: Unreal FStreamableHandle (docs.unrealengine.com, Asynchronous Asset Loading) — die Anfrage lebt, bis ihr Handle löst, danach
    // fragt der Leser den Stand neu; Horizon Zero Dawn → Forbidden West, Schnellreise ≈ 60 s → 4–5 s (de Jonge 2022)
    _bewohnerVorlagen(S, wo) {
        const memo = AnazhRealm._tierOfenMemo;
        const f = this._foundry;
        for (const [G, stufe0] of [...S.gestalten.map((G) => [G, 0]), ...S.raeume.map((R) => [R, 2])])
            for (let i = 0; i < G.keys.length; i++) {
                const key = G.keys[i];
                const lod = stufe0 + i;
                // (der Flug ist ein Zeichen je Auftrag, kein `true`: die Zusage gibt nur IHREN Flug frei, und ein `true` aus der Zeit vor
                // diesem Schnitt — die klebende Bestellung einer laufenden Welt — gilt nicht als Flug, der heiße Tausch heilt sie)
                const B = G.bestellt; // (die Zusage schreibt in IHR Feld: ein Tausch des Körper-Buchs legt der Gestalt ein neues an)
                if (memo && memo.has(key)) continue;
                if (B[i] && typeof B[i] === "object") continue; // der Auftrag fliegt
                if (typeof B[i] === "string" && f && f.gebrochen && f.gebrochen.has(B[i])) continue; // gebrochen
                const flug = (B[i] = { lod });
                const frei = () => B[i] === flug && !(B[i] = false);
                const ov = { dials: G.dK, skinColor: G.f.skin, hairColor: G.f.hair };
                this._foundryRequest("mensch", 0, lod, ov, this._foundryRang(wo, false))
                    .then((meshes) => {
                        if (!meshes || !meshes.length) {
                            const fo = this._foundry;
                            const kennung = this._foundryKoerperKey("mensch", 0, lod, this._foundryGestaltOv(ov));
                            const bruch = !!(fo && fo.gebrochen && fo.gebrochen.has(kennung));
                            if (frei() && bruch) B[i] = kennung;
                            return this._bruchMelden(`BEWOHNER: der Mensch-Ofen lieferte die Gestalt nicht (lod ${lod}${bruch ? ", gebrochen" : ", der nächste Takt bestellt neu"})`); // prettier-ignore
                        }
                        frei();
                        if (S.gestalten === null) return; // die Siedlung ging, bevor die Vorlage kam
                        this._ofenVorlage(key, false, () => this._ofenAssembleAsset(meshes), true);
                    })
                    .catch((e) => {
                        frei();
                        this._bruchMelden(`BEWOHNER: die Vorlage der Gestalt warf (lod ${lod}): ${(e && e.message) || e}`, e); // prettier-ignore
                    });
            }
    }
    // KANN SEIN LEIB WERDEN? (ankunftg1): nein, wenn eine Vorlage seiner Gestalt oder des Leib-Raums gebrochen ist (`bestellt` trägt
    // ihre Kennung, solange `f.gebrochen` sie hält, `_bewohnerVorlagen`) — er steht laut im Bruch-Buch, nie offen (`_bewohnerOffen`)
    _bewohnerVorlageGebrochen(S, b) {
        const B = this._foundry && this._foundry.gebrochen;
        if (!B || !B.size) return false;
        const hat = (G) => !!G && G.bestellt.some((x) => typeof x === "string" && B.has(x));
        return hat(S.gestalten && S.gestalten[b.gestalt]) || (S.raeume || []).some(hat);
    }

    // DIE GEBURT EINES BEWOHNERS: der EINE Mensch-Bau unter den Dials seiner Gestalt (die Übergabe des Spielers ruht — der
    // Sentinel des Mitspielers), die Marke seines Hauses (`heim`), der Fern-Satz je Gestalt (`gattung`), sein Stand auf dem
    // Gesetz (Lehre 22: die Sohle liegt PLAYER_FOOT_OFFSET unter dem Ursprung des Leibs). Er hält seine Haltung jenseits der
    // Stufen-Grenze (`haltungFest`: kein Sprung in die A-Pose der Vorlage); jenseits der Nah-Wahl trägt ihn der Satz der Menge.
    // DER LEIB IM RING (w28-leib-im-ring, Gebot 7: die Kosten hängen am Schirm, nie an der Kopfzahl): die Geburt stellt den
    // STAND des Bewohners — seine Hülle `b.leib` (Lage, Größe, `userData`: Heim, Gattung, Farben und Satz) und die Zahlen
    // seines Baus (`bauZu`, `beinMass`, `beinL`, `tempo`); den Leib selbst (Haut, Knochen, Grobstufe) zieht `_bewohnerLeibAn` in
    // die Hülle, nur für den, den das Auge als Leib sieht (die Nah-Wahl, der Fahrer im gezeichneten Wagen) oder an dem seine
    // Gestalt backt (`_bewohnerGangBacken`), und `_bewohnerLeibAb` nimmt ihn wieder. Der ERSTE einer Gestalt trägt ihn bei der
    // Geburt: an ihm misst sie ihr Maß (`G.mass`). Bis hier trug jeder Kopf Leib und Grobstufe mit je eigenem Skelett —
    // Dorfplatz mensch.K2#2 (Radeon, 16.11.): 77 Bewohner, 1 sichtbar, 952 Skelette, 4 879 Objekte, 454,2 MB Heap.
    _bewohnerGeburt(S, b) {
        const G = S.gestalten[b.gestalt];
        const g = new THREE.Group();
        g.rotation.order = "YXZ"; // wie der Mensch-Bau (`_buildHumanGroup`)
        g.name = "bewohner";
        g.userData.heim = b.heim;
        g.userData.gattung = `mensch:${S.key}:${b.gestalt}`;
        g.scale.setScalar(b.groesse);
        this._bewohnerStellen(b, g, b.x, b.z);
        g.rotation.y = b.blick;
        g.visible = false;
        g.userData._menge = true; // der Mensch der Menge: er trägt kein Feld (`_feldGrenzen`), fern trägt ihn der Satz
        // (die Marke des Bewohners an seiner Hülle: er und seine Siedlung — Nexus, Verkehr und die Linsen lesen sie)
        g.userData._feldLageVon = b._feldLageVon = { b, S };
        b.bauZu = Object.assign({}, G.dK, b.bau);
        b.leib = g;
        if (!G.mass || G.massStand !== S.massStand) {
            if (!this._bewohnerLeibAn(S, b)) {
                b.leib = false;
                return;
            }
            this._bewohnerBackt(S, b); // an ihm backt seine Gestalt (`_bewohnerGangBacken`)
        }
        // DER LEIB OHNE SZENEN-GANG (die Klasse der Ruhe, K59: `_ruhendeWurzel`): seine Matrizen stehen, der Szenen-Gang
        // überspringt ihn; was ihn bewegt (Atem, Gang, Schritt — `_tickBewohner`), zieht sie selbst nach (`_leibMatrix`)
        this._leibMatrix(g);
        g.updateMatrixWorld = AnazhRealm._ruhendeWurzel;
        // DAS TEMPO DES GANGS (mensch.K2): das Gehen des Leibs an seiner Beinlänge (koerper `leibGehen`, Fr 0,25 wie der Spieler —
        // bis nerv-schwung ein Zwilling: tempoEinheit × TAGES_GESETZ.gang, Fr 0,195) × `lauf`
        // seines Könnens (mensch-zahlen, koerper `leibKoennen`: die Kraft seiner Beine über seinem Gewicht — bis hier ging der
        // Greis so schnell wie der Athlet, 100 m binnen ±1,5 % über 100 Bewohner). Die
        // Beinlänge seiner GESTALT in seiner Größe, nicht die seines Baus (w28-leib-genom): der Schritt seines Gangs liest sein
        // wahres Bein (`beinMass`, kein Gleiten), das Tempo seines Tags bliebe mit ihm ±1,3 % je σ — und die Ankunft spielt
        // einen Weg nicht tempo-treu nach: am wahren Bein riss die Wiederkehr an 1 von 1296 (2,674 m über ±2 m,
        // gate:kreatur-takt bewohner — derselbe Bewohner, der an der Achse des Kopfs riss). Diese Wurzel steht offen.
        this._bewohnerLeibZahlen(S, b);
        this.state.scene.add(g);
    }
    // DIE ZAHLEN SEINES LEIBS AUS DEM KÖRPER-BUCH (die Geburt; der heiße Tausch von koerper-core, `_bewohnerKoerperNeu`): das Bein
    // seines Baus, seine Beinlänge, das Tempo seines Tags und sein Gang — je Bewohner Mikrosekunden, kein Leib, keine Geburt
    _bewohnerLeibZahlen(S, b) {
        const G = S.gestalten[b.gestalt];
        b.beinMass = this._bewohnerBeinMass(G, b);
        if (b.leib.userData.rig) b.leib.userData.rig._beinMass = b.beinMass;
        b.beinL = Math.max(0.3, G.mass.beinL * b.groesse);
        b.tempoBand = window.__koerperCore.leibGehen(b.beinL);
        this._bewohnerGang(b); // × lauf, mit dem Delta seines Satzes (der Kranke)
        b.massStand = S.massStand | 0; // (seine Zahlen tragen den Stand des Maßes, an dem sie gelesen sind — `_bewohnerLeibAn`)
    }
    // das Maß der Gestalt trägt den Stand des Körper-Buchs (`G.massStand`, `_bewohnerKoerperNeu`): nur dann liest ein Kopf daran
    _bewohnerMassFrisch(S, b) {
        const G = S.gestalten[b.gestalt];
        return !!(G && G.mass && G.massStand === S.massStand);
    }
    // DER SATZ DER SIEDLUNG, sobald einer ihn tragen kann: am ersten Leib mit Maß (`AnazhRealm.satzTraeger`; die Zeilen seines Gangs
    // und seiner Stände backt der Takt, `_bewohnerGangBacken`). DIE MENGE TRÄGT KEIN FELD (menge-voll-3): bis hier backte jede
    // Gestalt dazu die Lagen ihrer Glieder-Kapseln, und jenseits von 19,8 m stand jeder Bewohner als Holzpuppe im Welt-March —
    // je Kapsel das Mittel der Töne seiner Ruhe (das Kleid wurde Haut und Hemd zugleich), die Pose der Lagen seiner Gestalt.
    // EINE STELLE, EINE FUNKTION (ankunft2 10.12., A17): der Takt legt ihn vor dem Schreiben, sobald er null ist und seine Vorlagen
    // im Memo liegen — Geburt, Körper-Tausch und Werk-Wechsel rufen ihn nicht mehr; bis hier lag er nur dort, und wer nach dem
    // Tausch schon geboren war, legte ihn nie wieder (OMEN: Daetert 671 Leiber mit Maß, Satz null, 15 Gesehene ohne Leib)
    _bewohnerSatzLage(S, memo) {
        if (S.satz !== null || !memo || S.raeume.some((R) => R.keys.some((k) => !memo.has(k)))) return false;
        const b = AnazhRealm.satzTraeger(S.liste, S.gestalten);
        // (sein Leib trägt die Knochen, solange der Satz an ihm backt — `_bewohnerLeibAn` + `_bewohnerBackt` wie im Backen; der Ferne
        // trägt sie nicht, `_bewohnerLeibAb`: an ihm griff die erste Pose ins Leere, koerper `leibRigPose` r undefiniert)
        if (!b || !this._bewohnerLeibAn(S, b)) return false;
        this._bewohnerBackt(S, b);
        S.satz = this._bewohnerSatz(S, b);
        S.satzFehlt = null; // (der Nerv des Satzes, `satzNerv`: er darf wieder feuern)
        return true;
    }
    // DER SCHLÜSSEL EINES GEDÄCHTNISSES DER LEUTE `name` (`BEWOHNER_GEDAECHTNIS`, platz4): die Fassungen der Glieder des Körper-Buchs, die
    // seine Wurzeln rufen (die Hülle merkt `_bewohnerKoerperAlle` je Tausch zum Stand des Buchs) — steht die Hülle nicht zum Stand
    // (vor dem ersten Tausch ist keine nötig: jede Fassung ist 0.0), trägt der Schlüssel den Stand. O(Glieder), kein Text
    _bewohnerGedaechtnisSchluessel(name) {
        const stand = AnazhRealm.gliedStand("koerper");
        const R = AnazhRealm._bewohnerGedaechtnisR;
        const glieder = stand === "0" ? [] : R && R.stand === stand ? R.huellen[name] : null;
        return AnazhRealm.gedaechtnisSchluessel(glieder, (n) => AnazhRealm.gliedFassung("koerper", n), stand);
    }

    // DER BEWOHNER-TAKT (Lehre 13: im Frame-Takt der Wesen, nie am Render-Signal): je gemeldeter Siedlung nahe dem Spieler
    // (`AUTO_SETTLEMENT.nearM`, die Nähe des Dorf-Zugs) die Liste, sobald ihre Häuser stehen, die Vorlagen im Faden und je
    // Takt Geburten unter der EINEN Frist (eine je Takt auch nach ihr); jenseits nearM × `fernFaktor` gehen die Leiber (`_bewohnerFort`).
    // DER TAG (mensch.K2): die Uhr der Welt ist das Wort des Spielers — je `BEWOHNER.planH` Stunden (oder nach einem Sprung
    // der Uhr) liest jeder Bewohner seinen Plan (`_bewohnerZiel`, koerper-core `tagesPlan`); wer ein neues Ziel hat, GEHT
    // den Weg des Dorf-Plans (`_bewohnerWeg`, höchstens `wegeJeTakt` neue Wege je Takt) im Tempo seines Leibs
    // (`_bewohnerSchritt`) auf der Raten-Leiter (`_creatureAnimDiv`), wer drinnen ist, zeichnet nirgends. Wer keinem Zuschauer
    // ging — geboren nach der Abwesenheit, nach einem Sprung der Uhr um `sprungH` —, steht, wo sein Tag ihn sieht
    // (`_bewohnerAnkunft`, unter der Frist, eine je Takt auch nach ihr).
    // Je Leib draußen der Satz der Menge (`_bewohnerSatzSchreiben`, neu nur, wenn eine Lage oder Wahl wechselt) — nur die Nah-Wahl lebt als Leib: der
    // Stufen-Schalter (`_gelenkStufe`) und das EINE Gang-Gesetz (`_gaitTick` → `_animateHuman`: Gang, Stand mit Kontrapost).
    _tickBewohner(delta) {
        const st = this.state;
        const pm = st.playerMesh;
        const alle = this._bewohnerSiedlungen;
        if (!pm || !alle || !alle.size || !st.scene) return;
        // die Hüllen der Leute im Leerlauf (`_bewohnerHuellenVorab`): einmal ab der ersten Siedlung und einmal nach jedem Tausch (O(1): die
        // Zahl der Urteile `_tauschZeichnet` wuchs) — der Leerlauf prüft das Gedächtnis an den Texten und rechnet es nur neu, wo eines fiel
        const nTausch = this._tauschZeichnet ? this._tauschZeichnet.length : 0;
        if (this._huellenVorabTausch !== nTausch) {
            this._huellenVorabTausch = nTausch;
            this._bewohnerHuellenVorab();
        }
        const LB = this._leuteBudgetBeginn(); // die Scheibe der Leute (`LEUTE_BUDGET`): verteilt am Ende des Takts
        const lap = (n) => this._leuteLap(n); // DIE UHR NENNT DIE TEILE DES TAKTS (wie `_tickVerkehr`): je Glied sein Schnitt
        this._bewohnerOffenMemo = null; // (der Takt ändert, wen der Blick offen hält: `_bewohnerBlickOffen` zählt neu)
        // DIE PFADE GELTEN, BIS EIN NEUER KOMMT (bewohner5, Gebot 7): jede Kette prüft ihre gemerkten Pfade einmal je Stand der Pfade
        // (`_bewohnerPfadNr`: neu je Takt, je Schritt eines Werks und je neu gemessenem Pfad, `_bewohnerPfadM`), nie je Frage — bis hier
        // prüfte jede Frage des Solls jeden Pfad der Kette (die Streife über 100): die Wende der Ankunft fragt das Soll bis zu
        // 1 200-mal, am Markt Daetert eine Ankunft bis 160 ms (`_bewohnerAnkunft` → `_bewohnerWende` → `_bewohnerKette`)
        this._bewohnerPfadNr = (this._bewohnerPfadNr | 0) + 1;
        const A = AnazhRealm.AUTO_SETTLEMENT;
        const BW = AnazhRealm.BEWOHNER;
        const p = pm.position;
        const memo = AnazhRealm._tierOfenMemo;
        const tag = Number.isFinite(st.timeOfDay) ? st.timeOfDay : 0.5;
        const stunde = (((tag % 1) + 1) % 1) * 24;
        let geburten = 0;
        let leiber = 0; // die Leiber der Nah-Wahl in diesem Takt (`_bewohnerLeibAn`, je ~ms: unter der Frist, einer auch nach ihr)
        let wege = 0;
        let gelesen = 0; // die Pläne dieses Takts (unten: mindestens einer, dann bis zur Frist `bis`)
        const bis = performance.now() + this._fristRest("bewohner");
        // GEBURT UND ANKUNFT UNTER DER FRIST (bewohner4, Gebot 7): die Hülle eines Bewohners ist Lage und Zahlen (Mikrosekunden, kein
        // Leib — `_bewohnerGeburt`), seine Ankunft ein Stand. Je Takt wenigstens eine Geburt und eine Ankunft, darüber, solange
        // die Frist des Takts trägt. Bis hier hielt der Deckel aus der Zeit, als jede Geburt einen Leib goss (2 je Takt), auch die
        // Hülle: am Markt Daetert kamen die 260 Leute im Blick nach dem Leben der Liste in ≈ 20 s, zwei je Bild
        // EIN STÜCK JE ART ÜBER DAS ENDE DER FRIST (bewohner5, Lehre 25 „nie verhungert“ — und nie mehr): Geburt, Ankunft und Leib
        // gehen unter der EINEN Frist, je Takt geht von jeder Art genau EINES auch nach ihr. Bis hier gingen je Takt fest 8 Ankünfte
        // (je ≈ 6 ms: Kette und Pfad seines Tags) und 2 Geburten samt 2 Leibern über jede Frist: am Markt Daetert (467 Bauten) stand
        // die Ankunft der Leute ≈ 40 Takte lang bei 6–9 fps, `siedlung-bewohner` 24–120 ms je Bild. Das Band: Chou 2021 („Time
        // Slicing“, 33,3 ms je Bild bei 30 Hz — ein Bild darüber ist ein Hänger)
        const fristFrei = () => performance.now() < bis; // (die EINE Frage an die Wanduhr nach `bis`: Pläne, Geburt, Ankunft, Leib)
        const geburtFrei = () => geburten < 1 || fristFrei();
        const auge = this._lodAuge() || p; // das Auge der Stufen: Feld, Nah-Wahl, Stufe und Takt der Leiber messen von ihm
        const da = this._daseinAuge();
        // DER SPIELER IST EIN LEIB (mensch.K5, „Ausweichen ohne Berührung"): sein Lauf dieses Takts (`_spielerLageAlt`, der
        // Kreatur-Takt rechnet ihn vor diesem) und sein Weg `ausweichS` voraus (`voraus`) — jeder Bewohner weicht ihm wie einem
        // Gehenden mit Vorrang (`_bewohnerAusweichen`), wer steht, macht ihm Platz (`_bewohnerPlatz`); steht er (unter 0,2 m/s,
        // die Schwelle des Laufs `_kreaturLaufTakt`), geht man um ihn wie um einen Stehenden (`weg` leer, `_bewohnerUm`)
        const sa = this._spielerLageAlt;
        const SP =
            this._bewohnerSpieler ||
            (this._bewohnerSpieler = { leib: pm, voraus: {}, wi: 0, same: -1, spieler: true, vx: 0, vz: 0, rueck: 0, weg: null, zug: null }); // prettier-ignore
        [SP.leib, SP.vx, SP.vz, SP.rueck] = [pm, sa ? sa.vx : 0, sa ? sa.vz : 0, Infinity];
        [SP.voraus.x, SP.voraus.z] = [p.x + SP.vx * BW.ausweichS, p.z + SP.vz * BW.ausweichS];
        const spV = Math.hypot(SP.vx, SP.vz);
        const jetzt = st.spielZeit; // (die EINE Welt-Uhr des Wegs als Zeile — im Stoff `_bildZeit`, `_wegUhr`)
        SP.weg = spV > 0.2 ? SP.zug || (SP.zug = [SP.voraus]) : null;
        if (this._hiebe && this._hiebe.size) this._bewohnerHiebTakt(); // der Zweikampf der Wache mit dem Täter (rollen-des-tages)
        for (const S of alle.values()) if (S.schreck) this._bewohnerSchreckTakt(S, delta, stunde); // die Tat am Ort (kollektiv#2)
        for (const S of alle.values()) if (S.rechtTaten && S.rechtTaten.length) this._rechtAntwortTakt(S); // die Antwort der Wache
        const FG = AnazhRealm._furchtGesetz().F;
        const kDeckel =
            2 * AnazhRealm.PLAYER_WALL_RADIUS + 0.01 + BW.spielerRaumM * (1 + FG.deckel * FG.fluchtJeFurcht);
        for (const S of alle.values()) {
            if (S.gemeldet) continue; // ein gemeldeter Nachbar (`_bewohnerMelden`): Plan und Namen, seine Leute leben erst mit seinem Erlebnis
            const d2 = (S.ox - da.x) ** 2 + (S.oz - da.z) ** 2; // der Ring des Daseins misst am lebenden Auge (`_daseinAuge`)
            if (d2 > (A.nearM * BW.fernFaktor) ** 2) {
                // am gehaltenen Ort (`_stromHalt`, takt 14) bleibt die Liste GELADEN, nicht wach: sie rechnet nicht und geht nicht fort —
                // und weil sie die Zeit nicht ging, holt sie ihren Tag bei der Rückkehr nach wie nach einem Sprung der Uhr (`geruht`,
                // takt 15: 6.12. 21:07 nach der Schau Markt → Nami → Markt stand die Stichprobe am Markt 731 m neben ihrem Soll, die Leute
                // standen, wo die Reise sie verließ — die Schau dauerte unter `sprungH`, kein Sprung wurde erkannt)
                if ((S.liste || S.listeWerk) && !this._stromGehalten(S.ox, S.oz, A.nearM * BW.fernFaktor))
                    this._bewohnerFort(S);
                else if (S.liste) S.geruht = true;
                continue;
            }
            // DAS WERK DER LISTE (`listeWerk`): erst die Liste (`_bewohnerListe`), dann weicht jeder ihrer Stände der Welt — was
            // der Wald-Takt schon brachte, und die Spuren der Wagen (`_bewohnerStandPruefen`); erst danach lebt sie
            // (`lebt`: eine Liste, deren erstes Werk stand, lebt weiter, während ein Werk der Wache ihre Stände prüft)
            if (S.werkBruch) continue; // ihr Werk warf (`_bewohnerWerkBruch`): sie steht ohne Leute, laut, bis ihr Plan wechselt
            if (!S.liste || (S.listeWerk && !S.lebt)) {
                if (d2 > A.nearM * A.nearM) {
                    [S.huellenOffen, S.wartet] = [0, null]; // jenseits des Nah-Rings wartet keine Liste
                    continue;
                }
                // DIE LISTE WARTET (`S.wartet`, der Grund beim Namen): ihre Leute sind geschuldet — `_bewohnerBlickOffen` zählt sie offen,
                // die Zeile „Leute am Platz“ nennt den Grund (bis hier zählte eine Siedlung ohne Liste 0, und die Stufe leute der
                // Ankunft schloss bei 0 Bewohnern: Markt Daetert 7.12. nach der Schau, das Dorf hielt EIN Haus 270 s, kein Mensch)
                if (this._bewohnerHaeuserWachsen(S)) {
                    const q = this._autoSettlementQueue;
                    S.wartet = q && q.cellKey === S.key && q.plan ? `der Zug baut ${Math.max(0, q.plan.slots.length - q.idx)} Häuser` : "der Ort wächst"; // prettier-ignore
                    continue; // die Häuser wachsen noch
                }
                if (!S.listeWerk && !this._bewohnerHuellenDa(S)) {
                    S.wartet = `${S.huellenOffen} Hüllen offen`;
                    continue; // die Häuser stehen erst mit ihrer Hülle
                }
                S.wartet = null;
                // das Werk beginnt hier, es rechnet im Takt-Planer (`_bewohnerWerkTakt`); bis es steht, lebt die Siedlung nicht
                if (!S.listeWerk) ((S.listeWerk = this._gang("bewohnerListe " + S.key, () => this._bewohnerListeWerk(S))), (S.werkAb = this.state.weltTakt | 0), this._bewohnerZugWartet(S)); // prettier-ignore
                continue;
            }
            // der Zug, der am Spieler wartete, baute seine Lose (`_bewohnerZugWartet`): die Leute der neuen Häuser kommen als Folge
            if (S.zugWartet && !this._bewohnerZugWartend(S) && !this._bewohnerHaeuserWachsen(S))
                ((S.zugWartet = null), this._bewohnerUmzug(S));
            if (S.umzug && !S.folge) this._bewohnerFolgeBeginnt(S); // der Plan wuchs: die Liste des neuen rechnet neben der lebenden
            // DIE KÖPFE DES TAKTS (Gebot 7: die Kosten an Schirm und Änderung, nie an der Kopfzahl): der Takt geht über die
            // Wachen (`aktiv`) — wer geht, wer etwas vorhat, wer im Ring um den Spieler steht —, über jeden Ruhenden
            // (`_bewohnerRuhig`) gestaffelt je `fernS` Sekunden einmal, mit seiner Zeit seit seinem letzten Takt (`uhrAb`); was ihn
            // weckt (der Plan, der Platz, der Sprung der Uhr, die Wache), nimmt ihn in diesen Takt (`_bewohnerWecken`). Das Raster
            // hält seine Zelle (`_bewohnerRasterLage`). Bis bewohner-takt gingen drei Schleifen je Takt über jeden Kopf der
            // Siedlung: an stadt-voll 1 094, von denen um 7 Uhr 140 im Nah-Ring standen. DER SPRUNG DER UHR (mensch.K2: um sprungH
            // oder mehr, das Wort des Spielers) richtet den Takt der Köpfe neu ein wie eine neue Liste — wach, die Uhren auf 0, das
            // Raster in der Reihe der Liste, der Plan von vorn —, und unten beginnt jedem Kopf sein Gang neu: der Tag danach ist
            // f(Same, t). Bis heil-wackler trug der Sprung den Takt davor mit (die Uhren, die Staffel, die Reihe der Zellen, den
            // Gang), und der Tag danach hing an der Geschichte der Seite: #724672 steckte um 12,62 Uhr in einem von 8 Läufen.
            const dU = Math.abs(stunde - S.uhrStunde);
            S.uhrStunde = stunde;
            const wu = this._weltUhrSprung | 0; // der Sprung der Welt-Uhr (`_weltUhrNimm`) ist derselbe Sprung (w28-funktion-welt)
            const geruht = S.geruht === true; // die Liste ruhte gehalten (oben): ihr Tag danach ist f(Same, t), nie der Stand der Abreise
            S.geruht = false;
            const sprung =
                (S.weltUhrSprung ?? wu) !== (S.weltUhrSprung = wu) || Math.min(dU, 24 - dU) >= BW.sprungH || geruht;
            if (sprung || S.aktivListe !== S.liste) {
                [S.aktivListe, S.aktiv, S.ruhend, S.raster, S.taktUhr] = [S.liste, S.liste.slice(), [], new Map(), 0];
                [S.planI, S.ruhSoll, S.fern, S.fernSoll, S.ohneBlick, S.ohneBlickW] = [
                    0,
                    0,
                    new Set(),
                    0,
                    new Set(),
                    null,
                ];
                S.liste.forEach((b, i) => Object.assign(b, { nr: i, ruht: false, rk: undefined, uhr: 0, uhrAb: 0 }));
                for (const b of S.liste) this._bewohnerRasterLage(S, b);
            }
            S.sprungJetzt = sprung; // (im Takt des Sprungs stehen die Leiber noch, wo die Uhr sie verließ — die Stichprobe misst danach)
            lap("_tickBewohner");
            this._festTakt(S, stunde); // das Fest: das Spiel des Abends (das Programm des Tags) und der Zug der Stadt (`_zugTakt`)
            lap("_festTakt");
            const koepfe = (S.koepfe = this._bewohnerKoepfe || (this._bewohnerKoepfe = []));
            koepfe.length = 0;
            for (const b of S.aktiv) koepfe.push(b);
            S.ruhSoll = Math.min(S.ruhend.length, (S.ruhSoll || 0) + (S.ruhend.length * delta) / BW.fernS);
            // geweckt wird nur durch DEN Weckruf (`_bewohnerWecken`: die Uhr des Ruhenden zuerst) — bis heil-wackler weckte der
            // gestaffelte Takt ohne sie, und fiel eine Wende auf seinen Takt, rechnete `zielUhr` mit der Uhr seines letzten Takts
            for (const b of S.ruhend.splice(0, Math.floor(S.ruhSoll))) this._bewohnerWecken(S, b);
            S.ruhSoll -= Math.floor(S.ruhSoll);
            // DAS RADAR DER BLASE (`_bewohnerRuhig` „fern“; die Flugsicherung: das Ziel wird alle 4–12 s gefragt, dazwischen fliegt es
            // seinen Kurs): je Takt so viele Gehende jenseits der Blase, dass jeder je `blindS` einmal gefragt wird — die Ältesten
            // zuerst; dreht sich der Kegel (`_sichtStand().gen`), fragt er jeden, den sein Weg seither in ihn getragen haben kann
            if (S.fern.size) {
                S.fernSoll = Math.min(S.fern.size, S.fernSoll + (S.fern.size * delta) / AnazhRealm.BLASE.radarS);
                for (const b of S.fern) {
                    if (S.fernSoll < 1) break;
                    this._bewohnerWecken(S, b);
                    S.fernSoll--;
                }
                const K = this._sichtStand();
                if (K && S.fernGen !== K.gen) {
                    S.fernGen = K.gen;
                    const [fuss, kopf] = [AnazhRealm.PLAYER_FOOT_OFFSET, BW.kopfM];
                    for (const b of S.fern) {
                        const g = b.leib;
                        const s = g.scale.y || 1;
                        const weit = (b.tempoJetzt || b.tempo || 1.34) * (S.taktUhr - b.uhrAb + (b.gehDt || 0)); // (sein Weg seither)
                        const y = g.position.y - fuss * s;
                        if (this._sichtKegel(g.position.x, y - weit, g.position.z, kopf * s + 2 * weit, K)) this._bewohnerWecken(S, b); // prettier-ignore
                    }
                }
            }
            lap("_bewohnerWecken");
            this._bewohnerWacheTakt(S);
            lap("_bewohnerWacheTakt");
            let anders = false; // eine Wahl wechselt: der Satz neu (`_bewohnerSatzSchreiben`); sonst rücken die Bewegten
            if (this._bewohnerSichtTakt(S)) anders = true; // wen die Kamera sieht (`_sieht`): der Satz, die Nah-Wahl, der Kennwert
            lap("_bewohnerSichtTakt");
            const bewegt = this._bewohnerBewegt || (this._bewohnerBewegt = []);
            bewegt.length = 0;
            // DER SPRUNG DER UHR (oben eingerichtet): jeder Leib stellt sich dorthin, wo sein Tag ihn jetzt sieht
            // (`_bewohnerAnkunft`), ohne den Gang davor — Tempo, Lauf, Rückstand, Schritt, Phase, Nähe, Platz und Tür
            if (sprung) {
                if (S.verkehr) this._verkehrSprung(S); // auch der Wagen: f(Same, t) — sein Fahrer steigt aus, bevor er ankommt
                for (const b of S.liste) {
                    Object.assign(b, { gegangen: 0, gehE: undefined, tempoJetzt: 0, tempoTag: undefined, rueck: 0 });
                    Object.assign(b, { vx: 0, vz: 0, platz: false, hinaus: false, ankunft: !!b.leib, walkPhase: 0, _gaitW: 0, _gait: undefined, nah: false, begegnet: false }); // prettier-ignore
                    // WER NOCH ANKOMMT, HAT KEIN ZIEL, KEINEN WEG, KEINEN STAND (stunde-funktion; `_bewohnerAnkunft` setzt sie aus dem
                    // Soll): bis hier trug er sie von VOR dem Sprung durch die 170 Bilder der Ankunft, wer Platz machte, mied sie
                    // (`_bewohnerPlatz`; stadt-voll 10 Uhr, VK-V Bild 0 in 7 von 7 Läufen). Das Band: Bettner & Terrano 2001 (Age of
                    // Empires, Takt 200 ms) — derselbe Stand, derselbe Pfad des Codes, kein Bit Geschichte daneben
                    if (b.leib) Object.assign(b, { ziel: null, weg: null, wi: null, wegRest: 0, wegRestAb: null, stand: null, drehen: null, linie: null }); // prettier-ignore
                    this._bewohnerRasterLage(S, b);
                    // und ohne seinen letzten Tritt (`_tritt`): wer neu steht, ist nicht gegangen — bis fahrzeug-medium schrieb der
                    // erste Schritt nach dem Sprung einen Tritt, wo der Leib vor ihm stand (unter 1,5 m), und das Rad liest die Tritte
                    if (b.leib) this._trittMemo?.delete(b.leib);
                }
            }
            // DAS SOLL DER STUNDE (mensch.K2): je `planH` liest jeder seinen Plan einmal — gestaffelt, dt-gerecht: je Takt so viele
            // Köpfe der Reihe nach (`planI`), wie die Uhr dieses Takts von planH trägt; die erste Liste und ein Sprung um planH
            // lesen alle. Bis bewohner-takt las jeder Kopf im selben Takt: an stadt-voll (1 094 Köpfe) eine Spitze von 6,3 ms je
            // planH. UNTER DER EINEN FRIST (same.preis C2): was über ihr Ende fällt (die erste Liste, ein Sprung der Uhr: jeder Kopf),
            // liest im nächsten Takt weiter (`planSoll` trägt den Rest, `planI` die Stelle) — der Plan sagt die Stunde seiner Wende
            // selbst (`_bewohnerWende`), der Tag bleibt f(Same, t); je Takt liest mindestens EIN Kopf. Bis hier las ein Sprung jeden
            // Kopf im selben Takt: an der Metropole (1 350 Köpfe) die Wand je Kopf (`_bewohnerWand`) in einem Bild.
            const dS = S.planStunde == null ? 12 : Math.abs(stunde - S.planStunde);
            const N = S.liste.length;
            S.planSoll =
                Math.min(dS, 24 - dS) >= BW.planH ? N : (S.planSoll || 0) + (N * Math.min(dS, 24 - dS)) / BW.planH;
            S.planStunde = stunde;
            lap("_tickBewohner");
            const W = this._bewohnerWarte(S, stunde); // (wen der Blick nicht trägt: Plan, Geburt und Ankunft fragen ihn nicht)
            lap("_bewohnerWarte");
            // wer außerhalb der Blase auf den Blick wartet (`_bewohnerRuhig` „blick“), wird gefragt, wenn sein Stand neu rechnet
            if (W !== S.ohneBlickW) {
                S.ohneBlickW = W;
                for (const b of S.ohneBlick) if (!(W && W.nein.has(b))) this._bewohnerWecken(S, b);
            }
            // DIE WENDE WECKT DEN PLAN (bewohner26, mensch.menge.bevoelkerung#2; die Ereignis-Schlange der diskreten Simulation): wer
            // seinen Plan las, kennt die Stunde seiner nächsten Wende (`_bewohnerPlanWende`, die nächste Abfahrt seiner Kette `auf`) —
            // zu ihr liest er ihn wieder, VOR der Reihe und ohne auf sie zu warten, die Frühesten zuerst, je Takt wenigstens
            // `wendeJeTakt`, darüber bis zur Frist. Die Reihe (`planI`) bleibt der Rückhalt für alles, was keine Abfahrt der Kette ist
            // (das Fest, die Partie, der Regen, der Zug). Bis hier las nur die Reihe: an der Meister-Welt 7.12. unter der Frist
            // 1,7–2,7 Pläne je Takt statt ≈ 110 (der Rückstand fiel 4× in einer Sekunde), wer an seiner Wende stand, ging erst, wenn
            // die Reihe ihn erreichte — die Stichprobe fand ihn am alten Ziel („ziel arbeit ≠ 130 m“) oder hinter seiner Kette
            const t = this.state.spielZeit;
            const faellig = S.planFaellig || (S.planFaellig = []);
            faellig.length = 0;
            for (const b of S.liste) if (b.planT <= t) faellig.push(b);
            if (faellig.length > 1) faellig.sort((a, c) => a.planT - c.planT);
            for (let i = 0; i < faellig.length; i++) {
                if (i >= BW.wendeJeTakt && !fristFrei()) break;
                gelesen++;
                if (this._bewohnerPlanLesen(S, faellig[i], stunde, W)) anders = true;
            }
            S.planWenden = (S.planWenden || 0) * 0.95 + faellig.length * 0.05;
            for (let n = Math.min(N, Math.floor(S.planSoll)); n > 0; n--, S.planSoll--) {
                if (gelesen++ > 0 && !fristFrei()) break;
                S.planI = ((S.planI || 0) + 1) % N;
                if (this._bewohnerPlanLesen(S, S.liste[S.planI], stunde, W)) anders = true;
            }
            // (der Kennwert, `_leuteKennwert` platz: wie viele Pläne der Takt las und wie viele die Uhr verlangte, geglättet)
            S.planLese = (S.planLese || 0) * 0.95 + gelesen * 0.05;
            if (S.planSoll >= N) ((S.planVerworfen = (S.planVerworfen | 0) + 1), (S.planSoll = 0));
            lap("_bewohnerZiel");
            // DIE FRONT DES BRANDS (`_bewohnerBrandSchau`): je Stand des Brand-Felds flieht, wer in der Gefahr steht oder hingeht
            if (this._bewohnerBrandSchau(S, stunde)) anders = true;
            this._bewohnerVorlagen(S, da);
            lap("_bewohnerVorlagen");
            if (S.koerperNeu && this._bewohnerKoerperNeu(S, memo)) anders = true; // der heiße Tausch des Körper-Buchs, sobald seine Vorlagen da sind
            if (this._bewohnerAbleitTakt(S)) anders = true; // die Zahlen des Buchs am Ort, eine Scheibe je Bild (`_bewohnerKoerperAlle`): der Satz neu
            if (this._bewohnerGangBacken(S, BW.gangJeTakt)) anders = true;
            lap("_bewohnerGangBacken");
            // in der Reihe der Liste (wer geweckt oder besucht wurde, kam hinten dazu)
            koepfe.sort((a, c) => a.nr - c.nr);
            if (S.verkehr) this._verkehrImRaster(S); // der fahrende Wagen ist ein Leib mit Vorrang im Gedränge
            lap("_verkehrImRaster");
            const nah = this._bewohnerNah || (this._bewohnerNah = []);
            nah.length = 0;
            for (const b of koepfe) {
                try {
                    if (!b.leib) {
                        if (b.leib === false || (W && W.nein.has(b)) || !geburtFrei()) continue;
                        // (geboren wird nur, wen der Blick trägt — `_bewohnerBraucht`; sein Ziel liest er dann, falls der Plan ihn übersprang)
                        if (this._bewohnerBraucht(b, stunde) !== true) continue;
                        if (!b.ziel) this._bewohnerZiel(b, stunde, true);
                        if (!b.ziel) continue;
                        const G = S.gestalten[b.gestalt];
                        if (!memo || G.keys.some((k) => !memo.has(k)) || S.raeume.some((R) => R.keys.some((k) => !memo.has(k)))) continue; // prettier-ignore
                        // geboren wird am Ort seines Plans (drinnen an seiner Tür, ungezeichnet) — und dort steht er, wo die Uhr
                        // ihn sieht: die Ankunft geht den Tag nach, den keiner sah
                        b.x = b.ziel.x;
                        b.z = b.ziel.z;
                        b.blick = Number.isFinite(b.ziel.blick) ? b.ziel.blick : 0;
                        this._bewohnerGeburt(S, b);
                        geburten++;
                        if (!b.leib) continue;
                        b.da = true;
                        b.drinnen = b.drinnenSoll;
                        b.leib.userData._drinnen = b.drinnen;
                        b.wegRest = 0;
                        b.ankunft = true;
                    }
                    const g = b.leib;
                    const u = g.userData;
                    // WER NOCH ANKOMMT (der Sprung der Uhr, die Geburt), handelt nicht vor seiner Ankunft —
                    // bis heil-wackler suchten die Wartenden Wege, traten aus Türen und zählten ihren Schritt-Takt aus der Lage vor ihr
                    // (EINE Frage an die Frist je Kopf: zwischen zwei Fragen konnte sie reißen — dann ging der Ankommende ohne
                    // Ankunft in den Gang und fragte einen Weg ohne Ziel, Probe 4496 7.12.: patrizierhaus #586460)
                    // DIE ANKUNFT HAT KEINE FRIST MEHR (bewohner31): sie ist EINE Funktion der Kette (`_bewohnerAnkunft` → koerper
                    // `leibLage`), kein Nachspiel des Tags — wer der Blick trägt, steht im ersten Bild nach dem Sprung, wo er kalt
                    // stünde. Bis hier wartete er auf die Frist (4496 7.12. `schirm --uhr 18`: Leute 5 im ersten Bild → 23 dreißig später)
                    const kommt = !!b.ankunft;
                    // (die Ankunft nach dem Sprung der Uhr: nur, wen der Blick trägt — jeder andere kommt an, wenn der Blick ihn trifft)
                    if (b.ankunft && ((W && W.nein.has(b)) || this._bewohnerBraucht(b, stunde) !== true)) continue;
                    // AM STEUER gehört sein Leib dem Wagen (`_tickVerkehr`) — springt die Uhr, steigt er aus, und seine Ankunft gilt
                    if (b.amSteuer && !kommt) continue;
                    if (kommt) {
                        // DIE ANKUNFT GILT ERST, WENN SIE GANZ STEHT (das Stellwerk: eine Fahrstraße wird erst gemeldet, wenn jedes
                        // ihrer Glieder verschlossen ist — sonst bleibt das Signal auf Halt): wer ankommt, verlässt den Stand
                        // „ankunft“ erst, wenn Ziel, Stand und Weg seines Tags gesetzt sind. Bis hier fiel die Marke VOR der
                        // Ankunft: warf das Aussteigen oder die Ankunft, ging er im nächsten Takt mit dem null-Ziel des Sprungs
                        // (`_bewohnerWeg` → `_bewohnerStrecke`, Wurf in jedem Takt, der Rest des Takts fiel mit)
                        lap("_bewohnerSpielerAbstand");
                        if (b.amSteuer) this._verkehrAussteigen(S, b, true);
                        this._bewohnerAnkunft(S, b, stunde);
                        b.bildWie = null; // (leib1: die Ankunft ist Geschichte — nach dem Sprung der Uhr steht er, wo er kalt stünde; der Nerv vergisst die Lage davor)
                        lap("_bewohnerAnkunft");
                        b.ankunft = false;
                        b.lageNeu = true;
                        anders = true;
                        this._bewohnerRasterLage(S, b); // die nächste Ankunft sieht ihn, wo er ankam
                    }
                    const bd2 = (b.d2 = (g.position.x - p.x) ** 2 + (g.position.z - p.z) ** 2);
                    const ad2 = (b.dA2 = (g.position.x - auge.x) ** 2 + (g.position.z - auge.z) ** 2);
                    // die Lage, an der dieser Takt die Stufen des Leibs misst (vor seinem Schritt — `dA2`, `_gelenkStufe`)
                    const LA = b.lageAuge || (b.lageAuge = { x: 0, z: 0 });
                    LA.x = g.position.x;
                    LA.z = g.position.z;
                    // DIE TÜR (mensch.K3 Staffel 2): wer hinaus soll (`_bewohnerZiel`), tritt aus ihr, wenn keiner in ihr und vor
                    // ihr steht — bis dahin wartet er drinnen
                    if (
                        b.hinaus &&
                        this._bewohnerNaechster(S, b, b.orte.tuer.x, b.orte.tuer.z) >= BW.tuerFreiM &&
                        this._bewohnerNaechster(S, b, b.orte.vor.x, b.orte.vor.z) >= BW.tuerFreiM &&
                        !this._bewohnerImHof(S, b, false) // der Hof-Gang trägt eine Richtung zur Zeit
                    ) {
                        b.hinaus = false;
                        b.drinnen = false;
                        u._drinnen = false;
                        anders = true;
                        b.vx = b.vz = 0;
                        this._bewohnerStellen(b, g, b.orte.tuer.x, b.orte.tuer.z); // er tritt aus der Tür, wo er auch hineinging
                        this._bewohnerRasterLage(S, b); // die anderen sehen ihn ab diesem Takt
                    }
                    // wer Platz machte, geht zurück, wenn sein Stand frei ist und der, dem er ihn machte (`platz`,
                    // `_bewohnerPlatz`; ein Wagen trägt die Breite seiner Bahn, `kF`), nicht mehr auf ihn zugeht — bis hier ging er, sobald sein Stand frei war: wer auf ihn
                    // wartete (`_bewohnerAusweichen`), fand ihn um 21,71 Uhr Takt für Takt wieder dort (wohnhaus #809070, 10
                    // Spielminuten 0 m)
                    const w = b.platz;
                    // der Abstand zum Spieler nur, wo er zählen kann (der Deckel des Furcht-Gesetzes: der weiteste Raum)
                    const nahS = !b.drinnen && (bd2 < (kDeckel + spV * BW.ausweichS) ** 2 || (w && w.spieler));
                    const kS = nahS ? this._bewohnerSpielerAbstand(b) : kDeckel;
                    // SEIN STAND IST FREI, wenn keiner näher als `tuerFreiM` an ihm steht — außer wer dort auf SEINEM Stand ruht (kein
                    // Weg, kein Tempo, sein Ziel binnen `tuerFreiM` am selben Punkt): der hält den Punkt seine Zeit lang (die Front der
                    // Buden ist der Raum, den die Gäste teilen, `marktStand` mit `gang`), und der Weg zurück endet neben ihm wie jede
                    // Ankunft an einem besetzten Ende (`_bewohnerAusweichen` „DAS BESETZTE ENDE“). Bis hier wartete er, bis der Punkt
                    // leer war: wohnhaus #91693 trat am zweiten Punkt seiner Runde Platz, wohnhaus #666903 ruhte 0,22 m daneben auf
                    // seinem eigenen — 1 Steckenbleiber 2,1 m vor seinem Punkt (Kreatur-Linse bewohner, Stadt 7,68 Uhr, buendel-mittag 7
                    // a9806b59 mit werk-am-ort 2). Ein Punkt ohne eigenen Raum ist kein Ausweg: die Front trägt ihn nicht (`rundeKurz`
                    // 0 → 439 Kauf-Buden, im Bild gehend 87 → 29 mit `tuerFreiM` je Punkt)
                    const haelt = (o) =>
                        o.da && !o.weg && !(o.vx || o.vz) && o.ziel && Math.hypot(o.ziel.x - b.ziel.x, o.ziel.z - b.ziel.z) < BW.tuerFreiM; // prettier-ignore
                    // wohin der geht, dem er Platz machte: der Spieler `ausweichS` voraus, der Bewohner zum nächsten Punkt
                    const wv =
                        w && (w.spieler ? SP.voraus : w.weg && !w.drinnen && w.wi < w.weg.length ? w.weg[w.wi] : null);
                    // (dem Wagen, `kF`: wer auf dem Weg beiseite trat, bleibt, bis die Bahn an seinem Ort frei ist — sein Ziel liegt fern)
                    const zo = w && w.kF ? g.position : b.ziel;
                    if (
                        w &&
                        b.da &&
                        !b.weg &&
                        this._bewohnerNaechster(S, b, b.ziel.x, b.ziel.z, haelt) >= BW.tuerFreiM &&
                        !(
                            wv &&
                            w.leib &&
                            this._streckeBoxAbstand2(
                                { minX: zo.x, maxX: zo.x, minZ: zo.z, maxZ: zo.z },
                                w.leib.position.x,
                                w.leib.position.z,
                                wv.x,
                                wv.z
                            ) <
                                ((w.spieler ? kS : w.kF || 2 * AnazhRealm.PLAYER_WALL_RADIUS + 0.01) + 0.1) ** 2
                        )
                    )
                        [b.platz, b.da] = [false, false];
                    // PLATZ FÜR DEN SPIELER (mensch.K5): wer steht und in dessen Abstand der Weg des Spielers führt (`ausweichS`
                    // voraus), tritt beiseite — der billige Filter zuerst (Lehre 25)
                    const gp = g.position;
                    if (
                        nahS &&
                        !b.weg &&
                        bd2 < (kS + spV * BW.ausweichS) ** 2 &&
                        this._streckeBoxAbstand2({ minX: gp.x, maxX: gp.x, minZ: gp.z, maxZ: gp.z }, p.x, p.z, SP.voraus.x, SP.voraus.z) < kS * kS // prettier-ignore
                    )
                        this._bewohnerPlatz(S, b, p, SP.voraus, SP, kS);
                    // DER GANG: ein neues Ziel sucht seinen Weg (gedeckelt je Takt), der Weg trägt den Leib im Tempo des Gesetzes. Der
                    // Erschrockene mit freiem Fortlauf (`erschrak.fort`, kollektiv#2) wartet nicht hinter dem Deckel: sein Lauf beginnt
                    // nach der Reaktionszeit, nicht nach der Schlange — bis werk-am-ort-2 standen die inneren Zeugen 1,7–1,9 s nach dem
                    // Schreck, bis sie 0,5 m fort waren (Front 12,23 m/s statt des Bands 3–8)
                    const flieht = !!S.schreck?.erschrak.get(b)?.fort;
                    if (!b.da && !b.weg && !b.hinaus && (wege < BW.wegeJeTakt || flieht)) {
                        this._bewohnerWeg(S, b);
                        wege++;
                    }
                    // DER HOF-GANG TRÄGT EINEN ZUR ZEIT (`_bewohnerImHof`): wer vor dem Tor seines Hofs hinein will (sein nächster Punkt ist
                    // das Tor, danach der Punkt vor der Tür, er ist näher als 3 m), wartet, solange einer auf der Achse hinausgeht
                    const ein = b.orte.ein;
                    const vorTor =
                        !!b.weg && !!ein && b.wi + 1 < b.weg.length &&
                        Math.hypot(b.weg[b.wi].x - ein.x, b.weg[b.wi].z - ein.z) < 0.01 &&
                        b.weg[b.wi + 1] === b.orte.vor &&
                        Math.hypot(g.position.x - ein.x, g.position.z - ein.z) < 3 &&
                        !!this._bewohnerImHof(S, b, true); // prettier-ignore
                    // DER WEG ALS ZEILE (`_bewohnerWegAn`): wer unbeeinflusst ein gerades Stück geht, steht, wo die Uhr ihn hinstellt
                    // (`_bewohnerWegOrt`, dieselbe Funktion wie im Stoff) — kein Schritt, keine Zeile, bis das Stück endet oder ihn
                    // etwas berührt (`_bewohnerWegHaelt`); dann geht er im selben Takt den Schritt der CPU
                    if (b.fp) {
                        const F = b.fp;
                        if (!this._bewohnerWegHaelt(S, b, spV) || this._bewohnerWegOrt(b, jetzt) >= F.L) {
                            // (die Zeit jenseits seines Endes gehört dem Schritt der CPU, der im selben Takt geht — GENAU sie: der
                            // Takt legt `delta` hinzu, also steht hier ihr Rest ohne `delta`, auch unter null. Bis hier deckelte
                            // `max(0, …)`: endete das Stück binnen des Takts oder brach es ab, ging der Leib die Gerade bis jetzt UND
                            // den ganzen Takt als Schritt — zweimal derselbe Weg in einem Bild, Daetwert :4851 „nah gang“ 0,33 m in
                            // 0,105 s, koerper leibStetig erlaubt 0,32)
                            b.gehDt = this._bewohnerWegAb(b, jetzt) - (b.weg && !vorTor ? delta : 0);
                            bewegt.push(b);
                            if (b.gehE) b.gehE.warte = Infinity;
                        } else b.gehDt = 0;
                    }
                    if (b.weg && !vorTor && !b.fp) {
                        b.gehDt = (b.gehDt || 0) + delta;
                        // DER GANG IM BUDGET DER LEUTE (bewohner18, `LEUTE_BUDGET`): sein Schritt geht mit der ganzen Zeit seither
                        // (`gehDt`: derselbe Weg, dieselbe Uhr, nur seltener gefragt) je `rate` Takte — die Scheibe des Buchs verteilt
                        // sie nach seiner Größe im Bild (`_leuteBudgetEnde`). Wen die Kamera sieht, der geht mindestens so oft, wie
                        // sein Fehler am Schirm `LOD_SCHIRM.px` verlangt, und höchstens so selten, wie sein Sprung `pxFehler` trägt
                        // (dieselbe Leiter `_creatureAnimDiv`, der Abstand um pxFehler/px gedehnt); wen sie nicht sieht (`b.gesehen
                        // === false`, im Rücken, hinter der Wand — `_bewohnerSichtTakt` urteilte in diesem Takt), der hat Bedeutung 0:
                        // je `fernS` bis `blindS`, und trifft ihn der Blick, geht er im selben Takt die offene Zeit. Bis hier ging der
                        // Gesehene jeden Takt, den sein Pixel-Fehler verlangte, und der Ungesehene fest je `fernS` (takt 17) — ohne
                        // Scheibe: am Markt Daetert 4496 7.12. 31 Gänge je Takt (18 ungesehen), 2,1 ms.
                        const blind = b.gesehen === false && !b.nah;
                        const e = b.gehE || (b.gehE = { rate: 0, warte: null });
                        let [min, max, sig] = [1, 1, 0];
                        // DER NAHE GEHT JEDEN TAKT (bewohner29, koerper LEIB_STETIG): sein Gelenk-Leib zeigt den Ort des Schritts
                        // selbst (kein Zug des Satzes trägt ihn) — die Scheibe des Budgets setzte ihn auf Zweien und Dreien, und der
                        // Leib sprang im Blick um den Weg dieser Takte (Markt Daetert 4496 7.12. 7 Uhr: 1,06 m in 2 m)
                        if (b.nah) [min, max] = [1, 1];
                        else if (blind) {
                            const t = Math.max(delta, 1e-3);
                            [min, max] = [Math.ceil(BW.fernS / t), Math.ceil(AnazhRealm.LEUTE_BUDGET.blindS / t)];
                        } else {
                            const a = Math.sqrt(ad2);
                            const lauf = [
                                this._bewohnerGelenkAb(S, b),
                                0,
                                delta,
                                true,
                                0,
                                b.tempoJetzt ?? b.tempo,
                                b.beinL,
                            ];
                            min = this._creatureAnimDiv(a, ...lauf);
                            max = this._creatureAnimDiv((a * AnazhRealm.LEUTE_BUDGET.pxFehler) / AnazhRealm.LOD_SCHIRM.px, ...lauf); // prettier-ignore
                            sig = (g.scale.y || 1) / Math.max(a, 0.1);
                        }
                        if (b.gehBlind && !blind) e.warte = Infinity; // der Blick trifft ihn: er geht jetzt
                        b.gehBlind = blind;
                        if (this._leuteFaellig(LB, e, b.nr, min, max, sig)) {
                            const t0 = lap("_bewohnerSpielerAbstand");
                            const dt = b.gehDt;
                            b.gehDt = 0;
                            if (this._bewohnerGehen(S, b, dt)) {
                                bewegt.push(b);
                                b.lageNeu = true;
                            }
                            if (b.drinnen) anders = true;
                            // jenseits der Nah-Wahl geht der Leib dasselbe Gang-Gesetz (Phase und Gewicht — der Satz liest sie,
                            // `_bewohnerSatzSchreiben`)
                            if (!b.nah) this._bewohnerGangSchritt(b, b.weg ? b.tempoJetzt : 0, dt);
                            lap("_bewohnerGehen");
                            // (nach dem Schritt: gibt die Freigabe das nächste Stück, geht er es als Funktion — seine Zeile neu)
                            if (this._bewohnerWegAn(S, b, jetzt, spV)) bewegt.push(b);
                            [LB.ms, LB.n] = [LB.ms + lap("_bewohnerWegAn") - t0, LB.n + 1];
                        }
                    }
                    // DER NAH-KREIS: wer draußen ist, steht darin — der Satz, die Nächsten leben (`nahM` vom Auge); wer drinnen ist, steht
                    // in keinem Kreis
                    const kreis = !b.drinnen;
                    if (kreis !== b.kreis) anders = true;
                    b.kreis = kreis;
                    const rN = this._randSchirm("leib") * (b.nah ? 1 + BW.nahHyst : 1);
                    // (nur, wen die Kamera sieht, `b.gesehen` — `_bewohnerSichtTakt`: der Leib im Rücken oder hinter der Wand trug bis hier
                    // Haut, Knochen und je Teil einen Aufruf)
                    if (kreis && b.gesehen !== false && ad2 < rN * rN) {
                        // DIE BEDEUTUNG DES MENSCHEN IST SEINE GRÖSSE AM SCHIRM (`_bedeutung` ohne Gang; stand-lebt — der Schöpfer am Dorfplatz:
                        // „die Personen stehen wie Puppen“): im Satz geht der Gang mit (`_bewohnerGangSchritt`: Phase und Gewicht), der Stand
                        // erstarrt — ihm fehlen Atem, Haltung und Blick, und Stehen ist die häufigste Lage am Platz. Bis hier wog der Gang doppelt
                        // (1 + Tempo / bewegungMS): der Stehende verlor gegen jeden Gehenden bis zum doppelten Abstand (Teil 1/3 an 40c7113c:
                        // das häusliche Kind #16036 in 5,60 m ohne Leib, fünf Täter blind).
                        const bd = (b.bedeutung = this._bedeutung(g.scale.y || 1, Math.sqrt(ad2), 0, g.position));
                        // DIE SCHWELLE AM SCHIRM (Koordinator 26.11.: wer am Schirm groß genug ist, trägt den Leib): seine kleinste Regung im
                        // Stand (`leibRegungM`) trägt einen Bildpunkt (LOD_SCHIRM.px) — die Hysterese in Bildpunkten (LOD_SCHIRM.hyst), nie im
                        // Rang. Bis hier lebten die vier Bedeutendsten (`nahLeiber` 4): am Brunnen nächst dem Platz von stadt-voll um 13 Uhr
                        // stand wohnhaus #742379 in 7,54 m im Bild (98 px Bedeutung) ohne Leib, der Fünfte hinter vier anderen, alle stehend.
                        const L = AnazhRealm.LOD_SCHIRM;
                        // (und nur, wen etwas außer seiner Uhr bewegt — `_bewohnerBeeinflusst` — oder wessen Fuß der Satz sichtbar
                        // neben den Grund setzt — `_bewohnerFussSichtbar`, B3d; jeder andere geht im Satz)
                        if (
                            bd * BW.leibRegungM >= L.px * (b.nah ? 1 - L.hyst : 1) &&
                            (this._bewohnerBeeinflusst(S, b, spV) || this._bewohnerFussSichtbar(b))
                        )
                            nah.push(b);
                    }
                } catch (f) {
                    // DER ORT FÄLLT NIE AN EINEM BEWOHNER (Armstrong 2003, „Making reliable distributed systems“, Kap. 4: der
                    // Supervisor one_for_one startet nur das Kind, das fiel — seine Geschwister laufen weiter): wirft der Takt eines
                    // Kopfs, steht ER (kein Weg, kein Tempo) und der Wurf steht laut im Bruch-Buch mit seinem Code (`_bruchWo`) und dem
                    // Ersten beim Namen — jeder andere Kopf dieses Orts und jeder andere Ort geht weiter. Bis hier fiel mit dem Wurf
                    // eines Kopfs der Rest des Bewohner-Takts aller Orte an der Fehler-Grenze des Loops (OMEN 4851, 6.12.: die Orte
                    // mit Leuten 14 → 12 → 8 → 3 → 7 → 12 → 8 → 1 ohne Neuladung)
                    Object.assign(b, {
                        weg: null,
                        wi: null,
                        wegRest: 0,
                        wegRestAb: null,
                        da: true,
                        vx: 0,
                        vz: 0,
                        platz: false,
                    });
                    const L = S.taktWurf || (S.taktWurf = { wer: `${b.rolle} #${b.heim}`, n: 0 });
                    L.n++;
                    this._bruchMelden(`BEWOHNER: am Ort „${S.plan.name || "?"}" warf der Takt eines Bewohners (zuerst ${L.wer}): ${(f && f.message) || f} — er steht, der Ort geht weiter`, f); // prettier-ignore
                }
            }
            lap("_bewohnerSpielerAbstand");
            // DIE NAH-WAHL: jeder über der Schwelle lebt (Gang, Atem, Stufen, Blick des Leibs), bis der PREIS voll ist (`nahLeiber`
            // aus dem Band p95 am Messort, `BEWOHNER.preis`) — dann die Größten am Schirm, wer lebt, mit der Hysterese seiner Gestalt
            // vorn (gleich Große tauschen nicht je Takt); jeder andere im Nah-Kreis steht im Satz seiner Gestalt; der Wechsel schaltet
            // nur `visible` und schreibt die Sätze neu
            const vorn = (o) => o.bedeutung / (o.nah ? (1 - o.leib.userData._gelenk.hyst) ** 2 : 1);
            nah.sort((a, c) => vorn(c) - vorn(a));
            if (nah.length > BW.nahLeiber) nah.length = BW.nahLeiber;
            // DER PREIS AM SCHIRM (bewohner4, Gebot 7): ein Leib trägt seine Dreiecke — die Wahl hält, sobald ihre Summe den Haushalt
            // der Menge `preis.dreiecke` füllt, der Größte am Schirm zuerst. Bis hier zahlte nur die CPU (`nahLeiber` 20): am Markt
            // Daetert trugen 11 Leiber im Nah-Kreis ≈ 500 000 Dreiecke über dem leeren Markt.
            // WAS DAS BILD TRÄGT (bewohner6): der Haushalt beginnt mit dem, was schon gezeichnet wird — dem Satz im Auge
            // (`_satzPreis`) und den Fahrern, deren Leib der Verkehr zeigt (`_verkehrSitz`) —, und jeder Leib zahlt Dreiecke UND
            // Aufrufe der Stufe, die er zeigt (`_leibPreis`), gegen `preis.dreiecke` und `preis.aufrufe`. Bis hier zahlte er alle Hüllen
            // beider Stufen (54 000 statt ≈ 40 000), der Satz und die Fahrer standen außerhalb des Haushalts.
            const P0 = this._bewohnerMengePreis(S, true);
            for (let i = 0, [d, a] = [P0.dreiecke, P0.aufrufe]; i < nah.length; i++) {
                const p = this._leibPreis(S, nah[i].leib);
                [d, a] = [d + p.dreiecke, a + p.aufrufe];
                if (i > 0 && (d > BW.preis.dreiecke || a > BW.preis.aufrufe)) {
                    nah.length = i;
                    break;
                }
            }
            // DER LEIB IM RING (w28-leib-im-ring): wen die Wahl trifft, dem zieht sein Leib in die Hülle (`_bewohnerLeibAn`,
            // unter dem Deckel der Geburten) — bis dahin trägt ihn der Satz, wie jeden anderen im Nah-Kreis. Wen die Wahl trifft
            // und der Deckel warten lässt, dessen Leib verlangt das Gesetz JETZT: die Welt steht nicht ohne ihn (`leibOffen`, der
            // Leser `_weltOffen().leute`); wem der Bau keinen Leib gibt, der ist laut gebrochen (`_bruchMelden`), nie offen.
            lap("_bewohnerMengePreis");
            S.leibOffen = 0;
            for (let i = nah.length - 1; i >= 0; i--) {
                if (nah[i].leib.userData.rig) continue;
                if (leiber >= 1 && !fristFrei()) S.leibOffen++;
                else if (this._bewohnerLeibAn(S, nah[i])) {
                    leiber++;
                    continue;
                }
                nah.splice(i, 1);
            }
            lap("_bewohnerLeibAn");
            const halter = this._bewohnerHalter || (this._bewohnerHalter = []);
            halter.length = 0;
            let armeFrei = true; // (die Ruhe der Arme seines Baus: EIN Leib je Takt, unten)
            const bildTeil = Math.max(1, Math.ceil(koepfe.length / BW.bildJeTakt));
            const bildRunde = (S.bildRunde = ((S.bildRunde | 0) + 1) % bildTeil);
            let vDraussen = 0; // (das schnellste Tempo draußen in diesem Takt: die Reichweite der Freigabe, `_bewohnerWegFrei`)
            for (const b of koepfe) {
                const g = b.leib;
                if (!g) continue;
                // DAS RASTER DER LEIBER (mensch.K3, `_bewohnerAusweichen`): wer draußen steht oder geht, in der Zelle seiner Lage
                // nach dem Schritt (bis zum nächsten Takt bewegt keiner einen Leib); wer steht, steht still (sein Tempo 0)
                if (!b.weg) b.vx = b.vz = 0;
                this._bewohnerRasterLage(S, b);
                if (b.rk != null) vDraussen = Math.max(vDraussen, b.fp ? b.fp.v : Math.hypot(b.vx || 0, b.vz || 0));
                if (b.amSteuer) continue; // sein Leib gehört dem Wagen (`_tickVerkehr`)
                const istNah = nah.indexOf(b) >= 0;
                // DER UNGESEHENE STEHT IM SATZ NICHT (takt 17): wen die Kamera nicht sieht, den zeichnet der Satz nicht
                // (`_bewohnerSatzSchreiben`: im Auge nur, wer gesehen wird) — sein Stand und dessen Zeilen sind f(Akt, Uhr) und
                // stellen sich im Takt, in dem der Blick ihn trifft (`_bewohnerSichtTakt` schreibt dann den Satz neu)
                const blind = b.gesehen === false && !istNah;
                lap("_bewohnerRasterLage");
                if (!blind && this._bewohnerStandNeu(b)) bewegt.push(b); // die Furcht kommt und geht: sein Stand im Satz
                lap("_bewohnerStandNeu");
                // DIE ARME IN DER RUHE SEINES BAUS (w28-leib-genom, koerper `leibBauArme`): wer nah gezeigt wird, hängt seine Arme an
                // SEINEM Rumpf — der Löser am Baum des Gesetzes, einmal je Leib und höchstens EIN Leib je Takt (Lehre 25: die
                // Geburt zahlt ihn nicht; fern trägt ihn der Satz, sein Punkt im Leib-Raum). Die Ruhe der Gelenk-Gestalt merkt sie.
                if (istNah && b.armeOffen && armeFrei) {
                    const G = S.gestalten[b.gestalt];
                    this._leibBauArmeAn(g, G.bauRuhe || (G.bauRuhe = window.__koerperCore.leibBauRuhe(G.dK)), b.bauZu);
                    [b.armeOffen, armeFrei] = [false, false];
                }
                // DER NAHE BEGINNT, WO DAS BILD IHN ZEIGTE (bewohner29, koerper LEIB_STETIG): der Gehende, den der Satz als Zug
                // trug (`_bewohnerGezeigt`, die Lage der Matrix), tritt als Gelenk-Leib an diesen Ort, nie an den seines letzten
                // Schritts der CPU — seine Uhr holt den Rest auf (`_bewohnerGehen`). Bis hier sprang er beim Eintritt in die Nah-Wahl
                // um den Rest des Zugs (Markt Daetert 4496 17,9 Uhr: fahrer #602 0,93 m in 4 m, die letzten 2 Sprünge im Blick)
                const so = b.satzOrt;
                // (der Ort, den der Satz in diesem Bild zeigte — der Nerv liest ihn gegen den Ort des Nah-Leibs, `_leibStetigNerv`)
                const zeigte = istNah && !b.nah && b.bildWie === "satz" ? { ...this._bewohnerGezeigt(b, jetzt) } : null;
                // (leib1: auch wer eben ankam und dessen Zug im Bild noch läuft, `b.bildZug` — bis hier trat nur der Gehende am
                // gezeigten Ort an, der eben Stehende sprang um den Rest seines Zugs an den Ort der CPU)
                if (istNah && !b.nah && (b.weg || b.bildZug) && !b.drinnen && so && (so[1] >= 0 || so[2] >= 0)) {
                    if (b.fp) this._bewohnerWegAb(b, jetzt);
                    const D = this._bewohnerGezeigt(b, jetzt);
                    const LS = window.__koerperCore.LEIB_STETIG;
                    const d = D ? Math.hypot(D.x - g.position.x, D.z - g.position.z) : 0;
                    if (d >= LS.epsM && d <= LS.vMaxMS * LS.zugMaxS) this._bewohnerStellen(b, g, D.x, D.z);
                }
                if (istNah !== !!b.nah || g.visible !== istNah) {
                    b.nah = istNah; // der Leib zeigt, was die Wahl sagt — auch wer nach dem Sprung der Uhr (nah: false) noch sichtbar stand
                    g.visible = istNah;
                    if (!istNah) b.begegnet = false; // (die Begegnung lebt am Leib, `_bewohnerKopf`: wer in den Satz geht, ist keinem begegnet)
                    anders = true;
                }
                const dK = b.uhrAb === S.taktUhr ? delta : S.taktUhr + delta - b.uhrAb; // seine Zeit seit seinem letzten Takt
                [b.uhr, b.animDt, b.uhrAb] = [b.uhr + dK, (b.animDt || 0) + dK, S.taktUhr + delta];
                // DER ZUSCHAUER FERN WENDET DEN LEIB (koerper `spielGeschehen`, `_spielTag`): wem das Auge keinen Kopf zeigt (jenseits
                // der Nah-Wahl), der wendet sich mit dem Leib dem Geschehen zu, sobald es mehr als `fernBlickRad` neben seinem Blick
                // liegt — nah trägt es der Kopf (`_bewohnerKopf`)
                if (
                    !istNah &&
                    b.drehen == null &&
                    b.da &&
                    !b.weg &&
                    !b.drinnen &&
                    b.akt === "zuschauen" &&
                    S.spielJetzt
                ) {
                    const a = Math.atan2(S.spielJetzt.x - g.position.x, S.spielJetzt.z - g.position.z);
                    const dw = a - g.rotation.y - Math.PI * 2 * Math.round((a - g.rotation.y) / (Math.PI * 2));
                    if (Math.abs(dw) > BW.fernBlickRad) b.drehen = a;
                }
                // DER BLICK AM ZIEL: wer steht, wendet sich seinem Ziel zu (`_bewohnerDrehen`)
                if (b.drehen != null && this._bewohnerDrehen(b, delta)) {
                    bewegt.push(b);
                    b.lageNeu = true;
                }
                // DER STAND AUF DER KARTE DES BILDS (`_bewohnerBildNeu`): je Takt der Teil `bildJeTakt` der Köpfe — die Kosten
                // folgen dem Deckel, nie der Menge; der Wechsel der Karte kostet den Feld-Scan nur den, unter dem sie wechselte
                lap("_bewohnerDrehen");
                if ((b.nr + bildRunde) % bildTeil === 0 && this._bewohnerBildNeu(b)) {
                    b.lageNeu = true;
                    this._bewohnerStandNeu(b); // (die Bank trägt ihn eben: der Satz zeigt ihn im selben Takt sitzend)
                    if (b.satzOrt) bewegt.push(b);
                }
                lap("_bewohnerBildNeu");
                // jenseits der Nah-Wahl klingt der Gang im Stand aus (das Gewicht des EINEN Gang-Tick)
                if (!istNah && !b.weg && b._gaitW > 0) {
                    this._bewohnerGangSchritt(b, 0, delta);
                    bewegt.push(b);
                }
                // DER STAND LEBT (stand-lebt, koerper STAND): wer jenseits der Nah-Wahl steht, geht die Zeilen seines Stands zu seiner
                // Uhr — im Satz rückt seine Instanz (`bewegt`); eine Zeile je Leib und Takt des Stands
                else if (!istNah && !blind && !b.weg && !b.drinnen && b.satzOrt && this._bewohnerStandTakt(S, b, delta))
                    bewegt.push(b);
                if (!istNah) {
                    if (g.userData.rig && !b.backt) halter.push(b); // er trägt einen Leib, den das Auge nicht sieht
                    lap("_bewohnerStandTakt");
                    continue;
                }
                // der Leib zieht seine Matrizen selbst nach (K59 `_ruhendeWurzel`): nach jeder Pose und jedem Schritt
                lap("_bewohnerStandTakt");
                let neu = b.lageNeu === true;
                let gepost = false;
                b.lageNeu = false;
                if (!this._gelenkStufe(g, auge, b.lageAuge)) {
                    const geht = !!b.weg;
                    const om = b._gait ? b._gait.omega : 0;
                    const div = this._creatureAnimDiv(
                        Math.sqrt(b.dA2),
                        this._gelenkAb(g),
                        om,
                        delta,
                        geht,
                        0,
                        geht ? (b.tempoJetzt ?? b.tempo) : 0,
                        b.beinL
                    );
                    if (div !== 0 && (b.takt = (b.takt + 1) % div) === 0) {
                        // DIE LÜCKE DES TAKTS IST EIN SETZEN (platz5, koerper `leibTaktLuecke`): lief der Leib länger ohne Pose, als
                        // sein Takt aufnimmt (jenseits der Nah-Wahl, ohne Gelenk-Stufe, nach dem Sprung), setzen die Füße am Ort neu auf
                        const LT = AnazhRealm._leibTakt();
                        if (LT.leibTaktLuecke(b.animDt)) g.userData._leibSetzen = (g.userData._leibSetzen || 0) + 1;
                        const dtA = Math.min(LT.LEIB_TAKT_DECKEL, b.animDt);
                        b.animDt = 0;
                        // DIE SOHLE DES NAHEN (B3d, Prášák, Hoyet & O'Sullivan 2011: ein Fuß-Versatz ab 21 mm sichtbar): der nahe
                        // Bewohner nimmt die EINE Fuß-IK des Spielers — Lock, Probe der Sohle, Becken, Hang-Lehne — auf dem
                        // Träger seines Schritts (`sohleG`, `_leibGrund`); im Sitz trägt der Sitz, nicht der Boden
                        const sohle = g.position.y - AnazhRealm.PLAYER_FOOT_OFFSET * (b.groesse || 1);
                        const boden = b.sitzBox
                            ? null
                            : b._fussBoden || (b._fussBoden = { _kapselTraegerY: sohle, _kapselStruktur: false });
                        if (boden) boden._kapselTraegerY = Number.isFinite(b.sohleG) ? b.sohleG : sohle;
                        const ikO = boden ? { ik: true, soleY: sohle, yaw: g.rotation.y, boden } : null;
                        const gang = this._gaitTick(g, b, geht ? (b.tempoJetzt ?? b.tempo) : 0, dtA, ikO);
                        // die Person trägt ihren Gewichtswechsel (koerper `leibStandBein`: Phase und Periode aus ihrem Samen, `atem`)
                        if (g.userData.rig) g.userData.rig.standPerson = b.atem / 10;
                        if (g.userData.rig) this._bewohnerSitzRig(g.userData.rig, b); // (sein Sitz, `_bewohnerSitzen`)
                        this._animateHuman(
                            g,
                            b.uhr + b.atem,
                            b.walkPhase || 0,
                            geht,
                            false,
                            this._bewohnerGemuet(b),
                            gang
                        );
                        neu = gepost = true;
                    }
                }
                if (this._bewohnerKopf(b, delta, p, gepost)) neu = true; // die Begegnung: Kopf und Rumpf über der Pose
                if (neu) this._leibMatrix(g);
                if (neu && (b.weg || b._gaitW > 0)) bewegt.push(b); // sein Wurf geht im Satz mit
                // DER NERV DES NAH-LEIBS (leib1, koerper `leibStetig`): sein Ort in diesem Takt gegen den Ort des Takts davor — oder,
                // beim Eintritt, gegen den Ort, den der Satz eben zeigte (dieselbe Uhr: dt 0)
                const wie = b.bildWie;
                const A = wie === "nah" ? b.bildNah : wie === "satz" ? zeigte : null;
                if (A) this._leibStetigNerv(S, b, A, g.position, wie === "nah" ? jetzt - A.t : 0, wie, "nah");
                if (neu && b.weg) this._leibInKoerperNerv(S, b, g.position); // (menge2: der Gehende steht in keinem Körper)
                const N = b.bildNah || (b.bildNah = { x: 0, y: 0, z: 0, t: 0 });
                [N.x, N.y, N.z, N.t, b.bildWie] = [g.position.x, g.position.y, g.position.z, jetzt, "nah"];
                lap("_animateHuman");
            }
            // DER NERV DER REICHWEITE (A162): kein Leib draußen geht schneller als der Mensch läuft (`wegVLeibMax`) — sonst trägt
            // ein Sprung die Reichweite der Freigabe, und jede Freigabe geht über Kilometer Raster
            const wegRiss = S.wegVBruch ? null : AnazhRealm.wegReichweiteBruch(vDraussen, BW.wegVLeibMax, S.wegV1);
            if (wegRiss) {
                S.wegVBruch = true;
                this._bruchMelden(`REICHWEITE DER FREIGABE: ${wegRiss} · Täter siedlung-bewohner.js _bewohnerGehen (ein Sprung als Tempo)`); // prettier-ignore
            }
            [S.wegVmax, S.wegV1] = [Math.max(S.wegV1 ?? vDraussen, vDraussen), vDraussen];
            lap("_bewohnerStandTakt");
            // DER RING GIBT ZURÜCK (w28-leib-im-ring): wer seinen Leib trägt, ohne dass das Auge ihn als Leib sieht, hält ihn bis
            // `ringHyst` (Anteil) jenseits des Nah-Kreises (die Hysterese gegen das Flattern an seinem Rand) und solange die Siedlung höchstens
            // `ringLeiber` Leiber hält — darüber gibt der Fernste zuerst
            if (halter.length) {
                const aus2 = (this._randSchirm("leib") * (1 + BW.nahHyst + BW.ringHyst)) ** 2;
                const fern = (b) => (b.drinnen ? Infinity : b.dA2 || 0); // wer drinnen ist, den sieht keiner
                halter.sort((a, c) => fern(c) - fern(a));
                let n = nah.length + halter.length;
                for (const b of halter) {
                    if (!(fern(b) > aus2 || n > BW.ringLeiber)) break;
                    this._bewohnerLeibAb(b);
                    n--;
                }
            }
            lap("_bewohnerLeibAb");
            if (this._bewohnerSatzLage(S, memo)) anders = true; // der Satz ist eine Funktion seiner Leiber: null mit Leib, so steht er jetzt
            if (this._bewohnerSatzStufen(S, auge)) anders = true; // die Stufe am Schirm wechselt: der Satz neu
            lap("_bewohnerSatzStufen");
            if (anders) this._bewohnerSatzSchreiben(S);
            else if (bewegt.length) this._bewohnerSatzSchreiben(S, bewegt);
            lap("_bewohnerSatzSchreiben");
            // wer ruht, wartet auf seinen Takt (`fernS`: so weit kommt der Spieler bis dahin, `m`); wer nie geboren wird, auf keinen
            const m = Math.max(spV, st.sprintSpeed || 0, st.speed || 0) * BW.fernS;
            const innen = Math.max(this._randSchirm("leib") * (1 + BW.nahHyst), kDeckel + spV * BW.ausweichS) + m;
            // (die Blase: die Tat vor Zeugen und der Weg des Spielers, bis das Radar den Gehenden wieder fragt)
            const blase = (S.blase = AnazhRealm.blaseR(m / BW.fernS)); // (der Gang des Fernen liest sie im nächsten Takt, `_bewohnerGehen`)
            S.aktiv = koepfe.filter((b) => b.leib !== false && !(b.ruht = this._bewohnerRuhig(S, b, innen, W, blase)));
            // wer ruht, ruht, wo die Uhr ihn hinstellte — seine Zeile steht still (der Weg als Zeile endet, `_bewohnerWegAb`)
            const ab = koepfe.filter((b) => b.ruht && b.fp);
            for (const b of ab) this._bewohnerWegAb(b, jetzt);
            if (ab.length) this._bewohnerSatzSchreiben(S, ab);
            for (const b of koepfe)
                if (b.ruht === "fern") S.fern.add(b);
                else if (b.ruht === "blick") S.ohneBlick.add(b);
                else if (b.ruht) S.ruhend.push(b);
            [S.koepfe, S.taktUhr, S.taktKoepfe] = [null, S.taktUhr + delta, koepfe.length];
            lap("_bewohnerRuhig");
        }
        this._leuteBudgetEnde(LB, delta);
    }
    // DER FADEN DES BEWOHNER-TAKTS (`STAMM_FAEDEN._tickBewohner`, heiss-tausch-3): was der Takt hält, das Gebautes trägt, ist der
    // Leib des Spielers (`_bewohnerSpieler.leib`, der Spieler als Gehender) — kein Gesetz des Buchs goss ihn, und jeder Takt schreibt
    // ihn und seinen Lauf neu. Neu gebaut wird darum nichts: der Faden setzt den Leib von jetzt und nennt, wie viele Halter er trug
    // (die Identität des Halters bleibt — `b.platz` des Stehenden, der dem Spieler Platz macht, zeigt auf ihn). Bis hier trug der
    // Takt keinen Faden: jeder Tausch von siedlung-bewohner.js, der `_tickBewohner` änderte, lud jede offene Welt neu (6,4 s am Meister)
    // … und die LEBENDEN LISTEN des Takts (`_bewohnerListenNeu`): wer wacht und wer ruht, entschied das alte Gesetz
    _bewohnerSpielerFaden() {
        const SP = this._bewohnerSpieler;
        if (SP && this.state.playerMesh) SP.leib = this.state.playerMesh;
        return (SP ? 1 : 0) + this._bewohnerListenNeu();
    }
    // DIE LEBENDEN LISTEN NEU (der Tausch des Leute-Gesetzes: Buch `koerper` oder siedlung-bewohner.js; Fund von „tag“ 4.12.): wer wacht
    // (`S.aktiv`), wer ruht (`S.ruhend`) und das Raster entschied der Takt nach dem ALTEN Gesetz — ein Ruhender schlief bis zu `fernS`
    // weiter nach ihm. Der nächste Takt richtet jede Siedlung ein wie eine neue Liste (`S.aktivListe` fällt): alle wach, jeder wird nach
    // dem neuen Gesetz geprüft; Identität, Ort, Plan und Gang bleiben. → die Zahl der Siedlungen mit Liste
    _bewohnerListenNeu() {
        let n = 0;
        // (das Werk einer Liste, die noch nicht lebt, rechnet mit dem Generator des ALTEN Gesetzes weiter — es fällt und beginnt im
        // nächsten Takt nach dem neuen; bis hier lief es nach dem Tausch des Buchs mit dem alten Stamm zu Ende, bewohner2 5.12.)
        for (const S of this._bewohnerSiedlungen ? this._bewohnerSiedlungen.values() : [])
            if (S.listeWerk && (!S.lebt || S.vorLeben) && !S.vor)
                this._bewohnerFort(S); // (auch die vorab lebende: ihr Werk ist das alte)
            else if (S.liste) {
                [S.aktivListe, n] = [null, n + 1];
                // (auch der Stand jedes Stehenden liest die Karte unter ihm neu, `_bewohnerBildNeu`: was das alte Gesetz zu tief
                // stellte — bewohner22: die Sohle um die Bank im Pflaster —, steht nach dem Tausch auf dem Boden des neuen)
                for (const b of S.liste) b.sichtK = undefined;
            }
        return n;
    }

    // DIE WACHE (mensch.K3): wechselt eine Hülle im Rechteck der Wege, prüft ein WERK der Siedlung (`listeWerk`) jeden Stand, den
    // der Wechsel trifft (`_bewohnerStandPruefen`), dann den Rest jedes Wegs (`_bewohnerWegPruefen`) — unter der EINEN Frist der
    // Bau-Arbeit im Takt-Planer (`_bewohnerWerkTakt`, mindestens ein Stück je Takt), und die Leute leben dabei weiter (`lebt`).
    // Was während des Werks wechselt, sammelt das Buch der Wache (`_bewohnerWechsel`) für das nächste. Bis w25-stadt-takt-3 ging
    // die Prüfung ganz im Takt der Leute: reichte das Buch (256 Wechsel) beim Ankommen der Stadt nicht zurück, prüfte EIN Takt
    // jeden Stand — GTX, Messort stadt, erster Gang: ein Takt 2 546 ms (`_bewohnerStandPruefen` 2 540, darin `_bewohnerWand`
    // 1 566), Null-Renderer 3 280 Stände 3,55 s.
    _bewohnerWacheTakt(S) {
        if (S.wache.stand === S.wegeStand || S.listeWerk) return;
        const seit = S.wegeStand;
        const trifft = this._bewohnerWechsel(S, seit);
        S.wegeStand = S.wache.gelesen = S.wache.stand;
        S.wacheAnlaeufe = (S.wacheAnlaeufe | 0) + 1; // (der Kennwert, `_bewohnerBlickStand`: in Ruhe steht er still)
        this._bewohnerAnstoss(S, seit, !!trifft);
        // WER GEWECKT WIRD, DEN TRIFFT DER WECHSEL (bewohner24, Gebot 7): reicht das Buch der Wache (`trifft`), weckt sie nur, wessen
        // Rest des Wegs, Ziel oder Stand eine gewechselte Hülle berührt (`_bewohnerTrifft`) — sonst, wie bisher, jeden. Bis hier weckte
        // jeder Anlauf alle Leute der Liste: am Markt Daetert nahm der Takt nach jedem Wechsel (ein Karren, der vom Platz fährt) 695
        // Köpfe, von denen 676 fern ruhten — ein Takt mit allen, für eine Hülle am Rand des Platzes
        let geweckt = 0;
        for (const b of S.liste)
            if (b.ruht && (!trifft || this._bewohnerTrifft(b, trifft))) (this._bewohnerWecken(S, b), geweckt++);
        S.anstoss.geweckt = geweckt;
        const realm = this;
        S.listeWerk = this._gang("bewohnerWache " + S.key, function* () {
            yield* realm._bewohnerStandPruefen(S, trifft);
            realm._bewohnerWegPruefen(S, trifft);
            yield* realm._bewohnerPfadeWerk(S, seit, trifft); // die gemerkten Pfade der Ketten (werk-am-ort)
        });
    }
    // berührt ein Wechsel der Wache (`trifft`, `_bewohnerWechsel`) den Bewohner b — ein Bein seines Rests vom Leib bis zum Ziel, sein
    // Ziel oder seinen Stand? (die Wand selbst fragt erst das Werk: hier nur die Kästen)
    _bewohnerTrifft(b, trifft) {
        for (const o of [b.ziel, b.stand]) if (o && Number.isFinite(o.x) && trifft(o, o)) return true;
        if (!b.weg || !b.leib) return false;
        let p = { x: b.leib.position.x, z: b.leib.position.z };
        for (let i = b.wi | 0; i < b.weg.length; p = b.weg[i++]) if (trifft(p, b.weg[i])) return true;
        return false;
    }
    // DER ANSTOSS DER NACHARBEIT (bewohner24, das Werkzeug: `/akt` leistung.leute.anstoss und die Antwort jedes Tauschs): je Anlauf
    // des Werks der Wache, wie viele Wechsel es weckten, ob das Buch der Wache so weit reichte (sonst urteilt es ALLES neu), wer als
    // erster meldete — Werk, Buch, Methoden (`_wacheAnstoss`) — und die drei häufigsten Meldenden; die Zeiten der letzten Anläufe
    // (je Minute) und, wenn das Werk endet, seine Dauer und Schritte (`_bewohnerWerkTakt`). An der stehenden Welt steht er bei 0.
    // (die Zeiten auf der Spiel-Uhr `spielZeit`, s — ein Kennwert liest nie die Gerätezeit, spec/uhr/geraetezeit.json)
    _bewohnerAnstoss(S, seit, buch) {
        const w = S.wache;
        const n = w.stand - seit;
        const je = new Map();
        const Q = w.wer || [];
        for (let i = Math.max(0, Q.length - n); i < Q.length; i++) {
            const k = AnazhRealm._wacheWer(Q[i]);
            je.set(k, (je.get(k) || 0) + 1);
        }
        const jetzt = this.state.spielZeit || 0;
        S.anstoss = {
            n,
            buch,
            erster: w.anstoss || null,
            wer: [...je].sort((a, b) => b[1] - a[1]).slice(0, 3),
            t: jetzt,
        };
        const T = S.anstossZeiten || (S.anstossZeiten = []);
        if (T.push(jetzt) > 64) T.shift();
        [S.werkSeit, S.werkSchritte] = [jetzt, 0];
    }

    // DAS WERK DER LISTE IM TAKT-PLANER (w25-stadt-takt, die EINE Frist der Bau-Arbeit, Lehre 14 und 25): der Job `bewohner`
    // (`_buildDeferrableJobs`, Welt-Substanz hinter dem Strom) rechnet bis zu seinem Budget `ms` (der Rest der EINEN Frist
    // `_bauFrist`; ohne Bild und im ruhenden Loop ganz) an jedem Werk einer Siedlung im Nah-Ring (`listeWerk`: erst die Liste,
    // `_bewohnerListe`, dann die Prüfung ihrer Stände, `_bewohnerStandPruefen`), jedes Werk mindestens einen Schritt — nie
    // verhungert; solange ihre Häuser wachsen, ruht es. Den Beginn sagt der Bewohner-Takt (`_tickBewohner`). Bis hier rechnete
    // der Bewohner-Takt mit eigener Uhr (`BEWOHNER.listeMs`, 4 ms je Takt) NEBEN der Frist der übrigen Bauer — die zweite Uhr,
    // die w19-gang-hitch nicht fand: am Messort stadt trug die Liste der Stadt im Gang 3,6–3,9 ms je Takt über die Frist hinaus
    // (Radeon und GTX, gate:geh-zerlegung).
    // NAH ZUERST, EIN STÜCK NACH DER FRIST (same.preis, C2): die Werke gehen in der Reihe ihres Abstands zum Auge — das nächste
    // trägt den Schirm —, und nach der Frist geht nur noch das erste EIN Stück (wie jeder Bauer am Tor, `_bauPflichtGang`); die
    // ferneren warten auf den nächsten Takt, bis das nahe steht. Bis hier ging jedes Werk im Nah-Ring mindestens ein Stück, in der
    // Reihe der Meldung, und die Geburt der Liste legte Gestalten, Genome, Wache, Verkehr und Einkauf in EINEM Stück an
    // (Radeon, Meister-Welt stadt-voll 4.12.: das Werk 1 261 ms in einem Takt, der Bewohner-Takt 1 835 ms, p95 43,8 ms).
    // Das Band (Chou 2021, „Time Slicing“: 33,3 ms je Bild bei 30 Hz, ein Bild darüber ist ein Hänger): große Arbeit geht in Raten.
    _bewohnerWerkTakt(ms) {
        const alle = this._bewohnerSiedlungen;
        const pm = this.state.playerMesh;
        if (!alle || !alle.size || !pm) return;
        this._bewohnerOffenMemo = null; // (das Werk ändert, welche Liste lebt: `_bewohnerBlickOffen` zählt neu)
        const bis = performance.now() + ms;
        const [p, nah, q] = [this._daseinAuge(), AnazhRealm.AUTO_SETTLEMENT.nearM, this._autoSettlementQueue];
        const tag = Number.isFinite(this.state.timeOfDay) ? this.state.timeOfDay : 0.5;
        const werke = [];
        for (const S of alle.values()) {
            const R = S.lebt ? nah * AnazhRealm.BEWOHNER.fernFaktor : nah; // ein Werk der Wache, so weit die Leute leben
            const d2 = (S.ox - p.x) ** 2 + (S.oz - p.z) ** 2;
            if (S.folge && S.folge.listeWerk && !(q && q.cellKey === S.key) && d2 <= R * R)
                werke.push([d2 || 0, S.folge, 1]);
            if (!S.listeWerk || (q && q.cellKey === S.key) || d2 > R * R) continue;
            werke.push([d2 || 0, S, S.lebt && !S.vorLeben ? 2 : 0]); // (die vorab lebende geht wie die ungeborene: bewohner15)
        }
        // DIE UNGEBORENE ZUERST: eine Siedlung im Nah-Ring ohne Leute geht jeder Folge (die Leute des alten Plans leben ja) und jedem
        // Werk der Wache vor, erst dann der Abstand — nah zuerst allein ließ die Folge von Nami (12 m) die ganze Frist jedes Takts
        // nehmen, Turnga und Paschmarmon (238 m) bekamen 0 Schritte
        werke.sort((a, c) => a[2] - c[2] || a[0] - c[0]);
        for (const [, S] of werke) {
            // (ein Werk, das in DIESER Schleife fiel — der Umzug der Folge vor ihm nahm die Felder der Siedlung, `_bewohnerZiehtUm`;
            // der Abschied einer Folge, `_bewohnerFort` —, geht nicht mehr: bis hier rief die Schleife es nach dem Sammeln trotzdem,
            // `null.next()` warf, Fund tag 25)
            if (!S.listeWerk) continue;
            let [w, frei] = [null, true];
            // EIN WERK, DAS WIRFT, BRICHT LAUT UND EINMAL (bewohner1): sein Generator ist danach zu, der nächste Takt läse „fertig“
            // ohne Liste und begänne dasselbe Werk von vorn — an der Stadt Sewert (GTX 5.12.) kehrte so jede Zeile der Liste jede
            // Sekunde wieder, `leute` stand bei 717 und die Welt kam nie zur Ruhe, die Tafel sagte STILL. Jetzt: EINE Zeile mit dem
            // Wurf, die Siedlung steht ohne Leute (`werkBruch`, `_tickBewohner` beginnt ihr Werk nicht neu), bis ihr Plan wechselt.
            const s0 = this._bewohnerPfadNr | 0;
            try {
                do
                    [w, frei, this._bewohnerPfadNr] = [
                        S.listeWerk.next(),
                        performance.now() < bis,
                        (this._bewohnerPfadNr | 0) + 1,
                    ];
                while (!w.done && frei);
            } catch (e) {
                this._bewohnerWerkBruch(S, e);
                if (!frei) break;
                continue;
            }
            S.werkSchritte = (S.werkSchritte | 0) + (this._bewohnerPfadNr | 0) - s0; // (der Anstoß, `_bewohnerAnstoss`)
            if (w.done) {
                if (S.anstoss && S.werkSeit)
                    [S.anstoss.werkS, S.anstoss.schritte, S.werkSeit] = [(this.state.spielZeit || 0) - S.werkSeit, S.werkSchritte, 0]; // prettier-ignore
                S.listeWerk = null;
                this._bewohnerLebtAb(S, tag);
                if (S.vor) this._bewohnerZiehtUm(S.vor, S);
            }
            if (!frei) break; // die Frist ist um: die ferneren im nächsten Takt
        }
    }
    // DER WURF EINES WERKS (`_bewohnerWerkTakt`): EINE Zeile mit dem Wurf und seiner Stelle. Die Folge eines lebenden Orts geht, die
    // alte Liste lebt weiter (kein neuer Umzug, bis der Plan wieder wechselt); das Werk der Wache an einer lebenden Liste fällt, ihre
    // Leute leben weiter; die Liste, die noch nicht lebte, geht ganz, und die Siedlung steht ohne Leute (`werkBruch`), bis ihr Plan
    // wechselt (`_bewohnerUmzug`) oder das Buch getauscht wird (`_bewohnerFort`).
    _bewohnerWerkBruch(S, e) {
        const wo = String((e && e.stack) || "").split("\n")[1] || "";
        const text = `BEWOHNER: das Werk der Liste von „${(S.plan && S.plan.name) || S.key}“ warf — ${(e && e.message) || e} ${wo.trim()}`; // prettier-ignore
        this._bruchMelden(`${text}; die Siedlung lebt nicht neu, bis ihr Plan wechselt`);
        if (S.vor) {
            const A = S.vor;
            this._bewohnerFort(S);
            if (A.folge === S) [A.folge, A.umzug] = [null, false];
            return;
        }
        if (S.lebt && !S.vorLeben) return void (S.listeWerk = null);
        this._bewohnerFort(S);
        S.werkBruch = text;
    }
    // DAS WERK DER GEBURT EINER LISTE (`_tickBewohner` beginnt es, `_bewohnerWerkTakt` treibt es): die Liste (`_bewohnerListe`),
    // dann je Anlage EIN Stück — Gestalten, Genome, Wache, die Wagen der Stadt (Leiter mensch.netz.verkehr), der Einkäufer je
    // Haushalt (koerper `tagesEinkaeufer`, wenn jede Rolle steht) —, dann die Stände und die Pfade der Ketten
    // (`_bewohnerPfadeWerk`, werk-am-ort: die Ankunft liest sie gemerkt). Bis die Siedlung lebt (`lebt`), liest der Takt der
    // Leute ihre Liste nicht.
    // DIE LISTE LEBT, SOBALD SIE STEHT (bewohner2, Gebot 7: die Leute sind eine Funktion des Schirms, nie ein Sack, der ganz gebaut
    // wird): nach den Anlagen lebt eine neue Liste (`_bewohnerLebtAb`) — der Takt gebiert, wen der Blick trägt (`_bewohnerBraucht`),
    // und die Prüfung ihrer Stände gegen die Welt und die Pfade der Ketten gehen danach als ihr Werk weiter wie das Werk der Wache an
    // jeder lebenden Liste (`_bewohnerWacheTakt`: die Leute leben dabei); offen zählt es nicht mehr (`_weltOffen` leute zählt das Werk
    // einer Liste, die noch nicht lebt). Die Folge eines lebenden Orts (`vor`) zieht erst mit dem ganzen Werk um — bis dahin leben
    // die Leute des alten Plans. Bis hier lebte die Liste erst nach der Prüfung jedes Stands und jedes Pfads: an Daetert (180 Häuser)
    // stand der Markt nach jedem Laden Minuten leer, `leute` 1 274 hielt die Welt offen.
    // DIE LISTE LEBT MIT IHREM STAND VOR DER TÜR (bewohner15): sie lebt schon nach dem Gang zu den Türen (`_bewohnerVorLeben`, aus
    // `_bewohnerListe`); hier wird sie GANZ — eine neue Liste derselben Sätze (jedes Gedächtnis am Stand der Liste — die Köpfe des
    // Takts, Flur, Spiel, Zug, Seuche — rechnet neu), Gestalten und Genome bleiben, dann Wache, Wagen, Einkauf und Seuche über die
    // ganze, und jeder liest seinen Tag neu (`_bewohnerVollAb`). Die Folge eines lebenden Orts (`vor`) lebt nie vorab.
    *_bewohnerListeWerk(S) {
        const liste = yield* this._bewohnerListe(S);
        const vorab = !!S.vorLeben;
        if (!vorab) S.gestalten = this._bewohnerGestalten(S);
        if (!vorab) S.satz = null;
        S.liste = liste;
        if (!vorab) yield* this._bewohnerGenome(S);
        yield;
        this._bewohnerWacheSetzen(S);
        yield;
        // (jeder Ort fährt, den sein Gesetz Wagen tragen lässt — die Stadt je `hausJeWagen` Häuser, das Dorf je Rolle, fachwerk
        // `verkehrVon`; bis hier fuhr nur die Stadt)
        yield* this._verkehrAnlegenGang(S); // in Raten (verkehr 1: ein Bild 1 304 ms für 9 331 Bodenproben)
        this._einkaufAnlegen(S);
        yield;
        yield* this._bewohnerSeucheTage(S); // (die Tage der Seuche in Raten, bevor ein Leser sie fragt: `_bewohnerSeucheKontakte`)
        if (vorab) this._bewohnerVollAb(S);
        else if (!S.vor) this._bewohnerLebtAb(S);
        yield* this._bewohnerStandPruefen(S, null);
        yield* this._bewohnerPfadeWerk(S);
    }
    // DAS VORLEBEN (bewohner15, `_bewohnerListe` ruft es, sobald jeder vor seiner Tür steht): Gestalten, Genome und Wache über die
    // Sätze der Stände vor der Tür, dann lebt die Liste — eine eigene Liste derselben Sätze (die ganze trägt eine neue, `_bewohnerListeWerk`).
    *_bewohnerVorLeben(S, liste) {
        if (S.vor) return; // die Folge eines lebenden Orts: seine Leute leben, bis sie umzieht
        S.gestalten = this._bewohnerGestalten(S);
        S.satz = null;
        S.liste = liste.slice();
        yield* this._bewohnerGenome(S);
        this._bewohnerWacheSetzen(S);
        S.vorLeben = true;
        this._bewohnerLebtAb(S);
    }
    // DIE LISTE IST GANZ (bewohner15): jeder liest seinen Plan neu (die erste Liste liest alle, `planStunde`), wer steht, geht zu
    // seiner Bindung; der Kennwert `vollNachTakten` (Takte vom Beginn des Werks bis die Liste ganz ist, `_bewohnerBlickStand`)
    _bewohnerVollAb(S) {
        delete S.vorLeben;
        S.planStunde = null;
        S.seuche = null;
        if (S.werkAb != null) S.vollNachTakten = (this.state.weltTakt | 0) - S.werkAb;
        this._bewohnerOffenMemo = null;
    }
    _bewohnerLebtAb(S, tag = this.state.timeOfDay) {
        if (S.lebt) return;
        S.lebt = true; // die Liste lebt ab jetzt
        S.planStunde = null;
        S.uhrStunde = ((((Number.isFinite(tag) ? tag : 0.5) % 1) + 1) % 1) * 24;
        if (S.werkAb != null) S.lebtNachTakten = (this.state.weltTakt | 0) - S.werkAb; // (der Kennwert, `_bewohnerBlickStand`: Takte der Welt, keine Wanduhr)
    }
    // DIE LEUTE IM BLICK OFFEN (bewohner2, die EINE Zahl für `_weltOffen` leute und die Frist der Bau-Arbeit): je Siedlung im Nah-Ring
    // das Werk einer Liste, die noch nicht lebt, nur wenn ein Haus ihres Plans im Blick steht (`_bewohnerImBlick`; sonst ist sie ein
    // Zustand im Hintergrund mit Zahl, `_bewohnerBlickStand`), samt ihrem Rest; dazu, wen die Nah-Wahl traf und der Deckel noch warten
    // lässt (`leibOffen`), und wen der Blick trägt und der Takt noch nicht gebar (`_bewohnerOffen`). Bis hier zählte `_weltOffen` jedes
    // Werk im Nah-Ring ganz — der Markt Daetert hielt die Welt mit `leute` 1 274 offen, auch wenn der Spieler von ihm fortsah.
    // EINMAL JE STAND (bewohner5, Gebot 7: die Kosten an der Änderung): die Zahl gilt, bis der Takt der Leute, das Werk einer Liste
    // oder ein Abschied sie ändert (sie nehmen das Gedächtnis `_bewohnerOffenMemo`), der Kegel wechselt oder die Uhr — bis hier fragte
    // jeder Leser von `_weltOffen` neu, 3,4-mal je Bild, je Frage jeden Ungeborenen (`_bewohnerBraucht`): am Markt Daetert in Ruhe
    // ≈ 1,5 ms je Frage, ≈ 5 ms je Bild
    // DIE SCHULD DER ANKUNFT AM ORT (A2b, `_ankunftLeuteSchuld`): jede Siedlung im Ring, deren Leute vor ihr lebten und noch nicht
    // wieder leben, ist offen — auch solange der Abschied die Siedlungen nahm (bis hier 0: der ruhige Takt kam ohne die Leute)
    _bewohnerBlickOffen() {
        if (!this.state.playerMesh) return 0;
        const schuld = this._ankunftSoll ? this._ankunftLeuteSchuld() : 0;
        if (!this._bewohnerSiedlungen) return schuld;
        const M = this._bewohnerOffenMemo;
        const [K, tod] = [this._stadtKegelStand, this.state.timeOfDay];
        if (M && M.K === K && M.tod === tod) return M.n + schuld;
        const n = this._bewohnerBlickOffenZahl();
        this._bewohnerOffenMemo = { K, tod, n };
        return n + schuld;
    }
    _bewohnerBlickOffenZahl() {
        const p = this._daseinAuge();
        let n = 0;
        for (const S of this._bewohnerSiedlungen.values()) {
            n += this._bewohnerWerkBlick(S, p);
            n += S.leibOffen | 0;
            n += this._bewohnerOffen(S);
            if (S.wartet && !S.liste && !S.listeWerk && S.plan && this._bewohnerPlanImBlick(S)) n++; // (ihre Leute sind geschuldet)
        }
        return n;
    }
    // DAS WERK IM BLICK (bewohner13, der Leser des Tors `BAUER_BLICK.bewohner`): der Teil von `_bewohnerBlickOffen`, den das Werk der
    // Liste am Tor baut — je Siedlung im Nah-Ring das Werk einer Liste, die noch nicht lebt, deren Plan im Blick steht, samt Rest.
    // Die Geburten und Leiber zählt er nicht: sie gehen im Takt der Leute (`_tickBewohner`), nie am Tor.
    _bewohnerWerkImBlick() {
        if (!this._bewohnerSiedlungen || !this.state.playerMesh) return 0;
        const p = this._daseinAuge();
        let n = 0;
        for (const S of this._bewohnerSiedlungen.values()) n += this._bewohnerWerkBlick(S, p);
        return n;
    }
    // DIE GESEHENEN (bewohner14, der Leser der Ankunft `_ankunftStufenTakt`): je lebende Liste, wer draußen seinen Leib trägt und den
    // die Kamera sieht (`b.gesehen`, dasselbe Urteil wie `imBlick` in `_bewohnerBlickStand`, ohne die Frage des Tags) — gezählt wird
    // der Term „gezeigt“ (`AnazhRealm.bewohnerTerm`, platz2 A79b), derselbe, den die Schau am Ziel nennt
    _bewohnerGesehen() {
        let n = 0;
        for (const S of this._bewohnerSiedlungen ? this._bewohnerSiedlungen.values() : [])
            if (S.lebt && S.liste) for (const b of S.liste) if (AnazhRealm.bewohnerTerm(b) === "gezeigt") n++;
        return n;
    }
    _bewohnerWerkBlick(S, p) {
        const nah = AnazhRealm.AUTO_SETTLEMENT.nearM;
        if (!S.listeWerk || (S.lebt && !S.vorLeben) || (S.ox - p.x) ** 2 + (S.oz - p.z) ** 2 > nah * nah) return 0; // (die vorab lebende zählt, bis sie ganz ist: bewohner15)
        return this._bewohnerPlanImBlick(S) ? 1 + Math.max(0, S.listeRest | 0) : 0;
    }
    // steht ein Haus des Plans im Blick (die Tür seines Slots, `_bewohnerImBlick`)? Ohne Kegel trägt der Blick jeden.
    _bewohnerPlanImBlick(S) {
        return !this._stadtKegelStand || (S.plan.slots || []).some((sl) => this._bewohnerImBlick({ x: S.ox + sl.x, z: S.oz + sl.z })); // prettier-ignore
    }
    // DER KENNWERT „LEUTE IM BLICK“ (bewohner2): je Siedlung mit Liste, wen der Blick trägt (`braucht`: `_bewohnerBraucht` nicht
    // false), wie viele davon draußen ihren Leib tragen (`gebaut`) und wie viele davon die Kamera SIEHT (`imBlick`, bewohner4: das
    // Urteil des Sicht-Lesers `b.gesehen`, dasselbe, an dem der Satz zeichnet — bis hier zählte `imBlick`, wen der Blick trägt, und
    // nannte am Markt Daetert 259, wo ≈ 50 im Bild standen), dazu die Takte der Welt vom Beginn ihres Werks bis die Liste lebte (`lebtNachTakten`) und ob ihr Werk der
    // Stände noch geht, dazu die Neu-Anläufe des Werks der Wache seit der Geburt (`wacheAnlaeufe`, `_bewohnerWacheTakt`: in Ruhe steht
    // die Zahl still), den Stand der Wache und die KLEID-KOMBINATIONEN IM BLICK (`kleider`: verschiedene Paare Oberteil · Unterteil
    // seiner Tracht, `b.farben`, unter den Gesehenen — ein Klon ist, wer dasselbe Paar trägt wie ein
    // anderer im Bild; McDonnell et al. 2008, „Clone Attack!“: Klone der Erscheinung fallen weit eher auf als Klone der Bewegung,
    // Farbe verdeckt sie) — → [{ name, braucht, gebaut, imBlick, kleider, kleiderVon, lebtNachTakten, werk, rest, wacheAnlaeufe, wacheStand }]
    // (die Werkbank und das Studio nennen ihn).
    _bewohnerBlickStand() {
        const st = this.state.timeOfDay;
        const stunde = ((((Number.isFinite(st) ? st : 0.5) % 1) + 1) % 1) * 24;
        const o = [];
        for (const S of this._bewohnerSiedlungen ? this._bewohnerSiedlungen.values() : []) {
            if (!S.liste && !S.listeWerk) continue;
            let [m, n, k, s] = [0, 0, 0, 0];
            const kleid = new Set();
            for (const b of S.lebt ? S.liste : [])
                if (this._bewohnerBraucht(b, stunde)) {
                    m++;
                    if (!b.leib || b.drinnen) continue;
                    n++;
                    if (!b.kreis || b.gesehen === false) continue;
                    s++;
                    if (b.farben) (k++, kleid.add(`${b.farben.topColor}|${b.farben.bottomColor}`));
                }
            // DIE MENGE IM BILD (bewohner6, `_bewohnerMengePreis` — dieselbe Zahl, an der die Nah-Wahl hält): Leiber im Bild, Aufrufe
            // und Dreiecke der Menge (Satz im Auge + Leiber), Aufrufe je Leib
            const P = S.lebt ? this._bewohnerMengePreis(S) : null;
            const bild = P ? { leiber: P.leiber, aufrufe: P.aufrufe, dreiecke: P.dreiecke, aufrufeJeLeib: P.leiber ? +(P.leibAufrufe / P.leiber).toFixed(1) : 0, dreieckeJeLeib: P.leiber ? Math.round(P.leibDreiecke / P.leiber) : 0 } : null; // prettier-ignore
            // DER BODEN DER LEUTE (bewohner8): die ms des Takts der Leute im letzten Bild (die Buch-Uhr, `_perfSenseLap`), die Böden
            // des Höhenfelds der Wege (`_bodenFeldVon`: Knoten, Schritte aus dem Feld, am Boden, Stände) und die
            // Einträge, die eine Frage des Erdbaus an der Lage der Gesehenen liest (gelaende `erdbauY`: die Fläche unter ihm, sonst
            // die Liste der Reichweite seiner Zelle)
            // DIE ERSCHEINUNGEN (bewohner8, McDonnell 2008): unter den `erscheinungVon` nächsten Gesehenen, wie viele sich im Tuch
            // (Oberteil und Unterteil, koerper `tuchAbstand` ≥ `TUCH_ZWILLING`) von jedem vor ihnen unterscheiden
            if (bild) Object.assign(bild, this._bewohnerBodenStand(S), this._bewohnerErscheinungen(S));
            o.push({ name: S.plan && S.plan.name, braucht: m, gebaut: n, imBlick: s, kleider: kleid.size, kleiderVon: k, lebtNachTakten: S.lebtNachTakten == null ? null : S.lebtNachTakten, vollNachTakten: S.vollNachTakten == null ? null : S.vollNachTakten, werk: !!S.listeWerk, rest: S.listeRest | 0, wacheAnlaeufe: S.wacheAnlaeufe | 0, wacheStand: S.wache ? S.wache.stand : null, bild }); // prettier-ignore
        }
        return o;
    }
    _bewohnerBodenStand(S) {
        const U = this._uhr && this._uhr.letzt && this._uhr.letzt.B;
        const F = this._bodenFeld;
        const E = this._erdbauNorm;
        const GC = globalThis.__gelaendeCore;
        let [fragen, eintraege] = [0, 0];
        for (const b of E && GC ? S.liste : []) {
            if (!b.leib || b.drinnen || !b.kreis || b.gesehen === false) continue;
            const [x, z, A, B] = [b.leib.position.x, b.leib.position.z, GC.ERDBAU.flaecheM, GC.ERDBAU.zelleM];
            const fl = E.flaechen.get((Math.floor(x / A) + 32768) * 65536 + (Math.floor(z / A) + 32768));
            const L = fl && fl.length ? fl : E.zellen.get((Math.floor(x / B) + 32768) * 65536 + (Math.floor(z / B) + 32768)); // prettier-ignore
            fragen++;
            eintraege += L ? L.length : 0;
        }
        return {
            taktMs: U ? +(U._tickBewohner || 0).toFixed(2) : null,
            boden: F ? { knoten: F.knoten, feld: F.feld, selbst: F.selbst, ende: F.ende } : null, // prettier-ignore
            erdbauEintraege: fragen ? +(eintraege / fragen).toFixed(1) : null,
        };
    }
    _bewohnerErscheinungen(S) {
        const kc = window.__koerperCore;
        if (typeof kc.tuchAbstand !== "function") return AnazhRealm._kernPflichtBruch("koerper:tuchAbstand");
        const p = this._daseinAuge();
        const d2 = (b) => (b.leib.position.x - p.x) ** 2 + (b.leib.position.z - p.z) ** 2;
        const nah = S.liste
            .filter((b) => b.leib && !b.drinnen && b.kreis && b.gesehen !== false && b.ton)
            .sort((a, c) => d2(a) - d2(c))
            .slice(0, AnazhRealm.BEWOHNER.erscheinungVon);
        const eigen = [];
        for (const b of nah) if (!eigen.some((a) => kc.tuchAbstand(a.ton, b.ton) < kc.TUCH_ZWILLING)) eigen.push(b);
        return { erscheinungen: eigen.length, erscheinungVon: nah.length };
    }

    // DER RUHENDE (bewohner-takt, `_tickBewohner`): er trägt einen Leib, steht an seinem Ziel ohne Weg, ohne Vorhaben (Tür, Platz,
    // Ankunft), ohne Wende und Gang, lebt nicht als Leib — und ist drinnen oder steht jenseits von `innen` (der Kreis des Lebens
    // und der Raum des Spielers, dazu sein Weg bis zum nächsten Takt des Ruhenden): draußen trägt ihn der Satz, keine Grenze einer
    // Stufe liegt mehr zwischen ihm und dem Auge (die Menge trägt kein Feld, `_bewohnerSatzLage`).
    // DIE BLASE (bewohner19, Schöpfer 7.12.: „eine ferne person muss keine mögliche änderung erwägen, lauft autonom, kommen wir in
    // seine nähe … können wir seinen werdegang beeinflussen“; Gebot 7): außerhalb der Blase ist ein Mensch die Funktion seiner Uhr,
    // er steht in KEINER Schleife des Takts. Zwei Arten: „blick“ — der Ungeborene oder Ankommende, den der Blick nicht trägt (`W.nein`,
    // `_bewohnerWarte`): er wird erst wieder gefragt, wenn der Stand des Blicks neu rechnet; „fern“ — der Gehende, den keiner sieht
    // (`gesehen === false`) und den der Spieler nicht erreicht (weiter als `blase`: die weiteste Wirkung des Spielers auf einen
    // Bewohner, die Tat vor Zeugen `zeugeM`, dazu sein Weg bis zum nächsten Blick auf ihn): er geht seinen Weg mit der ganzen Zeit
    // seither, wenn das Radar ihn wieder fragt (`blindS`, `_bewohnerUhrNach`), oder sofort, wenn der Kegel sich zu ihm dreht. Band:
    // S.T.A.L.K.E.R. A-Life (GSC 2007): „online“ nur im Radius ≈ 150 m um den Spieler, jenseits auf dem Graphen emuliert — hier misst der
    // Radius das Gesetz der Wirkung, nicht die Sichtweite. Bis hier stand jeder wache Kopf je Bild in der Schleife: am Markt Daetert
    // 4496 7.12. 513 je Takt, davon 404 Ungeborene ohne Blick und 92 Gehende weder im Bild noch in Reichweite, 7 in Reichweite.
    _bewohnerRuhig(S, b, innen, W, blase) {
        if (!b.leib || b.ankunft) return W && W.nein.has(b) ? "blick" : false;
        const aendert = b.drinnen || b.nah || b.platz || b.hinaus || b.drehen != null || b.amSteuer || !!S.schreck || (b.leib.userData.rig && !b.backt); // prettier-ignore
        // (wer drin ist, sagt die EINE Frage `_blaseDrin` — ihr Halbmesser ist heute der Nah-Ring des Verkehrs, die Blase der Leute
        // reicht um `blase` − `blickNahM` weiter, bis `_blaseDrin` selbst `blaseR` trägt)
        const p = b.leib.position;
        if (
            b.weg &&
            !aendert &&
            b.gesehen === false &&
            !this._blaseDrin(p.x, p.z, blase - AnazhRealm.VERKEHR.blickNahM)
        )
            return "fern";
        if (!b.da || b.weg || b.platz || b.hinaus || b.nah || b.drehen != null || b._gaitW > 0) return false;
        const u = b.leib.userData;
        // wer seinen Leib trägt, gibt ihn im Takt zurück (`_tickBewohner`, der Ring) — erst dann ruht er. AN WEM GEBACKEN WIRD
        // (`backt`), der trägt ihn für den Satz, nicht für das Auge: er ruht wie einer ohne Leib (mittag-heiler). Bis hier hielt
        // das Backen sechs Köpfe wach, die Reihe der Ruhenden (`ruhSoll`) rückte anders, und die Stunde hing an der Seite: mit den
        // Zeilen der Stände (stand-lebt) reichte es in die Stunde, kind#3891861244 trat um 10 Uhr ein Bild früher an (VK-V Bild 614)
        if (u.rig && !b.backt) return false;
        if (b.drinnen) return true;
        return b.d2 >= innen * innen;
    }

    // DIE UHR DES RUHENDEN (bewohner-takt): seine Zeit seit seinem letzten Takt (`uhrAb` auf der Uhr der Siedlung `taktUhr`),
    // bevor ein Leser sie liest (der Plan, `_bewohnerZiel`); WECKEN nimmt ihn in diesen Takt (`koepfe`), sonst in den nächsten.
    _bewohnerUhrNach(S, b) {
        if (!b.ruht || b.uhrAb === S.taktUhr) return;
        const d = S.taktUhr - b.uhrAb;
        [b.uhr, b.animDt, b.uhrAb] = [b.uhr + d, (b.animDt || 0) + d, S.taktUhr];
        // der Gehende jenseits der Blase (`fern`) geht die ganze Zeit seither in einem Schritt, jetzt (`_leuteFaellig`)
        if (!b.weg) return;
        b.gehDt = (b.gehDt || 0) + d;
        if (b.gehE) b.gehE.warte = Infinity;
    }
    _bewohnerWecken(S, b) {
        if (!b.ruht) return;
        this._bewohnerUhrNach(S, b);
        if (b.ruht === "fern") S.fern.delete(b);
        else if (b.ruht === "blick") S.ohneBlick.delete(b);
        b.ruht = false;
        (S.koepfe || S.aktiv).push(b);
    }

    // DAS BUDGET DER LEUTE IM TAKT (`LEUTE_BUDGET`, `leuteRaten`): der Beginn merkt die Uhr, die Einheiten dieses Takts sammeln sich,
    // das Ende misst den Takt, glättet die Kosten je Schritt und den festen Teil und verteilt die Scheibe für den nächsten Takt. EIN
    // Budget für alle Siedlungen und Arten — der Wagen und das Tier nehmen dieselbe Stelle (`_leuteFaellig` mit eigener Einheit).
    _leuteBudgetBeginn() {
        const LB =
            this._leuteBudget ||
            (this._leuteBudget = { t0: 0, ms: 0, n: 0, E: [], kosten: AnazhRealm.LEUTE_BUDGET.startMs, fest: 0, last: 0, budget: 0, takt: 0 }); // prettier-ignore
        [LB.t0, LB.ms, LB.n, LB.E.length] = [performance.now(), 0, 0, 0];
        return LB;
    }
    // ist der Schritt der Einheit `e` (am Leib: `b.gehE`) in diesem Takt dran? Ihr Teiler ist der des letzten Takts (die Bedeutung
    // eines Takts trägt den nächsten, wie bei Epic), geklemmt in ihr [min, max] von jetzt; die Phase beginnt versetzt (`nr`), so
    // fällt kein Takt mit allen zusammen. Wer dran ist, misst seine Kosten zwischen `_leuteSchritt` und `_leuteSchrittEnde`.
    _leuteFaellig(LB, e, nr, min, max, sig) {
        [e.min, e.max, e.sig] = [min, Math.max(min, max), sig];
        e.rate = Math.min(e.max, Math.max(e.min, e.rate || min));
        if (e.warte == null) e.warte = (nr | 0) % e.rate;
        LB.E.push(e);
        if (++e.warte < e.rate) return false;
        e.warte = 0;
        return true;
    }
    _leuteBudgetEnde(LB, delta) {
        const G = AnazhRealm.LEUTE_BUDGET;
        const jetzt = performance.now();
        const dt = Math.min(1, Math.max(delta, 1e-3));
        if (LB.n) LB.kosten += (LB.ms / LB.n - LB.kosten) * (1 - Math.exp(-G.glattS * dt));
        LB.fest += (Math.max(0, jetzt - LB.t0 - LB.ms) - LB.fest) * (1 - Math.exp(-G.festS * dt));
        LB.budget = Math.max(0, AnazhRealm.BILD_SCHEIBE.je["siedlung-bewohner"] - LB.fest);
        LB.last = AnazhRealm.leuteRaten(LB.E, LB.kosten, LB.budget);
        LB.takt++;
    }
    // DER KENNWERT DER LEUTE (bewohner23; `_leistung` → `/akt` leistung.leute, wie `_verkehrKennwert`): über alle lebenden Listen die
    // Köpfe je Ring — `liste` alle, `blase` die im letzten Takt getickten Köpfe (`S.taktKoepfe`), `schirm` die Gesehenen draußen mit
    // Leib, `leiber` die Gelenk-Leiber, `nah` die Nah-Wahl, `fern` die Funktion ihrer Uhr (Radar `fern` · `blick` · ruhend) —, dazu die
    // ms der Bücher der Leute je Bild (`ms`: siedlung-bewohner + siedlung-menge), die ms des Takts der Leute über alle Bücher (`takt`,
    // `_leuteLap`) und je getickten Kopf, die Gang-Schritte des letzten Takts und ihr Preis (`LEUTE_BUDGET`) und die teuersten
    // Glieder des Takts mit ihrem Buch. Liest nur, je Puls der Tür einmal. Band: Epic, Animation Budget Allocator (UE 5,
    // `a.Budget.BudgetMs` 1,0 ms, Skala 1,0–2,5 ms) — die Kosten der Menge folgen dem Schirm, nie der Zahl der Leute der Welt.
    // DER SCHNITT DER LEUTE (die Buch-Uhr `_perfSenseLap`): jedes Glied des Takts der Leute trägt den Namen der Methode, die es
    // rechnet (ihr Buch nennt `_buchVon`), und merkt sich in den Gliedern der Leute (`_leuteGlieder`) — der Kennwert summiert sie,
    // gleich in welchem Buch die Methode wohnt (der Boden des Schritts in kreatur-leben zählt zum Takt der Leute wie zu seinem Buch)
    _leuteLap(n) {
        (this._leuteGlieder || (this._leuteGlieder = new Set(["_tickBewohner"]))).add(n);
        return this._perfSenseLap(n);
    }
    _leuteKennwert() {
        const k = { liste: 0, blase: 0, schirm: 0, leiber: 0, nah: 0, fern: 0, ms: null, takt: null, msJeKopf: null, schritte: 0, msJeSchritt: null, glieder: null, anstoss: null, platz: null }; // prettier-ignore
        // DER ANSTOSS DER NACHARBEIT (`_bewohnerAnstoss`): Anläufe des Werks der Wache je Minute über alle Listen, wie viele gerade
        // rechnen, und der letzte mit seinem ersten Meldenden — dieselbe Zeile nennt die Antwort jedes Tauschs (scripts/werkbank.cjs)
        // (`rechnen`: JEDES Werk im Job „bewohner“ beim Namen — die Wache, die Geburt einer Liste, die Folge eines gewachsenen Plans)
        const jetzt = this.state.spielZeit || 0; // (Spiel-s, `_bewohnerAnstoss`)
        let [jeMin, letzt, wo] = [0, null, null];
        const rechnen = [];
        for (const S of (this._bewohnerSiedlungen && this._bewohnerSiedlungen.values()) || []) {
            const name = (S.plan && S.plan.name) || S.key;
            if (S.listeWerk)
                rechnen.push(`${S.werkSeit ? "Wache" : S.lebt && !S.vorLeben ? "Werk" : "Geburt"} ${name}`);
            if (S.folge && S.folge.listeWerk) rechnen.push(`Folge ${name}`);
            if (!S.lebt || !S.liste) continue;
            for (const t of S.anstossZeiten || []) if (jetzt - t <= 60 && t <= jetzt) jeMin++;
            if (S.anstoss && !(letzt && letzt.t >= S.anstoss.t)) [letzt, wo] = [S.anstoss, S];
        }
        const im = rechnen.length ? `im Job: ${rechnen.slice(0, 4).join(", ")}` : "der Job ruht";
        if (!letzt && jeMin === 0 && this._bewohnerSiedlungen && this._bewohnerSiedlungen.size)
            k.anstoss = { je_min: 0, rechnen, zeile: `Anstoß der Leute 0/min (${im}) — keine Wache lief an, seit dieses Buch steht` }; // prettier-ignore
        else if (letzt) {
            const e = letzt.erster;
            const r1 = (x) => Math.round(x * 10) / 10;
            k.anstoss = { je_min: jeMin, rechnen, vor_s: r1(jetzt - letzt.t), ort: (wo.plan && wo.plan.name) || wo.key, wechsel: letzt.n, geweckt: letzt.geweckt ?? null, buch_reicht: letzt.buch, erster: e ? { wer: e.wer, buch: e.buch, stelle: e.stelle } : null, wer: letzt.wer, werk_s: letzt.werkS == null ? null : r1(letzt.werkS), schritte: letzt.schritte ?? null }; // prettier-ignore
            k.anstoss.zeile = `Anstoß der Leute ${jeMin}/min (${im}) · zuletzt vor ${k.anstoss.vor_s} s ${k.anstoss.ort}: ${letzt.n} Wechsel, ${letzt.geweckt ?? "?"} geweckt${letzt.buch ? "" : " — das Buch reicht nicht, ALLES neu"}${e ? ` · erster ${e.wer} aus ${e.buch} ${e.stelle}` : ""}${letzt.wer.length ? ` · ${letzt.wer.map(([w, n]) => `${w} ×${n}`).join(", ")}` : ""}${k.anstoss.werk_s == null ? "" : ` · Nacharbeit ${k.anstoss.werk_s} s, ${k.anstoss.schritte} Schritte`}`; // prettier-ignore
        }
        // DIE LEUTE AN IHREN PLÄTZEN (bewohner26, das Werkzeug: `/akt` leistung.leute.platz und die Antwort jedes Tauschs — sie druckt
        // die Zeile des Anstoßes, an die diese sich hängt): je Siedlung, wie viele der Leiber, deren Ziel ein Sitz ist (die Tafel, die
        // Bank, `orte.*.sitz`), dort auf der Bank sitzen (`sitzBox`, `_bewohnerSitzen`) — und die letzte Stichprobe der Menge
        // (mensch.menge.bevoelkerung#2, `_bevoelkerungStichprobe`): angetroffen, die weitesten Fehlenden mit Art, Stand und Metern,
        // oder wie viele Ankommende ihrer Wahl sie gerade sperren. Ein Tausch, der die Leute von ihren Plätzen nimmt, steht so in
        // seiner eigenen Antwort.
        const platz = [];
        for (const S of (this._bewohnerSiedlungen && this._bewohnerSiedlungen.values()) || []) {
            if (S.wartet && !S.liste && !S.listeWerk) {
                const name = (S.plan && S.plan.name) || S.key; // (die Siedlung ohne Liste nennt, worauf sie wartet: `S.wartet`)
                platz.push({ ort: name, wartet: S.wartet, zeile: `${name}: keine Liste — ${S.wartet}` });
            }
            if (!S.lebt || !S.liste) continue;
            let [sitzt, soll, kommen, blind, wende] = [0, 0, 0, 0, 0];
            const nein = S.warte && S.warte.liste === S.liste ? S.warte.nein : null;
            for (const b of S.liste) {
                if (b.leib && b.ankunft) (kommen++, nein && nein.has(b) && blind++);
                if (Number.isFinite(b.planT)) wende++; // (wer seine nächste Wende kennt, `_bewohnerPlanWende`)
                if (!b.leib || !b.ziel || b.ziel.sitz !== true) continue;
                soll++;
                if (b.da && !b.ankunft && b.sitzBox) sitzt++; // (auf der Bank: `_bewohnerSitzen` fand sie unter ihm)
            }
            const T = S.stich;
            const name = (S.plan && S.plan.name) || S.key;
            const r1 = (x) => (Number.isFinite(x) ? Math.round(x * 10) / 10 : "∞");
            const stich = T
                ? `Stichprobe ${T.stunde} Uhr ${T.an}/20, weitest ${r1(T.weit)} m${T.fehl.length ? ` (${T.fehl.slice(0, 4).map(([w, s, d]) => `${w} ${s} ${d ?? "–"} m`).join("; ")})` : ""}` // prettier-ignore
                : "Stichprobe noch keine";
            const sperre = S.stichSperre ? ` · still ${S.stichSperre.stunde} Uhr: ${S.stichSperre.kommen} kommen an, unter 20 angekommen` : ""; // prettier-ignore
            // (der Tag der Stichprobe, `stichTag`: wie viele Stunden 20 von 20 ≤ 2 m trugen, und die schlechteste mit ihrem Weitesten)
            const TG = (S.stichTag || []).filter(Boolean);
            const schlecht = TG.reduce(
                (a, c) => (!a || c.an < a.an || (c.an === a.an && c.weit > a.weit) ? c : a),
                null
            );
            const tagZ = schlecht ? ` · Tag: ${TG.filter((c) => c.an === 20 && c.weit <= 2).length} von ${TG.length} Stunden 20/20, schlechteste ${schlecht.stunde} Uhr ${schlecht.an}/20 ${r1(schlecht.weit)} m${schlecht.fehl.length ? ` (${schlecht.fehl[0][0]} ${schlecht.fehl[0][1]} ${schlecht.fehl[0][2] ?? "–"} m)` : ""}` : ""; // prettier-ignore
            // (das Urteil der Tafeln am Boden, `_ortTafelnUrteil`: wie viele Würfe am Hang fielen, die größte Streuung gegen das Maß)
            const TU = S.plan && this._ortTafelnUrteil(S.plan);
            const tu = TU && TU.hang ? ` (${TU.hang} am Hang, Streuung bis ${Math.round(TU.streu * 100) / 100} m, Maß ${Math.round(TU.tol * 100) / 100} m)` : ""; // prettier-ignore
            platz.push({ ort: name, sitzt, soll, kommen, blind, tafeln: S.tafelN ?? null, stich: T || null, sperre: S.stichSperre || null, tag: TG.map((c) => [c.stunde, c.an, r1(c.weit)]), zeile: `${name} ${r1(S.uhrStunde)} Uhr: sitzend ${sitzt} von ${soll} Plätzen an ${S.tafelN ?? "?"} Tafeln${tu}, ${kommen} kommen an (${blind} ohne Blick) · Pläne ${r1(S.planLese || 0)} je Takt, ${wende} kennen ihre Wende (fällig ${r1(S.planWenden || 0)} je Takt), Rückstand verworfen ${S.planVerworfen | 0}× · ${stich}${sperre}${tagZ}` }); // prettier-ignore
        }
        if (platz.length) {
            k.platz = platz;
            const z = "Leute am Platz — " + platz.map((p) => p.zeile).join(" | ");
            if (k.anstoss) k.anstoss.zeile += " · " + z;
            else k.anstoss = { je_min: 0, rechnen, zeile: z };
        }
        for (const S of (this._bewohnerSiedlungen && this._bewohnerSiedlungen.values()) || []) {
            if (!S.lebt || !S.liste) continue;
            k.liste += S.liste.length;
            k.blase += S.taktKoepfe | 0;
            k.fern +=
                (S.fern ? S.fern.size : 0) + (S.ohneBlick ? S.ohneBlick.size : 0) + (S.ruhend ? S.ruhend.length : 0);
            for (const b of S.liste) {
                if (!b.leib) continue;
                if (b.leib.userData.rig) k.leiber++;
                if (b.nah) k.nah++;
                if (!b.drinnen && b.kreis && b.gesehen !== false) k.schirm++;
            }
        }
        // (die ms der Leute: die Bücher siedlung-bewohner und siedlung-menge — der Satz, die Leiber und ihr Preis wohnen dort)
        const s = this.state.perfSense;
        const LEUTE = ["siedlung-bewohner", "siedlung-menge"];
        const ms = s && s.buch ? LEUTE.reduce((a, b) => a + (s.buch[b] || 0), 0) : NaN;
        const r2 = (x) => Math.round(x * 100) / 100;
        k.ms = Number.isFinite(ms) ? r2(ms) : null;
        const LB = this._leuteBudget;
        if (LB) [k.schritte, k.msJeSchritt] = [LB.n | 0, r2(LB.kosten)];
        // DER TAKT DER LEUTE über alle Bücher (`_leuteLap`): seine ms je Bild und seine teuersten Glieder mit ihrem Buch
        const T = s && s.teil;
        const G = this._leuteGlieder;
        if (T && G && typeof this._buchVon === "function") {
            const je = [...G].filter((g) => T[g] > 0);
            k.takt = r2(je.reduce((a, g) => a + T[g], 0));
            k.msJeKopf = k.blase ? Math.round((1000 * k.takt) / k.blase) / 1000 : null;
            k.glieder = je
                .sort((a, b) => T[b] - T[a])
                .slice(0, 8)
                .map((g) => [g, r2(T[g]), this._buchVon(g)]);
        }
        // DIE KOSTEN IN DER ZEILE (bewohner28, das Werkzeug): die Zeile der Leute, die jede Tausch-Antwort druckt, nennt die ms der
        // Bücher der Leute, die ms ihres Takts über alle Bücher und die drei teuersten Glieder beim Namen — wer tauscht, sieht in
        // derselben Zeile, ob er den Tag der Menschen brach UND was das Buch kostet (bis hier stand beides in getrennten Feldern)
        // DER VERSATZ IM BILD (bewohner29; seit leib1 der Nerv `_leibStetigNerv` an jeder Stelle, die eine Lage setzt): der größte Bruch eines Leibs
        // je Bild der letzten Minute (m und Schritte, der Zweig, der ihn stellte) und die Sprünge, die ein Auge sah, je Minute mit
        // ihren Zweigen und dem weitesten — dieselbe Zeile nennt die Antwort jedes Tauschs
        const VZ = { m: 0, vielfach: 0, wer: null, je_min: 0, zweige: {}, weitester: null };
        const tV = this.state.spielZeit || 0;
        for (const S of (this._bewohnerSiedlungen && this._bewohnerSiedlungen.values()) || []) {
            if (!S.lebt || !S.liste || !S.versatz) continue;
            for (const e of S.versatz.eimer)
                if (tV - e.t0 <= 60 && e.vielfach > VZ.vielfach) [VZ.m, VZ.vielfach, VZ.wer] = [e.m, e.vielfach, e.wer];
            for (const j of S.versatz.spruenge) {
                if (!(tV - j.t <= 60)) continue;
                VZ.je_min++;
                VZ.zweige[j.wer] = (VZ.zweige[j.wer] || 0) + 1;
                if (!VZ.weitester || j.m > VZ.weitester.m)
                    VZ.weitester = { ...j, ort: (S.plan && S.plan.name) || S.key };
            }
        }
        k.versatz = { m: r2(VZ.m), vielfach: Math.round(VZ.vielfach * 10) / 10, wer: VZ.wer, je_min: VZ.je_min, zweige: VZ.zweige, weitester: VZ.weitester && { m: r2(VZ.weitester.m), px: Math.round(VZ.weitester.px), d: Math.round(VZ.weitester.d), wer: VZ.weitester.wer, rolle: VZ.weitester.rolle, nr: VZ.weitester.nr, ort: VZ.weitester.ort } }; // prettier-ignore
        const W1 = k.versatz.weitester;
        // DIE BAHNEN DES SATZES (platz7 11.12., `_satzBahnNerv`): wie viele Geraden der Satz setzte und fragte, wie viele davon
        // durch eine Bank gingen, die erste beim Namen — dieselbe Zeile, damit der Tausch den Durchgang im Fernen nennt
        const BZ = { n: 0, bank: 0, erst: null };
        for (const S of (this._bewohnerSiedlungen && this._bewohnerSiedlungen.values()) || []) {
            if (!S.lebt) continue;
            BZ.n += S.bahnen || 0;
            const D = S.durchdrungen;
            if (D && D.bahn) [BZ.bank, BZ.erst] = [BZ.bank + D.bahn, BZ.erst || D.erst.get("bahn")];
        }
        k.versatz.bahnen = BZ;
        k.versatz.zeile = `Versatz: größter je Bild ${k.versatz.m} m (×${k.versatz.vielfach} Schritt, ${VZ.wer || "–"}), Sprünge im Blick ${VZ.je_min}/min${VZ.je_min ? ` (${Object.entries(VZ.zweige).map(([w, n]) => `${w} ${n}`).join(", ")}; weitester ${W1.m} m ${W1.px} px in ${W1.d} m, ${W1.rolle}#${W1.nr} ${W1.wer})` : ""} · Bahnen gefragt ${BZ.n}, durch Bank ${BZ.bank}${BZ.erst ? ` (zuerst ${BZ.erst})` : ""}`; // prettier-ignore
        if (k.anstoss) k.anstoss.zeile += " · " + k.versatz.zeile;
        if (k.anstoss && k.glieder && k.glieder.length)
            k.anstoss.zeile += ` · Kosten: Bücher der Leute ${k.ms ?? "?"} ms, Takt ${k.takt} ms (${k.schritte} Schritte), teuerste ${k.glieder.slice(0, 3).map(([g, m]) => `${g} ${m}`).join(", ")}`; // prettier-ignore
        return k;
    }

    // DIE ZELLE DES LEIBS im Raster seiner Siedlung (`S.raster`, mensch.K3): wer draußen ist, steht in der Zelle seiner Lage
    // (`rasterM`), wer drinnen ist, am Steuer sitzt, keinen Leib trägt oder noch ankommt (seine Lage ist die vor dem Sprung —
    // ein Ankommender wich ihr bis heil-wackler aus), in keiner — umgelegt nur, wenn sie wechselt (`rk`).
    // Der Wagen des Verkehrs legt seine Leiber durch dieselbe Lage (`_verkehrImRaster`).
    _bewohnerRasterLage(S, b) {
        const M = AnazhRealm.BEWOHNER.rasterM;
        const g = b.leib;
        const k =
            g && !b.drinnen && !b.amSteuer && !b.ankunft
                ? Math.floor(g.position.x / M) * 2097152 + Math.floor(g.position.z / M)
                : null;
        if (k === b.rk) return;
        if (b.rk != null) {
            const l = S.raster.get(b.rk);
            l.splice(l.indexOf(b), 1);
        }
        b.rk = k;
        if (k === null) return;
        const l = S.raster.get(k);
        if (l) l.push(b);
        else S.raster.set(k, [b]);
    }

    // DER GANG JENSEITS DER NAH-WAHL (mensch.K1 Staffel 2): derselbe Gang-Tick wie der nahe Leib (`_gaitTick`: Phase, Gewicht,
    // Fuß-Ziel) — der Satz liest Phase und Gewicht. Steht er, klingt das Gewicht aus und fällt unter 1 % auf 0. Gebacken ist
    // der Doppelschritt seines Tempos (`_bewohnerSatz`): die Phase geht den Weg, den er geht (der Tick seines Tempos über die
    // Zeit, die sein Weg ihm trüge) — wer eilt oder ausweicht, tritt schneller oder langsamer, nie gleitet sein Fuß. Bis hier
    // lief sie im Takt des gehenden Tempos über den Schritt des gebackenen: der Satz glitt um 0,034, wer eilte, um 0,045.
    // DAS BAND GEHT DEN GANG DES KANONS (mensch-zahlen, `tempoBand`): EIN Band je Siedlung trägt EINEN Doppelschritt —
    // den seines Tempos ohne das Können; wer mehr oder weniger kann, tritt ihn im Satz öfter oder seltener (die Phase geht
    // seinen Weg), die Schrittlänge seines Könnens trägt der nahe Leib (`_gaitTick` an seinem Tempo).
    _bewohnerGangSchritt(b, v, dt) {
        const vB = b.tempoBand;
        if (v > 0) this._gaitTakt(b.beinMass.L, b, vB, (dt * v) / vB);
        else this._gaitTakt(b.beinMass.L, b, 0, dt);
        if (v === 0 && !(b._gaitW > 0.01)) b._gaitW = 0;
    }

    // DER BLICK AM ZIEL (mensch.K2 Staffel 2): wer an seinem Ort steht, schaut auf sein Ziel — am Platz zur Mitte, vor der Tür in
    // die Gasse, am Rand der Gasse auf das Gegenüber (`blick` des Stands, `_bewohnerListe`); er wendet sich mit der Wendegrenze
    // des Steuer-Gesetzes, wie er im Gehen dreht. Liefert, ob sich die Lage änderte.
    _bewohnerDrehen(b, dt) {
        const g = b.leib;
        const TC = globalThis.__tetrapodaCore;
        const om = TC.STEUER_GESETZ.wende * Math.sqrt(TC.GANG_GESETZ.g / b.beinL) * dt;
        let dw = b.drehen - g.rotation.y;
        dw -= Math.PI * 2 * Math.round(dw / (Math.PI * 2));
        if (Math.abs(dw) <= om) {
            g.rotation.y += dw;
            b.drehen = null;
        } else g.rotation.y += Math.sign(dw) * om;
        return true;
    }

    // DIE BEGEGNUNG (mensch.K5 Staffel 1): tritt der Spieler auf `begegnungM` heran oder macht er ihm Platz (`platz`), wendet
    // der Lebende (die Nah-Wahl) sich ihm zu — mit `kopfRadS`, der Kopf bis `kopfMaxRad` über dem Rumpf, darüber hinaus der Rumpf
    // bis `rumpfMaxRad` über dem Becken; steht er und liegt der Spieler jenseits, wendet er sich mit dem Leib (`drehen`, die
    // Wendegrenze des Steuer-Gesetzes); geht der Spieler fort (jenseits + `begegnungHystM`), kehrt der Blick zurück, und wer an seinem
    // Ort steht, schaut wieder auf sein Ziel. Der Kopf-Knoten trägt seine Gier über der Pose (die Pose setzt ihn auf 0,
    // `_animateHumanoidRig`), der Rumpf seine in jeder Pose (`gepost`) dazu. Liefert, ob sich die Lage änderte.
    _bewohnerKopf(b, dt, p, gepost) {
        const g = b.leib;
        const r = g.userData.rig;
        const k = r && r.head;
        if (!k) return false;
        const BW = AnazhRealm.BEWOHNER;
        const war = b.begegnet;
        b.begegnet =
            !b.drinnen &&
            (b.d2 < (BW.begegnungM + (war ? BW.begegnungHystM : 0)) ** 2 ||
                (b.platz && b.platz === this._bewohnerSpieler));
        let soll = 0;
        // DER ZUSCHAUER FOLGT DEM GESCHEHEN (koerper `spielGeschehen`, `_spielTag`): wer im Ring steht und keinem Spieler begegnet,
        // wendet den Kopf dem Punkt zu, an dem der Gang gerade läuft — der Erste auf der Bahn, die Ringer —, jenseits mit dem Leib
        if (b.begegnet && !war) this._bewohnerGruss(b);
        const sp = !b.begegnet && b.da && b.akt === "zuschauen" ? b.sied.spielJetzt : null;
        const auf = b.begegnet ? p : sp;
        if (auf) {
            const a = Math.atan2(auf.x - g.position.x, auf.z - g.position.z);
            let da = a - g.rotation.y;
            da -= Math.PI * 2 * Math.round(da / (Math.PI * 2));
            const voll = BW.kopfMaxRad + BW.rumpfMaxRad;
            soll = Math.max(-voll, Math.min(voll, da));
            // (wer an der Tafel sitzt oder in der Reihe der Andacht steht, bleibt Tisch und Portal zugewandt — nur Kopf und Rumpf
            // folgen dem Spieler, bis an ihre Grenze; bis leib-ruhe-1 12 drehte sich der Sitzer ganz zum Spieler, der vor die Bank
            // trat: der Rücken zum Tisch)
            const sitzt = b.da && b.ziel && (b.ziel.sitz === true || b.ziel.reihe > 0);
            if (!b.weg && !sitzt && Math.abs(da) > voll) b.drehen = a;
        } else {
            if (war && b.da && !b.weg && !b.platz && Number.isFinite(b.ziel.blick)) b.drehen = b.ziel.blick;
            // DER BLICK FOLGT DEM REIZ (stand-lebt 2, `_bewohnerReiz`): wer steht, schaut dem nächsten Bewegten nach — die ersten
            // `augeNurRad` tragen die Augen, den Rest Kopf und Rumpf; der Leib wendet sich ihm nicht zu (er bleibt bei seinem Ziel)
            const rz = b.weg ? null : this._bewohnerReiz(b, dt);
            if (rz) {
                const q = rz.leib.position;
                let da = Math.atan2(q.x - g.position.x, q.z - g.position.z) - g.rotation.y;
                da -= Math.PI * 2 * Math.round(da / (Math.PI * 2));
                const voll = BW.kopfMaxRad + BW.rumpfMaxRad;
                soll = Math.max(-voll, Math.min(voll, Math.sign(da) * Math.max(0, Math.abs(da) - BW.augeNurRad)));
            } else if (!b.weg && !b.drinnen)
                // (stand-lebt 3) ohne Reiz wandert der Blick wie der des fernen Leibs (koerper `leibStandBlick`, dieselbe Uhr `uhr + atem`)
                soll = window.__koerperCore.leibStandBlick((b.uhr || 0) + (b.atem || 0));
        }
        const om = BW.kopfRadS * dt;
        b.kopfY = (b.kopfY || 0) + Math.max(-om, Math.min(om, soll - (b.kopfY || 0)));
        const kopf = Math.max(-BW.kopfMaxRad, Math.min(BW.kopfMaxRad, b.kopfY));
        let neu = false;
        if (gepost && b.kopfY !== kopf && r.spine)
            [r.spine.rotation.y, neu] = [r.spine.rotation.y + b.kopfY - kopf, true];
        if (k.rotation.y !== kopf) [k.rotation.y, neu] = [kopf, true];
        // (der Gruß, `_bewohnerGruss`: die Neigung seiner Form — das Nicken und das Heben im Kopf, die Verbeugung im Rumpf)
        if (b.gruss) {
            const F = b.gruss.F;
            const nk = window.__koerperCore.grussNeigung(F, this.state.spielZeit - b.gruss.t0);
            if (F.geste !== "verbeugen" && k.rotation.x !== nk) [k.rotation.x, neu] = [nk, true];
            if (F.geste === "verbeugen" && gepost && nk && r.spine)
                [r.spine.rotation.x, neu] = [r.spine.rotation.x + nk, true];
            // (die Spur des Gezeigten: die Winkel, wie das Skelett sie nach allem trägt — die Probe der Trennbarkeit liest nur sie)
            b.gruss.spur.push([k.rotation.x, r.spine ? r.spine.rotation.x : 0]);
            // (das Tempo, in dem er die Neigung zeigt — wo sie über der Hälfte ihrer Tiefe steht —, gegen das Tempo davor)
            if (b.gruss.v0 > 0 && Math.abs(nk) >= 0.5 * F.tiefeRad) [b.gruss.vs, b.gruss.vn] = [b.gruss.vs + (b.tempoJetzt || 0), b.gruss.vn + 1]; // prettier-ignore
            if (this.state.spielZeit - b.gruss.t0 >= F.dauerS) this._bewohnerGrussEnde(b); // (am Ende steht die Neigung auf 0)
        }
        // DAS STÜCK (koerper `erzaehlPose`, `_erzaehlTakt`): wer im Ring steht, während erzählt wird, lacht am Ende einer heiteren
        // Stelle — der Kopf zurück, der Rumpf pulst mit den Silben — oder bleibt still; die Spur liest die gezeigte Pose
        const E = b.da && b.akt === "zuschauen" && !b.gruss && !b.begegnet ? b.sied.erzaehlJetzt : null;
        const Ep = E && window.__koerperCore.erzaehlPose(E.P, E.s, b.same, b.uhr || 0);
        if (Ep) {
            if (k.rotation.x !== Ep[0]) [k.rotation.x, neu] = [Ep[0], true];
            if (gepost && Ep[1] && r.spine) [r.spine.rotation.x, neu] = [r.spine.rotation.x + Ep[1], true];
            if (gepost) this._erzaehlSpur(b, E);
        } else if (b.erzLetzt && !b.gruss) [k.rotation.x, b.erzLetzt, neu] = [0, null, true];
        return neu;
    }
    // DER GRUSS (koerper GRUSS_GESETZ, Meisterkarte 2 mensch.kultur.verstaendigung S1 „≥ 90 % antworten; Gruß-Form trennbar
    // ≥ 80 %“): wem der Spieler eben begegnet (`_bewohnerKopf`, einmal je Begegnung), der antwortet, wenn sein Akt es trägt
    // (`grussAntwort`), in der Form der Region seiner Siedlung (`plan.region`, `grussForm`) — sein Kopf oder Rumpf neigt sich
    // nach `grussNeigung`; die Winkel, die das Skelett je Bild trägt, sammelt die Spur des Grußes (die erste Zeile vor der Geste).
    _bewohnerGruss(b) {
        const KC = window.__koerperCore;
        if (!KC || typeof KC.grussForm !== "function") return AnazhRealm._kernPflichtBruch("koerper:grussForm");
        const S = b.sied;
        const G = S.gruss || (S.gruss = { begegnet: 0, antwort: 0 });
        G.begegnet++;
        if (KC.grussAntwort(b.same, b.akt)) {
            G.antwort++;
            const r = b.leib && b.leib.userData.rig;
            const spur = [[r && r.head ? r.head.rotation.x : 0, r && r.spine ? r.spine.rotation.x : 0]];
            b.gruss = { F: KC.grussForm(S.plan.region, b.same), t0: this.state.spielZeit, spur, v0: b.weg ? b.tempoJetzt || 0 : 0, vs: 0, vn: 0 }; // prettier-ignore
        }
        if (G.begegnet % 10) return;
        if (typeof KC.grussTrenner !== "function") return AnazhRealm._kernPflichtBruch("koerper:grussTrenner");
        const P = this._grussProben || [];
        const T = KC.grussTrenner(P);
        const regionen = new Set(P.map((p) => p.region)).size;
        this._sprosse("mensch.kultur.verstaendigung", 1, [{ wort: "antworten_pct", wert: (100 * G.antwort) / G.begegnet, richtung: "≥", soll: 90, einheit: "%" }, { wort: "gruss_form_trennbar_pct", wert: T == null ? null : 100 * T, richtung: "≥", soll: 80, einheit: "%" }], String(S.plan.seed >>> 0), { begegnet: G.begegnet, antwort: G.antwort, gezeigt: P.length, regionen, region: S.plan.region || null, zuordnung: "angenommen", schrittImGruss: G.schritt && G.schritt.length ? [...G.schritt].sort((x, y) => x - y)[G.schritt.length >> 1] : null, schrittBand: "schweigt", offen: "Quelle fehlt (Kendon & Ferber 1973 ohne Tempo-Zahl)" }); // prettier-ignore
    }
    // DAS ENDE DES GRUSSES: das Merkmal seiner Spur (koerper `grussMerkmal`) geht unter der Region seiner Siedlung in die Proben
    // der Welt (die letzten `grussProben`) — der Trenner (`grussTrenner`, der nächste Schwerpunkt ohne den Gruß selbst) ordnet
    // jeden gezeigten Gruß einer Region zu; die Zeile (`_bewohnerGruss`, je zehn Begegnungen) nennt seine Trefferquote über alle
    // gezeigten Grüße (null, solange die Welt keine zwei Regionen grüßen sah). Die Zuordnung Region → Geste ist ANGENOMMEN.
    _bewohnerGrussEnde(b) {
        const KC = window.__koerperCore;
        if (typeof KC.grussMerkmal !== "function") return AnazhRealm._kernPflichtBruch("koerper:grussMerkmal");
        const [S, spur, Gr] = [b.sied, b.gruss.spur, b.gruss];
        b.gruss = null;
        // (der Schritt im Gruß, `grussSchritt`: Tempo in der Neigung ÷ Tempo davor, je Gehendem — die letzten grussProben)
        if (Gr.v0 > 0.3 && Gr.vn) {
            const V = S.gruss.schritt || (S.gruss.schritt = []);
            V.push(Gr.vs / Gr.vn / Gr.v0);
            if (V.length > AnazhRealm.BEWOHNER.grussProben) V.shift();
        }
        const P = this._grussProben || (this._grussProben = []);
        P.push({ region: S.plan.region || "mitteleuropa", v: KC.grussMerkmal(spur) });
        if (P.length > AnazhRealm.BEWOHNER.grussProben) P.shift();
    }

    // DER REIZ (stand-lebt 2): der nächste bewegte Mensch bis `reizM` um b — Passant, Fahrer, der Spieler —, gehalten `reizS` (die
    // Fixation), solange er sich regt und im Kreis bleibt; dann wählt der Blick neu. Liefert ihn (mit `leib.position`) oder null.
    _bewohnerReiz(b, dt) {
        const BW = AnazhRealm.BEWOHNER;
        const g = b.leib;
        const R2 = BW.reizM * BW.reizM;
        const regt = (o) =>
            !!(o && o.leib && (o.spieler ? Math.abs(o.vx) + Math.abs(o.vz) > 0.1 : o.weg && !o.drinnen));
        const d2 = (o) => (o.leib.position.x - g.position.x) ** 2 + (o.leib.position.z - g.position.z) ** 2;
        b.reizUhr = (b.reizUhr || 0) + dt;
        // DER BLICK IM KREIS UND AN DER THEKE (menge `blickAuf`): wer an seinem Stand im Kreis steht, sieht den, der spricht (das Wort
        // wechselt je Redezug, die Uhr des Spiels ist allen dieselbe); der Kunde sieht den Händler hinter seiner Theke — der Passant
        // reizt beide nicht. Bis hier wandte jeder Kopf und Rumpf dem nächsten Bewegten zu: der Kreis sah auseinander
        const st = b.da ? b.ziel : null;
        const K = st && st.kreis;
        if (K || (st && st.theke != null)) {
            const L = (b.sied && b.sied.liste) || [];
            const amOrt = (o) => !!o && o !== b && o.leib && o.da && !o.weg && !o.drinnen;
            if (!K) {
                // (die Theke ist die Nummer der Bude, `platzAnziehung` — der Händler steht an ihr, wenn sein Ziel ihr Werk ist)
                const amStand = (o) =>
                    amOrt(o) && o.rolle === "haendler" && o.ziel === o.orte.werk && o.ziel.stand === st.theke;
                if (!amStand(b.reiz)) b.reiz = L.find(amStand) || null;
                return b.reiz;
            }
            // (wer des Kreises da steht, zählt der Takt einmal je Kreis — `wer` je Platz `k`; der Kreis selbst bleibt Datum der Liste)
            const t = Number.isFinite(this.state.spielZeit) ? this.state.spielZeit : 0;
            const KW = (this._kreisDa ||= new WeakMap());
            let R = KW.get(K);
            if (!R || R.t !== t) {
                KW.set(K, (R = { t, wer: new Map() }));
                for (const o of L) if (o === b || (amOrt(o) && o.ziel && o.ziel.kreis === K)) R.wer.set(o.ziel.k, o);
                R.da = [...R.wer.keys()].sort((x, y) => x - y);
            }
            const j = R.wer.get(st.k) === b ? AnazhRealm.Gesetz("menge:blickAuf")(st.k, R.da, t, K.u) : -1;
            return (b.reiz = j >= 0 ? R.wer.get(j) : null);
        }
        if (b.reiz && b.reizUhr < BW.reizS && regt(b.reiz) && d2(b.reiz) < R2) return b.reiz;
        b.reizUhr = 0;
        let best = null;
        let bd = R2;
        const sp = this._bewohnerSpieler;
        if (regt(sp) && d2(sp) < bd) [best, bd] = [sp, d2(sp)];
        for (const o of (b.sied && b.sied.liste) || [])
            if (o !== b && regt(o)) {
                const e = d2(o);
                if (e < bd) [best, bd] = [o, e];
            }
        return (b.reiz = best);
    }

    // DER ABSTAND ZUM SPIELER (mensch.K5, „die Erinnerung lenkt den Abstand"): dem Gehenden zwei Kapseln und der persönliche
    // Raum `spielerRaumM`, geweitet um die erinnerte Furcht seines Leibs — das EINE Furcht-Gesetz (`_kreaturFurchtErinnert`:
    // tetrapoda furchtErinnert über sein Gedächtnis, `fluchtJeFurcht` je Einheit), wie es Witterung und Flucht eines Tiers weitet;
    // dem Stehenden die Kapseln wie jedem Stehenden (wer in der Gasse steht, sperrt sie nicht).
    _bewohnerSpielerAbstand(b) {
        if (!(this._bewohnerSpieler && this._bewohnerSpieler.weg)) return 2 * AnazhRealm.PLAYER_WALL_RADIUS + 0.01;
        const furcht = Math.max(0, this._kreaturFurchtErinnert(b.leib));
        const raum = AnazhRealm.BEWOHNER.spielerRaumM * (1 + furcht * AnazhRealm._furchtGesetz().F.fluchtJeFurcht);
        return 2 * AnazhRealm.PLAYER_WALL_RADIUS + 0.01 + raum;
    }

    // WER BEEINFLUSST WIRD, TRÄGT DEN LEIB (bewohner20; Schöpfer 7.12.: „eine ferne person muss keine mögliche änderung erwägen,
    // lauft autonom, kommen wir in seine nähe … können wir seinen werdegang beeinflussen“): die Pose des Leibs auf der CPU
    // (`_animateHuman`, Kopf, Gruß, Blick auf den Reiz) trägt nur, wen etwas außer seiner Uhr bewegt — der Spieler auf
    // `begegnungM` plus seinem Weg `ausweichS` voraus (die Begegnung beginnt am Leib, `_bewohnerKopf`), wer ihm Platz macht, wer
    // grüßt, wer erschrak, wer ficht, wer einer Erzählung zuschaut. Jeder andere im Nah-Kreis geht, steht und sitzt im Satz seiner
    // Gestalt: dieselbe Pose aus dem gebackenen Band desselben Gesetzes (`_bewohnerGangPose`), je Instanz Phase, Gewicht und die
    // Zeile seines Stands. Bis hier trug jeder im Nah-Kreis über der Schwelle am Schirm einen Leib mit seiner Pose je Takt: am Markt
    // Daetert 5 Leiber ohne Einfluss, 56 Objekte und 257 874 Dreiecke in der Gruppe „bewohner“. Das Band: Cournoyer, GDC 2015
    // (Assassin's Creed Unity: bis 12 000 Agenten, ≈ 120 davon voll — rund 1 %, der Rest im Massen-Leib).
    _bewohnerBeeinflusst(S, b, spV) {
        if (b.gruss || (b.platz && b.platz === this._bewohnerSpieler)) return true;
        if ((this._hiebe && this._hiebe.has(b)) || (S.schreck && S.schreck.erschrak && S.schreck.erschrak.has(b)))
            return true;
        if (b.da && b.akt === "zuschauen" && S.erzaehlJetzt) return true;
        const BW = AnazhRealm.BEWOHNER;
        const r = BW.begegnungM + BW.begegnungHystM * (b.nah ? 2 : 1) + spV * BW.ausweichS;
        return Number.isFinite(b.d2) && b.d2 < r * r;
    }
    // TRÄGT DER GEHENDE DEN FUSS? (platz8, B3d der Schlange; koerper `wegFussSichtbar` über `wegFussGrund`): der Satz zeigt den Gehenden
    // auf seiner Zeile (`b.fp`, die Uhr wie `_bewohnerWegOrt`) oder — ohne Zeile, schon nah — an seiner Lage mit dem Gefälle seines
    // Grunds zwischen den Füßen (± `vorFuss` · H in der Blickrichtung); steht eine der vier Sohlen sichtbar neben dem Grund, wählt ihn die EINE Nah-Wahl, und `_gaitTick` setzt seinen Fuß
    // wie den des Spielers (`leibBeinQuer`). Der Preis bleibt der der Wahl (`nahLeiber`, `_leibPreis`). Bis hier ging jeder Gehende ohne
    // Begegnung im Satz: am Hang schwebte oder steckte sein Fuß, rig 0 von 305. Band: Prášák, Hoyet & O'Sullivan 2011, ab 21 mm sichtbar
    _bewohnerFussSichtbar(b, jetzt = this.state.spielZeit) {
        if (!b.weg || b.drinnen || !b.leib) return false;
        const K = window.__koerperCore;
        const fo = AnazhRealm.PLAYER_FOOT_OFFSET * (b.groesse || 1);
        const grund = (x, z) => this._leibGrund(x, z, b.sohleG) + fo;
        const F = b.fp;
        let Z, s;
        if (F && F.weg === b.weg && !b.nah) {
            Z = { x0: F.x0, y0: F.y0, z0: F.z0, ux: F.ux, uz: F.uz, g: F.gefaelle, L: F.L };
            s = AnazhRealm._wegS(AnazhRealm.WEG_ZAHLEN, F.t0, F.v, F.L, jetzt);
        } else {
            const p = b.leib.position;
            const [ux, uz] = [Math.sin(b.leib.rotation.y), Math.cos(b.leib.rotation.y)];
            const a = K.WEG_HANG.vorFuss * 1.75 * (b.groesse || 1);
            const g = (grund(p.x + ux * a, p.z + uz * a) - grund(p.x - ux * a, p.z - uz * a)) / (2 * a);
            Z = { x0: p.x - ux, y0: p.y - g, z0: p.z - uz, ux, uz, g, L: 2 };
            s = 1;
        }
        return K.wegFussSichtbar(K.wegFussGrund(Z, s, 1.75 * (b.groesse || 1), grund), !!b.nah);
    }

    // DER WEG ALS ZEILE (bewohner21; Schöpfer 7.12.: „eine ferne person muss keine mögliche änderung erwägen, lauft autonom … nur eine
    // bubble um uns einen einflussfaktor“): wer unbeeinflusst (`_bewohnerBeeinflusst`) ein gerades Stück seines Wegs geht, IST eine
    // Funktion der Welt-Uhr — Start, Richtung, Länge, Abgang, Tempo und Phase stehen in `b.fp`, seine Zeile im Satz trägt sie
    // (`_bewohnerSatzSchreiben`: die Matrix in der Mitte des Stücks, das Gefälle als Hub, `aWeg` · `aWegY`), der Stoff rechnet Ort und
    // Phase des Gangs aus der EINEN Uhr (`_wegS` im `_gangSatzKnoten`), die CPU dieselbe Funktion, wo sie einen Ort braucht
    // (`_bewohnerWegOrt`: das Raster, die Begegnung, der Leib am Wechsel — er übernimmt genau dort, in derselben Phase). Geschrieben
    // wird am Abgang und an der Biegung; dazwischen gehen weder `_bewohnerGehen` noch der Satz. DIE FREIGABE AM ABGANG (die
    // Flugsicherung: der Plan gilt, solange niemand ihn kreuzt): das Stück gilt nur, wenn der Satz es trägt, der Gang voll ist, der
    // Blick schon längs des Stücks liegt (die Biegung dreht die CPU, `wegWendeRad`), keine Fahrbahn es berührt (`_verkehrAufSpur` je
    // halben Meter), sein Grund in der Mitte auf der Geraden liegt (sonst halbiert es sich, `wegGrundM`) und kein anderer Draußen
    // ihm in Raum und Zeit näher kommt als zwei Kapseln (`_bewohnerWegFrei`) — sonst geht er den Schritt der CPU (Ausweichen,
    // Vorrang, Dichte, Aufholen). Bis hier ging jeder Gehende je fälligem Schritt `_bewohnerGehen` und schrieb seine Zeile neu: am
    // Markt Daetert 3 Schreiber und 3 Schritte je Takt für Unbeeinflusste. Band: Treuille, Cooper & Popović 2006 (Continuum Crowds
    // §5): die Entscheidung mit 2–5 Hz, das Bild rechnet die Zwischenbilder mit 24 fps. → ob er jetzt als Funktion geht
    _bewohnerWegAn(S, b, jetzt, spV) {
        const BW = AnazhRealm.BEWOHNER;
        const g = b.leib;
        const Z = S.satz;
        if (!g || !Z || !Z.weg || !Z.fertig || b.nah || b.drinnen || b.zugIn || b.amSteuer) return false;
        if (!b.weg || !(b.wi < b.weg.length) || b.gruss || b.platz || b.drehen != null) return false;
        if (S.schreck && ((S.schreck.schaut && S.schreck.schaut.has(b)) || S.schreck.erschrak.has(b))) return false;
        if (!(b._gaitW >= BW.wegGangW) || !(b._gait && b._gait.omega > 0) || !(b.tempoBand > 0)) return false;
        if (this._bewohnerBeeinflusst(S, b, spV)) return false;
        const [x0, z0, y0] = [g.position.x, g.position.z, g.position.y];
        const e = this._bewohnerLinie(b, x0, z0);
        let voll = Math.hypot(e.x - x0, e.z - z0);
        if (!(voll >= BW.wegMinM)) return false;
        const [ux, uz] = [(e.x - x0) / voll, (e.z - z0) / voll];
        const rot = Math.atan2(ux, uz);
        let dw = rot - g.rotation.y;
        dw -= Math.PI * 2 * Math.round(dw / (Math.PI * 2));
        if (Math.abs(dw) > BW.wegWendeRad) return false;
        const v = b.tempoTag > 0 ? b.tempoTag : b.tempo;
        if (!(v > 0)) return false;
        // DAS NEIN GILT, BIS SICH ETWAS ÄNDERT (bewohner23, Gebot 7 — die Kosten an der Änderung): fiel die Freigabe an Fahrbahn,
        // Grund oder Raum, fragt er erst wieder, wenn er `wegMinM` weiter ist, ein neuer Punkt seines Wegs zählt oder `wegNeinS`
        // verging; und vor dem Grund der billige Beweis (Lehre 25): ist das kürzeste Stück nicht frei, ist es keins (frei über T heißt
        // frei über jedes kürzere). Bis hier fragte jeder Gehende, dem sie fiel, nach JEDEM Schritt bis zu sechs Felder des Grunds
        // (`_koerperBodenUnter` ≈ 57 µs, `_bewohnerTritt`, `_bewohnerGrund`) und jeden Draußen: am Markt Daetert 4496 7.12. 0,8–1,0 ms je Bild
        const N0 = b.wegNein;
        if (N0 && N0.weg === b.weg && N0.wi === b.wi && jetzt - N0.t < BW.wegNeinS && (x0 - N0.x) ** 2 + (z0 - N0.z) ** 2 < BW.wegMinM ** 2) return false; // prettier-ignore
        const nein = () => ((b.wegNein = { weg: b.weg, wi: b.wi, t: jetzt, x: x0, z: z0 }), false);
        // (die Glieder der Freigabe beim Namen, bewohner28 — die Buch-Uhr `_leuteLap`: Freigabe, Grund, Rest)
        this._leuteLap("_bewohnerWegAn");
        const frei0 = this._bewohnerWegFrei(S, b, x0, z0, ux * v, uz * v, jetzt, BW.wegMinM / v);
        this._leuteLap("_bewohnerWegFrei");
        if (!frei0) return nein();
        const stueck = BW.wegStueckM * b.raumSkala * b.tiefe;
        // DAS STÜCK REICHT ÜBER DIE PUNKTE SEINER GERADEN (am Markt Daetert lag der nächste Punkt im Median 2,1 m voraus — ein Stück
        // je zwei Sekunden): geht er auf seinem Bein (`_bewohnerLinie` nennt den nächsten Punkt), zählt jeder folgende Punkt des Wegs,
        // der höchstens `wegGeradeM` neben der Geraden voraus liegt, zum Stück — er passiert ihn unterwegs (`ab`, `_bewohnerWegOrt`)
        const ab = [];
        if (e === b.weg[b.wi])
            for (let k = b.wi + 1; k < b.weg.length && voll < stueck; k++) {
                const q = b.weg[k];
                const t = (q.x - x0) * ux + (q.z - z0) * uz;
                if (q._um || !(t > voll) || Math.abs((q.x - x0) * uz - (q.z - z0) * ux) > BW.wegGeradeM) break;
                ab.push(voll);
                voll = t;
            }
        let L = Math.min(voll, stueck);
        // die Fahrbahn: am Abgang fragt er den Vorrang wie sein Schritt (`_verkehrVorrang`, dieselbe Raum-Zeit-Reservierung) —
        // wartet er oder räumt er, geht er den Schritt; unterwegs fragt `_bewohnerWegHaelt` je Takt dasselbe
        if (S.verkehr && this._verkehrVorrang(S, x0, z0, ux * v, uz * v, b)) return nein();
        // DER GRUND DER ZEILE (bewohner30): die Gerade der Sohle vom Abgang zum Ende liegt an JEDEM Meter des Stücks (`wegGrundJeM`)
        // höchstens `wegGrundM` neben dem Grund, wie der Leib dort stünde (die EINE Funktion `_leibGrund`) — sonst halbiert es sich.
        // Bis hier fragte die Zeile nur ihre Mitte: zwischen Abgang und Mitte lag jeder Buckel des Pflasters unter oder über der
        // Sohle, die der Stoff zeichnet, bis zum Ende des Stücks (6 m). Band: Recast — das Detail-Netz tastet den Grund je
        // `detailSampleDist` (≥ 0,9 wu) und hält seine Fläche binnen `detailSampleMaxError` am Höhenfeld; der Preis fällt je Stück,
        // nie je Bild.
        const fuss = AnazhRealm.PLAYER_FOOT_OFFSET * b.groesse;
        const grund = (s) => this._leibGrund(x0 + ux * s, z0 + uz * s, b.sohleG) + fuss;
        this._leuteLap("_bewohnerWegAn");
        let y1 = grund(L);
        for (let i = 0; ; i++) {
            const n = Math.ceil(L / BW.wegGrundJeM);
            let k = 1;
            while (k < n && Math.abs(grund((L * k) / n) - (y0 + ((y1 - y0) * k) / n)) <= BW.wegGrundM) k++;
            if (k >= n) break;
            if (i >= 2 || L / 2 < BW.wegMinM) return (this._leuteLap("_leibGrund"), nein());
            [L, y1] = [L / 2, grund(L / 2)];
        }
        this._leuteLap("_leibGrund");
        const frei = this._bewohnerWegFrei(S, b, x0, z0, ux * v, uz * v, jetzt, L / v);
        this._leuteLap("_bewohnerWegFrei");
        if (!frei) return nein();
        b.wegNein = null;
        g.rotation.y = rot;
        b.fp = {
            weg: b.weg,
            x0,
            y0,
            z0,
            ux,
            uz,
            L,
            v,
            g0: b.sohleG,
            t0: jetzt,
            ph0: b.walkPhase || 0,
            ab: ab.filter((s) => s < L), // (die Punkte, die er unterwegs passiert: Strecke ab dem Abgang)
            kRad: b._gait.omega / b.tempoBand, // (die Phase je Meter: `_bewohnerGangSchritt` tritt den Doppelschritt seines Bands)
            gefaelle: (y1 - y0) / L,
            mx: x0 + (ux * L) / 2,
            my: (y0 + y1) / 2,
            mz: z0 + (uz * L) / 2,
        };
        [b.vx, b.vz, b.tempoJetzt] = [ux * v, uz * v, v];
        return true;
    }
    // GEHT ER NOCH ALS FUNKTION? Derselbe Weg, kein Leib, draußen, unbeeinflusst, kein Schreck, kein Wagen, dem er weichen müsste
    // (`_verkehrVorrang` an seinem Ort, wie sein Schritt ihn fragte — der billige Filter ist die Fahrbahn vor ihm)
    _bewohnerWegHaelt(S, b, spV) {
        const F = b.fp;
        return (
            b.weg === F.weg &&
            !(S.verkehr && this._verkehrVorrang(S, b.leib.position.x, b.leib.position.z, F.ux * F.v, F.uz * F.v, b)) &&
            !b.nah &&
            !b.drinnen &&
            !b.gruss &&
            !b.platz &&
            !(S.schreck && ((S.schreck.schaut && S.schreck.schaut.has(b)) || S.schreck.erschrak.has(b))) &&
            !this._bewohnerBeeinflusst(S, b, spV)
        );
    }
    // SEIN ORT JETZT (dieselbe Funktion wie im Stoff, `_wegS`): Lage, Phase, der Rest seines Wegs; → die Strecke s auf dem Stück
    _bewohnerWegOrt(b, jetzt) {
        const F = b.fp;
        const g = b.leib;
        const s = AnazhRealm._wegS(AnazhRealm.WEG_ZAHLEN, F.t0, F.v, F.L, jetzt);
        const [x, z] = [F.x0 + F.ux * s, F.z0 + F.uz * s];
        g.position.set(x, F.y0 + F.gefaelle * s, z);
        [b.sohleY, b.sohleG] = [g.position.y, F.g0 + F.gefaelle * s]; // (die Sohle des Gesetzes geht dieselbe Gerade)
        b.walkPhase = F.ph0 + F.kRad * s;
        // (die Punkte seiner Geraden, die er passierte: erreicht wie im Schritt, `_bewohnerErreicht`)
        // (ein Stück, das vor einem Tausch ohne `ab` abging, passiert keinen)
        while (F.ab && F.ab.length && s >= F.ab[0] && b.weg === F.weg && b.wi < b.weg.length) {
            F.ab.shift();
            this._bewohnerErreicht(b);
        }
        const q = b.weg[b.wi];
        if (q && b.wegRestAb) {
            const r = Math.hypot(q.x - x, q.z - z) + b.wegRestAb[b.wi];
            if (Number.isFinite(b.wegRest)) b.gegangen = (b.gegangen || 0) + b.wegRest - r;
            b.wegRest = r;
        }
        return s;
    }
    // DAS STÜCK ENDET (die Biegung, ein Einfluss, die Ruhe): er steht, wo die Uhr ihn hinstellt, und geht von dort als Schritt der CPU;
    // → die Zeit jenseits seines Endes (s)
    _bewohnerWegAb(b, jetzt) {
        const F = b.fp;
        if (!F) return 0;
        b.versatzWer = "zeile";
        if (b.weg === F.weg) this._bewohnerWegOrt(b, jetzt);
        b.fp = null;
        return Math.max(0, jetzt - F.t0 - F.L / F.v);
    }
    // DIE FREIGABE (die Flugsicherung, `_bewohnerWegAn`): geht er ab (x0, z0) mit (vx, vz) über T Sekunden ab `jetzt`, kommt ihm kein
    // anderer Draußen näher als zwei Kapseln und `wegFreiM`? Der andere geht sein Stück (`fp`), sonst sein Tempo (`vx`, `vz`) über
    // dieselbe Zeit, wer steht, steht; endet sein Stück vorher, steht er an dessen Ende. DIE NACHBARN AUS DEM RASTER (bewohner28,
    // Gebot 7): gefragt wird nur, wer in den Zellen seines Rasters (`S.raster`, `rasterM`) liegt, die ihn in T erreichen können —
    // das Gesetz ist koerper `wegFrei` (die Reichweite mit dem schnellsten Tempo draußen der zwei letzten Takte, `S.wegVmax`, und je
    // Paar der kleinste Abstand zweier gerader Bewegungen); der Wirt legt nur die Lage des anderen. Der Leib des Wagens
    // (`_verkehrImRaster`) ist kein Bewohner der Liste: ihn fragt die Fahrbahn (`_verkehrVorrang`). Bis hier ging JEDE Freigabe
    // zweimal über alle 687 der Liste: am Markt Daetert 4496 7.12. `_bewohnerWegFrei` 1,94 ms um 13,9 Uhr, 11,94 ms um 18,1 Uhr.
    _bewohnerWegFrei(S, b, x0, z0, vx, vz, jetzt, T) {
        const r = 2 * AnazhRealm.PLAYER_WALL_RADIUS + AnazhRealm.BEWOHNER.wegFreiM;
        const lage = (o, L) => {
            const go = o.leib;
            if (o === b || S.liste[o.nr] !== o || !go || o.drinnen || o.amSteuer || o.ruht === "fern") return false;
            const F = o.fp;
            if (F) {
                const s = AnazhRealm._wegS(AnazhRealm.WEG_ZAHLEN, F.t0, F.v, F.L, jetzt);
                [L[0], L[1], L[2], L[3], L[4]] = [F.x0 + F.ux * s, F.z0 + F.uz * s, F.ux * F.v, F.uz * F.v, (F.L - s) / F.v];
            } else [L[0], L[1], L[2], L[3], L[4]] = [go.position.x, go.position.z, o.weg ? o.vx || 0 : 0, o.weg ? o.vz || 0 : 0, T]; // prettier-ignore
            return true;
        };
        return window.__koerperCore.wegFrei(x0, z0, vx, vz, T, r, S.wegVmax ?? 3, AnazhRealm.BEWOHNER.rasterM, (k) => S.raster.get(k), lage); // prettier-ignore
    }

    // DIE ZEUGEN (mensch.K5): die Tat des Spielers am Ort o (`damageCreature` an einem Wesen) hört jeder Bewohner draußen auf
    // `zeugeM` — DER ORT ERINNERT (siedlung.K4 Staffel 2): hörte sie einer, trägt das Gedächtnis seines Orts sie als Akte
    // (`settlementCells[k].akten`, die Uhr der Welt, die letzten `WACHSTUM.aktenMax`), ihre Furcht bremst sein Wachstum (fachwerk
    // `wachstum`). DER SCHRECK WANDERT (kollektiv#2, koerper SCHRECK_GESETZ): erschrecken lässt die Tat nur, wer sie sieht — wer in
    // ihrer Gefahr-Distanz steht (`_bewohnerSchreckSieht`); jeder andere erst, wenn er einen Fliehenden in ihr sieht
    // (`_bewohnerSchreckTakt`, je nach seiner Reaktionszeit); wer sie nur hört (`schreckHoerweite`), bleibt stehen und schaut
    // (`schaut`). Bis hier erinnerte jeder auf zeugeM die Tat im Takt der Tat und wich im selben: an stadt-voll die Front
    // 51,72 m/s, die Flucht 0,777 (die Station kollektiv#2).
    _bewohnerZeuge(o) {
        const R2 = AnazhRealm.BEWOHNER.zeugeM ** 2;
        const KC = window.__koerperCore;
        const g2 = this._bewohnerSchreckSieht() ** 2;
        const h2 = KC.schreckHoerweite(1) ** 2;
        const cells = (this.state.worldMeta || {}).settlementCells || {};
        for (const S of (this._bewohnerSiedlungen || new Map()).values()) {
            const frist = new Map();
            const schaut = new Set();
            const wachen = [];
            let sah = false;
            for (const b of S.liste || []) {
                if (!b.leib || b.drinnen) continue;
                const d2 = (b.leib.position.x - o.x) ** 2 + (b.leib.position.z - o.z) ** 2;
                if (d2 < R2) sah = true;
                if (b.waffe && d2 < R2) wachen.push({ b, d0: Math.sqrt(d2) });
                // DIE WACHE ANTWORTET AUF JEDE TAT, DIE SIE BEZEUGT (Meisterkarte 2 mensch.macht.recht#1): wer die Waffe der Wache
                // trägt, erhält auf `zeugeM` seine Frist wie der, der die Tat sieht — der Schreck lässt ihn nahen (`_bewohnerNahen`),
                // nicht weichen. Bis hier schaute die Wache jenseits `gefahrM` (7,6 m) nur: an stadt-voll 0 Antworten der Wache
                if (d2 < g2 || (b.waffe && d2 < R2)) frist.set(b, KC.schreckZeit(b.same));
                else if (d2 < h2) schaut.add(b);
            }
            // (die Tat in Sicht der Wache: ihr Urteil fällt `fensterS` später, `_rechtAntwortTakt`)
            if (wachen.length) (S.rechtTaten || (S.rechtTaten = [])).push({ t0: this.state.spielZeit, o: { x: o.x, z: o.z }, wachen }); // prettier-ignore
            if (!sah && !schaut.size) continue;
            S.schreck = {
                o: { x: o.x, z: o.z },
                uhr: 0,
                frist,
                schaut,
                erschrak: new Map(),
                quellen: [],
                belegt: null,
            };
            this._bewohnerStreifeRuft(S, o);
            if (!sah) continue;
            const c = cells[S.key];
            if (!c || !c.wachs) continue;
            c.akten = (c.akten || []).concat([{ t: this.state.spielZeit, type: "gewalt" }]);
            c.akten.splice(0, c.akten.length - globalThis.__fachwerkCore.WACHSTUM.aktenMax);
        }
    }
    // DIE STREIFE ANTWORTET (Meisterkarte 2 mensch.macht.megastadt#1): die Tat am Ort o ruft die Wache des Viertels — die Welt
    // führt sie in `S.streife` (je Wächter sein Posten, der Pfad seiner Runde und ihr Weg `streifeM` über das Netz, `_bewohnerListe`;
    // je Antwort der Weg `wegM`, die Dauer `dauerS` und `imSicht`). Jeder Wächter im Dienst (die Stunden seines Werks, koerper
    // TAGES_GESETZ.rollen · versatzH) steht auf seiner Runde am Punkt, der ihm am nächsten liegt; sein Weg zur Tat ist der über das
    // Netz (tetrapoda `wegLaengen` vom Knoten der Tat), seine Dauer die Reaktion (koerper `schreckZeit`) und der Weg in seinem
    // Schritt. Er SIEHT die Tat, wenn ein Punkt seiner Runde binnen `sichtM` ohne Wand vor ihr liegt. Es antwortet, wer sie sieht,
    // sonst wer sie gerufen am schnellsten erreicht — steht sein Leib draußen, trägt der Schreck seine Frist (`_bewohnerSchreckTakt`
    // → `_bewohnerNahen`), und er geht den Weg selbst. Bis hier nahte nur, wer die Tat selbst binnen gefahrM sah (`_bewohnerZeuge`):
    // die Runde rief keiner.
    _bewohnerStreifeRuft(S, o) {
        const W = S.streife;
        const NG = S.netzGrund;
        if (!W || !W.waechter.length || !NG) return null;
        const [KC, TC] = [window.__koerperCore, globalThis.__tetrapodaCore];
        const WL = AnazhRealm.LEBENSLAUF.wache;
        const A = WL.antwort;
        const ao = this._bewohnerTuerAm(NG, { x: o.x, z: o.z });
        if (!ao) return null;
        const vonO = TC.wegLaengen(NG.knoten.length, NG.kanten, ao.i);
        const tg = this.state.timeOfDay;
        const stunde = ((((Number.isFinite(tg) ? tg : 0.5) % 1) + 1) % 1) * 24;
        let wahl = null;
        for (const w of W.waechter) {
            const b = w.b;
            if (!WL.rollen.includes(b.rolle)) continue;
            const R = KC.TAGES_GESETZ.rollen[b.rolle];
            const h = (((stunde - (R.versatzH || 0)) % 24) + 24) % 24;
            // (wer nicht im Dienst ist, ruht — der Wächter bei Nacht, die Nachtwache am Tag)
            if (!(h >= R.werk[0] && h < R.werk[1])) continue;
            const p = b.leib && !b.drinnen ? b.leib.position : w.posten;
            let [q, dq] = [null, Infinity];
            let imSicht = false;
            for (const P of w.pfad) {
                const d = Math.hypot(P.x - p.x, P.z - p.z);
                if (d < dq) [q, dq] = [P, d];
                if (!imSicht && Math.hypot(P.x - o.x, P.z - o.z) <= A.sichtM && !this._bewohnerWand(P, o))
                    imSicht = true;
            }
            const a = this._bewohnerTuerAm(NG, q);
            const wegM = a ? a.d + vonO[a.i] + ao.d : Infinity;
            if (!Number.isFinite(wegM)) continue;
            const dauerS = KC.schreckZeit(b.same) + wegM / (b.tempo > 0 ? b.tempo : A.schrittMs);
            if (!wahl || imSicht > wahl.imSicht || (imSicht === wahl.imSicht && dauerS < wahl.dauerS)) wahl = { b, wegM, dauerS, imSicht }; // prettier-ignore
        }
        if (!wahl) return null;
        const { b, wegM, dauerS, imSicht } = wahl;
        W.antworten.push({ ort: { x: o.x, z: o.z }, wer: b.seed, wegM, dauerS, imSicht, ab: this.state.spielZeit });
        W.antworten.splice(0, W.antworten.length - A.merkN);
        const K = S.schreck;
        if (K && b.leib && !b.drinnen && !K.frist.has(b) && !K.erschrak.has(b))
            K.frist.set(b, K.uhr + KC.schreckZeit(b.same));
        return wahl;
    }
    // DIE ANTWORT DER WACHE IM BUCH (Meisterkarte 2 mensch.macht.recht S1 „Regelbruch in Sicht → Antwort ≥ 0,8 von 20“): jede Tat,
    // die eine Wache draußen binnen `zeugeM` bezeugte (`_bewohnerZeuge`), wird `fensterS` später geurteilt — geantwortet hat sie, wenn
    // eine dieser Wachen der Tat um `nahM` näher steht als bei der Tat (sie naht, `_bewohnerNahen`; wer weicht oder steht, antwortet
    // nicht). Das Buch des Orts hält die letzten `buchN` Taten; die Zeile nennt den Anteil der beantworteten, unter `buchN` Taten
    // schweigt sie beim Namen (das Buch zählt 20 Regelbrüche).
    _rechtAntwortTakt(S) {
        const A = AnazhRealm.LEBENSLAUF.wache.antwort;
        const jetzt = this.state.spielZeit;
        const reif = S.rechtTaten.filter((T) => jetzt - T.t0 >= A.fensterS);
        if (!reif.length) return;
        S.rechtTaten = S.rechtTaten.filter((T) => jetzt - T.t0 < A.fensterS);
        const buch = S.rechtBuch || (S.rechtBuch = []);
        for (const T of reif) {
            const nah = T.wachen.filter(({ b, d0 }) => b.leib && !b.drinnen && Math.hypot(b.leib.position.x - T.o.x, b.leib.position.z - T.o.z) <= d0 - A.nahM); // prettier-ignore
            buch.push({ wachen: T.wachen.length, nah: nah.length });
        }
        buch.splice(0, buch.length - A.buchN);
        const ja = buch.filter((x) => x.nah > 0).length;
        const still =
            buch.length < A.buchN ? buch.length + " von " + A.buchN + " Regelbrüchen in Sicht der Wache" : null;
        this._sprosse("mensch.macht.recht", 1, [{ wort: "regelbruch_sicht_antwort", wert: ja / buch.length, richtung: "≥", soll: 0.8, einheit: "zahl" }], S.plan ? String(S.plan.seed >>> 0) : S.key, { taten: buch.length, beantwortet: ja, wachenInSicht: buch.reduce((n, x) => n + x.wachen, 0), fensterS: A.fensterS }, undefined, still); // prettier-ignore
    }
    // die Distanz, in der einer die Gefahr sieht — die Tat und jeden, der sichtbar vor ihr flieht (koerper SCHRECK_GESETZ.gefahrM)
    _bewohnerSchreckSieht() {
        return window.__koerperCore.SCHRECK_GESETZ.gefahrM;
    }
    // DER SCHRECK IM TAKT (kollektiv#2): die Uhr des Schrecks läuft mit dem Takt der Bewohner (dt); wessen Frist um ist, erschrickt —
    // er erinnert die Gewalt (das EINE Gedächtnis, `_creatureRemember`), die Wache naht (`_bewohnerNahen`), jeder andere weicht
    // (`_bewohnerWeichen`); wer `fortM` von seinem Stand beim Schreck fort ist, flieht sichtbar und ist selbst die Gefahr: jeder
    // draußen, der den Schrei hört (`schreckHoerweite` der Erschrockenen, er wächst mit ihnen), und der die Tat oder einen Fliehenden
    // binnen gefahrM sieht, erhält seine Frist (koerper `schreckZeit`); wer hört und keine Frist hat, schaut. Der Erschrockene läuft
    // zuerst gerade fort (`fort`: die Richtung von der Tat weg, bis er gefahrM weiter steht), wo die Linie frei ist.
    // Steht keine Frist mehr offen und flieht keiner mehr an, endet der Schreck (nach `reaktS` + `streuS` je ein Takt ohne Neues).
    _bewohnerSchreckTakt(S, dt, stunde) {
        const K = S.schreck;
        const KC = window.__koerperCore;
        const G = KC.SCHRECK_GESETZ;
        const R2 = KC.schreckHoerweite(1 + K.erschrak.size) ** 2;
        const g2 = this._bewohnerSchreckSieht() ** 2;
        const o = K.o;
        K.uhr += Math.max(0, dt || 0);
        const d2 = (p, q) => (p.x - q.x) ** 2 + (p.z - q.z) ** 2;
        let anlauf = false;
        for (const [b, e] of K.erschrak) {
            if (e.gefahr || e.wache || !b.leib) continue;
            if (d2(b.leib.position, e) >= G.fortM ** 2) [e.gefahr, K.quellen] = [true, K.quellen.concat([b])];
            else if (K.uhr - e.ab < G.reaktS + 2 * G.streuS) anlauf = true;
        }
        for (const b of S.liste) {
            if (!b.leib || b.drinnen || K.frist.has(b) || K.erschrak.has(b)) continue;
            const p = b.leib.position;
            if (d2(p, o) >= R2) continue;
            K.schaut.add(b);
            if (d2(p, o) < g2 || K.quellen.some((q) => q.leib && !q.drinnen && d2(p, q.leib.position) < g2))
                K.frist.set(b, K.uhr + KC.schreckZeit(b.same));
        }
        for (const [b, t] of K.frist) {
            if (t > K.uhr) continue;
            K.frist.delete(b);
            K.schaut.delete(b);
            if (!b.leib || b.drinnen) continue;
            // (die Wache, die ihre Ankunft noch stellt — `ankunft`, unter der Frist des Takts —, naht, sobald sie steht: ihre Frist
            // rückt um `reaktS`. Bis hier schied sie als „erschrocken“ aus, ohne je zu nahen: an stadt-voll die erste Tat nach dem
            // Sprung der Uhr, Wächter 7:33:4 7,7 m neben ihr)
            if (b.waffe && b.ankunft) {
                K.frist.set(b, K.uhr + G.reaktS);
                continue;
            }
            const [px, pz] = [b.leib.position.x, b.leib.position.z];
            const d = Math.hypot(px - o.x, pz - o.z) || 1;
            // der Fortlauf: gerade von der Tat weg über freies Land, sonst wie das Tier ±0,5, ±1 rad daneben (`_bewohnerWeichen`) —
            // bis hier lief nur, wessen gerade Linie frei war; wem ein Haus im Rücken stand, ging seinen Weg: 0,5–3,5 s bis 0,5 m fort
            let fort = null;
            for (const w of b.waffe ? [] : [0, 0.5, -0.5, 1, -1]) {
                const [ux, uz] = [((px - o.x) * Math.cos(w) - (pz - o.z) * Math.sin(w)) / d, ((px - o.x) * Math.sin(w) + (pz - o.z) * Math.cos(w)) / d]; // prettier-ignore
                const q = { x: px + ux * G.gefahrM, z: pz + uz * G.gefahrM };
                if (
                    this._landAt(q.x, q.z) &&
                    !["haus", "bau"].includes(this._imGrundriss(q.x, q.z, 0.5)) &&
                    !this._bewohnerWand({ x: px, z: pz }, q)
                ) {
                    // prettier-ignore
                    fort = { ux, uz, x: px, z: pz };
                    break;
                }
            }
            K.erschrak.set(b, { x: px, z: pz, ab: K.uhr, gefahr: false, wache: !!b.waffe, fort });
            this._creatureRemember(b.leib, "gewalt", { von: "spieler" });
            if (b.waffe) {
                this._bewohnerNahen(S, b, o, stunde); // die Wache flieht nicht, sie naht
                continue;
            }
            K.belegt = K.belegt || new Set(S.liste.map((x) => x.ziel));
            this._bewohnerWeichen(S, b, o, stunde, K.belegt);
            anlauf = true;
        }
        if (!K.frist.size && !anlauf) S.schreck = null;
    }
    // DER ZEUGE WEICHT (kollektiv#1, w28-zeugen-weichen): wer die Tat am Ort o sah und sie fürchtet (`_kreaturFurchtErinnert` > 0),
    // verlässt ihren Kreis — die Flucht aus zweiter Hand des EINEN Furcht-Gesetzes (tetrapoda `fluchtRadius`, B = die Tat und `zeugeM`).
    // Sein Soll (`_bewohnerSoll`) nennt bis zur Wende seines Tags den nächsten freien Stand jenseits des Kreises (`belegt`), dessen Weg
    // (`_bewohnerStrecke`) ihn nie näher an die Tat führt, als er steht — die Seite urteilt allein der Weg; führt jeder an ihr vorbei,
    // flieht er wie das Tier gerade fort über freies Land an den Kreis (±0,5, ±1 rad). Bis hier filterte die gerade Linie vorab, und
    // feld #617311 am Dorfrand (sein Anschluss 4,2 m neben der Tat) blieb stehen (gate:kreatur-takt begegnung, fort 0). Am Steuer bleibt er.
    _bewohnerWeichen(S, b, o, stunde, belegt) {
        if (b.amSteuer || b.ankunft || !b.ziel || !(this._kreaturFurchtErinnert(b.leib) > 0)) return false;
        b.weichen = null;
        const W = this._bewohnerWeichOrt(S, b, o, stunde, belegt);
        if (!W) return false;
        const { ort, soll } = W;
        const bis = this._bewohnerWende(b, stunde, stunde + 24);
        b.weichen = { ort, plan: soll.ziel, ab: stunde, dauer: bis === null ? 24 : bis - stunde };
        belegt.add(ort);
        this._bewohnerUhrNach(S, b);
        this._bewohnerZiel(b, stunde, true);
        this._bewohnerWecken(S, b);
        return true;
    }

    // DIE WACHE NAHT (mensch.macht.recht#1, bewohner-satz): wer die Waffe der Wache trägt (`b.waffe`, der Lebenslauf), flieht die Tat
    // am Ort o nicht — er geht zu ihr (Statute of Winchester 1285: die Wache hält den Fremden an). Sein Soll nennt bis zur Wende
    // seines Plans den Punkt `wache.nahM` vor der Tat auf seiner Seite, über Land ohne Grundriss und Wand — dieselbe Mechanik wie
    // das Weichen (`b.weichen`, gelesen von `_bewohnerSoll`). Bis hier wich die Wache wie jeder Zeuge. Am Steuer bleibt er.
    // DIE TAT ENDET IM HIEB (rollen-des-tages, Meisterkarte 2 mensch.macht.krieg#1; koerper SPIEL_GESETZ.arten.hieb): die Wache naht
    // dem TÄTER — dem Spieler, der schlug —, bis sie ihm die Länge der Klinge gegenüber steht (`abstandM`, der Akt „hieb“, ihr Gegner
    // der Spieler), und stellt ihn zum Zweikampf (`_bewohnerHiebTakt`). Bis hier trat sie 1,5 m vor den Ort der Tat und hielt: kein
    // Gegner, kein Hieb — 0 Bewaffnete im Zweikampf.
    _bewohnerNahen(S, b, o, stunde) {
        if (b.amSteuer || b.ankunft || !b.ziel) return false;
        const p = b.leib.position;
        const t = this.state.playerMesh.position;
        const H = window.__koerperCore.SPIEL_GESETZ.arten.hieb;
        const d = Math.hypot(p.x - t.x, p.z - t.z) || 1;
        const q = { x: t.x + ((p.x - t.x) / d) * H.abstandM, z: t.z + ((p.z - t.z) / d) * H.abstandM, blick: Math.atan2(t.x - p.x, t.z - p.z), gegner: "spieler" }; // prettier-ignore
        // (sein Weg zum Täter ist der über das Netz — `_bewohnerZiel` plant ihn wie jeden —, nie die gerade Linie: die Streife ruft den
        // Wächter über seinen Weg `wegM`, `_bewohnerStreifeRuft`. Bis hier verlangte die Wache die freie Linie zum Täter wie der
        // Fliehende: an stadt-voll stand Wächter 7:33:4 27 m vom Täter hinter einer Hauswand, gerufen über 55,5 m, und nahte nie)
        if (!this._landAt(q.x, q.z) || ["haus", "bau"].includes(this._imGrundriss(q.x, q.z, 0.5))) return false; // prettier-ignore
        b.weichen = null;
        const soll = this._bewohnerSoll(b, stunde);
        if (soll.drinnen) return false;
        const bis = this._bewohnerWende(b, stunde, stunde + 24);
        b.weichen = { ort: q, plan: soll.ziel, ab: stunde, dauer: bis === null ? 24 : bis - stunde, akt: "hieb" };
        (this._hiebe || (this._hiebe = new Map())).set(b, { S, K: null, t0: null, i: 0, treffer: [0, 0], ort: { x: t.x, z: t.z } }); // prettier-ignore
        this._bewohnerUhrNach(S, b);
        this._bewohnerZiel(b, stunde, true);
        this._bewohnerWecken(S, b);
        return true;
    }
    // DER ZWEIKAMPF DER WACHE (koerper `spielKampf` „hieb“ — der EINE Zweikampf des Kerns, Bradley–Terry, die Deckung hält): steht die
    // nahende Wache dem Täter auf die Länge der Klinge gegenüber, rechnet der Kern den Kampf aus ihrer beider Leistung
    // (`spielLeistung` des Leibs: die Kraft seines Könnens, seine Übung im Kampf — der Spieler mit dem Leib seiner Gestalt,
    // `leibKoennen`, und der Übung 1, ANGENOMMEN), je `zugS` Sekunden ein Zug im Wechsel. DIE FOLGE: ein Treffer der Wache nimmt
    // dem Spieler Leben (`damagePlayer`, der Schaden der Klinge des Arena-Gesetzes `_kampfRohSchaden` aus der Kraft der Wache, an der Lage des Zugs), ein
    // Treffer des Spielers trifft die Wache ins Gedächtnis der Gewalt (`_creatureRemember`, das EINE Furcht-Gesetz); trägt einer
    // `bis` Treffer, endet der Kampf und die Wache geht in ihren Tag zurück. Weicht die Wache (ihr Akt ist kein Hieb mehr) oder ist
    // der Täter fort, fällt der Kampf ungeschlagen. Jeder Gang reist als Akte in die Siedlung (`S.hiebe`: Treffer, Antwort, Deckung, Lagen).
    _bewohnerHiebTakt() {
        const KC = window.__koerperCore;
        const H = KC.SPIEL_GESETZ.arten.hieb;
        const t = this.state.playerMesh.position;
        const jetzt = this.state.spielZeit;
        const tg = this.state.timeOfDay;
        const stunde = ((((Number.isFinite(tg) ? tg : 0.5) % 1) + 1) % 1) * 24;
        // die Wache geht in ihren Tag zurück (der Kampf endet, oder der Täter ist fort)
        const heim = (b, S) => {
            this._hiebe.delete(b);
            b.weichen = null;
            this._bewohnerUhrNach(S, b);
            this._bewohnerZiel(b, stunde, true);
            this._bewohnerWecken(S, b);
        };
        for (const [b, F] of this._hiebe) {
            const L = b.leib;
            const d = L ? Math.hypot(L.position.x - t.x, L.position.z - t.z) : Infinity;
            // DER TÄTER IST FORT (mensch.macht.recht#1): steht er weiter als `zeugeM` von dem Ort, an dem die Wache ihn stellen ging
            // (`F.ort`, `_bewohnerNahen`), fällt der Kampf ungeschlagen — ehe er begann wie in ihm —, und die Wache kehrt in ihren Tag
            // zurück wie nach dem Kampf. Bis hier fiel nur der Kampf, der noch nicht begann, und ihr Hieb-Ziel (`weichen`) hielt bis zur
            // Wende ihres Plans; der begonnene focht weiter, 200 m vom Täter: an stadt-voll stand die Wache nach der ersten Tat am Ort
            // des Täters, und jede weitere Tat traf sie dort — sie konnte nicht mehr nahen. (Der Abstand der Wache selbst urteilt nie:
            // die Streife ruft sie über ihren Weg von jenseits `zeugeM`, `_bewohnerStreifeRuft`)
            const fort = F.ort ? Math.hypot(t.x - F.ort.x, t.z - F.ort.z) > AnazhRealm.BEWOHNER.zeugeM : !(d <= AnazhRealm.BEWOHNER.zeugeM); // prettier-ignore
            if ((F.K || b.akt === "hieb") && fort) {
                heim(b, F.S);
                continue;
            }
            if (!F.K) {
                if (b.akt !== "hieb") this._hiebe.delete(b);
                if (b.akt !== "hieb" || !(d <= H.abstandM + 0.5)) continue;
                const tag = Math.floor(this._weltTag());
                const kP = KC.leibKoennen(Object.assign({}, KC.START_PARAMS, this._koerperStudioDials() || {})).kraft;
                const sa = KC.spielLeistung("ringen", { same: b.same, beinM: 0, kraft: b.koennen.kraft, kampf: b.uebung.kampf.koennen }, tag); // prettier-ignore
                const sb = KC.spielLeistung("ringen", { same: 0, beinM: 0, kraft: kP, kampf: 1 }, tag);
                F.K = KC.spielKampf({ s: sa, u: b.uebung.kampf.koennen }, { s: sb, u: 1 }, (b.same ^ Math.imul(tag, 0x9e3779b1)) >>> 0, "hieb"); // prettier-ignore
                F.t0 = jetzt;
            }
            while (F.i < F.K.zuege.length && jetzt >= F.t0 + (F.i + 1) * H.zugS) {
                const z = F.K.zuege[F.i++];
                if (!z.treffer) continue;
                F.treffer[z.an]++;
                if (z.an === 0)
                    this.damagePlayer(this._kampfRohSchaden(null, z.lage, this._kampfStats().damage * b.koennen.kraft), "hieb"); // prettier-ignore
                else if (L) this._creatureRemember(L, "gewalt", { von: "spieler" });
            }
            if (F.i < F.K.zuege.length) continue;
            const Z = F.K.zuege;
            // (der Getroffene antwortet: der Zug nach einem Treffer ist der seine — gezählt je Treffer vor dem letzten Zug)
            const antwort = Z.filter((z, k) => z.treffer && k + 1 < Z.length && Z[k + 1].an !== z.an).length;
            const vorLetztem = Z.filter((z, k) => z.treffer && k + 1 < Z.length).length;
            (F.S.hiebe || (F.S.hiebe = [])).push({ zuege: Z.length, treffer: F.treffer, sieger: F.K.sieger, antwort, vorLetztem, durchDeckung: Z.filter((z) => z.gelesen && z.treffer).length, lagen: Z.filter((z) => z.treffer).map((z) => z.lage) }); // prettier-ignore
            heim(b, F.S);
        }
    }
    // DIE BEUTE DES JÄGERS (rollen-des-tages, Meisterkarte 2 mensch.nahrung.tier#2; koerper `tagesBeute`): verlässt der Jäger die
    // Jagd, nennt der Kern aus Same und Tag, ob er Beute heimbringt — dann jagt er am Revier (`_wildJagd`, die EINE Buchung: der
    // EINE Leser des Bestands `_bestandArt` und der EINE Ausgang `_bestandAus`, die Beute des Gaus) und legt das Fleisch in den Halter seines Werks (koerper `bestandGib`,
    // BESTAND_GESETZ.herstellung.jaeger) — der Wagen trägt es zum Markt. Steht kein Kopf im Revier oder hat der Gau nicht
    // geantwortet, geht er leer heim; je Tag einmal, gezählt in der Siedlung (`S.jagd`).
    _bewohnerBeute(b, stunde) {
        const KC = window.__koerperCore;
        const tag = Math.floor(this._weltTag());
        const w = b.orte.werk;
        if (b.beuteTag === tag || !w) return;
        b.beuteTag = tag;
        const J = b.sied.jagd || (b.sied.jagd = { jagden: 0, beute: 0, leer: 0, ohneAntwort: 0 });
        J.jagden++;
        if (!KC.tagesBeute(b.same, tag, "jagd")) return void J.leer++;
        const jagd = this._wildJagd(w.x, w.z);
        if (!jagd) return void J.ohneAntwort++;
        if (!jagd.tier) return void J.leer++;
        J.beute++;
        if (b.bestand) KC.bestandGib(b.bestand, KC.BESTAND_GESETZ.herstellung.jaeger.ware, 1, stunde);
    }

    // DAS SPIEL DES ABENDS (koerper SPIEL_GESETZ, Meisterkarte 2 mensch.sport.regeln#1 · mannschaft#1 · arena#1 · geistspiel#1): je
    // Tag der Welt EIN Programm für den Platz der Siedlung (`_spielProgramm`), je Takt der Punkt des Geschehens seiner Stunde
    // (koerper `spielGeschehen`, in der Welt: `S.spielJetzt`) — der Kopf des Zuschauers folgt ihm (`_bewohnerKopf`). Der Wirt
    // rechnet keine Regel: Teilnehmer, Gänge, Sieger und Stände sind das Gesetz des Kerns, er stellt sie auf den Boden.
    _spielTag(S, stunde) {
        const KC = window.__koerperCore;
        if (!KC || typeof KC.spielProgramm !== "function") return AnazhRealm._kernPflichtBruch("koerper:spielProgramm");
        const tag = Math.floor(this._weltTag());
        const lap = (n) => this._leuteLap(n); // (die Teile des Abends beim Namen der Buch-Uhr: der Stocker und der Kennwert der Leute nennen sie, menge3)
        lap("_festTakt");
        this._tagesWocheTakt(S); // DIE WOCHE (koerper TAGES_GESETZ.woche): der Tag der Welt in jedem Plan, vor dem Programm des Abends
        lap("_tagesWocheTakt");
        // DER TAG DER FLUR (`_flurTag`): je Tag des Ackerjahrs (phyto `ackerTage`, die EINE Uhr des Jahrs `seasonPhase`)
        const PC = globalThis.__phytoCore;
        const jt = this._gelaende().ort.klimaHeute.jahrTage;
        const ft = Math.floor(PC.ackerTage(this.state.seasonPhase || 0, jt));
        if (S.flurTage !== ft || S.flurListe !== S.liste) {
            [S.flurTage, S.flurListe] = [ft, S.liste];
            this._flurTag(S, ft, jt);
        }
        lap("_flurTag");
        this._flurSchnittMessen(S, stunde);
        lap("_flurSchnittMessen");
        this._mahlFeldMessen(S);
        lap("_mahlFeldMessen");
        this._dichteSprosse(S);
        lap("_dichteSprosse");
        this._bevoelkerungStichprobe(S, stunde); // (die Menge am Ort ihres Plans, je Stunde der Welt)
        lap("_bevoelkerungStichprobe");
        const sek = this._bewohnerStundeSek();
        this._spielEloTakt(S, tag, sek); // (das Buch bis gestern vor dem Programm von heute: es paart dessen Tische)
        lap("_spielEloTakt");
        // (das Programm ist ein Gedächtnis unter dem Schlüssel seiner Glieder, platz4 — ein Programm ohne Schlüssel stand vor ihm und trägt den jetzigen)
        const sl = this._bewohnerGedaechtnisSchluessel("spiel");
        if (S.spiel && S.spielSchluessel === undefined) S.spielSchluessel = sl;
        // (das Raster des Felds und die Kunden des Abends rechnen über Bilder, `_spielFeldRaster` · `_spielKunden`: bis sie stehen,
        // steht das Programm, das schon stand)
        const ku = S.spielTag !== tag || S.spielSek !== sek || S.spielListe !== S.liste || S.feldWartet || S.spielSchluessel !== sl ? this._spielFeldRaster(S) && this._spielKunden(S, tag) : null; // prettier-ignore
        const sp = ku ? this._spielProgramm(S, tag, sek, ku, sl) : undefined;
        if (sp !== undefined) [S.spielTag, S.spielSek, S.spielListe, S.spielSchluessel, S.spiel] = [tag, sek, S.liste, sl, sp]; // prettier-ignore
        lap("_spielProgramm");
        const g = S.spiel && KC.spielGeschehen(S.spiel.programm, stunde, sek);
        S.spielJetzt = g ? Object.assign(S.spiel.welt(g.x, g.z), { jubel: g.jubel === true }) : null;
        this._spielBallBild(S, g);
        this._spielToreBild(S, stunde);
        this._erzaehlTakt(S, g);
    }
    // DIE TORE IM BILD (koerper SPIEL_GESETZ.feld.tor — FA, das Tor des 5 gegen 5: 3,66 × 1,83 m): solange die Partie des Abends
    // läuft, stehen an beiden Enden des Felds zwei Stangen aufrecht, die Latte darüber — Holz, wie es jeder Ort schlägt. Wo der Ball
    // ins Tor geht (koerper `spielBallPartie`: x = ± L/2, z = 0), steht die Mitte des Tors; das Tor öffnet sich zum Feld
    _spielToreBild(S, stunde) {
        const sp = S.spiel;
        const b = sp && this.state.scene && sp.programm.gaenge.find((x) => x.art === "ball");
        const an = !!b && stunde >= b.von && stunde < b.bis;
        if (!an) {
            if (S.toreBild) for (const t of S.toreBild) t.visible = false;
            return;
        }
        const T = window.__koerperCore.SPIEL_GESETZ.feld.tor;
        if (!S.toreBild) {
            const stange = (x) => ({ shape: "cylinder", material: "holz", size: { x: T.stangeM, y: T.hoeheM, z: T.stangeM }, position: { x, y: T.hoeheM / 2, z: 0 }, segments: 8 }); // prettier-ignore
            const latte = { shape: "box", material: "holz", size: { x: T.breiteM + T.stangeM, y: T.stangeM * 0.8, z: T.stangeM * 0.8 }, position: { x: 0, y: T.hoeheM, z: 0 } }; // prettier-ignore
            S.toreBild = [0, 1].map(() => {
                const t = this._buildFromBlueprint({
                    name: "tor",
                    parts: [stange(-T.breiteM / 2), stange(T.breiteM / 2), latte],
                });
                this.state.scene.add(t);
                return t;
            });
        }
        // (die Stangen stehen quer zur langen Achse des Felds: die lokale x-Achse des Tors längs w des Felds)
        const [o, q] = [sp.welt(0, 0), sp.welt(0, 1)];
        const dreh = Math.atan2(-(q.z - o.z), q.x - o.x);
        S.toreBild.forEach((t, i) => {
            const p = sp.welt((i ? 1 : -1) * (sp.feld.L / 2), 0);
            const y = this._bodenSichtAt(p.x, p.z);
            t.visible = y != null;
            if (y == null) return;
            t.position.set(p.x, y, p.z);
            t.rotation.set(0, dreh, 0);
        });
    }
    // DER BALL IM BILD (die Partie, koerper `spielGeschehen`): läuft das Ballspiel, liegt der Ball am Punkt des Geschehens — Ø 22 cm,
    // Leder (IFAB Spielregel 2: Umfang 68–70 cm); ruht das Spiel, ist er fort. Die Spieler laufen ihm nach (koerper `spielLage`)
    _spielBallBild(S, g) {
        const q = g && g.gang.art === "ball" && this.state.scene ? S.spielJetzt : null;
        const y = q && this._bodenSichtAt(q.x, q.z);
        if (y == null) {
            if (S.ballBild) S.ballBild.visible = false;
            return;
        }
        if (!S.ballBild) {
            const teil = { shape: "sphere", material: "leder", size: { x: 0.22, y: 0.22, z: 0.22 }, position: { x: 0, y: 0.11, z: 0 } }; // prettier-ignore
            S.ballBild = this._buildFromBlueprint({ name: "ball", parts: [teil] });
            this.state.scene.add(S.ballBild);
        }
        S.ballBild.position.set(q.x, y, q.z);
        S.ballBild.visible = true;
    }
    // DAS BUCH DER TISCHE (koerper SPIEL_GESETZ.arten.brett.elo, Meisterkarte 2 mensch.sport.geistspiel S2 „Elo 800–2 000, Rang ↔
    // Übung ρ ≥ 0,6“): der Verein des Orts wertet jede Partie seiner Tische (koerper `spielEloAbend`, Elo 1978 mit dem K der FIDE) —
    // das Buch ist eine FUNKTION seiner Abende: die `tage` Abende vor dem heutigen sind dasselbe Programm des Kerns an ihrem Tag
    // (`spielProgramm`, die Gäste von heute, gepaart nach dem Buch jenes Abends); der Abend, den die Welt spielte, geht so ins Buch,
    // wie er stand. Je Takt Schritte eines Abends unter dem Eimer der Siedlung (`abendSchritte`, `scheibeFahren`: die Kosten an der Änderung, nie am Takt). Leser: die Paarung des nächsten
    // Abends (`_spielProgramm` → koerper `spielProgramm`: die obere Hälfte der Wertung gegen die untere) — und ist das Buch bis
    // gestern voll, nennt es seine Sprosse (`_sprosse`, je Ort und Tag EINE Zeile)
    _spielEloTakt(S, tag, sek) {
        const KC = window.__koerperCore;
        if (typeof KC.spielEloAbend !== "function") return AnazhRealm._kernPflichtBruch("koerper:spielEloAbend");
        const sp = S.spiel;
        // (ohne Programm kein Tisch: die Zeile schweigt beim Namen, je Ort und Tag einmal — der Platz trägt kein Feld, `_spielProgramm`)
        if (!sp && S.spielTag === tag && S.spielListe === S.liste && S.eloStill !== tag && S.plan) {
            S.eloStill = tag;
            const pz = S.plan.platz;
            this._sprosse("mensch.sport.geistspiel", 2, [{ wort: "elo_min", wert: null, richtung: "≥", soll: 800, einheit: "zahl" }, { wort: "elo_max", wert: null, richtung: "≤", soll: 2000, einheit: "zahl" }, { wort: "rang_uebung_rho", wert: null, richtung: "≥", soll: 0.6, einheit: "zahl" }], String(S.plan.seed >>> 0), null, undefined, "kein Programm am Platz " + (!pz ? "— der Ort hat keinen Platz" : S.feldRaster && !this._spielFeld(S) ? Math.round(2 * pz.ex) + " × " + Math.round(2 * pz.ez) + " m: kein freies Feld binnen " + KC.SPIEL_GESETZ.feld.reichM + " m (koerper spielFeldWahl)" : Math.round(2 * pz.ex) + " × " + Math.round(2 * pz.ez) + " m (koerper spielProgramm: der Treff trägt keine " + KC.SPIEL_GESETZ.programm.minGaeste + " Gäste)")); // prettier-ignore
        }
        if (!sp || S.spielListe !== S.liste) return;
        const E = KC.SPIEL_GESETZ.arten.brett.elo;
        let B = S.elo;
        // (ein Buch ohne Ballspiel rechnet neu: Wertung und Partien sind EINE Funktion derselben Abende)
        // (das Buch ist ein Gedächtnis unter dem Schlüssel seiner Glieder, platz4 `BEWOHNER_GEDAECHTNIS.spiel`: es rechnet neu, wenn die Liste
        // wechselte oder ein Tausch ein Glied traf, das es liest — nie, weil irgendein Glied des Buchs stieg; ein Buch ohne Schlüssel stand
        // vor ihm und trägt den jetzigen. Der Nerv am Ort der Geburt: fiel ein Buch derselben Liste unter demselben Schlüssel, warf es wer weg)
        const sl = this._bewohnerGedaechtnisSchluessel("spiel");
        if (B && B.schluessel === undefined) B.schluessel = sl;
        if (!B || B.liste !== S.liste || !B.ball || B.schluessel !== sl) {
            const fiel = AnazhRealm.gedaechtnisFielBruch("das Buch der Abende", S.eloZuvor || null, S.liste, sl);
            if (fiel) this._bruchMelden(fiel);
            B = S.elo = { liste: S.liste, schluessel: sl, buch: {}, bis: tag - E.tage - 1, gesprochen: null, live: new Map(), ball: new Map() }; // prettier-ignore
        }
        S.eloZuvor = { liste: B.liste, schluessel: B.schluessel };
        B.live.set(S.spielTag, sp); // (der Abend, den die Welt an seinem Tag spielte)
        if (B.bis < tag - E.tage - 1) B.bis = tag - E.tage - 1; // (die Uhr sprang: die Abende davor sind fort)
        for (const d of B.live.keys()) if (d <= B.bis) B.live.delete(d);
        for (const d of B.ball.keys()) if (d < tag - E.tage) B.ball.delete(d);
        const wert = (g) => (B.buch[g.same >>> 0] || { r: E.start }).r;
        // DAS BUCH RECHNET UNTER DEM EIMER (platz5, Schlange A16 · A16a; Gebot 7): der nächste Abend in Schritten (`abendSchritte`: das
        // Programm des Kerns, je Tisch die Partie, die Wertung), je Takt bis `GEDAECHTNIS_EIMER.msJeBild` (`scheibeFahren`) — der Abend,
        // den die Welt spielte (`live`), trägt sein Programm schon. Das Buch liegt nicht im Bild, es paart nur die Tische. Bis A16 rechnete
        // jeder Takt einen ganzen Abend (≈ 32 ms, nach einem Tausch der erste 57–68 ms), davor bis zu drei (FUND d010f814ae)
        const T = S.eloEimer || (S.eloEimer = {});
        if (B.abend && B.abend.d !== B.bis + 1) B.abend = null; // (die Uhr sprang über den Abend, der rechnete)
        let einheiten = 0;
        if (B.bis < tag - 1) {
            const t0 = performance.now();
            let A = B.abend;
            if (!A) {
                const d = B.bis + 1;
                const L = B.live.get(d);
                const G = L ? L.gaeste : sp.gaeste.map((g) => Object.assign({}, g, { elo: wert(g) }));
                A = B.abend = { d, it: AnazhRealm.abendSchritte(KC, S.plan.seed >>> 0, d, G, L ? L.programm : null, sp.feld, sek, B.buch) }; // prettier-ignore
            }
            const r = AnazhRealm.scheibeFahren(A.it, AnazhRealm.GEDAECHTNIS_EIMER.msJeBild);
            const ms = performance.now() - t0;
            // (der Kennwert des Buchs, `/akt` über `lies`: Abende seit dem Fall des Buchs, ihre ms, die größte Scheibe, von wann bis wann)
            const K = T.lauf && T.lauf.schluessel === B.schluessel ? T.lauf : (T.lauf = { schluessel: B.schluessel, n: 0, ms: 0, max: 0, von: t0, bis: t0, voll: null }); // prettier-ignore
            if (ms > K.max) [K.max, K.maxBei] = [ms, K.scheiben || 0]; // (die größte Scheibe und ihre Nummer im Lauf)
            [K.ms, K.bis, K.scheiben, K.ueber] = [K.ms + ms, t0 + ms, (K.scheiben || 0) + 1, (K.ueber || 0) + (ms > 2 * AnazhRealm.GEDAECHTNIS_EIMER.msJeBild)]; // prettier-ignore
            if (ms > 2 * AnazhRealm.GEDAECHTNIS_EIMER.msJeBild) (K.grosse || (K.grosse = [])).length < 8 && K.grosse.push([K.scheiben - 1, Math.round(ms * 10) / 10, Math.round(t0 - K.von)]); // prettier-ignore
            if (r.done) {
                [B.abend, B.bis] = [null, A.d];
                B.live.delete(A.d);
                // (DAS BALLSPIEL des Abends geht in dasselbe Buch: seine Bilanz je Tag, `_spielBallSprossen`)
                if (r.value) B.ball.set(A.d, r.value);
                einheiten++;
                K.n++;
                if (B.bis >= tag - 1) K.voll = t0 + ms;
            }
        }
        const riss = AnazhRealm.eimerBruch("das Buch der Abende", einheiten);
        if (riss) this._bruchMelden(riss);
        if (B.bis < tag - 1 || B.gesprochen === tag) return;
        B.gesprochen = tag;
        const ue = Object.fromEntries(sp.gaeste.map((g) => [g.same >>> 0, g.brett]));
        const Z = KC.spielEloSpreizung(B.buch, ue);
        const partien = Object.values(B.buch).reduce((n, x) => n + x.n, 0) / 2;
        this._sprosse("mensch.sport.geistspiel", 2, [{ wort: "elo_min", wert: Z.eloMin, richtung: "≥", soll: 800, einheit: "zahl" }, { wort: "elo_max", wert: Z.eloMax, richtung: "≤", soll: 2000, einheit: "zahl" }, { wort: "rang_uebung_rho", wert: Z.rho, richtung: "≥", soll: 0.6, einheit: "zahl" }], String(S.plan.seed >>> 0), { spieler: Z.spieler, imBuch: Object.keys(B.buch).length, partien, abende: E.tage, tische: KC.SPIEL_GESETZ.arten.brett.tische, paarung: "nach Wertung (FIDE C.04.3)" }); // prettier-ignore
        this._spielBallSprossen(S, B);
    }
    // DAS BALLSPIEL IM BUCH (koerper SPIEL_GESETZ.arten.ball, `spielBallBilanz`): über die Partien der `tage` Abende des Buchs je Ort
    // EINE Zeile je Sprosse — mensch.sport.regeln S2 (die Entscheidungen des Schiris, ab 20 Partien), mensch.sport.mannschaft S2
    // (Passquote und Kette gegen Reep & Benjamin 1968, die Abweichung des Ferneren), mensch.sport.arena S2 (die späteste Spitze
    // des Jubels über alle Tore des Buchs: jede Spitze hält, oder die Zeile reißt)
    _spielBallSprossen(S, B) {
        const KC = window.__koerperCore;
        const AF = KC.SPIEL_GESETZ.arten.ball;
        const wo = String(S.plan.seed >>> 0);
        const P = [...B.ball.values()];
        const sum = (k) => P.reduce((a, x) => a + x[k], 0);
        const [pf, ri, ve, ge, zu, d3] = ["pfiffe", "richtig", "versucht", "gelungen", "zuege", "bisDrei"].map(sum);
        const tore = P.flatMap((x) => x.tore);
        const kurz = S.spiel && S.spiel.feld.L < AF.minLaengeM ? `das Feld ${Math.round(S.spiel.feld.L * 10) / 10} × ${Math.round(S.spiel.feld.B * 10) / 10} m trägt kein Ballspiel (≥ ${AF.minLaengeM} m: das halbe Futsal-Feld, koerper SPIEL_GESETZ.arten.ball)` : null; // prettier-ignore
        const leer = P.length ? null : kurz || `kein Ballspiel im Buch (${KC.SPIEL_GESETZ.arten.brett.elo.tage} Abende: zwei Mannschaften ≥ ${AF.teil[0]} und ein Schiri frei nach den Gängen)`; // prettier-ignore
        const bau = { partien: P.length, pfiffe: pf, foulPfiffe: sum("foulPfiffe"), foulRichtig: sum("foulRichtig"), paesse: ve, zuege: zu, tore: tore.length, zuschauerMax: Math.max(0, ...P.map((x) => x.zuschauer)) }; // prettier-ignore
        this._sprosse("mensch.sport.regeln", 2, [{ wort: "richtige_pfiffe_pct", wert: pf ? (100 * ri) / pf : null, richtung: "≥", soll: 90, einheit: "%" }], wo, bau, undefined, leer || (P.length < 20 ? P.length + " von 20 Partien im Buch" : undefined)); // prettier-ignore
        const q = ve ? ge / ve : null;
        const a3 = zu ? d3 / zu : null;
        const abw = q === null || a3 === null ? null : 100 * Math.max(Math.abs(q - AF.reep.passquote) / AF.reep.passquote, Math.abs(a3 - AF.reep.bisDrei) / AF.reep.bisDrei); // prettier-ignore
        this._sprosse("mensch.sport.mannschaft", 2, [{ wort: "passquote_ballbesitzkette_amateur_statistik_abw_pct", wert: abw, richtung: "≤", soll: 20, einheit: "%" }], wo, { ...bau, passquote: q, bisDrei: a3, reep: AF.reep }, undefined, leer); // prettier-ignore
        this._sprosse("mensch.sport.arena", 2, [{ wort: "lautstaerke_spitze_s", wert: tore.length ? Math.max(...tore) : null, richtung: "≤", soll: 0.5, einheit: "s" }], wo, { ...bau, spitzeMedian: tore.length ? [...tore].sort((a, b) => a - b)[tore.length >> 1] : null }, undefined, leer || (tore.length ? undefined : "kein Tor in " + P.length + " Partien")); // prettier-ignore
    }
    // DAS STÜCK DES ABENDS (koerper SPIEL_GESETZ.arten.erzaehlen, Meisterkarte 2 mensch.kultur.erzaehlkunst S1): läuft ein Stück, trägt
    // die Siedlung seine Sekunde (`S.erzaehlJetzt`) — der Zuhörer im Ring zeigt seine Stelle (`_bewohnerKopf`, koerper `erzaehlPose`);
    // endet es, liest die Zeile die gezeigten Posen (`_erzaehlEnde`).
    _erzaehlTakt(S, g) {
        const E = g && g.gang.art === "erzaehlen" ? { P: g.gang.stueck, s: g.s } : null;
        if (S.erzaehl && (!E || S.erzaehl.P !== E.P)) this._erzaehlEnde(S);
        S.erzaehlJetzt = E;
    }
    // DIE SPUR DES ZUHÖRERS b (je Pose): die Neigung von Kopf und Rumpf, wie das Skelett sie nach allem trägt — je Stelle ihre
    // kleinste und größte (die Spanne liest `erzaehlTonR`); die erste Pose einer Stelle zählt ihn als Zuhörer
    _erzaehlSpur(b, E) {
        const KC = window.__koerperCore;
        if (typeof KC.erzaehlStelle !== "function") return AnazhRealm._kernPflichtBruch("koerper:erzaehlStelle");
        const r = b.leib.userData.rig;
        const [S, i] = [b.sied, KC.erzaehlStelle(E.P, E.s)];
        if (i < 0) return;
        const v = r.head.rotation.x + (r.spine ? r.spine.rotation.x : 0);
        const A = S.erzaehl && S.erzaehl.P === E.P ? S.erzaehl : (S.erzaehl = { P: E.P, stellen: E.P.stellen.map((x) => ({ ton: x.ton, v: new Map() })) }); // prettier-ignore
        const q = A.stellen[i].v.get(b);
        A.stellen[i].v.set(b, q ? [Math.min(q[0], v), Math.max(q[1], v)] : [v, v]);
        b.erzLetzt = E.P;
    }
    // DAS ENDE DES STÜCKS: die Zeile erzaehlkunst S1 — r zwischen dem Ton der Stellen und dem Anteil der Zuhörer, die sich regten
    // (koerper `erzaehlTonR`), an jedem Ort, dessen Stück ein Zuhörer zeigte; „Anfang, Wende, Ende im Bild“ ist das Urteil des Bilds
    _erzaehlEnde(S) {
        const KC = window.__koerperCore;
        if (typeof KC.erzaehlTonR !== "function") return AnazhRealm._kernPflichtBruch("koerper:erzaehlTonR");
        const A = S.erzaehl;
        S.erzaehl = null;
        const st = A.stellen.map((x) => ({ ton: x.ton, v: [...x.v.values()].map((q) => q[1] - q[0]) }));
        const B = KC.SPIEL_GESETZ.arten.erzaehlen.bewegtRad;
        this._sprosse("mensch.kultur.erzaehlkunst", 1, [{ wort: "ton_publikum_r", wert: KC.erzaehlTonR(st), richtung: "≥", soll: 0.5, einheit: "r" }], String(S.plan.seed >>> 0), { stellen: st.map((x) => x.ton[0] + ":" + x.v.filter((v) => v > B).length + "/" + x.v.length).join(" "), teile: A.P.stellen.map((x) => x.teil[0]).join(""), bild: "blind" }); // prettier-ignore
    }
    // DER TAG DER WELT IM PLAN (koerper TAGES_GESETZ.woche, `_tagesWoche`; Meisterkarte 2 mensch.geist.tag S2): der Plan eines
    // Menschen ist eine Funktion seines Wochentags und seines Alters (`orte.tag`, `orte.jahre` — die Liste setzt beide bei der
    // Geburt); bricht ein neuer Tag an, trägt jeder Plan der Siedlung ihn (die Kette seines Tags rechnet neu, `_bewohnerKette`).
    // Der Tag ist der der SICHT (`worldMeta.tag`, der Tag, dessen Stunde der Plan liest — die Uhr des Spiels, `timeOfDay`): wer
    // die Uhr über Mitternacht zieht, sieht den nächsten Wochentag; der Tag der Prozesse (`_weltTag`) ginge an ihr vorbei.
    // DIE SPROSSEN (der Nerv, `_sprosse`), je Liste EINMAL über 7 Tage, in Stücken je Takt (`stueck` Menschen an einem Tag: die
    // Kosten hängen an der Änderung der Liste, nie an ihrer Größe, und kein Takt trägt die Woche ganz): mensch.geist.tag S2 — die
    // Zeitverwendung der Stadt (koerper `tagesAtus`: je Mensch ab 15 J die Kette seines Tags gegen die Zeile der Erhebung, BLS ATUS
    // 2025) an höchstens `erwachsene` Erwachsenen, die größte Abweichung je Kategorie ≤ 0,2, ≥ 12 Akte, die Stadt ≥ 1 000 Bewohner;
    // mensch.kopplung.sport S1 — der Anteil im Spiel am Abend (koerper `tagesSpielAnteil`, die Stunden der Station 17,5–21 Uhr) an
    // höchstens `alle` Menschen jeden Alters, Soll 5–15 %, und die Wahl folgt dem Alter (das Kind spielt öfter als der Erwachsene);
    // mensch.kultur.glaube S1 — an denselben je Tag, wer zu seiner Messe im Kultbau ist (koerper `tagesGottesdienstZahl`).
    _tagesWocheTakt(S) {
        const KC = window.__koerperCore;
        if (!KC || typeof KC.tagesAtus !== "function" || typeof KC.tagesSpielAnteil !== "function" || typeof KC.tagesGottesdienstZahl !== "function") return AnazhRealm._kernPflichtBruch("koerper:tagesAtus"); // prettier-ignore
        const L = S.liste;
        if (!L || !L.length) return;
        this._jagdWoche();
        const tag = Math.floor(+(this.state.worldMeta && this.state.worldMeta.tag) || 0);
        if (S.wocheTag !== tag || S.wocheListe !== L) for (const b of L) b.orte.tag = tag;
        S.wocheTag = tag;
        const N0 = { erwachsene: 400, alle: 200, stueck: 8 };
        if (S.wocheListe !== L) {
            S.wocheListe = L;
            const zieh = (A, n) => A.filter((_, i) => i % Math.max(1, Math.floor(A.length / n)) === 0).slice(0, n).map((b) => ({ same: b.same, rolle: b.rolle, orte: b.orte })); // prettier-ignore
            const erw = zieh(
                L.filter((b) => b.rolle !== "kind" && b.orte.jahre >= 15),
                N0.erwachsene
            );
            S.wocheNerv = { erw, alle: zieh(L, N0.alle), tag0: tag, k: 0, atus: null, spiel: null, glaube: null };
        }
        const N = S.wocheNerv;
        if (!N || N.k < 0) return;
        // (ein Stück je Takt: erst die Zeitverwendung, dann das Spiel, je Tag der Woche die Menschen in Stücken)
        const nA = 7 * Math.ceil(N.erw.length / N0.stueck);
        const nS = 7 * Math.ceil(N.alle.length / N0.stueck);
        const stueck = (P, j) => [P.slice((j % Math.ceil(P.length / N0.stueck)) * N0.stueck).slice(0, N0.stueck), [N.tag0 + Math.floor(j / Math.ceil(P.length / N0.stueck))]]; // prettier-ignore
        if (N.k < nA) {
            const [P, T] = stueck(N.erw, N.k);
            N.atus = KC.tagesAtus(P, T, N.atus && N.atus.summe);
        } else if (N.k < nA + nS) {
            const [P, T] = stueck(N.alle, N.k - nA);
            N.spiel = KC.tagesSpielAnteil(P, T, [17.5, 18, 18.5, 19, 19.5, 20, 20.5, 21], N.spiel && N.spiel.summe);
        } else {
            const [P, T] = stueck(N.alle, N.k - nA - nS);
            N.glaube = KC.tagesGottesdienstZahl(P, T, N.glaube && N.glaube.summe);
        }
        if (++N.k < nA + 2 * nS) return;
        N.k = -1;
        const [A, Sp, wo] = [N.atus, N.spiel, String(S.plan.seed >>> 0)];
        S.wocheAtus = A;
        S.wocheSpiel = Sp;
        // (die Wörter des Buchs WÖRTLICH, punkte.cjs worte — die Zeile ist der Weg, auf dem gebucht wird; was die Zahl trägt, steht
        // im Bau: Tage, Akte, die Liste)
        const pz = (v) => (Number.isFinite(v) ? 100 * v : null);
        this._sprosse("mensch.geist.tag", 2, [{ wort: "akte_stunde_atus_profil_pct", wert: pz(A.abweichung), richtung: "≤", soll: 20, einheit: "%" }], wo, { tage: A.tage, akte: A.akte, gefolgt: L.length, kat: A.kat, freiAnteil: A.freiAnteil, stichprobe: N.erw.length }); // prettier-ignore
        // mensch.kultur.glaube S1: zur Stunde des Gottesdienstes je Tag der Woche die Menschen im Kultbau — der Festtag (der Tag mit
        // den meisten) gegen den Median der übrigen sechs (ein leerer Werktag zählt als 1: das Maß bleibt endlich)
        const G = N.glaube;
        const tg = Object.keys(G.n).sort((a, b) => (G.jeTag[b] || 0) - (G.jeTag[a] || 0));
        const [fest, werk] = [
            G.jeTag[tg[0]] || 0,
            tg
                .slice(1)
                .map((t) => G.jeTag[t] || 0)
                .sort((a, b) => a - b),
        ];
        const wMed = werk.length ? werk[werk.length >> 1] : 0;
        this._sprosse("mensch.kultur.glaube", 1, [{ wort: "glaeubigen_kultbau_pct", wert: pz(fest / (G.n[tg[0]] || 1)), richtung: "≥", soll: 30, einheit: "%" }, { wort: "festtag_x", wert: fest / Math.max(1, wMed), richtung: "≥", soll: 3, einheit: "×" }], wo, { festtag: +tg[0], imKultbau: fest, werktagMedian: wMed, proben: G.n[tg[0]], mitPlatz: L.filter((b) => b.orte.kultbau).length, leute: L.length }); // prettier-ignore
        this._sprosse("mensch.kopplung.sport", 1, [{ wort: "anteil_spiel_min_pct", wert: pz(Sp.anteil), richtung: "≥", soll: 5, einheit: "%" }, { wort: "anteil_spiel_max_pct", wert: pz(Sp.anteil), richtung: "≤", soll: 15, einheit: "%" }], wo, { kind: pz(Sp.kind), erwachsen: pz(Sp.erwachsen), kindJeErwachsener: Sp.erwachsen > 0 ? Sp.kind / Sp.erwachsen : null, proben: Sp.n }); // prettier-ignore
    }
    // DER TAG DER FLUR (Meisterkarte 2 mensch.nahrung.hand S3 „50 Bewohner arbeiten sichtbar; Erntetag gegen Foto ≤ 65 %; Fläche je
    // Stunde ± 30 %“): am Tag `tage` des Ackerjahrs nennt fachwerk `flurArbeit` die Tat (Pflug, Ernte) und je Acker, wie viele Köpfe
    // an ihm arbeiten — die Feldarbeiter der Liste (beruf „feld“; die Gespanne: die Höfe des Plans, `flur.hoefe`) gehen DORTHIN,
    // nie an einen Acker eigener Rechnung: die ersten `personen` an den ersten Acker des Abschnitts, in Reihen quer über ihn
    // (koerper TAGES_GESETZ.flur), den Blick längs seiner langen Achse; ihr Werk trägt die Tat (`flur`), der Kern hält ihren Tag
    // (`_tagesWendenOrt`). Ohne Tat steht jeder am Acker seiner Bindung (`feldWerk`). DER SCHNITT: am Erntetag trägt sein Werk die
    // Bahn seiner Gasse (koerper `flurSchnittBahn`, `orte.werk.schnitt`) — sein Tag führt ihn Stand um Stand längs des Ackers;
    // die Fläche je Stunde misst die Welt, wo er wirklich ging (`_flurSchnittMessen`). → flurArbeit oder null (kein Acker).
    // DER PUNKT IM STÜCK DES ACKERS (flur27, Koordinator 5.12.): der Acker ist ein Rechteck, die Gehre ein Rechteck mit Keil (`keil`
    // [ku, kv, kd]: drinnen ku·u + kv·v ≤ kd) — ob ein Stand in ihm liegt, sagt flur `flurImStueck` (die EINE Punkt-Probe). Liegt
    // (lx, lz) — die Achsen des Stücks — jenseits des Keils, rückt er senkrecht auf dessen Kante und `randM` hinein; trägt auch
    // das Rechteck ihn dann nicht, null. Bis hier stand jeder im Rechteck: ein Bewohner arbeitete neben dem Keil im Gras.
    _flurImStueck(F, lx, lz, randM) {
        const FL = globalThis.__flurCore;
        if (!FL || typeof FL.flurImStueck !== "function") return AnazhRealm._kernPflichtBruch("flur:flurImStueck");
        const [c, s] = [Math.cos(F.phi || 0), Math.sin(F.phi || 0)];
        const drin = (u, v) => FL.flurImStueck(F, F.cx + u * c + v * s, F.cz - u * s + v * c);
        if (drin(lx, lz)) return [lx, lz];
        const k = F.keil;
        const n2 = k ? k[0] * k[0] + k[1] * k[1] : 0;
        if (!(n2 > 0)) return null;
        const t = (k[0] * lx + k[1] * lz - k[2]) / n2 + randM / Math.sqrt(n2);
        const [u, v] = [lx - t * k[0], lz - t * k[1]];
        return drin(u, v) ? [u, v] : null;
    }
    _flurTag(S, tage, jahrTage) {
        const [FC, KC, PC] = [window.__fachwerkCore, window.__koerperCore, globalThis.__phytoCore];
        if (!FC || typeof FC.flurArbeit !== "function") return AnazhRealm._kernPflichtBruch("fachwerk:flurArbeit");
        if (typeof KC.flurSchnittBahn !== "function") return AnazhRealm._kernPflichtBruch("koerper:flurSchnittBahn");
        const [L, plan] = [S.liste, S.plan];
        if (!L || !plan || !plan.felder || !plan.felder.length) return null;
        // (die Leute des Tags: wer heute am Werk ist — wessen Tag frei ist (koerper `tagesFrei`), zählt nicht als Kopf der Flur)
        const alle = L.filter((b) => b.beruf === "feld");
        for (const b of alle) if (!b.feldWerk) b.feldWerk = b.orte.werk;
        const leute = alle.filter((b) => !KC.tagesFrei(b.same, b.rolle, Object.assign({}, b.orte, { werk: Object.assign({}, b.feldWerk, { flur: "flur" }) }))); // prettier-ignore
        for (const b of alle) if (!leute.includes(b)) b.orte.werk = b.feldWerk;
        const st = PC.ACKER_GESETZ.frucht.stuetzen;
        const kal = { jahrTage, reifTag: st[st.length - 1][0], leute: leute.length, gespanne: (plan.flur && plan.flur.hoefe) || 0 }; // prettier-ignore
        const A = FC.flurArbeit(plan.felder, tage, kal);
        const [R, ha] = [KC.TAGES_GESETZ.flur, FC.FLUR_GESETZ.arbeit.ernteHaTag];
        let k = 0;
        for (const e of A.je) {
            const F = plan.felder[e.feld];
            const [c, s] = [Math.cos(F.phi || 0), Math.sin(F.phi || 0)];
            const quer = Math.max(0, F.ez - R.randM);
            const jeReihe = Math.max(1, Math.floor((2 * quer) / R.abstandM) + 1);
            for (let h = 0; h < e.personen && k < leute.length; h++, k++) {
                const [r, q] = [Math.floor(h / jeReihe), h % jeReihe];
                const nq = Math.min(jeReihe, e.personen - r * jeReihe);
                const lz0 = (q - (nq - 1) / 2) * R.abstandM;
                const b = leute[k];
                // (die Reihe im STÜCK: jenseits des Keils der Gehre rückt sein Stand auf ihre Kante, `_flurImStueck`; trägt das Stück
                // ihn nicht, steht er am Acker seiner Bindung — nie neben dem Keil im Gras)
                const Q = this._flurImStueck(F, Math.min(F.ex - R.randM, -F.ex + R.randM + r * R.reiheM), lz0, R.randM);
                if (!Q) {
                    b.orte.werk = b.feldWerk;
                    continue;
                }
                const [lx, lz] = Q;
                const [x, z] = [S.ox + F.cx + lx * c + lz * s, S.oz + F.cz - lx * s + lz * c];
                const w = b.orte.werk;
                if (w && w.flur === A.tat && w.feld === e.feld && w.h === h && w.p === e.personen) continue;
                // (die Bahn des Schnitts: je Schritt ein Stand in der Welt, sein Blick längs der Gasse; der alte Tag gibt seine Pfade frei)
                const welt = (P) => ({ x: S.ox + F.cx + P.lx * c + P.lz * s, z: S.oz + F.cz - P.lx * s + P.lz * c, blick: P.dir > 0 ? Math.atan2(c, -s) : Math.atan2(-c, s), schnitt: true }); // prettier-ignore
                const imS = (P) => ((P2) => P2 && Object.assign({}, P, { lx: P2[0], lz: P2[1] }))(this._flurImStueck(F, P.lx, P.lz, R.randM)); // prettier-ignore
                const B0 = A.tat === "ernte" ? KC.flurSchnittBahn(F, h, e.personen, ha, R.stundenH).map(imS).filter(Boolean).map((P, i) => Object.assign(welt(P), { k: i })) : null; // prettier-ignore
                const B = B0 && B0.length > 1 ? B0 : null; // (die Bahn im Stück: jeder Stand im Keil, `_flurImStueck`)
                if (w && w.schnitt && b.pfadM) [...w.schnitt, b.orte.tuer].forEach((q) => b.pfadM.delete(q));
                // (sein Weg zum Acker in Stunden der Uhr — der Pfad, den die Kette misst, im Tempo seines Gangs; vor der Geburt im
                // Mittel des Gehens, 1,34 m/s: Bohannon 1997, Erwachsene 1,27–1,46 m/s — der Kern lässt ihn so früh aufbrechen)
                const P0 = B ? this._bewohnerPfadM(S, b, b.orte.tuer, B[1]) : null; // (sein erster Stand im Werk)
                const wegH = P0 && Number.isFinite(P0.m) ? P0.m / ((b.gangTempo ?? b.tempo ?? 1.34) * this._bewohnerStundeSek()) : 0; // prettier-ignore
                b.orte.werk = B ? { x: B[0].x, z: B[0].z, blick: B[0].blick, feld: e.feld, flur: A.tat, h, p: e.personen, schnitt: B, wegH } : { x, z, blick: Math.atan2(c, -s), feld: e.feld, flur: A.tat, h, p: e.personen, schnitt: null, wegH: 0 }; // prettier-ignore
            }
        }
        for (; k < leute.length; k++) leute[k].orte.werk = leute[k].feldWerk;
        S.flurAm = A.tat === "ernte" ? leute.slice(0, A.personen) : null;
        return A;
    }
    // DIE FLÄCHE JE STUNDE IN DER WELT (Meisterkarte 2 mensch.nahrung.hand S3 „Erntetag gegen Foto ≤ 65 %; Fläche je Stunde ± 30 %“):
    // je Takt der Weg, den jeder Schnitter des Tags (`S.flurAm`) in seinem Acker wirklich ging, mal der Breite seiner Schwade (koerper
    // TAGES_GESETZ.flur.abstandM), durch seine Stunden am Werk (sein Tag nennt einen Stand der Bahn jenseits des ersten, zu dem er
    // aufbricht — nicht das Mittag; wer dann nicht im Acker ist, zählt mit seinen Stunden, sein Weg nicht) — je
    // Stunde der Welt die Zeile gegen das Tagwerk der Quelle (FLUR_GESETZ.arbeit.ernteHaTag: ½–⅔ acre je Schnitter und Tag mit
    // der Sichel, Collins) durch den Erntetag (flur.stundenH). Wer steht, trödelt oder im Weg hängt, geht nicht: die Zahl reißt.
    // „Erntetag gegen Foto“ urteilt der Blind-Richter am Bild.
    _flurSchnittMessen(S, stunde) {
        const L = S.flurAm;
        if (!L || !L.length || !S.plan || !S.plan.felder) return;
        const M = S.flurMass || (S.flurMass = { h: Math.floor(stunde), t: stunde, m: 0, kh: 0, letzt: new Map() });
        const dh = stunde - M.t;
        M.t = stunde;
        if (!(dh >= 0 && dh < 0.25)) return void (([M.h, M.m, M.kh] = [Math.floor(stunde), 0, 0]), M.letzt.clear()); // (die Uhr sprang)
        for (const b of L) {
            const w = b.orte.werk;
            const F = w && w.flur === "ernte" ? S.plan.felder[w.feld] : null;
            const g = b.leib;
            const am = F && g && b.akt !== "mittag" && b.ziel && b.ziel.schnitt === true && b.ziel.k >= 2;
            // (im STÜCK, flur `flurImStueck`: die Gehre ist ein Keil — bis flur27 maß das Rechteck, und wer neben ihm ging, zählte)
            const drin =
                am && !b.drinnen && globalThis.__flurCore.flurImStueck(F, g.position.x - S.ox, g.position.z - S.oz);
            const l = M.letzt.get(b);
            if (am) M.kh += dh;
            if (!drin) {
                M.letzt.delete(b);
                continue;
            }
            if (l) M.m += Math.hypot(g.position.x - l.x, g.position.z - l.z);
            M.letzt.set(b, { x: g.position.x, z: g.position.z });
        }
        if (Math.floor(stunde) === M.h) return;
        const [kh, m] = [M.kh, M.m];
        [M.h, M.m, M.kh] = [Math.floor(stunde), 0, 0];
        if (kh < 0.5) return; // (keine halbe Schnitter-Stunde im Acker: keine Zeile)
        const FC = window.__fachwerkCore;
        const R = window.__koerperCore.TAGES_GESETZ.flur;
        const [ist, soll] = [(m * R.abstandM) / 1e4 / kh, FC.FLUR_GESETZ.arbeit.ernteHaTag / R.stundenH];
        this._sprosse("mensch.nahrung.hand", 3, [{ wort: "erntetag_foto_pct", wert: null, richtung: "≤", soll: 65, einheit: "%" }, { wort: "flaeche_stunde_abw_pct", wert: (100 * Math.abs(ist - soll)) / soll, richtung: "≤", soll: 30, einheit: "%" }], String(S.plan.seed >>> 0), { stunde: M.h - 1, schnitter: L.length, schnitterStunden: kh, wegM: m, schwadeM: R.abstandM, haStunde: ist, haStundeSoll: soll }); // prettier-ignore
    }
    // DAS MAHL BIS ZUM FELD (Meisterkarte 2 mensch.kopplung.kreislauf S1 „20 Personen: Mahl bis Feld ≥ 90 %“): das Mahl ist eine
    // WARE, kein Ort — jeder Mensch des Orts isst in den Stunden des Mittags (koerper TAGES_GESETZ.mittag) aus der Scheune seines
    // Hofs (`_hofVon`, koerper `scheuneHalter`: die Esser sind sein Verbrauch), und in sie kommt nur, was die Bauern des Hofs am
    // Acker ernten (`scheuneFassen`: das Werk `feld` stellt Kraut her, BESTAND_GESETZ.herstellung). Je Takt im Fenster des Mittags
    // (Uhr der Prozesse) zählt die Welt die Esser-Zeit: satt aus dem Feld ist, wessen Scheune jetzt wenigstens eine Einheit trägt (`bestandAm`); wer
    // keinen Hof hat oder vor der leeren Scheune sitzt, isst nicht vom Feld (der Brei der Mühle zählt nicht: ihr Mahlgang mahlt
    // ohne Korn, koerper `mehlbodenMahlen`). EINE Zeile je Ort und geschlossenem Mittag — der Anteil der Esser-Zeit aus dem Feld;
    // unter 20 Menschen schweigt sie (das Buch zählt 20 Personen). Sichtbar ist dasselbe Glied am Gedeck (`_tafelGedeckTakt`:
    // die Schüssel steht, wo die Scheune trägt).
    // DIE ZAHL STEHT, SOBALD DIE LISTE STEHT: die Scheune führt ihr Buch des Mittags selbst (koerper `_scheuneMahlBuchen`, je Tag
    // die satte Stunde, gerechnet an der Geraden ihres Verbrauchs) und trägt die Tage vor dem Blick (BESTAND_GESETZ.vorlaufTage) —
    // die Zeile liest den letzten geschlossenen Mittag, wann immer der Takt kommt. Bis hier zählte nur ein Takt IN der Stunde des
    // Mittags (Schritte unter ¼ h) an einem Ort mit Liste: an der Meister-Welt (Tag von 60 min) kam die erste Zahl frühestens
    // eine Stunde nach dem Laden, am Dorf des Spielers nie.
    _mahlFeldMessen(S) {
        const KC = window.__koerperCore;
        const M = KC.TAGES_GESETZ.mittag;
        const [L, hoefe] = [S.liste, S.scheunen];
        if (!L || !L.length || !hoefe || !S.plan) return;
        // (die Uhr der Scheune ist der Tag der Prozesse, `_weltStunde` — an ihr isst der Hof, nie am Regler des Spielers)
        const h = this._weltStunde();
        const tag = Math.floor((h - M[1]) / 24); // (der letzte Tag, dessen Mittag geschlossen ist)
        if (S.mahlFeld && S.mahlFeld.liste === L && S.mahlFeld.tag >= tag) return;
        let [satt, mitHof, leer] = [0, 0, 0];
        for (const H of hoefe) {
            this._scheuneFassen(H, h);
            const e = H.bestand.mahl && H.bestand.mahl[tag];
            if (!e || e.lang < M[1] - M[0] - 1e-6) return; // (die Uhr des Hofs trägt diesen Mittag nicht ganz)
            const n = H.leute.length;
            [satt, mitHof, leer] = [satt + n * e.satt, mitHof + n, leer + n * (e.lang - e.satt)];
        }
        S.mahlFeld = { liste: L, tag };
        const alle = L.length * (M[1] - M[0]);
        const still = L.length < 20 ? L.length + " von 20 Personen am Mahl" : null;
        this._sprosse("mensch.kopplung.kreislauf", 1, [{ wort: "mahl_feld_pct", wert: (100 * satt) / alle, richtung: "≥", soll: 90, einheit: "%" }], String(S.plan.seed >>> 0), { tag, personen: L.length, hoefe: hoefe.filter((H) => H.orte.werk).length, speicher: hoefe.some((H) => !H.orte.werk), felder: (S.plan.felder || []).length, bauern: hoefe.reduce((n, H) => n + H.werke.length, 0), leerPct: (100 * leer) / alle, ohneHofPct: (100 * (L.length - mitHof)) / L.length }, undefined, still); // prettier-ignore
    }
    // DIE JAGDEN DER WOCHE (mensch.nahrung.tier S2 „8 Saaten: ≥ 1 Jagd je Tag, Wildbestand sinkt“) aus den TREFFERN, nie aus dem
    // Plan: je geschlossenem Tag der Jagd (`_jagdTagZuletzt`, die EINE Buchung `_wildJagd` legt ihn ab) die Jagden, die den Bestand
    // erreichten, und sein Sinken (vorher − nachher je bejagtem Revier); über die letzten 7 Tage der Welt — ein Tag ohne Jagd zählt
    // 0 (die Spanne vom ersten zum letzten Tag im Fenster). Je neuem Tag EINE Zeile; ohne geschlossenen Tag keine.
    _jagdWoche() {
        const WB = this._jagdTagZuletzt;
        if (!WB || WB === this._jagdWocheZuletzt) return;
        this._jagdWocheZuletzt = WB;
        const W = (this._jagdWocheTage = (this._jagdWocheTage || []).filter(
            (t) => t.tag > WB.tag - 7 && t.tag !== WB.tag
        ));
        W.push(WB);
        const spanne = WB.tag - Math.min(...W.map((t) => t.tag)) + 1;
        const jagden = W.reduce((n, t) => n + t.jagden, 0);
        // DAS WORT DES BUCHS (plan/worte.json): wildbestand_netto_aenderung < 0 — nachher − vorher über die Tage des Fensters, Geburt
        // und Wanderung eingerechnet; der Ort ist die SAAT der Welt (`worldMeta.seed`, „8 Saaten“), der Raum die Welt: die Jagd zählt je
        // Welt, die Saaten sammelt das Buch (bis hier „welt“ als Text und „wildbestand_sinkt“ ≥ 1 — die Zeile sah nie eine zweite Saat)
        const netto = W.reduce((n, t) => n + t.nachher - t.vorher, 0);
        const saat = String(((this.state.worldMeta || {}).seed ?? 0) >>> 0);
        this._sprosse("mensch.nahrung.tier", 2, [{ wort: "jagden_je_tag", wert: jagden / spanne, richtung: "≥", soll: 1, einheit: "zahl" }, { wort: "wildbestand_netto_aenderung", wert: netto, richtung: "<", soll: 0, einheit: "zahl" }], saat, { tage: spanne, jagden, beute: W.reduce((n, t) => n + t.beute, 0), reviere: WB.reviere, vorher: WB.vorher, nachher: WB.nachher, tag: WB.tag }, "welt"); // prettier-ignore
    }
    // DAS PROGRAMM DES TAGS an der Siedlung S: das Feld ist der Platz ihres Plans (seine lange Achse, `randM` und der Ring der Zuschauer
    // innerhalb seines Rechtecks), die Gäste wählt der Kern (`spielGaesteWahl`: wer seinen Abend auf ihm hat — die Bindung `abend` —, und
    // wer ihn daheim verbringt und nahe dem Platz wohnt, `programm.nachbarM`; wer einen Posten hält, steht an ihm), ihre Leiber und ihre Übung tragen sie aus dem Satz (`koennen`, `genom`, der Lebenslauf `uebung`). Jeder Auftritt des
    // Kerns wird ein Stand in der Welt — wo der Grund ihn nicht trägt (ein Bau, kein Land), fällt er, und der Gast bleibt an seinem
    // Ort des Abends (auch im Stück des Platzes: dem Tritt eines Marktstands, dem Kreis eines Brunnens, fachwerk `imPlatzStueck`).
    // Liefert { programm, welt(u, w), wer, gaeste, feld } oder null (kein Platz, zu wenige Gäste, ein Feld ohne Lauf) — die Gäste und
    // das Feld trägt es mit, das Programm eines anderen Tags ist dieselbe Funktion des Kerns (die Station der Karte liest es so).
    // DAS FREIE FELD DES ORTS (koerper SPIEL_GESETZ.feld, `spielFeldWahl`): das Raster des Grunds um die Mitte des Platzes, gerichtet
    // wie er (je `zelleM`, bis `reichM`) — eine Zelle trägt ein Spiel, wo kein Grundriss, kein Weg, kein Platz und kein Acker liegt
    // (`_imGrundriss`: die Flächen der EINEN Wege-Karte samt Häusern und Bauten), nichts, was dem Plan im Weg steht (fachwerk
    // `planSperren`: Stand, Brunnen, Laterne, Hof-Baum, Gegenstand), keine Tafel des Orts (`_ortTafeln`), keine Parzelle der Flur
    // (flur `flurSperren`), Land (`_landAt`) und kein Wald (die Dichte des Bestands, wo die Wildnis ihn trägt, über `waldMax`) — je
    // um die halbe Diagonale der Zelle gewachsen, so trägt die Mitte die ganze Zelle. Die Wahl ist Kern; der Wirt reicht den Grund.
    // → {u, w, L, B, quer, frei(x, z)} im Rahmen des Platzes, {wartet} oder null. Gemerkt je Plan und Bestand der Bauten.
    _spielFeld(S) {
        const KC = window.__koerperCore;
        if (typeof KC.spielFeldSchritte !== "function")
            return AnazhRealm._kernPflichtBruch("koerper:spielFeldSchritte");
        // ein Weiler ohne Platz trägt kein Feld (Reise 0 116: `plan.platz` null, 1 359 Würfe, die Seite lud neu)
        if (!S.plan.platz) return null;
        const F = KC.SPIEL_GESETZ.feld;
        const n = 2 * Math.round(F.reichM / F.zelleM) + 1;
        // (das Raster rechnet über Bilder, `_spielFeldRaster`: steht es nicht, wartet das Feld — `_spielTag` fragt erst, wenn es steht)
        const R = this._spielFeldRaster(S);
        if (!R) return { wartet: true };
        // DIE WAHL RECHNET ÜBER BILDER (platz5 10.12., Rot zuerst c5b8bbaa22; Gebot 7, Satz 8): die Schritte des Kerns
        // (`spielFeldSchritte`) je Takt, bis `GEDAECHTNIS_EIMER.scheibeMs` verbraucht ist, gemerkt in `S.feldWahl` unter Raster, Tag und
        // Kern; fehlt eine Höhe, fragt der nächste Takt DASSELBE Rechteck. Bis hier rechnete jeder Takt, in dem das Feld wartete, die
        // ganze Wahl neu — Debaunert 15,1 ms im Median, 43,9 ms die längste (:4496), derweil das stehende Programm galt
        const tag = Math.floor(this._weltTag());
        let M = S.feldWahl;
        if (!M || M.R !== R || M.tag !== tag || M.KC !== KC) {
            const hoehe = (u, w) => ((q) => this._voxelSurfaceY(q.x, q.z) ?? NaN)(R.welt(u, w));
            M = S.feldWahl = {
                R,
                tag,
                KC,
                it: KC.spielFeldSchritte({ n, zelleM: F.zelleM, frei: R.zellen, hoehe }),
                W: undefined,
            };
        }
        if (M.W !== undefined) return M.W;
        const r = AnazhRealm.scheibeFahren(
            M.it,
            AnazhRealm.GEDAECHTNIS_EIMER.scheibeMs,
            undefined,
            KC.SPIEL_FELD_WARTET
        );
        if (!r.done) return { wartet: true };
        M.it = null;
        return (M.W = r.value ? Object.assign(r.value, { frei: R.frei }) : null);
    }
    // DAS RASTER DES FREIEN GRUNDS (platz5, Schlange A16; Gebot 7): ein Gedächtnis je Plan und Bestand der Bauten, gerechnet über Bilder
    // — je Takt Zellen, bis `GEDAECHTNIS_EIMER.scheibeMs` verbraucht ist (wenigstens eine). → das Raster | null, solange es rechnet. Bis
    // hier rechnete `_spielFeld` die Zellen von Daetert in EINEM Takt: 312 ms (OMEN 9.12., nach jedem neuen Bau irgendwo der Welt)
    _spielFeldRaster(S) {
        const KC = window.__koerperCore;
        const [FC, FL] = [globalThis.__fachwerkCore, globalThis.__flurCore];
        const [plan, pz, F] = [S.plan, S.plan.platz, KC.SPIEL_GESETZ.feld];
        const n = 2 * Math.round(F.reichM / F.zelleM) + 1;
        const bau = (this.state.architectures || []).length;
        const M = S.feldRaster;
        if (M && M.plan === plan && M.bau === bau) return M;
        let Z = S.feldRasterBau;
        if (!Z || Z.plan !== plan || Z.bau !== bau) {
            const h = F.zelleM / Math.SQRT2 + AnazhRealm.BEWOHNER.saumM;
            const fu = KC.tafelForm();
            const T = this._ortTafeln(plan).map((t) => ({
                cx: t.x,
                cz: t.z,
                phi: t.th || 0,
                ex: fu.hu + h,
                ez: fu.hw + h,
            }));
            const boxen = FC.planSperren(plan, 0, 0, h).concat(T, FL.flurSperren(plan.felder, 0, 0, h, null));
            const imKasten = (x, z) =>
                boxen.some((o) => {
                    const [c, s, dx, dz] = [Math.cos(o.phi), Math.sin(o.phi), x - o.cx, z - o.cz];
                    return Math.abs(dx * c - dz * s) <= o.ex && Math.abs(dx * s + dz * c) <= o.ez;
                });
            const frei = (x, z) =>
                !this._imGrundriss(x, z, h) &&
                !imKasten(x - S.ox, z - S.oz) &&
                this._landAt(x, z, 0.2) &&
                !(this._wildnisTraegt(x, z) && this._forestStandDensity(x, z) > F.waldMax);
            const [pc, ps, mx, mz, m] = [Math.cos(pz.phi || 0), Math.sin(pz.phi || 0), S.ox + pz.cx, S.oz + pz.cz, (n - 1) / 2]; // prettier-ignore
            const welt = (u, w) => ({ x: mx + u * pc + w * ps, z: mz - u * ps + w * pc });
            Z = S.feldRasterBau = { plan, bau, zellen: new Uint8Array(n * n), frei, welt, m, k: 0 };
        }
        const [t0, budget] = [performance.now(), AnazhRealm.GEDAECHTNIS_EIMER.scheibeMs];
        do {
            const [i, j] = [Math.floor(Z.k / n), Z.k % n];
            const q = Z.welt((i - Z.m) * F.zelleM, (j - Z.m) * F.zelleM);
            Z.zellen[Z.k++] = Z.frei(q.x, q.z) ? 1 : 0;
        } while (Z.k < n * n && performance.now() - t0 < budget);
        if (Z.k < n * n) return null;
        S.feldRasterBau = null;
        return (S.feldRaster = { plan, bau, zellen: Z.zellen, frei: Z.frei, welt: Z.welt });
    }
    // DIE KUNDEN DES ABENDS (platz5, Schlange A16; Gebot 7): die Runden derer, die am Abend des Programms einkaufen (die Kette ihres Tags
    // ohne die Stände des Spiels, koerper `tagesKette` · `tagesZiel` je halbe Stunde) — ein Gedächtnis unter dem Schlüssel SEINER Glieder
    // (`BEWOHNER_GEDAECHTNIS.kunden`), der Liste und des Tags, gerechnet über Bilder: je Takt Köpfe, bis `GEDAECHTNIS_EIMER.scheibeMs`
    // verbraucht ist (wenigstens einer); wessen Runde schon zählt, wird nicht mehr gefragt (dieselbe Menge). → die Menge der Runden |
    // null, solange sie rechnet. Bis hier rechnete `_spielProgramm` die 695 Ketten von Daetert in EINEM Takt: 397 ms (OMEN 9.12.),
    // nach jedem Tausch, der ein Glied des Abends traf, ein Stocker von 498 ms (Akt 554), davor 704 ms (platz4)
    _spielKunden(S, tag) {
        const KC = window.__koerperCore;
        const sl = this._bewohnerGedaechtnisSchluessel("kunden");
        let M = S.kunden;
        if (M && M.schluessel === undefined) M.schluessel = sl;
        if (!M || M.liste !== S.liste || M.tag !== tag || M.schluessel !== sl)
            M = S.kunden = { liste: S.liste, tag, schluessel: sl, i: 0, runden: new Set(), fertig: false };
        if (M.fertig) return M.runden;
        const PG = KC.SPIEL_GESETZ.programm;
        const L0 = S.liste || [];
        const t0 = performance.now();
        const budget = AnazhRealm.GEDAECHTNIS_EIMER.scheibeMs;
        while (M.i < L0.length && performance.now() - t0 < budget) {
            const b = L0[M.i++];
            const r = b.orte.einkaufRunde;
            if (!r || M.runden.has(r)) continue;
            const K = KC.tagesKette(b.same, b.rolle, Object.assign({}, b.orte, { spiel: null }), 0, b.krank === true, () => 0); // prettier-ignore
            for (let h = PG.ab; h < PG.bis; h += 0.5)
                if (KC.tagesZiel(K, h).akt === "einkauf") {
                    M.runden.add(r);
                    break;
                }
        }
        if (M.i < L0.length) return null;
        M.fertig = true;
        return M.runden;
    }
    // DAS PROGRAMM RECHNET ÜBER BILDER (platz5, Schlange A16; Gebot 7): der Kern rechnet es in Schritten (koerper `spielProgrammSchritte`),
    // der Wirt zahlt je Takt Schritte, bis `GEDAECHTNIS_EIMER.scheibeMs` verbraucht ist (wenigstens einer) — gemerkt in `S.spielBau`
    // unter Tag, Sekunden der Stunde, Liste, Kunden und Schlüssel; bis es steht, steht das Programm, das schon stand (undefined). Die
    // Gäste sehen ihre Orte ohne die Stände des alten Programms (`spiel: null`), erst das fertige setzt sie. Bis hier rechnete
    // `spielProgramm` den Abend von Daetert in EINEM Bild: 48–77 ms (OMEN 9.12.)
    _spielProgramm(S, tag, sek, ku, sl) {
        const L0 = S.liste || [];
        let Z = S.spielBau;
        if (!Z || Z.tag !== tag || Z.sek !== sek || Z.liste !== L0 || Z.ku !== ku || Z.sl !== sl) {
            Z = S.spielBau = this._spielProgrammBeginn(S, tag, sek, ku);
            // DAS WARTENDE FELD IST KEIN ABEND OHNE SPIEL (platz5 10.12., Rot zuerst 6dcbdc6cec; Satz 8): wartet das Feld (das Raster
            // rechnet über Bilder, eine Höhe des Bodens fehlt), steht das Programm, das schon stand — bis hier fiel es auf null, jeder
            // Gast verlor seinen Stand und sprang an den Ort seines Abends ohne Spiel und zurück (Folge OMEN, Daetert: #329 17,68 m
            // „zeile abgang“, #321 20,65 m „zug sofort“ in einem Bild — Bohannon 1997: ≤ 0,08 m je Bild)
            if (!Z.it && S.feldWartet && S.spiel) return ((S.spielBau = null), undefined);
            if (!Z.it) {
                S.spielBau = null;
                for (const b of L0) b.orte.spiel = null;
                return null;
            }
            Object.assign(Z, { tag, sek, liste: L0, ku, sl });
        }
        const r = AnazhRealm.scheibeFahren(Z.it, AnazhRealm.GEDAECHTNIS_EIMER.scheibeMs);
        if (!r.done) return undefined;
        S.spielBau = null;
        for (const b of L0) b.orte.spiel = null;
        return r.value ? this._spielProgrammFertig(S, Z, r.value) : null;
    }
    // der Beginn des Programms: Feld, Gäste, Grund und Kunden — → { it } (der Schritt des Kerns und was sein Ende braucht) | { it: null }
    _spielProgrammBeginn(S, tag, sek, ku) {
        const KC = window.__koerperCore;
        const pz = S.plan.platz;
        const L0 = S.liste || [];
        if (!pz || !L0.length) return { it: null };
        // DAS FELD IST FREI (koerper `spielFeldWahl`, `_spielFeld`): der Ort des Spiels ist das nächste freie Rechteck um den Platz —
        // nie die Tafeln des Platzes; fehlt eine Höhe des Bodens noch, wartet der Abend (der nächste Takt fragt neu)
        const FW = this._spielFeld(S);
        S.feldWartet = !!(FW && FW.wartet);
        if (!FW || FW.wartet) return { it: null };
        const { L, B } = FW;
        const [pc, ps, mx, mz] = [Math.cos(pz.phi || 0), Math.sin(pz.phi || 0), S.ox + pz.cx, S.oz + pz.cz];
        // das Feld (u längs, w quer) um seine Mitte im Raster des Platzes (`_spielFeld`: FW.u, FW.w) und in der Welt
        const welt = (u, w) => {
            const [lx, lz] = FW.quer ? [FW.u + w, FW.w + u] : [FW.u + u, FW.w + w];
            return { x: mx + lx * pc + lz * ps, z: mz - lx * ps + lz * pc };
        };
        const o0 = welt(0, 0);
        const blick = (b) => ((q) => Math.atan2(q.x - o0.x, q.z - o0.z))(welt(Math.sin(b), Math.cos(b)));
        const R = Math.max(pz.ex, pz.ez) + AnazhRealm.BEWOHNER.platzRandM;
        const RO = KC.TAGES_GESETZ.rollen;
        const [gaeste, wer] = [[], []];
        const kand = L0.filter((b) => b.koennen && b.genom && !(RO[b.rolle] && RO[b.rolle].regenfest));
        // (die Orte des Tags ohne die Stände des Programms, das noch steht — der Kern fragt den Tag ohne sie)
        const ohne = new Map(kand.map((b) => [b, Object.assign({}, b.orte, { spiel: null })]));
        // (die Wertung des Buchs, ist es bis gestern voll: die Tische paaren nach ihr — `_spielEloTakt`, koerper `spielProgramm`)
        const EB = S.elo && S.elo.liste === L0 && S.elo.bis >= tag - 1 ? S.elo.buch : null;
        const elo = (b) => (EB ? (EB[b.same >>> 0] || { r: KC.SPIEL_GESETZ.arten.brett.elo.start }).r : undefined);
        // (Rolle und Orte des Tags: wer heute spielt, ist Gast, wo immer er wohnt — koerper `spielGaesteWahl`)
        const wo = kand.map((b) => ({
            abend: b.orte.abend,
            heim: b.orte.heim,
            same: b.same,
            rolle: b.rolle,
            orte: ohne.get(b),
        }));
        for (const i of KC.spielGaesteWahl(wo, mx, mz, R)) {
            const b = kand[i];
            const d = this._dialsAusGenom(b.genom);
            const P = KC.labProportionen(d);
            const U = b.uebung;
            // die Klasse nach dem Geschlecht, das sein Leib zeigt (`_bewohnerZeigt`); Masse, Beine und Kraft sind die seines Genoms
            gaeste.push({ same: b.same, rolle: b.rolle, mann: this._bewohnerZeigt(b).sex <= 0.5, alterJ: b.alter, masse: d.mass, beinM: (P.thighLen + P.calfLen) * KC.leibMassstab(), kraft: b.koennen.kraft, kampf: U.kampf.koennen, brett: U.brett.koennen, elo: elo(b), orte: ohne.get(b) }); // prettier-ignore
            wer.push(b);
        }
        // DER GRUND TRÄGT DEN STAND (leib-ruhe 2): Land, kein Stück des Platzes, kein Bau — und keine Wand am Leib (die EINE Frage
        // jedes Stands, `_bewohnerWand` mit `stand`: der Mast der Laterne, die Theke, die Kiste) noch der Tritt einer Laterne des
        // Plans (fachwerk AUSSTATTUNG.laterne, sie steht erst mit dem Erlebnis des Dorfs). Die Trauben der Zuschauer fragt der Kern
        // selbst (`feld.frei`): sie rücken ganz, statt dass einer fällt. Bis hier stand der Ring auch im Mast der Laterne.
        const FC = window.__fachwerkCore;
        const mast = FC.AUSSTATTUNG.laterne.tritt.r + AnazhRealm.BEWOHNER.saumM;
        const masten = (S.plan.laternen || []).filter(
            (l) => l && !l.wand && Number.isFinite(l.x) && Number.isFinite(l.z)
        );
        const traegt = (q) =>
            this._landAt(q.x, q.z) &&
            !FC.imPlatzStueck(S.plan, q.x - S.ox, q.z - S.oz, AnazhRealm.BEWOHNER.saumM, false) &&
            !["haus", "bau"].includes(this._imGrundriss(q.x, q.z, 0.5)) &&
            !masten.some((l) => Math.hypot(q.x - S.ox - l.x, q.z - S.oz - l.z) < mast) &&
            !this._bewohnerWand(q, q, true);
        // DER KUNDE VOR DER BUDE HÄLT SEINEN RAUM (leib-ruhe 3): wer am Abend des Programms einkauft (die Kette seines Tags ohne die
        // Wege, koerper `tagesKette` · `tagesZiel`, je halbe Stunde gelesen), steht an den Punkten seiner Runde (`orte.einkaufRunde`:
        // vor einer Bude, ihr zugewandt) — im Raster der Liste nehmen sie keinen Raum. Die Traube hält zu jedem den Raum eines Stands
        // (`BEWOHNER.raumM`). Bis hier stand ein Kunde 0,9 m neben einer Traube und band zwei zu EINER Menge von sechs (stadt-voll
        // um 0,8 Uhr). Die Runden der Kunden sind ein Gedächtnis über Bilder (`_spielKunden`, `ku`).
        const raum = AnazhRealm.BEWOHNER.raumM;
        const kunden = [...ku].flat().filter((p) => Math.hypot(p.x - mx, p.z - mz) <= R);
        // (jede Reihe steht auf dem Grund, der ein Spiel trägt — dieselbe Frage wie das Feld, `_spielFeld` frei: die Gasse, der
        // Acker und die Tafel tragen keine Traube)
        const frei = (u, w) =>
            ((q) => FW.frei(q.x, q.z) && traegt(q) && !kunden.some((p) => Math.hypot(p.x - q.x, p.z - q.z) < raum))(welt(u, w)); // prettier-ignore
        const it = KC.spielProgrammSchritte(S.plan.seed >>> 0, tag, gaeste, { L, B, frei }, sek);
        return { it, welt, blick, traegt, wer, gaeste, feld: { L, B } };
    }
    // das Ende des Programms: die Auftritte des Kerns werden Stände in der Welt → { programm, welt, wer, gaeste, feld }
    _spielProgrammFertig(S, Z, programm) {
        const { welt, blick, traegt, wer } = Z;
        programm.auftritte.forEach((A, i) => {
            const auf = [];
            for (const e of A) {
                const q = welt(e.x, e.z);
                if (!traegt(q)) continue;
                const a = { von: e.von, bis: e.bis, akt: e.akt, x: q.x, z: q.z, blick: blick(e.blick), tempo: e.tempo || 0, gegner: e.gegner ?? null }; // prettier-ignore
                // DIE LAGEN DER PARTIE (koerper `spielLage`): je Aktion der Ort, an den er läuft — wo der Grund eine nicht trägt, hält er
                // die Lage davor (dasselbe Ziel: kein neuer Weg)
                if (e.lagen) {
                    a.lagen = [];
                    for (const l of e.lagen) {
                        const p = welt(l.x, l.z);
                        const vor = a.lagen.length ? a.lagen[a.lagen.length - 1] : null;
                        a.lagen.push(traegt(p) ? { von: l.von, x: p.x, z: p.z, blick: blick(l.blick), tempo: l.tempo, wegM: l.wegM } : vor || { von: l.von, x: a.x, z: a.z, blick: a.blick, tempo: l.tempo, wegM: 0 }); // prettier-ignore
                    }
                }
                auf.push(a);
            }
            if (!auf.length) return;
            wer[i].orte.spiel = auf;
            this._bewohnerWecken(S, wer[i]);
        });
        return { programm, welt, wer, gaeste: Z.gaeste, feld: Z.feld };
    }

    // DER ORT DES WEICHENS (`_bewohnerWeichen`), ohne ihn zu setzen: wohin der Zeuge b vor der Tat am Ort o wiche — `{ ort, soll }`
    // oder null (sein Soll liegt jenseits des Kreises oder drinnen, kein Ort trägt). Leser: das Weichen selbst und die Kreatur-Linse
    // (begegnung: sie wählt ihren Zeugen nach dem Ort, den ihm das Gesetz gäbe — der vierte Gang geht durch ihn)
    _bewohnerWeichOrt(S, b, o, stunde, belegt) {
        const B = { x: o.x, z: o.z, r: AnazhRealm.BEWOHNER.zeugeM };
        const R = AnazhRealm._furchtGesetz().fluchtRadius(B, null, false);
        const soll = this._bewohnerSoll(b, stunde);
        if (soll.drinnen || Math.hypot(soll.ziel.x - o.x, soll.ziel.z - o.z) >= R) return null;
        const p = { x: b.leib.position.x, z: b.leib.position.z };
        const [T, d2] = [{ minX: o.x, maxX: o.x, minZ: o.z, maxZ: o.z }, (p.x - o.x) ** 2 + (p.z - o.z) ** 2 - 1e-6];
        const fern = (w) => !!w && [p, ...w].every((e, i, v) => !i || this._streckeBoxAbstand2(T, v[i - 1].x, v[i - 1].z, e.x, e.z) >= d2); // prettier-ignore
        const [fort, gesehen] = [[], new Set()];
        for (const x of S.liste)
            for (const q of AnazhRealm.BEWOHNER.staende.map((k) => x.orte[k]))
                if (q && !gesehen.has(q) && !belegt.has(q) && Math.hypot(q.x - o.x, q.z - o.z) >= R) { gesehen.add(q); fort.push([Math.hypot(q.x - p.x, q.z - p.z), q]); } // prettier-ignore
        // DER ERSTE SCHRITT IST JEDEM WEG ÜBER DAS NETZ GLEICH (flucht-anschluss): jenseits der Geraden (`direktM`) beginnt jede
        // Strecke vom Zeugen (`v`, EIN Ort für alle) an seinem Ort am Netz (`_bewohnerAmNetz`: Anschluss oder Ausweg) — liegt der
        // neben der Fahrbahn (die Strecke streicht ihn nie) und führt schon dieser Schritt näher an die Tat, trägt keiner der
        // fernen Orte (`netzFern` falsch): die Strecke fragt nur, wo die Gerade tragen kann. Dasselbe Urteil — bis hier ging die
        // Flucht ihre Orte nah zuerst Strecke um Strecke durch (an stadt-voll 666 Strecken, 103 396 Proben der Fahrbahn je Takt).
        const v = { ...p };
        let netzFern = null;
        const fragen = (q) => {
            if (Math.hypot(q.x - v.x, q.z - v.z) < AnazhRealm.BEWOHNER.direktM) return true;
            if (netzFern === null) {
                const N = this._bewohnerNetz(S), A = this._bewohnerAmNetz(N, v, true), f = A.aus || (A.k >= 0 ? N.knoten[A.k] : null); // prettier-ignore
                netzFern = !!f && ((S.verkehr && this._verkehrAufSpur(S, f.x, f.z, 0)) || fern([f]));
            }
            return netzFern;
        };
        let [, ort] = fort.sort((a, c) => a[0] - c[0]).find(([, q]) => fragen(q) && fern(this._bewohnerStrecke(S, v, q, 0, 0, true, b))) || []; // prettier-ignore
        for (const w of ort ? [] : [0, 0.5, -0.5, 1, -1]) {
            const [c, n, d] = [Math.cos(w), Math.sin(w), Math.sqrt(d2 + 1e-6) || 1], [vx, vz] = [((p.x - o.x) * c - (p.z - o.z) * n) / d, ((p.x - o.x) * n + (p.z - o.z) * c) / d]; // prettier-ignore
            const q = { x: o.x + vx * R, z: o.z + vz * R, blick: Math.atan2(vx, vz) };
            if (!ort && this._landAt(q.x, q.z) && !["haus", "bau"].includes(this._imGrundriss(q.x, q.z, 0.5)) && !this._bewohnerWand(p, q) && fern([q])) ort = q; // prettier-ignore
        }
        return ort ? { ort, soll } : null;
    }

    // DIE GEFAHR DES BRANDS (same.kopplung.ereignis#2, front-leben): die Quelle ist das EINE Brand-Feld (`state.brandFeld`,
    // stamm/feld-brand.js) — kein zweites Feuer-Register. Gefahr trägt jede Zelle des Lebens-Rasters (LIFE_FIELD.cell), die
    // brennt (`t0` gesetzt), und jede ihrer acht Nachbarinnen (der Saum: die Front kriecht im Gras eine Zelle in Minuten, wer am
    // Saum steht, geht, bevor sie ihn erreicht) — je Zelle die früheste Zündung, die sie gefährdet (Schlüssel wie das Raster der
    // Siedlung). Gebaut EINMAL je Stand des Felds (Uhr, Größe, Fortschritt der Zündungen), für jede Siedlung; ohne Brand null.
    _bewohnerBrandGefahr() {
        const bf = this.state.brandFeld;
        if (!bf || !bf.size) return null;
        const R = this._brandRest;
        const k = this._brandUhr + ":" + bf.size + ":" + (R ? R.t + "/" + R.i : "-");
        const H = this._bewohnerBrand;
        if (H && H.k === k) return H;
        const G = new Map();
        for (const z of bf.values()) {
            if (z.t0 === null) continue;
            for (let i = -1; i <= 1; i++)
                for (let j = -1; j <= 1; j++) {
                    const q = (z.cx + i) * 2097152 + (z.cz + j);
                    const t = G.get(q);
                    if (t === undefined || z.t0 < t) G.set(q, z.t0);
                }
        }
        return (this._bewohnerBrand = { k, G });
    }

    // DER ORT OHNE GEFAHR nächst (x, z): Ring um Ring der Zellen (bis `BEWOHNER.brandRinge`) die erste Zelle ohne Gefahr — ihr
    // Punkt nächst (x, z), sonst ihre Mitte —, auf Land, nicht im Wasser, in keinem Grundriss; der nächste im ersten Ring, der
    // einen trägt. Ohne einen: null (er bleibt, laut ist der Rufer).
    _bewohnerBrandOrt(x, z, G) {
        const cs = AnazhRealm.LIFE_FIELD.cell;
        const [cx, cz] = [Math.floor(x / cs), Math.floor(z / cs)];
        const frei = (q) => this._landAt(q.x, q.z) && !this._nassAt(q.x, q.z) && !["haus", "bau"].includes(this._imGrundriss(q.x, q.z, 0.5)); // prettier-ignore
        let best = null;
        let bd = Infinity;
        for (let d = 0; d <= AnazhRealm.BEWOHNER.brandRinge && !best; d++)
            for (let i = -d; i <= d; i++)
                for (const [ix, iz] of d
                    ? [
                          [cx + i, cz - d],
                          [cx + i, cz + d],
                          [cx - d, cz + i],
                          [cx + d, cz + i],
                      ]
                    : [[cx, cz]]) {
                    if (G.has(ix * 2097152 + iz)) continue;
                    const nah = { x: Math.min(Math.max(x, ix * cs + 1), (ix + 1) * cs - 1), z: Math.min(Math.max(z, iz * cs + 1), (iz + 1) * cs - 1) }; // prettier-ignore
                    const q = frei(nah) ? nah : { x: (ix + 0.5) * cs, z: (iz + 0.5) * cs };
                    const dq = Math.hypot(q.x - x, q.z - z);
                    if (dq < bd && (q === nah || frei(q))) [best, bd] = [q, dq];
                }
        return best;
    }

    // DIE SCHAU DER SIEDLUNG vor der Front (`_tickBewohner`, je Stand des Felds): wer in der Gefahr steht (draußen oder drinnen)
    // oder dessen Ziel in ihr liegt, flieht an den nächsten Ort ohne Gefahr (`_bewohnerBrandOrt`) und hält ihn, solange der Brand
    // lebt (`b.brand`, gelesen im Soll `_bewohnerSoll`); wer drinnen war, tritt aus seiner Tür. SEINE FLUCHT BEGANN, ALS DIE
    // GEFAHR SEINEN ORT ERREICHTE (die früheste Zündung dort, die Uhr der Welt): wer den Brand nicht im Takt sah — der Ruhende, ein
    // Brand, der seiner Uhr vorauslief —, steht, wo ihn seine Flucht im Tempo seines Leibs jetzt sähe (wie die Ankunft
    // `_bewohnerAnkunft`: f(t), nie die Lage vor dem Brand); der Rest des Wegs geht im Takt. Liefert, ob eine Lage wechselte.
    _bewohnerBrandSchau(S, stunde) {
        const H = this._bewohnerBrandGefahr();
        if (!H || S.brandK === H.k) return false;
        S.brandK = H.k;
        const cs = AnazhRealm.LIFE_FIELD.cell;
        const jetzt = this.state.spielZeit;
        const gefahr = (q) => H.G.get(Math.floor(q.x / cs) * 2097152 + Math.floor(q.z / cs));
        let anders = false;
        for (const b of S.liste || []) {
            const g = b.leib;
            if (!g || b.amSteuer || b.ankunft) continue;
            const von = b.drinnen ? b.orte.tuer : g.position;
            const t0 = gefahr(von);
            const ziel = b.brand ? b.brand.ort : b.ziel;
            if (t0 === undefined && !(ziel && gefahr(ziel) !== undefined)) continue;
            const ort = this._bewohnerBrandOrt(von.x, von.z, H.G);
            if (!ort) continue;
            this._bewohnerWecken(S, b);
            b.brand = { ort };
            if (t0 !== undefined) {
                const [x0, z0] = [von.x, von.z];
                if (b.drinnen) {
                    [b.drinnen, b.hinaus, g.userData._drinnen] = [false, false, false];
                    this._bewohnerStellen(b, g, x0, z0);
                }
                const d = Math.hypot(ort.x - x0, ort.z - z0);
                const w = d > 0 ? Math.min(1, (Math.max(0, jetzt - t0) * b.tempo) / d) : 1;
                if (w > 0) this._bewohnerStellen(b, g, x0 + (ort.x - x0) * w, z0 + (ort.z - z0) * w);
                [b.vx, b.vz, b.lageNeu] = [0, 0, true];
                this._bewohnerRasterLage(S, b);
            }
            // der Weg der Flucht beginnt hier (kein Stand, keine Lage des Tags, nichts aufzuholen)
            [b.da, b.weg, b.tag, b.platz] = [false, null, null, false];
            this._bewohnerZiel(b, stunde);
            b.zielUhr = NaN;
            anders = true;
        }
        return anders;
    }

    // DAS SOLL DER STUNDE (mensch.K2): der Plan des Gesetzes (koerper-core `tagesPlan`) aus dem Samen, der Rolle seines
    // Hauses und den Orten seiner Bindung (`_bewohnerListe`) — drinnen ist das Ziel die Tür. Liefert { ziel, drinnen, akt }. Leser: das Ziel
    // (`_bewohnerZiel`), die Wende (`_bewohnerWende`). DER REGEN (mensch.kopplung.leben): das Gesetz liest den Regen, der fällt —
    // den Kanal `rain` des EINEN Wetter-Felds an seiner Tür (`_wetterFeldAm`, wetter-am-ort: nah am Spieler das Feld seines Worts
    // samt Übergang, wie Himmel, Tropfen und Nässe es lesen, fern die Front über dem Dorf und sein Steigungsregen); je planH liest
    // jeder seinen Plan neu (`_tickBewohner`), so leert der Regen den Platz. Bis wetter-am-ort regnete es in jedem Dorf der Welt
    // im Wort am Spieler.
    // AM STEUER IST SEIN WERK SEIN WAGEN (Leiter mensch.netz.verkehr, w28-fahrer-am-steuer): wen sein Plan am Werk sieht und wer am Steuer
    // sitzt, ist, wo sein Wagen ist — die EINE Lage, die der Verkehr schreibt und an der sein Leib sitzt (`_verkehrSitz`); der
    // Stand neben dem Platz ist nur der Ort, an dem er ein- und aussteigt. Bis hier nannte das Soll den Stand, während der Leib im
    // Wagen fuhr: zwei Orte für einen Menschen (bevoelkerung#1, main 7de938ab, Radeon: der Fahrer an Ort 0 und 1 zu jeder der
    // vier Uhren 5–18 m neben seinem Soll, ungezählt).
    // DIE KETTE SEINES TAGS (koerper `tagesKette`, die Ankunft zur Stunde): der Aufbruch je Abschnitt um die Gehzeit seines Wegs
    // davor — die Länge des Pfads, den sein Leib vom Stand des vorigen Abschnitts zum Stand dieses geht (`_bewohnerPfadM`, werk-am-ort)
    // ÷ das Tempo seines Gangs (`gangTempo` hält es während eines Laufs) ÷ die Sekunden der Stunde (`_bewohnerStundeSek`). Gemerkt,
    // solange ihre Eingänge stehen: der Regen an seiner Tür, das Feld seines Lebenslaufs, seine Rolle, sein Werk, sein Stand am
    // Platz, sein Besuch, das Spiel des Abends, sein Einkauf, jeder ihrer Pfade (`pfade`).
    // Vor seiner Geburt (kein Leib, kein Tempo) geht er keinen Weg: die Kette ohne Gehzeit, ungemerkt — ihre Pfade misst sie
    // schon (das Werk der Pfade, `_bewohnerPfadeWerk`).
    // DER EINKAUF DES HAUSHALTS (koerper TAGES_GESETZ.einkauf, `tagesEinkaeufer`): je Haushalt — die Leute hinter EINER Tür — geht
    // EINER am Markt-Morgen zum Markt; der Kern wählt ihn aus Samen und Rolle der Seinen (der Erwachsene, dessen Werk am
    // spätesten beginnt; wer einen Posten hat, nur, wenn kein anderer da ist). Gewählt, wenn jede Rolle steht (nach dem Händler
    // am Stand, der Wache und dem Fahrer am Steuer), unter denen mit Stand am Platz — die Liste gab ihn dem Einkäufer nach der
    // Rolle seines Hauses zuerst (`_bewohnerListe`). Sein Ort ist sein Stand am Platz (`orte.einkauf`), die Kette misst den Pfad
    // dorthin (`_bewohnerPfadM`); er kauft für die Erwachsenen seines Hauses (`orte.einkaufFuer`, koerper
    // `tagesEinkaufFuer`); ein Haushalt ohne Stand am Platz kauft nicht (laut gezählt: `S.ohneEinkauf`). Bis
    // hier ging jeder Mensch jeden Morgen über den Markt (morgenPlatzH 1 h): an stadt-voll 1 356 Gänge, um 8 Uhr 140 mit dem Markt
    // zum Ziel, und die Leute des Markts standen erst mit ihrem Werk dort.
    _einkaufAnlegen(S) {
        const KC = window.__koerperCore;
        if (typeof KC.tagesEinkaeufer !== "function") return AnazhRealm._kernPflichtBruch("koerper:tagesEinkaeufer");
        if (typeof KC.tagesEinkaufFuer !== "function") return AnazhRealm._kernPflichtBruch("koerper:tagesEinkaufFuer");
        const H = new Map();
        for (const b of S.liste) {
            b.orte.einkauf = null;
            b.orte.einkaufFuer = 0;
            b.orte.einkaufDurch = null;
            const L = H.get(b.orte.tuer);
            if (L) L.push(b);
            else H.set(b.orte.tuer, [b]);
        }
        S.ohneEinkauf = 0;
        // (die Stände, die der Runde eines Einkäufers fehlen: die Liste stellte seinem Haus weniger, als der Kern ihm gibt —
        // die Buden voll, oder sie stellte sie einem anderen, den die Rolle danach nahm)
        S.rundeKurz = 0;
        for (const L of H.values()) {
            const mit = L.filter((b) => b.orte.platz);
            const w = KC.tagesEinkaeufer(mit.map((b) => ({ same: b.same, rolle: b.rolle })));
            if (w >= 0) {
                mit[w].orte.einkauf = mit[w].orte.platz;
                mit[w].orte.einkaufFuer = KC.tagesEinkaufFuer(L.map((b) => ({ same: b.same, rolle: b.rolle })));
                // (wer mit ihm wohnt, für den kauft er: sein Teil der Besorgung ist getragen — koerper `_tagesWoche` einkaufDurch)
                for (const b of L) if (b !== mit[w] && b.rolle !== "kind") b.orte.einkaufDurch = mit[w].same;
                S.rundeKurz += Math.max(0, KC.tagesEinkaufStaende(mit[w].same) - 1 - (mit[w].orte.einkaufRunde || []).length); // prettier-ignore
            } else if (KC.tagesEinkaeufer(L.map((b) => ({ same: b.same, rolle: b.rolle }))) >= 0) S.ohneEinkauf++;
        }
    }
    _bewohnerKette(b, regen) {
        const KC = window.__koerperCore;
        if (typeof KC.tagesKette !== "function") return AnazhRealm._kernPflichtBruch("koerper:tagesKette");
        const o = b.orte;
        const k = b.kette;
        const v = b.gangTempo ?? b.tempo;
        const S = b.sied;
        // DIE GEHZEIT IN STUNDEN TRÄGT DIE LÄNGE DER STUNDE (`sek`): wer die Länge des Tags stellt (der Regler, die Aufnahme mit
        // stehender Uhr), dem gilt die Kette von vorher nicht mehr — bis hier blieb sie gemerkt, und die stehende Uhr der Aufnahme
        // (1e12 min, Gehzeit 0) trug sie in den Tag von 60 min: an stadt-voll gingen um 10 Uhr 14 von 89 Kindern
        // (jedes vierte der Liste) noch zu ihrem Spiel, aufgebrochen zur Wende statt um die Gehzeit davor (bevoelkerung#2: „kind
        // spiel 233,8 m“)
        const sek = this._bewohnerStundeSek();
        // prettier-ignore
        if (k && k.sek === sek && k.tag === o.tag && k.regen === regen && k.krank === b.krank && k.rolle === b.rolle && k.werk === o.werk && k.platz === o.platz && k.besuch === o.besuch && k.spiel === o.spiel && k.einkauf === o.einkauf && k.einkaufFuer === o.einkaufFuer && k.durch === o.einkaufDurch && k.runde === o.einkaufRunde && k.v === v && (k.pfadNr === this._bewohnerPfadNr || (k.pfade.every((w) => this._bewohnerPfadM(S, b, w.a, w.e) === w) && ((k.pfadNr = this._bewohnerPfadNr), true)))) return k.K;
        // DER WEG OHNE PFAD ZÄHLT BEIM NAMEN, nie still als null Gehzeit: ein Abschnitt ohne Stand (`ohne.ort`) oder ohne Weg
        // (`_bewohnerPfadM` → Infinity, `ohne.netz`) trägt die Kette als Zahl mit dem Paar der Orte (`K.ohne`) — die Probe liest sie
        const ohne = { ort: 0, netz: 0, wo: [] };
        const pfade = [];
        // sein Stand je Abschnitt, wie ihn das Soll nennt: drinnen die Tür, sonst der Ort des Plans (am Steuer der Stand, an dem
        // er ein- und aussteigt)
        const stand = (P) => (P ? (P.drinnen ? o.tuer : P.ort) : null);
        const geh = (von, nach, P0, P1) => {
            const [a, e] = [stand(P0), stand(P1)];
            if (!a || !e) return (ohne.ort++, ohne.wo.push(von + ">" + nach), 0);
            if (a === e) return 0;
            const w = this._bewohnerPfadM(S, b, a, e);
            pfade.push(w);
            if (!Number.isFinite(w.m)) return (ohne.netz++, ohne.wo.push(von + ">" + nach), 0);
            return v > 0 ? w.m / (v * sek) : 0;
        };
        const K = KC.tagesKette(b.same, b.rolle, o, regen, b.krank, geh);
        K.ohne = ohne;
        if (v > 0) b.kette = { K, sek, tag: o.tag, regen, krank: b.krank, rolle: b.rolle, werk: o.werk, platz: o.platz, besuch: o.besuch, spiel: o.spiel, einkauf: o.einkauf, einkaufFuer: o.einkaufFuer, durch: o.einkaufDurch, runde: o.einkaufRunde, v, pfade, pfadNr: this._bewohnerPfadNr }; // prettier-ignore
        return K;
    }
    // DER REGEN HÄLT BIS ZUR WENDE (mensch.menge.bevoelkerung#2): wen der Regen an seiner Tür heim schickte, der geht nicht in
    // dem Atemzug wieder los, in dem er nachlässt — der Regen seines Plans ist der höchste seit dem Beginn des Abschnitts, in dem
    // er stieg, bis zu dessen Wende (die nächste Grenze seiner Kette, koerper `tagesKette`); steigt er, gilt er sofort. Cools et
    // al. 2010 (TRR 2157, Tab. 3/4): wer im Regen umplant, verschiebt den Weg (Einkauf ≈ 24 %) oder sagt ihn ab — keiner kehrt
    // mitten im Abschnitt um. Gehalten wird nur, was der Takt der Stunde liest (die Uhr des Spiels: `stunde` = jetzt); jede
    // andere Frage (die Wende, die Probe einer anderen Stunde) liest den gehaltenen Regen nur in seinem Abschnitt und Spiel-Fenster.
    // Bis hier lebte das Soll im Takt des Felds: am Gerät (Radeon, cecf1d71) stand der Pendler daheim, 2 Spiel-s später sank der
    // Regen unter seine Schwelle, und sein Soll nannte das Werk 376,4 m fort (bevoelkerung#2 angetroffen 18 von 20).
    _bewohnerRegenBisWende(b, stunde, nass) {
        const st = this.state;
        const jetzt = ((((Number.isFinite(st.timeOfDay) ? st.timeOfDay : 0.5) % 1) + 1) % 1) * 24;
        const um = (x) => ((x % 24) + 24) % 24;
        const H = b.nass;
        const gilt = H && st.spielZeit - H.t < H.dauer * this._bewohnerStundeSek() && um(stunde - H.ab) < H.dauer;
        if (gilt && nass < H.wert) return H.wert;
        if (Math.min(um(stunde - jetzt), um(jetzt - stunde)) > 1e-6) return nass;
        const K = this._bewohnerKette(b, nass);
        const h = um(stunde - K.v - K.A);
        const w = K.kette.find((e) => e.auf > h + 1e-9);
        b.nass = { wert: nass, ab: stunde, t: st.spielZeit, dauer: w ? w.auf - h : 24 - h };
        return nass;
    }
    // WO DER MENSCH IST — wo(person, t) (Koordinator 4.12., „Leute als Funktion“): sein Tag aus Same, Rolle und Orten (koerper
    // `tagesKette`, die Gehzeit über die Luftlinie im Tempo seines Gangs — keine Wand, kein Pfad) und die Uhr: der Ort seines
    // Abschnitts (drinnen: die Tür), im Gang dazu der Ort, von dem er kommt. Die Kette gilt je Tag seiner Orte (gemerkt mit dem Tag,
    // der Länge der Stunde und seinem Werk, Platz und Besuch, `b.woK`, ≈ 0,4 ms einmal), die Frage je Stunde liest nur ihre
    // Abschnitte (≈ 1 µs). Der Leser: `_bewohnerBraucht` (wen der Blick trägt); der Leib, den das Auge sieht, geht weiter seinen Tag
    // nach `_bewohnerSoll` (die Kette über die Pfade).
    _bewohnerWo(b, stunde) {
        const KC = window.__koerperCore;
        const [o, sek] = [b.orte, this._bewohnerStundeSek()];
        const stand = (P) => (P ? (P.drinnen ? o.tuer : P.ort) : null);
        let C = b.woK;
        if (!this._bewohnerWoGilt(b, C, sek)) {
            // DIE FRIST DER KETTEN (Gebot 7): je Takt der Welt höchstens `BEWOHNER.woMs` neue Ketten — wer darüber fällt, ist in
            // diesem Takt unbekannt (null) und kommt im nächsten dran
            const st = this.state;
            if (this._woTakt !== st.spielZeit) [this._woTakt, this._woRest] = [st.spielZeit, AnazhRealm.BEWOHNER.woMs];
            if (!(this._woRest > 0)) return null;
            const t0 = performance.now();
            const v = b.gangTempo ?? b.tempo ?? 1.34;
            const geh = (von, nach, P0, P1) => {
                const [a, e] = [stand(P0), stand(P1)];
                return a && e && a !== e && v > 0 ? Math.hypot(e.x - a.x, e.z - a.z) / (v * sek) : 0;
            };
            C = b.woK = { K: KC.tagesKette(b.same, b.rolle, o, 0, b.krank, geh), tag: o.tag, sek, werk: o.werk, platz: o.platz, besuch: o.besuch, spiel: o.spiel }; // prettier-ignore
            this._woRest -= performance.now() - t0;
        }
        const K = C.K;
        const h = (((stunde - K.v - K.A) % 24) + 24) % 24;
        let i = 0;
        for (let j = 1; j < K.kette.length && K.kette[j].auf <= h; j++) i = j;
        const Ab = K.kette[i];
        const geht = i > 0 && Number.isFinite(Ab.an) && h < Ab.an;
        // DER FAHRER AM WAGEN, DER FERN FÄHRT (Leiter mensch.netz.verkehr, Koordinator 5.12.): seine Schicht am Werk ist der Wagen
        // auf seiner Linie zur Stunde (siedlung-verkehr `_verkehrLinieLage`) — der Blick trägt ihn dort, nie an seinem Platz; geboren,
        // tritt der Wagen am Punkt der Funktion in die Fahrt (`_verkehrEinsteigen`)
        if (!geht && b.wagen && b.wagen.fern && stand(Ab.p) === o.werk) {
            const L = this._verkehrLinieLage(b.wagen, stunde);
            if (L) return { ort: L, von: null, drinnen: false, wagen: true };
        }
        // (das Fenster der Antwort `ab`–`bis` in Stunden seiner Kette: so lange gilt dieselbe Antwort — der Leser `_bewohnerBraucht`)
        const naechst = i + 1 < K.kette.length ? K.kette[i + 1].auf : 24;
        const ab = i === 0 ? 0 : !geht && Number.isFinite(Ab.an) ? Math.max(Ab.auf, Ab.an) : Ab.auf;
        const bis = geht ? Math.min(Ab.an, naechst) : naechst;
        return { ort: stand(Ab.p), von: geht ? stand(K.kette[i - 1].p) : null, drinnen: !geht && !!Ab.p.drinnen, ab, bis }; // prettier-ignore
    }
    // GILT SEINE KETTE NOCH? (`b.woK`, `_bewohnerWo`): gemerkt mit dem Tag seiner Orte, der Länge der Stunde, Werk, Platz, Besuch und
    // den Auftritten des Abends — die EINE Frage für die Kette und das Gemerkte des Blicks (`_bewohnerBraucht`)
    _bewohnerWoGilt(b, C, sek) {
        const o = b.orte;
        return (
            !!C &&
            C.tag === o.tag &&
            C.sek === sek &&
            C.werk === o.werk &&
            C.platz === o.platz &&
            C.besuch === o.besuch &&
            C.spiel === o.spiel
        );
    }
    // KANN DER BLICK IHN TRAGEN? (vor der Kette, `_bewohnerBraucht`): je einer seiner Orte im Kegel oder einer seiner Wege zwischen
    // zwei Orten durch ihn (je Weg zwei Punkte der Geraden, in Dritteln) — sonst trägt ihn der Blick zu keiner Stunde seines Tags,
    // und seine Kette entsteht nie. Gemerkt je Stand des Kegels auf 8 m und 0,1 rad (`_stadtKegelStand`, `schluessel`).
    _bewohnerOrteImBlick(b) {
        const K = this._stadtKegelStand;
        if (!K) return true;
        const sk = K.schluessel || (K.schluessel = `${Math.round(K.x / 8)},${Math.round(K.z / 8)},${Math.round(Math.atan2(K.fx, K.fz) / 0.1)}`); // prettier-ignore
        const fern = !!(b.wagen && b.wagen.fern); // (der Fahrer am fernen Wagen: seine Linie, unten)
        if (b.woBlick && b.woBlick.sk === sk && b.woBlick.sp === b.orte.spiel && b.woBlick.fern === fern)
            return b.woBlick.ja;
        // (die Auftritte des Abends `orte.spiel` sind eine Liste von Orten: bis hier fiel sie durch — der Spieler, dessen einziger Ort
        // im Kegel das Feld ist, trug der Blick nie, er kam nach dem Sprung der Uhr nicht ans Feld; mit ihr an Daetert 7 von 11 im Feld)
        const P = [];
        for (const v of Object.values(b.orte))
            for (const q of Array.isArray(v) ? v : [v])
                if (q && Number.isFinite(q.x) && Number.isFinite(q.z)) P.push(q);
        let ja = P.some((q) => this._bewohnerImBlick(q));
        // DER FAHRER AM FERNEN WAGEN: die Orte seiner Linie (siedlung-verkehr `_verkehrLinieOrte`, je 10 m) — fährt sein Wagen durch den
        // Kegel, trägt ihn der Blick (dann fragt er die Stunde, `_bewohnerWo`)
        if (!ja && fern) ja = this._verkehrLinieOrte(b.wagen).some((q) => this._bewohnerImBlick(q));
        for (let i = 0; !ja && i < P.length; i++)
            for (let j = i + 1; !ja && j < P.length; j++)
                for (let t = 1; !ja && t < 3; t++) ja = this._bewohnerImBlick({ x: P[i].x + ((P[j].x - P[i].x) * t) / 3, z: P[i].z + ((P[j].z - P[i].z) * t) / 3 }); // prettier-ignore
        b.woBlick = { sk, sp: b.orte.spiel, fern, ja };
        return ja;
    }
    // IM BLICK (der Kegel des Schirms, `_stadtKegelStand` — derselbe, an dem die Häuser ihre Stufe bestellen, `_stadtAusserKegel`):
    // bis STADT_FERNE.kegelAbM rundum, dahinter im Kegel samt seinem Rand (`kegelRandGrad`) und dem Raum eines Menschen am Ort
    // (`kegelHausM`); ohne Kegel (kein Bild) trägt der Blick jeden.
    _bewohnerImBlick(q) {
        const K = this._stadtKegelStand;
        if (!K || !q) return true;
        const A = AnazhRealm.STADT_FERNE;
        const [dx, dz] = [q.x - K.x, q.z - K.z];
        const d = Math.hypot(dx, dz);
        if (d <= A.kegelAbM) return true;
        return (
            (dx * K.fx + dz * K.fz) / d >=
            Math.cos(Math.min(Math.PI, K.halb + Math.asin(Math.min(1, A.kegelHausM / d))))
        );
    }
    // WEN DER BLICK TRÄGT (Gebot 7, die Kosten am Schirm, nie an der Kopfzahl): gebaut (die Hülle, `_bewohnerGeburt`) und
    // gestellt (die Ankunft nach dem Sprung der Uhr, `_bewohnerAnkunft`) wird nur, wen der Blick trägt — wessen Hülle draußen im
    // Kegel steht, oder wessen Ort laut seinem Tag (`_bewohnerWo`) draußen im Kegel liegt; jeder andere IST die Funktion seines
    // Tags, kein Auftrag: er zählt nicht offen (`_weltOffen` `leute`, `_bewohnerMengeSteht`) und wartet auf keinen Takt. Wendet
    // sich der Blick, kommt er an den Ort, den sein Tag jetzt nennt. Bis hier stand jeder Kopf jeder Liste in der Schlange der
    // Geburten (2 je Takt) und nach jedem Sprung der Uhr in der der Ankunft (8 je Takt): an der Meister-Welt (OMEN C, Kopf
    // 48348fe7) kreiste `leute` 2 882 → 1 843 → 2 865 → 2 359 und erreichte nie 0 — keine Welt stand je.
    // Liefert true, false — oder null: sein Tag ist in diesem Takt noch nicht gelesen (die Frist der Ketten, `_bewohnerWo`); er
    // zählt offen, geboren und gestellt wird er erst, wenn er gelesen ist. Ohne Kegel (kein Bild, die Proben in node) trägt der
    // Blick jeden, wie bisher.
    // WAS DER LEIB NICHT TRÄGT, STEHT (bewohner3, mensch.menge.bild S2): die Antwort nach der Frage an den Leib hängt nur am Kegel (seine Werte,
    // nicht sein Objekt — der Cull-Takt baut ihn je Bild neu, `_stadtKegelNeu`), an seiner Kette (`b.woK`, `_bewohnerWoGilt`) und am
    // Abschnitt der Stunde (`_bewohnerWo` `ab`–`bis`) — gemerkt in `b.brauchtM`, gefragt wird erst wieder, wenn eins davon wechselt.
    // Bis hier fragte jedes Bild jeden Ungeborenen und Ankommenden neu, zweimal (`_weltOffen` `leute` und der Preis, `_bewohnerOffen`):
    // am Markt Daetert in Ruhe 268 Ungeborene und 147 Ankommende, ≈ 860 Fragen je Bild, die Kette (`_bewohnerWo`) darin 318 → 13 je
    // Bild; der Profi (Chou 2021: 33,3 ms je Bild) rechnet, was steht, nicht je Bild neu.
    _bewohnerBraucht(b, stunde) {
        if (b.leib === false) return false;
        const K = this._stadtKegelStand;
        if (!K) return true;
        if (b.leib && !b.drinnen && this._bewohnerImBlick(b.leib.position)) return true;
        const M = b.brauchtM; // (nach dem Leib: was folgt, hängt nie an ihm)
        if (
            M &&
            M.kx === K.x &&
            M.kz === K.z &&
            M.fx === K.fx &&
            M.fz === K.fz &&
            M.halb === K.halb &&
            M.C === b.woK &&
            M.fern === !!(b.wagen && b.wagen.fern)
        ) {
            const KK = M.C.K;
            const h = (((stunde - KK.v - KK.A) % 24) + 24) % 24;
            if (h >= M.ab && h < M.bis && this._bewohnerWoGilt(b, M.C, this._bewohnerStundeSek())) return M.ja;
        }
        if (!this._bewohnerOrteImBlick(b)) return false;
        const W = this._bewohnerWo(b, stunde);
        if (!W) return null;
        const ja = (W.von && this._bewohnerImBlick(W.von)) || (!W.drinnen && this._bewohnerImBlick(W.ort));
        if (!W.wagen && b.woK)
            b.brauchtM = { kx: K.x, kz: K.z, fx: K.fx, fz: K.fz, halb: K.halb, C: b.woK, fern: !!(b.wagen && b.wagen.fern), ab: W.ab, bis: W.bis, ja }; // prettier-ignore
        return ja;
    }
    // die Leute der Siedlung S, auf die der Blick wartet: ungeboren oder in der Ankunft, und vom Blick getragen
    // DER SPRUNG, DEN NOCH KEIN TAKT NAHM (EINE Uhr für Licht und Tag der Siedlung): stellt jemand die Uhr (die Tür `bild --uhr`, der
    // Schlaf, der Regler) um `sprungH` oder mehr, ist die Siedlung offen, bis ihr Takt den Sprung nahm (`_tickBewohner`: jeder Leib
    // kommt an, wo sein Tag ihn zu DIESER Stunde hat) — bis hier hieß sie zwischen dem Stellen und ihrem nächsten Takt „steht“: die
    // Tür schoss Daetert um 18,1 Uhr nach 0 Takten, Licht des Abends, die Leute an ihren Orten des Mittags, keine Partie im Bild.
    _bewohnerOffen(S) {
        if (!S.liste) return 0;
        const st = this.state.timeOfDay;
        const stunde = ((((Number.isFinite(st) ? st : 0.5) % 1) + 1) % 1) * 24;
        const dU = S.uhrStunde == null || S.gemeldet || (S.listeWerk && !S.lebt) ? 0 : Math.abs(stunde - S.uhrStunde);
        if (Math.min(dU, 24 - dU) >= AnazhRealm.BEWOHNER.sprungH) return 1;
        const W = this._bewohnerWarte(S, stunde);
        let n = 0;
        // (der Ungeborene, dessen Vorlage gebrochen ist, wird nie: er steht im Bruch-Buch, nie offen — `_bewohnerVorlageGebrochen`)
        for (const b of S.liste)
            if (
                (b.leib == null || b.ankunft) &&
                !(W && W.nein.has(b)) &&
                this._bewohnerBraucht(b, stunde) !== false &&
                !(b.leib == null && this._bewohnerVorlageGebrochen(S, b))
            )
                n++;
        return n;
    }
    // WER AUF DEN BLICK WARTET, WARTET NICHT IM TAKT (bewohner7, Gebot 7: die Kosten an Schirm und Änderung, nie an der Kopfzahl):
    // die Ungeborenen und Ankommenden, die der Blick nicht trägt (`_bewohnerBraucht` false), stehen in EINEM Stand je Siedlung
    // (`S.warte.nein`) — er gilt, solange der Kegel dieselben Werte trägt, die Liste dieselbe ist, die Uhr nicht springt und die
    // Stunde vor dem frühesten Ende eines ihrer Abschnitte liegt (`_bewohnerWo` ab–bis), höchstens `fernS` (der Takt des Ruhenden:
    // so spät liest auch er einen neuen Ort). Der Takt (Geburt, Ankunft, Plan) und `_bewohnerOffen` fragen nur, wer nicht in ihm
    // steht. Bis hier fragte jeder Takt jeden von ihnen zweimal: am Markt Daetert in Ruhe 196 Ungeborene und 158 Ankommende,
    // ≈ 1 100 Fragen je Bild. Das Band: der Profi rechnet die Menge nach Sicht und Änderung (Assassin's Creed Unity, GDC 2015:
    // ≈ 10 000 Leute, der Takt eines Menschen nach seiner Stufe im Blick).
    _bewohnerWarte(S, stunde) {
        const K = this._stadtKegelStand;
        if (!K || !S.liste) return null;
        const sek = this._bewohnerStundeSek();
        const wu = this._weltUhrSprung | 0;
        const W = S.warte;
        if (
            W &&
            W.liste === S.liste &&
            W.kx === K.x &&
            W.kz === K.z &&
            W.fx === K.fx &&
            W.fz === K.fz &&
            W.halb === K.halb &&
            W.sek === sek &&
            W.wu === wu &&
            stunde >= W.ab &&
            stunde < W.bis
        )
            return W;
        const nein = W && W.liste === S.liste ? (W.nein.clear(), W.nein) : new Set();
        let rest = AnazhRealm.BEWOHNER.fernS / sek; // (Stunden)
        for (const b of S.liste) {
            if (!(b.leib == null || b.ankunft) || this._bewohnerBraucht(b, stunde) !== false) continue;
            nein.add(b);
            const M = b.brauchtM;
            if (!M || M.C !== b.woK || M.kx !== K.x || M.kz !== K.z || M.fx !== K.fx || M.fz !== K.fz) continue; // (kein Ort im Kegel: bis der Kegel wechselt)
            const KK = M.C.K;
            const h = (((stunde - KK.v - KK.A) % 24) + 24) % 24;
            if (h >= M.ab && h < M.bis) rest = Math.min(rest, M.bis - h);
        }
        S.warte = { liste: S.liste, kx: K.x, kz: K.z, fx: K.fx, fz: K.fz, halb: K.halb, sek, wu, ab: stunde, bis: stunde + rest, nein }; // prettier-ignore
        return S.warte;
    }
    // DIE LAGE IM GANG IST f(KETTE, UHR) (bewohner27, mensch.menge.bevoelkerung#2; das Gesetz der Blase: wer nicht gesehen wird, IST
    // die Funktion seines Tags): geht er (Weg, nicht da, nicht drinnen), der Abschnitt der Kette seines Tags zur Stunde h und die
    // Meter `rest`, die sein Weg zu dessen Ort laut Kette noch trägt (koerper `tagesRest`, im Tempo und in der Stunde, mit denen
    // die Kette gelegt ist); `amZiel`: der Ort des Abschnitts ist sein Ziel (drinnen seine Tür) — dann ist die Kette die Uhr seines
    // Gangs. Sonst null. Leser: die Stichprobe (`_bewohnerAmPlan`), der Gang (`_bewohnerGehen`: Rückstand, der Ferne steht an ihm)
    // und die Ankunft (`_bewohnerAnkunft`). Bis hier zählte der Gang seinen Rückstand an einer eigenen Uhr (`uhr` − `zielUhr`, die
    // Sekunden der Takte seit seiner Wende): an der Meister-Welt 7.12. 23,84 Uhr standen 10 von 64 Angekommenen 11–66 m neben dem
    // Punkt ihrer Kette, ihr Rückstand nach der eigenen Uhr 0–10 m — sie holten nie auf.
    _bewohnerKetteRest(b, h) {
        const C = b.kette;
        if (!C || !C.K || !C.K.kette || !C.K.kette.length || !b.weg || b.da || b.drinnen) return null;
        const KC = window.__koerperCore;
        if (typeof KC.tagesRest !== "function") return AnazhRealm._kernPflichtBruch("koerper:tagesRest");
        const R = KC.tagesRest(C.K, h, C.v, C.sek);
        if (!Number.isFinite(R.rest)) return AnazhRealm._kernPflichtBruch("koerper:tagesKette an");
        R.amZiel = b.ziel === (R.p.drinnen ? b.orte.tuer : R.p.ort);
        return R;
    }
    // AM ORT SEINES PLANS (Meisterkarte 2 mensch.menge.bevoelkerung#2 „20 Stichproben-Personen ± 2 m angetroffen“): steht der
    // Mensch b zur Stunde h, wo sein Tag ihn sieht? Sein Soll der Stunde (`_bewohnerSoll`): drinnen → drinnen; am Steuer → der Leib
    // ≤ 2 m am Wagen; wer laut der Kette seines Tags geht (koerper `tagesKette`: der Abschnitt der Stunde, Aufbruch `auf`, Ankunft
    // `an`), ≤ 2 m am Punkt der Kette — `plan` Meter vor dem Ende seines Wegs ((an − Stunde) × Tempo × Sekunden der Stunde), über
    // den Leib, dahinter die gegangenen Punkte; der Umweg um einen Stehenden (`_um`) zählt nie, wer beiseite trat (`b.platz`) geht
    // von dort seinen Pfad; sonst der gezeichnete Leib ≤ 2 m am Ziel. Liefert { ok, d (m oder null), wie, akt }. EIN Leser für die
    // Zeile der Welt (`_bevoelkerungStichprobe`) und die Station werkort (scripts/lib/kreatur-mensch.cjs).
    _bewohnerAmPlan(S, b, h) {
        const ab = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
        const g = b.leib;
        const gez = !!g && !g.userData._drinnen && (g.visible || g.userData._satz === true || !!(this._kzBesitztFeld && this._kzBesitztFeld(g))); // prettier-ignore
        const z = this._bewohnerSoll(b, h);
        const amWagen = !!(z.ziel && b.wagen && b.wagen.entry && z.ziel === b.wagen.entry.position);
        // (der Rest seines Wegs laut Kette, der EINE Leser `_bewohnerKetteRest` — derselbe, zu dem sein Gang aufholt)
        const KR = !amWagen && g ? this._bewohnerKetteRest(b, h) : null;
        if (KR) {
            const plan = KR.rest;
            if (plan > 0) {
                const E = b.weg[b.weg.length - 1];
                const Q = b.platz ? this._bewohnerPfad(S, b, E, b.ziel) : null;
                const wi = Math.min(b.wi | 0, b.weg.length - 1);
                const W = [...b.weg.slice(wi), ...(Q || [])].filter((q) => !q._um);
                const V = [...b.weg.slice(0, wi).filter((q) => !q._um), g.position, ...W];
                let [rest, P] = [plan, V[V.length - 1]];
                for (let k = V.length - 1; k > 0 && rest > 0; k--) {
                    const l = ab(V[k - 1], V[k]);
                    const f = Math.min(1, rest / (l || 1));
                    P = { x: V[k].x + (V[k - 1].x - V[k].x) * f, z: V[k].z + (V[k - 1].z - V[k].z) * f };
                    rest -= l;
                }
                // REICHT DER REST DER KETTE HINTER DEN ANFANG SEINES WEGS (die Kette rechnet den Gang länger als sein Pfad im Netz),
                // ist sein Ort laut Kette der Anfang — der Ort, den er verließ; dort wartet der Ferne (`_bewohnerGehen`: kein Schritt,
                // solange er vor der Kette ist). Bis hier zählte der Überhang als Meter: Daetert 15 Uhr 116 m bei einem, der an
                // seinem Anfang stand (rest 129, Kette 245)
                const d = ab(g.position, P);
                return { ok: d <= 2 && gez, d, wie: "kette", akt: z.akt };
            }
        }
        // DRINNEN HEISST: IM HAUS ODER AN SEINER TÜR (das Ziel jedes Drinnen, `orte.tuer`): wer laut Plan drinnen ist und draußen
        // steht, misst seinen Abstand zur Tür — an ihr (≤ 2 m) tritt er eben ein, weiter fort trägt die Zeile die Meter. Bis hier
        // hatte er keinen Abstand (null → ∞): an Sewert (GTX, 12 Uhr) 7 von 20 angetroffen, der weiteste „kind drinnen mittag“ ohne Zahl
        if (z.drinnen) {
            if (b.drinnen || (g && g.userData._drinnen)) return { ok: true, d: null, wie: "drinnen", akt: z.akt };
            const d = g && z.ziel ? ab(g.position, z.ziel) : null;
            return { ok: d != null && d <= 2 && gez, d, wie: "drinnen", akt: z.akt };
        }
        if (amWagen) {
            const d = g ? ab(g.position, b.wagen.gleitJetzt || b.wagen.entry.position) : null;
            return { ok: !!b.amSteuer && d != null && d <= 2, d, wie: "wagen", akt: z.akt };
        }
        // (in der Partie läuft der Plan mit, koerper `spielLage`: zur neuen Lage fehlt ihm, was sein Lauf seit ihrem Beginn noch nicht
        // tragen konnte — ihr Weg wegM weniger Tempo × Zeit)
        const L = z.ziel && z.ziel.wegM > 0 ? z.ziel : null;
        const lauf = L
            ? Math.max(0, L.wegM - ((((h - L.von) % 24) + 24) % 24) * this._bewohnerStundeSek() * L.tempo)
            : 0;
        const d = g && z.ziel ? Math.max(0, ab(g.position, z.ziel) - lauf) : null;
        return { ok: d != null && d <= 2 && gez, d, wie: L ? "lage" : "ziel", akt: z.akt };
    }
    // DIE STICHPROBE DER MENGE (mensch.menge.bevoelkerung#2): je Stunde der Welt EINMAL, an der Siedlung im Takt — 20 Menschen,
    // über die gezeichneten der Liste gestreut, je `_bewohnerAmPlan`; die Zeile trägt den weitesten (wer nicht angetroffen ist
    // und keinen Abstand hat — drinnen statt draußen, ungezeichnet am Ziel —, hält nie). Im Takt eines Sprungs der Uhr misst sie
    // nicht. Kosten: 20 Fragen je Stunde der Welt (150 s).
    _bevoelkerungStichprobe(S, stunde) {
        const L = S.liste;
        const hz = Math.floor(stunde);
        // im Takt eines Sprungs (`sprungJetzt`: die Uhr sprang, die Liste ruhte gehalten) tragen die Leiber noch die Lage vor ihm —
        // ihre Ankunft (`ankunft`) setzt erst der Takt danach; bis takt 15 maß die Stichprobe genau dann (21:07: 731 m)
        if (!L || S.stichH === hz || S.sprungJetzt) return;
        // ANGETROFFEN WIRD, WER ANGEKOMMEN IST (bewohner26): wer nach dem Sprung noch ankommt und den der Blick nicht trägt, IST die
        // Funktion seines Tags (`_bewohnerBraucht`, die Blase) — sein Leib steht noch, wo die Uhr ihn verließ, und trifft ihn der
        // Blick, kommt er erst an (`_bewohnerAnkunft`). Gewählt wird unter den Angekommenen. Bis hier wählte sie unter allen Leibern
        // und schwieg, solange einer der 20 ankam: an der Meister-Welt 7.12. kamen nach der Rückkehr 170 von 509 an (die Blase lässt
        // sie warten, bis der Blick sie trifft), und die Stichprobe stand seit 16 Uhr still bei 161 m — keine Messung über 5 Stunden
        const gez = L.filter((b) => b.leib);
        const da = gez.filter((b) => !b.ankunft);
        if (da.length < 20) return void (S.stichSperre = { stunde: hz, kommen: gez.length - da.length });
        const wahl = Array.from({ length: 20 }, (_, i) => da[Math.floor(((i + 0.5) * da.length) / 20)]);
        S.stichH = hz;
        S.stichSperre = null;
        let [weit, an, wer] = [0, 0, null];
        // (das Werkzeug, `_leuteKennwert` stichprobe: je Fehlendem die Art seines Solls, sein Stand im Takt und seine Meter)
        const fehl = [];
        for (const b of wahl) {
            const A = this._bewohnerAmPlan(S, b, stunde);
            if (A.ok) an++;
            else {
                // (sein Ziel gegen das Soll der Stunde: „=“ er geht dorthin, wo sein Tag ihn sieht, „≠“ er trägt ein altes Ziel; dazu der
                // Rest seines Wegs in m)
                const z = this._bewohnerSoll(b, stunde);
                const zi = b.ziel === z.ziel ? "=" : "≠";
                const rest = b.weg && Number.isFinite(b.wegRest) ? ` rest ${Math.round(b.wegRest)} rück ${Math.round(b.rueck || 0)}` : ""; // prettier-ignore
                // (und seine nächste Wende in s der Welt-Uhr, `planT`: „w-30“ überfällig, „w–“ keine — wer am alten Ziel ruht, sagt so, ob
                // ihn die Wende nicht weckte oder keine kannte)
                const wd = Number.isFinite(b.planT) ? ` w${Math.round(b.planT - this.state.spielZeit)}` : " w–";
                fehl.push([`${A.wie} ${A.akt}`, `${b.ruht ? String(b.ruht) : b.da ? "da" : b.weg ? "geht" : "wach"} ${zi}${rest}${wd}`, A.d == null ? null : Math.round(A.d)]); // prettier-ignore
            }
            const d = A.ok ? A.d || 0 : A.d != null && A.d > 2 ? A.d : Infinity;
            if (d > weit) [weit, wer] = [d, `${b.rolle}/${b.beruf} ${A.wie} ${A.akt}`];
        }
        S.stich = { stunde: Math.round(stunde * 100) / 100, an, weit, wer, fehl: fehl.sort((a, c) => (c[2] ?? 1e9) - (a[2] ?? 1e9)) }; // prettier-ignore
        // DER TAG DER STICHPROBE (bewohner27, das Werkzeug): je Stunde der Welt ihre letzte Messung — die Zeile der Leute nennt die
        // schlechteste Stunde des letzten Tags mit Art und Metern, nicht nur die letzte (`_leuteKennwert`)
        (S.stichTag || (S.stichTag = new Array(24).fill(null)))[((hz % 24) + 24) % 24] = S.stich;
        this._sprosse("mensch.menge.bevoelkerung", 2, [{ wort: "stichproben_personen_abw_m", wert: weit, richtung: "≤", soll: 2, einheit: "Erd-m" }], String(S.plan.seed >>> 0), { stunde: Math.round(stunde * 100) / 100, angetroffen: an, stichprobe: wahl.length, gezeichnet: gez.length, kommen: gez.length - da.length, leute: L.length, weitester: wer }); // prettier-ignore
    }
    _bewohnerSoll(b, stunde) {
        const KC = window.__koerperCore;
        if (!KC || typeof KC.tagesPlan !== "function") return AnazhRealm._kernPflichtBruch("koerper:tagesPlan");
        const o = b.orte;
        // der Regen an seiner Tür (wetter-am-ort: das EINE Wetter-Feld am Ort, `_wetterFeldAm`) — EINMAL je Uhr der Welt und Tür
        // (bewohner5, Gebot 7: das Feld ist f(Ort, Welt-Uhr), seine Frage ≈ 16 µs von ≈ 23 µs des ganzen Solls): die Wende sucht das
        // Soll bis zu 180-mal je Ankunft (`_bewohnerWende`), und jede Frage las das Feld an derselben Tür zur selben Uhr neu
        const t = this.state.spielZeit;
        const N = b.tuerNass || (b.tuerNass = { t: NaN, tuer: null, rain: 0 });
        if (N.t !== t || N.tuer !== o.tuer)
            [N.t, N.tuer, N.rain] = [t, o.tuer, this._wetterFeldAm(o.tuer.x, o.tuer.z, undefined, this._tuerFeldAus || (this._tuerFeldAus = {})).rain]; // prettier-ignore
        const nass = N.rain;
        const regen = this._bewohnerRegenBisWende(b, stunde, nass);
        // DER KRANKE BLEIBT DAHEIM (mensch.menge.seuche#1): das Feld seines Lebenslaufs am Tag der Prozesse (`b.krank`) ist ein
        // Eingang des Plans — der Kern setzt ihn vor seine Tür, der Posten (Fahrer, Wache) hält seine Schicht: kein Wagen der
        // Stadt steht, keine Vertretung, die den Plan eines Zweiten liest (VK am Kopf e0714e46: „die Stadt steht nach 39102 Takten")
        const soll = KC.tagesZiel(this._bewohnerKette(b, regen), stunde);
        // (in der Partie ist sein Ort die Lage der Stunde, koerper `spielLage`: der Gang trägt ihn von Lage zu Lage zum Ball)
        const ort = b.amSteuer && soll.ort === o.werk ? b.wagen.entry.position : soll.ort && soll.ort.lagen ? KC.spielLage(soll.ort, stunde) : soll.ort; // prettier-ignore
        const ziel = soll.drinnen ? o.tuer : ort;
        // DIE FRONT DES BRANDS (`_bewohnerBrandSchau`, das EINE Brand-Feld): wer vor ihr floh, hält den Ort ohne Gefahr, solange
        // der Brand lebt — sein Plan führt ihn nie in die Front zurück; erlischt sie, gilt sein Tag wieder
        if (b.brand) {
            if (this._brandLebt()) return { ziel: b.brand.ort, drinnen: false, akt: soll.akt };
            b.brand = null;
        }
        // DER ZEUGE WEICHT (`_bewohnerWeichen`): solange sein Plan das Ziel der Tat nennt, bis zur Wende, der Stand jenseits der Tat
        // (der Hieb der Wache hält, bis ihr Kampf endet oder der Täter fort ist — `_bewohnerHiebTakt` gibt sie ihrem Tag zurück —,
        // nie nur, solange ihr Plan sein Ziel nennt: bis hier ging der Wächter auf der Streife am nächsten Punkt seiner Runde vom
        // Täter fort, 11,6 → 19,6 m in drei Taten, sein Hieb-Ziel 1,5 m neben dem Täter)
        const W = b.weichen;
        if (W && (ziel === W.plan || W.akt === "hieb") && (((stunde - W.ab) % 24) + 24) % 24 < W.dauer)
            return { ziel: W.ort, drinnen: false, akt: W.akt || soll.akt }; // (die nahende Wache: der Akt ihres Hiebs)
        return this._zugSoll(b, stunde) || { ziel, drinnen: soll.drinnen, akt: soll.akt }; // DER ZUG DER STADT (`_zugSoll`)
    }

    // DAS GEMÜT DES BEWOHNERS (w28-mensch-menge — der Leser von `b.akt`): die Haltung seines Akts aus dem Gesetz des Tags (koerper
    // `tagesHaltung`, seine Rolle) und die Furcht, die er erinnert (`_kreaturFurchtErinnert`: Kummer und Aufruhr, wie die Bedrohung
    // sie dem Spieler speist) — die EINE Emotions-Brücke (`_koerperMotionProfile`) wählt daraus das Profil seines Stands. Bis hier
    // ging jeder Leib mit `null`: der Akt des Tags und die Furcht standen in keinem Bild. Ein Objekt je Bewohner, je Ruf gefüllt.
    // DIE STÄNDE DES BEWOHNERS (w28-steh-haltung): die Namen der Profile, in denen ein Bewohner stehen kann — neutral, je
    // Haltung des Tages-Gesetzes (koerper TAGES_GESETZ.haltung) und je Zeile der Emotions-Brücke an einer Achse seines Gemüts
    // (BEWOHNER.gemuet: sorrow, chaos). Jeder Bewohner wählt seinen über denselben Namen wie sein naher Leib (`_koerperMotionName`).
    // DER STAND LEBT (stand-lebt, koerper STAND): der ferne Satz und das Feld backen je Namen `STAND.zeilen` Zeilen über den Zyklus
    // des Stands (`_bewohnerGangPose` zur Uhr `_bewohnerStandZeit`), die Zeilen des Namens h liegen ab h · zeilen beieinander
    // (`_bewohnerStandZahl` alle), jeder Bewohner liest die Zeile seiner Uhr (`_bewohnerStandLage`). Bis hier buk der Satz je Namen
    // EINE Zeile zur Uhr 0 (joy vier Phasen hinten an, je Leib fest aus seinem Samen) — und vor w28-steh-haltung EINEN Stand ohne
    // Haltung: an der Nah-Grenze sprang die Schulter beim Akt besuch um 8,2°.
    // (rein, A162) DAS TEMPO DES FERNEN: sein Sprung (jx, jz) in dt ist keine Bewegung (er steht, wo seine Kette ihn zur Stunde
    // sieht) — sein Tempo ist höchstens das seines Gangs mit dem Aufholen (vGang), die Richtung die des Sprungs → [vx, vz]
    static fernTempo(jx, jz, dt, vGang) {
        const jd = Math.hypot(jx, jz);
        const k = dt > 0 && jd > 0 ? Math.min(jd / dt, vGang) / jd : 0;
        return [jx * k, jz * k];
    }
    // (rein, A162) DER NERV DER REICHWEITE: das schnellste Tempo draußen (vDraussen) über der Grenze des Laufs (Weyand et al. 2010:
    // 17,9 m/s) trägt einen Sprung in die Reichweite der Freigabe (`_bewohnerWegFrei`) → null | Text
    static wegReichweiteBruch(v, grenze, vor) {
        return v > grenze ? `ein Leib draußen ging ${v.toFixed(1)} m/s > ${grenze} m/s (vorher ${(vor ?? 0).toFixed(1)})` : null; // prettier-ignore
    }
    // (rein) DER SELBSTTEST: die Mutante „Aufhol-Sprung 60 m je Takt als Tempo, 600 m/s“ feuert, der Gang schweigt → [Fehler]
    static _wegReichweiteSelbsttest() {
        const f = [];
        const G = AnazhRealm.BEWOHNER.wegVLeibMax;
        if (!AnazhRealm.wegReichweiteBruch(60 / 0.1, G, 1.4))
            f.push("Aufhol-Sprung 60 m je Takt als Tempo, 600 m/s feuert nicht");
        const [vx, vz] = AnazhRealm.fernTempo(60, 0, 0.1, 2.8);
        if (AnazhRealm.wegReichweiteBruch(Math.hypot(vx, vz), G, 1.4)) f.push("der Ferne mit Gang-Tempo feuert");
        if (Math.abs(vx - 2.8) > 1e-9 || vz !== 0) f.push("der Ferne trägt nicht das Tempo seines Gangs");
        return f;
    }
    static _bewohnerStaende() {
        if (AnazhRealm._bewohnerStaendeListe) return AnazhRealm._bewohnerStaendeListe;
        const KC = window.__koerperCore;
        if (!KC || !KC.TAGES_GESETZ) return AnazhRealm._kernPflichtBruch("koerper:TAGES_GESETZ");
        if (!KC.STAND || typeof KC.leibStandZeile !== "function") return AnazhRealm._kernPflichtBruch("koerper:STAND");
        const L = [AnazhRealm.MOTION_PROFILE_MAP.koerper.idle];
        const nimm = (nm) => nm && !L.includes(nm) && L.push(nm);
        Object.values(KC.TAGES_GESETZ.haltung).forEach(nimm);
        Object.values(KC.TAGES_GESETZ.sitzt).forEach(nimm); // (die Haltungen an der Tafel, `tagesHaltung` mit `sitzt`)
        for (const r of AnazhRealm.MOTION_EMOTION_PROFILES)
            if (r.koerper && AnazhRealm.BEWOHNER.gemuet.includes(r.axis)) nimm(r.koerper.idle);
        // DIE NAMEN DES SATZES (leib-liest-satz, koerper `leibSatzNamen`): je Grund der Kranke, je Haltung einer Kunst die Stufe —
        // hinten an (jede Zeile davor bleibt, wo sie stand); ihr Profil ist das des Gesetzes (`leibSatzProfil`)
        if (typeof KC.leibSatzNamen !== "function") return AnazhRealm._kernPflichtBruch("koerper:leibSatzNamen");
        KC.leibSatzNamen().forEach(nimm);
        return (AnazhRealm._bewohnerStaendeListe = Object.freeze(L));
    }
    // die Zeilen aller Stände (je Name `STAND.zeilen` je tragendem Bein, `STAND.seiten` — stand-lebt 3) — die Zeilen des Satzes und
    // des Felds hinter dem Gang
    static _bewohnerStandZahl() {
        const ST = window.__koerperCore.STAND;
        return AnazhRealm._bewohnerStaende().length * ST.zeilen * ST.seiten;
    }
    // DIE UHR DER STAND-ZEILE z (das Backen): die Zeile k ihres Namens steht zur Uhr k · zyklus / zeilen (koerper `leibStandZeit`)
    _bewohnerStandZeit(z) {
        const N = window.__koerperCore.STAND.zeilen;
        return window.__koerperCore.leibStandZeit(z % N, N);
    }
    // DAS GEMÜT DER STAND-ZEILE z (das Backen): das Gemüt, das die Brücke auf den Namen ihres Stands führt (der erste: neutral);
    // ein Stand ohne Profil im Buch bricht laut — nie eine neutrale Zeile unter fremdem Namen. (stand-lebt 3) Die Zeilen eines
    // Namens liegen je tragendem Bein beieinander (`STAND.seiten`): das Gemüt der Zeile nennt ihr Bein (`seite`, 0 das rechte),
    // das Rig liest es (`_animateHumanoidRig` → `r.standSeite`)
    _bewohnerStandGemuet(z) {
        const ST = window.__koerperCore.STAND;
        const B = Math.floor(z / ST.zeilen);
        const h = Math.floor(B / ST.seiten);
        const e = { haltung: AnazhRealm._bewohnerStaende()[h], seite: B % ST.seiten };
        if (h > 0 && (!this._koerperMotionProfile(false, e) || this._koerperMotionName(false, e) !== e.haltung))
            this._bruchMelden(
                `BEWOHNER: der Stand „${e.haltung}“ trägt kein Profil der Bewegung (das Buch des Körpers)`
            );
        return e;
    }
    // DER STAND DES BEWOHNERS: die erste Zeile seines Stands — der Name, den sein naher Leib steht (`_bewohnerGemuet` über die EINE
    // Wahl `_koerperMotionName`), in der Liste der Stände; ein Name ohne Zeile bricht laut
    _bewohnerStandVon(b) {
        const nm = this._koerperMotionName(false, this._bewohnerGemuet(b));
        const h = AnazhRealm._bewohnerStaende().indexOf(nm);
        if (h < 0) {
            this._bruchMelden(`BEWOHNER: der Stand „${nm}“ trägt keine Zeile im Satz`);
            return 0;
        }
        const ST = window.__koerperCore.STAND;
        return h * ST.zeilen * ST.seiten;
    }
    // DIE ZEILEN SEINES STANDS JETZT (stand-lebt; Leser: der Satz `_bewohnerSatzSchreiben`): zur Uhr
    // seines Leibs `uhr + atem` — derselben, die sein naher Leib geht — die Zeile k0 seines Stands, die nächste k1 und ihr Anteil
    // (koerper `leibStandZeile`, wie die Phase des Gangs k0 und k1 wählt); solange die Zeilen der Gestalt `Z` nicht gebacken
    // sind (`standFertig`), die erste. → [z0, z1, Anteil] (nach `aus`)
    _bewohnerStandLage(b, Z, aus) {
        const z = aus || this._bewohnerStandZ || (this._bewohnerStandZ = [0, 0, 0]);
        let h = b.standZeile || 0;
        if (!Z || !Z.standFertig) {
            z[0] = z[1] = h;
            z[2] = 0;
            return z;
        }
        const KC = window.__koerperCore;
        const u = (b.uhr || 0) + (b.atem || 0);
        KC.leibStandZeile(u, KC.STAND.zeilen, z);
        // (stand-lebt 3) das Bein, das seine Person gerade trägt (`leibStandBein`, wie sein naher Leib): die Zeilen des linken liegen
        // hinter denen des rechten — der ferne Leib wechselt das Bein im Schritt einer Zeile (der Satz mischt nur im Zyklus)
        if (KC.leibStandBein(u, (b.atem || 0) / 10) < 0) h += KC.STAND.zeilen;
        z[0] += h;
        z[1] += h;
        return z;
    }
    // DER TAKT DES STANDS (stand-lebt, Lehre 25: der Takt kostet, was ihn betrifft): wer jenseits der Nah-Wahl steht, stellt seine
    // Zeilen neu, sobald seine Uhr eine halbe Zeile weiter ist (`STAND.zyklus / zeilen / 2`), fern auf der Raten-Leiter seltener
    // (`_creatureAnimDiv` an der Grenze seiner Grobstufe, höchstens ×4: zwei Zeilen); liefert, ob er dran ist
    _bewohnerStandTakt(S, b, delta) {
        const ST = window.__koerperCore.STAND;
        const div = Math.min(
            4,
            this._creatureAnimDiv(Math.sqrt(b.dA2 || 0), this._bewohnerGelenkAb(S, b), 0, delta, true, 0, 0, b.beinL)
        );
        if (Number.isFinite(b.standUhr) && b.uhr - b.standUhr < (div * ST.zyklus) / ST.zeilen / 2) return false;
        b.standUhr = b.uhr;
        return true;
    }
    // SEIN STAND WECHSELT (der Akt des Tags, die Furcht): gemerkt (`b.standZeile` — der Leser: `_bewohnerSatzSchreiben`); liefert,
    // ob der Satz ihn neu schreiben muss
    _bewohnerStandNeu(b) {
        const band = b.gangBand;
        const h = this._bewohnerStandVon(b); // (liest das Gemüt: an der Kante seines Satzes auch das Band seines Gangs)
        if (h === (b.standZeile || 0) && band === b.gangBand) return false;
        b.standZeile = h;
        return true;
    }
    // DER LEIB LIEST SEINEN SATZ (leib-liest-satz): die Haltung ist die seines ganzen Satzes — Akt, Rolle, Gesundheit (`b.krank`) und
    // Können (`b.uebung`), koerper `tagesHaltung(akt, rolle, b)`. Der Satz rechnet beim Lesen (BEWOHNER_SATZ; die Übung ~40 µs): die
    // Haltung gilt je Akt, Rolle und Tag der Prozesse (`_weltTag` — Krankheit und Stufe sind Gesetz des Tags) und rechnet erst neu,
    // wenn einer davon wechselt (`g.schluessel`).
    _bewohnerGemuet(b) {
        const KC = window.__koerperCore;
        if (!KC || typeof KC.tagesHaltung !== "function") return AnazhRealm._kernPflichtBruch("koerper:tagesHaltung");
        const g = b.gemuet || (b.gemuet = { haltung: null, sorrow: 0, chaos: 0, schluessel: null });
        const tag = Math.floor(this._weltTag());
        // (er sitzt, wenn er an seinem Platz der Tafel angekommen ist — `sitz`, `_bewohnerListe` — und die Bank unter ihm trägt ihn,
        // `_bewohnerSitzen`: bis dahin steht er; unterwegs geht er)
        const sitzt = !!(!b.drinnen && b.ziel && b.ziel.sitz === true && b.sitzBox);
        // DER JUBEL AM TOR (koerper SPIEL_GESETZ.arten.ball, `spielGeschehen` jubel): wer im Ring steht, trägt nach einem Tor des
        // Ballspiels `jubel.fensterS` lang die Haltung des Spiels (die Arme zum Jubel) — danach steht er wieder ruhig
        const akt =
            b.akt === "zuschauen" && b.da && b.sied && b.sied.spielJetzt && b.sied.spielJetzt.jubel ? "spiel" : b.akt;
        if (
            g.schluessel === null ||
            g.schluessel.akt !== akt ||
            g.schluessel.rolle !== b.rolle ||
            g.schluessel.tag !== tag ||
            g.schluessel.sitzt !== sitzt
        ) {
            g.haltung = KC.tagesHaltung(akt, b.rolle, b, sitzt);
            g.schluessel = { akt, rolle: b.rolle, tag, sitzt };
            this._bewohnerGang(b); // (der Gang liest denselben Satz am selben Tag)
        }
        g.sorrow = g.chaos = b.leib ? Math.max(0, this._kreaturFurchtErinnert(b.leib)) : 0;
        return g;
    }
    // DER GANG LIEST DEN SATZ (leib-liest-satz-2 — mensch.menge.seuche: der Kranke geht anders): das Tempo seines Gangs ist das
    // Gehen seines Beins × `lauf` seines Könnens (die Geburt: `tempoBand`, mensch.K2) mit dem Delta seines Satzes (koerper
    // `leibSatzTempo`: der Kranke −0,185 m/s, Lasselin 2020 — Schritt und Takt folgen im EINEN Gang-Gesetz), dazu das Band seines
    // Gangs im fernen Satz (`leibSatzBand` → `gangBand`: die Zeilen des Kranken, `_bewohnerGangPose`). EIN Schreiber: die Geburt
    // und die Kante seines Satzes (`_bewohnerGemuet`: Akt, Rolle, Tag — Krankheit ist Gesetz des Tags); während eines Laufs trägt
    // ihn `gangTempo` (das Ende des Laufs gibt ihn zurück, `_bewohnerZiel`). Bis hier setzte allein die Geburt das Tempo: der
    // Kranke ging im Tempo des Gesunden.
    _bewohnerGang(b) {
        if (!(b.tempoBand > 0)) return; // (vor der Geburt geht er nicht)
        const KC = window.__koerperCore;
        if (typeof KC.leibSatzTempo !== "function") return AnazhRealm._kernPflichtBruch("koerper:leibSatzTempo");
        const v = KC.leibSatzTempo(b.tempoBand * b.koennen.lauf, b);
        if (b.gangTempo != null) b.gangTempo = v;
        else b.tempo = v;
        b.gangBand = KC.leibSatzBand(b);
    }

    // DAS ZIEL DER STUNDE (mensch.K2): das Soll (`_bewohnerSoll`). Ein neues Ziel verwirft den alten Weg; wer drinnen war und
    // hinaus soll, tritt aus der Tür (wieder gezeichnet) — im Takt (`tuer`) erst, wenn sie frei ist (`hinaus`, `_tickBewohner`).
    // Liefert, ob sich das Bild ändert.
    // DER PLAN EINES KOPFS IM TAKT (`_tickBewohner`, die Wende und die Reihe): wer ankommt, liest ihn in seiner Ankunft; der
    // Ungeborene jenseits des Blicks ist sein Tag (`_bewohnerWo`). Wechselt sein Ziel, weckt er; die Stunde seiner nächsten Wende
    // merkt er (`_bewohnerPlanWende`). → ob sich der Satz ändert
    _bewohnerPlanLesen(S, b, stunde, W) {
        if (b.ankunft) return void (b.planT = undefined); // (die Ankunft merkt seine Wende neu)
        if (!b.leib && ((W && W.nein.has(b)) || this._bewohnerBraucht(b, stunde) === false)) return void (b.planT = undefined); // prettier-ignore
        const z0 = (this._bewohnerUhrNach(S, b), b.ziel);
        let anders = this._bewohnerZiel(b, stunde, true);
        if (this._bewohnerStandNeu(b)) anders = true; // der Akt wechselt am selben Ort: sein Stand im Satz
        if (b.ziel !== z0) this._bewohnerWecken(S, b);
        this._bewohnerPlanWende(b, stunde);
        return anders;
    }
    // DIE STUNDE DER NÄCHSTEN WENDE (die Ereignis-Schlange, `_tickBewohner`): die nächste Abfahrt seiner Kette (koerper `tagesKette`
    // `auf` — dort nennt sein Soll das nächste Ziel; die Kette las eben das Soll, `_bewohnerKette`) als Zeit der Welt-Uhr
    // `spielZeit` in `b.planT`, eine Millionstel-Stunde danach; ohne Kette keine (die Reihe liest ihn)
    _bewohnerPlanWende(b, stunde) {
        const K = b.kette && b.kette.K;
        if (!K || !K.kette || !K.kette.length) return void (b.planT = undefined);
        const h = (((stunde - K.v - K.A) % 24) + 24) % 24;
        const w = K.kette.find((e) => e.auf > h + 1e-9);
        b.planT = this.state.spielZeit + ((w ? w.auf : 24) - h + 1e-6) * this._bewohnerStundeSek();
    }
    _bewohnerZiel(b, stunde, tuer = false) {
        const soll = this._bewohnerSoll(b, stunde);
        const ziel = soll.ziel;
        if (tuer && b.weichen && ziel !== b.weichen.ort) b.weichen = null; // sein Tag holt ihn zurück: das Weichen endet
        if (b.akt === "jagd" && soll.akt !== "jagd") this._bewohnerBeute(b, stunde); // der Heimweg trägt die Beute
        b.akt = soll.akt;
        // DER GEGNER IM ZWEIKAMPF (koerper `spielProgramm`, der Auftritt „zweikampf“ trägt den Index seines Gegners unter den Gästen
        // des Tags): der Leib des anderen aus der Liste des Programms (`S.spiel.wer`) — EIN Akt, zwei Leser (die Siegquote des Sports,
        // der Krieg: wer einen Gegner trägt); jedes andere Ziel nimmt ihn ab
        // (der Hieb der Wache, `_bewohnerNahen`: ihr Gegner ist der Spieler, der Täter)
        const sp = b.sied && b.sied.spiel;
        b.gegner = ziel && ziel.gegner === "spieler" ? "spieler" : ziel && ziel.gegner != null && sp ? sp.wer[ziel.gegner] || null : null; // prettier-ignore
        // DER LÄUFER LÄUFT (koerper SPIEL_GESETZ): auf dem Weg ins Ziel seines Laufs trägt ihn das Tempo seiner Leistung (der Auftritt
        // `tempo`) — geliehen: danach geht er das Tempo seines Gangs (`gangTempo`); das Tempo des Gangs setzt allein sein Satz
        // (`_bewohnerGang`: die Geburt und die Kante seines Satzes). Bis sport-regeln 3 setzte jedes Ziel das Tempo neu aus dem Gesetz, ein Zwilling der
        // Geburt: der Täter bewohner-koennen der Kreatur-Linse (der Stand vor dem Gesetz) blieb unsichtbar
        const lauf = !!(ziel && ziel.tempo > 0);
        if (lauf && b.gangTempo == null) b.gangTempo = b.tempo;
        if (lauf) b.tempo = ziel.tempo;
        else if (b.gangTempo != null) [b.tempo, b.gangTempo] = [b.gangTempo, null];
        if (ziel === b.ziel) return false;
        // (wer seinen Platz an der Tafel verlässt, steht jetzt auf — nennt der Plan denselben Platz neu, bleibt er sitzen,
        // `_bewohnerSitzLos`)
        const L = b.leib && b.leib.position;
        if (
            b.sitzBox &&
            !(ziel && ziel.sitz === true && L && Math.abs(ziel.x - L.x) < 1e-6 && Math.abs(ziel.z - L.z) < 1e-6)
        )
            this._bewohnerSitzLos(b);
        // DIE LAGE DES TAGS (mensch.K2 Staffel 2: sein Tag ist f(Same, t)): der neue Weg beginnt, wo ihn die Ankunft begänne
        // (`_bewohnerAnkunft`, derselbe Weg ohne Zuschauer) — an der Wende `w` (der Takt bemerkt sie bis planH später) so weit
        // längs des Wegs seines Tags (`b.tag`, `_bewohnerWeg`), wie sein Tempo ihn seit dessen Wende trüge; trug es ihn ans
        // Ziel, oder stand er dort (auch beiseite, `_bewohnerPlatz`), von seinem Stand — beides nur, wo er in gerader Linie frei
        // hingeht (`_bewohnerWand`); sonst (er wartet in der Tür, blieb ohne Weg) geht er von hier. Bis mensch.K3 Staffel 2
        // begann er, wo er nach dem Ausweichen stand: 3,9 m daneben fand die Strecke einen um 3,85 m kürzeren Weg, und wer
        // nach 1 h kam, fand ihn 4,2 m fort.
        const g = b.leib;
        const w = tuer ? (this._bewohnerWende(b, stunde - 2 * AnazhRealm.BEWOHNER.planH, stunde) ?? stunde) : stunde;
        let ende = b.da && b.ziel;
        b.tagVon = null;
        if (b.weg && b.tag) {
            // (der Punkt auf seinem Weg: koerper `wegPunkt`, derselbe Träger, auf dem die Ankunft ihn stellt — `leibLage`)
            const P = window.__koerperCore.wegPunkt(b.tag.pts, ((((w - b.tag.ab) % 24) + 24) % 24) * this._bewohnerStundeSek() * b.tempo); // prettier-ignore
            if (P && !P.ende) b.tagVon = { x: P.x, z: P.z };
            ende = !b.tagVon;
        }
        const D = b.tagVon || (ende ? b.ziel : null);
        const X = g && { x: g.position.x, z: g.position.z };
        const nah = D && X && (Math.hypot(X.x - D.x, X.z - D.z) < 0.5 || !this._bewohnerWand(X, D));
        if (!nah) b.tagVon = null;
        b.stand = nah && !b.tagVon ? b.ziel : null;
        b.tagAb = w;
        b.ziel = ziel;
        b.drehen = null;
        b.drinnenSoll = soll.drinnen;
        b.da = false;
        b.weg = b.wegRestAb = b.wi = null;
        b.wegRest = null;
        b.hinaus = tuer && b.drinnen && !soll.drinnen;
        b.platz = false;
        if (tuer) [b.zielUhr, b.gegangen] = [b.uhr - (stunde - w) * this._bewohnerStundeSek(), 0];
        if (b.drinnen && !soll.drinnen && !b.hinaus) {
            b.drinnen = false;
            if (b.leib) b.leib.userData._drinnen = false;
            return true;
        }
        return false;
    }

    // DIE ANKUNFT (mensch.K2 Staffel 2: wer nach der Abwesenheit kommt, findet jeden, wo er ihn gesehen hätte): der Tag ist
    // f(Same, t), auch für den, den keiner sah — die Liste entsteht nach der Abwesenheit neu, die Uhr sprang. Wer ankam, schaut
    // auf sein Ziel; drinnen zeichnet er nirgends, draußen trägt ihn der Satz.
    // DIE ANKUNFT IST EINE FUNKTION (bewohner31; Schöpfer 7.12.: „würde die gpu, das system von sich heraus rechnen müssten wir nicht
    // nachkorrigieren, das porten das gleiche wie der höhenversatzt“): Ort und Haltung zur Stunde aus der Kette seines Tags — koerper
    // `leibLage`, derselbe Rest des Wegs, den die Stichprobe misst und zu dem der Gang aufholt (`tagesRest`). Wer laut Kette geht,
    // steht am Ort, von dem er kommt, legt EINEN Weg zum Ort seines Abschnitts (`_bewohnerWeg`, der Pfad, den die Kette maß) und
    // steht auf ihm `rest` Meter vor dem Ende; wer nicht geht, steht an seinem Ziel. Bis hier spielte er die Wenden der letzten
    // `ankunftH` = 3 Stunden nach (bis 12 + Runde + Bahn: je Wende die Halbierung des Solls, Ziel, Pfad und Minuten des Gangs) — an
    // der Tür 4496 7.12. nach `--uhr 22` „Leute kommt nach: 27 im ersten Bild → 39 dreißig Bilder später“: die Frist trug den Rest.
    _bewohnerAnkunft(S, b, stunde) {
        const g = b.leib;
        const KC = window.__koerperCore;
        b.versatzWer = "ankunft";
        const sJ = this._bewohnerSoll(b, stunde);
        const [C, o] = [b.kette, b.orte];
        const stand = (P) => (P ? (P.drinnen ? o.tuer : P.ort) : null);
        const L0 = C && C.K ? KC.leibLage(C.K, stunde, C.v, C.sek) : null;
        // (geht er laut Kette zum Ziel seines Solls — nie, wenn Zug, Brand, Weichen oder Wagen das Soll stellen —, kommt er von dort)
        const von = L0 && L0.geht && sJ.ziel === stand(L0.p) ? stand(L0.von) : null;
        const s0 = von || sJ.ziel;
        this._bewohnerStellen(b, g, s0.x, s0.z);
        if (!von && Number.isFinite(s0.blick)) g.rotation.y = s0.blick;
        Object.assign(b, { ziel: s0, akt: sJ.akt, drinnenSoll: von ? false : sJ.drinnen, drinnen: von ? false : sJ.drinnen, da: true }); // prettier-ignore
        Object.assign(b, {
            weg: null,
            wegRestAb: null,
            wi: null,
            wegRest: 0,
            stand: null,
            drehen: null,
            gehDt: 0,
            tag: null,
        });
        if (von) {
            this._bewohnerZiel(b, stunde); // (er steht an `von`: sein Weg beginnt dort, `b.stand`)
            if (!b.da && !b.weg) this._bewohnerWeg(S, b);
            const L = b.weg && b.tag ? KC.leibLage(C.K, stunde, C.v, C.sek, { pts: b.tag.pts }) : null;
            if (L && L.geht && L.wi > 0 && L.wi <= b.weg.length) {
                b.tagAb = b.tag.ab = L.auf; // (sein Weg brach zur Stunde seines Abschnitts auf: die nächste Wende liest ihn dort)
                [b.wi, b.linie, b.wegRest] = [L.wi - 1, b.tag.pts[L.wi - 1], L.rest];
                this._bewohnerStellen(b, g, L.x, L.z);
                g.rotation.y = Math.atan2(L.ux, L.uz);
            }
        }
        b.akt = sJ.akt; // (der Akt seiner Stunde, auch am selben Ort: tag-der-bewohner)
        this._bewohnerPlanWende(b, stunde); // (die Kette las eben das Soll der Stunde: seine nächste Wende)
        if (b.drehen != null) {
            g.rotation.y = b.drehen;
            b.drehen = null;
        }
        // er steht, wo sein Tag ihn jetzt sieht: nichts aufzuholen — und von hier an zählt sein Fortschritt gegen seine Uhr
        // (`_bewohnerGehen`), wer einen Weg geht. Bis werk-am-ort 2 lief er ohne Uhr bis zur nächsten Wende: ein Umweg um einen
        // Stehenden blieb Rückstand (stadt-voll 10 Uhr, jaeger #114167 auf dem Weg zum Besuch 1,47 m Umweg nach 1,7 s, 2,0 m
        // hinter seiner Kette)
        [b.zielUhr, b.gegangen] = [b.weg ? b.uhr : NaN, 0];
        // DIE ANKUNFT NIMMT KEINEM DEN RAUM (mensch.K3 Staffel 2, siedlung.K3): der Tag ist f(Same, t) ohne die anderen — zwei
        // Wege, die dasselbe Netz-Stück teilen, setzten zwei Ankommende 0,57 m auseinander (das Hangdorf um 12,50 Uhr: der
        // Feldarbeiter #809070 und der Hofmann #724672 auf dem Umweg um #809070, Berührung vor dem ersten Schritt). Wer neben
        // einem steht, der schon draußen ist (`_bewohnerNaechster`, das Raster des Takts samt der Ankommenden), tritt beiseite
        // wie der Stehende im Gedränge (`_bewohnerPlatz`: der Ring bis 1,8 m, frei von Wand und Leib); sein Weg nimmt ihn
        // zurück auf seine Linie (`_bewohnerLinie`).
        const K = 2 * AnazhRealm.PLAYER_WALL_RADIUS + 0.01;
        const g0 = { x: g.position.x, z: g.position.z };
        // DER SITZ GEHÖRT DEM PLATZ, AUCH IN DER ANKUNFT (bewohner26): wer an seinem Platz der Tafel ankam (`ziel.sitz`, die Runde
        // vergab EINEN Leib je Platz und Stunde, `tafelStunden`), tritt nie beiseite — die Bank neben ihm trägt den Nachbarn enger als
        // zwei Kapseln, und wer beiseite trat, stand nicht mehr genau an seinem Platz (`_bewohnerSitzen` `amPlatz`): nach jeder
        // Rückkehr an den Markt Daetert saß an den Tafeln niemand (Bild des Koordinators 7.12. 06:36 und 07:22, davor ≥ 6)
        const sitzt = b.da && !!b.ziel && b.ziel.sitz === true && Math.abs(g0.x - b.ziel.x) < 1e-6 && Math.abs(g0.z - b.ziel.z) < 1e-6; // prettier-ignore
        if (!b.drinnen && !sitzt && S.raster && this._bewohnerNaechster(S, b, g0.x, g0.z) < K)
            for (let r = 0.6, fort = false; r <= 1.81 && !fort; r += 0.6)
                for (let i = 0; i < 12 && !fort; i++) {
                    const P = { x: g0.x + Math.cos((i * Math.PI) / 6) * r, z: g0.z + Math.sin((i * Math.PI) / 6) * r };
                    if (this._bewohnerNaechster(S, b, P.x, P.z) < K) continue;
                    if (this._bewohnerWand(P, P, true) || this._bewohnerWand(g0, P)) continue;
                    g.position.x = P.x;
                    g.position.z = P.z;
                    fort = true;
                }
        // die Stufe am Ende neu (der Schritt fragt die Stufe ab der Höhe seines letzten Stands — nach einem Weg ohne
        // Zwischenschritte läge die Frage am Hang unter oder über ihr)
        this._bewohnerStellen(b, g, g.position.x, g.position.z);
        g.userData._drinnen = b.drinnen;
        this._leibMatrix(g);
    }

    // DIE NÄCHSTE WENDE des Solls in (von, bis]: die erste Stunde, an der `_bewohnerSoll` ein anderes Ziel nennt — gerastert
    // auf `wendeH`, dann halbiert bis 1e-9 h: jede Suche trifft dieselbe Wende, gleich ab wo (der Takt und die Ankunft
    // beginnen dort den Weg, `_bewohnerZiel`). null, wenn keine.
    _bewohnerWende(b, von, bis) {
        const z0 = this._bewohnerSoll(b, von).ziel;
        for (let lo = von; lo < bis; lo += AnazhRealm.BEWOHNER.wendeH) {
            let hi = Math.min(bis, lo + AnazhRealm.BEWOHNER.wendeH);
            if (this._bewohnerSoll(b, hi).ziel === z0) continue;
            while (hi - lo > 1e-9) {
                const m = (lo + hi) / 2;
                if (this._bewohnerSoll(b, m).ziel === z0) lo = m;
                else hi = m;
            }
            return hi;
        }
        return null;
    }

    // DIE SEKUNDEN EINER SPIELSTUNDE: der Tag des Kalenders (`_kalender`, zeit-ein-kalender) durch seine Stunden — der Gang der
    // Uhr (`tickDayNight`) rückt sie um delta / tagS Tage je Takt.
    _bewohnerStundeSek() {
        return this._kalender().tagS / AnazhRealm.WELT_GESETZ_ERDE.kalender.tagStunden;
    }

    // DER WEG (mensch.K2, „nie durch Hauswände"): vom Stand des Leibs zum Ziel über seinen Pfad (`_bewohnerPfad`).
    _bewohnerWeg(S, b) {
        const g = b.leib;
        const o = b.orte;
        // er geht von seinem Stand (ein Ort seines Tags: Anschluss und freie Linien gemerkt) oder, mitten im Weg, von der Lage
        // seines Tags (`_bewohnerZiel`), sonst von hier — wer noch in seiner Tür steht (näher als `vorM`), geht aus ihr über
        // den Punkt vor ihr
        const lage = b.tagVon || g.position;
        const nahTuer = Math.hypot(lage.x - o.tuer.x, lage.z - o.tuer.z) < AnazhRealm.BEWOHNER.vorM;
        const von = b.stand || (nahTuer ? o.tuer : { x: lage.x, z: lage.z });
        b.tagVon = null;
        const ziel = b.ziel;
        // den Pfad, den die Kette seines Tags maß und das Werk der Pfade am jetzigen Stand der Wache prüfte, geht er (`_bewohnerPfadM`,
        // `gemerkt`), jeden anderen misst er hier
        const w = this._bewohnerPfadM(S, b, von, ziel, true);
        const pts = w && w.stand === S.wache.stand ? w.pts && w.pts.slice() : this._bewohnerPfad(S, b, von, ziel);
        // kein Weg (laut, `_bewohnerStrecke`): er bleibt, wo er steht — nie geradeaus durch die Wand
        if (!pts) {
            b.da = true;
            b.wegRest = 0;
            return;
        }
        if (von === b.stand && Math.hypot(g.position.x - von.x, g.position.z - von.z) > 1e-3) pts.unshift(von); // vom Stand
        if (!pts.length) pts.push(ziel);
        // je Punkt der Rest-Weg bis zum Ziel (die Linse liest, dass er schrumpft)
        const rest = new Float64Array(pts.length);
        for (let i = pts.length - 2; i >= 0; i--)
            rest[i] = rest[i + 1] + Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].z - pts[i].z);
        b.weg = pts;
        b.wegRestAb = rest;
        b.wi = 0;
        // der Weg seines Tags ab seinem Anfang und die Stunde seiner Wende (`_bewohnerZiel` liest ihn an der nächsten Wende);
        // wer neben dem Anfang steht, geht auf das erste Bein zurück (`_bewohnerLinie`), sein Vorsprung zählt als gegangen
        b.tag = { pts: [von].concat(pts), ab: b.tagAb };
        b.linie = von;
        const h = Math.hypot(pts[0].x - g.position.x, pts[0].z - g.position.z);
        b.wegRest = h + rest[0];
        b.gegangen = (b.gegangen || 0) + Math.hypot(pts[0].x - von.x, pts[0].z - von.z) - h;
    }

    // DER PFAD (werk-am-ort): die Punkte des Wegs vom Stand `von` zum Ziel, ohne `von` selbst — die Tür liegt in der Wand: wer aus
    // ihr tritt oder in sie geht, geht über den Punkt vor ihr (`orte.vor`, `BEWOHNER.vorM`); dazwischen die Strecke
    // (`_bewohnerStrecke`). DER HOF (`orte.ein`): beim Hof-Haus geht er von dort auf der Achse vor das Tor, wo die Strecke
    // beginnt und endet; wer im Hof steht (auf der Achse ± 1,5 m), geht von dort. Jeder geht in seiner Spur (`spurM` quer zum
    // Weg, aus dem Samen). null: kein Weg (laut, `_bewohnerStrecke`). Seine zwei Leser: der Gang (`_bewohnerWeg`) und die
    // Gehzeit der Kette seines Tags (`_bewohnerPfadM`) — EIN Weg, den der Leib geht und den die Kette misst.
    _bewohnerPfad(S, b, von, ziel) {
        // DIE FRAGE OHNE ENDE IST EINE ANTWORT, NIE EIN WURF (Detour, Mononen 2009 ff., `dtNavMeshQuery::findPath`: ohne Anfang
        // oder Ziel DT_FAILURE | DT_INVALID_PARAM, der Rufer liest den Status): wer ohne Ziel oder Stand fragt, bekommt „kein Weg“ —
        // laut, EINE Zeile je Ort mit dem Ersten beim Namen und dem Rufer im Code (`_bruchWo`), und er bleibt (`_bewohnerWeg`). Bis
        // hier trug die Wache unten `ziel && …` das null-Ziel an die Strecke weiter: OMEN 4851, 6.12. ≈ 21:45, 757 s nach dem Laden
        // „Cannot read properties of null (reading 'x') at _bewohnerStrecke“, ≈ 25 s nach einem Bild mit Sprung der Uhr
        if (!ziel || !von) {
            const L = S.ohneZiel || (S.ohneZiel = { wer: `${b.rolle} #${b.heim}`, n: 0 });
            L.n++;
            this._bruchMelden(`BEWOHNER: am Ort „${S.plan.name || "?"}" fragt ein Bewohner einen Weg ohne ${ziel ? "Stand" : "Ziel"} (zuerst ${L.wer}, ankunft ${!!b.ankunft}) — kein Weg, er bleibt`, new Error("ohne Ziel")); // prettier-ignore
            return null;
        }
        // DER WEG DURCH DIE TÜR EINES BAUS (`durch`: der Platz im Schiff, `_kultbauPlaetze`): wer zu ihm geht, geht über den Punkt
        // vor der Tür und die Tür hinein, wer von ihm geht, auf demselben Weg hinaus — die Strecke liegt draußen
        if (ziel.durch || (von.durch && von !== ziel)) {
            const [ein, aus] = [ziel.durch, von.durch && von !== ziel ? von.durch : null];
            const [a, e] = [aus ? aus[0] : von, ein ? ein[0] : ziel];
            const spur = (((b.same >>> 8) & 255) / 255 - 0.5) * 2 * AnazhRealm.BEWOHNER.spurM;
            const strecke = a === e ? [] : this._bewohnerStrecke(S, a, e, spur, Math.sign(spur), true, b);
            if (!strecke) return null;
            const pts = (aus ? [aus[1], aus[0]] : []).concat(strecke);
            if (ein) pts.push(ein[1], ziel);
            return pts;
        }
        const o = b.orte;
        const [lx, lz, px, pz] = o.ein ? [o.ein.x - o.tuer.x, o.ein.z - o.tuer.z, von.x - o.tuer.x, von.z - o.tuer.z] : [0, 0, 0, 0]; // prettier-ignore
        const L2 = lx * lx + lz * lz, t = L2 > 0 && von !== o.tuer ? (px * lx + pz * lz) / L2 : -1, hof = t > -0.05 && t < 1 && (px * lz - pz * lx) ** 2 < 2.25 * L2; // prettier-ignore
        const vorweg = von === o.tuer ? (o.ein ? [o.vor, o.ein] : [o.vor]) : hof && ziel !== o.tuer ? [o.ein] : [], nachweg = ziel === o.tuer ? (o.ein && !hof ? [o.ein, o.vor] : [o.vor]) : [], a = vorweg.length ? vorweg[vorweg.length - 1] : von, e = nachweg.length ? nachweg[0] : ziel; // prettier-ignore
        const spur = (((b.same >>> 8) & 255) / 255 - 0.5) * 2 * AnazhRealm.BEWOHNER.spurM;
        const strecke = a === e ? [] : this._bewohnerStrecke(S, a, e, spur, Math.sign(spur), true, b);
        if (!strecke) return null;
        const pts = vorweg.concat(strecke);
        if (e !== ziel) pts.push(...nachweg.slice(1), ziel);
        return pts;
    }

    // DER GEMERKTE PFAD (werk-am-ort): der Weg, den sein Leib vom Stand `a` zum Stand `e` geht (`_bewohnerPfad`), je Mensch und
    // Paar gemerkt { m, pts, stand, … } (m die Länge, pts seine Punkte; m = Infinity, pts null: kein Weg) — er gilt, solange beide
    // Stände liegen, wo sie lagen (ein gerückter Stand misst neu, `_bewohnerStandPruefen`) und solange Wagen fahren oder nicht
    // (der Gehweg der Trasse, `_bewohnerStrecke`); `stand` ist der Stand der Wache, an dem er gemessen oder zuletzt geprüft wurde
    // (`_bewohnerPfadeWerk`). Zwei Leser: die Kette seines Tags (`_bewohnerKette`, die Länge) und der Gang (`_bewohnerWeg`, die
    // Punkte — `gemerkt`: nur, was gemerkt gilt, nie neu gemessen). Bis werk-am-ort maß die Kette den Weg über das Netz des Plans
    // (`wegeM` aus koerper `tagesWege`, Ort zu Ort über ihre Anker), der Leib ging seinen Pfad von Stand zu Stand: an stadt-voll
    // (main a954d698) standen um 10,01 Uhr 8 von 70 Gehenden ± 2 m am Punkt der Kette (Rest − Rest der Kette Median +8,7 m).
    _bewohnerPfadM(S, b, a, e, gemerkt = false) {
        const vk = !!(S.verkehr && S.verkehr.wagen.length);
        const zu = b.pfadM && b.pfadM.get(a);
        const w0 = zu && zu.get(e);
        if (w0 && w0.ax === a.x && w0.az === a.z && w0.ex === e.x && w0.ez === e.z && w0.vk === vk) return w0;
        if (gemerkt) return null;
        const pts = this._bewohnerPfad(S, b, a, e);
        const w = { m: pts ? 0 : Infinity, pts, a, e, ax: a.x, az: a.z, ex: e.x, ez: e.z, vk, stand: S.wache.stand };
        for (let i = 0, p = a; pts && i < pts.length; p = pts[i++]) w.m += Math.hypot(pts[i].x - p.x, pts[i].z - p.z);
        const M = b.pfadM || (b.pfadM = new Map());
        (zu || M.set(a, new Map()).get(a)).set(e, w);
        this._bewohnerPfadNr = (this._bewohnerPfadNr | 0) + 1; // (ein neuer Pfad: jede Kette prüft ihre Pfade neu, `_bewohnerKette`)
        return w;
    }

    // DAS WERK DER PFADE (werk-am-ort, Lehre 14: im Takt-Planer, nie im Takt der Leute): je Mensch prüft es jeden gemerkten Pfad,
    // dessen Stand der Wache nicht der jetzige ist — trägt eines seiner Beine eine Wand, deren Hülle seit seinem Stand wechselte
    // (`_bewohnerBeinZu`; `trifft` die Wechsel seit `seit`, älter oder ohne Buch: jede Wand), misst er neu, sonst gilt er am
    // jetzigen Stand; ein Pfad ohne Weg misst immer neu. Die Kette seines Tags misst erst, wen der Blick trägt (`_bewohnerBraucht`) —
    // nie hier im Werk für jeden (die Kette aller kostete einen Ruf bis 796 ms). Je Pfad und je Mensch ein Schritt. Bis es ihn prüft, liest die Kette den gemerkten Pfad, der Gang
    // misst seinen Weg selbst (`_bewohnerWeg`).
    // NUR DER BERÜHRTE PFAD KOSTET EINEN SCHRITT (bewohner24, Gebot 7): ein Pfad, dessen Beine kein Wechsel seit seinem Stand berührt
    // (die Kästen von `trifft`), gilt ohne Schritt am jetzigen Stand; ein Mensch ohne berührten Pfad gibt erst nach `PFADE_OHNE`
    // Menschen einen Schritt ab. Bis hier kostete jeder Pfad jedes Menschen einen Schritt des Werks: am Markt Daetert nach vier
    // Wagen, die vom Platz fuhren, 31 548 Schritte, 9,1 s Nacharbeit (`/akt` leistung.leute.anstoss).
    *_bewohnerPfadeWerk(S, seit = null, trifft = null) {
        const bis = S.wache.stand;
        let ohne = 0;
        for (const b of S.liste) {
            let schritt = false;
            for (const zu of b.pfadM ? b.pfadM.values() : [])
                for (const w of [...zu.values()]) {
                    if (w.stand === bis) continue;
                    const T = seit != null && w.stand >= seit ? trifft : null;
                    if (T && w.pts && !AnazhRealm._bewohnerPfadBeruehrt(w, T)) {
                        w.stand = bis;
                        continue;
                    }
                    schritt = true;
                    let zu2 = !w.pts;
                    for (let i = 0, p = w.a; !zu2 && i < w.pts.length; p = w.pts[i++]) zu2 = this._bewohnerBeinZu(b, p, w.pts[i], T); // prettier-ignore
                    if (!zu2) w.stand = bis;
                    else (zu.delete(w.e), this._bewohnerPfadM(S, b, w.a, w.e));
                    yield;
                }
            if (!schritt && ++ohne < AnazhRealm.BEWOHNER.pfadeOhne) continue;
            ohne = 0;
            yield;
        }
    }
    // berührt ein Bein des gemerkten Pfads w (vom Stand a über seine Punkte) einen Kasten der Wechsel `T` (`_bewohnerWechsel`)?
    static _bewohnerPfadBeruehrt(w, T) {
        for (let i = 0, p = w.a; i < w.pts.length; p = w.pts[i++]) if (T(p, w.pts[i])) return true;
        return false;
    }

    // DIE GERADE (mensch.K3): frei in gerader Linie (`_bewohnerWand`) → [ziel]; schneidet EIN Bau sie, geht er um ihn — über
    // den Seitenpunkt neben seinen Boxen (die Kapsel und die Spur, `spurM`, Abstand), links oder rechts der Linie, den
    // kürzeren, dessen beide Beine frei sind: die Laterne an der Gasse, der Baum am Platz kosten einen Schritt zur Seite, nie
    // den Weg über das Netz (Steintal auf der Trasse: 22 m gerade, über das Netz ≥ 45 m — der Gang heim riss an der Wende zur
    // Arbeit). null: es trägt das Netz.
    _bewohnerGerade(von, ziel, frei = null, m = AnazhRealm.PLAYER_WALL_RADIUS + AnazhRealm.BEWOHNER.spurM) {
        const wand = this._bewohnerWand(von, ziel);
        if (!wand) return [ziel];
        const l = Math.hypot(ziel.x - von.x, ziel.z - von.z);
        const [dx, dz] = [(ziel.x - von.x) / l, (ziel.z - von.z) / l];
        let [lo, hi, t, n] = [Infinity, -Infinity, 0, 0];
        for (const b of wand.blockerAABBs)
            for (const [x, z] of [
                [b.minX, b.minZ],
                [b.maxX, b.minZ],
                [b.minX, b.maxZ],
                [b.maxX, b.maxZ],
            ]) {
                const s = (z - von.z) * dx - (x - von.x) * dz;
                [lo, hi, t, n] = [Math.min(lo, s), Math.max(hi, s), t + (x - von.x) * dx + (z - von.z) * dz, n + 1];
            }
        t = Math.max(0, Math.min(l, t / n));
        let best = null;
        for (const s of [hi + m, lo - m]) {
            const p = { x: von.x + dx * t - dz * s, z: von.z + dz * t + dx * s };
            const lp = Math.hypot(p.x - von.x, p.z - von.z) + Math.hypot(ziel.x - p.x, ziel.z - p.z);
            if (frei && !frei(p)) continue;
            if (!(best && best.l <= lp) && !this._bewohnerWand(von, p) && !this._bewohnerWand(p, ziel))
                best = { l: lp, p };
        }
        return best ? [best.p, ziel] : null;
    }

    // DIE STRECKE zwischen zwei Orten: frei in gerader Linie oder um die EINE Wand, die sie schneidet (`_bewohnerGerade`, bis
    // `direktM`; je Ort gemerkt), sonst über
    // das Wege-Netz des Dorf-Plans (`_bewohnerNetz`: Straßen und Feldwege, ihre Kreuzungen): an den nächsten frei
    // erreichbaren Knoten, den kürzesten Weg über freie Kanten (je Start-Knoten EIN Baum, gemerkt), vom Knoten des Ziels frei
    // zum Ziel. Jedes Gemerkte gilt für den Stand der Wache (`_blockerWacheMelden`): wechselt eine Hülle, fällt es. Die Spur
    // neben der Mitte (`spurM`) geht nur, wo jedes ihrer Beine frei ist (`_bewohnerWand`) — sonst geht er die Mitte der
    // Gasse, deren Kanten frei sind — auf der Trasse den Gehweg seiner Seite (`seite`), erst wo auch der nicht trägt, ihre Mitte.
    // Kein Weg: laut, und null (er bleibt, `_bewohnerWeg`). `wer`: der Bewohner, dessen Weg es ist (die Zeile ohne Weg nennt ihn).
    _bewohnerStrecke(S, von, ziel, spur, seite = Math.sign(spur), beide = true, wer = null) {
        const stand = S.wache.stand;
        if (von._wegeStand !== stand) {
            von._wegeStand = stand;
            von._direkt = null;
            // (Anschluss und Ausweg merkt das Netz selbst, `N.anschluss` · `N.ausweg`)
        }
        let direkt = von._direkt ? von._direkt.get(ziel) : undefined;
        if (direkt === undefined) {
            direkt =
                Math.hypot(ziel.x - von.x, ziel.z - von.z) < AnazhRealm.BEWOHNER.direktM
                    ? this._bewohnerGerade(von, ziel)
                    : null;
            // die Gerade quert die Fahrbahn, nie geht sie längs (`_verkehrQuert`) — sonst trägt das Netz mit seinem Gehweg
            if (direkt && S.verkehr && !direkt.every((q, i) => this._verkehrQuert(S, i ? direkt[i - 1] : von, q)))
                direkt = null;
            (von._direkt || (von._direkt = new Map())).set(ziel, direkt);
        }
        if (direkt) return direkt.slice();
        const N = this._bewohnerNetz(S);
        if (ziel._wegeStand !== stand) {
            ziel._wegeStand = stand;
            ziel._direkt = null;
        }
        // DER AUSWEG (mensch.K3 Staffel 2): erreicht ein Ort keinen Knoten frei (der Baum, der Fels des Wald-Takts kam nach der
        // Liste), geht der Weg über den nächsten freien Punkt bei ihm, der einen erreicht (`_bewohnerAusweg`)
        const [{ k: a, aus: ausA }, { k: e, aus: ausE }] = [
            this._bewohnerAmNetz(N, von, true),
            this._bewohnerAmNetz(N, ziel),
        ];
        // DIE FRAGE MELDET KEINEN BRUCH (`_bewohnerAnschluss`: −1 heißt „kein Knoten frei“, der Rufer liest es): erst ein Ort, der
        // weder einen Anschluss noch einen Ausweg hat, ist ein Bruch — EINE Zeile je Bewohner und Ort (das Buch zählt ihre
        // Wiederkehr, `_bruchMelden`; die Linse bewohner liest sie dort). Bis hier meldete jede Frage, auch die nach einem Punkt im
        // Ring des Auswegs, der danach einen Weg fand.
        if (a < 0 || e < 0) {
            const name = wer ? `${wer.rolle} #${wer.heim}` : "?";
            for (const [k, o] of [[a, von], [e, ziel]])
                if (k < 0) this._bruchMelden(`BEWOHNER: ${name} — der Ort ${o.x.toFixed(1)}/${o.z.toFixed(1)} im Dorf-Plan „${S.plan.name || "?"}" erreicht keinen Weg frei und keinen Ausweg`); // prettier-ignore
            return null;
        }
        // KEIN WEG ZWISCHEN ZWEI TEILEN IST EIN ZUSTAND DES NETZES, NIE EINE FRAGE JE BEWOHNER (bewohner2): liegen Anschluss und Ziel in
        // verschiedenen Teilen (`N.teil`, die das Netz nach seinen Nähten ließ), gibt es keinen Weg — ohne Baum, und laut EINMAL je
        // Paar der Teile und Stand des Netzes (`N.keinWeg`) mit dem ersten Ort beider Seiten; jede weitere Frage desselben Paars
        // schweigt. Bis hier rechnete jede Frage den Baum ihres Knotens und meldete ihre eigene Zeile: an Daetert (Netz in 5 Teilen)
        // ≥ 20 Zeilen „kein Weg im Dorf-Plan“ je Prüfung der Folge, und das Werk der Pfade maß jeden solchen Pfad immer neu.
        if (N.teil && N.teil[a] !== N.teil[e]) {
            const paar = N.teil[a] + ">" + N.teil[e];
            const K = N.keinWeg || (N.keinWeg = new Set());
            if (!K.has(paar)) {
                K.add(paar);
                this._bruchMelden(`BEWOHNER: kein Weg im Dorf-Plan „${S.plan.name || "?"}" von Teil ${N.teil[a]} (${von.x.toFixed(1)}/${von.z.toFixed(1)}) zu Teil ${N.teil[e]} (${ziel.x.toFixed(1)}/${ziel.z.toFixed(1)}) — das Netz zerfällt; jeder weitere Weg dieses Paars schweigt`); // prettier-ignore
            }
            return null;
        }
        const kette = globalThis.__tetrapodaCore.wegKette(this._bewohnerBaum(N, a), a, e);
        if (!kette) {
            this._bruchMelden(
                `BEWOHNER: kein Weg im Dorf-Plan „${S.plan.name || "?"}" von ${von.x.toFixed(1)}/${von.z.toFixed(1)} zu ${ziel.x.toFixed(1)}/${ziel.z.toFixed(1)}`
            );
            return null;
        }
        // DER GEHWEG (Leiter mensch.netz.verkehr): auf der Trasse des Verkehrs (ein Weg ab fachwerk VERKEHR_GESETZ.breiteM) geht er an
        // ihrem Rand, auf der Seite seiner Spur (`gehwegM` von der Mitte, gestreut um `gehwegBreiteM`), um die Ecke auf dem
        // Schnitt der Ränder beider Beine (höchstens doppelt so fern) — die Fahrbahn quert er nur, wo sein Weg sie kreuzt. Bis
        // hier ging die Menge ±`spurM` um die Mitte der Trasse, und jeder Wagen hielt vor ihr (10 Uhr: die Kreuzung der
        // Metropole stand, ihr Halter wartete auf einen Gehenden zwischen den Wagen).
        const BW = AnazhRealm.BEWOHNER;
        const breit = S.verkehr && S.verkehr.wagen.length ? globalThis.__fachwerkCore.VERKEHR_GESETZ.breiteM : Infinity;
        const geh = seite * BW.gehwegM + (spur / BW.spurM) * BW.gehwegBreiteM;
        // DIE FAHRBAHN TRÄGT DEN FUSS NIE (das EINE Gesetz der Straße, `_verkehrAufSpur` ohne Rand: kein Punkt seines Wegs, an dem
        // seine Kapsel die Bahn eines Wagens berührt)
        const fuss = (p) => !this._verkehrAufSpur(S, p.x, p.z, 0);
        const alt = [];
        const pts = kette.map((k, i) => {
            const q = N.knoten[k];
            const q0 = N.knoten[kette[Math.max(0, i - 1)]];
            const q1 = N.knoten[kette[Math.min(kette.length - 1, i + 1)]];
            const l = Math.hypot(q1.x - q0.x, q1.z - q0.z) || 1;
            const p = { x: q.x - ((q1.z - q0.z) / l) * spur, z: q.z + ((q1.x - q0.x) / l) * spur };
            if (!seite || !(q.w >= breit)) return p;
            // die Normalen beider Beine (ein Ende: die des einen), ihre Summe n: der Rand um die Ecke liegt um 2·geh / |n|² · n —
            // steht er dort in einer Wand (die Laterne am Bordstein, auf seiner Linie) oder in der Bahn eines Wagens (die Ecke in
            // der Kreuzung, wo die Abbieger fahren; die Spur, die einem Stand auswich), gilt der nächste Ort längs n je Viertelmeter
            // (hinaus zuerst, höchstens `gehwegM`; neben der Bahn eines Wagens bis zum Doppelten — die Ecke hinter dem Bogen des
            // Abbiegers), der beides nicht ist — sonst der nächste ohne Wand. Bis hier stand der Rand der
            // Kreuzung am Markt in der Laterne #410: kein Bein trug ihn, die Menge ging auf ihrer Spur 0,7 m neben der Mitte. Bis
            // w4-verkehr-c2 suchte er neben der Fahrbahn nur bis `gehwegM`: die Ecken der Kreuzung am Markt liegen im Bogen der
            // Abbieger, kein Ort trug, und der Weg vom Markt zur Tür des Gasthauses ging drei Punkte über ihre Mitte (stadt-voll
            // nach dem Sprung auf 23 Uhr: 522 von 682 Schritten auf der Fahrbahn, der Anteil 6,1 %).
            const [l0, l1] = [Math.hypot(q.x - q0.x, q.z - q0.z), Math.hypot(q1.x - q.x, q1.z - q.z)];
            const n0 = l0 > 1e-6 ? [(q0.z - q.z) / l0, (q.x - q0.x) / l0] : null;
            const n1 = l1 > 1e-6 ? [(q.z - q1.z) / l1, (q1.x - q.x) / l1] : n0;
            if (!n1) return p;
            const n = [(n0 || n1)[0] + n1[0], (n0 || n1)[1] + n1[1]];
            const f = (2 * geh) / Math.max(1, n[0] * n[0] + n[1] * n[1]);
            const df = (Math.sign(geh) * 0.25) / (Math.hypot(n[0], n[1]) || 1);
            alt[i] = p; // trägt der Rand dort nicht (die Laterne, der Baum am Rand), geht er um sie — sonst in seiner Spur
            const ort = (k) => {
                const s = k & 1 ? (k + 1) >> 1 : -(k >> 1); // 0, +1, −1, +2, …: hinaus zuerst
                return { x: q.x + n[0] * (f + s * df), z: q.z + n[1] * (f + s * df) };
            };
            // die billige Probe zuerst (Lehre 25): die Fahrbahn, dann die Wand
            for (let k = 0; k <= 16 * BW.gehwegM; k++) {
                const c = ort(k);
                if (fuss(c) && !this._bewohnerWand(c, c)) return c;
            }
            for (let k = 0; k <= 8 * BW.gehwegM; k++) {
                const c = ort(k);
                if (!this._bewohnerWand(c, c)) return c;
            }
            return ort(0);
        });
        if (ausA) (pts.unshift(ausA), alt.unshift(undefined));
        if (ausE) pts.push(ausE);
        pts.push(ziel);
        if (seite)
            for (let i = 0; i < pts.length; i++) {
                const a = i ? pts[i - 1] : von;
                if (!this._bewohnerWand(a, pts[i])) continue;
                // DIE WAND AM BEIN (die Laterne, die Wandlaterne, der Stand am Bordstein, die Ecke am Stand): wo Wagen fahren, geht
                // er um sie neben der Fahrbahn (`_bewohnerGerade`: der Seitenpunkt neben ihren Boxen, Kapsel und `umRandM`), sonst
                // knapp an ihr vorbei — erst wo beides nicht trägt, in seiner Spur; ohne Spur-Punkt am Bein geht der Weg die Mitte der
                // Gassen und den Gehweg der Trassen, erst wo auch der nicht trägt, ganz in der Mitte. Bis hier fiel er an jeder Laterne
                // auf der Linie (13 von 33 der Metropole, 2,75–3,5 m von der Mitte) in seine Spur, 0,8 m neben die Mitte der Trasse,
                // und am ersten Bein vom Stand jeder Weg auf die Mitte der Trasse — zwischen die Wagen.
                const m = AnazhRealm.PLAYER_WALL_RADIUS + BW.umRandM;
                const um =
                    breit < Infinity &&
                    (this._bewohnerGerade(a, pts[i], fuss, m) || this._bewohnerGerade(a, pts[i], null, m));
                if (um && um.length === 2) {
                    pts.splice(i, 0, um[0]);
                    alt.splice(i, 0, undefined);
                    continue;
                }
                const r = alt[i] ? i : i && alt[i - 1] ? i - 1 : -1;
                if (r < 0) return this._bewohnerStrecke(S, von, ziel, 0, spur ? seite : 0, true, wer);
                [pts[r], alt[r], i] = [alt[r], undefined, r - 1];
            }
        // DER WEG BETRITT DIE FAHRBAHN NUR, UM SIE ZU QUEREN: jeder Punkt zwischen Anfang und Ziel, an dem seine Kapsel die Bahn
        // eines Wagens berührt (der Knoten einer Gasse in der Trasse, die Ecke, wo zwei Wege sich im Winkel kreuzen, der Rand in
        // der Kreuzung), fällt, wo sein Vorgänger den Nachfolger frei erreicht — die Fahrbahn quert er dann in einem Bein. Bis hier
        // ging die Menge auf diesen Punkten längs der Fahrbahn: das Zickzack an der Kreuzung südwestlich des Markts (Kehre auf
        // 818,9/466,9, 0,9 m neben der Spur).
        // Eine Folge solcher Punkte fällt ganz, wo das Bein vom Punkt vor ihr zum ersten danach die Fahrbahn höchstens auf der
        // doppelten Breite ihrer Bahnen (`_verkehrQuert`) trägt — es quert sie, nie geht es längs.
        if (S.verkehr)
            for (let i = 0; i < pts.length - 1; i++) {
                if (fuss(pts[i])) continue;
                let j = i;
                while (j < pts.length - 1 && !fuss(pts[j])) j++;
                const a = i ? pts[i - 1] : von;
                if (this._verkehrQuert(S, a, pts[j]) && !this._bewohnerWand(a, pts[j])) pts.splice(i, j - i);
                else i = j;
            }
        // DIE SEITE DES GEHWEGS (Leiter mensch.netz.verkehr): wo Wagen fahren, geht er die Seite, die ihn weniger über die Fahrbahn führt
        // (`_verkehrFahrbahnM`; gleich viel: seine) — bis w4-verkehr-c2 ging jeder die Seite seines Samens: vom Markt zur Tür des
        // Gasthauses querte der Weg vier Arme der Kreuzung (stadt-voll 23 Uhr, 7:1:1: 22,5 m von 94,6 m auf der Fahrbahn). Die
        // andere Seite misst nur bis zur eigenen (`genug`): das Urteil `<` bleibt bit-gleich, ihr Rest fällt.
        if (beide && seite && breit < Infinity) {
            const anders = this._bewohnerStrecke(S, von, ziel, spur, -seite, false, wer);
            const fp = anders ? this._verkehrFahrbahnM(S, von, pts) : 0;
            if (anders && this._verkehrFahrbahnM(S, von, anders, fp) < fp) return anders;
        }
        return pts;
    }

    // DIE GEZEICHNETE SOHLE DES BEWOHNERS (Lehre 22: der Körper steht auf dem Gesetz, was das Auge sieht, auf dem Mesh — leib.K2):
    // trägt ihn die Stufe eines Baus (`tritt` über dem Gesetz `gesetz`, `_bewohnerTritt`), ihre Oberkante; sonst der Stand-Leser
    // der Sicht (`_standSicht`) um das Gesetz — derselbe, auf dem der Fuß des Spielers (`_gaitBodenY`) und die Pfote des Tiers
    // (`_kreaturFussBoden`) stehen: die Boden-Karte des gezeichneten Mesh im STAND_SICHT_BAND um das Gesetz, außerhalb das Gesetz;
    // liegt die Oberkante einer Box unter seiner Kapsel über ihm (der Sockel der Laterne, wo das Mesh tiefer zeichnet), trägt
    // sie (`_bewohnerTritt` an der Sohle des Gesetzes, `nahe` wie dort). Und die gezeichnete Sohle bleibt im FENSTER, das der
    // Gang an der Sohle des Gesetzes frei fand: jede Box unter der Kapsel liegt unter der Stufe (Oberkante ≤ Sohle +
    // PLAYER_STEP_UP) oder über dem Scheitel (Unterkante ≥ Sohle + BEWOHNER.kopfM) — die gezeichnete Sohle sinkt nie so tief,
    // dass die Stufe zur Wand wird, und steigt nie so hoch, dass der Kopf in den Überhang des Fachwerks oder die Laterne stößt.
    // Der Gang (Wand, Stufe, Halt, Wiederkehr) rechnet weiter an der Sohle des Gesetzes (`b.sohleG`), nie an der gezeichneten.
    // Bis hier stand der Leib auf dem Voxel-Grund allein: Surface-Nets auf 1,8 m zeichnet den Boden bis ±0,5 m neben dem Gesetz,
    // in stadt-voll standen die Sohlen −53 … +19 cm im gezeichneten Pflaster (Augen-Befund 29.11.: bis zum Knie). Band nach Winter
    // (1992, Phys Ther 72:45, Fuß-Bahn im Gang): die Zehe schwingt 1,29 ± 0,4 cm über dem Boden, der Stand liegt auf ihm — eine
    // Sohle mehr als 5 cm neben dem gezeichneten Boden liegt außerhalb jedes Gangs (gate:kreatur-takt, Probe sohle). Leser: der
    // Schritt (`_bewohnerSchritt`), die Geburt und die Ankunft (`_bewohnerStellen`), die Linse (Stand nach dem Gang).
    _bewohnerGrund(x, z, gesetz, tritt = gesetz, nahe = null) {
        if (tritt > gesetz) return tritt;
        const kand = nahe || this._bewohnerWandKand || (this._bewohnerWandKand = []);
        if (!nahe) {
            kand.length = 0;
            this._blockerNahe(x, z, AnazhRealm.PLAYER_WALL_RADIUS, 0, kand);
        }
        const s = this._bewohnerTritt(x, z, gesetz, this._standSicht(x, z, gesetz, false), kand);
        const [R2, stufe, kopf] = [
            AnazhRealm.PLAYER_WALL_RADIUS ** 2,
            AnazhRealm.PLAYER_STEP_UP,
            AnazhRealm.BEWOHNER.kopfM,
        ];
        let [lo, hi] = [-Infinity, Infinity];
        for (const e of kand)
            for (const box of e.blockerAABBs || [])
                if (this._boxAbstand2(box, x, z) <= R2)
                    if (box.topY <= gesetz + stufe) lo = Math.max(lo, box.topY - stufe);
                    else hi = Math.min(hi, Math.max(gesetz, box.botY - kopf));
        return Math.min(hi, Math.max(lo, s));
    }

    // DER STAND FOLGT DEM GEZEICHNETEN BODEN (leib.K2): wer steht, geht keinen Schritt — sein Bild trug die Karte, die galt, als
    // er stehen blieb oder gestellt wurde. Die Karte wechselt unter ihm (der Chunk baut neu, die Stufe des Netzes wechselt mit
    // dem Auge, der Geomorph im Übergangs-Band): liest der Stand-Leser an seinem Punkt (`_bodenSichtAt`) etwas anderes als bei
    // seinem letzten Stand (`sichtK`), stellt ihn die Sohle des Gesetzes (`_bewohnerTritt` am Boden des Körpers) und das Bild
    // auf den Boden, den die Karte jetzt trägt (`_bewohnerGrund`). Bis hier stand er auf der alten Karte: an Kopf 3 im Spiel
    // (Werkbank, Strahl nach unten auf die Szene) Dorf p50 23,5 cm, p90 130 cm, die Stadt bis 51 cm neben dem gezeichneten Boden
    // — das Kind am Haus bis über die Knöchel im Pflaster. Stellte ein anderer den Leib (`sohleY`), gilt seine Lage. Leser: der
    // Takt der Bewohner (`_tickBewohner`, je Takt ein Teil der Stehenden, `BEWOHNER.bildJeTakt`). → stellte er ihn neu?
    _bewohnerBildNeu(b) {
        const g = b.leib;
        if (!g || b.weg || b.drinnen || b.amSteuer) return false;
        // (der Sitzende sitzt auf seiner Bank, leib-ruhe 26 — auch wer an seinem Platz geboren wurde und nie ging: seine Lage
        // stellte die Geburt, nie dieser Leser; bis hier fragte ihn die Bank nie, und am Markt Daetert standen 23 von 29 Sitzenden
        // auf ihr, sobald das Sitzen an der Bank hing, bewohner10)
        if (this._bewohnerSitzen(b)) return true;
        // (wer sitzt, steht nie auf der Karte unter seiner Bank: bis hier stellte ihn der Wechsel der Karte auf den Boden darunter)
        if (b.sitzBox || b.sohleY !== g.position.y) return false;
        const [x, z] = [g.position.x, g.position.z];
        const k = this._bodenSichtAt(x, z);
        if (k === b.sichtK) return false;
        b.sichtK = k;
        const y = this._leibGrund(x, z, b.sohleG) + AnazhRealm.PLAYER_FOOT_OFFSET * b.groesse;
        b.sohleG = this._leibGrundG;
        if (y === g.position.y) return false;
        g.position.y = b.sohleY = y;
        return true;
    }

    // DER SCHRITT: der Leib geht `tempo · dt` Meter längs seines Wegs — oder mit dem Tempo des Ausweichens (`lenk`,
    // `_bewohnerGehen`; nah am nächsten Punkt gilt der Punkt als erreicht) —, geht auf dem Boden jedes Körpers
    // (`_koerperBodenUnter`) und steht im Bild auf dem gezeichneten (`_bewohnerGrund`, die Sohle PLAYER_FOOT_OFFSET unter dem
    // Ursprung), wendet sich mit der Wendegrenze des
    // Steuer-Gesetzes zum Gang; am Ziel steht er (`da`), drinnen geht er ins Haus. Liefert, ob sich die Lage änderte.
    _bewohnerSchritt(b, dt, lenk = null) {
        const g = b.leib;
        const pts = b.weg;
        let x = g.position.x;
        let z = g.position.z;
        let rest = lenk ? 0 : b.tempo * dt;
        let rx = 0;
        let rz = 0;
        if (lenk && (lenk.vx || lenk.vz)) {
            const l = Math.hypot(lenk.vx, lenk.vz);
            [x, z, rx, rz] = [x + lenk.vx * dt, z + lenk.vz * dt, lenk.vx / l, lenk.vz / l];
            // der Punkt gilt als erreicht, wenn das Bein von hier zum nächsten frei ist (sonst, und am Ende seines Wegs, geht er
            // ihn genau)
            const [n, d] = [pts[b.wi + 1], Math.hypot(pts[b.wi].x - x, pts[b.wi].z - z)];
            if (d <= Math.max(0.3, l * dt) && (n ? !this._bewohnerWand({ x, z }, n) : d < 1e-6))
                this._bewohnerErreicht(b);
        }
        // DIE GANZE ZEIT GEHT DEN WEG (bewohner26, mensch.menge.bevoelkerung#2): wer neben seinem Bein steht, geht erst auf es zurück
        // (`_bewohnerLinie`: den Punkt auf dem Bein) — und mit dem Rest seiner Zeit weiter seinen Weg. Bis hier endete der Schritt am
        // Punkt auf dem Bein, der Rest der Zeit fiel: die Ankunft nach dem Sprung (`_bewohnerAnkunft`: Minuten des Gangs in EINEM
        // Schritt) stellte jeden, der neben seinem Bein begann, um diese Minuten zurück, und weil sie danach nichts aufholen lässt
        // (`zielUhr`), blieb er hinter seiner Kette: an der Meister-Welt 7.12. nach der Rückkehr 4 von 20 der Stichprobe 62–223 m
        // (je höchstens `linieN` Rückwege im Schritt; der zweite steht schon auf dem Bein)
        for (let n = 0; rest > 0 && b.wi < pts.length;) {
            const q = pts[b.wi];
            const e = this._bewohnerLinie(b, x, z); // wer neben seinem Bein geht, geht auf es zurück
            const dx = e.x - x;
            const dz = e.z - z;
            const d = Math.hypot(dx, dz);
            if (d > 1e-6) {
                rx = dx / d;
                rz = dz / d;
            }
            if (d <= rest && e === q) {
                x = q.x;
                z = q.z;
                rest -= d;
                this._bewohnerErreicht(b);
            } else if (d <= rest && n++ < AnazhRealm.BEWOHNER.linieN) {
                x = e.x;
                z = e.z;
                rest -= d;
            } else {
                x += rx * Math.min(rest, d);
                z += rz * Math.min(rest, d);
                rest = 0;
            }
        }
        // DIE GLIEDER DES SCHRITTS BEIM NAMEN (bewohner28, die Buch-Uhr `_leuteLap`): der Weg längs des Beins (`_bewohnerLinie`,
        // seine Wand), die Boxen der Reichweite (`_blockerNahe`), der Boden (`_koerperBodenUnter` mit `_bewohnerGrund`), Stufe und
        // Stand (`_bewohnerTritt`) und die Spur (`_tritt`) — jedes in seinem Buch; bis hier trug ein Name alles: am Markt Daetert
        // 4496 7.12. „_bewohnerSchritt 1,3 ms“ für 20 Schritte, 65 µs je Schritt, und keiner wusste, wo
        this._leuteLap("_bewohnerLinie");
        // DER GRUND DES SCHRITTS (Lehre 22: Körper stehen auf dem Gesetz): der Boden unter dem Körper ab seiner Sohle des Gesetzes
        // `b.sohleG` — nie das Dach der Höhle —, die Stufe darauf (`_bewohnerTritt`) und der gezeichnete um ihn (`_bewohnerGrund`)
        // mit den Boxen seiner Reichweite: dort urteilt die Wand an seiner Sohle (am Hang neben dem Sockel der Laterne #15942 stand
        // der Gehende tiefer, als seine Wand ihn fragte, mensch.K3 Staffel 2). Es zählt die Box, nie die Hülle ihres Baus.
        const fuss = AnazhRealm.PLAYER_FOOT_OFFSET * b.groesse;
        // die Sohle des Gesetzes, an der Wand und Stufe urteilen; stellte ein anderer den Leib, gilt seine Lage
        const sohle = b.sohleY === g.position.y ? b.sohleG : g.position.y - fuss;
        const kand = this._bewohnerWandKand || (this._bewohnerWandKand = []);
        kand.length = 0;
        this._blockerNahe(x, z, AnazhRealm.PLAYER_WALL_RADIUS + 0.25, 0, kand);
        this._leuteLap("_blockerNahe");
        // DER PUNKT HAT EINE HÖHE (bewohner30): an jedem Punkt die EINE Funktion `_leibGrund` ab seiner Sohle des Gesetzes, mit den
        // Boxen seiner Reichweite (`kand`). Bis hier hielt der Schritt den Grund als SCHRÄGE über bis zu einem halben Meter (`grundH`,
        // `grundGx`, der Halt `grundHaltJeM` am Abstand zum Auge) und las den Feld-Scan (57 µs) an jedem Ende des Halts — derselbe
        // Punkt trug je nach Weg dorthin eine andere Höhe (am Hang 12 cm im Boden, w28-stand-hoehe; Kreatur-Linse 13,1 cm über einen
        // Halt). Das Höhenfeld kostet vier Knoten; ein Halt hat nichts mehr zu sparen.
        const unten = this._leibGrund(x, z, sohle, kand);
        b.sohleG = this._leibGrundG;
        g.position.set(x, unten + fuss, z);
        b.sohleY = g.position.y;
        if (b.wi >= pts.length) b.sichtK = this._bodenSichtAt(x, z); // (der Stand liest die Karte, die galt — `_bewohnerBildNeu`)
        this._leuteLap("_leibGrund");
        this._tritt(g, x, z, true, false); // sein Gang tritt den Pfad (stoffe.K4)
        this._leuteLap("_tritt");
        if (rx || rz) {
            const TC = globalThis.__tetrapodaCore;
            const om = TC.STEUER_GESETZ.wende * Math.sqrt(TC.GANG_GESETZ.g / b.beinL) * dt;
            const soll = Math.atan2(rx, rz);
            let dw = soll - g.rotation.y;
            dw -= Math.PI * 2 * Math.round(dw / (Math.PI * 2));
            g.rotation.y += Math.max(-om, Math.min(om, dw));
        }
        if (b.wi >= pts.length) {
            b.weg = b.wegRestAb = b.wi = null;
            b.da = true;
            b.wegRest = 0;
            b.hinsetzen = b.ziel.sitz === true; // (er kam zu Fuß an seinen Platz: er setzt sich, `_bewohnerSitzen`)
            if (!b.drinnenSoll && Number.isFinite(b.ziel.blick)) b.drehen = b.ziel.blick; // am Ziel der Blick des Plans
            // DRINNEN NUR DURCH SEINE TÜR (tages-gesetz 2): ins Haus geht, wessen Weg an seiner Tür endet (`orte.tuer`, das Ziel
            // jedes Drinnen, `_bewohnerSoll`). Der Schritt beiseite (`_bewohnerPlatz`) ersetzt den Weg, nie das Soll: an seinem
            // Ende steht er, bis der Gang zurück ihn an die Tür trägt; endet ein anderer Weg anderswo, legt er den Rest bis zu
            // ihr (`_bewohnerWeg`). Bis hier ging jeder ins Haus, wo sein Weg endete: ein Wagen bat kind #946741 auf dem Heimweg
            // beiseite, und 80,0 m vor seiner Tür war es drinnen (Kreatur-Linse bewohner, Stadt 20,52 Uhr)
            if (b.drinnenSoll && pts[pts.length - 1] !== b.orte.tuer) b.da = !!b.platz;
            else if (b.drinnenSoll) {
                b.drinnen = true;
                g.userData._drinnen = true;
            }
        } else {
            const q = pts[b.wi];
            b.wegRest = Math.hypot(q.x - x, q.z - z) + b.wegRestAb[b.wi];
        }
        return true;
    }

    // DER ERREICHTE PUNKT (mensch.K3 Staffel 2: das Ausweichen ist ein Versatz zur Lage des Tags, der zurückkehrt, nie eine
    // neue Linie): der nächste Punkt des Wegs zählt; ein Punkt des Tags beginnt das Bein (`linie`), der Umweg-Punkt neben
    // einem Stehenden (`_um`, `_bewohnerUm`) nie — nach ihm geht er auf das Bein seines Tags zurück.
    _bewohnerErreicht(b) {
        const q = b.weg[b.wi++];
        if (!q._um) b.linie = q;
    }

    // DIE LINIE (mensch.K2 Staffel 2: sein Tag ist f(Same, t)): wer neben seinem Bein geht (er wich aus), geht nicht schräg zum
    // nächsten Punkt, sondern auf das Bein zurück — auf den Punkt `linieM` voraus auf ihm (vom Anfang des Beins `linie`, ab
    // `_bewohnerWeg`); so steht er, wo ihn die Ankunft sähe. Schneidet der Weg zurück eine Wand (`_bewohnerWand`: das Bein
    // hielt Abstand, der Schräge daneben nicht — der Mast der Laterne #23861, der Tisch des Marktstands), geht er quer auf das
    // Bein (sein Fußpunkt), sonst an seinen Anfang, sonst zum nächsten Punkt. Liefert den Punkt, auf den er geht (auf dem Bein: den nächsten).
    _bewohnerLinie(b, x, z) {
        const [a, q] = [b.linie, b.weg[b.wi]];
        if (q._um) return q;
        const [lx, lz] = a ? [q.x - a.x, q.z - a.z] : [0, 0];
        const L = Math.hypot(lx, lz);
        const quer = L > 1e-3 ? Math.abs((x - a.x) * lz - (z - a.z) * lx) / L : 0; // ≤ 5 cm daneben zum Punkt nur, wo die Schräge frei ist (los-huelle: #921207 an Mast #237674)
        if (!(L > 1e-3) || quer < 1e-4 || (quer < 0.05 && !this._bewohnerWand({ x, z }, q))) return q;
        const s0 = ((x - a.x) * lx + (z - a.z) * lz) / (L * L);
        for (const s of [Math.max(0, s0 + AnazhRealm.BEWOHNER.linieM / L), Math.max(0, s0), 0]) {
            const m = s >= 1 ? q : { x: a.x + lx * s, z: a.z + lz * s };
            if (!this._bewohnerWand({ x, z }, m)) return m;
        }
        return q;
    }

    // DER NERV DES AUFHOLENS (mensch.menge.bevoelkerung S2: der Ort ist f(Kette, Uhr), Soll ≤ 2 m): wer frei geht (kein Gruß), schon
    // im Tempo seines Tags war und mehr als 2 m hinter seiner Kette liegt, MUSS schneller gehen als sein Tempo, sobald das Diagramm
    // der Dichte es zulässt (Wunsch · v(ρ) ÷ v(0) > Tempo) — O(1) auf den Zahlen, die `_bewohnerGehen` ohnehin rechnet, still bis
    // zum Bruch. Reißt er, deckelt etwas den Wunsch unter das freie Tempo, und der Rückstand bleibt liegen (der Bruch vor dem Schnitt:
    // die Dichte deckelte das freie Tempo, Weidmann 1993 skaliert den Wunsch)
    _aufholenNerv(S, b, rueck, v0, wunsch, gr, rho) {
        if (!(rueck > 2) || gr < 1 || !(v0 >= b.tempo) || !(b.tempoTag <= b.tempo)) return false;
        const f = rho > 0 ? AnazhRealm.Gesetz("menge:schritt")(1, rho) : 1;
        if (!(wunsch * f > b.tempo)) return false;
        const Z = S.aufholBruch || (S.aufholBruch = { n: 0 });
        Z.n++;
        if (!Z.erst) {
            Z.erst = `#${b.nr} ${b.rolle} rück ${rueck.toFixed(1)} m · Tempo ${b.tempo.toFixed(2)} → Tag ${b.tempoTag.toFixed(2)} m/s (Wunsch ${wunsch.toFixed(2)}, v(ρ)/v0 ${f.toFixed(3)}, ρ ${rho.toFixed(2)})`; // prettier-ignore
            this._bruchMelden(`AUFHOLEN GEDECKELT: ein freier Naher hinter seiner Kette geht nicht schneller als sein Tempo („${(S.plan && S.plan.name) || S.key}“, Schwelle 2 m) — ${Z.erst} · Täter: stamm/siedlung-bewohner.js (_bewohnerGehen)`); // prettier-ignore
        }
        return true;
    }

    // DER GANG IM TAKT (mensch.K3 Staffel 2, „Ausweichen ohne Berührung"): der Schritt längs des Wegs (`_bewohnerSchritt`);
    // kommt ein Leib in die Vorschau, wählt das Ausweichen (`_bewohnerAusweichen`) das Tempo, und der Schritt lenkt danach.
    // Sein Tempo (`vx`, `vz`) lesen die anderen. Die Ankunft geht ohne Zuschauer (`_bewohnerSchritt` allein). Liefert, ob sich
    // die Lage änderte.
    _bewohnerGehen(S, b, dt) {
        const g = b.leib;
        const BW = AnazhRealm.BEWOHNER;
        const [x0, z0] = [g.position.x, g.position.z];
        // DAS AUFHOLEN (mensch.K2 Staffel 2: sein Tag ist f(Same, t)): wer an der Tür wartete, auswich oder umging, eilt,
        // wer voraus ist, geht langsamer — schneller höchstens um `aufholen`, langsamer um die Hälfte —, bis er so weit ist,
        // wie ihn sein Tempo seit der Wende trüge (`zielUhr`, `_bewohnerZiel`); gezählt wird sein Fortschritt längs des Wegs
        // (der Rest schrumpft; ein Umweg wächst ihn), so findet ihn, wer nach der Abwesenheit kommt (`_bewohnerAnkunft`:
        // derselbe Weg ohne Zuschauer). Das Mehr trägt das Steuer-Gesetz, keine Frist: so viel, wie er bis zur Lage seines
        // Tags wieder abbremsen kann (√(2 · brems · g · Rückstand), im Schritt nie mehr als der Rückstand), das Tempo
        // wechselt mit Anfahren und Bremsen (`STEUER_GESETZ`) — nie ein Sprung, den der Gang nicht geht. Hinter seinem Tag
        // liegt er nie weiter als sein Rest-Weg (am Ziel stünde er nach seinem Tag), und der Rückstand ist sein Vorrang im
        // Gedränge (`rueck`, `_bewohnerAusweichen`). Bis hier holte er je 2 s die Hälfte auf, und es gab der höhere Same
        // Vorrang: im Strom zur Arbeit lag feld #45665 um 8,18 Uhr 4,6 m hinter seinem Tag.
        const TC = globalThis.__tetrapodaCore;
        const [SG, gE] = [TC.STEUER_GESETZ, TC.GANG_GESETZ.g];
        // DIE KETTE IST DIE UHR DES GANGS (bewohner27, `_bewohnerKetteRest`): geht er zum Ort des Abschnitts seiner Kette, ist sein
        // Rückstand der Rest seines Wegs weniger dem, was die Kette zur Stunde der Welt noch trägt — dieselbe Zahl, an der die
        // Stichprobe ihn misst; nur ein Ziel ohne Kette (der Zug, das Weichen, der Brand, die Partie, der Wagen) zählt an seiner Uhr
        // seit der Wende (`zielUhr`)
        const tag = this.state.timeOfDay;
        const KR = Number.isFinite(b.wegRest) ? this._bewohnerKetteRest(b, ((((Number.isFinite(tag) ? tag : 0.5) % 1) + 1) % 1) * 24) : null; // prettier-ignore
        const kette = !!(KR && KR.amZiel);
        const roh = kette ? b.wegRest - KR.rest : Number.isFinite(b.zielUhr) ? (b.uhr - b.zielUhr) * b.tempo - b.gegangen : 0; // prettier-ignore
        const rueck = (b.rueck = Number.isFinite(b.wegRest) ? Math.min(roh, b.wegRest) : roh);
        // DER FERNE IST DIE FUNKTION SEINES TAGS (die Blase, `_bewohnerRuhig` „fern“: ungesehen und jenseits der Wirkung des Spielers —
        // Iassenev 2007, A-Life jenseits ≈ 150 m auf dem Graphen; Bethesda: der ungeladene Akteur Start → Ziel × Tempo × Zeit): er
        // weicht keinem, keine Dichte bremst ihn, kein Deckel des Aufholens hält ihn — er steht, wo seine Kette ihn zur Stunde sieht
        // (voraus wartet er). Bis hier ging er den Schritt der Menge mit dem Aufholen der Nahen (höchstens `aufholen`): wer nach der
        // Rückkehr hinter seiner Kette begann, blieb es, solange ihn keiner sah
        if (
            kette &&
            Number.isFinite(S.blase) &&
            b.gesehen === false &&
            !b.nah &&
            !b.platz &&
            !this._blaseDrin(x0, z0, S.blase - AnazhRealm.VERKEHR.blickNahM)
        ) {
            const [weg0, rest0] = [b.weg, b.wegRest];
            this._leuteLap("_bewohnerGehen");
            b.versatzWer = "fern";
            if (rueck > 0) this._bewohnerSchritt(b, rueck / b.tempo);
            // SEIN SPRUNG IST KEIN TEMPO (A162, Entfalten: der Ferne steht, wo seine Kette ihn zur Stunde sieht — eine Geschichte,
            // keine Bewegung): sein Tempo ist das seines Gangs mit dem Aufholen, die Richtung die des Sprungs. Bis hier zählte der
            // Sprung je Takt-Sekunde als Tempo: nach der Reise nahm `S.wegVmax` ihn auf, die Reichweite der Freigabe (`wegFrei`,
            // r + vMax · T) wuchs auf Kilometer, und je Freigabe gingen Millionen Zellen des Rasters (OMEN 16.12. 03:54
            // `_bewohnerWegFrei` 785 ms je Bild, p95 3033 ms)
            [b.vx, b.vz] = AnazhRealm.fernTempo(g.position.x - x0, g.position.z - z0, dt, b.tempo * (1 + BW.aufholen));
            if (weg0 && (b.weg === weg0 || !b.weg)) b.gegangen = (b.gegangen || 0) + rest0 - (b.wegRest || 0);
            b.tempoJetzt = b.weg ? Math.min(Math.hypot(b.vx, b.vz), b.tempo * (1 + BW.aufholen)) : 0;
            [b.tempoTag, b.rueck, b.rho] = [b.tempo, 0, 0]; // (sein nächstes Stück geht im Tempo der Kette, `_bewohnerWegAn`)
            return rueck > 0;
        }
        const mehr = Math.min(Math.sqrt(2 * SG.brems * gE * Math.abs(rueck)), Math.abs(rueck) / dt);
        const v0 = b.tempoJetzt > 0 && Number.isFinite(b.tempoTag) ? b.tempoTag : b.tempo;
        // DER GRUSS NIMMT DEN SCHRITT ZURÜCK (koerper `grussSchritt`): für die Dauer seines Grußes geht er den Anteil des Gesetzes,
        // gebremst und wieder angefahren nach dem Steuer-Gesetz — bis hier nickte er im vollen Schritt, das Nicken las sich nicht
        const gr = b.gruss ? window.__koerperCore.grussSchritt(b.gruss.F, this.state.spielZeit - b.gruss.t0) : 1;
        // DER EILIGE GEHT, ER RENNT NIE (Bohannon 1997, Age and Ageing 26:15–19, n = 230: schnelles Gehen bis 2,53 m/s — koerper
        // `LEIB_STETIG.vMaxMS`, dieselbe Zahl, an der der Nerv der Stetigkeit das Bild misst): das Aufholen hebt den Wunsch bis
        // `aufholen` über sein Tempo, nie über das schnelle Gehen. Bis hier trug es seit dem Schnitt der Dichte draußen bis 2 · Tempo
        // (Kinder und Gärtner 2,6–2,9 m/s) — der Leib sprang im Bild (Daetwert :4851, „nah gang“ 0,33 m in 0,105 s, erlaubt 0,32)
        const vMax = Math.min(b.tempo * (1 + BW.aufholen), Math.max(b.tempo, window.__koerperCore.LEIB_STETIG.vMaxMS));
        const vMin = b.tempo * Math.min(0.5, gr);
        const wunsch = Math.max(vMin, Math.min(vMax, gr < 1 ? b.tempo * gr : b.tempo + Math.sign(rueck) * mehr));
        const soll = Math.max(v0 - SG.brems * gE * dt, Math.min(v0 + SG.beschl * gE * dt, wunsch));
        b.tempoTag = Math.max(vMin, Math.min(vMax, soll));
        // DIE DICHTE BREMST DEN SCHRITT (Meisterkarte 2 mensch.menge.dichte S3, das EINE Fundamental-Diagramm menge-core `schritt`,
        // Weidmann 1993: v(ρ) = 1,34 · (1 − e^(−1,913 · (1/ρ − 1/5,4)))): wer draußen geht, liest die Dichte um sich — die Leiber
        // draußen binnen `dichteM` (er selbst mit) durch die Fläche des Kreises — und geht höchstens seinen WUNSCH mal v(ρ) ÷ v(0);
        // bei 1 P/m² 79 %, bei 2 P/m² 45 % des Schritts, den er gehen will. Der Wunsch trägt das Aufholen: das Diagramm skaliert das
        // gewünschte Tempo des Gehenden (Weidmann 1993: frei 0,97–1,65 m/s um 1,34; Helbing und Molnár 1995: der Eilige bis 1,3 · v0).
        // Bis hier deckelte die Dichte sein FREIES Tempo — und weil er selbst mitzählt (ρ ≥ 1 ÷ 7,07 m² > 0), holte draußen kein Naher
        // je auf: jeder Gruß, jede Tür, jede Fahrbahn blieb als Rückstand liegen (Jäger auf langen Gängen bei Tag 44,8–140,9 m hinter
        // ihrer Kette, mensch.menge.bevoelkerung S2).
        this._leuteLap("_bewohnerGehen");
        const rho = b.drinnen || !b.weg || !S.raster ? 0 : this._bewohnerDichte(S, x0, z0);
        this._leuteLap("_bewohnerDichte");
        if (rho > 0) b.tempoTag = Math.min(b.tempoTag, AnazhRealm.Gesetz("menge:schritt")(wunsch, rho));
        b.rho = rho;
        this._aufholenNerv(S, b, rueck, v0, wunsch, gr, rho);
        const dtW = (dt * b.tempoTag) / b.tempo;
        const [weg0, rest0] = [b.weg, b.wegRest];
        b.versatzWer = dt > 0.1 ? "gang lang" : "gang";
        b.schrittDt = dt; // (die Zeit seines Schritts: so lange geht ihn das Bild, `_bewohnerSatzSchreiben` `zugVon`)
        let lenk = b.drinnen || !(dt > 0) ? null : b.zugIn ? this._zugLenk(S, b, x0, z0, dt / dtW) : this._bewohnerAusweichen(S, b, dtW); // prettier-ignore
        this._leuteLap("_bewohnerAusweichen");
        // DER VORRANG DER FAHRBAHN (Leiter mensch.netz.verkehr, das EINE Gesetz der Straße): wer neben der Bahn eines Wagens steht und mit dem
        // Tempo seines Wegs in sie träte, wartet am Rand, solange ein Wagen seine Querung beansprucht (`_verkehrVorrang`) — wer
        // schon in ihr geht, geht hinüber, und der Wagen wartet die Dauer seiner Querung. Bis hier nahm der
        // Strom der Menge jede Lücke: die Halter der Kreuzung am Markt warteten auf Querende, 18 Wagen standen dahinter, in 150 s
        // erreichte keiner sein Ziel. Der Rand ist die Bahn, die der Wagen fährt, nie die gemalte Fahrbahn (`_verkehrAufSpur`):
        // bis heim2-w20-wald-kosten fragte nur, wer von ihr auf sie trat — wer am Rand ging, wo die Linie des Halters in der Kurve
        // über die Fahrbahn hinaus reichte, trat ungefragt hinein (stadt-voll 10 Uhr: 43 von 140 Halte-Sekunden der Halter am Markt
        // vor einem Leib neben der Fahrbahn).
        // DIE QUERUNG IST EINE RAUM-ZEIT-RESERVIERUNG (w27-verkehr-leib, `_verkehrVorrang`): am Rand prüft er seine ganze Querung
        // gegen die Zeit der Wagen, nie nur den nächsten Schritt — wer die Fahrbahn betritt, hat sie bis hinter die letzte Bahn.
        if (S.verkehr && b.weg && !b.drinnen && dt > 0 && !b.zugIn) {
            const e = lenk ? null : this._bewohnerLinie(b, x0, z0);
            // (sein Wunsch zum nächsten Punkt seines Plans: tetrapoda `zielWunsch`, die Ziel-Kette — kein Halt voraus)
            const w = e && TC.zielWunsch(e.x - x0, e.z - z0, Infinity, b.tempo);
            const [vx, vz] = lenk ? [lenk.vx, lenk.vz] : w ? [w.x, w.z] : [0, 0];
            const vr = (vx || vz) && this._verkehrVorrang(S, x0, z0, vx, vz, b);
            if (vr) lenk = vr === true ? { vx: 0, vz: 0 } : vr; // er wartet am Rand, oder er räumt die Bahn quer
        }
        // DER HÖRENDE SCHAUT (kollektiv#2, `_bewohnerSchreckTakt`): wer den Schrei der Tat hört und nicht erschrak, bleibt stehen
        if (S.schreck && S.schreck.schaut.has(b)) lenk = { vx: 0, vz: 0 };
        // DER ERSCHROCKENE LÄUFT GERADE FORT (kollektiv#2, `_bewohnerSchreckTakt`): von der Tat weg, bis er gefahrM gelaufen ist
        const fort = S.schreck && !b.drinnen && S.schreck.erschrak.get(b)?.fort;
        if (fort && Math.hypot(x0 - fort.x, z0 - fort.z) < window.__koerperCore.SCHRECK_GESETZ.gefahrM)
            lenk = { vx: fort.ux * b.tempo, vz: fort.uz * b.tempo };
        this._leuteLap("_verkehrVorrang");
        const bewegt = this._bewohnerSchritt(b, dtW, lenk);
        this._leuteLap("_bewohnerSchritt");
        b.vx = (g.position.x - x0) / dt;
        b.vz = (g.position.z - z0) / dt;
        if (weg0 && (b.weg === weg0 || !b.weg)) b.gegangen = (b.gegangen || 0) + rest0 - (b.wegRest || 0);
        b.tempoJetzt = b.weg ? Math.hypot(b.vx, b.vz) : 0; // der Gang geht das Tempo, das er geht
        // (die Probe der Kurve: der Gehende über 0,3 m/s bei seiner Dichte, je Klasse von 0,5 P/m² gewogen mit der Zeit —
        // `_dichteSprosse` urteilt sie)
        const D = rho > 0 ? S.dichteProbe || (S.dichteProbe = { t0: this.state.spielZeit, k: new Map(), max: 0 }) : null; // prettier-ignore
        if (D && b.tempoJetzt > 0.3) D.max = Math.max(D.max, rho);
        if (D && rho >= 0.5 && rho <= 4 && b.tempoJetzt > 0.3 && dt > 0) {
            const k = Math.floor(rho * 2);
            const c = D.k.get(k) || (D.k.set(k, { s: 0, rho: 0, v: 0 }), D.k.get(k));
            [c.s, c.rho, c.v] = [c.s + dt, c.rho + rho * dt, c.v + b.tempoJetzt * dt];
        }
        return bewegt;
    }
    // DIE DICHTE UM (x, z) in P/m²: die Leiber draußen im Raster der Siedlung binnen `dichteM` (der Gehende selbst mit) durch die
    // Fläche des Kreises — dieselbe Zählung wie die Station mensch.menge.dichte (1,5 m)
    _bewohnerDichte(S, x, z) {
        const R = AnazhRealm.BEWOHNER.dichteM;
        const M = AnazhRealm.BEWOHNER.rasterM;
        let n = 0;
        // (nur die Zellen, die der Kreis schneidet — meist eine bis vier)
        for (let i = Math.floor((x - R) / M); i <= Math.floor((x + R) / M); i++)
            for (let j = Math.floor((z - R) / M); j <= Math.floor((z + R) / M); j++)
                for (const o of S.raster.get(i * 2097152 + j) || [])
                    if (!o.drinnen && o.leib && (o.leib.position.x - x) ** 2 + (o.leib.position.z - z) ** 2 <= R * R)
                        n++;
        return AnazhRealm.Gesetz("menge:dichte")(n, R);
    }
    // DIE KURVE DER MENGE (Meisterkarte 2 mensch.menge.dichte S3 „v(ρ) ± 15 % der Weidmann-Kurve, 0,5–4 P/m²“): je `dichteS`
    // Sekunden der Welt EINE Zeile je Ort aus der Probe des Gangs (`_bewohnerGehen`): je Klasse von 0,5 P/m² zwischen 0,5 und 4 mit
    // wenigstens `dichteKlasseS` Gehenden-Sekunden das mittlere Tempo gegen Weidmann bei der mittleren Dichte der Klasse — die
    // größte Abweichung und die Spanne der gemessenen Dichten. Ohne gemessene Klasse schweigt sie.
    _dichteSprosse(S) {
        const D = S.dichteProbe;
        const BW = AnazhRealm.BEWOHNER;
        if (!D || this.state.spielZeit - D.t0 < BW.dichteS) return;
        S.dichteProbe = null;
        const W = AnazhRealm.Gesetz("menge:tempo");
        const K = [...D.k.entries()].filter(([, c]) => c.s >= BW.dichteKlasseS).sort((a, b) => a[0] - b[0]);
        const kl = K.map(([k, c]) => ({ von: k / 2, rho: c.rho / c.s, v: c.v / c.s, s: c.s }));
        for (const c of kl) c.ab = (100 * Math.abs(c.v - W(c.rho))) / W(c.rho);
        const rd = (x) => Math.round(x * 100) / 100;
        const still = kl.length ? null : "keine Klasse 0,5–4 P/m² mit " + BW.dichteKlasseS + " Gehenden-Sekunden (die größte Dichte eines Gehenden " + rd(D.max) + " P/m²)"; // prettier-ignore
        this._sprosse("mensch.menge.dichte", 3, [{ wort: "v_rho_abw_pct", wert: kl.length ? Math.max(...kl.map((c) => c.ab)) : null, richtung: "≤", soll: 15, einheit: "%" }, { wort: "v_rho_weidmann_kurve_min", wert: kl.length ? kl[0].rho : null, richtung: "≥", soll: 0.5, einheit: "zahl" }, { wort: "v_rho_weidmann_kurve_max", wert: kl.length ? kl[kl.length - 1].rho : null, richtung: "≤", soll: 4, einheit: "zahl" }], String(S.plan.seed >>> 0), { klassen: kl.map((c) => c.von + ": ρ " + rd(c.rho) + " v " + rd(c.v) + " W " + rd(W(c.rho)) + " (" + Math.round(c.s) + " s)").join(" · "), gemessen: kl.length + " von 7 Klassen", groessteDichte: D.max, sekunden: BW.dichteS }, undefined, still); // prettier-ignore
    }

    // DAS AUSWEICHEN (mensch.K3 Staffel 2, das Muster der Menge: Geschwindigkeit abtasten, Zeit bis zur Berührung): je Leib im
    // Raster um ihn (`S.raster`, Zellen `rasterM`) die Zeit, bis sich zwei Kapseln (PLAYER_WALL_RADIUS) berühren, wenn der
    // andere sein Tempo hält — geachtet werden der Stehende und der Gehende mit Vorrang (wer weiter hinter seinem Tag liegt,
    // `rueck` aus `_bewohnerGehen`, gleich weit der höhere Same: so weicht nie jeder jedem, und der Vorrang geht durch). Berührt das Tempo seines Wegs (zum nächsten Punkt, im Tempo des Gesetzes) in
    // `ausweichS` Sekunden keinen und endet sein Schritt in keiner Kapsel, geht er den Weg (bis zu dessen nächstem Punkt,
    // `weg`; ohne Nachbarn null). Sonst wählt er unter
    // `ausweichRichtungen` Richtungen um den Weg × zwei Tempi und dem Stand das mit der kleinsten Strafe: fern vom Weg, fern vom
    // jetzigen Tempo, früh berührt, links vorbei (rechts geht vor) — nie eines, dessen Schritt in einer Kapsel endet (DIE
    // WACHE, gegen jeden: wer schon zu nah steht, rückt nur fort) oder eine Wand schneidet (`_bewohnerWand`: der Schritt und
    // das Bein von dort zu dem Punkt, auf den er geht, `_bewohnerLinie`; keines frei: er steht). Liefert { vx, vz, weg } oder null.
    // DIE FRIST (gestaffelt, dt-gerecht — die Kosten am Gedränge, nie am Takt des Schirms): seine Wahl hält er `lenkS` Sekunden
    // seiner Uhr, bis zum nächsten Punkt seines Wegs; je Takt fragt nur die Wache der Frist, ob sein Schritt in der Kapsel
    // eines Leibs um ihn endet (das Raster, 3 × 3 Zellen um das Ende des Schritts, und der Spieler), dann wählt er neu. Das Tempo des
    // Ausweichens hält er nur, wo sein Weg über die Frist und das Bein von dort keine Wand schneiden; an der Tür wählt er je
    // Takt. Frei geht er auf denselben Punkt (`_bewohnerLinie`), nie über ihn hinaus. Bis bewohner-takt wählte jeder Gehende
    // je Takt neu: am Markt der Metropole (stadt-voll, 7 Uhr, 140 im Nah-Ring) trug das Ausweichen 1,41 von 3,24 ms je Takt.
    _bewohnerAusweichen(S, b, dt) {
        const BW = AnazhRealm.BEWOHNER;
        const p = { x: b.leib.position.x, z: b.leib.position.z }; // eine Kopie: die Wand merkt den Boden am Punkt
        const q = b.weg && b.weg[b.wi];
        if (!q || !S.raster) return null;
        const K = 2 * AnazhRealm.PLAYER_WALL_RADIUS + 0.01;
        const f = b.frist;
        if (f && f.q === q && b.uhr + 1e-6 < f.bis) {
            let c = f.c;
            if (f.weg) {
                const [fx, fz] = [f.ex - p.x, f.ez - p.z];
                const fl = Math.hypot(fx, fz);
                const k = Math.min(1, fl / (b.tempo * dt));
                c = fl > 1e-3 ? { vx: (fx / fl) * b.tempo * k, vz: (fz / fl) * b.tempo * k, weg: true } : undefined;
            }
            // DIE WACHE der Frist, je Takt: sein Schritt endet in keiner Kapsel eines Leibs um ihn — das Raster seiner Siedlung
            // (`S.raster`, die 3 × 3 Zellen um das Ende des Schritts) und der Spieler; wer schon zu nah ist, rückt nur fort. Bis
            // w4-genesis-ort-wirt5 fragte sie nur die Nahen der Wahl (wer ihn in `lenkS` erreichen konnte) — der Schritt eines
            // anderen trägt die Zeit seines Gang-Takts (`_creatureAnimDiv`: 2 Bilder, mit dem Aufholen 0,33 m): am Genesis-Ort trat
            // nachtfahrer #45665 um 7,52 Uhr in die Frist von #952, und beide gingen durcheinander (Berührung 2)
            let frei = c !== undefined;
            if (frei && c) {
                const [x, z] = [p.x + c.vx * dt, p.z + c.vz * dt];
                const trifft = (o) => {
                    if (o === b || o.drinnen || !o.leib) return false;
                    const P = o.leib.position;
                    const d2 = (P.x - x) ** 2 + (P.z - z) ** 2;
                    return d2 < (o.kR || K) ** 2 && d2 < (P.x - p.x) ** 2 + (P.z - p.z) ** 2;
                };
                const [ix, iz] = [Math.floor(x / BW.rasterM), Math.floor(z / BW.rasterM)];
                const SP = this._bewohnerSpieler;
                frei = !(SP && trifft(SP));
                for (let i = -1; frei && i <= 1; i++)
                    for (let j = -1; frei && j <= 1; j++)
                        frei = !(S.raster.get((ix + i) * 2097152 + iz + j) || []).some(trifft);
            }
            if (frei) return c;
        }
        b.frist = null;
        const hl = Math.hypot(q.x - p.x, q.z - p.z);
        if (!(hl > 1e-6) && b.wi + 1 < b.weg.length) {
            this._bewohnerErreicht(b); // er steht auf dem Punkt: der nächste zählt
            return this._bewohnerAusweichen(S, b, dt);
        }
        if (!(hl > 1e-6)) return null;
        const v = b.tempo;
        const e = this._bewohnerLinie(b, p.x, p.z);
        const he = Math.hypot(e.x - p.x, e.z - p.z) || hl;
        const [wx, wz] = [((e.x - p.x) / he) * v, ((e.z - p.z) / he) * v];
        // die Vorschau endet am nächsten Punkt seines Wegs (dort wendet er)
        const H = Math.min(BW.ausweichS, hl / v);
        const nb = this._bewohnerNachbarn || (this._bewohnerNachbarn = []);
        nb.length = 0;
        const [ix, iz] = [Math.floor(p.x / BW.rasterM), Math.floor(p.z / BW.rasterM)];
        const reich = (K + 2 * v * BW.ausweichS) ** 2;
        for (let i = -1; i <= 1; i++)
            for (let j = -1; j <= 1; j++)
                for (const o of S.raster.get((ix + i) * 2097152 + iz + j) || [])
                    if (o !== b && !o.drinnen && o.leib)
                        if ((o.leib.position.x - p.x) ** 2 + (o.leib.position.z - p.z) ** 2 < reich) nb.push(o);
        // DER SPIELER (mensch.K5): ein Leib mit Vorrang; die Vorschau der Berührung hält ihm seinen Abstand frei
        // (`_bewohnerSpielerAbstand`, der weiche Raum — wer schon näher ist, achtet nur noch die Kapsel), die Wache und der
        // Umweg die Kapsel: wo die Gasse den Raum nicht trägt, geht er knapp vorbei, nie steckt er
        const SP = this._bewohnerSpieler;
        let [kS, sD2] = [K, Infinity];
        if (SP && SP.leib) {
            const vor = (v + Math.hypot(SP.vx, SP.vz)) * BW.ausweichS;
            sD2 = (SP.leib.position.x - p.x) ** 2 + (SP.leib.position.z - p.z) ** 2;
            if (sD2 < (4 + vor) ** 2) kS = this._bewohnerSpielerAbstand(b); // 4 m: jenseits des weitesten Raums
            if (sD2 < (kS + vor) ** 2) nb.push(SP);
        }
        // der Wagen des Verkehrs trägt seinen Radius (`kR`, `_verkehrImRaster`: die halbe Breite samt Kapsel) und sein Tempo
        const kO = (o) => (o === SP && sD2 >= kS * kS ? kS : o.kR || K);
        let T = BW.lenkS;
        const halte = (c, weg = false) => (
            (b.frist = T > 0 ? { q, bis: b.uhr + T, c, weg, ex: e.x, ez: e.z } : null),
            c
        );
        if (!nb.length) return halte(null);
        // DER BESETZTE PUNKT: steht ein Leib auf dem nächsten Punkt seines Wegs und ist er neben ihm (näher als zwei Kapseln),
        // gilt der Punkt als erreicht, wenn das Bein von hier zum übernächsten frei ist — das Bein des Tags beginnt an ihm, und
        // er geht auf es zurück (`_bewohnerLinie`). Bis mensch.K3 Staffel 2 sprang er schon 7 m vor dem Punkt auf eine neue
        // Linie von hier: die Sehne schnitt die Ecke, und wer nach 1 h kam, fand den Feldarbeiter #809070 2,06 m fort.
        // DER LEIB TRÄGT SEINEN RADIUS (`kR`, der Wagen im Gedränge, `_verkehrImRaster`) wie in Wache, Frist und Umweg: der Punkt
        // in der Hülle eines Wagens ist besetzt, und neben ihm ist, wer ihm näher als zwei seiner Radien steht. Bis
        // heim2-w20-wald-kosten fragte die Regel zwei Kapseln (K): der Punkt 1,65 m vor der Mitte des Bugs (kR 1,67) war frei und
        // unerreichbar — der Gehende tänzelte 0,5 m vor ihm auf der Stelle, der Wagen wartete auf ihn (stadt-voll 10 Uhr: #7:18:1
        // vor Wagen 8 an der Wende 818/467, eine Fahrt 346 s, ab Minute 9 fuhr keiner der 20 Wagen).
        const n1 = b.weg[b.wi + 1];
        const besetzt = (o) => {
            const r = o.kR || K;
            return hl < 2 * r && Math.hypot(o.leib.position.x - q.x, o.leib.position.z - q.z) < r;
        };
        if (n1 && nb.some(besetzt) && !this._bewohnerWand(p, n1)) {
            this._bewohnerErreicht(b);
            return this._bewohnerAusweichen(S, b, dt);
        }
        // DAS BESETZTE ENDE (steckenbleiber): dieselbe Regel am LETZTEN Punkt seines Wegs — steht dort ein Leib (er ruht: kein Weg,
        // kein Tempo) und ist er neben ihm, endet sein Weg, wo er steht (die Ankunft des Schritts, `_bewohnerSchritt`: wer Platz
        // machte, geht von dort zurück, sobald sein Stand frei ist, `_tickBewohner`) — wie die Ankunft keinem den Raum nimmt
        // (`_bewohnerAnkunft`). Nie an seiner Tür: um sie gilt das Bein durch die Tür (unten). Bis hier galt die Regel nur vor
        // einem übernächsten Punkt: der Punkt, auf den einer beiseite trat (`_bewohnerPlatz`, frei, als er ihn wählte), lag,
        // als der Nachbar an seinen Stand kam, in dessen Kapsel — frei von jeder Wand und unerreichbar; er tänzelte 0,14 m vor
        // ihm, kam nie an und ging darum nie zurück (Kreatur-Linse bewohner, Stadt am main 54b89949: kaufhaus #936614 um 18,44
        // Uhr bei 661,0/427,9 vor seinem Punkt 660,9/427,8, rathaus #619833 an seinem Stand 660,3/428,2 — 1 Steckenbleiber).
        if (!n1 && q !== b.orte.tuer && nb.some((o) => !o.weg && !(o.vx || o.vz) && besetzt(o))) {
            this._bewohnerErreicht(b);
            return { vx: 0, vz: 0 };
        }
        // UM DEN STEHENDEN: steht einer auf dem Bein zum nächsten Punkt (vor ihm, näher als zwei Kapseln), geht der Weg über
        // einen Punkt neben ihm — auf der Seite des Beins, sonst der anderen —, dessen Beine keine Wand schneiden und an dem
        // kein Leib steht (`_bewohnerUm`)
        const um = this._bewohnerUm(S, b, p, q, nb, K, !q._um);
        if (um === true) return this._bewohnerAusweichen(S, b, dt);
        // PLATZ MACHEN: führt kein Umweg an ihm vorbei (die Laterne, die Hauswand), tritt der Stehende zur Seite (`_bewohnerPlatz`;
        // der Spieler und der ruhende Wagen nie — um sie tastet das Ausweichen). Der ruhende Wagen ist der Leib mit seinem Radius
        // (`kR`, `_verkehrImRaster`), nie die Marke `wagen`: die trägt auch sein Fahrer zu Fuß (`_verkehrAnlegen`). Bis hier bat
        // keiner den Fahrer an seinem Stand um Platz, und wer zwischen ihm und einer Laterne ging, stand für immer (Kreatur-Linse
        // bewohner, das Start-Dorf im Saum am Siedlungsrand: wohnhaus #601540 um 7,11 Uhr, 0,72 m neben fahrer #952, die Laterne
        // 0,68 m — 1 Steckenbleiber; mit heim2-w13-verkehr-heil dieselbe Enge als Wiederkehr #431794 um 6,57 Uhr 5,65 m → 1,31 m)
        if (um && !um.spieler && !um.kR && !um.weg && this._bewohnerPlatz(S, um, p, q, b))
            return halte({ vx: 0, vz: 0 });
        // die Nachbarn als Zahlen, EINMAL je Wahl gelesen (die Lage zu ihm, ihr Tempo, die Kapseln): die Zeit liest die
        // Geachteten (der Stehende und der Gehende mit Vorrang), die Wache die Nächsten (näher als die Kapseln und ein Schritt)
        const nN = nb.length;
        let A = this._bewohnerNbZahl;
        if (!A || A.X.length < nN) {
            const n = Math.max(64, 2 * nN);
            A = this._bewohnerNbZahl = { X: new Float64Array(n), Z: new Float64Array(n), VX: new Float64Array(n), VZ: new Float64Array(n), C: new Float64Array(n), geachtet: [], naechste: [] }; // prettier-ignore
        }
        const { X, Z, VX, VZ, C, geachtet, naechste } = A;
        [geachtet.length, naechste.length] = [0, 0];
        const rb = b.rueck || 0;
        for (let i = 0; i < nN; i++) {
            const o = nb[i];
            [X[i], Z[i], VX[i], VZ[i]] = [o.leib.position.x - p.x, o.leib.position.z - p.z, o.vx || 0, o.vz || 0];
            const r2 = X[i] * X[i] + Z[i] * Z[i];
            C[i] = r2 - kO(o) ** 2;
            const ro = o.rueck || 0;
            // gleich weit ist gleich weit — das Rauschen der Uhr (je 1e-14 m) ist kein Rückstand: dann geht der höhere Same vor
            // (bis heil-wackler entschied es zwischen zwei Pünktlichen, und wer wich, hing an der Laufzeit der Seite)
            const vor = Math.abs(rb - ro) < 1e-6 ? o.same < b.same : rb > ro;
            if (this._bewohnerGeachtet(o, vor)) geachtet.push(i);
            if (r2 < ((o.kR || K) + v * dt) ** 2) naechste.push(i);
        }
        // DIE WACHE: der Schritt mit (cx, cz) endet in keiner Kapsel (wer schon zu nah ist, entfernt sich) — sonst der, in
        // dessen Kapsel er endete
        const wache = (cx, cz) => {
            const [x, z] = [cx * dt, cz * dt];
            for (const i of naechste) {
                const d2 = (X[i] - x) ** 2 + (Z[i] - z) ** 2;
                if (d2 < (nb[i].kR || K) ** 2 && d2 < X[i] * X[i] + Z[i] * Z[i]) return nb[i];
            }
            return null;
        };
        // die Zeit bis zur Berührung mit dem Tempo (cx, cz) vor dem Stehenden und dem Gehenden mit Vorrang
        const zeit = (cx, cz) => {
            let t = Infinity;
            for (const i of geachtet) {
                const [ux, uz] = [cx - VX[i], cz - VZ[i]];
                const nah = X[i] * ux + Z[i] * uz;
                const aa = ux * ux + uz * uz;
                if (nah <= 0 || aa < 1e-12) continue;
                if (C[i] <= 0) return 0;
                const disk = nah * nah - aa * C[i];
                if (disk >= 0) t = Math.min(t, (nah - Math.sqrt(disk)) / aa);
            }
            return t;
        };
        // frei: er geht seinen Weg — mit Nachbarn bis zu dem Punkt, auf den er geht (`_bewohnerLinie`), nie um die Ecke
        // ungeprüft und nie über ihn hinaus (ein Takt der Ferne trägt Sekunden: vom Fußpunkt vor der Tür schoss er 1,2 m
        // über ihn hinaus an den Pfosten)
        const k = Math.min(1, he / (v * dt));
        if (zeit(wx, wz) >= H && !wache(wx * k, wz * k)) return halte({ vx: wx * k, vz: wz * k, weg: true }, true);
        // IM BEIN DURCH DIE TÜR (es schneidet ihre Wand): kein Ausweichen — er geht, wo keiner steht; sonst wartet er, und wer
        // einem mit Vorrang im Weg steht (der Gehende näher an der Tür: sie ist, worum beide gehen), tritt mit halbem Tempo von
        // ihm fort — nie näher an die Tür (er tritt nie schräg über ihre Schwelle). Wer hineingeht und schon auf dem Bein vor
        // ihr steht (zwischen dem Punkt vor ihr und ihr, eine Kapsel neben dem Bein), hat den Punkt vor ihr erreicht. Bis hier
        // galt der kürzere Rest-Weg: um 13,04 Uhr stand wohnhaus #279359 0,59 m vor seiner Tür mit dem Punkt vor ihr noch im
        // Weg, wich dem Nachbarn auf diesem Punkt und konnte nicht, ohne der Tür näher zu treten — beide standen.
        const o = b.orte;
        const zurTuer = (x, z) => Math.hypot(x - o.tuer.x, z - o.tuer.z);
        if (q === o.tuer || (q === o.vor && zurTuer(p.x, p.z) < BW.vorM)) {
            const [lx, lz] = [(o.tuer.x - o.vor.x) / BW.vorM, (o.tuer.z - o.vor.z) / BW.vorM];
            const [ux, uz] = [p.x - o.vor.x, p.z - o.vor.z];
            if (n1 === o.tuer && ux * lx + uz * lz > 0 && Math.abs(ux * lz - uz * lx) < AnazhRealm.PLAYER_WALL_RADIUS) {
                this._bewohnerErreicht(b);
                return this._bewohnerAusweichen(S, b, dt);
            }
            const w = wache(wx * k, wz * k);
            if (!w) return { vx: wx * k, vz: wz * k, weg: true };
            const [dw, db] = [zurTuer(w.leib.position.x, w.leib.position.z), zurTuer(p.x, p.z)];
            if (!(w.weg && (dw < db || (dw === db && w.same > b.same)))) return { vx: 0, vz: 0 };
            const [rx, rz] = [p.x - w.leib.position.x, p.z - w.leib.position.z];
            const l = (Math.hypot(rx, rz) || 1) / (v * 0.5);
            for (const a of [0, 0.5, -0.5, 1, -1]) {
                const [cx, cz] = [(rx * Math.cos(a) - rz * Math.sin(a)) / l, (rx * Math.sin(a) + rz * Math.cos(a)) / l];
                const nach = { x: p.x + cx * dt, z: p.z + cz * dt };
                if (zurTuer(nach.x, nach.z) >= db && !wache(cx, cz) && !this._bewohnerWand(p, nach))
                    return { vx: cx, vz: cz };
            }
            return { vx: 0, vz: 0 };
        }
        const [bvx, bvz] = [b.vx || 0, b.vz || 0];
        const wahl = [];
        const n = BW.ausweichRichtungen;
        const a0 = Math.atan2(wz, wx);
        // DIE FAHRBAHN (`_verkehrAufSpur`): wer auf dem Gehweg geht (er und der Punkt, auf den er geht, neben ihr), weicht nicht in
        // sie aus, solange ein anderer Schritt trägt — die Strafe `fahrbahnStrafe` für den, der binnen der Frist in ihr endet. Bis
        // hier wich die Menge am Markt der Metropole in die Bahn der Wagen: 57 % ihrer Schritte auf der Fahrbahn.
        const fahr =
            S.verkehr && !this._verkehrAufSpur(S, p.x, p.z, 0) && !this._verkehrAufSpur(S, e.x, e.z, 0)
                ? Math.max(dt, BW.lenkS)
                : 0;
        for (const f of [1, 0.5])
            for (let i = 0; i < n; i++) {
                const a = a0 + (i * 2 * Math.PI) / n;
                const [cx, cz] = [Math.cos(a) * v * f, Math.sin(a) * v * f];
                if (wache(cx, cz)) continue;
                const t = zeit(cx, cz);
                if (t <= dt) continue;
                const links = (cz * wx - cx * wz) / (v * v); // > 0: links des Wegs
                const st =
                    (2 * Math.hypot(cx - wx, cz - wz)) / v +
                    (0.75 * Math.hypot(cx - bvx, cz - bvz)) / v +
                    2.5 / (0.1 + Math.min(t, H) / H) +
                    0.75 * Math.max(0, links) +
                    (fahr && this._verkehrAufSpur(S, p.x + cx * fahr, p.z + cz * fahr, 0) ? BW.fahrbahnStrafe : 0);
                wahl.push({ st, vx: cx, vz: cz });
            }
        // das beste Tempo, dessen Schritt und dessen Bein von dort keine Wand schneiden — das Bein zu dem Punkt, auf den er von
        // dort geht (`_bewohnerLinie`: die Linie seines Tags; der nächste Punkt des Wegs, wo er auf ihr steht oder sie von dort
        // keinen freien Punkt trägt). DAS BEIN ZUR LINIE (w28-stadt-grammatik): bis hier fragte die Wahl stets das Bein zum
        // nächsten Punkt, auch neben der Linie (nach dem Umweg um einen Stehenden) — er ging auf die Linie, die Frage galt der
        // Sehne; stand ein Mast auf ihr, fiel jede Richtung, und er stand für immer (Kreatur-Linse bewohner, das Start-Dorf:
        // zunfthaus #508675 um 7,51 Uhr 1,3 m vor der Laterne am Platz, 18 m vor seinem Ziel — der Schritt in jede der zwölf
        // Richtungen ließ die Sehne im Mast, der Weg zur Linie war frei).
        wahl.sort((x, y) => x.st - y.st);
        const w = this._bewohnerWahl(b, p, q, wahl, dt, T);
        if (w && w.zu) T = 0;
        return halte(w ? w.c : { vx: 0, vz: 0 });
    }

    // DIE WAHL GEGEN DIE WAND (`_bewohnerAusweichen`): von den Tempi der Wahl, das beste zuerst (`wahl` sortiert), das erste, dessen
    // Schritt keine Wand schneidet und dessen Bein von dort zum Punkt frei ist — gefragt nach dem Bein werden die `ausweichWahl`
    // besten, deren SCHRITT frei ist: der Schritt in die Wand zählt nicht. `zu`: der Weg der Frist (`T` voraus, mit `aufholen`)
    // schneidet eine Wand — die Frist fällt. null: keiner trägt, er wartet. Bis hier fragte die Wahl die sechs Besten, auch die
    // in der Wand: wer 0,3 m vor einer Hauswand stand, deren Seite die Wahl vorzieht (rechts des Wegs), fand die sechs Besten in
    // ihr und wartete, die freien Richtungen hinter ihnen fragte keiner — in der Stadt des main e80f9c5d stand wohnhaus #431015
    // um 15,68 Uhr an der Fassade von haus_italienisch #91693, 22 Tempi frei von jedem Leib, die besten sechs in der Wand; vor
    // ihm pendelte kind #431015 auf demselben Gehweg 0,96 m hin und her (2 Steckenbleiber).
    _bewohnerWahl(b, p, q, wahl, dt, T) {
        const BW = AnazhRealm.BEWOHNER;
        let gefragt = 0;
        for (const c of wahl) {
            const nach = { x: p.x + c.vx * dt, z: p.z + c.vz * dt };
            if (this._bewohnerWand(p, nach)) continue;
            if (++gefragt > BW.ausweichWahl) break;
            if (this._bewohnerLinie(b, nach.x, nach.z) === q && this._bewohnerWand(nach, q)) continue;
            const fern = { x: p.x + c.vx * T * (1 + BW.aufholen), z: p.z + c.vz * T * (1 + BW.aufholen) };
            return { c, zu: T > 0 && (this._bewohnerWand(nach, fern) || this._bewohnerWand(fern, q)) };
        }
        return null;
    }

    // WER STEHT (`_bewohnerAusweichen`, das Muster der Menge): wer keinen Weg hat — und WER WARTET: ein Gehender, der in diesem
    // Takt nicht geht (sein Tempo 0, er wartet vor einem anderen, `halte` 0/0). Zwei Leser, EINE Regel: die Zeit achtet den
    // Stehenden auch ohne Vorrang (`_bewohnerGeachtet`), und um den ersten Stehenden auf dem Bein führt der Umweg (`_bewohnerUm`)
    // — beiseite (`_bewohnerPlatz`) tritt nur, wer keinen Weg hat: der Platz nähme dem Gehenden seinen Weg (am Start-Dorf traten
    // 102 Gehende auf einen Punkt beiseite, in den Weg des nächsten, und standen).
    // Bis hier stand nur, wer keinen Weg hatte: der mit Vorrang ging durch den Wartenden hindurch, als wiche er, die Wache hielt
    // beide, und kein Umweg kannte ihn — in der Stadt des main e80f9c5d stand wohnhaus #651003 ab 8,715 Uhr 0,72 m vor kind
    // #304883 still (Weg 33/40, Wahl 0/0), das Kind pendelte ±0,16 m je Takt auf ihn zu und zurück (Weg 20/48, rueck 16 → 19 s)
    // — 2 Steckenbleiber, frei rundum in jeder der zwölf Richtungen.
    _bewohnerSteht(o) {
        return !o.weg || !(o.vx || o.vz);
    }

    // WEN DIE ZEIT ACHTET: den Stehenden (`_bewohnerSteht`) und den Gehenden mit Vorrang — der Gehende ohne ihn weicht selbst.
    // `vor`: der Rückstand des Fragenden liegt über dem des anderen (bei gleichem der höhere Same).
    _bewohnerGeachtet(o, vor) {
        return !vor || this._bewohnerSteht(o);
    }

    // UM DEN STEHENDEN (mensch.K3 Staffel 2, `_bewohnerAusweichen`): der erste Stehende `nb` auf dem Bein p → q (vor q, näher
    // als `K` an ihm) — der Punkt neben ihm (`K` + `umRandM` quer zum Bein, die Seite des Beins zuerst), von dem beide Beine
    // frei von jeder Wand sind und an dem kein Leib näher als `K` steht, tritt als nächster Punkt in den Weg (`_um`; der Rest
    // des Wegs neu gezählt; ist q selbst ein Umweg, keinen zweiten). Liefert true, wenn er einen fand, den Stehenden, wenn
    // nicht, sonst false.
    _bewohnerUm(S, b, p, q, nb, K, setzen) {
        const hl = Math.hypot(q.x - p.x, q.z - p.z);
        const [hx, hz] = [(q.x - p.x) / hl, (q.z - p.z) / hl];
        const steht = nb
            .filter((o) => this._bewohnerSteht(o))
            .map((o) => {
                const [rx, rz] = [o.leib.position.x - p.x, o.leib.position.z - p.z];
                return { o, vor: rx * hx + rz * hz, quer: rz * hx - rx * hz };
            })
            .filter((c) => c.vor > 0 && c.vor < hl && Math.abs(c.quer) < (c.o.kR || K))
            .sort((a, c) => a.vor - c.vor)[0];
        if (!steht || !setzen) return steht ? steht.o : false;
        // um den ruhenden Wagen (`kR`: seine Breite samt Kapsel, `_verkehrImRaster`) so weit wie um seinen Radius
        const D = (steht.o.kR || K) + AnazhRealm.BEWOHNER.umRandM;
        const o = steht.o.leib.position;
        // wer auf dem Gehweg geht (er und sein nächster Punkt neben der Fahrbahn, `_verkehrAufSpur`), geht nie über sie um ihn
        const fahr = S.verkehr && !this._verkehrAufSpur(S, p.x, p.z, 0) && !this._verkehrAufSpur(S, q.x, q.z, 0);
        for (const seite of steht.quer > 0 ? [-1, 1] : [1, -1]) {
            const d = { x: o.x - hz * seite * D, z: o.z + hx * seite * D, _um: true };
            if (fahr && this._verkehrAufSpur(S, d.x, d.z, 0)) continue;
            if (nb.some((n) => Math.hypot(n.leib.position.x - d.x, n.leib.position.z - d.z) < (n.kR || K))) continue;
            if (this._bewohnerWand(p, d) || this._bewohnerWand(d, q)) continue;
            b.weg.splice(b.wi, 0, d);
            const rest = new Float64Array(b.weg.length);
            for (let i = b.weg.length - 2; i >= 0; i--)
                rest[i] = rest[i + 1] + Math.hypot(b.weg[i + 1].x - b.weg[i].x, b.weg[i + 1].z - b.weg[i].z);
            b.wegRestAb = rest;
            b.wegRest = Math.hypot(d.x - p.x, d.z - p.z) + rest[b.wi];
            return true;
        }
        return steht.o;
    }

    // PLATZ MACHEN (mensch.K3 Staffel 2): der Stehende o tritt auf den nächsten Punkt der Ringe um sich (je 0,6 m bis 1,8 m; für
    // den Spieler je 0,3 m bis über seinen Abstand `kF` hinaus), der mehr als `kF` (zwei Kapseln; dem Spieler sein Abstand,
    // `_bewohnerSpielerAbstand`) neben dem Bein p → q des Gehenden liegt (dem Wagen: neben jedem Stück seiner Bahn, p eine Folge
    // von Punkten), frei von Wand und Leib ist und den er frei erreicht (`platz`; wer schon beiseite steht, tritt wieder); ist
    // sein Stand wieder frei und der Gehende `fuer` an ihm vorbei, geht er zurück (`_tickBewohner`). Liefert, ob er Platz macht.
    _bewohnerPlatz(S, o, p, q, fuer, kF = 2 * AnazhRealm.PLAYER_WALL_RADIUS + 0.01) {
        if (o.platz && o.weg) return true; // er tritt schon beiseite
        const K = 2 * AnazhRealm.PLAYER_WALL_RADIUS + 0.01;
        const g = { x: o.leib.position.x, z: o.leib.position.z };
        const rMax = Math.max(1.81, kF + 0.61);
        // DER SPIELER HÄLT SEINEN KURS (Olivier et al. 2012, Gait & Posture 36: die kleinste vorhergesagte Distanz — so nah kommen
        // sich zwei, wenn jeder Tempo und Richtung hält; unter ~1 m passt der Gehende seinen Weg an): sein Bein ist der Strahl über
        // `voraus` hinaus, bis jenseits jedes Punkts der Ringe — nie die Strecke, die `ausweichS` voraus endet. Bis hier lag der
        // Punkt hinter ihrem Ende „frei“ und mitten auf seinem Kurs: der Zeuge kind #16036 (Furcht 1, sein Abstand 1,835 m) trat
        // auf einen Punkt 0,87 m neben der Bahn, der Spieler kam ihm auf 0,903 m nah — näher als ohne Erinnerung (1,447 m;
        // Kreatur-Linse begegnung allein am main 0cff336f, in ihrem Teil 3 der CI je nach dem Stand davor 1,734 · 1,743 m)
        let bein = Array.isArray(p) ? p : [p, q];
        if (fuer && fuer.spieler && !Array.isArray(p)) {
            const [lx, lz] = [q.x - p.x, q.z - p.z];
            const [L, R] = [Math.hypot(lx, lz), Math.hypot(g.x - p.x, g.z - p.z) + rMax + kF + 0.1];
            if (L > 1e-6 && R > L) bein = [p, { x: p.x + (lx * R) / L, z: p.z + (lz * R) / L }];
        }
        const dr = fuer && fuer.spieler ? 0.3 : 0.6; // dem Spieler auf 0,3 m genau: sein Abstand trägt die Erinnerung
        // BEISEITE HEISST: NIE IN DEN STAND EINES ANDEREN (steckenbleiber): die Stände um ihn — von jedem anderen seiner
        // Siedlung das Ziel (`ziel`: wo er steht oder wohin er geht) und das Ende seines Wegs (der Punkt, auf den er selbst
        // beiseite tritt), in der Reichweite der Ringe, EINMAL je Ruf gelesen —, kein Punkt liegt in der Kapsel eines Stands.
        // Bis hier fragte die Wahl nur die Leiber (`_bewohnerNaechster`): der Punkt war frei, bis sein Besitzer kam — wohnhaus
        // #91693 trat um 19,81 Uhr von 663,9/428,2 auf 662,7/428,2, den Stand von werkstatt #946741, beide gingen auf denselben
        // Punkt, keiner kam an; um 18,44 Uhr lag der Punkt von kaufhaus #936614 0,69 m neben dem Stand von rathaus #619833
        // (Kreatur-Linse bewohner, Stadt am main 54b89949: je 1 Steckenbleiber).
        // die Liste lebt nur in diesem Ruf: ein Feld am Spiel hielte Ziel und Weg-Ende einer Siedlung über ihren Abschied
        // (Band-Wand H10 `_bewohnerFort`: die ferne Siedlung hielt 1 Kopf über `_bewohnerPlatzStaende`)
        const staende = [];
        for (const w of S.liste)
            for (const z of w === o ? [] : [w.ziel, w.weg && w.weg[w.weg.length - 1]])
                if (z && (z.x - g.x) ** 2 + (z.z - g.z) ** 2 < (rMax + K) ** 2) staende.push(z);
        // der Abstand² eines Punkts zum Bein (dem Wagen: zum nächsten Stück seiner Bahn)
        const ab2 = (P) => {
            const pkt = { minX: P.x, maxX: P.x, minZ: P.z, maxZ: P.z };
            let m = Infinity;
            for (let k = 1; k < bein.length; k++)
                m = Math.min(m, this._streckeBoxAbstand2(pkt, bein[k - 1].x, bein[k - 1].z, bein[k].x, bein[k].z));
            return m;
        };
        // WO DER ORT DEN GANZEN RAUM NICHT TRÄGT (dem Spieler): der freie Punkt mit dem weitesten Raum zu seinem Kurs, wenn er
        // ihn um mehr als 0,1 m weitet — wer zwischen Fahrbahn und Hauswand steht, tritt an die Wand, so weit sie es lässt.
        // Mit dem Strahl allein blieb er stehen, wo kein Punkt den ganzen Abstand trug: am Weich-Ort des Zeugen kind #16036
        // (Fahrbahn +z ab 2,1 m, eine Wand −z) kam der Spieler ihm auf 0,007 m nah, 45 Takte Berührung — jetzt 1,849 m (sein
        // Abstand 1,835 m), ohne Erinnerung 1,457 m
        const [kF2, c0] = [(kF + 0.1) ** 2, fuer && fuer.spieler ? Math.sqrt(ab2(g)) + 0.1 : Infinity];
        let [best, bc2, br] = [null, c0 * c0, 0];
        for (let r = dr; r <= rMax; r += dr)
            for (let i = 0; i < 12; i++) {
                const P = { x: g.x + Math.cos((i * Math.PI) / 6) * r, z: g.z + Math.sin((i * Math.PI) / 6) * r };
                const c2 = ab2(P);
                if (c2 < kF2 && !(c2 > bc2)) continue;
                if (S.verkehr && this._verkehrAufSpur(S, P.x, P.z, 0)) continue; // beiseite heißt: aus der Fahrbahn, nie in sie
                if (this._bewohnerNaechster(S, o, P.x, P.z) < K) continue;
                if (staende.some((z) => (z.x - P.x) ** 2 + (z.z - P.z) ** 2 < K * K)) continue;
                if (this._bewohnerWand(P, P, true) || this._bewohnerWand(g, P)) continue;
                if (c2 < kF2) {
                    [best, bc2, br] = [P, c2, r];
                    continue;
                }
                [best, br] = [P, r];
                r = rMax + 1;
                break;
            }
        if (!best) return false;
        Object.assign(o, {
            weg: [best],
            linie: g,
            wi: 0,
            wegRestAb: new Float64Array(1),
            wegRest: br,
            da: false,
            stand: null,
        });
        o.platz = fuer;
        this._bewohnerWecken(S, o);
        return true;
    }

    // DER HOF-GANG TRÄGT EINEN ZUR ZEIT (tages-gesetz 2; der Hof `orte.ein`, `_bewohnerWeg`): die Achse vom Punkt vor der Tür bis
    // vor das Tor des Hof-Hauses (± 1,5 m, wie `_bewohnerWeg` den Hof misst) liegt zwischen den Mauern des Hofs, dort weicht keiner
    // aus — ein enger Ort jedes Hof-Hauses, der EINEN trägt. Die Achse gehört dem Haus: über sie geht nur, wer in ihm wohnt (der
    // Besuch, der Kunde, der Händler stehen vor dem Tor, wo der Gang am Netz hängt), also fragt jeder die Achse seines Heims, und
    // alle Bewohner eines Hauses fragen dieselbe. Sie trägt EINE Richtung zur Zeit: wer außer b ihm auf ihr entgegengeht —
    // `hinein` (b will hinein): wer zum Tor geht (sein nächster Punkt ist das Tor); sonst (b will hinaus): wer nicht zum Tor geht —:
    // der erste, sonst null. Wer vor ihm in seine Richtung geht, sperrt nie; den Abstand hinter ihm hält die Tür (`tuerFreiM`).
    // Leser: die Tür (wer hinaus soll, tritt erst aus ihr, wenn ihm keiner entgegenkommt) und der Gang (wer hinein will,
    // wartet vor dem Tor, solange einer auf ihr hinausgeht). Bis hier fragte die Tür nur ihren Punkt und den vor ihr: um 8,45 Uhr
    // trat das Kind von haus_provenzalisch #81761 auf die 9 m lange Achse, auf der der Werkstatt-Mann heimging, beide standen
    // Bug an Bug zwischen den Mauern (Stadt, Kopf 99b234d7: 2 Steckenbleiber, Wahl 0/0, jede Richtung eine Wand). Bis werk-am-ort 2
    // sperrte die Achse auch dem, der dem Ersten folgte: der Werkstatt-Mann von #28191 wartete 5 s drinnen, bis sein Hausgenosse
    // das Tor hinter sich hatte, und stand 3,4 m hinter seinem Tag (gate:kreatur-takt bewohner, Wiederkehr, 12,7 Uhr)
    _bewohnerImHof(S, b, hinein) {
        const o = b.orte;
        if (!o.ein || !S.raster) return null;
        const [M, R] = [AnazhRealm.BEWOHNER.rasterM, 1.5];
        const [a, e] = [o.tuer, o.ein];
        const [lx, lz] = [e.x - a.x, e.z - a.z];
        const L2 = lx * lx + lz * lz;
        if (!(L2 > 0)) return null;
        const amTor = (w) =>
            w.weg && w.wi < w.weg.length && Math.hypot(w.weg[w.wi].x - e.x, w.weg[w.wi].z - e.z) < 0.01;
        for (let i = Math.floor((Math.min(a.x, e.x) - R) / M); i <= Math.floor((Math.max(a.x, e.x) + R) / M); i++)
            for (let j = Math.floor((Math.min(a.z, e.z) - R) / M); j <= Math.floor((Math.max(a.z, e.z) + R) / M); j++)
                for (const w of S.raster.get(i * 2097152 + j) || []) {
                    if (w === b || w.drinnen || !w.leib || !w.weg || amTor(w) !== hinein) continue; // wer im Hof steht, sperrt ihn nie
                    const [px, pz] = [w.leib.position.x - a.x, w.leib.position.z - a.z];
                    const t = (px * lx + pz * lz) / L2;
                    if (t > -0.05 && t < 1 && (px * lz - pz * lx) ** 2 < R * R * L2) return w; // im Hof, nie jenseits des Tors
                }
        return null;
    }

    // DER NÄCHSTE LEIB um (x, z) im Raster seiner Siedlung (`S.raster`) und der Spieler, außer b und jedem, den `ohne` nennt:
    // sein Abstand (Infinity: keiner nah). DER SPIELER IST EIN LEIB (platz7, B2): wer gestellt wird — aus der Tür, nach der
    // Ankunft, zurück an seinen Stand, aus dem Wagen —, achtet ihn wie jeden. Bis hier trug das Raster ihn nicht, und nur das
    // Ausweichen fragte ihn: an der Tür 4496 trat wohnhaus #27 in den stehenden Spieler, 0,39 m Mitte zu Mitte (Grenze 0,44 m,
    // koerper leibDurchdringt). Hall 1966: die intime Distanz endet bei 0,46 m, kein Fremder tritt hinein.
    _bewohnerNaechster(S, b, x, z, ohne = null) {
        const M = AnazhRealm.BEWOHNER.rasterM;
        const K = 2 * AnazhRealm.PLAYER_WALL_RADIUS + 0.01;
        const [ix, iz] = [Math.floor(x / M), Math.floor(z / M)];
        const SP = this._bewohnerSpieler;
        let d =
            SP && SP !== b && SP.leib && !(ohne && ohne(SP))
                ? Math.hypot(SP.leib.position.x - x, SP.leib.position.z - z)
                : Infinity;
        // der Leib des Wagens im Gedränge (`_verkehrImRaster`) reicht um seinen Radius `kR` (die halbe Breite samt Kapsel) statt
        // um zwei Kapseln K: sein Abstand zählt um so viel kürzer, wie das Ausweichen ihn misst (`kO`). Bis w4-verkehr-c3 zählte die
        // Mitte allein — die Ankunft nach dem Sprung der Uhr stellte einen Bewohner 0,8 m neben die Mitte des Wagens, der für sie
        // hielt, in seine Hülle (VK stadt-voll 23 Uhr: 26 Proben „berührt Bewohner“ an EINEM Wagen, bis er abfuhr)
        for (let i = -1; i <= 1; i++)
            for (let j = -1; j <= 1; j++)
                for (const o of S.raster.get((ix + i) * 2097152 + iz + j) || [])
                    if (o !== b && !o.drinnen && o.leib && !(ohne && ohne(o)))
                        d = Math.min(
                            d,
                            Math.hypot(o.leib.position.x - x, o.leib.position.z - z) - (o.kR ? o.kR - K : 0)
                        );
        return d;
    }

    // DER TRITT (mensch.K3): der Grund des Leibs ist der Boden des Gesetzes (`grund`) oder die höchste Oberkante einer Box des
    // Blocker-Netzes unter seiner Kapsel im Haft-Band der Kapsel des Spielers ([Fuß − PLAYER_GROUND_SNAP, Fuß + PLAYER_STEP_UP]
    // über dem Fuß `fuss`, die Fuge trägt nie — `_resolveCapsuleVsAABB`): die Stufen vor der Tür, die Schwelle — so tritt
    // er ins Haus und aus ihm, nie mit den Schienbeinen durch die Diele. `nahe`: die Kandidaten des Schritts (`_blockerNahe` in
    // weiterer Reichweite um denselben Punkt — je Box urteilt der Abstand). DER SITZ IST KEINE STUFE (bewohner10): die Box eines
    // Sitzes (`sitz`, die Bank der Tafel) trägt nur den, der auf ihr sitzt (`sitz`, `_bewohnerSitzen`) — bis hier stieg der Gehende
    // auf die Bank (0,45 m unter der Stufe 0,6 m), ging auf ihr an seinen Platz und setzte sich auf ihr (Wort des Schöpfers 6.12.:
    // „stehen zuerst auf den bank“).
    _bewohnerTritt(x, z, fuss, grund, nahe = null, sitz = false) {
        const R = AnazhRealm.PLAYER_WALL_RADIUS;
        const kand = nahe || this._bewohnerWandKand || (this._bewohnerWandKand = []);
        if (!nahe) {
            kand.length = 0;
            this._blockerNahe(x, z, R, 0, kand);
        }
        let top = grund;
        this._bewohnerTrittBox = null; // die Box, deren Oberkante der Tritt ist (der Sitz des Sitzenden, `_bewohnerStellen`)
        const hoch = fuss + AnazhRealm.PLAYER_STEP_UP;
        const tief = fuss - AnazhRealm.PLAYER_GROUND_SNAP;
        // über der Stufe hat sein Kopf Raum (`kopfM`): der Rand des Brunnens unter seinem Dach trägt ihn nicht
        const kopf = (y) => {
            for (const e of kand)
                for (const box of e.blockerAABBs || [])
                    if (
                        box.botY < y + AnazhRealm.BEWOHNER.kopfM &&
                        box.topY > y + AnazhRealm.PLAYER_STEP_UP &&
                        this._boxAbstand2(box, x, z) <= R * R
                    )
                        return false;
            return true;
        };
        for (const e of kand)
            for (const box of e.blockerAABBs || [])
                if (
                    box.gedeckt !== true &&
                    (sitz || box.sitz !== true) &&
                    box.topY > top &&
                    box.topY <= hoch &&
                    box.topY >= tief &&
                    this._boxAbstand2(box, x, z) <= R * R &&
                    kopf(box.topY)
                )
                    [top, this._bewohnerTrittBox] = [box.topY, box];
        return top;
    }

    // DER SITZ (leib-ruhe 26, mensch.leib.stoff): wer an seinem Platz der Tafel sitzt (`ziel.sitz`, dort angekommen), dessen Tritt
    // ist die Bank — ihre Box ist sein Sitz: die Sohle des Gesetzes steht auf ihr (die Pose senkt die Hüfte auf sie, MOTION `sitz`)
    // und sein Stoff liegt auf ihr (`_sitzFlaeche`, der Takt des Tuchs: der Rock fällt über die Bank, nie durch sie). Die Tafel steht
    // erst mit dem Erlebnis des Dorfs (`_dorfErlebnis`), die Leute leben vorher: wer ankam, bevor sie stand, saß bis hier auf dem
    // Boden — das Becken sank von dort, die Hüfte 0,36–0,38 m unter dem Sitz, die Füße 0,34–0,42 m im Boden —, bis ihn die Karte
    // unter ihm neu stellte. Er fragt neu, sobald der Bestand der Blocker wächst (`seq` des Netzes) oder er rückt. Leser: der Stand
    // (`_bewohnerBildNeu`). → stellte er ihn neu?
    // DAS SITZEN FOLGT AUS DEM MÖBEL (bewohner10, koerper `leibSitzLage`): der Gang tritt nie auf die Bank (`_bewohnerTritt` ohne
    // `sitz`) — er steht auf dem Boden an seinem Platz, bis dieser Leser die Bank unter ihm findet; dann hebt er die Sohle auf die
    // Fläche und nennt der Pose den Boden darunter (`sitzBodenM`) und den Beginn des Hinsetzens auf der Uhr des Leibs (`sitzAb`:
    // wer eben ankam, `hinsetzen`, setzt sich über SITZ.hinS vom Boden aus; wer schon saß — Geburt, Sprung der Uhr —, sitzt, −∞).
    // Gehalten am Bewohner (sein Leib wechselt zwischen Satz und Rig), ans Rig gelegt vor jeder Pose (`_bewohnerSitzRig`).
    _bewohnerSitzen(b) {
        const g = b.leib;
        const [x, z] = [g.position.x, g.position.z];
        const Z = b.ziel;
        // (nennt der Plan denselben Platz neu — die Stunde wechselt, er ist für einen Takt nicht `da` —, bleibt er sitzen; wer den
        // Platz verlässt, vergisst die Bank ganz, auch ihre Frage: bis hier hielt `sitzSeq` die Antwort „keine Bank“ über den
        // Wechsel des Mahls zur Brotzeit, und am Markt Daetert standen 2 von 2 nahen Sitzenden danach auf der Bank)
        const amPlatz = !!(Z && Z.sitz === true && Math.abs(Z.x - x) < 1e-6 && Math.abs(Z.z - z) < 1e-6);
        if (!amPlatz || (!b.da && !b.sitzBox)) {
            this._bewohnerSitzLos(b);
            return false;
        }
        if (!b.da) return false;
        const seq = this._blockerNetz().seq;
        if (b.sitzSeq !== seq || b.sitzX !== x || b.sitzZ !== z) {
            [b.sitzSeq, b.sitzX, b.sitzZ] = [seq, x, z];
            // (der Boden unter ihm aus der EINEN Funktion `_leibGrund`, gezeichnet — dort stehen die Füße des Sitzenden und der
            // Stehende, bewohner30; bis hier las der Sitz den Feld-Scan des Gesetzes allein: die Füße um die Bank standen so tief im
            // gezeichneten Pflaster, wie das Netz neben dem Gesetz zeichnet, und wer ohne Bank blieb, stand auf dem Gesetz)
            const boden = this._leibGrund(x, z, NaN);
            const f = this._leibGrundG;
            const t = this._bewohnerTritt(x, z, f, f, null, true);
            const box = this._bewohnerTrittBox;
            const neu = !!box && !b.sitzBox;
            const fiel = !box && !!b.sitzBox;
            b.sitzBox = g.userData._sitzFlaeche = box;
            if (!box) {
                b.sitzAb = b.sitzBodenM = null;
                // (fiel die Bank unter ihm — die Tafel geht mit dem Ort, der Bestand des Netzes wechselt —, steht er auf dem Boden,
                // nie 0,45 m über ihm in der Luft, bewohner16)
                if (!fiel || b.sohleG === f) return false;
                b.sohleG = f;
                g.position.y = b.sohleY = boden + AnazhRealm.PLAYER_FOOT_OFFSET * b.groesse;
                return true;
            }
            b.sitzBodenM = t - boden;
            if (neu) b.sitzAb = b.hinsetzen === true ? b.uhr + b.atem : -Infinity;
            b.hinsetzen = false;
        }
        if (!b.sitzBox) return false;
        // (die Sohle steht auf der Fläche, solange er sitzt — auch nachdem ein anderer Leser sie auf den Boden stellte: bis hier
        // hielt die Antwort der Frage auch die Höhe, und am Markt Daetert saßen 2 von 27 nahen Sitzenden 0,45 m tief, das Gesäß
        // 25 cm in der Bank, die Füße 42–52 cm im Boden)
        const t = b.sitzBox.topY;
        const y = t + AnazhRealm.PLAYER_FOOT_OFFSET * b.groesse;
        if (b.sohleG === t && g.position.y === y) return false;
        b.sohleG = t;
        g.position.y = b.sohleY = y;
        b.takt = -1; // (die Pose dieses Takts trägt die Senke, um die die Sohle eben stieg)
        return true;
    }
    // DER SITZ GEHÖRT DEM PLATZ (bewohner22, Schöpfer 7.12.: „nach einem Tausch stehen die Leute ganz“): wer seinen Platz an der
    // Tafel verlässt, steht auf — im Wechsel seines Ziels (`_bewohnerZiel`), im Stellen (`_bewohnerStellen`: Sprung der Uhr, Geburt,
    // Tür) und im Stand-Leser (`_bewohnerSitzen`). Wer aufsteht, steht auf dem Boden unter der Bank, nie auf ihr (bewohner16) — die
    // Sohle steigt aber nur dann um den Sitz herab, wenn sie noch auf der Fläche steht; stellte sie inzwischen ein anderer (der
    // Schritt, das Stellen), gilt seine Lage. Bis hier löste allein der Stand-Leser, der den Gehenden nie fragt: der Sitz überlebte
    // den Gang vom Tisch, und wer danach stehen blieb, sank um die Bank ins Pflaster — am Markt Daetert (Meister-Welt 4496, 7.12.)
    // um 13 Uhr, als das Mahl endete, 22 von 68 nahen Leuten genau 0,45 m (das Bild von takt29: bis zur Hüfte im Pflaster, die
    // Bänke leer); nach dem Sprung der Uhr ging, wen die Ankunft zur Tafel schickte, in der Pose des Sitzes. Die Bank folgt der
    // Kniekehle (Pheasant, Bodyspace; CityU HK: Kniekehlenhöhe P50 Mann 440 mm, Frau 400 mm) — so tief steckte der Fuß.
    _bewohnerSitzLos(b) {
        const g = b.leib;
        if (!b.sitzBox) return void (b.sitzAb = b.sitzBodenM = b.sitzSeq = null);
        if (g && b.sohleG === b.sitzBox.topY) {
            // (er steht auf, wo der Boden ihn trägt — die EINE Funktion `_leibGrund`, nie die Sohle um die Bank herab gerechnet)
            const boden = this._leibGrund(g.position.x, g.position.z, NaN);
            b.sohleG = this._leibGrundG;
            if (b.sohleY === g.position.y) g.position.y = b.sohleY = boden + AnazhRealm.PLAYER_FOOT_OFFSET * b.groesse;
        }
        b.sitzBox = b.sitzAb = b.sitzBodenM = b.sitzSeq = null;
        if (g) g.userData._sitzFlaeche = null;
        // EINE SITZ-HALTUNG GIBT ES NUR MIT SITZ (bewohner31): seine Zeile im Satz folgt dem Aufstehen im selben Ereignis
        // (`_bewohnerStandNeu` liest das Gemüt, `sitzt` nur mit `sitzBox`) — bis hier stellte sie erst der Takt, der ihn gesehen
        // fragt (`!blind`): wer ungesehen aufstand und danach ins Bild kam, zeigte der Satz in der Zeile des Sitzes auf dem
        // Pflaster, die Hüfte um die Bank (0,45 m) tief — die Kniende der Meister-Ansicht 7.12. 15:06
        this._bewohnerStandNeu(b);
    }
    // DER NERV DER HALBEN (bewohner22): wer im Umkreis `m` des Spielers mit den Füßen mehr als `BEWOHNER.halbM` unter dem gezeichneten
    // Boden steht (sitzt er, liegen die Füße um den Sitz unter der Sohle) oder die Pose des Sitzes ohne seinen Platz trägt (die
    // Hüfte im Pflaster) — je Leib Nummer, Tiefe und Ort. Leser: die Naht nach jedem Tausch (`_tauschZeichnetNach`, laut beim Buch)
    // und `lies` (`r._bewohnerHalb()`). → { n, halb, orte }
    _bewohnerHalb(m = AnazhRealm.BEWOHNER.halbNahM) {
        const p = this.state.playerMesh && this.state.playerMesh.position;
        const aus = { n: 0, halb: 0, orte: [] };
        if (!p) return aus;
        for (const S of this._bewohnerSiedlungen ? this._bewohnerSiedlungen.values() : [])
            for (const b of S.liste || []) {
                const g = b.leib;
                if (!g || b.drinnen || b.amSteuer || b.ankunft) continue;
                const [x, z] = [g.position.x, g.position.z];
                if ((x - p.x) ** 2 + (z - p.z) ** 2 > m * m) continue;
                aus.n++;
                const Z = b.ziel;
                const am = !!(Z && Z.sitz === true && Math.abs(Z.x - x) < 1e-6 && Math.abs(Z.z - z) < 1e-6);
                const pose = !!(b.gemuet && b.gemuet.schluessel && b.gemuet.schluessel.sitzt);
                // (der Boden, den das Auge sieht: der Stand-Leser der Sicht um den Boden des Gesetzes, `_standSicht` — die Karte
                // der Ferne liegt bis 0,3 m neben dem Gesetz, dort steht der Leib zu Recht auf ihr)
                const gesetz = this._koerperBodenUnter(x, NaN, z);
                const boden = Number.isFinite(gesetz) ? this._standSicht(x, z, gesetz, false) : NaN;
                const sohle = g.position.y - AnazhRealm.PLAYER_FOOT_OFFSET * b.groesse;
                const sitzt = pose && am && !!b.sitzBox && b.sitzAb != null; // (dann stehen die Füße um den Sitz unter der Sohle)
                const tief = Number.isFinite(boden) ? boden - (sohle - (sitzt ? b.sitzBodenM : 0)) : 0;
                const huefte = pose && !(am && b.sitzBox);
                if (tief <= AnazhRealm.BEWOHNER.halbM && !huefte) continue;
                aus.halb++;
                if (aus.orte.length < 8)
                    aus.orte.push(`#${b.nr} ${huefte ? "Hüfte (Sitz ohne Platz)" : `Füße ${tief.toFixed(2)} m`} @${x.toFixed(1)},${z.toFixed(1)}`); // prettier-ignore
            }
        return aus;
    }
    // DER SITZ AM RIG (Leser: koerper `_rigSitzLage` in `leibRigPose`): die Lage des Bewohners (`sitzAb`, `sitzBodenM`), die Meter
    // je Einheit seines Beckens und — beim ersten Sitzen des Rigs — die Höhe des Sitzes an seiner gegossenen Haut (koerper `leibSitz`,
    // dieselbe Messung wie der Leib des Spielers am Gerät, `_leibKette`; ~5 ms einmal je Rig). `bank`: die Bank der Tafel ohne Uhr
    // (der Satz bäckt die Zeile des Sitzens, `_bewohnerGangPose`).
    _bewohnerSitzRig(r, b, bank = false) {
        r.sitzAb = bank ? -Infinity : b.sitzAb == null ? null : b.sitzAb;
        r.sitzBodenM = bank ? window.__koerperCore.TAGES_GESETZ.tafel.bankH : b.sitzBodenM;
        if (r.sitzAb == null) return;
        const v = this._bewohnerSitzV || (this._bewohnerSitzV = new THREE.Vector3());
        r.sitzMeter = Math.abs(r.hips.parent.getWorldScale(v).y);
        if (r.sitzKipp) return;
        const teile = {
            mensch: r.hips,
            hip1: r.legL.hip,
            "hip-1": r.legR.hip,
            knee1: r.legL.knee,
            "knee-1": r.legR.knee,
        };
        const joints = Object.keys(teile).map((n) => {
            const o = teile[n];
            return {
                name: n,
                pos: [o.position.x, n === "mensch" ? 0 : o.position.y, o.position.z],
                scale: o.scale.toArray(),
            };
        });
        r.sitzKipp = window.__koerperCore.leibSitz(r.hips.parent, { joints, root: "mensch" }, teile);
        if (!r.sitzKipp)
            AnazhRealm._kernPflichtBruch("leib:die Haut des Bewohners trägt keine Höhe des Sitzes (leibSitz)");
    }

    // DIE WAND AN DER STRECKE (mensch.K3): die Kapsel des Leibs — die des Spielers (`_resolveCapsuleVsAABB`: Radius
    // PLAYER_WALL_RADIUS, Wand ab der Stufe PLAYER_STEP_UP über der Sohle) bis zum Scheitel (`BEWOHNER.kopfM`) — längs a → e
    // gegen das EINE Blocker-Netz (`_blockerLaengs`, je Box `_streckeBoxAbstand2`): Haus, Bau, Baum, Fels. Die Höhe trägt der
    // Boden unter der Box — längs des Stücks der Strecke, das sie begleitet (die Stufe am tiefsten, der Scheitel am höchsten;
    // mensch.K3 Staffel 2: in der Senke zwischen zwei Enden geht der Leib tiefer, als die Enden sagen) —, an den Enden je Punkt
    // gemerkt bis zum nächsten Edit oder Erdbau (`_editGenZaehler`). Liefert den Eintrag der ersten
    // Wand oder null; a = e fragt den Stand. `stand` (mensch.K3 Staffel 2): wer dort steht, steht auf dem Boden — jede Box über
    // dem Fang des Bodens (PLAYER_GROUND_SNAP) bis eine Stufe über den Scheitel ist Wand (der Rand des Brunnens, die Stufe);
    // `rand`: so viel weiter als die Kapsel fragt er (der Raum eines Gehenden neben dem Stand, `standRandM`). `bauten`: nur die
    // Bauten des Plans sind Wand, nie die Natur (`_istNatur`) — die Frage der Liste, die vor und nach dem Wald-Takt dasselbe sagt.
    _bewohnerWand(a, e, stand = false, rand = 0, bauten = false) {
        const R = AnazhRealm.PLAYER_WALL_RADIUS + rand;
        const KC = window.__koerperCore;
        const kand = this._bewohnerWandKand || (this._bewohnerWandKand = []);
        kand.length = 0;
        this._blockerLaengs(a, e, R, 0, kand); // (die Zellen längs der Kapsel, nicht der Kreis um ihre Mitte)
        const [dx, dz] = [e.x - a.x, e.z - a.z];
        const L = Math.hypot(dx, dz);
        const [unten, oben] = stand
            ? [AnazhRealm.PLAYER_GROUND_SNAP, AnazhRealm.BEWOHNER.kopfM + AnazhRealm.PLAYER_STEP_UP]
            : [AnazhRealm.PLAYER_STEP_UP, AnazhRealm.BEWOHNER.kopfM];
        // DER RAHMEN DER STRECKE (Lehre 25: der billige Filter zuerst): eine Box, deren achsparalleler Rahmen (er trägt auch die
        // gedrehte, `obb`) den der Strecke samt Kapsel nicht schneidet, liegt weiter als die Kapsel — `_streckeBoxAbstand2` urteilt
        // nur den Rest (1 µm über der Rundung). Bis w4-stationen-schnell-a maß jede Frage jede Box der Nachbarn ganz: die Liste des
        // Start-Dorfs (24 283 Fragen) 1,52 → 1,04 s, ihre Stände bit-gleich
        const Rr = R + 1e-6;
        const [rx0, rx1] = a.x < e.x ? [a.x - Rr, e.x + Rr] : [e.x - Rr, a.x + Rr];
        const [rz0, rz1] = a.z < e.z ? [a.z - Rr, e.z + Rr] : [e.z - Rr, a.z + Rr];
        let st = null;
        let memo = null;
        // der Boden der Strecke: das Gesetz und darüber die Trittfläche eines Werks (die Bahn der Brücke, `_trittUeber`) — die
        // Trittfläche selbst ist nie Wand, ihr Geländer und ihr Joch schon
        const boden0 = (x, z) => this._trittUeber(x, z, this.getTerrainHeightAt(x, z), Infinity);
        for (const ent of kand) {
            const boxen = ent.blockerAABBs;
            if (!boxen || ent._verkehrFaehrt) continue; // der fahrende Wagen ist ein Leib im Gedränge, keine Wand (`_verkehrImRaster`)
            if (bauten && this._istNatur(ent)) continue; // (die Frage des Plans: Baum, Busch und Fels richtet der Stand selbst)
            // DIE BANK IST EIN KÖRPER (menge2, koerper `gangSperre`): ein Sitz sperrt den Gang vom Boden an — nur wer in ihm ankommt
            // oder aus ihm aufsteht (ein Ende der Strecke in einem Sitz derselben Hülle: sein Platz an der Tafel), geht in sie
            let sitzFrei = null;
            for (const box of boxen) {
                const ab = KC.gangSperre(box, unten);
                if (ab === 0 && sitzFrei === null) {
                    const drin = (q) => boxen.some((s) => s.sitz === true && this._streckeBoxAbstand2(s, q.x, q.z, q.x, q.z) < 1e-12); // prettier-ignore
                    sitzFrei = drin(a) || drin(e);
                }
                if (
                    ab === Infinity ||
                    (ab === 0 && sitzFrei) ||
                    box.maxX < rx0 ||
                    box.minX > rx1 ||
                    box.maxZ < rz0 ||
                    box.minZ > rz1 ||
                    this._streckeBoxAbstand2(box, a.x, a.z, e.x, e.z) >= R * R
                )
                    continue;
                if (st === null) {
                    this._voxelEditKarte(); // trägt jeden neuen Edit nach: sein Zähler ist der Stand des Bodens
                    st = this._editGenZaehler | 0;
                    memo = new Map();
                }
                const grund = (q) =>
                    q._grundStand === st ? q._grundY : ((q._grundStand = st), (q._grundY = boden0(q.x, q.z)));
                // der Boden unter der Box: längs der Strecke, so weit die Box (samt Kapsel) sie begleitet, je halben Meter
                let [t0, t1] = [0, 1];
                if (L > 1e-6) {
                    const ts = [box.minX, box.maxX].flatMap((x) =>
                        [box.minZ, box.maxZ].map((z) => ((x - a.x) * dx + (z - a.z) * dz) / (L * L))
                    );
                    t0 = Math.max(0, Math.min(...ts) - R / L);
                    t1 = Math.min(1, Math.max(...ts) + R / L);
                }
                const k0 = Math.floor((t0 * L) / 0.5);
                const k1 = Math.ceil((t1 * L) / 0.5);
                const boden = (k) => {
                    const t = Math.max(t0, Math.min(t1, (k * 0.5) / (L || 1)));
                    let g = t <= 0 ? grund(a) : t >= 1 ? grund(e) : memo.get(k);
                    if (g === undefined) memo.set(k, (g = boden0(a.x + dx * t, a.z + dz * t)));
                    return g;
                };
                // ohne Boden ist jede Box Wand; die Sohle steht bis `sohleM` unter dem Gesetz (der Feld-Scan des Schritts,
                // `_bewohnerSchritt`), die Wand fragt um sie tiefer — sonst stand der Sockel der Laterne #15942 (0,593 m über
                // dem Gesetz) dem Gehenden 0,601 m über der Sohle, Wand im Leib, die seine Frage nie sah.
                // JEDER BODEN URTEILT, SOBALD ER GELESEN IST (Lehre 25: die teure Rechnung nur, solange sie etwas ändert): Wand ist
                // die Box, die über den tiefsten Boden des Stücks + unten ragt und unter den höchsten + oben reicht — mit jedem
                // gelesenen Boden sinkt der tiefste und steigt der höchste, das Urteil kippt nur von frei zu Wand; es steht, sobald
                // ein Boden es trägt, nur das Freie liest jeden. Die Enden zuerst (am Hang liegt dort der tiefste und der höchste
                // Boden; an den Enden der Strecke ist er gemerkt), dann die Mitte, dann der Rest. Bis bewohner-takt las jede
                // Unentschiedene der Mitte jeden Boden: am Start-Dorf 12 785 Abtastungen, 12 657 endeten doch als Wand —
                // 224 295 von 247 620 Proben der Liste, die längste Aufgabe des Bewohner-Takts 2,1 s (swiftshader kalt).
                const s = AnazhRealm.BEWOHNER.sohleM;
                let [g0, g1] = [Infinity, -Infinity];
                const traegt = (k) => {
                    const g = boden(k);
                    [g0, g1] = [Math.min(g0, g), Math.max(g1, g)];
                    return !Number.isFinite(g0 + g1) || (box.topY > g0 + ab - s && box.botY < g1 + oben);
                };
                if (traegt(k0) || traegt(k1) || traegt((k0 + k1) >> 1)) return ent;
                for (let k = k0 + 1; k < k1; k++) if (traegt(k)) return ent;
            }
        }
        return null;
    }

    // DAS WEGE-NETZ einer Siedlung (je Stand der Wache): je Punkt der Straßen und Feldwege des Plans ein Knoten, die Folge
    // eines Wegs seine Kanten, die Kreuzungen (Knoten zweier Wege näher als `kreuzM`) verbunden; es hängt über FREIE Kanten
    // zusammen (`_bewohnerKante`): was getrennt liegt (ein Weg, der seitlich in eine Straße mündet, eine Gasse, über der ein
    // Baum steht), schließt der kürzeste freie Schritt zum Rest (bis `naehtM`) — EIN Netz je Dorf. Wechselt eine Hülle im
    // Rechteck der Wache, urteilt es neu. DER GRUND DES NETZES (Knoten, Folgen, Kreuzungen: die Lage allein, `S.netzGrund`:
    // das Gesetz des Plans, `_wegeNetzGrund`) entsteht je Siedlung einmal — ein neuer Stand urteilt nur die Kanten (Lehre 25:
    // der Takt kostet die Änderung), und jeder Knoten behält seinen Boden (`_bewohnerWand`); jede Naht urteilt über
    // `_bewohnerKante` (gemerkt wie jede Kante).
    // EIN STAND, DER KEIN URTEIL ÄNDERT, ÄNDERT DAS NETZ NICHT: jede gemerkte Kante, die eine gewechselte Hülle berührt
    // (`_bewohnerWechsel`), urteilt neu — bleibt jedes Urteil, gilt das Netz weiter; sonst entsteht es mit dem Geurteilten neu.
    _bewohnerNetz(S) {
        const alt = S.netz;
        if (alt && alt.stand === S.wache.stand) return alt;
        const trifft = alt && this._bewohnerWechsel(S, alt.stand);
        let erbe = null;
        if (trifft) {
            const n = alt.knoten.length;
            let gleich = true;
            erbe = new Map();
            for (const [key, f] of alt.frei) {
                const a = alt.knoten[Math.floor(key / n)];
                const e = alt.knoten[key % n];
                const neu = trifft(a, e) ? !this._bewohnerWand(a, e) : f;
                if (neu !== f) gleich = false;
                erbe.set(key, neu);
            }
            if (gleich) {
                alt.stand = S.wache.stand;
                return alt;
            }
        }
        const G = S.netzGrund || (S.netzGrund = this._wegeNetzGrund(S.plan, S.ox, S.oz));
        const knoten = G.knoten;
        const kante = (kanten, i, j) => {
            const w = Math.hypot(knoten[i].x - knoten[j].x, knoten[i].z - knoten[j].z);
            kanten[i].push(j, w);
            kanten[j].push(i, w);
        };
        const kanten = G.kanten.map((k) => k.slice());
        // (`grund`: der Grund, in dem jede Knoten-Zahl dieses Netzes gilt — die Tür am Netz, ihre Längen, `_bewohnerAnTuer`)
        const N = { knoten, kanten, grund: G, baeume: new Map(), frei: erbe || new Map(), stand: S.wache.stand };
        const teil = new Int32Array(knoten.length);
        // DIE NAHEN PAARE DES GRUNDS (`G.nahPaare`, je Siedlung einmal wie der Grund): je zwei Knoten, die höchstens `naehtM`
        // auseinander liegen (`ab` die Knoten je Paar, `d` das Quadrat ihres Abstands) — über ein Raster der Naht-Weite, je Knoten
        // die neun Zellen um ihn. Bis hier prüfte jeder Bau Teil 0 × alle Knoten: an Villaalto 2 467 Knoten in 18 Teilen ohne
        // freie Naht, jeder neue Stand, der eine Kante kippte, suchte sie ganz — die Kosten hingen an der Weltgröße (Gebot 7).
        // Die Reihe (d, i, j) sortiert der Kern einmal je Grund (koerper-core `wegNahPaare`).
        const KC = window.__koerperCore;
        const nah = G.nahPaare || (G.nahPaare = KC.wegNahPaare(knoten, AnazhRealm.BEWOHNER.naehtM));
        // DIE TEILE über die freien Kanten (ein Lauf), dann DIE NÄHTE über ALLE Teile (koerper-core `wegNaehte`, Kruskal 1956):
        // bis hier nähte das Netz nur aus Teil 0 hinaus und brach ab, sobald Teil 0 keinen freien Schritt fand — alle übrigen
        // Teile blieben ungenäht (Daetert: „kein Weg im Dorf-Plan“ Teil 0 zu Teil 19), und jede Runde sortierte alle Paare neu.
        teil.fill(-1);
        let n = 0;
        for (let i = 0; i < knoten.length; i++) {
            if (teil[i] >= 0) continue;
            const offen = [i];
            teil[i] = n;
            while (offen.length) {
                const k = offen.pop();
                for (let e = 0; e < kanten[k].length; e += 2) {
                    const j = kanten[k][e];
                    if (teil[j] < 0 && this._bewohnerKante(N, k, j)) {
                        teil[j] = n;
                        offen.push(j);
                    }
                }
            }
            n++;
        }
        const E = KC.wegNaehte(teil, nah.ab, nah.d, (i, j) => this._bewohnerKante(N, i, j));
        for (let p = 0; p < E.naehte.length; p += 2) kante(kanten, E.naehte[p], E.naehte[p + 1]);
        // DER NERV DES NETZES (koerper-core `wegNetzZerfaellt`, Band: EINE Komponente, Boeing 2017): still, wo die Nähte alles banden
        const U = KC.wegNetzZerfaellt(E);
        if (U)
            this._bruchMelden(
                `BEWOHNER: das Wege-Netz von „${S.plan.name || "?"}" zerfällt in ${U.jetzt} Teile (vorher ${U.vorher}, ${E.naehte.length / 2} Nähte, ${U.wie}, die größte trägt ${(100 * U.anteil).toFixed(1)} % der Knoten, Schwelle > ${100 * U.schwelle} %, kein freier Schritt bis ${AnazhRealm.BEWOHNER.naehtM} m · Täter: koerper-core wegNaehte, werkzeug2)`
            );
        N.teil = E.teil; // (der Teil jedes Knotens, den die Nähte ließen: `_bewohnerStrecke` liest „kein Weg“ an ihm, je Paar einmal)
        N.haupt = E.haupt; // (die größte Komponente: an ihr allein hängt jeder Anschluss, `_bewohnerAnschluss`)
        // DER NERV DER HÄUSER OHNE WEG (A16b, koerper-core `wegHausOhneWeg`, Soll 0 je Plan): je Bau des Netzes liegt jede Tür des Plans (koerper `hausZugang`, gemerkt je Plan) an der größten Komponente —
        // sonst ist es ein Bruch mit dem ersten Haus beim Namen. Bis A16b lief die Gasse des Start-Dorfs durch Tor 10 des Genesis-Orts:
        // 149 Knoten im Norden hingen an seiner Hülle, zwei Häuser dort riefen erst im Gang „kein Weg“ (wohnhaus #517397, #717956).
        // Die Tür an keinem Knoten ist dieselbe Klasse (die Linie zum Netz lief durch die Hülle des eigenen Hauses: 25 von 256).
        const Z = this._bewohnerZugangPlan(S);
        const I = KC.wegHausOhneWeg(
            E.teil,
            E.haupt,
            Z.haeuser.map((h) => h.knoten)
        );
        if (I) {
            const H = Z.haeuser[I.h];
            const q = H.knoten >= 0 ? G.knoten[H.knoten] : { x: H.vor.x + (S.ox || 0), z: H.vor.z + (S.oz || 0) };
            this._bruchMelden(
                `BEWOHNER: ${I.n} von ${I.von} Häusern von „${S.plan.name || "?"}" hängen an keinem Weg (Soll 0; ${I.insel} auf einer Insel des Netzes aus ${E.teile} Teilen, die größte ${E.hauptN} von ${E.n} Knoten · ${I.ohne} mit der Tür an keinem Knoten), das erste Haus ${H.si} ${H.rolle} bei ${q.x.toFixed(1)},${q.z.toFixed(1)} · Täter: der Plan des Orts (fachwerk ortPlan, ctx.fest) gegen die Wand der Welt (_bewohnerKante) oder der Zugang (koerper hausZugang)`
            );
        }
        return (S.netz = N);
    }

    // DIE KANTE i–j des Netzes ist frei (`_bewohnerWand` längs ihrer Mitte), je Stand der Wache einmal geurteilt und gemerkt
    // (`N.frei`) — der Baum der kürzesten Wege geht nur freie Kanten: ein Haus, ein Baum, ein Fels quer über der Gasse
    // nimmt sie aus dem Netz, bis seine Hülle geht.
    _bewohnerKante(N, i, j) {
        const key = i < j ? i * N.knoten.length + j : j * N.knoten.length + i;
        let f = N.frei.get(key);
        if (f === undefined) N.frei.set(key, (f = !this._bewohnerWand(N.knoten[i], N.knoten[j])));
        return f;
    }

    // DIE WACHE ÜBER DEN WEGEN einer Siedlung (mensch.K3, `_blockerWacheMelden`): das Rechteck um jeden Ort ihrer Bewohner und
    // jeden Punkt ihrer Gassen und Feldwege (plus die Kapsel und das Spiel der Spur) — jede Hülle, die dort wechselt, zählt
    // ihren Stand; das Gemerkte der Wege gilt je Stand (`_bewohnerStrecke`, `_bewohnerNetz`).
    _bewohnerWacheSetzen(S) {
        let x0 = Infinity;
        let x1 = -Infinity;
        let z0 = Infinity;
        let z1 = -Infinity;
        const um = (x, z) => {
            if (!Number.isFinite(x) || !Number.isFinite(z)) return;
            x0 = Math.min(x0, x);
            x1 = Math.max(x1, x);
            z0 = Math.min(z0, z);
            z1 = Math.max(z1, z);
        };
        for (const b of S.liste) for (const k in b.orte) if (b.orte[k]) um(b.orte[k].x, b.orte[k].z);
        for (const rd of (S.plan.roads || []).concat(S.plan.feldwege || []))
            for (const q of rd.pts || []) if (q) um(S.ox + q.x, S.oz + q.z);
        const r = AnazhRealm.PLAYER_WALL_RADIUS + AnazhRealm.BEWOHNER.spurM + 1;
        if (S.wache && this._blockerWachen) this._blockerWachen.delete(S.wache); // (die Wache der vorab lebenden Liste, bewohner15)
        S.wache = { x0: x0 - r, x1: x1 + r, z0: z0 - r, z1: z1 + r, stand: 0 };
        S.wegeStand = 0;
        (this._blockerWachen || (this._blockerWachen = new Set())).add(S.wache);
    }

    // DER REST DES WEGS nach einem Wechsel der Wache: wer geht, prüft die Beine vor sich (vom Leib bis zum Ziel, ohne das Bein
    // durch die eigene Tür), die eine gewechselte Hülle berühren (`trifft`, `_bewohnerWechsel`; null: jedes); trifft eines
    // eine Wand, legt er den Weg neu von hier (`_bewohnerWeg`, im nächsten Takt).
    _bewohnerWegPruefen(S, trifft = null) {
        for (const b of S.liste) {
            if (!b.weg || !b.leib) continue;
            let p = { x: b.leib.position.x, z: b.leib.position.z };
            for (let i = b.wi; i < b.weg.length; p = b.weg[i++]) {
                if (!this._bewohnerBeinZu(b, p, b.weg[i], trifft, i === b.wi && b.stand === b.orte.tuer)) continue;
                b.weg = b.wegRestAb = b.wi = null;
                b.stand = null;
                break;
            }
        }
    }

    // DAS BEIN NACH EINEM WECHSEL der Wache: es trägt eine Wand, deren Hülle seither wechselte (`trifft`, null: jede) — nie das
    // Bein durch die eigene Tür (die Tür liegt in der Wand; `ausTuer`: das erste Bein dessen, der von ihr ging). Zwei Leser:
    // der Rest des Wegs (`_bewohnerWegPruefen`) und das Werk der Pfade (`_bewohnerPfadeWerk`).
    _bewohnerBeinZu(b, p, q, trifft, ausTuer = false) {
        const o = b.orte;
        if (q === o.tuer || (q === o.vor && (p === o.tuer || ausTuer))) return false;
        return (!trifft || trifft(p, q)) && !!this._bewohnerWand(p, q);
    }

    // DIE WECHSEL SEIT EINEM STAND der Wache (ihr Buch, `_blockerWacheMelden`): die Probe, ob eine Strecke a → e eine Hülle
    // berührt, die seit `seit` wechselte (ihr Kasten samt Kapsel und Spur, wie die Wache); null, wenn das Buch nicht so weit
    // zurück reicht — dann urteilt der Leser alles neu.
    _bewohnerWechsel(S, seit) {
        const w = S.wache;
        const L = w.wechsel || [];
        const n = w.stand - seit;
        if (!(n >= 0 && n <= L.length)) return null;
        const H = L.slice(L.length - n);
        const r = AnazhRealm.PLAYER_WALL_RADIUS + AnazhRealm.BEWOHNER.spurM + 1;
        return (a, e) => {
            const x0 = Math.min(a.x, e.x) - r;
            const x1 = Math.max(a.x, e.x) + r;
            const z0 = Math.min(a.z, e.z) - r;
            const z1 = Math.max(a.z, e.z) + r;
            for (const h of H) if (h[1] >= x0 && h[0] <= x1 && h[3] >= z0 && h[2] <= z1) return true;
            return false;
        };
    }

    // DER ANSCHLUSS eines Orts: der nächste der `anschlussN` nächsten Knoten des Netzes, den er in gerader Linie frei
    // erreicht (`_bewohnerWand`). Kein Knoten: laut, und -1 (die Strecke trägt
    // keinen Weg, `_bewohnerStrecke`: er bleibt) — nie durch die Wand zum nächsten.
    // DER STAND HÄNGT NAHE SEINER TÜR AM NETZ (pendler-anschluss) — das EINE Gesetz der Geburt (`_bewohnerListe` frei) und des
    // gerückten Stands (`_bewohnerStandPruefen`): wer an einer Tür steht (o.tuerVor: der Punkt vor ihr — ein ORT, ihr Knoten am
    // Grund G ist `_bewohnerTuerAm`), erreicht sie vom Punkt q über seinen Knoten i DESSELBEN Grunds höchstens auf `standUmweg` ×
    // der Luftlinie plus einer Naht; die Längen je Knoten einer Tür (tetrapoda `wegLaengen`) merkt der Grund (`G.laengen`). Bis
    // hier hielt nur die Geburt das Gesetz: der gerückte Stand fragte allein den Anschluss — an der Stadt dorf 7 30 rückten zwei
    // Stände an haus#134516 16,7 m Luft, 182 m über das Netz (gate:kreatur-takt zielplan „Stand jenseits der Wand").
    // EIN INDEX IN EIN NETZ ÜBERLEBT SEIN NETZ NIE (netz-index): bis hier trug der Stand seine Tür als Knoten-Zahl {i, k, d}
    // des Grunds seiner Geburt (`tuerAm`), dazu `tuerK`, und der Leser fragte sie am Grund, der JETZT galt — rechnete der Ort
    // seinen Plan neu (`_ortNeuRechnen`: das Netz fällt), zeigte die Zahl über das neue Netz hinaus, und tetrapoda `wegBaum`
    // warf im Spiel-Loop (am Start-Dorf nach dem Fremd-Slot: Tür-Knoten 415 im Grund von 406 Knoten, geboren an 419)
    // (`bauten`: die Frage der Liste — die Tür am Netz nur gegen die Bauten, gemerkt neben der Frage der Welt)
    // DER GRUND EINES HAUSES OHNE ZUGANG (koerper `hausZugang`, der Plan allein — gemerkt je Plan, gerufen nur, wo ein Haus keinen
    // Stand fand): trägt der Plan Stände vor der Tür und die Welt keinen, ist der Zugang in der Welt verbaut (Hülle, Land, Spur,
    // Wand zum Knoten); trägt schon der Plan keinen, nennt er die Wände, die den Ring füllten, und ob die Tür einen Knoten sieht.
    // (der Zugang des Plans, gemerkt je Plan: auch der Nerv der Häuser ohne Weg liest ihn, `_bewohnerNetz`)
    _bewohnerZugangPlan(S) {
        const M = this._zugangMerk || (this._zugangMerk = new WeakMap());
        const [KC, FC, SC, TC] = [globalThis.__koerperCore, globalThis.__fachwerkCore, globalThis.__stadtCore, globalThis.__tetrapodaCore]; // prettier-ignore
        // das Gedächtnis trägt jede Eingabe: der Plan UND die Gesetzbücher (ein getauschtes koerper/fachwerk rechnet neu)
        let Z = M.get(S.plan);
        if (!Z || Z.kc !== KC || Z.fc !== FC) {
            const W = AnazhRealm.WEGENETZ;
            const netz = AnazhRealm.Gesetz("fachwerk:wegeNetz")(S.plan, AnazhRealm.BEWOHNER.kreuzM, W.halbM, W.nahtM);
            M.set(S.plan, (Z = Object.assign(KC.hausZugang(FC, SC, TC, S.plan, netz), { kc: KC, fc: FC })));
        }
        return Z;
    }
    _bewohnerZugangGrund(S, si) {
        const Z = this._bewohnerZugangPlan(S);
        const H = Z.haeuser.find((h) => h.si === si);
        if (!H) return "der Plan kennt das Haus nicht";
        const tuer = H.knoten < 0 ? "; die Tür sieht keinen Knoten in gerader Linie" : "";
        if (H.staende > 0) return `am Plan ${H.staende} Stände frei — in der Welt verbaut (Hülle, Land, Spur oder Wand zum Knoten)${tuer}`; // prettier-ignore
        const g = Object.entries(H.grund || {})
            .filter(([, n]) => n > 0)
            .sort((a, b) => b[1] - a[1]);
        return `am Plan kein Stand im Ring: ${g.map(([k, n]) => `${k} ${n}`).join(" · ")}${tuer}`;
    }
    _bewohnerAnTuer(G, o, q, i, bauten = false) {
        const a = this._bewohnerTuerAm(G, o.tuerVor, bauten);
        if (!a) return true; // die Tür hängt an keinem Knoten (laut, `_bewohnerListe`): es urteilt die Gerade allein
        const K = G.knoten[i];
        if (!K) return false;
        const LL = G.laengen || (G.laengen = new Map());
        let L = LL.get(a.i);
        if (!L) LL.set(a.i, (L = globalThis.__tetrapodaCore.wegLaengen(G.knoten.length, G.kanten, a.i)));
        const [BW, T] = [AnazhRealm.BEWOHNER, o.tuerVor];
        return a.d + L[i] + Math.hypot(q.x - K.x, q.z - K.z) <= BW.standUmweg * Math.hypot(T.x - q.x, T.z - q.z) + BW.naehtM; // prettier-ignore
    }

    // DER ERSTE KNOTEN DES GRUNDS G, den p frei erreicht (die `anschlussN` nächsten, `G.raster`) — in Raten: je Knoten hinter
    // einer Wand ein Schritt (`yield`, die Frage des Stands in `_bewohnerListe`); `_bewohnerGrundAn` geht den Gang ganz.
    // `bisM`: kein Knoten weiter als bisM trägt die Frage (das Gesetz des Rufers schließt ihn aus, `_bewohnerListe` frei) — die
    // Knoten kommen nah zuerst, der erste jenseits endet den Gang ohne eine Wand zu fragen.
    // `bauten`: nur die Bauten sind Wand (die Frage der Liste, `_bewohnerListe` frei).
    // `nur(i)`: nur Knoten, die es trägt (der Anschluss: die größte Komponente des Netzes, `_bewohnerAnschluss`).
    *_bewohnerGrundGang(G, p, bisM = Infinity, bauten = false, nur = null) {
        const raster = G.raster || (G.raster = AnazhRealm._knotenRaster(G.knoten));
        for (const c of raster(p.x, p.z, AnazhRealm.BEWOHNER.anschlussN)) {
            if (c.d > bisM * bisM) return null;
            if (nur && !nur(c.i)) continue;
            if (!this._bewohnerWand(p, c.k, false, 0, bauten)) return c;
            yield;
        }
        return null;
    }
    _bewohnerGrundAn(G, p, bauten = false, nur = null) {
        const it = this._bewohnerGrundGang(G, p, Infinity, bauten, nur);
        for (let w = it.next(); ; w = it.next()) if (w.done) return w.value;
    }

    // DIE TÜR AM NETZ: der Punkt vor ihr an seinem ersten Knoten des Grunds G hinter keiner Wand — sieht er keinen (die Tür
    // öffnet in einen Winkel, 2 m vor ihr die Wand des Nachbarn), tritt man vor ihr zur Seite: der nächste freie Punkt im
    // Umkreis bis zur Naht (je 2 m, 16 Richtungen), den die Gerade von der Tür frei erreicht und der selbst einen Knoten sieht;
    // {i, k, d} mit d = der Weg bis zum Knoten, null: keiner. An der Stadt dorf 7 sah die Tür von 4 der 5 Scheunen keinen der
    // 48 nächsten Knoten. Gemerkt je Tür AM GRUND (`G.tueren`): fällt der Grund, fällt die Zahl mit ihm.
    // IN RATEN (same.preis C2, Lehre 14): die Liste geht die Tür als Gang (`_bewohnerTuerAmGang`, je Probe einer Wand ein Schritt)
    // — bis hier trug EIN Schritt der Liste den ganzen Schritt zur Seite: 16 Richtungen je 2 m bis zur Naht, je Punkt die nächsten
    // Knoten des Grunds (Radeon, Meister-Welt 4.12.: `_bewohnerWand` 24,6 s in 26 s, ein Bild 10,4 s, die Welt stand).
    _bewohnerTuerAm(G, p, bauten = false) {
        const it = this._bewohnerTuerAmGang(G, p, bauten);
        for (let w = it.next(); ; w = it.next()) if (w.done) return w.value;
    }
    *_bewohnerTuerAmGang(G, p, bauten = false) {
        const T = G.tueren || (G.tueren = new Map());
        const wo = (bauten ? "b:" : "") + p.x + "," + p.z; // (die Frage der Liste gemerkt neben der der Welt)
        let a = T.get(wo);
        if (a !== undefined) return a;
        const ab = (u, v) => Math.hypot(u.x - v.x, u.z - v.z);
        const c = yield* this._bewohnerGrundGang(G, p, Infinity, bauten);
        // (der Ort IN einem Bau tritt aus ihm wie im Ausweg: seine Linie zählt nicht — die Mitte des Platzes von Mitana liegt im
        // Denkmal, 1,2 m, und hing an keinem Knoten: „platz #0 hängt an keinem Knoten des Netzes“ kalt)
        const s = c ? null : yield* this._bewohnerSeitwaertsGang(G, p, !!this._bewohnerWand(p, p, true, 0, bauten), bauten); // prettier-ignore
        a = c ? { i: c.i, k: c.k, d: ab(p, c.k) } : s ? { i: s.e.i, k: s.e.k, d: s.r + ab(s.q, s.e.k) } : null;
        T.set(wo, a);
        return a;
    }
    // DER SCHRITT ZUR SEITE (die Tür am Netz, `_bewohnerTuerAm`, und jeder Ort ohne Ausweg, `_bewohnerAmNetz`): der nächste Punkt im
    // Umkreis bis zur Naht (je 2 m, 16 Richtungen), der frei steht, den die Gerade von p frei erreicht (`ausDerWand`: steht p selbst
    // in einer Hülle, zählt seine Linie nicht) und der selbst einen Knoten des Grunds G sieht — {q, e, r} oder null.
    _bewohnerSeitwaerts(G, p, ausDerWand = false) {
        const it = this._bewohnerSeitwaertsGang(G, p, ausDerWand);
        for (let w = it.next(); ; w = it.next()) if (w.done) return w.value;
    }
    *_bewohnerSeitwaertsGang(G, p, ausDerWand = false, bauten = false) {
        for (let r = 2; r <= AnazhRealm.BEWOHNER.naehtM; r += 2)
            for (let w = 0; w < 16; w++) {
                const q = { x: p.x + r * Math.cos((w * Math.PI) / 8), z: p.z + r * Math.sin((w * Math.PI) / 8) };
                yield;
                if (this._bewohnerWand(q, q, true, 0, bauten) || (!ausDerWand && this._bewohnerWand(p, q, false, 0, bauten))) continue; // prettier-ignore
                const e = yield* this._bewohnerGrundGang(G, q, Infinity, bauten);
                if (e) return { q, e, r };
            }
        return null;
    }

    // DER ANSCHLUSS EINES ORTS ans Netz N: der erste der `anschlussN` nächsten Knoten, den o frei erreicht — die Knoten aus dem
    // EINEN Raster des Grunds (`_bewohnerGrundAn`: `N.grund.raster`, je Siedlung einmal, `_knotenRaster`: dieselben n in
    // derselben Ordnung wie die Reihe über alle). −1: kein Knoten frei. DIE FRAGE MELDET KEINEN BRUCH — ihre Rufer lesen −1
    // ausdrücklich (`_bewohnerStrecke` mit dem Ausweg, `_bewohnerAusweg` je Punkt des Rings, `_bewohnerStandPruefen` am Ursprung);
    // den Bruch meldet die Strecke, wo auch kein Ausweg trägt. Bis flucht-anschluss ordnete jede Frage JEDEN Knoten des Netzes
    // (map + sort), gemerkt am Objekt des Orts — die Flucht fragt frische Punkte: an stadt-voll 1 327 Fragen je Takt, 366 ms
    // des Takts (GTX 1060, kollektiv#2 Preis p95 41,63 ms).
    // DER ANSCHLUSS GEHT NUR AN DIE GRÖSSTE KOMPONENTE (`N.haupt`, koerper-core `wegNaehte`; Boeing 2017, OSMnx retain_all=False):
    // bis hier hing ein Ort am nächsten freien Knoten, auch auf einer Insel hinter Mauern — Daetwert 2 302 Knoten im Netz und 19
    // auf drei Inseln, jeder Weg von dort „kein Weg im Dorf-Plan“. Liegen beide Enden am Netz, liegen sie in einem Teil.
    _bewohnerAnschluss(N, o) {
        const H = N.teil && N.haupt >= 0 ? (i) => N.teil[i] === N.haupt : null;
        const c = this._bewohnerGrundAn(N.grund, o, false, H);
        return c ? c.i : -1;
    }

    // DER ORT AM NETZ, von dem ein Weg ausgeht: sein Anschluss (`_bewohnerAnschluss`) — erreicht er keinen Knoten frei, der seines
    // Auswegs (`_bewohnerAusweg`; `ausDerWand`: steht er selbst in einer Hülle, zählt seine Linie nicht). {k, aus}: k −1, wo auch
    // der Ausweg keinen trägt. Leser: `_bewohnerStrecke` (Anfang und Ziel) und `_bewohnerWeichOrt` (der erste Schritt jedes Wegs).
    _bewohnerAmNetz(N, o, ausDerWand = false) {
        const k = this._bewohnerAnschluss(N, o);
        if (k >= 0) return { k, aus: null };
        // EIN ORT HÄNGT AM NETZ, WIE DIE TÜR HÄNGT (Bruch kind #503670, Mitana): trägt der Ring des Auswegs (`auswegM`) keinen Punkt,
        // tritt er zur Seite wie die Tür der Liste (`_bewohnerSeitwaerts`, bis zur Naht). Bis hier fragte die Strecke nur 3 m: ein
        // Kind in der Lücke zweier Häuser (4–7 m) sah keinen der 48 Knoten, die Liste band dieselbe Stelle über 21,5 m an Knoten 13.
        // EIN ORT IN EINEM GEGENSTAND TRITT ZUR SEITE (Koordinator 6.12., Nami): steht er in einer Hülle, die kein Haus ist (der
        // Sockel des Marktkreuzes, ein Baum, die Tafel, ein stehender Wagen), zählt seine Linie nicht — auch als Ziel. Bis hier
        // galt das nur dem Anfang: der Leib, dessen Lage als Ziel einer Strecke in einem Gegenstand lag, fand keinen Ausweg (jede
        // Linie aus ihm stößt an ihn) — im Bruch-Buch der 4851 standen 8 von 14 Orten Nami so (Lese-Probe: alter Ausweg 8 ohne, neuer 0).
        const wand = (ausDerWand || this._imGrundriss(o.x, o.z, 0) !== "haus") && !!this._bewohnerWand(o, o);
        const s = this._bewohnerAusweg(N, o, wand) || (this._bewohnerSeitwaerts(N.grund, o, wand) || {}).q || null;
        return { k: s ? this._bewohnerAnschluss(N, s) : -1, aus: s };
    }

    // DER AUSWEG eines Orts, der keinen Knoten frei erreicht (`_bewohnerStrecke`): der nächste Punkt im Ring um ihn (bis
    // `auswegM`, je 0,6 m ein Ring, auf ihm je höchstens 0,6 m ein Punkt, mindestens zwölf), den er in gerader Linie frei
    // erreicht — `ausDerWand`: steht er selbst in einer Hülle, zählt die Linie nicht —, der frei steht (mit `rand` Raum), Land
    // ist, in keinem Grundriss liegt, `raum` (die Probe der Stände, `_bewohnerStandPruefen`: wahr, wo einer näher als `raumM`
    // steht) nicht trägt und selbst einen Knoten frei erreicht.
    // Gemerkt je Stand der Wache am Netz (`N.ausweg`); null: keiner. Bis w4-genesis-ort-wirt5 fragte jeder Ring zwölf Richtungen: in
    // 15 m (`spurAuswegM`) lagen sie 7,9 m auseinander, und der gerückte Stand übersprang die Lücke neben der Fahrbahn.
    // `gesetz` (x, z): das Gesetz des Stands (`gilt`) — jeder Punkt hält es, und ein Ring, auf dem keiner es hält, beendet die
    // Suche: dort endet sein Gesetz (der Platz und sein Rand um den Ursprung auf ihm), weiter draußen liegt keiner mehr.
    // Die Suche ist EIN Gang (`_bewohnerAuswegGang`): der Ausweg geht ihn ganz, die Prüfung der Stände tritt ihn in Raten.
    _bewohnerAusweg(N, o, ausDerWand, raum, rand, frei, weit, gesetz) {
        const gang = this._bewohnerAuswegGang(N, o, ausDerWand, raum, rand, frei, weit, gesetz);
        for (;;) {
            const w = gang.next();
            if (w.done) return w.value;
        }
    }

    // DER GANG DES AUSWEGS (Lehre 14: schwere Arbeit in Raten): JE PUNKT ein Schritt (`yield`) — der teuerste Schritt ist EIN
    // Punkt mit seinen Proben (das Gesetz, die Wand, der Anschluss), und die EINE Frist (`_bewohnerWerkTakt`) schneidet nach
    // ihm; die Geburt der Liste (`listeWerk`) und das Werk der Wache halten so ihre Frist auch IN einer Suche. Bis
    // kollektiv-preis-1 trat der Gang je gescheitertem Anschluss und je 512 Punkten einen Schritt, das Gesetz des Postens
    // (`gilt`, bis 60 m über den Boden) lief dazwischen: an stadt-voll trug EIN Schritt der Wache 90–234 ms
    // (karte2.mensch.menge.kollektiv#2, Radeon 890M). Das Band: 33,3 ms je Bild mit 1 200 Leuten je Zone (GDC 2012
    // „Crowds in Hitman“). Bis w4-stadt-gehen war die Suche eines Stands ein Stück (121–273 ms in einem Takt).
    *_bewohnerAuswegGang(
        N,
        o,
        ausDerWand = false,
        raum = null,
        rand = 0,
        frei = null,
        weit = AnazhRealm.BEWOHNER.auswegM,
        gesetz = null,
        amTuer = null
    ) {
        // (gemerkt AM NETZ wie der Anschluss, `N.ausweg`: sein Punkt hängt an einem Knoten dieses Netzes)
        const M = N.ausweg || (N.ausweg = new WeakMap());
        const m = M.get(o);
        if (m && m.stand === N.stand && m.x === o.x && m.z === o.z) return m.p;
        const BW = AnazhRealm.BEWOHNER;
        let gefunden = null;
        for (let r = 0.6, drin = 1; r <= weit + 1e-6 && !gefunden && drin; r += 0.6) {
            drin = gesetz ? 0 : 1;
            for (let i = 0, n = Math.max(12, Math.ceil((2 * Math.PI * r) / 0.6)); i < n && !gefunden; i++) {
                yield;
                const q = {
                    x: o.x + Math.cos((i * 2 * Math.PI) / n) * r,
                    z: o.z + Math.sin((i * 2 * Math.PI) / n) * r,
                };
                // die billigen Proben zuerst (Lehre 25): das Gesetz, der Raum, der Grundriss — dann die Spur (seit heim2-w13-verkehr-heil
                // fragt sie am Stand den Weg zu seiner Tür ab, `dies`), die Wand und das Land
                if (gesetz) {
                    if (!gesetz(q.x, q.z)) continue;
                    drin++;
                }
                if (raum && raum(q)) continue;
                const g = this._imGrundriss(q.x, q.z, BW.saumM);
                if (g === "haus" || g === "bau") continue;
                if (frei && !frei(q)) continue;
                if (this._bewohnerWand(q, q, true, rand) || (!ausDerWand && this._bewohnerWand(o, q))) continue;
                if (!this._landAt(q.x, q.z, 0.2)) continue;
                // (`amTuer` (q, k): der Stand an einer Tür hängt nahe ihr am Netz, `_bewohnerAnTuer`)
                const k = this._bewohnerAnschluss(N, q);
                if (k >= 0 && (!amTuer || amTuer(q, k))) gefunden = q;
            }
        }
        M.set(o, { p: gefunden, stand: N.stand, x: o.x, z: o.z });
        return gefunden;
    }

    // KEIN STAND AN DER LIPPE (stand-lippe, das Gesetz des STANDS — wo ein Leib stehen darf): springt der Grund des Gesetzes binnen
    // einer Zelle des Netzes (`_voxelChunkConfig(0).step`, der Schritt der nahen Stufe) um mehr als das Band des Stand-Lesers
    // (`STAND_SICHT_BAND`), legt das gezeichnete Netz dort seine Kante, und weder Karte noch Gesetz tragen den Leib: er steht über
    // ihr („an der Kante“) oder unter ihr („unter Decke“). Der Stand an ihr gilt wie einer in der Wand und rückt
    // (`_bewohnerStandPruefen`), jede Suche eines Auswegs fragt sie mit. Der Stand rückt allein, die Liste bleibt: als Frage der
    // Liste (sohle-kante-2) verschob sie 412 von 1 328 Ständen in Lusi, und der Verkehr stand. Ohne sie standen in der Stadt der
    // Kreatur-Linse Bewohner auf und unter der Lippe eines Hangs von 5,7 m (wohnhaus #351993 bei 710.8/394.2 220 cm über dem
    // Strahl; sohle: kante 12, unterDecke 12). Ein strengeres Maß (die zweite Differenz über 0,4 m) ließ in der Metropole des
    // Verkehrs Stände neben der Spur ohne Ort (824–858/433–444). Die Antwort je Punkt gilt, solange der Grund des Netzes gilt
    // (`G` = `N.grund`, er wechselt mit jedem Erdbau): jede Wache prüft dieselben Ursprünge und Ringe ihrer Suche wieder — ungemerkt
    // kosteten die fünf Lesungen je Punkt in der Metropole des Verkehrs mehr als die Frist der Probe (VK 1 800 s gerissen)
    // DAS HÖHENFELD DER WEGE (bewohner8, mensch.menge.bild S2 — Gebot 7: der Boden kostet die Änderung, nie den Gang): die Knoten
    // eines Gitters von `BODEN_FELD.zelleM` tragen den Boden ihrer Säule von oben (`_koerperBodenUnter(X, NaN, Z)`, EINMAL je Knoten,
    // in Kacheln von `kachelM`); ein Schritt (der Gang der Posten-Suche, `bodenGangIn`) liest die Fläche zwischen vier Knoten
    // (bilinear). Liegt sie über der Stufe des Schritts (y + PLAYER_STEP_UP) — ein Hang über der Stufe, eine Höhle, ein Überhang, ein
    // Knoten ohne Boden —, fragt der Schritt den Boden selbst, wie bis hier; darunter ist sie der erste Boden unter der Stufe (über
    // der obersten Fläche liegt kein Fels), mit der Trittfläche einer Brücke (`_trittUeber`) wie der Körper. Das Feld fällt mit dem
    // Erdbau (eine neue Normalform `_erdbauNorm`) ganz, mit einer Grabung (`_editWirkt` → `_bodenFeldVerfaellt`) in den Kacheln ihrer
    // Reichweite; der Schnee eines Wetterwechsels bleibt bis dahin (Zentimeter unter der Stufe). Band: Recast baut das Höhenfeld
    // EINMAL je Kachel, jede Wegfrage liest es (Mononen, Recast/Detour: Spannen je Spalte, `walkableClimb` die Stufe) — am Markt
    // Daetert berührten die Gänge einer Liste 30 323 Knoten eines 1-m-Gitters statt 349 200 Böden je Schritt.
    // (das Feld gilt der Normalform des Erdbaus, mit der es entstand; seine Zähler liest der Kennwert `_bewohnerBlickStand`:
    // `knoten` Böden der Knoten, `feld` Schritte aus dem Feld, `selbst` Schritte am Boden, `ende` die Stände)
    // DER SCHLÜSSEL TRÄGT JEDE EINGABE (bewohner30, Satz 8 der Denkweise: ein Gedächtnis mit unvollständigem Schlüssel IST die Wand):
    // der Knoten ist `_koerperBodenUnter` von oben — Fels, Schnee-Tritt (`_schneeTafel`, je Tag der Saison) und tragendes Eis
    // (`_eisLinien`, je Stunde der Saison). Beide nur, wo sie tragen: ohne Schnee ist die Tafel null, ohne tragendes Eis
    // (`traegtAb` unendlich, der Sommer) zählt die Linie nicht — der Sommer baut das Feld nie neu. Bis hier galt das Feld der
    // Normalform des Erdbaus allein (der Schnee eines Wetterwechsels „Zentimeter unter der Stufe“); seit es den Grund JEDES
    // Schritts trägt (`_leibGrund`), stünde der Leib nach dem ersten Schnee auf dem Fels darunter.
    // (Schnee und Eis wechseln mit der Uhr der Saison, nie im Bild: sie fragt das Feld einmal je Bild, `t`)
    _bodenFeldVon() {
        const F = this._bodenFeld;
        const jetzt = this.state.spielZeit;
        if (F && F.E === this._erdbauNorm && F.t === jetzt) return F;
        const T = this._schneeTafel() || null;
        const L0 = this._eisLinien();
        const L = L0 && L0.traegtAb < Infinity ? L0 : null;
        if (F && F.E === this._erdbauNorm && F.T === T && F.L === L) return ((F.t = jetzt), F);
        return (this._bodenFeld = { E: this._erdbauNorm, T, L, t: jetzt, kacheln: new Map(), knoten: 0, feld: 0, selbst: 0, ende: 0 }); // prettier-ignore
    }
    // DER GRUND EINES LEIBS (bewohner30; Wort des Schöpfers 7.12. 14:18: „etwas scheinst du da nachzukorrigieren, statt sauber direkt
    // aus dem seed abzuleiten“): die EINE Funktion des Orts (x, z) und der Sohle, von der er kommt (`fuss`; NaN: gestellt, von oben) —
    // der Boden des Gesetzes aus dem Höhenfeld (`_bodenFeldUnter`: vier Knoten, je Knoten EINMAL der Feld-Scan; unter einem Dach oder
    // über der Stufe der Scan selbst), die Stufe eines Baus (`_bewohnerTritt`), das Bild auf dem gezeichneten Boden um ihn
    // (`_bewohnerGrund`). → die gezeichnete Sohle; die des Gesetzes steht in `this._leibGrundG`. `nahe`: die Boxen der Reichweite (die
    // Bank trägt nie: sie fragt der Sitz selbst, `_bewohnerSitzen`). Leser: der Schritt, die Zeile (`_bewohnerWegAn`), der Stand
    // (`_bewohnerBildNeu`), das Stellen, der Sitz und das Aufstehen (`_bewohnerSitzLos`). Bis hier rechnete jeder dieser fünf sein eigenes Rezept (Scan ab
    // `b.sohleG`, ab NaN, mit und ohne Box-Fenster), der Schritt hielt den Grund dazu als Schräge über bis zu einem halben Meter
    // (`grundH`, `grundHaltJeM`) — derselbe Punkt trug je nach Weg dorthin eine andere Höhe. Band: Recast/Detour — die Höhe des Agenten
    // kommt aus dem Detail-Netz, EINMAL je Kachel aus dem Höhenfeld gebaut (`detailSampleDist` ≥ 0,9 wu, `dtNavMeshQuery::getPolyHeight`),
    // nie aus einem Strahl je Agent und Schritt; das Feld hier: 1 m.
    _leibGrund(x, z, fuss, nahe = null) {
        const von = Number.isFinite(fuss);
        const h0 = von ? this._bodenFeldUnter(x, fuss, z) : this._koerperBodenUnter(x, NaN, z);
        const h = Number.isFinite(h0) ? h0 : von ? fuss : 0;
        const t = (this._leibGrundG = this._bewohnerTritt(x, z, von ? fuss : h, h, nahe));
        if (!Number.isFinite(h0) && !von) return h;
        return t > h ? t : this._bewohnerGrund(x, z, h, h, nahe);
    }
    // der letzte Schritt eines Gangs: der Boden selbst
    _bodenFeldStand(x, y, z) {
        this._bodenFeldVon().ende++;
        return this._koerperBodenUnter(x, y, z);
    }
    _bodenFeldUnter(x, y, z) {
        const F = this._bodenFeldVon();
        const M = AnazhRealm.BODEN_FELD.zelleM;
        const [X, Z] = [Math.floor(x / M), Math.floor(z / M)];
        const [u, v] = [x / M - X, z / M - Z];
        const k = (i, j) => this._bodenFeldKnoten(F, X + i, Z + j);
        const s = (k(0, 0) * (1 - u) + k(1, 0) * u) * (1 - v) + (k(0, 1) * (1 - u) + k(1, 1) * u) * v;
        const y0 = y + AnazhRealm.PLAYER_STEP_UP;
        if (!(s <= y0)) return (F.selbst++, this._koerperBodenUnter(x, y, z));
        F.feld++;
        return this._trittUeber(x, z, s, y0);
    }
    // der Knoten (X, Z) des Felds (in Zellen): sein Boden, EINMAL gefragt — ohne Boden Infinity (der Schritt fragt dann selbst)
    _bodenFeldKnoten(F, X, Z) {
        const { zelleM: M, kachelN: K } = AnazhRealm.BODEN_FELD;
        const [kx, kz] = [Math.floor(X / K), Math.floor(Z / K)];
        const key = kx * 65536 + kz;
        let A = F.kacheln.get(key);
        if (!A) F.kacheln.set(key, (A = new Float64Array(K * K).fill(NaN)));
        const i = X - kx * K + (Z - kz * K) * K;
        if (A[i] !== A[i]) {
            const h = this._koerperBodenUnter(X * M, NaN, Z * M);
            A[i] = Number.isFinite(h) ? h : Infinity;
            F.knoten++;
        }
        return A[i];
    }
    // DIE GRABUNG ÄNDERT DAS FELD (`_editWirkt`, der EINE Ort jeder Boden-Edit): die Kacheln in ihrer Reichweite fallen
    _bodenFeldVerfaellt(x, z, reich) {
        const F = this._bodenFeld;
        if (!F) return;
        const { zelleM: M, kachelN: K } = AnazhRealm.BODEN_FELD;
        const w = K * M;
        for (let kx = Math.floor((x - reich - M) / w); kx <= Math.floor((x + reich + M) / w); kx++)
            for (let kz = Math.floor((z - reich - M) / w); kz <= Math.floor((z + reich + M) / w); kz++)
                F.kacheln.delete(kx * 65536 + kz);
    }
    _standLippe(x, z, G) {
        const C = G && (G.lippe || (G.lippe = new Map()));
        const k = x + "," + z;
        if (C && C.has(k)) return C.get(k);
        const [m, band] = [this._voxelChunkConfig(0).step, AnazhRealm.STAND_SICHT_BAND];
        const h = this._koerperBodenUnter(x, NaN, z);
        for (const [dx, dz] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
        ])
            if (Math.abs(this._koerperBodenUnter(x + dx * m, NaN, z + dz * m) - h) > band)
                return (C && C.set(k, true), true);
        return (C && C.set(k, false), false);
    }

    // DER STAND WEICHT DER HÜLLE (mensch.K3 Staffel 2): bei der Geburt der Liste und wenn eine Hülle wechselt (`trifft`,
    // `_bewohnerWechsel`; der Baum, der Busch, der Fels des Wald-Takts), gilt jeder Stand an seinem Ursprung (`ur`, der Ort
    // der Liste), wo dort auf dem Boden Raum für einen Gehenden neben ihm ist (`standRandM`); sonst rückt er auf den Ausweg
    // seines Ursprungs (`_bewohnerAusweg` aus der Wand, `raumM` zum Ursprung jedes anderen Stands UND zum Ort jedes gerückten,
    // vor ihm in der Reihe wie hinter ihm aus einem früheren Gang) — wer dort steht oder hingeht, geht neu. Vom Ursprung aus,
    // in der Reihe der Liste: dieselbe Welt gibt jeder Liste dieselben Stände; rückt im Gang nach einem Wechsel einer, urteilt
    // jeder gerückte nach ihm neu. Bis w4-genesis-ort-wirt5 hielt der Raum nur die Ursprünge: am Genesis-Ort rückten sieben
    // Stände aus der Spur der Wagen in dieselbe Lücke zwischen haus_schwarzwald #508675 und einer Kiefer (−47/−186, je 0,1–0,9 m
    // auseinander), wer dort Platz machte, fand seinen Stand nie frei (`tuerFreiM`) — 31–43 Steckenbleiber, Soll-Orte 0,708–0,837.
    // Steht der Ursprung in einer Hülle ohne Ausweg: laut, der Stand bleibt.
    // IN RATEN (Lehre 14): je geprüftem Stand ein Schritt (`yield`) — bei der Geburt der Liste treibt sie der Bewohner-Takt nach
    // Zeit (`listeWerk`), nach einem Wechsel der Wache ebenso (`_bewohnerWacheTakt`). Bis bewohner-takt prüfte die Geburt jeden Stand im Takt
    // der fertigen Liste: am Start-Dorf 43 ms, die Aufgabe 90 ms (swiftshader kalt).
    *_bewohnerStandPruefen(S, trifft) {
        const BW = AnazhRealm.BEWOHNER;
        const N = this._bewohnerNetz(S);
        const staende = new Set();
        for (const b of S.liste) for (const k of AnazhRealm.BEWOHNER.staende) if (b.orte[k]) staende.add(b.orte[k]);
        S.listeRest = staende.size; // der Rest des Werks (`_weltOffen` leute): je Stand einer
        // ob ein Stand gerückt steht (sein Ort ist nicht sein Ursprung)
        const weg = (o) => o.ur && (o.x !== o.ur.x || o.z !== o.ur.z);
        // die Stände, deren Gesetz neben der Spur keinen Ort trägt (der Fehler des Plans, laut; die Kreatur-Linse liest ihn)
        const ohneOrt = S.standOhneOrt || (S.standOhneOrt = new Set());
        // (wer nicht mehr Stand der Liste ist — sein Ort fiel, `_bewohnerOhneStand` —, ist nicht mehr „ohne Ort“: bis hier hielt das
        // Buch jeden für immer, an der 4851 stadt-voll 136 von 136 Einträgen tot, und die Kreatur-Linse las sie weiter)
        for (const o of ohneOrt) if (!staende.has(o)) ohneOrt.delete(o);
        // DER VOLLE PLATZ: findet ein Stand neben der Spur keinen Ort seines Gesetzes (`gilt`; je Platz EIN Gesetz `gesetz`,
        // `_bewohnerListe`), zählt ihn sein Platz, und der Platz meldet EINE Zeile am Ende des Gangs (`voll`: Gesetz → Zahl, Ort des
        // ersten, neu gefallene). Bis hier meldete jeder Stand eine Zeile: an der 4851 stadt-voll 136 Zeilen je Liste
        const voll = new Map();
        // WER AM RAUM DER ANDEREN HÄNGT (mensch.K2): jeder, dessen Suche lief (`_standR` > 0) — der gerückte, der ohne Ort und der,
        // dessen Suche scheiterte und der darum an seinem Ursprung blieb (diesseits der Fahrbahn kein Ort, `dort`): er urteilt neu wie
        // der gerückte, sobald der Raum in seiner Scheibe frei wird. Bis hier urteilte nur der gerückte neu: an der Stadt (stadt-voll,
        // das Werk-Viertel bei 827/446) fand der Stand 819,7/445,1 im ersten Gang diesseits seiner Tür keinen Ort, im zweiten gingen
        // 43 Stände um ihn (`_bewohnerOhneStand`), und er rückte erst, als eine Hülle zufällig auf ihn traf — im Lauf nach dem
        // Zwilling, nie in ihm (VK-V: die Stunde 10 Uhr trennt sich in Bild 0, vier Werk-Stände 1–8 m anders)
        const haengt = (o) => weg(o) || ohneOrt.has(o) || o._standR > 0;
        // DER RAUM ZU ALLEN STÄNDEN (der Ursprung jedes anderen und der Ort jedes gerückten) als RASTER in Zellen von `raumM`
        // (Lehre 25): die Probe eines Punkts fragt die 3 × 3 Zellen um ihn, nie jeden Stand; gebaut mit dem ersten geprüften
        // Stand, nachgeführt mit jedem, der rückt (je Eintrag x, z, Eigner). Bis hier baute jeder geprüfte Stand die Liste aller
        // anderen neu und jeder Punkt seines Auswegs ging sie ganz durch: an der Stadt (`dorf 7 120`, 1 300 Stände) trug ein
        // Ausweg bis 15 m 293 ms, die Hälfte der Zeit des Gangs (Radeon, headless)
        const RM = BW.raumM;
        const zelle = (kx, kz) => kx * 4194304 + kz;
        let gitter = null;
        // DER VORRANG DER REIHE (mensch.K2): jeder Ursprung sperrt jeden, der gerückte Ort nur Spätere der Reihe — der Ort ist Funktion der
        // Früheren, nie der Folge der Gänge (bis hier stellte dieselbe Saat kaufhaus #1295281832 je nach Vorgeschichte anders, VK-V)
        const rang = new Map([...staende].map((p, i) => [p, i]));
        // DER GRUND DIESES GANGS ist der des Netzes N (`N.grund`): jede Knoten-Zahl des Gangs gilt in ihm, auch wenn der Ort seinen
        // Plan zwischen zwei Schritten neu rechnet (netz-index). Ein NEUER Grund (der Plan wechselte) urteilt jeden Stand neu
        // wie der erste Gang — sein Ort hing am alten Netz
        const G = N.grund;
        const grundNeu = S.standGrund !== G;
        S.standGrund = G;

        const legen = (x, z, p, urs) => {
            const k = zelle(Math.floor(x / RM), Math.floor(z / RM));
            const L = gitter.get(k);
            if (L) L.push(x, z, p, urs);
            else gitter.set(k, [x, z, p, urs]);
        };
        const heben = (x, z, p) => {
            const L = gitter.get(zelle(Math.floor(x / RM), Math.floor(z / RM)));
            for (let i = 0; L && i < L.length; i += 4)
                if (L[i + 2] === p && !L[i + 3] && L[i] === x && L[i + 1] === z) return void L.splice(i, 4);
        };
        const raumVon = (o) => (q) => {
            const kx = Math.floor(q.x / RM);
            const kz = Math.floor(q.z / RM);
            for (let a = kx - 1; a <= kx + 1; a++)
                for (let c = kz - 1; c <= kz + 1; c++) {
                    const L = gitter.get(zelle(a, c));
                    if (L)
                        for (let i = 0; i < L.length; i += 4)
                            if (L[i + 2] !== o && (L[i + 3] || rang.get(L[i + 2]) < rang.get(o)) && (L[i] - q.x) ** 2 + (L[i + 1] - q.z) ** 2 < RM * RM) return true; // prettier-ignore
                }
            return false;
        };
        // DIE SCHEIBE EINES GERÜCKTEN (Gebot 7: die Kosten an der Änderung): sein Ort ist der erste Punkt seiner Suche vom
        // Ursprung, der alle Proben hält — er wechselt nur, wenn eine Probe in der Scheibe, die seine Suche ging (`_standR`, der
        // Radius bis zum Fund, eine erfolglose Stufe ganz, dazu `raumM`), einen früheren Punkt frei gibt oder seinen Ort sperrt:
        // ein Stand verlässt einen Ort in ihr (der Raum wird frei), einer tritt näher als `raumM` an ihn (ein neuer Ort sperrt nur,
        // früher Gescheitertes bleibt gescheitert), eine Hülle wechselt in ihr oder auf dem Strich zu seinem Knoten (`trifft`).
        // Dann ist er `_standSchmutz`, und nur dann urteilt ihn die Folge eines Rückens neu — bis hier ging nach jedem Rücken jeder
        // gerückte Stand seine ganze Suche erneut (an der Stadt 105–261 Suchen in EINEM Takt, gehend 0,7–2,6 s, Radeon headless)
        const scheibe = (p) => (Number.isFinite(p._standR) ? p._standR : Infinity) + RM;
        const inScheibe = (p, x, z) => (x - p.ur.x) ** 2 + (z - p.ur.z) ** 2 <= scheibe(p) ** 2;
        // DIE STÄNDE, DIE GINGEN ODER KAMEN (`standSatz`, der Satz des letzten Gangs): wessen Platz der volle Platz nimmt
        // (`_bewohnerOhneStand`), dessen Stand fällt aus der Reihe — er gibt seinen Raum frei wie einer, der rückt; einer, der
        // kam, sperrt nur, wem er näher als `raumM` steht. Ohne Satz (der erste Gang) urteilt jeder gerückte neu.
        const vorher = S.standSatz;
        S.standSatz = staende;
        const wechsel = [];
        if (vorher) {
            const merke = (p, ging) => {
                const u = p.ur || p;
                wechsel.push(u.x, u.z, ging);
                if (weg(p)) wechsel.push(p.x, p.z, ging);
            };
            for (const p of vorher) if (!staende.has(p)) merke(p, true);
            for (const p of staende) if (!vorher.has(p)) merke(p, false);
        }
        if (trifft || wechsel.length || !vorher || grundNeu)
            for (const p of staende) {
                if (!haengt(p) || p._standSchmutz === true) continue;
                const R = scheibe(p);
                const K = p._standKnoten;
                let schmutz =
                    !vorher ||
                    grundNeu ||
                    (trifft &&
                        (trifft({ x: p.ur.x - R, z: p.ur.z - R }, { x: p.ur.x + R, z: p.ur.z + R }) ||
                            (K && trifft(p, K))));
                for (let i = 0; !schmutz && i < wechsel.length; i += 3)
                    schmutz = wechsel[i + 2]
                        ? inScheibe(p, wechsel[i], wechsel[i + 1])
                        : (p.x - wechsel[i]) ** 2 + (p.z - wechsel[i + 1]) ** 2 < RM * RM;
                if (schmutz) p._standSchmutz = true;
            }
        for (const o of staende) {
            S.listeRest--;
            // DER PLATZ AN DER TAFEL RÜCKT NIE (tag-der-bewohner): sein Ort ist der der Tafel (koerper `tafelnAmPlatz`), die Bank sein
            // Tritt, die Platte eine Spanne vor seiner Kapsel — ein Ausweg setzte ihn vom Tisch fort
            if (o.sitz === true) continue;
            const ur = o.ur || (o.ur = { x: o.x, z: o.z, blick: o.blick });
            const urK = o.tuerKnoten || null; // der Knoten seiner Geburt als Ort (`_bewohnerListe`, `tuerKnoten`)
            if (!grundNeu && trifft && !trifft(o, o) && !trifft(ur, ur) && !(urK && trifft(ur, urK)) && !(haengt(o) && o._standSchmutz !== false)) continue; // prettier-ignore
            if (!gitter) {
                gitter = new Map();
                for (const p of staende) {
                    const u = p.ur || p;
                    legen(u.x, u.z, p, true);
                    if (weg(p)) legen(p.x, p.z, p, false);
                }
                // DER PUNKT VOR JEDER TÜR UND DER EINGANG BLEIBEN FREI, auch dem gerückten (`_bewohnerListe`: über sie geht jeder hinein
                // und hinaus) — sie liegen im Raster wie ein Stand ohne Eigner. Bis w28-stadt-grammatik hielt der Raum nur die Stände: an der
                // Stadt rückten fünf näher als `raumM` an den Punkt vor einer Tür, der Stand 721,8/408,6 eines Gasts 0,5 m neben den vor
                // wohnhaus #91693 — wer um 22 Uhr heimkam, blieb 1,4 m vor seiner Tür (3 Steckenbleiber, gate:kreatur-takt bewohner).
                for (const v of new Set(S.liste.flatMap((b) => [b.orte.vor, b.orte.ein])))
                    if (v) legen(v.x, v.z, v, true);
            }
            const raum = raumVon(o);
            // das Gesetz seiner Art gilt auch dem gerückten (`gilt`, `_bewohnerListe`: der Stand am Platz bleibt am Platz);
            // `R` misst die Scheibe, die seine Suche ging
            let R = 0;
            const realm = this;
            const amTuer = o.tuerVor ? (q, k) => realm._bewohnerAnTuer(G, o, q, k) : null;
            const neu = function* (rand, frei, weit = BW.auswegM, gesetz = o.gilt) {
                const p = yield* realm._bewohnerAuswegGang(
                    N,
                    { x: ur.x, z: ur.z },
                    true,
                    raum,
                    rand,
                    (q) => (!frei || frei(q)) && !realm._standLippe(q.x, q.z, G),
                    weit,
                    gesetz,
                    amTuer
                );
                R = Math.max(R, p ? Math.hypot(p.x - ur.x, p.z - ur.z) : weit);
                return p;
            };
            // (sein Knoten als Ort: der Anschluss, den die Suche am Netz N fand, `N.anschluss`)
            const gemerkt = (q) => {
                const m = q && N.anschluss && N.anschluss.get(q);
                Object.assign(o, { _standR: R, _standKnoten: m && m.k >= 0 ? N.knoten[m.k] : undefined, _standSchmutz: false }); // prettier-ignore
            };
            // DER STAND WEICHT DER SPUR (Leiter mensch.netz.verkehr): wer stundenlang steht, steht nie in der Spur eines Wagens
            // (`_verkehrAufSpur`) — er sucht den nächsten Ort, der sein Gesetz UND den Raum zu jedem Stand hält: erst die Gasse
            // daneben (`spurAuswegM`, die Lücke zwischen zwei Häusern), dann so weit sein Gesetz reicht (`gesetzAuswegM`, der
            // Platz endet am Ring ohne einen Punkt seines Gesetzes), dann wie bei seiner Geburt auch in der Gasse (`art`: am
            // Genesis-Ort trug der Platz neben der Trasse am Rand der Gassen keinen freien Punkt mehr — 771 Punkte mit Raum, alle
            // im Grundriss eines Hauses, markt #431794). Trägt keiner, bietet der Plan zu wenig Platz: laut und beim Namen
            // (`standOhneOrt`), und wer an ihm stand, geht seinen Tag ohne ihn (`_bewohnerOhneStand`) — nur ein Stand vor der
            // eigenen Tür steht dann, wo er stand (der Wagen hält vor ihm, und er macht Platz, `_verkehrFolge`). Bis hier
            // gab er nach den 15 m erst das Gesetz, dann den Raum zu den gerückten auf (w4-genesis-ort-wirt9): am Genesis-Ort stand
            // der Platz-Stand fahrer #45665 jenseits des Platzes und drei Stände bei −47/−173 näher als `raumM`, zwei auf einem Punkt
            const frei = S.verkehr ? (p) => !this._verkehrAufSpur(S, p.x, p.z) : null;
            // DER STAND BLEIBT DIESSEITS DER FAHRBAHN: wer vor einer Tür steht (`anker`, der Ring vor ihr), steht auf ihrer Seite —
            // der Weg von ihr zu ihm quert die Fahrbahn nicht (`_verkehrFahrbahnM`); sonst rückt er wie aus der Spur auf den
            // nächsten Ort diesseits, und erst wo keiner trägt, bleibt er, wo er stand. Bis heim2-w13-verkehr-heil stand er, wo der
            // Ring ihn fand, auch jenseits der Trasse: die sechs Leute des Hauses 7:1 der Metropole gingen zwischen Tür und Stand
            // über die Fahrbahn (stadt-voll 23 Uhr: rund 390 von 704 Proben auf ihr, der Anteil 5,27 %)
            const dies = frei && o.anker ? (p) => frei(p) && !this._verkehrFahrbahnM(S, o.anker, [p], 0) : frei;
            // DER URSPRUNG HÄLT DAS GESETZ DER TÜR (`_bewohnerAnTuer`) WIE DER GERÜCKTE: tritt eine Hülle auf den Strich zu seinem Knoten
            // (der Wald-Takt, die Stufen der Häuser), hängt er über den nächsten frei erreichten nahe seiner Tür am Netz — sonst steht
            // er dort wie in einer Wand und rückt nach demselben Gesetz. Bis hier fragte die Wache am Ursprung nur seinen Punkt: an
            // der Stadt dorf 7 30 standen nach den Proben davor zwei Stände an haus#134516 16,7 m Luft, 182 m über das Netz
            // (gate:kreatur-takt zielplan, die Liste nach dem Tag; die Probe allein grün)
            // (−1: kein Knoten frei — der Rufer liest es ausdrücklich, die Frage meldet keinen Bruch)
            const urA = urK && this._bewohnerWand(ur, urK) ? this._bewohnerAnschluss(N, { x: ur.x, z: ur.z }) : null;
            const tuerFern = urA !== null && !(urA >= 0 && amTuer(ur, urA));
            const wand = tuerFern || this._bewohnerWand(ur, ur, true, BW.standRandM) || this._standLippe(ur.x, ur.z, G);
            const dort = !wand && (!frei || frei(ur));
            let q =
                dort && (dies === frei || dies(ur))
                    ? ur
                    : (dies !== frei && (yield* neu(BW.standRandM, dies, BW.spurAuswegM))) ||
                      (dort
                          ? ur
                          : frei &&
                            ((yield* neu(BW.standRandM, frei, BW.spurAuswegM)) ||
                                (yield* neu(0, frei, BW.spurAuswegM)) ||
                                (yield* neu(0, frei, BW.gesetzAuswegM)) ||
                                (o.gilt !== o.art && (yield* neu(0, frei, BW.gesetzAuswegM, o.art)))));
            if (!frei || q) ohneOrt.delete(o);
            else {
                const v = voll.get(o.gesetz || o) || { n: 0, neu: 0, x: ur.x, z: ur.z };
                voll.set(o.gesetz || o, v);
                v.n++;
                if (!ohneOrt.has(o)) v.neu++;
                ohneOrt.add(o);
                // (der gefallene ist kein Stand mehr — die Zeile seines Platzes zählt ihn, das Buch hält nur, wer ohne Ort weiter steht)
                if (this._bewohnerOhneStand(S, o)) {
                    ohneOrt.delete(o);
                    gemerkt(null);
                    yield;
                    continue;
                }
            }
            if (!q)
                q = !wand
                    ? ur
                    : (yield* neu(BW.standRandM)) || (!this._bewohnerWand(ur, ur, true) ? ur : yield* neu(0));
            gemerkt(q);
            if (!q)
                this._bruchMelden(
                    `BEWOHNER: der Stand ${ur.x.toFixed(1)}/${ur.z.toFixed(1)} steht in einer Hülle, kein Ausweg`
                );
            else if (q.x !== o.x || q.z !== o.z) {
                // das Raster folgt ihm (der alte Ort fällt, wenn er gerückt war; der neue steht, wenn er nicht der Ursprung ist),
                // und jeder spätere gerückte urteilt in der Folge neu, in dessen Scheibe der alte liegt oder dessen Ort der neue sperrt
                const alt = weg(o) ? [o.x, o.z] : null;
                if (alt) heben(alt[0], alt[1], o);
                const hin = q.x !== ur.x || q.z !== ur.z;
                if (hin) legen(q.x, q.z, o, false);
                for (const p of staende)
                    if (rang.get(p) > rang.get(o) && haengt(p) && p._standSchmutz === false)
                        if (
                            (alt && inScheibe(p, alt[0], alt[1])) ||
                            (hin && (p.x - q.x) ** 2 + (p.z - q.z) ** 2 < RM * RM)
                        )
                            p._standSchmutz = true;
                // sein Blick dreht um den Punkt, auf den er sieht (`anker`), wie der Stand um ihn rückte
                const A = o.anker;
                Object.assign(o, {
                    x: q.x,
                    z: q.z,
                    blick:
                        A && Number.isFinite(ur.blick)
                            ? ur.blick + Math.atan2(q.x - A.x, q.z - A.z) - Math.atan2(ur.x - A.x, ur.z - A.z)
                            : o.blick,
                    _direkt: null,
                    _wegeStand: undefined,
                });
                for (const b of S.liste)
                    if (b.leib && !b.drinnen && (b.ziel === o || b.stand === o)) {
                        Object.assign(b, { weg: null, wegRestAb: null, wi: null, stand: null, wegRest: null });
                        if (b.ziel === o) b.da = false;
                    }
            }
            yield;
        }
        for (const v of voll.values())
            if (v.neu)
                this._bruchMelden(
                    `BEWOHNER: der Platz bei ${v.x.toFixed(0)}/${v.z.toFixed(0)} trägt ${v.n} Stände neben der Spur nicht — der Plan bietet zu wenig Platz`
                );
        S.listeRest = 0;
    }

    // DIE PLÄTZE IM SCHIFF (mensch.kultur.glaube S1, koerper `schiffPlaetze` · `_tagesGottesdienst`): je Ort des Plans, der Andacht
    // bietet (koerper `tagesOrte` bietet.andacht — Kirche, Kapelle, Tempel), seine Plätze in den Reihen seines Baus: von der Tür
    // (ihr Punkt und ihre Richtung, `tuerVon`) so tief und so breit, wie der Grundriss (`sl.obb`) reicht, jeder zum Altar gewandt;
    // jeder Mensch der Liste bekommt den freien Platz im Bau nahe seiner Tür (`orte.kultbau`, sein Weg geht durch die Tür,
    // `durch`) und seine Messe (`messe`: ist das Schiff in der ersten voll, die nächste der Folge, koerper
    // TAGES_GESETZ.gottesdienst.messen) — so viele, wie Reihen × Messen tragen; wer keinen hat, geht am Festtag nicht (der Kern liest
    // `orte.kultbau`). Bis hier stand an keinem Tag ein Mensch im Kultbau: die Andacht des Abends steht vor dem Portal, die
    // Station las im Schiff 0. (Die Kirche der Stadt „dorf s 300“ trägt 192–312 Plätze für 1 352–1 420 Leute, node.)
    _kultbauPlaetze(S, liste, orte, tuerVon) {
        const KC = window.__koerperCore;
        if (typeof KC.schiffPlaetze !== "function") return AnazhRealm._kernPflichtBruch("koerper:schiffPlaetze");
        const bauten = [];
        for (const o of orte) {
            const T =
                o.bietet && o.bietet.andacht > 0 && o.art !== "platz" && o.art !== "feld" ? tuerVon.get(o.slot) : null;
            const B = T && T.sl.obb;
            if (!B) continue;
            const [c, sn] = [Math.cos(B.phi || 0), Math.sin(B.phi || 0)];
            const drin = (x, z) => {
                const [dx, dz] = [x - S.ox - B.cx, z - S.oz - B.cz];
                return Math.abs(dx * c - dz * sn) <= B.ex && Math.abs(dx * sn + dz * c) <= B.ez;
            };
            // (die Tiefe auf der Achse der Tür hinein, die halbe Breite quer in ihrer Mitte — je 0,25 m, bis der Grundriss endet)
            const strahl = (x, z, dx, dz) => {
                let t = 0;
                while (t < 400 && drin(x + dx * (t + 0.25), z + dz * (t + 0.25))) t += 0.25;
                return t;
            };
            const tief = strahl(T.tx, T.tz, -T.ux, -T.uz);
            const [mx, mz] = [T.tx - (T.ux * tief) / 2, T.tz - (T.uz * tief) / 2];
            const halb = Math.min(strahl(mx, mz, -T.uz, T.ux), strahl(mx, mz, T.uz, -T.ux));
            const tuer = { x: T.tx, z: T.tz };
            const durch = [
                { x: T.tx + T.ux * AnazhRealm.BEWOHNER.vorM, z: T.tz + T.uz * AnazhRealm.BEWOHNER.vorM },
                tuer,
            ];
            const blick = Math.atan2(-T.ux, -T.uz);
            const plaetze = KC.schiffPlaetze(tief, halb).map((p) => ({ x: T.tx - T.ux * p.tief - T.uz * p.quer, z: T.tz - T.uz * p.tief + T.ux * p.quer, blick, anker: tuer, durch })); // prettier-ignore
            if (plaetze.length) bauten.push({ tuer, plaetze, k: 0, n: plaetze.length * KC.TAGES_GESETZ.gottesdienst.messen.length }); // prettier-ignore
        }
        if (!bauten.length) return;
        const fern = (b, K) => Math.hypot(b.orte.tuer.x - K.tuer.x, b.orte.tuer.z - K.tuer.z);
        const nah = (b) => Math.min(...bauten.map((K) => fern(b, K)));
        for (const b of liste.slice().sort((p, q) => nah(p) - nah(q))) {
            const K = bauten.filter((K) => K.k < K.n).sort((P, Q) => fern(b, P) - fern(b, Q))[0];
            b.orte.kultbau = K ? Object.assign({ messe: Math.floor(K.k / K.plaetze.length) }, K.plaetze[K.k++ % K.plaetze.length]) : null; // prettier-ignore
        }
    }

    // DIE SPUREN DES PLANS (`_bewohnerListe` frei): das Raster der Spuren jeder freien Strecke des Netzes der Wagen (fachwerk
    // `verkehrsBoden`, `plan.verkehr`) in der Form, die `_verkehrAufSpur` liest (je Zelle `rasterM` die Stücke a, b und ihr
    // Ausscheren 0) — die Liste fragt das EINE Gesetz der Fahrbahn, bevor der Verkehr der Stadt steht (`_verkehrAnlegen` baut
    // danach dasselbe samt Abbiegern und Wenden, die Wache der Stände rückt den Rest). Ein Plan ohne Netz: null. Gemerkt je Plan.
    _bewohnerSpurDesPlans(plan) {
        const M = this._spurDesPlansMerk || (this._spurDesPlansMerk = new WeakMap());
        if (M.has(plan)) return M.get(plan);
        const N = plan && plan.verkehr;
        const st = N && Array.isArray(N.strecken) ? N.strecken.filter((s) => s.frei) : [];
        let S = null;
        if (st.length) {
            const [R, Z] = [AnazhRealm.BEWOHNER.rasterM, new Map()];
            const rand = globalThis.__fachwerkCore.VERKEHR_GESETZ.halbM + AnazhRealm.PLAYER_WALL_RADIUS + AnazhRealm.VERKEHR.spurRandM; // prettier-ignore
            for (const s of st)
                for (const P of s.spur)
                    for (let i = 1; i < P.length; i++) {
                        const [a, b] = [P[i - 1], P[i]];
                        const [i0, i1] = [Math.floor((Math.min(a.x, b.x) - rand) / R), Math.floor((Math.max(a.x, b.x) + rand) / R)]; // prettier-ignore
                        const [j0, j1] = [Math.floor((Math.min(a.z, b.z) - rand) / R), Math.floor((Math.max(a.z, b.z) + rand) / R)]; // prettier-ignore
                        for (let ix = i0; ix <= i1; ix++)
                            for (let iz = j0; iz <= j1; iz++) {
                                const k = ix * 2097152 + iz;
                                (Z.get(k) || (Z.set(k, []), Z.get(k))).push(a.x, a.z, b.x, b.z, 0);
                            }
                    }
            S = { verkehr: { spurRaster: Z } };
        }
        M.set(plan, S);
        return S;
    }

    // DER VOLLE ORT (`_bewohnerStandPruefen`): wessen Stand an einem Ort seiner Bindung — am Platz, am Werk, am Tisch, am Abend,
    // beim Besuch — der Plan neben der Spur nicht trägt, geht seinen Tag ohne ihn: koerper-core `tagesPlan` liest je Ort
    // `|| heim` (er bleibt zu dessen Stunden vor seiner Tür); wer dort stand oder hinging, geht neu. Die Kreatur-Linse nennt
    // den Platz „ohne Platz". Nur der Stand vor der eigenen Tür (`heim`) bleibt, und einer, der niemandes ist (false). Bis
    // w28-ziel-plan fiel nur der Platz: ein Werk-Stand in der Wende eines Wagens blieb stehen, der Wagen 8 der Metropole
    // berührte um 10 Uhr zwei Stehende 156-mal und erreichte kein Ziel (gate:fahr-leben --verkehr).
    // Bis hier rückte der Stand ohne sein Gesetz und ohne den Raum (w4-genesis-ort-wirt9): an der Metropole (stadt-voll) trägt
    // der Platz neben der Trasse 87 seiner Stände nicht (je ~810 Punkte mit Raum, alle im Grundriss eines Hauses)
    _bewohnerOhneStand(S, o) {
        const K = AnazhRealm.BEWOHNER.staende;
        if (S.liste.some((b) => b.orte.heim === o) || !S.liste.some((b) => K.some((k) => b.orte[k] === o)))
            return false;
        for (const b of S.liste) {
            for (const k of K) if (b.orte[k] === o) b.orte[k] = null;
            if (b.leib && !b.drinnen && (b.ziel === o || b.stand === o)) {
                if (b.ziel === o) b.da = false;
                Object.assign(b, { weg: null, wegRestAb: null, wi: null, stand: null, wegRest: null });
            }
        }
        return true;
    }

    // DER BAUM der kürzesten Wege ab einem Knoten — der Plan der Ziel-Kette (tetrapoda `wegBaum`: der Kern rechnet, der Wirt
    // reicht die Wand je Kante, `_bewohnerKante`), je Start-Knoten einmal gerechnet, gemerkt. Bis w28-ziel-plan rechnete der
    // Stamm den Dijkstra selbst.
    _bewohnerBaum(N, a) {
        let vor = N.baeume.get(a);
        if (!vor) {
            vor = globalThis.__tetrapodaCore.wegBaum(N.knoten.length, N.kanten, a, (i, j) =>
                this._bewohnerKante(N, i, j)
            );
            N.baeume.set(a, vor);
        }
        return vor;
    }

    // DER ORT WÄCHST, SEINE LEUTE BLEIBEN (w28-leute-funktion): wechselt der Plan einer Siedlung, deren Liste lebt (`_ortNeuPlanen`:
    // das Wachstum am neuen Jahr, die Trasse, der Wiederaufbau), geht sie nicht — sie lebt weiter, bis die Liste des neuen Plans
    // steht (`folge`: dasselbe Werk, `_bewohnerListeWerk`, neben ihr, nah zuerst unter der EINEN Frist, sobald die Häuser des Zugs
    // stehen); dann zieht die Siedlung in EINEM Takt um (`_bewohnerZiehtUm`). Die Liste ist die Funktion des Plans: das Haus behält
    // im Wachstum seine Nummer (fachwerk `chronikJahr`: das Haus i ist gegründet, wenn der Ort i+1 Häuser zählt — die neuen hinten),
    // und der Bewohner ist `<Same des Plans>:<Nummer>:<k>` — gleiches Haus, gleiche Leute. Was die Welt bis dahin trägt, sind die
    // Leute des alten Plans: kein Werk zählt offen (`_weltOffen` leute zählt die Folge nicht), kein Leib geht. Bis hier ging die
    // ganze Liste mit jedem Wechsel (`_bewohnerFort`, zweimal je Wachstum: am Tausch und am Ende des Zugs) und kam als Werk neu —
    // an der Stadt (1 356 Köpfe) zählte `leute` 1 + 2 × Köpfe, je `SIEDLUNG_WACHS.taktS` von vorn: die Schlange KREISTE (Meister-
    // Welt 4.12.: 2 882 → 1 843 → 2 865 → 2 359 → 5 735 bei stehendem Spieler). Lebt keine Liste, geht das Werk wie bisher neu.
    _bewohnerUmzug(S) {
        delete S.werkBruch; // (ein neuer Plan: das Werk, das am alten warf, rechnet neu)
        if (S.lebt && S.liste) {
            if (S.folge) this._bewohnerFort(S.folge); // ein neuer Wechsel: die Folge rechnet am neuen Plan von vorn
            [S.folge, S.umzug] = [null, true];
            return;
        }
        if (S.liste || S.listeWerk) this._bewohnerFort(S);
        S.netz = S.netzGrund = null; // (das Netz des Plans fällt mit ihm; die lebende Liste geht ihre Wege auf dem alten bis zum Umzug)
    }
    // DIE HÄUSER WACHSEN NOCH: der Zug ihres Orts baut (`_autoSettlementQueue`) oder der Ort wächst (`_ortWachsHaeuser`). Der Zug,
    // der am Spieler wartet und beiseite trat (`_dorfZugWartet`: JEDES offene Los trägt den Spieler in seinem Grund, alle anderen
    // hob er schon), hält die Liste NICHT — der Ort, in dem der Spieler steht, ist der Ort, den er sieht. Bis hier hielt er sie:
    // am Dorf Nami (OMEN 5.12., 13 m vom Spieler) stand kein Bewohner, und kein Feld der Welt nannte es.
    _bewohnerHaeuserWachsen(S) {
        const q = this._autoSettlementQueue;
        return !!((q && q.cellKey === S.key) || (this._ortWachsHaeuser && this._ortWachsHaeuser.has(S.key)));
    }
    _bewohnerZugWartend(S) {
        const W = this._dorfZugWartend;
        return (W && W.welt === this.state && W.get(S.key)) || null;
    }
    // DER ZUSTAND „WARTET“ (OFFEN, nie ein Bruch): beginnt die Liste, während der Zug ihres Orts am Spieler wartet, leben die Leute
    // der stehenden Häuser, und die Siedlung sagt EINMAL, welche Lose warten und warum (`S.zugWartet`, der Takt liest ihn: baute der
    // Zug sie, kommt ihr Volk als Folge, `_bewohnerUmzug`)
    _bewohnerZugWartet(S) {
        const q = this._bewohnerZugWartend(S);
        if (!q || !q.plan) return void (S.zugWartet = null);
        const offen = q.plan.slots.length - q.idx;
        const sl = q.plan.slots[q.reihe[q.idx]] || {};
        S.zugWartet = `${offen} Los${offen === 1 ? "" : "e"} (${sl.rolle || sl.kultur || "?"} #${sl.seed >>> 0} …) warten, bis der Spieler aus ihrem Grund geht — ihre Leute kommen mit ihnen`; // prettier-ignore
        this.log(
            `BEWOHNER: „${(S.plan && S.plan.name) || S.key}“ lebt in den stehenden Häusern; ${S.zugWartet}`,
            "INFO"
        );
    }
    _bewohnerFolgeBeginnt(S) {
        if (this._bewohnerHaeuserWachsen(S)) return;
        const N = { key: S.key, plan: S.plan, ox: S.ox, oz: S.oz, liste: null, gestalten: null, wirt: S.wirt, netz: null, netzGrund: null, vor: S }; // prettier-ignore
        if (!this._bewohnerHuellenDa(N)) return; // die Häuser des Zugs stehen erst mit ihrer Hülle
        N.listeWerk = this._gang("bewohnerFolge " + N.key, () => this._bewohnerListeWerk(N));
        S.folge = N;
    }
    // DER UMZUG (in EINEM Takt): die alte Liste geht (`_bewohnerFort`), die Siedlung trägt die neue — ihr Eintrag bleibt derselbe
    // (wer ihn hält, hält ihn weiter), seine Felder sind die der Folge, jeder Bewohner wohnt in ihm (`sied`). Geboren wird im Takt,
    // wen der Blick trägt (`_bewohnerBraucht`).
    _bewohnerZiehtUm(S, N) {
        if (S.folge !== N || (this._bewohnerSiedlungen && this._bewohnerSiedlungen.get(S.key) !== S)) return this._bewohnerFort(N); // prettier-ignore
        S.folge = null;
        this._bewohnerFort(S);
        delete N.vor;
        for (const k of Object.keys(N)) S[k] = N[k];
        for (const b of S.liste) b.sied = S;
        S.umzug = false;
    }

    // DIE BEWOHNER GEHEN (die Siedlung fern, die Welt wechselt): jeder Leib verlässt Feld und Szene über die EINEN Abschiede
    // (`_kreaturZiegelTod`, `_disposeSoulGroup`), die Vorlagen der Gestalten verlieren `fest` — das Memo räumt sie, sobald kein
    // Leib sie hält. Die Liste fällt mit: kehrt der Spieler zurück, entsteht sie neu aus dem Plan (dieselbe Funktion).
    _bewohnerFort(S) {
        this._bewohnerOffenMemo = null; // (`_bewohnerBlickOffen` zählt neu)
        if (S.folge) this._bewohnerFort(S.folge); // die Liste, die neben ihr rechnete, geht mit (`_bewohnerUmzug`)
        S.folge = null;
        this._verkehrFort(S); // die Wagen gehen mit (ihre Fahrer sind Leiber der Liste)
        this._bestandFort(S); // die Kisten der Stände gehen mit
        S.leibOffen = 0; // (die Nah-Wahl geht mit: kein Leib, auf den die Welt wartet)
        S.huellenOffen = 0; // (die Liste, die auf Hüllen wartete, geht mit)
        for (const b of S.liste || []) {
            if (b.tonZeilen) this._tonZeileFrei(b.tonZeilen[0]); // die Palette des Kopfs geht mit ihm (mensch.K4)
            b.tonZeilen = null;
            const g = b.leib;
            if (!g) continue;
            this._kreaturZiegelTod(g);
            if (g.parent) g.parent.remove(g);
            this._disposeSoulGroup(g);
        }
        const memo = AnazhRealm._tierOfenMemo;
        if (S.satz) this._gangSatzAbschied(S.satz);
        for (const G of [...(S.gestalten || []), ...(S.raeume || [])]) {
            this._tonZeileFrei(G.tonZeile);
            for (const key of G.keys) {
                const v = memo && memo.get(key);
                if (v && v.__ofen) v.__ofen.fest = false;
            }
        }
        if (S.wache && this._blockerWachen) this._blockerWachen.delete(S.wache);
        // der Zweikampf ihrer Wache geht mit (`_hiebe`): bis werk-am-ort-2 endete er nach dem Abschied und rief das Ziel des
        // Bewohners in der geräumten Siedlung (Kreatur-Linse schreck → begegnung: loop-wurf in `_bewohnerStrecke`, S.wache fehlt)
        if (this._hiebe) for (const [b, F] of this._hiebe) if (F.S === S) this._hiebe.delete(b);
        // DIE FERNE SIEDLUNG IST IHR PLAN (heap-register, „der Speicher folgt dem Blick“): ihr Eintrag behält GENAU das Gedächtnis
        // der Siedlung (`BEWOHNER_ERINNERUNG`: Schlüssel, Plan, Ursprung und der Grund ihres Netzes, den die Wege zu den Nachbarn
        // auch fern lesen) — jedes andere Feld ist eine Funktion der Liste, und der Takt legt es neu, sobald sie wiederkehrt
        // (`_tickBewohner`: Liste, Gestalten, Wache, Uhr und Takt der Köpfe; die Netze, Stände und Samen lazy). Bis hier nullte der
        // Abschied seine Felder einzeln, und jedes neue entkam ihm: siedlung-heap nahm fünf Takt-Felder, `backt` (die Köpfe, an
        // denen gebacken wird) hielt weiter jede ferne Siedlung samt Leib (Radeon, Wegenetz-Fahrt: `_bewohnerSiedlungen.backt[]`
        // 28,9 MB nach GC). Die Klasse fällt am Register, nie Feld für Feld.
        for (const k of Object.keys(S)) if (!AnazhRealm.BEWOHNER_ERINNERUNG.includes(k)) delete S[k];
        [S.liste, S.gestalten] = [null, null];
        // … und die Arbeits-Puffer des Takts (das Register `BEWOHNER_TAKT_PUFFER`, die Wahl in `_bewohnerNbZahl`): vor jedem
        // Lesen neu geschrieben, ihr Rest hielt die Köpfe der zuletzt getakteten Siedlung
        for (const k of AnazhRealm.BEWOHNER_TAKT_PUFFER) if (this[k]) this[k].length = 0;
        if (this._bewohnerNbZahl) this._bewohnerNbZahl.geachtet.length = this._bewohnerNbZahl.naechste.length = 0;
        this._ofenMemoRaeumen();
    }
    _bewohnerFortAlle() {
        if (this._bewohnerSiedlungen) for (const S of this._bewohnerSiedlungen.values()) this._bewohnerFort(S);
    }

    // DER HEISSE TAUSCH DES KÖRPER-BUCHS AN DEN LEUTEN (heiss-tausch-1, `KERN_TAUSCH.koerper`): die Bewohner behalten Identität, Ort,
    // Plan und Weg — neu gelesen wird NUR, was das Buch an ihnen erzeugt: die Dials ihrer Gestalten und des Leib-Raums (ihre Vorlagen im
    // Faden, nah zuerst: `_bewohnerVorlagen`), dann im Takt (`_bewohnerKoerperNeu`) Maß, Bein und Tempo, Satz und Lagen und die Leiber
    // der Nah-Wahl. Keine Geburt, kein Abschied der Liste. Bis Kopf 1 ging die Stadt und kam neu (`_bewohnerFortAlle`): Radeon
    // stadt-voll 74,3 s, die Ableitung kostete die Größe der Welt statt der Änderung (Gebot 7).
    // DIE LEUTE BLEIBEN, WO IHRE GESTALT BLEIBT (umbau2 9.12., Schlange A3; DENKWEISE Satz 8): was ein Kopf hält, ist das Gedächtnis einer
    // Funktion, und sein Schlüssel trägt jede Eingabe (`ableitungsSchluessel`): die Gestalt einer Siedlung — die Schlüssel ihrer Vorlagen
    // aus dem neuen Buch und die Fassung jedes Glieds, aus dem ein Gießer gießt (`urteil.giesser`, `_kernGiesser`) —, der Leib eines Kopfs
    // — was sein Bau liest (`BEWOHNER_LEIB_EINGANG`) —, seine Zahlen — die Fassung jedes Glieds, das das Buch exportiert. Bleibt die Gestalt,
    // stehen die Leiber: die Dials, die Paletten (dieselbe Zeile der Ton-Tafel), das Genom jedes Kopfs (`_bewohnerGenome`), Maß, Bein und
    // Tempo (`_bewohnerLeibZahlen`) und die Zeilen des Satzes leiten sich am Ort aus dem neuen Buch ab; neu gebaut wird nur der Leib, dessen
    // eigener Schlüssel anders ist. Bis hier ging jeder Leib jeder Siedlung mit jedem Tausch des Buchs (`koerperNeu`), auch für eine
    // Zahl des Tempos. Ohne Gießer-Urteil (der Heil-Pfad) gießt die Siedlung neu wie bisher — die Antwort nennt es
    _bewohnerKoerperAlle(id = "koerper", urteil = null) {
        const g = urteil && urteil.giesser;
        const kc = window.__koerperCore;
        const uhr = {
            t0: performance.now(),
            buch: 0,
            stamm: 0,
            huelle: 0,
            huellen: 0,
            anders: "",
            gestalten: 0,
            reihe: 0,
        }; // (die Scheiben des Lesers im Tausch-Bild, beim Namen)
        const S_ = (e, vor) => AnazhRealm.ableitungsSchluessel(e, AnazhRealm.giesserFassungen(id, g, vor));
        const E = AnazhRealm.BEWOHNER_LEIB_EINGANG.schluessel;
        const leibEin = (b) => Object.fromEntries(E.map((k) => [k, b[k]]));
        const zahlen = (vor) => AnazhRealm.ableitungsSchluessel({}, (g ? g.exportiert : []).map((n) => [n, vor ? g.vor(n) : AnazhRealm.gliedFassung(id, n)])); // prettier-ignore
        // DIE GEDÄCHTNISSE DER LEUTE LESEN IHRE GLIEDER (platz4, `BEWOHNER_GEDAECHTNIS`): je Gedächtnis die Glieder des Buchs, die seine
        // Wurzeln rufen — aus dem Text, den der Tausch legte, gemerkt zum Stand des Buchs (`gliedStand`); ohne Text keine Hülle, dann
        // trifft der Tausch jedes (der Schlüssel ist der Stand, `gedaechtnisSchluessel`). Gelesen einmal je Tausch, nie im Takt
        const tx = this._buchTexte && this._buchTexte.get("koerper-core.js");
        let huellen = null;
        if (id === "koerper" && tx != null) {
            const ex = AnazhRealm.exportGlieder(AnazhRealm._buchGlieder(tx).rumpf, kc);
            uhr.buch = performance.now() - uhr.t0;
            const text = AnazhRealm.stammTextLeser(AnazhRealm._stammTexte());
            // (die Namen der Hülle sind selbst ein Gedächtnis: ihr Schlüssel sind NUR die Texte der Methoden, die sie las — ein Tausch des
            // Körper-Buchs, auch mit neuem Export, schneidet die gemerkten Namen mit seinen Exporten in Millisekunden, statt 126 ms die Rufe
            // zu suchen, OMEN 9.12.; bis 11.12. trug der Schlüssel die Exporte mit, und der Tausch mit neuem Export lief die Hülle ganz)
            uhr.stamm = performance.now() - uhr.t0 - uhr.buch;
            const M = AnazhRealm._bewohnerHuellenMemo;
            uhr.anders = !M ? "kein Gedächtnis" : !M.namen ? "alte Form" : ([...M.gelesen].find(([k, t]) => text(k) !== t) || [""])[0]; // prettier-ignore
            // (gefüllt im Leerlauf ab der ersten Siedlung, `_bewohnerHuellenVorab`; kalt läuft hier nur, wer vor dem Leerlauf tauschte)
            const V = this._huellenVorab;
            uhr.vorab = V ? (V.fertig ? `vorab ${V.scheiben} Scheiben ≤ ${Math.round(V.max * 10) / 10} ms, Stamm ${Math.round(V.stamm * 10) / 10} ms` : `vorab offen nach ${V.scheiben} Scheiben`) : "ohne Vorab"; // prettier-ignore
            this._huellenVorab = V && V.fertig ? V : null;
            const H =
                M && M.namen && !uhr.anders ? M : ((L) => (L.schritt(), L.H))(AnazhRealm.bewohnerHuellenLauf(text));
            AnazhRealm._bewohnerHuellenMemo = H;
            uhr.huelle = performance.now() - uhr.t0 - uhr.buch - uhr.stamm;
            huellen = Object.fromEntries(
                Object.entries(H.namen).map(([n, N]) => [n, AnazhRealm.gedaechtnisSchnitt(N, ex)])
            );
        }
        AnazhRealm._bewohnerGedaechtnisR = huellen ? { stand: AnazhRealm.gliedStand(id), huellen } : null;
        for (const z of AnazhRealm._bewohnerGedaechtnisSelbsttest())
            this._bruchMelden("GEDÄCHTNIS DER LEUTE (Selbsttest): " + z); // (rein, µs, je Tausch einmal)
        // (ein Gedächtnis, dessen Schlüssel nur den Stand trug — es entstand, bevor eine Hülle gelesen war —, bekommt den Schlüssel seiner
        // Glieder VOR diesem Tausch, `g.vor`: so rechnet es nur neu, wenn der Tausch eines von ihnen traf)
        if (huellen && g && typeof g.vor === "function") {
            const vor = (n) => AnazhRealm.gedaechtnisSchluessel(huellen[n], g.vor, null);
            const neu = (k, n) => (k === undefined || String(k).startsWith("stand:") ? vor(n) : k);
            for (const S of this._bewohnerSiedlungen ? this._bewohnerSiedlungen.values() : []) {
                if (S.elo) S.elo.schluessel = neu(S.elo.schluessel, "spiel");
                if (S.kunden) S.kunden.schluessel = neu(S.kunden.schluessel, "kunden");
                if (S.eloZuvor) S.eloZuvor.schluessel = neu(S.eloZuvor.schluessel, "spiel");
                if (S.spiel) S.spielSchluessel = neu(S.spielSchluessel, "spiel");
                if (S.satz) S.satz.schluessel = neu(S.satz.schluessel, "satz");
            }
        }
        if (g && zahlen(true) === zahlen(false))
            return "kein Glied, das ein Kopf liest, ist anders — jeder steht, wie er stand";
        let [gebaut, bleiben, abgeleitet, anders, spaeter] = [0, 0, 0, 0, 0];
        uhr.huellen = performance.now() - uhr.t0;
        for (const S of this._bewohnerSiedlungen ? this._bewohnerSiedlungen.values() : []) {
            if (S.folge) [S.folge, S.umzug] = [(this._bewohnerFort(S.folge), null), true]; // (die Folge beginnt mit dem neuen Buch)
            if (!S.liste || !S.gestalten) continue;
            const t0 = performance.now();
            const neu = this._bewohnerGestalten(S);
            const NR = this._bewohnerRaeume(S);
            uhr.gestalten += performance.now() - t0;
            const vorlagen = (Gs, Rs) => ({ g: Gs.map((G) => G.keys), r: Rs.map((R) => R.keys) });
            if (g && S.raeume && S_(vorlagen(S.gestalten, S.raeume), true) === S_(vorlagen(neu, NR), false)) {
                S.gestalten.forEach((G, gi) => Object.assign(G, neu[gi], { keys: G.keys, bestellt: G.bestellt, tonZeile: G.tonZeile, mass: G.mass })); // prettier-ignore
                S.raeume.forEach((R, i) => Object.assign(R, NR[i], { keys: R.keys, bestellt: R.bestellt, tonZeile: R.tonZeile, pose: R.pose })); // prettier-ignore
                // (die Palette in DERSELBEN Zeile der Ton-Tafel: frei und sofort wieder belegt — der Leib trägt ihre Nummer)
                for (const X of [...S.gestalten, ...S.raeume])
                    if (X.tonZeile) {
                        this._tonZeileFrei(X.tonZeile);
                        X.tonZeile = this._tonZeile(kc.menschPalette(X.dK, X.f.skin, X.f.hair));
                    }
                // DIE ABLEITUNG IST EIN SCHRITT, NIE EIN BILD (platz5, Schlange A16): der Tausch legt sie nur (`S.ableitung`), der Takt
                // fährt sie unter dem Eimer (`_bewohnerAbleitTakt`), der gesehene Leib zuerst (koerper `bewohnerAbleitReihe`). Bis hier
                // leitete der Tausch jeden Kopf in EINEM Bild ab — Daetert 695 Köpfe: Genom 104 ms + Zahlen 13 ms (OMEN 10.12.)
                // DER SATZ EINES KOPFS IST EIN GEDÄCHTNIS, SEIN SCHLÜSSEL TRÄGT DAS KÖRPER-BUCH (platz5, A16; Gebot 7 — Epic 2022, Animation
                // Budget Allocator 1,0 ms je Bild: nur der gezeigte Leib rechnet): der Tausch hebt den Stand (`S.ableitStand`), die Reihe
                // trägt nur den Schirm (ein Rig oder draußen, gesehen, nicht fern); jeder andere leitet bei seinem Eintritt ab
                // (`_bewohnerAbleitEintritt`: `_sichtTritt`, `_bewohnerLeibAn`). Bis hier ging jeder der 695 Köpfe in die Reihe
                const t1 = performance.now();
                const vorB = new Map(S.liste.filter((b) => b.leib && b.leib.userData.rig).map((b) => [b, S_(leibEin(b), true)])); // prettier-ignore
                const n = this._bewohnerAbleitLegen(S, (b) => vorB.get(b) !== S_(leibEin(b), false));
                abgeleitet += n;
                spaeter += S.liste.length - n;
                uhr.reihe += performance.now() - t1;
                // (der Satz und das Buch der Abende bleiben: sie sind Gedächtnisse unter ihrem eigenen Schlüssel — trifft der Tausch ein
                // Glied ihrer Hülle, backt der Takt den Satz hinter dem stehenden neu (`_bewohnerGangBacken`) und rechnet das Buch neu
                // (`_spielEloTakt`); bis platz4 fielen beide hier bei jedem Glied des Buchs)
                continue;
            }
            anders++;
            gebaut += S.liste.filter((b) => b.leib && b.leib.userData.rig).length;
            S.gestalten.forEach((G, gi) => Object.assign(G, neu[gi], { tonZeile: G.tonZeile, mass: G.mass }));
            // (die Knochen der alten Vorlage, `_bewohnerRaumPose`, tragen den Satz, bis die neue im Memo liegt — `_bewohnerKoerperNeu`
            // lässt sie fallen; bis leib-ruhe-1 12 fiel die Pose mit dem Tausch, und der nächste Satz-Takt goss die Vorlage im
            // Haupt-Faden: „FADEN-UMGANGEN: Guss mensch ohne Vorlage — _bewohnerRaumPose“, Radeon dorf, 1 je Tausch)
            const alt = S.raeume;
            S.raeume = this._bewohnerRaeume(S).map((R, i) =>
                Object.assign(R, { tonZeile: alt[i] ? alt[i].tonZeile : 0, pose: (alt[i] && alt[i].pose) || null })
            );
            S.koerperNeu = true;
            // DAS PROGRAMM DES ABENDS IST EIN ERZEUGNIS DES BUCHS (koerper `spielProgramm`): trifft der Tausch ein Glied seiner Hülle,
            // rechnet der nächste Takt den laufenden Tag neu (`_spielTag`, sein Schlüssel `_bewohnerGedaechtnisSchluessel("spiel")`) —
            // bis tag 11 spielte der Abend bis zum nächsten Tag das Programm des alten Buchs. Ebenso das Buch der Abende
            // (`_spielEloTakt`: Wertung und Bilanz des Ballspiels je Tag sind dieselbe Funktion des Kerns) — es rechnet seine `tage`
            // Abende neu, nur dann (bis platz4 fiel es hier mit jedem Glied des Buchs, auch mit dem Griff der Hand)
        }
        this._bewohnerListenNeu();
        // DER NERV (umbau1 `tauschBautNeuBruch`, hier am Ort der Leute): gebaut ohne geänderten Schlüssel ist die Klasse „ein Tausch baut alle neu“
        const nerv = AnazhRealm.tauschBautNeuBruch(`KERN-TAUSCH ${id} → die Leute`, g ? anders : gebaut, gebaut, "_bewohnerKoerperAlle"); // prettier-ignore
        if (nerv) this._bruchMelden(nerv);
        const r1 = (x) => Math.round(x * 10) / 10;
        return `${bleiben} Leiber stehen, ${gebaut} neu gebaut (Schlüssel anders: ${anders}), ${abgeleitet} Köpfe im Schirm leiten am Ort in Schritten ab, ${spaeter} bei ihrem Eintritt · Leser ${r1(performance.now() - uhr.t0)} ms (Hüllen ${r1(uhr.huellen)}: Buch ${r1(uhr.buch)} · Stamm ${r1(uhr.stamm)} · Namen ${r1(uhr.huelle)}${uhr.anders ? " neu gelesen, " + uhr.anders : " gemerkt"}${uhr.vorab ? ", " + uhr.vorab : ""} · Gestalten ${r1(uhr.gestalten)} · Reihe ${r1(uhr.reihe)})${g ? "" : " — ohne Gießer-Urteil"}`; // prettier-ignore
    }
    // DIE HÜLLE IM LEERLAUF (platz7 11.12., Schlange B2): ab der ersten Siedlung und nach jedem Tausch (`_tickBewohner`) rechnet der Leerlauf des Haupt-Fadens
    // (`_imLeerlauf`) die Namen der Hüllen in Scheiben unter HUELLE_SCHEIBE_MS vor — der erste Tausch des Körper-Buchs findet sie gemerkt.
    // Bis hier lief er kalt im Tausch-Bild (Namen 180,9 ms von 218 ms, OMEN 11.12.; W3C Long Tasks 2017: lang ab 50 ms). Ein Gedächtnis,
    // kein gehaltener Wert: sein Schlüssel sind die gelesenen Texte, der Leser prüft sie (`uhr.anders`) und liest neu, wo einer fiel
    _bewohnerHuellenVorab() {
        if ((this._huellenVorab && !this._huellenVorab.fertig) || typeof this._imLeerlauf !== "function") return;
        const lauf = (this._huellenVorab = this._huelleImLeerlauf(
            () => this._huellenVorab === lauf,
            (L) => L.L && (AnazhRealm._bewohnerHuellenMemo = L.L.H)
        ));
    }
    // DIE FÜLLUNG IM LEERLAUF (eine für Vorab und kalten Lauf): `kalt` = ohne Blick ins Gedächtnis; `gilt()` falsch → der Lauf endet
    // still (ein Leser brach ihn ab); `ende(lauf)` mit { scheiben, max, stamm, t0, fertig, L } — die Scheibe hält HUELLE_FRIST_MS
    _huelleImLeerlauf(gilt, ende, kalt = false) {
        const lauf = { L: null, scheiben: 0, max: 0, fertig: 0, t0: performance.now() };
        const takt = (frei) => {
            if (!gilt()) return;
            const t0 = performance.now();
            // (die Texte des Stamms liest eine eigene erste Scheibe, nie der Takt — ihre ms nennt der Leser als `stamm`; steht das
            // Gedächtnis auf genau diesen Texten, ist es gültig und der Lauf endet hier, sonst rechnet er es neu)
            if (!lauf.L) {
                const text = AnazhRealm.stammTextLeser(AnazhRealm._stammTexte());
                const M = AnazhRealm._bewohnerHuellenMemo;
                lauf.stamm = performance.now() - t0;
                if (!kalt && M && M.gelesen && [...M.gelesen].every(([k, v]) => text(k) === v))
                    return void ende(lauf, (lauf.fertig = performance.now()));
                lauf.L = AnazhRealm.bewohnerHuellenLauf(text);
                return this._imLeerlauf(takt, 1000);
            }
            const rest = frei && typeof frei.timeRemaining === "function" ? frei.timeRemaining() : 0;
            const ganz = lauf.L.schritt(t0 + Math.max(1, Math.min(rest, AnazhRealm.HUELLE_FRIST_MS)));
            const ms = performance.now() - t0;
            [lauf.scheiben, lauf.max] = [lauf.scheiben + 1, Math.max(lauf.max, ms)];
            const nerv = AnazhRealm.huelleScheibeBruch(ms);
            if (nerv) this._bruchMelden(nerv);
            if (!ganz) return this._imLeerlauf(takt, 1000);
            lauf.fertig = performance.now();
            ende(lauf);
        };
        this._imLeerlauf(takt, 1000);
        return lauf;
    }
    // DER KALTE LAUF (Griff, platz5 11.12., B2): das Gedächtnis der Hülle ist wegwerfbar — „kalt“ heißt, es NICHT zu fragen, nie die
    // Welt neu zu laden. Dieselbe Füllung wie der Vorab, im Leerlauf mit HUELLE_FRIST_MS, ohne zu schreiben; `n` Läufe nacheinander.
    // → Promise [{ scheiben, max, ms, gleich }] — `gleich`: die kalt gerechneten Namen stehen wie im Gedächtnis (Funktion, kein Wert).
    // Lesen: `lies 'return r._bewohnerHuelleKalt(3)'`; jede Scheibe über HUELLE_SCHEIBE_MS feuert den Nerv wie im Vorab
    _bewohnerHuelleKalt(n = 3) {
        const r1 = (x) => Math.round(x * 1000) / 1000;
        const einer = () =>
            new Promise((fertig) =>
                this._huelleImLeerlauf(
                    () => true,
                    (L) => {
                        const M = AnazhRealm._bewohnerHuellenMemo;
                        const gleich = !!M && AnazhRealm.huelleZeile(M) === AnazhRealm.huelleZeile(L.L.H);
                        fertig({ scheiben: L.scheiben, max: r1(L.max), ms: r1(L.fertig - L.t0), gleich });
                    },
                    true
                )
            );
        return Array.from({ length: n }).reduce(
            (p) => p.then((a) => einer().then((x) => [...a, x])),
            Promise.resolve([])
        );
    }
    // DIE REIHE DER ABLEITUNG LEGEN (platz5, A16; beide Wege eines Tauschs von koerper-core: dieselben Vorlagen im Leser, andere in
    // `_bewohnerKoerperNeu`): der Stand des Körper-Buchs steigt (`S.ableitStand`), die Reihe trägt nur den Schirm (ein Rig oder
    // draußen, gesehen, nicht fern), der gesehene Leib zuerst (koerper `bewohnerAbleitReihe`); jeder andere leitet bei seinem
    // Eintritt ab (`_bewohnerAbleitEintritt`). `leibAnders(b)`: sein Leib geht (sein Schlüssel). → die Zahl der Köpfe in der Reihe
    _bewohnerAbleitLegen(S, leibAnders) {
        S.ableitStand = (S.ableitStand | 0) + 1;
        const imSchirm = S.liste.filter((b) => (b.leib && b.leib.userData.rig) || (!b.drinnen && b.gesehen !== false && b.ruht !== "fern")); // prettier-ignore
        const reihe = window.__koerperCore.bewohnerAbleitReihe(imSchirm.map((b) => (b.gesehen !== false ? 2 : 0) + (b.leib ? 1 : 0))); // prettier-ignore
        const A = (S.ableitung = { reihe: reihe.map((i) => imSchirm[i]), i: 0, n: reihe.length, eintritt: 0, bilder: 0 }); // prettier-ignore
        A.it = this._bewohnerAbleitSchritte(S, A, leibAnders);
        return reihe.length;
    }
    // DER EINTRITT EINES KOPFS (platz5, A16): trägt er nicht den Stand des Körper-Buchs seiner Siedlung (`b.ableitStand`), steht er
    // vorn in der Reihe der Ableitung (`S.ableitung`, die offene Schlange) — sie läuft schon, oder sie beginnt mit ihm. `jetzt`: der
    // Leib wird in diesem Takt gebaut (`_bewohnerLeibAn`) — dann leitet er sofort ab (≈ 0,15 ms je Kopf), nie aus dem alten Buch
    _bewohnerAbleitEintritt(S, b, jetzt = false) {
        if (b.ableitStand === S.ableitStand) return false;
        if (jetzt) {
            for (const W = this._bewohnerGenome(S, [b]); !W.next().done;);
            if (b.bauZu) b.bauZu = Object.assign({}, S.gestalten[b.gestalt].dK, b.bau); // (der Bau, auf den sein Leib gleich gießt)
            if (b.leib && this._bewohnerMassFrisch(S, b)) this._bewohnerLeibZahlen(S, b);
            if (S.ableitung) S.ableitung.eintritt++;
            return true;
        }
        const A = S.ableitung || (S.ableitung = { reihe: [], i: 0, n: 0, eintritt: 0, bilder: 0, it: null });
        if (A.reihe.indexOf(b, A.i) >= 0) return false;
        A.reihe.splice(A.i, 0, b);
        [A.n, A.eintritt] = [A.n + 1, A.eintritt + 1];
        if (!A.it) A.it = this._bewohnerAbleitSchritte(S, A, () => false);
        return true;
    }
    // DIE SCHRITTE DER ABLEITUNG (platz5, A16): je Schritt `BW.ableitJeSchritt` Köpfe der Reihe — ihr Genom aus dem neuen Buch
    // (`_bewohnerGenome`, dieselbe Ableitung wie die Liste), dann ihr Leib: anders (`leibAnders`, sein Schlüssel) → ab, die Nah-Wahl
    // zieht ihn neu an; sonst seine Zahlen am Ort (`_bewohnerLeibZahlen`). Liefert {n, gebaut} — ein Zustand rein, einer raus
    // Die Reihe ist eine offene Schlange (`A.reihe` ab `A.i`): ein Eintretender steht vorn (`_bewohnerAbleitEintritt`); wer den Stand
    // schon trägt (sein Leib wurde inzwischen gebaut), fällt aus dem Schritt
    *_bewohnerAbleitSchritte(S, A, leibAnders) {
        const J = AnazhRealm.BEWOHNER.ableitJeSchritt;
        let [gebaut, n] = [0, 0];
        while (A.i < A.reihe.length) {
            const teil = A.reihe.slice(A.i, A.i + J).filter((b) => b.ableitStand !== S.ableitStand && S.liste.includes(b)); // prettier-ignore
            A.i += J; // (wer seit dem Tausch ging, ist nicht mehr da)
            if (!teil.length) continue;
            n += teil.length;
            // DAS MASS DER GESTALT IST EIN GEDÄCHTNIS DES KÖRPER-BUCHS (`G.massStand` ↔ `S.massStand`, `_bewohnerKoerperNeu`): der erste
            // Kopf einer Gestalt in der Reihe misst es an seinem Leib (`_bewohnerLeibAn`, ≈ 1,7 ms; nie am Fahrer, trägt sie einen
            // anderen) — ein Schritt je Gestalt, bevor ein Kopf seine Zahlen liest
            for (const gi of new Set(teil.map((b) => b.gestalt))) {
                const G = S.gestalten[gi];
                if (!G || (G.mass && G.massStand === S.massStand)) continue;
                const m = teil.find((b) => b.gestalt === gi && b.leib && !b.amSteuer) || teil.find((b) => b.gestalt === gi && b.leib); // prettier-ignore
                if (m && !m.leib.userData.rig && this._bewohnerLeibAn(S, m)) this._bewohnerBackt(S, m);
                yield 0;
            }
            for (const W = this._bewohnerGenome(S, teil); !W.next().done;);
            yield 0; // (das Genom und der Leib sind zwei Schritte: der erste Kopf nach dem Tausch zahlt beide kalt, zusammen 5,4 ms)
            for (const b of teil) {
                if (!b.leib) continue;
                if (b.leib.userData.rig && !b.backt && leibAnders(b)) {
                    this._bewohnerLeibAb(b);
                    [b.nah, gebaut] = [false, gebaut + 1];
                    continue;
                }
                if (b.bauZu) b.bauZu = Object.assign({}, S.gestalten[b.gestalt].dK, b.bau);
                if (this._bewohnerMassFrisch(S, b)) this._bewohnerLeibZahlen(S, b);
            }
            yield teil.length;
        }
        return { n, gebaut };
    }
    // DER TAKT DER ABLEITUNG: fährt `S.ableitung` eine Scheibe (`GEDAECHTNIS_EIMER.scheibeMs`, wenigstens einen Schritt) und
    // misst sie; der Nerv (koerper `bewohnerScheibeBruch`) meldet die Scheibe über dem Maß. true = Köpfe sind neu (der Satz schreibt
    // ihre Matrizen neu)
    _bewohnerAbleitTakt(S) {
        const A = S.ableitung;
        if (!A) return false;
        const t0 = performance.now();
        const r = AnazhRealm.scheibeFahren(A.it, AnazhRealm.GEDAECHTNIS_EIMER.scheibeMs);
        const ms = performance.now() - t0;
        A.bilder++;
        const nerv = window.__koerperCore.bewohnerScheibeBruch(ms, AnazhRealm.BEWOHNER.ableitMass);
        if (nerv) this._bruchMelden(`ABLEITUNG DER LEUTE (${S.key}, Bild ${A.bilder}): ${nerv} — Täter _bewohnerAbleitSchritte`); // prettier-ignore
        if (r.done)
            [S.ableitung, S.ableitungZuletzt] = [null, { n: r.value.n, eintritt: A.eintritt, gebaut: r.value.gebaut, bilder: A.bilder, maxMs: Math.max(A.maxMs || 0, ms) }]; // prettier-ignore
        else A.maxMs = Math.max(A.maxMs || 0, ms);
        return true;
    }
    // … und im Takt, sobald jede Vorlage der Siedlung im Memo liegt: die Leiber gehen (auch der des Backens), der Satz fällt,
    // je Gestalt misst ein neuer Leib ihr Maß (wie bei der Geburt), der Schirm leitet in Schritten ab, der Satz entsteht am ersten
    // Leib, die Nah-Wahl zieht die Leiber im nächsten Takt neu an (`_bewohnerLeibAn`)
    _bewohnerKoerperNeu(S, memo) {
        if (!memo || [...S.gestalten, ...S.raeume].some((G) => G.keys.some((k) => !memo.has(k)))) return false;
        S.koerperNeu = false;
        for (const R of S.raeume) R.pose = null; // (die Knochen der neuen Vorlage, `_bewohnerRaumPose`: sie liegt jetzt im Memo)
        for (const b of S.backt || []) b.backt = false;
        S.backt = [];
        // der Leib geht, und mit ihm die Nah-Wahl (`b.nah` heißt: er trägt einen Leib — die Wahl zieht ihn im nächsten Takt neu an)
        for (const b of S.liste)
            if (b.leib && b.leib.userData.rig) {
                this._bewohnerLeibAb(b);
                b.nah = false;
            }
        if (S.satz) this._gangSatzAbschied(S.satz);
        S.satz = null;
        // NUR DER SCHIRM (platz5, A16; Gebot 7 — Epic 2022, Animation Budget Allocator 1,0 ms je Bild): die Reihe trägt die Köpfe
        // im Schirm unter dem Eimer, jeder andere leitet bei seinem Eintritt ab (`_bewohnerAbleitLegen`, derselbe Weg wie bei
        // denselben Vorlagen); der Leib, der das Maß misst, liest danach seine Zahlen (`_bewohnerLeibAn`). Bis hier las dieser Takt
        // Bau und Zahlen JEDES Kopfs (Daetert 695 Köpfe, Zahlen 13 ms) und ließ ihr Genom im alten Buch
        // DAS MASS JE GESTALT misst ihr nächster Leib (`S.massStand`: die Reihe, die Nah-Wahl, der Satz, `_bewohnerLeibAn`) — bis hier
        // goss dieser Takt je Gestalt einen Leib nur fürs Maß (Daetert 8 Gestalten, 13,7 ms an der OMEN); bis dahin liest, wer ohne
        // Leib steht, das Maß davor
        S.massStand = (S.massStand | 0) + 1;
        this._bewohnerAbleitLegen(S, () => false);
        return true; // (den Satz legt der Takt im selben Bild, `_bewohnerSatzLage`)
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_siedlung_bewohner]);

// ===== ATLAS · Siedlung/bewohner — Außen-Konstanten =====
// DAS RAUCH-BILD (w12-brand-rauch, `_rauchZeichnen`/`_rauchStoff`): EIN Gesetz für jeden Rauch der Welt — der Kamin rechnet das Gefühl des
// Labors (RAUCH_GESETZ je Bild) bei `labHz` in der Zeit und raucht an den `kamine` Kaminen nächst dem Auge binnen `kamineM`; die Dicke eines Teilchens fällt
// zum Rand mit (1 − ρ²)^`profil` (die Sehne einer weichen Kugel, 0 am Rand), das Rausch-Gesetz zerfasert sie im Raum der Welt
// (`rausch`: Wellen je Größe des Satzes `size` in Metern, Hub [jung, ausgedünnt], Anteil des Steigens der Quelle, mit dem das Muster
// zieht), der Saum gegen die Szene ist `saum` × Radius, gegen das Auge `nah` × Radius, die Normale neigt sich um `woelbung` × ρ
// gegen (1 − ρ²) (bei halbem Radius 45°), der Ballen ist längs seines Zugs gestreckt um den Weg von `zug`[0] Sekunden je Radius,
// höchstens `zug`[1], und um (1 + Streckung)^`schmal` schmaler, die Albedo steigt mit dem Alter von `dunkel` auf 1 (jung dicht und rußig), die Deckung im Kern höchstens
// `deckMax` (τ endlich).
AnazhRealm.RAUCH_BILD = Object.freeze({
    labHz: 60,
    kamine: 8,
    kamineM: 160,
    profil: 2,
    rausch: Object.freeze([1.2, Object.freeze([1.8, 2.4]), 1]),
    saum: 0.5,
    nah: 3,
    woelbung: 1.5,
    zug: Object.freeze([0.6, 2]),
    schmal: 0.25,
    dunkel: 0.8,
    deckMax: 0.995,
});

// Worldgen-Auto-Dorf-Daten (Konsument `_tickAutoSettlement`, Wände + Γ5-Disziplin dort):
// nearM Materialisierungs-Distanz · spawnClearM dorffreier Radius um den Genesis-Ort (nearM < spawnClearM →
// am Spawn wirkt nur das START-DORF) · siteProbeR zwei Probe-Ringe (×cellM), falls der Anker scheitert ·
// startRadiusM Start-Dorf-Radien (einmalig je Welt, Seed ":startdorf"). Das Tempo des Zugs trägt die EINE Frist der
// Bau-Arbeit (`TAKT_BAUER.dorf`, `_dorfZugSchritt`), nie eine eigene Kappe.
// DAS WIRT-STREAMING der Auto-Dörfer (nur Host-Größen: wann und wie schnell die Welt baut). Das SIEDLUNGS-GESETZ
// (Raster cellM · Seltenheit rarity · Größe nHMin/nHSpan) lebt EINMAL in
// fachwerk-core (SIEDLUNG) — der Zwilling hier fiel (Welle L, Karte Dorf/Stadt DEFEKT 4: stiller Fallback mit Kopien).
// DIE BEWOHNER (Meisterkarte mensch.K1, `_tickBewohner`): staende = die Orte eines Bewohners, an denen er draußen steht
// (`orte`: je Name ein Stand oder keiner; Leser: die Prüfung der Stände, der Platz ohne Stand, der Wagen) · gestalten = die Gestalten je Siedlung (Vorlagen im Ofen, je
// Gestalt beide Stufen ~2,45 MB Geometrie auf der CPU, auf der GPU nur, was nah zeichnet — der Kehraus; mit dem Leib der Menge
// je Gestalt zwei Senken — Leib und Wurf, vorher Haut, Rest und Wurf: 12 statt 16 Befehle am Start-Dorf). mensch.K4: die
// Gestalt ist die FORM (Geschlecht, Bau, Schnitt, Alter), acht statt vier; die Farben trägt jeder Kopf (die Ton-Tafel) · restBau /
// restMax = die eigenen Maße jedes Bewohners gegen seinen Typ (`_bewohnerGenome`): [Breite je Bau, je Muskel, Tiefe je Bau,
// je Muskel] der Genom-Achsen (0…1), Breite und Tiefe je höchstens ±restMax (die Breite trägt auch der Kopf: mit ±6 % lag die
// Kopf-Breite 0,098 über MENSCH_SOLL 0,096) · platzAnteil = so viele
// stehen am Tag auf dem Dorfplatz · raumM = der persönliche Raum zwischen zwei Ständen · saumM = der Saum um jeden Grundriss ·
// Geburt, Ankunft und Leib gehen unter der EINEN Frist des Takts, je Art eines auch nach ihr (das Werk der Liste rechnet unter der
// EINEN Frist der Bau-Arbeit, `_bewohnerWerkTakt`) · fernFaktor = jenseits nearM × fernFaktor gehen die Leiber ·
// nahHyst = so weit (Anteil des Nah-Kreises) hält sich, wer schon als Leib lebt — der Nah-Kreis selbst ist der Rand am Schirm `leib` (foundry-core T.rand, `_randSchirm`): so nah lebt als Leib (Atem, Stufen), wer am Schirm groß genug ist (`leibRegungM`), bis der Preis voll ist
// (`preis` → nahLeiber, der Ring `ringLeiber` hält zwei mehr, bis `ringHyst` jenseits des Nah-Kreises); jeder andere im Nah-Kreis steht
// im Satz seiner Gestalt (`_bewohnerSatz`: die Befehle hängen nie an der Kopfzahl; wo der Satz dem Feld weicht, sagt das Stufen-
// Gesetz, `_feldGrenzen` mit LOD_SCHIRM.leib) · gangPhasen = die Phasen des Doppelschritts im Gang-Puffer, gangJeTakt = so viele backt ein
// Takt · platzRandM = so weit vom Rand des Platzes steht, wer auf ihm keinen Stand fand. DER TAG (mensch.K2): planH = so viele
// Stunden der Uhr, bis die Reihe jeden Plan einmal las — der Rückhalt für alles, was keine Abfahrt der Kette ist (Regen, Fest,
// Partie); den Aufbruch trägt die Wende (`_bewohnerPlanWende`, bewohner26) auf die Sekunde. 0,25 h = 37,5 s am Tag von 60 min: an
// 687 Köpfen 18 Pläne je s, 0,3 je Takt bei 60 Hz, 1,1 bei 17 Hz — die Frist gibt je Takt wenigstens EINEN (die Reihe las unter ihr
// ohnehin nur 1–2 je Takt, eine Runde 11–40 s). Bis bewohner28 verlangte sie 0,002 h (je 0,3 s jeden Plan, aus der Zeit vor der Wende:
// so spät ging er nach ihr los): am Markt Daetert 4496 7.12. 2 je Takt gelesen, der Rest fiel 9 004× („Rückstand verworfen“); mit
// 0,05 h fiel er noch je 8 s
// · DIE ANKUNFT (`_bewohnerAnkunft`): eine Funktion der Kette (koerper `leibLage`), kein Nachspiel · die Wende gerastert auf
// wendeH · sprungH = ein
// Sprung der Uhr ab hier stellt jeden neu (das Zeitraffer-Ereignis der Linse, 0,1 h, ist keiner) · wegeJeTakt = neue Wege je
// Takt · direktM = bis hier geht er frei in gerader Linie, weiter über das Wege-Netz · spurM = seine Spur quer zum Weg · gehwegM = so fern von der Mitte einer Trasse des Verkehrs geht er (ihre Spur, die halbe Breite des Wagens, Kapsel und Rand), gehwegBreiteM = so breit streuen die Spuren dort · kreuzM = Knoten zweier Wege näher als dies
// kreuzen, naehtM = so weit schließt das Netz eine Lücke · vorM = der Punkt vor der Tür, über den jeder Weg ins Haus und
// aus ihm geht. DIE WEGE (mensch.K3): kopfM = der Scheitel des Leibs über der Sohle — so hoch reicht die Kapsel, die jeder
// Stand und jedes Bein gegen das Blocker-Netz fragt (`_bewohnerWand`). DIE STADT (mensch.K3 Staffel 2): rasterM = die Zelle
// des Rasters der Leiber · ausweichS = so weit voraus (Sekunden) sieht er die Berührung · ausweichRichtungen = so viele
// Richtungen tastet er ab, die ausweichWahl besten mit freiem Schritt fragt er nach dem Bein (`_bewohnerWahl`) · tuerFreiM = so nah an
// der Tür steht keiner, wenn er aus ihr tritt · aufholen = so viel schneller (je Tempo) eilt, wer hinter seinem Tag ist (`_bewohnerGehen`) · gasseFreiM = so fern
// von der Mitte jeder Gasse steht jeder Stand, gasseZelleM = die Zelle ihres Rasters (`amWeg`) · anschlussN = so viele Knoten fragt
// der Anschluss eines Orts (`_bewohnerAnschluss`) · auswegM = so weit sucht ein Ort ohne freien Anschluss seinen Ausweg
// (`_bewohnerAusweg`; je Punkt ein Schritt seines Gangs, `_bewohnerAuswegGang`), spurAuswegM ein Stand in der Spur eines Wagens (`_verkehrAufSpur`), gesetzAuswegM er, wo die Gasse daneben
// keinen Ort seines Gesetzes trägt (der Platz endet früher, am Ring ohne einen Punkt seines Gesetzes) · standRandM = so viel Raum hält jeder Stand zu jeder Wand über die Kapsel hinaus: ein Gehender
// passt zwischen beide (`_bewohnerStandPruefen`) · umRandM = so weit über zwei Kapseln geht er am Stehenden vorbei
// (`_bewohnerUm`) · linieM = so weit voraus auf seinem Bein liegt der Punkt, auf den zurückgeht, wer auswich
// (`_bewohnerLinie`) · lenkS = so lange hält er seine Wahl höchstens, solange ihn keiner erreichen kann (`_bewohnerAusweichen`,
// die Frist) · fahrbahnStrafe = so viel kostet in der Wahl des Ausweichens der Schritt vom Gehweg in die Fahrbahn
// (`_verkehrAufSpur`: er weicht in sie nur, wo kein anderer trägt) · fernS = so oft (Sekunden) geht der Takt über jeden Ruhenden
// (`_bewohnerRuhig`). DIE BEGEGNUNG (mensch.K5): begegnungM = so nah tritt der Spieler heran, bis der Bewohner ihm den Kopf
// zuwendet (zurück jenseits + begegnungHystM) · kopfMaxRad = so weit dreht der Kopf über dem Rumpf (die Halswirbelsäule ~70°),
// rumpfMaxRad = so weit der Rumpf über dem Becken (~25°), jenseits wendet sich, wer steht, mit dem Leib · kopfRadS = so schnell dreht der Kopf (Blickwendungen des Kopfs 200–300°/s,
// Zangemeister & Stark 1982) · spielerRaumM = der persönliche Raum über zwei Kapseln, den er dem Spieler lässt (Hall 1966:
// die persönliche Distanz ab 0,45 m), geweitet von der erinnerten Furcht (`_bewohnerSpielerAbstand`) · zeugeM = so weit sieht
// er den Schlag des Spielers und erinnert ihn (`_bewohnerZeuge`). DIE HÜLLEN (eine-huelle): huellenJeTakt = so viele Häuser
// ohne Hülle fragt die wartende Liste je Takt nach ihrer Lieferung (`_bewohnerHuellenDa`, reihum).
// DAS GEDÄCHTNIS EINER FERNEN SIEDLUNG (heap-register, `_bewohnerFort`): die Felder ihres Eintrags, die der Abschied stehen lässt —
// was `_bewohnerMelden` setzt (samt `gemeldet`: ein Nachbar, dessen Erlebnis noch nie stand), und der Grund ihres Netzes (`netzGrund`, eine Funktion des Plans, den die Wege zu den Nachbarn auch
// fern lesen: `_wegenetzLegen`, `_wegenetzRoute`). Alles übrige ist eine Funktion der Liste und geht mit ihr.
AnazhRealm.BEWOHNER_ERINNERUNG = Object.freeze([
    "key",
    "plan",
    "ox",
    "oz",
    "liste",
    "gestalten",
    "netzGrund",
    "wirt",
    "gemeldet",
]);
// DER LEBENSLAUF (bewohner-satz, `_bewohnerLauf`): die Bänder, aus denen der Satz eines Bewohners rechnet — je Feld EINE äußere Quelle.
AnazhRealm.LEBENSLAUF = Object.freeze({
    // die Namen: das Lautgesetz des Fachwerk-Studios (fachwerk `SPRACHE_GESETZ`, `spracheVon` — Region und Mundart des Orts; WALS 1A/2A/12A)
    // Dunbar-Schichten (Zhou, Sornette, Hill & Dunbar 2005): Stütz-Gruppe 5 · Sympathie-Gruppe 15 · 50 · 150 — der Besuch gilt der Sympathie-Gruppe
    freunde: Object.freeze({ gruppe: 15, schichten: Object.freeze([15, 50, 150]) }),
    // Ericsson, Krampe & Tesch-Römer 1993: Übung ab ~5 bis 20 J — die besten Geiger 10 000 h, die guten 7 500, die Lehrer 4 000, Amateur-Pianisten 2 000; die Form nach Newell & Rosenbloom 1981 (Zeit je Versuch ∝ N^−α)
    uebung: Object.freeze({
        besteH: 10000,
        guteH: 7500,
        lehrerH: 4000,
        amateurH: 2000,
        ueberJ: 15,
        // DAS BAND DER ÜBUNG (leib-liest-satz, Newell & Rosenbloom 1981, Tab. 1: α je Datensatz 0,06 … 0,51): je Kunst der Datensatz
        // ihrer Art — das Handwerk Crossman 1959 (Zigarren am Werk) 0,21, der Tanz Snoddy 1926 (Spiegelzeichnen, Wahrnehmung und
        // Motorik) 0,26, der Kampf Seibel 1963 (Wahl-Reaktion) 0,32, das Brett Stair (gewonnene Spiele) 0,21. Das Können zählt in
        // STUNDEN (Gl. 22–27: das Potenzgesetz in Versuchen ist eines in der Zeit mit dem Exponenten α/(1−α)) — bis hier α 0,4 ohne Quelle.
        alpha: Object.freeze({ handwerk: 0.21, tanz: 0.26, kampf: 0.32, brett: 0.21 }),
        kuenste: Object.freeze(["handwerk", "tanz", "kampf", "brett"]),
        // die Lehre (unten) · die Übung der Kindheit · die Waffenpflicht ab 15 (Winchester) · das Brett ab 7 (ANGENOMMEN: das Alter, in
        // dem ein Kind die Regel eines Brettspiels trägt — keine Quelle hier; das Brett ist Kunst der Liebhaber, nie ein Werk)
        ab: Object.freeze({ handwerk: 17, tanz: 5, kampf: 15, brett: 7 }),
    }),
    // Statute of Artificers 1563: die Lehre dauert sieben Jahre und endet nicht vor dem 24. Lebensjahr
    ziel: Object.freeze({ lehreJ: 7, bisJ: 24 }),
    // die Kranken-Kassen der Friendly Societies (Neuseeland 1890): 1,416 Krankheits-Wochen je Mitglied und Jahr — 2,7 % der Zeit, je Spanne eine Woche
    krank: Object.freeze({ anteil: 0.027, tage: 7 }),
    // Statute of Winchester 1285 (jedes Tor bewacht, die Wache hält den Fremden an) · die Londoner Ward-Wache ~1 Posten je 400 Köpfe · die Waffe: das Schwert bis zum Metropolitan Police Act 1829, danach der Knüppel
    wache: Object.freeze({
        jeKoepfe: 400,
        rollen: Object.freeze(["waechter", "nachtwaechter"]),
        // (wie nah die Wache dem Täter tritt, trägt der Hieb des Kerns: SPIEL_GESETZ.arten.hieb.abstandM, rollen-des-tages)
        torInnenM: 6, // der Posten steht so weit innerhalb des Tors
        // der Ring der Stände um den Posten (`postenStand`; die Kreatur-Linse liest ihn als Schranke, zielplan): je Stufe `jeStufe`
        // Würfe, die erste `r0M` vom Posten, jede weitere `stufeM` weiter; jeder dort, wo der Gang den Boden der Ankunft erreicht,
        // gegangen in Schritten zu `schrittM` (der größte Halt des Grunds, `_bewohnerSchritt`; `postenStand`, rollen-des-tages)
        ring: Object.freeze({ r0M: 1.5, stufeM: 1.2, jeStufe: 12, alle: 120, schrittM: 0.5, rateN: 32 }),
        waffe: Object.freeze([Object.freeze({ bis: 1829, art: "langschwert" }), Object.freeze({ bis: Infinity, art: "keule" })]), // prettier-ignore
        // die Antwort der Streife (`_bewohnerStreifeRuft`): sie sieht, was binnen `sichtM` geschieht (Gehl 1971, Leben zwischen
        // Häusern: auf 70–100 m erkennt man, was ein Mensch tut), sie geht im Schritt `schrittMs` (Bohannon 1997: das bequeme
        // Gehen Erwachsener 1,27–1,46 m/s), wer noch keinen Leib trug; die Welt merkt die letzten `merkN` Antworten. DAS URTEIL DER
        // ANTWORT (`_rechtAntwortTakt`, Meisterkarte 2 mensch.macht.recht S1): `fensterS` nach der Tat hat die Wache in Sicht
        // geantwortet, wer ihr um `nahM` näher kam (die Station: 4 s, 1 m); die Zeile urteilt über die letzten `buchN` Taten
        antwort: Object.freeze({ sichtM: 70, schrittMs: 1.4, merkN: 50, fensterS: 4, nahM: 1, buchN: 20 }),
    }),
});
// DIE GETTER DES SATZES (bewohner-satz): jeder Satz der Liste (`_bewohnerListe`) trägt sie als EIGENE Felder — sie rechnen beim
// Lesen (`_bewohnerLauf`), über die Siedlung des Satzes (`sied`) und ihren Wirt; nichts liegt je Kopf. Eine Sicht, kein Erbe: ein
// Prototyp gäbe dem Satz eine zweite Form (die Rückkehr-Wand), die EINE Tafel geteilter Getter hält alle Sätze in EINER Klasse.
AnazhRealm.BEWOHNER_SATZ = Object.freeze(
    Object.fromEntries(
        ["vorname", "familie", "name", "freunde", "alter", "uebung", "absicht", "krank", "waffe"].map((f) => [
            f,
            Object.freeze({
                get() {
                    return this.sied.wirt._bewohnerLauf(this.sied, this, f);
                },
            }),
        ])
    )
);
// DIE ARBEITS-PUFFER DES TAKTS (heap-blick-folgt, „der Speicher folgt dem Blick“): jede Liste, die der Bewohner-Takt am Reich lazy
// anlegt und vor jedem Lesen neu schreibt — der Abschied (`_bewohnerFort`) leert GENAU dieses Register. Bis hier leerte er drei beim
// Namen; `_bewohnerNah` (die Nah-Wahl), `_bewohnerHalter` (die Halter der Arme) und `_bewohnerWandKand` (die Kästen am Schritt)
// entkamen ihm: Radeon, Wiese nach der Stadt, `_bewohnerNah[]` 22,3 MB nach GC (die Köpfe samt Leib der zuletzt getakteten
// Siedlung). Der Verkehr geht mit (`_verkehrFort`), also auch seine Puffer: `_verkehrKandidaten` (die Wagen um das Fenster) hielt
// danach die Wagen der Stadt, 17,96 MB an der Wiese nach der Stadt. Die Linse (H10, diag-profiband) legt jede lazy Liste
// `this._bewohner… / this._verkehr… || (… = [])` des Stamms an und nennt die, die hält.
AnazhRealm.BEWOHNER_TAKT_PUFFER = Object.freeze([
    "_bewohnerKoepfe",
    "_bewohnerBewegt",
    "_bewohnerNachbarn",
    "_bewohnerNah",
    "_bewohnerHalter",
    "_bewohnerWandKand",
    "_verkehrKandidaten",
    "_verkehrProben",
]);
// DER EINGANG DES LEIBS EINES KOPFS (umbau2 9.12., `_bewohnerKoerperAlle`): jedes Feld des Kopfs, das sein Bau liest (`_bewohnerLeibAn`),
// steht in genau einer Liste — `schluessel`: es trägt die Gestalt seines Leibs (ein anderer Wert heißt: dieser Leib wird neu gebaut);
// `amOrt`: der Leib liest es am Ort (der Leib selbst, die Nummer seiner Zeile der Ton-Tafel, die Zahlen, die `_bewohnerLeibZahlen` neu
// setzt, die Dials des Baus, die Ruhe der Arme). Der Selbsttest (`tausch --regel --selbsttest`) liest den Bau: ein Feld außerhalb
// beider Listen hieße einen Leib, der still den alten Wert trägt
AnazhRealm.BEWOHNER_LEIB_EINGANG = Object.freeze({
    schluessel: Object.freeze(["gestalt", "raumI", "groesse", "breite", "tiefe", "bau"]),
    amOrt: Object.freeze(["leib", "tonZeilen", "beinMass", "bauZu", "armeOffen"]),
});
// DIE GEDÄCHTNISSE DER LEUTE UND IHRE WURZELN (platz4 9.12., Schlange A16; DENKWEISE Satz 8, Gebot 7): was eine Siedlung aus dem Körper-Buch
// rechnet und hält, ist das Gedächtnis einer Funktion — `spiel` das Buch der Abende und das Programm des Abends (`_spielEloTakt`,
// `_spielProgramm`: 30 Abende je ≈ 60 ms), `satz` die Zeilen des Satzes der Menge (`_bewohnerGangPose`: 992 Zeilen, 2 je Takt). Der
// Schlüssel jedes Gedächtnisses trägt die Fassung genau der Glieder des Buchs, die seine Wurzeln rufen (`gedaechtnisGlieder`,
// `_bewohnerGedaechtnisSchluessel`). Bis hier warf `_bewohnerKoerperAlle` beide bei JEDEM Glied des Buchs weg: der Griff der Hand
// (dab8381d, `handWirkung*`) rechnete das Buch der Abende neu — OMEN 9.12. `probe koerper-core`: `_spielEloTakt` 0 → 62,7 ms je Bild,
// `_spielProgramm` ein Stocker von 704 ms, Bildzeit 4,6 → 83,3 ms, die Wache zog jeden Tausch des Buchs selbst zurück; und der Satz fiel
// in den Stand (`fertig` false: kein Weg als Zeile, Sprünge im Blick 80/min), bis er nach ≈ 500 Takten neu gebacken stand
AnazhRealm.BEWOHNER_GEDAECHTNIS = Object.freeze({
    // (das Programm liest die Kunden des Abends: ihre Glieder sind seine — ohne `_spielKunden` hier stand das Programm nach einem
    // Tausch von `tagesZiel` still alt, OMEN Akt 564)
    spiel: Object.freeze(["_spielEloTakt", "_spielProgramm", "_spielKunden"]),
    kunden: Object.freeze(["_spielKunden"]),
    satz: Object.freeze(["_bewohnerGangPose"]),
});
// DIE GLIEDER EINES BUCHS, DIE EIN GEDÄCHTNIS LIEST (rein, platz4 9.12.): die Hülle der RUFE ab den Wurzeln (`wurzeln`; `text(k)` der Code
// einer Methode des Stamms oder null) — weiter hinab nur über einen Ruf (`this.x`, `AnazhRealm.x`, `r.x`, `A.x`), nie über jeden
// Bezeichner (die volle Hülle des Gießers, `giesserGlieder` mit `voll`, reicht von `_bewohnerGangPose` an 4 794 Methoden: jede Zahl des
// Buchs) — und darin jeder Name, den das Buch exportiert (`exporte`: Export → Glieder seines Ausdrucks). Ein Glied, das ein Glied liest,
// steigt im Tausch mit ihm (`urteil.betroffen`), so trägt die Hülle im Buch sich selbst. Ein Name zu viel heißt einmal zu oft gerechnet,
// keiner zu wenig. Quelle: salsa (Matsakis 2018) — eine Abfrage merkt die Eingaben, die sie LAS. → [Glied], sortiert
// (`gelesen`, eine Map oder null: jede gelesene Methode mit ihrem Text — der Schlüssel der Hülle selbst)
// Zwei Glieder (platz6 11.12., Schlange B2): die NAMEN der Hülle (`gedaechtnisNamen`) hängen nur an den Texten der Methoden, die sie las —
// die Exporte des Buchs schneiden erst danach hinein (`gedaechtnisSchnitt`); so liest ein Tausch des Körper-Buchs die gemerkten Namen,
// statt 126 ms die Rufe neu zu suchen
// DER LAUF IN SCHEIBEN (rein, platz7 11.12., Schlange B2): derselbe Lauf, `schritt(frist)` liest Methode um Methode und kehrt zurück,
// sobald `performance.now()` die Frist erreicht (false: offen, true: ganz; je Schritt mindestens eine Methode) — so füllt der Leerlauf
// das Gedächtnis, nie ein Bild. Quelle: React Scheduler 2019 (frameYieldMs 5 ms: Arbeit in Scheiben, Abgabe nach 5 ms)
AnazhRealm.gedaechtnisNamenLauf = (text, wurzeln, gelesen = null) => {
    const ruf = /\b(?:this|AnazhRealm|r|A)\.([A-Za-z_$][\w$]*)/g;
    const namen = /(?<![\w$])[A-Za-z_$][\w$]*/g;
    // (je Methode ein Gedächtnis ihres Texts — Namen und Rufe —, nach einem Tausch des Stamms liest nur die geänderte neu; was der
    // Lauf nicht mehr las, fällt, sobald das Gedächtnis den ganzen Stamm übersteigt)
    const T = AnazhRealm._gedaechtnisTexte || (AnazhRealm._gedaechtnisTexte = new Map());
    if (T.size > 12000) T.clear();
    const [huelle, aus, offen] = [new Set(), new Set(), [...(wurzeln || [])]];
    // (auch EIN Text liegt in Scheiben: die größten Methoden tragen 70–130 k Zeichen, ihr Lesen am Stück 1,5–3 ms OMEN, kalt nach
    // einem Tausch an der Radeon 8,4 ms > 5 ms — so prüft das Lesen die Frist alle 256 Treffer und setzt beim nächsten Schritt fort)
    let offenText = null;
    const zerlege = (P, frist) => {
        for (; P.stufe < 2; P.stufe++) {
            const re = P.stufe ? P.ruf : P.namen;
            for (let m, i = 1; (m = re.exec(P.code)); i++) {
                (P.stufe ? P.rufe : P.z.namen).add(P.stufe ? m[1] : m[0]);
                if (i % 256 === 0 && performance.now() >= frist) return false;
            }
        }
        P.z.rufe = [...P.rufe];
        T.set(P.s, P.z);
        return true;
    };
    const folge = (z) => {
        for (const n of z.namen) aus.add(n);
        for (const r of z.rufe) if (!huelle.has(r)) offen.push(r);
    };
    const schritt = (frist = Infinity) => {
        for (;;) {
            if (offenText) {
                if (!zerlege(offenText, frist)) return false;
                const z = offenText.z;
                offenText = null;
                folge(z);
                if (frist !== Infinity && offen.length && performance.now() >= frist) return false;
            }
            if (!offen.length) return true;
            const k = offen.pop();
            if (huelle.has(k)) continue;
            const t = text(k);
            if (gelesen) gelesen.set(k, t);
            if (t == null) continue;
            huelle.add(k);
            const s = String(t);
            const z = T.get(s);
            if (!z) {
                const code = s.replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, "$1");
                offenText = { s, code, z: { namen: new Set() }, rufe: new Set(), stufe: 0 };
                [offenText.namen, offenText.ruf] = [new RegExp(namen), new RegExp(ruf)];
                continue;
            }
            folge(z);
            if (frist !== Infinity && offen.length && performance.now() >= frist) return false;
        }
    };
    return { aus, schritt };
};
AnazhRealm.gedaechtnisNamen = (text, wurzeln, gelesen = null) => {
    const L = AnazhRealm.gedaechtnisNamenLauf(text, wurzeln, gelesen);
    L.schritt();
    return L.aus;
};
// der Text einer Methode des Stamms (`St` aus `_stammTexte`; die statischen unter `AnazhRealm.<name>`) oder null
AnazhRealm.stammTextLeser = (St) => (k) =>
    St.has(k) ? St.get(k) : St.has("AnazhRealm." + k) ? St.get("AnazhRealm." + k) : null;
// DIE HÜLLEN DER LEUTE ALS EIN LAUF (rein, platz7, B2): je Gedächtnis (`BEWOHNER_GEDAECHTNIS`) die Namen seiner Hülle, alle über EINE
// Map `gelesen` (der Schlüssel von `_bewohnerHuellenMemo`) → { H: { gelesen, namen }, schritt(frist) → ganz }
AnazhRealm.bewohnerHuellenLauf = (text, wurzeln = AnazhRealm.BEWOHNER_GEDAECHTNIS) => {
    const [gelesen, namen, offen] = [new Map(), {}, Object.entries(wurzeln)];
    let [L, n] = [null, null];
    const schritt = (frist = Infinity) => {
        for (;;) {
            if (!L) {
                if (!offen.length) return true;
                const [m, w] = offen.shift();
                [L, n] = [AnazhRealm.gedaechtnisNamenLauf(text, w, gelesen), m];
            }
            if (!L.schritt(frist)) return false;
            [namen[n], L] = [L.aus, null];
            if (offen.length && performance.now() >= frist) return false;
        }
    };
    return { H: { gelesen, namen }, schritt };
};
// Die Zeile einer Hülle (rein): Namen je Gedächtnis sortiert, dazu die gelesenen Texte — zwei Hüllen sind gleich, wenn ihre Zeilen es sind
AnazhRealm.huelleZeile = (H) =>
    Object.entries(H.namen).map(([n, s]) => n + ":" + [...s].sort().join()).join("|") + "|" + [...H.gelesen.keys()].sort().join(); // prettier-ignore
// DER NERV DER SCHEIBE (rein, O(1); die Ratsche „die Hülle hält ein Bild“): eine Scheibe der Füllung im Leerlauf über dem Band hielt
// den Haupt-Faden länger, als der Leerlauf ihr gab. Schwelle 5 ms (React Scheduler 2019, frameYieldMs) → null | die Zeile des Bruchs
AnazhRealm.HUELLE_SCHEIBE_MS = 5;
// Die Frist je Scheibe = Band − größter Halt − Rand: 5 ms (React Scheduler 2019) − 1,3 ms (GC-Halt, gemessen 11.12.) − 0,7 ms
AnazhRealm.HUELLE_FRIST_MS = 3;
AnazhRealm.huelleScheibeBruch = (ms) =>
    ms > AnazhRealm.HUELLE_SCHEIBE_MS
        ? `NERV HÜLLE IM LEERLAUF: eine Scheibe der Namen hielt ${Math.round(ms * 10) / 10} ms > ${AnazhRealm.HUELLE_SCHEIBE_MS} ms — Täter: stamm/siedlung-bewohner.js _bewohnerHuellenVorab (gedaechtnisNamenLauf)` // prettier-ignore
        : null;
AnazhRealm.gedaechtnisSchnitt = (namen, exporte) => {
    const glieder = new Set();
    for (const n of namen) if (exporte.has(n)) for (const g of exporte.get(n)) glieder.add(g);
    return [...glieder].sort();
};
AnazhRealm.gedaechtnisGlieder = (text, wurzeln, exporte, gelesen = null) =>
    AnazhRealm.gedaechtnisSchnitt(AnazhRealm.gedaechtnisNamen(text, wurzeln, gelesen), exporte);
// DER SCHLÜSSEL EINES GEDÄCHTNISSES (rein): die Fassungen seiner Glieder (`fassung(n)`, `gliedFassung`), die je stiegen — vor dem ersten
// Tausch und nach jedem, der keines traf, derselbe; die Epoche des Buchs hebt jedes. `glieder` null (die Hülle ungelesen) → der Stand des
// Buchs (`stand`): jeder Tausch trifft — einmal zu oft, nie still alt
AnazhRealm.gedaechtnisSchluessel = (glieder, fassung, stand) =>
    glieder
        ? glieder
              .map((n) => `${n}@${fassung(n)}`)
              .filter((x) => !x.endsWith("@0.0"))
              .join("+")
        : "stand:" + stand;
// DER NERV DES GEDÄCHTNISSES (rein, O(1); die Ratsche „ein Tausch wirft ein Gedächtnis weg, das er nicht traf“): an der Stelle, wo ein
// Gedächtnis der Leute neu entsteht — stand ein altes mit derselben Liste und demselben Schlüssel, fiel es ohne Grund (Schwelle 0: salsa,
// eine Abfrage ohne geänderte Eingabe rechnet nie neu) → null | die Zeile des Bruchs
AnazhRealm.gedaechtnisFielBruch = (name, alt, liste, schluessel) =>
    alt && alt.liste === liste && alt.schluessel === schluessel
        ? `NERV GEDÄCHTNIS FIEL: ${name} der Leute rechnet neu unter demselben Schlüssel „${String(schluessel).slice(0, 80) || "Boot"}“ — Täter: wer es ohne Treffer wegwarf (stamm/siedlung-bewohner.js _bewohnerKoerperAlle)`
        : null;
// DER EIMER JE BILD (rein, platz5 9.12., Schlange A16 · A16a; Gebot 7): jedes Gedächtnis der Leute, dessen Neurechnen teurer ist als
// ein Bild, rechnet in Schritten — der Kern als Generator (koerper `spielProgrammSchritte`), der Wirt fährt je Takt Schritte, bis seine
// Scheibe verbraucht ist (`scheibeFahren`, wenigstens einer): das Buch der Abende 1,5 ms, die Kunden, das Raster und das Programm des
// Abends 1,0 ms. Quelle: Token Bucket (Turner 1986; Mittel ≤ r, Stoß ≤ b = ein Schritt) · Havok 2026 „Asynchronous Navigation
// Processing“ (≈ 3 ms Vordergrund-Budget je Bild für Arbeit, die über Bilder verteilt rechnet) · Epic Animation Budget Allocator
// a.Budget.BudgetMs 1,0 ms (Band 1,0–2,5) — zusammen 2,5 ms, unter dem Maß eines Glieds (ein Zehntel des Bilds, 3,3 ms). Bis A16
// zahlte der Eimer ganze Abende (≈ 32 ms, nach einem Tausch der erste 57–68 ms in einem Bild), bis A16a das Programm in einem Stück
// (48–77 ms, OMEN 9.12.)
AnazhRealm.GEDAECHTNIS_EIMER = Object.freeze({ msJeBild: 1.5, scheibeMs: 1 });
// (rein bis auf die Uhr) fährt den Schritt `it` (ein Generator), bis `budgetMs` verbraucht ist — wenigstens einen Schritt — oder er
// `halt` abgibt (er wartet auf die Welt: der nächste Takt fragt neu) → { done, value }
AnazhRealm.scheibeFahren = (it, budgetMs, uhr = () => performance.now(), halt) => {
    const t0 = uhr();
    let r;
    do r = it.next();
    while (!r.done && (halt === undefined || r.value !== halt) && uhr() - t0 < budgetMs);
    return r;
};
// DER ABEND DES BUCHS IN SCHRITTEN (rein bis auf das Buch `B.buch`, das er am Ende schreibt): das Programm des Tags `d` (steht es schon —
// der Abend, den die Welt spielte —, `P0`; sonst die Schritte des Kerns), je Tisch seine Partie (`spielTischPartie`, gemerkt am Tisch),
// dann die Wertung (`spielEloAbend`) → die Bilanz des Ballspiels (`spielBallBilanz`) | null
AnazhRealm.abendSchritte = function* (KC, seed, d, G, P0, feld, sek, buch) {
    const P = P0 || (yield* KC.spielProgrammSchritte(seed, d, G, feld, sek));
    if (!P) return null;
    for (const T of P.tische) {
        KC.spielTischPartie(T);
        yield;
    }
    KC.spielEloAbend(buch, P, G);
    return KC.spielBallBilanz(P, G, sek);
};
// DER NERV DES EIMERS (rein, O(1); die Ratsche „ein Gedächtnis rechnet mehrere Abende in einem Bild“): Schwelle b = 1 Abend je Takt
// (Turner 1986: ein Stoß ist nie größer als der Eimer) → null | die Zeile des Bruchs
AnazhRealm.eimerBruch = (name, einheiten) =>
    einheiten > 1
        ? `NERV EIMER: ${name} rechnete ${einheiten} Einheiten in einem Bild (Eimer b = 1, Turner 1986) — Täter: stamm/siedlung-bewohner.js _spielEloTakt`
        : null;
// der Selbsttest der Gedächtnisse (rein): die Hülle folgt nur Rufen, der Schlüssel steigt nur mit einem gelesenen Glied, der Nerv feuert
// provoziert und schweigt ohne Bruch → [Fehler]
AnazhRealm._bewohnerGedaechtnisSelbsttest = () => {
    const f = [];
    const T = new Map([
        ["wurzel", "x(){ const p = KC.spielProgramm(1); this.hilf(); // KC.handWirkungLauf\n return p; }"],
        ["hilf", "y(){ return KC.spielEloAbend + leibGriff; }"],
        ["fremd", "z(){ return KC.handWirkungLauf(); }"],
    ]);
    const ex = new Map([["spielProgramm", ["spielProgramm"]], ["spielEloAbend", ["spielEloAbend"]], ["handWirkungLauf", ["handWirkungLauf"]], ["leibGriff", ["leibGriff", "_griff"]]]); // prettier-ignore
    const gelesen = new Map();
    const G = AnazhRealm.gedaechtnisGlieder((k) => T.get(k) || null, ["wurzel"], ex, gelesen);
    if (G.join() !== "_griff,leibGriff,spielEloAbend,spielProgramm") f.push(`gedaechtnisGlieder: ${G.join()} statt _griff,leibGriff,spielEloAbend,spielProgramm`); // prettier-ignore
    if ([...gelesen.keys()].sort().join() !== "hilf,wurzel") f.push(`gedaechtnisGlieder: gelesen ${[...gelesen.keys()].join()} statt hilf,wurzel (der Schlüssel der Hülle)`); // prettier-ignore
    // die Namen der Hülle tragen kein Export: ein neuer Export schneidet dieselben Namen anders; die Zerlegung eines Texts ist sein Gedächtnis
    const N = AnazhRealm.gedaechtnisNamen((k) => T.get(k) || null, ["wurzel"]);
    if (AnazhRealm.gedaechtnisSchnitt(N, new Map([["hilf", ["hilf"]], ["leibGriff", ["neu"]]])).join() !== "hilf,neu") f.push("gedaechtnisSchnitt: ein neuer Export trifft die gemerkten Namen nicht"); // prettier-ignore
    // der Lauf in Scheiben (Frist schon vorbei: eine Methode je Schritt) trägt dieselben Namen und dieselben gelesenen Texte wie am Stück
    const HL = AnazhRealm.bewohnerHuellenLauf((k) => T.get(k) || null, { a: ["wurzel"], b: ["fremd"] });
    let schritte = 1;
    while (!HL.schritt(0)) schritte++;
    const HG = AnazhRealm.bewohnerHuellenLauf((k) => T.get(k) || null, { a: ["wurzel"], b: ["fremd"] });
    HG.schritt();
    const zeig = AnazhRealm.huelleZeile;
    if (schritte < 3 || zeig(HL.H) !== zeig(HG.H)) f.push(`bewohnerHuellenLauf: in ${schritte} Scheiben ${zeig(HL.H)} statt am Stück ${zeig(HG.H)}`); // prettier-ignore
    if (!AnazhRealm.huelleScheibeBruch(AnazhRealm.HUELLE_SCHEIBE_MS + 1))
        f.push("NERV huelleScheibeBruch: provoziert still");
    if (AnazhRealm.huelleScheibeBruch(AnazhRealm.HUELLE_SCHEIBE_MS - 1))
        f.push("NERV huelleScheibeBruch: feuert ohne Bruch");
    if (AnazhRealm.huelleScheibeBruch(AnazhRealm.HUELLE_FRIST_MS + 1.3))
        f.push("HUELLE_FRIST_MS: Frist + GC-Halt 1,3 ms liegt über dem Band");
    const bt = "const a = 1;\nconst b = 2;\n";
    if (AnazhRealm._buchGlieder(bt) !== AnazhRealm._buchGlieder(bt) || AnazhRealm._buchGlieder(bt, 4) === AnazhRealm._buchGlieder(bt) || AnazhRealm._buchGlieder(bt).g.size !== 2) f.push("_buchGlieder: derselbe Text zerlegt zweimal oder eine andere Ebene trifft ihn"); // prettier-ignore
    const S = AnazhRealm.gedaechtnisSchluessel;
    const boot = S(G, () => "0.0", "0");
    if (boot !== S(G, (n) => (n === "handWirkungLauf" ? "0.1" : "0.0"), "1")) f.push("gedaechtnisSchluessel: ein fremdes Glied hebt den Schlüssel"); // prettier-ignore
    if (boot === S(G, (n) => (n === "spielEloAbend" ? "0.1" : "0.0"), "1")) f.push("gedaechtnisSchluessel: ein gelesenes Glied lässt ihn stehen"); // prettier-ignore
    if (boot === S(G, () => "1.0", "1")) f.push("gedaechtnisSchluessel: die Epoche des Buchs lässt ihn stehen");
    if (S(null, () => "0.0", "3") === S(null, () => "0.0", "4")) f.push("gedaechtnisSchluessel: ohne Hülle steht er über einen Tausch"); // prettier-ignore
    const L = [];
    if (!AnazhRealm.gedaechtnisFielBruch("spiel", { liste: L, schluessel: boot }, L, boot)) f.push("NERV gedaechtnisFielBruch: provoziert still"); // prettier-ignore
    if (AnazhRealm.gedaechtnisFielBruch("spiel", { liste: L, schluessel: "a" }, L, "b") || AnazhRealm.gedaechtnisFielBruch("spiel", null, L, boot) || AnazhRealm.gedaechtnisFielBruch("spiel", { liste: [], schluessel: boot }, L, boot)) f.push("NERV gedaechtnisFielBruch: feuert ohne Bruch"); // prettier-ignore
    // der Eimer: zehn Schritte zu 0,4 ms auf einer Uhr der Probe — je Scheibe von 1 ms drei (der dritte reißt sie), fertig in der
    // vierten; ein Schritt ohne Halt ist in der ersten fertig, und der Wert des Endes kommt heraus
    let t = 0;
    const zehn = (function* () {
        for (let i = 0; i < 10; i++) ((t += 0.4), yield);
        return "ende";
    })();
    const fahrten = [];
    for (let r = null, k = 0; k < 6 && !(r && r.done); k++) (r = AnazhRealm.scheibeFahren(zehn, 1, () => t)), fahrten.push(r.done ? r.value : Math.round(t / 0.4)); // prettier-ignore
    if (fahrten.join() !== "3,6,9,ende") f.push(`scheibeFahren: ${fahrten.join()} statt 3,6,9,ende`);
    if (AnazhRealm.scheibeFahren({ next: () => ({ done: true, value: 7 }) }, 1, () => 0).value !== 7) f.push("scheibeFahren: ein Schritt ohne Halt kommt nicht heraus"); // prettier-ignore
    // die Wahl des Felds in Schritten (koerper `spielFeldSchritte`, `_spielFeld`): 13 × 13 freie Zellen, die Höhe fehlt erst — der Eimer
    // hält am Warten, ohne Uhr; kommt die Höhe, steht dasselbe Feld wie die Wahl in einem Zug
    const KC = globalThis.__koerperCore;
    if (KC && typeof KC.spielFeldSchritte === "function") {
        let fehlt = true;
        const R = { n: 13, zelleM: 2, frei: new Array(169).fill(1), hoehe: () => (fehlt ? NaN : 0) };
        const it = KC.spielFeldSchritte(R);
        const r0 = AnazhRealm.scheibeFahren(it, Infinity, () => 0, KC.SPIEL_FELD_WARTET);
        fehlt = false;
        const r1 = AnazhRealm.scheibeFahren(it, Infinity, () => 0, KC.SPIEL_FELD_WARTET);
        const W = KC.spielFeldWahl(R);
        if (r0.done || r0.value !== KC.SPIEL_FELD_WARTET)
            f.push("spielFeldSchritte: die fehlende Höhe hält den Eimer nicht");
        if (!r1.done || JSON.stringify(r1.value) !== JSON.stringify(W) || !W) f.push(`spielFeldSchritte: ${JSON.stringify(r1.value)} statt ${JSON.stringify(W)}`); // prettier-ignore
    }
    if (!AnazhRealm.eimerBruch("das Buch der Abende", 2)) f.push("NERV eimerBruch: provoziert still");
    if (AnazhRealm.eimerBruch("das Buch der Abende", 1) || AnazhRealm.eimerBruch("das Buch der Abende", 0)) f.push("NERV eimerBruch: feuert ohne Bruch"); // prettier-ignore
    return f;
};
// DAS HÖHENFELD DER WEGE (`_bodenFeldUnter`): die Kante einer Zelle (m) und die Zellen je Kachel-Kante — der Schritt eines Gangs
// misst 0,5 m (LEBENSLAUF.wache.ring.schrittM), die Knoten 1 m: der Gang einer Liste am Markt Daetert berührte 30 323 Knoten
AnazhRealm.BODEN_FELD = Object.freeze({ zelleM: 1, kachelN: 32 });
// DER STAND VOR DER TÜR (bewohner1): Ring, Raum, Haushalt, Umweg und Anschluss sind EINE Tafel im Körper-Kern (koerper
// `ZUGANG_GESETZ`) — der Plan in node (koerper `hausZugang`) und der Wirt lesen dieselbe; der Tausch des Kerns liest sie neu
AnazhRealm.STAND_ZUGANG = AnazhRealm._kernKopie("koerper", "STAND_ZUGANG", (K) => K.ZUGANG_GESETZ);
AnazhRealm.BEWOHNER = Object.freeze({
    gestalten: 8,
    // (der Kennwert der Erscheinungen, `_bewohnerErscheinungen`: unter wie vielen nächsten Gesehenen er zählt — die Menge eines Blicks)
    erscheinungVon: 30,
    huellenJeTakt: 8,
    staende: Object.freeze(["heim", "platz", "werk", "mahl", "abend", "andacht", "besuch", "einkauf"]),
    restMax: 0.03,
    restBau: Object.freeze([0.06, 0.03, 0.07, -0.02]),
    platzAnteil: 0.45,
    get raumM() {
        return AnazhRealm.STAND_ZUGANG.raumM;
    },
    // DIE DICHTE DES GANGS (`_bewohnerDichte`, mensch.menge.dichte S3): der Kreis der Zählung (1,5 m wie die Station), je `dichteS`
    // Sekunden der Welt eine Zeile der Kurve, eine Klasse zählt ab `dichteKlasseS` Gehenden-Sekunden
    dichteM: 1.5,
    dichteS: 120,
    dichteKlasseS: 10,
    // DER WEG ALS ZEILE (`_bewohnerWegAn`): das längste Stück in Metern je Einheit der Instanz (die Kugel der Wahl weitet sich um
    // seine Hälfte, `_bewohnerSatz`), das kürzeste, das eine Zeile lohnt (unter ihm geht der Schritt der CPU), das Gewicht des
    // Gangs, ab dem er als Funktion geht (vorher blendet der Gang auf der CPU an), die Abweichung seines Blicks vom Stück, die die
    // CPU noch dreht, der Grund in der Mitte neben der Geraden (sonst halbiert er das Stück) und der Abstand über zwei Kapseln, den
    // die Freigabe gegen jeden anderen Draußen hält; wie weit ein Punkt des Wegs neben der Geraden liegen darf, die das Stück über
    // ihn hinaus verlängert (5 cm: der Rand, an dem `_bewohnerLinie` ihn noch auf seinem Bein sieht)
    wegGeradeM: 0.05,
    wegStueckM: 6,
    wegMinM: 0.75,
    wegGangW: 0.95,
    wegWendeRad: 0.1,
    wegGrundM: 0.03,
    wegGrundJeM: 1, // je so viele Meter liest die Zeile den Grund unter ihrer Geraden (Recast detailSampleDist ≥ 0,9 wu)
    wegFreiM: 0.15,
    // das Nein der Freigabe gilt, bis er `wegMinM` weiter ist, ein neuer Punkt seines Wegs zählt oder `wegNeinS` Sekunden der Welt
    // vergingen (die anderen gehen weiter: die Flugsicherung fragt den Kurs alle 4–12 s, hier halb so oft wie das Radar `blindS`)
    wegNeinS: 0.5,
    // DER KUNDE AN DER THEKE (`marktStand` mit `gang`): so tief ist der Streifen vor der Bude, in dem der Punkt einer Runde liegt — er
    // beginnt MARKT_GESETZ.vorM (0,6 m) vor ihrem Tritt (Hall 1966, The Hidden Dimension: persönliche Distanz, ferner Rand 0,76–1,2 m — die Armlänge)
    kundeTiefM: 0.6,
    // DER GANG (`_bewohnerListe` `seine`; der Richter: gate:kreatur-takt bewohner „Wege", eine Wende ≥ gangM): zwei Orte
    // eines Tags liegen drei Schritte auseinander (die Schrittlänge des Gehens 0,65–0,75 m, Perry 1992 „Gait Analysis")
    gangM: 2,
    get saumM() {
        return AnazhRealm.STAND_ZUGANG.saumM;
    },
    woMs: 2, // die Frist der Ketten je Takt (`_bewohnerWo`: wo(person, t), je Mensch einmal am Tag ≈ 0,4 ms)
    fernFaktor: 1.25,
    nahHyst: 0.125,
    begegnungHystM: 1,
    // DIE SCHWELLE DES LEIBS (Koordinator 26.11., `_tickBewohner`): seine kleinste Regung im Stand trägt am Schirm einen Bildpunkt —
    // die Gewichtsverlagerung des ruhigen Stands 17–35 mm (Duarte & Zatsiorsky 1999), die untere Grenze
    leibRegungM: 0.017,
    // DER PREIS DER LEIBER (Koordinator 26.11.: die Zahl begrenzt allein der Preis, nie die 4 aus der Zeit vor ihm): am Messort
    // stadt-voll (GTX 1060, echte GPU, Mittag, ABAB Deckel 4 ↔ 64 je 20 s) trugen 9 Leiber den CPU-Takt p95 `ms`, je Leib
    // `jeLeibMs` (das Mittel beider Paare: +2,66 und +0,79 ms für 5 Leiber); das Bild-p95 ging 41,63 → 41,66 und 33,38 → 33,42 ms
    // (das zweite Vsync-Quantum mit 4 wie mit 9). So viele leben, bis der Takt das Band `bandMs` trägt; der Ring hält zwei mehr.
    // `dreiecke`: der Haushalt der Menge am Schirm (Assassin's Creed Unity, Cournoyer GDC 2015: 300 000 Dreiecke für die Menge im
    // Bild, die Ferne ≈ 2 000 je Mensch) — die Nah-Wahl füllt ihn mit Leibern (`_tickBewohner`, `_leibPreis`)
    // `aufrufe`: die Zeichen-Aufrufe der Menge im Bild (Dudash, GPU Gems 3 Kap. 2, 2007: 9 547 Figuren in 160 instanzierten Aufrufen
    // gegen 59 726 einzelne — 6,3 je Figur ist der Weg ohne Satz; das Soll des Koordinators 6.12.: ≤ +150 über dem leeren Markt)
    preis: Object.freeze({ bandMs: 33, leiber: 9, ms: 29.14, jeLeibMs: 0.345, dreiecke: 300000, aufrufe: 150 }),
    get nahLeiber() {
        return this.preis.leiber + Math.floor((this.preis.bandMs - this.preis.ms) / this.preis.jeLeibMs);
    },
    ringHyst: 0.375,
    get ringLeiber() {
        return this.nahLeiber + 2;
    },
    gangPhasen: 16,
    // die Achsen seines Gemüts (`_bewohnerGemuet`): die Furcht, die er erinnert — die Stände des Satzes lesen sie (`_bewohnerStaende`)
    gemuet: Object.freeze(["sorrow", "chaos"]),
    gangJeTakt: 2,
    // die Ableitung nach einem Tausch des Körper-Buchs (`_bewohnerAbleitSchritte`): je Schritt EIN Kopf (warm ≈ 0,2 ms an Daetert,
    // der erste nach dem Tausch kalt bis 4 ms — mit 8 Köpfen je Schritt stand die erste Scheibe bei 13,6–34 ms, OMEN 10.12.) — der
    // Stoß b des Eimers; das Maß der Scheibe im Bild 4 ms (Soll A16), darüber meldet der Nerv
    ableitJeSchritt: 1,
    ableitMass: 4,
    platzRandM: 10,
    planH: 0.25,
    // die gezeigten Grüße der Welt, an denen der Trenner die Gruß-Form prüft (`_bewohnerGrussEnde`): die letzten so viele
    grussProben: 300,
    wendeH: 0.02,
    sprungH: 0.25,
    wegeJeTakt: 2,
    // so viele Menschen ohne berührten Pfad prüft das Werk der Pfade in EINEM Schritt (`_bewohnerPfadeWerk`: nur Kästen, je Mensch
    // ≈ 10 Pfade — der Schritt bleibt weit unter der Frist)
    pfadeOhne: 64,
    direktM: 30,
    spurM: 0.8,
    gehwegM: 3,
    gehwegBreiteM: 0.2,
    kreuzM: 3,
    get naehtM() {
        return AnazhRealm.STAND_ZUGANG.naehtM;
    },
    get vorM() {
        return AnazhRealm.STAND_ZUGANG.vorM;
    },
    kopfM: 1.8,
    rasterM: 5,
    // (die Grenze des Laufs: Weyand et al. 2010, J Appl Physiol — die Muskelfaser trägt bis 17,9 m/s; gemessen Bolt 2009 12,42 m/s)
    wegVLeibMax: 17.9,
    ausweichS: 2.5,
    ausweichRichtungen: 12,
    ausweichWahl: 6,
    tuerFreiM: 0.9,
    aufholen: 1,
    get gasseFreiM() {
        return AnazhRealm.STAND_ZUGANG.gasseFreiM;
    },
    gasseZelleM: 8,
    get anschlussN() {
        return AnazhRealm.STAND_ZUGANG.anschlussN;
    },
    // der Stand vor einer Tür erreicht sie über das Netz höchstens auf standUmweg × der Luftlinie + naehtM (`_bewohnerListe` frei)
    get standUmweg() {
        return AnazhRealm.STAND_ZUGANG.standUmweg;
    },
    auswegM: 3,
    // DER RING EINES STANDS VOR EINER TÜR (`_bewohnerListe` ringStand): Versuch v liegt vor0M + ⌊v / jeStufe⌋ · stufeM (+ bis streuM
    // aus dem Samen) von der Tür, im Winkel bis winkelRad (80°) zu beiden Seiten ihrer Richtung, nie näher als vorMinM an ihrer Wand
    // (der Saum des Grundrisses samt Kapsel); alle am Rand der Gasse (erst frei von der Spur, dann an ihr). Seine Schranke: der größte Radius.
    // Bis w28-stadt-grammatik standen die Zahlen im Rumpf der Schleife, und die Linse des Ziel-Plans las einen eigenen Ring
    // (20 m, der Wirt reicht bis 30,8 m).
    get ring() {
        return AnazhRealm.STAND_ZUGANG.ring;
    },
    spurAuswegM: 15,
    gesetzAuswegM: 60,
    standRandM: 0.75,
    umRandM: 0.15,
    linieM: 2,
    // so viele Rückwege auf das Bein geht EIN Schritt, bevor er den Rest seiner Zeit dem nächsten lässt (`_bewohnerSchritt`)
    linieN: 4,
    // so viele Pläne an ihrer Wende liest jeder Takt auch über die Frist (`_tickBewohner`, die Frühesten zuerst)
    wendeJeTakt: 16,
    lenkS: 0.1,
    fahrbahnStrafe: 3,
    fernS: 0.25,
    sohleM: 0.008,
    bildJeTakt: 64, // je Takt und Siedlung so viele Stehende, deren Stand die Karte unter ihnen liest (`_bewohnerBildNeu`)
    halbM: 0.1, // der Nerv der Halben (`_bewohnerHalb`): so tief dürfen die Füße unter dem gezeichneten Boden stehen
    halbNahM: 60, // … im Umkreis des Spielers (der Nah-Kreis, in dem das Auge den Fuß sieht)
    begegnungM: 3,
    kopfMaxRad: 1.2,
    rumpfMaxRad: 0.45,
    kopfRadS: 4.5,
    // DER BLICK FOLGT DEM REIZ (stand-lebt 2, `_bewohnerReiz`): wer steht und keinem begegnet, wendet Kopf und Rumpf dem nächsten
    // bewegten Menschen zu — Passant, Fahrer, der Spieler; der Beginn einer Bewegung fängt die Aufmerksamkeit (Abrams & Christ 2003,
    // Psychol Sci 14:427) —, der Fußgänger fixiert andere in 15 m für 500 ms (Fotios, Uttley & Fox 2018, Light Res Technol 50:511:
    // `reizM`, `reizS` — so lange hält der Blick, ehe er neu wählt); bis `augeNurRad` folgen ihm die Augen allein (Stahl 1999, Exp
    // Brain Res 126:41: die Spanne ohne Kopf 35,8°, je Seite 17,9°), darüber der Kopf bis `kopfMaxRad`, darüber der Rumpf
    reizM: 15,
    reizS: 0.5,
    augeNurRad: 0.312,
    // der Zuschauer jenseits der Nah-Wahl wendet den Leib, liegt das Geschehen mehr als 15° neben seinem Blick (ANGENOMMEN: die Hälfte
    // der ± 30°, in denen ein Blick dem Geschehen folgt — keine Quelle; `_tickBewohner`)
    fernBlickRad: Math.PI / 12,
    spielerRaumM: 0.5,
    zeugeM: 25,
    // die Ringe der Zellen des Lebens-Rasters (LIFE_FIELD.cell), über die der Fliehende den nächsten Ort ohne Gefahr sucht
    // (`_bewohnerBrandOrt`: 8 × 16 m)
    brandRinge: 8,
});

// DAS BUDGET DER LEUTE (bewohner18, Gebot 7 — die Kosten tragen Schirm und Änderung, nie die Kopfzahl): das Buch hat EINE Scheibe
// (`BILD_SCHEIBE.je["siedlung-bewohner"]`), und was nach dem festen Teil des Takts von ihr bleibt, verteilt `_leuteBudget` je Takt
// auf die Schritte der Leiber nach ihrer Größe im Bild: jeder Schritt hat einen Teiler zwischen `min` (so oft, wie sein Fehler am
// Schirm ihn braucht) und `max` (so selten, wie es sein Sprung am Schirm erlaubt) — wer klein im Bild ist, geht zuerst auf Zweien,
// Vieren, Achten, wer keiner sieht (Bedeutung 0) zuallererst. Band: Epic, Animation Budget Allocator (`a.Budget.BudgetMs` 1,0 ms für
// ALLE Skelette, `MaxTickRate` 10, `MaxTickedOffscreen` 4, `InitialEstimatedWorkUnitTime` 0,08 ms, `WorkUnitSmoothingSpeed` 5,
// `BudgetPressureSmoothingSpeed` 3); Trickfilm auf Zweien (Disney seit den 1930ern: 12 statt 24 Bilder je Sekunde, der Sprung je
// Bild zwei). `pxFehler` der Sprung am Schirm, den ein ausgelassener Schritt höchstens trägt (Zweien: zwei Bildpunkte bei
// `LOD_SCHIRM.px` 1) · `blindS` so lange geht ein Ungesehener höchstens nicht (sein Ausweichen ist ein gerader Schritt) ·
// `startMs` die Kosten eines Schritts vor der ersten Messung · `glattS` / `festS` die Glättung (je Sekunde) der Kosten je Schritt
// und des festen Teils. Leser: `_tickBewohner` (der Gang jedes Leibs draußen).
AnazhRealm.LEUTE_BUDGET = Object.freeze({ pxFehler: 2, blindS: 1, startMs: 0.08, glattS: 5, festS: 3 });

// DIE BLASE (bewohner19, Schöpfer 7.12. — EIN Gesetz für Leute, Verkehr, Fauna und Wetter; S.T.A.L.K.E.R. A-Life, GSC 2007: „online“
// nur im Radius ≈ 150 m um den Spieler): wer in ihr steht, ist eine Person der CPU (Takt, Ausweichen, Blick); wer draußen steht, ist
// die Funktion seiner Uhr und in keiner Schleife je Bild. Ihr Radius ist die weiteste WIRKUNG des Spielers auf ein Wesen (`wirkungM`:
// heute die Tat vor Zeugen, `BEWOHNER.zeugeM` 25 m — ein Werkzeug, das weiter reicht, der Bogen, hebt ihn) und der Weg, den der
// Spieler geht, bis das Radar (`radarS`) das Wesen wieder fragt. `blaseR(spielerMS)` → Meter. Die Frage „wer ist drin“ stellt EINE
// Funktion, `_blaseDrin(x, z, r, mitte)` (siedlung-verkehr). Leser: `_bewohnerRuhig`.
AnazhRealm.BLASE = Object.freeze({
    get wirkungM() {
        return AnazhRealm.BEWOHNER.zeugeM;
    },
    get radarS() {
        return AnazhRealm.LEUTE_BUDGET.blindS;
    },
});
AnazhRealm.blaseR = (spielerMS, B = AnazhRealm.BLASE) => B.wirkungM + Math.max(0, spielerMS) * B.radarS;

// DER VERTEILER DER SCHEIBE (rein, je Takt): `E` die Einheiten `{ sig, min, max, rate }` (sig die Größe im Bild, 0 = ungesehen),
// `kosten` ms je Schritt, `budget` ms je Takt. Jeder beginnt bei `min`; trägt die Scheibe die Last (Σ kosten / rate) nicht, wird
// der Teiler des Kleinsten im Bild verdoppelt bis `max`, dann der des Nächstgrößeren — wer groß im Bild ist, bleibt zuletzt.
// Liefert die Last in ms je Takt nach der Verteilung (`rate` jeder Einheit steht gesetzt).
AnazhRealm.leuteRaten = (E, kosten, budget) => {
    let last = 0;
    for (const e of E) last += kosten / (e.rate = e.min);
    if (last <= budget) return last;
    E.sort((a, c) => a.sig - c.sig);
    for (const e of E) {
        while (e.rate < e.max && last > budget) {
            const neu = Math.min(e.max, e.rate * 2);
            last += kosten / neu - kosten / e.rate;
            e.rate = neu;
        }
        if (last <= budget) break;
    }
    return last;
};

// DAS BILD DES BESTANDS (`_bestandBild`, `_bestandTausch`, `_verkehrLadung`): tauschM = so nah steht der Spieler am Stand (dem
// Punkt hinter der Theke), damit die Taste des Verbs tauscht · kisteM = der Abstand der Kisten (der Bauplan `kiste`, 0,6 m) ·
// seiteM = so weit seitlich des Händlers steht die erste Kiste (der Tritt des Stands reicht 1,45 m, fachwerk AUSSTATTUNG
// marktstand) · taktS = so oft (Bild-Uhr) prüft der Takt sie (so nah am Auge zeichnet ein Stand seine Kisten: der Rand am Schirm `ware`, foundry-core T.rand)
AnazhRealm.BESTAND_BILD = Object.freeze({ tauschM: 3, kisteM: 0.62, seiteM: 1.9, taktS: 1 });

// DIE NÄCHSTEN KNOTEN AUS DEM RASTER (Lehre 25: der billige Filter zuerst): je Zelle (`gasseZelleM` × 3) ihre Knoten; die
// Frage eines Punkts geht Ring um Ring, bis seine n nächsten näher liegen als der nächste Ring — dieselben n wie die
// Reihe über alle, nah zuerst. Bis w28-ziel-plan ordnete jede Probe eines Stands jeden Knoten des Plans (an der
// Metropole 1 765), mit den Ständen der Bindung (bis zu drei mehr je Kopf) trug die Liste 135 statt 80 s Probe.
// Leser: `_bewohnerListe`, `_bewohnerGrundGang` (das Raster des Grunds, gemerkt AM Grund: `G.raster`).
AnazhRealm._knotenRaster = (K, Z = 3 * AnazhRealm.BEWOHNER.gasseZelleM) => {
    const R = new Map();
    K.forEach((k, i) => {
        const c = Math.floor(k.x / Z) * 2097152 + Math.floor(k.z / Z);
        const l = R.get(c);
        if (l) l.push(i);
        else R.set(c, [i]);
    });
    return (x, z, n) => {
        const [ix, iz, L] = [Math.floor(x / Z), Math.floor(z / Z), []];
        for (let ring = 0; ring < 96; ring++) {
            for (let a = -ring; a <= ring; a++)
                for (let c = -ring; c <= ring; c += Math.abs(a) === ring ? 1 : 2 * ring || 1)
                    for (const i of R.get((ix + a) * 2097152 + iz + c) || [])
                        L.push({ i, k: K[i], d: (K[i].x - x) ** 2 + (K[i].z - z) ** 2 });
            if (L.length < n) continue;
            L.sort((p, q) => p.d - q.d || p.i - q.i);
            if (L[n - 1].d <= (ring * Z) ** 2) break;
        }
        return L.sort((p, q) => p.d - q.d || p.i - q.i).slice(0, n);
    };
};
