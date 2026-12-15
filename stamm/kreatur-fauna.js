class AnazhRealm_kreatur_fauna {
    // ===== ATLAS · Kreatur/fauna — Vögel · Schwarm · Fische · Bestäuber — die Fauna als Funktion der Welt =====
    // DIE VÖGEL (Klang K1, tetrapoda VOGEL_GESETZ): jeder Vogel-Ruf hat einen Leib — gesehen = gehört. Je Takt die Reviere im
    // Hör-Kreis des Ohrs (klang:UMWELT.stimmen.vogel.hoerweiteM), je Revier seine Bahn auf der Uhr der Welt
    // (`spielZeit`: sie reist im Stand und im Netz — jeder Peer und jeder Reload sieht dieselben Vögel): wer singt,
    // fliegt und wird gezeichnet, wer schweigt, sitzt im Gras. `state.voegel` trägt die singenden Leiber ({x, y, z}) — die
    // EINE Quelle, die das Ohr liest (`_umweltLage`). Die Karte merkt je Zelle ihre Würfe und ihr Revier (`_vogelZelle`);
    // je Takt frischt eine Zelle Leben und Deckung nach (Pflanzen, Fällen, Pflege), ferne fallen — die Kosten hängen am
    // Hör-Kreis, nie an der Welt. Gezeichnet wird in EINEM Pool (`_kleintierZeichnen`: EIN Programm, EIN Befehl), je Vogel EINE
    // Instanz seiner Gestalt, die Flügel im Schlag. Danach der Schwarm (`_vogelSchwarmTakt`, luftwasser.K5): derselbe Leib und
    // Stoff, sein eigener Pool, fern EIN Agent.
    _vogelTakt() {
        const st = this.state;
        const pm = st.playerMesh;
        if (!pm || !st.scene) return;
        const VG = AnazhRealm._vogelGesetz();
        const V = VG.V;
        const hw = AnazhRealm._umweltGesetz().UMWELT.stimmen.vogel.hoerweiteM;
        const welt = AnazhRealm._saatJe(this);
        let vk = this._vogelKarte;
        if (!vk || vk.welt !== welt)
            vk = this._vogelKarte = {
                welt,
                saat: parseInt(this._fastHash(welt + "-vogel"), 16) >>> 0,
                zellen: new Map(),
            };
        const { x: px, y: py, z: pz } = pm.position;
        const Z = V.zelleM;
        const r = Math.ceil(hw / Z);
        if (vk.zellen.size > 4 * (2 * r + 1) * (2 * r + 1))
            for (const [k, c] of vk.zellen)
                if (Math.abs(c.ix * Z - px) > 2 * hw || Math.abs(c.iz * Z - pz) > 2 * hw) vk.zellen.delete(k);
        const wf = this._weatherFieldFor(st.weather);
        const anteil = VG.lied(this._sonnenRichtung().y, wf.rain, this._windAt(px, pz, this._bildZeit).staerke, V);
        const uhr = st.spielZeit;
        // DIE FRISCHE DER ZELLE AN DER WELT-UHR (w28-funktion-welt-2): Leben und Deckung jeder Zelle frischen je frischeS der Uhr
        // nach (dieselbe Frist wie der Schwarm), versetzt um ihren eigenen Wurf `u` — die Kosten verteilen sich über die Frist,
        // und ein Sprung der Uhr frischt jede. Bis hier frischte EINE Zelle je Takt reihum: wie alt die Deckung einer Zelle war,
        // hing an der Zahl der Takte seit dem Boot, nie an der Uhr (A gegen A an d8162244: `dorf|instanzen|vogel` anders).
        const F = V.schwarm.frischeS;
        const b = this._vogelBahnAus || (this._vogelBahnAus = {});
        const voegel = st.voegel || (st.voegel = []);
        const kreise = this._vogelKreise || (this._vogelKreise = []);
        const E = this._wegUhr().E;
        const ix0 = Math.floor(px / Z);
        const iz0 = Math.floor(pz / Z);
        let [n, nk] = [0, 0];
        for (let ix = ix0 - r; ix <= ix0 + r; ix++)
            for (let iz = iz0 - r; iz <= iz0 + r; iz++) {
                const k = ix * 1048576 + iz;
                let c = vk.zellen.get(k);
                if (!c) vk.zellen.set(k, (c = this._vogelZelle(vk, { ix, iz }, uhr, F)));
                else if (c.frisch !== Math.floor(uhr / F + c.u)) this._vogelZelle(vk, c, uhr, F);
                if (!c.revier) continue;
                // DER SCHWEIGENDE VOGEL SITZT (Buch Tier, leben.tiere.arten S1): außerhalb seines Singflugs ist er am Boden seines
                // Reviers (das Gesetz: „am Boden schweigt er“, von dort steigt er auf) — er sitzt an der Mitte, die Schwingen
                // angelegt, mit dem Blick seines Kreises. Bis hier fiel er mit dem letzten Ton aus der Welt: je Revier flog er den
                // kleineren Teil der Periode, und zwei Spielgänge derselben Stunde an denselben Orten sahen den Singvogel einmal im
                // Bild und einmal nie. Der Aufstieg beginnt an derselben Stelle (vogelBahn: Kreis und Höhe wachsen stetig aus
                // null) — er springt nie.
                const fliegt = VG.bahn(c.wurf, anteil, uhr, c.deckung, V, b);
                if (!fliegt) [b.dx, b.dz, b.h, b.gier, b.schlag] = [0, 0, 0, c.wurf[3] * 2 * Math.PI, 0];
                const x = c.x + b.dx;
                const y = c.y + b.h;
                const z = c.z + b.dz;
                // DER LEIB DES REVIERS (EIN Objekt je Zelle): seine Lage jetzt für Ohr, Strouhal und die Arten im Bild, seine
                // Kreis-Zeile für den Stoff (`_vogelKreisZeile`) — gezeichnet wird jedes Revier, dessen MITTE im Hör-Kreis liegt
                // (die Bahn verlässt ihn nicht mitten im Kreis, die Zeile steht, solange der Spieler im Kreis der Zelle bleibt)
                const v = c.leib || (c.leib = { kreis: new Float64Array(8) });
                v.x = x;
                v.y = y;
                v.z = z;
                v.gier = b.gier;
                v.schlag = b.schlag;
                v.sitzt = !fliegt;
                // das Kleid des Reviers (VOGEL_GESETZ.leib.weibAnteil): das Weibchen braun, das Männchen schwarz — fest am Wurf der Zelle
                v.weib = (c.wurf[3] * 997) % 1 < V.leib.weibAnteil;
                if (Math.hypot(c.x - px, c.z - pz) < hw) {
                    AnazhRealm._vogelKreisZeile(c, E, V, v.kreis);
                    kreise[nk++] = v;
                }
                if (!(Math.hypot(x - px, y - py, z - pz) < hw)) continue;
                voegel[n++] = v;
            }
        voegel.length = n;
        kreise.length = nk;
        this._kleintierZeichnen(kreise, "vogel", "vogelPool", "vogel", true);
        // DAS FENSTER DES LIEDS gilt jedem Revier gleich (der Anteil der Welt): zwei Zahlen des Stoffs je Takt, keine Zeile
        const U = st.vogelPool && st.vogelPool.mesh.material.userData.kreisU;
        if (U) {
            const Fl = V.flug;
            const S = Fl.periodeS * Fl.dutyMax * (anteil > 0 ? (anteil < 1 ? anteil : 1) : 0);
            const k = (S - 2 * Fl.steigS) / Fl.steigS;
            U.S.value = S;
            U.kk.value = k > 0 ? (k >= 1 ? 1 : k * k * (3 - 2 * k)) : 0;
            U.g.value = Math.max(0, -st.gravity); // das Gesetz der Welt (`_weltGesetz`): die Querneigung im Kreis folgt ihr
        }
        this._vogelSchwarmTakt(this._sonnenRichtung().y, wf.rain);
    }
    // DER SCHWARM (luftwasser.K5, tetrapoda VOGEL_GESETZ.schwarm): fern EIN Agent. Je Takt die Schwarm-Zellen um das Auge
    // (sichtM): je Zelle einmal ihr Wurf (Mitte, Würfe), je frischeS ihr Revier aus der Kronen-Deckung der Mitte, je fliegendem Schwarm sein
    // ZENTRUM auf der Uhr der Welt (`schwarmZentrum`: jeder Peer und jeder Reload sieht denselben Schwarm). Jenseits von sichtM
    // oder mit der Hülle außer dem Blick (`_frustumCache`) rechnet er nur das; im Bild trägt er seine Glieder, nah (nahM) fliegen
    // sie im Verband (`_schwarmVerband`: verbandZug wie die Herde, die Separation über das Gitter). Die Kosten hängen an den
    // Gliedern im Bild, nie an der Welt. Gezeichnet über
    // `_kleintierZeichnen` in EINEN Pool (Gestalt und Stoff der Sänger: EIN Programm, EIN Befehl). Das Zentrum ist das LEITTIER
    // (`_schwarmLeittier`, luftwasser.K2 Staffel 2): die Uhr, bis der Spieler es aufscheucht — dann flieht der Pulk mit ihm
    // und landet in der Ruhe auf einer Krone der Welt. `state.schwarm` trägt die Lage des Takts: fliegende Schwärme, Schwärme
    // und Glieder im Bild, nahe Schwärme, Paare der Separation, fliehende und sitzende Schwärme.
    _vogelSchwarmTakt(sonne, regen) {
        const st = this.state;
        const cam = st.camera;
        if (!cam) return;
        const VG = AnazhRealm._vogelGesetz();
        const V = VG.V;
        const S = V.schwarm;
        const welt = AnazhRealm._saatJe(this);
        let sk = this._schwarmKarte;
        if (!sk || sk.welt !== welt)
            sk = this._schwarmKarte = {
                welt,
                saat: parseInt(this._fastHash(welt + "-schwarm"), 16) >>> 0,
                zellen: new Map(),
                lagen: new Float32Array(3 * S.glieder[1]),
                gitter: {},
                zentrum: {},
                glied: {},
                kugel: new THREE.Sphere(),
                voegel: [],
            };
        const { x: ax, y: ay, z: az } = cam.position;
        const Z = S.zelleM;
        const r = Math.ceil(S.sichtM / Z);
        if (sk.zellen.size > 4 * (2 * r + 1) * (2 * r + 1))
            for (const [k, c] of sk.zellen)
                if (Math.abs(c.ix * Z - ax) > 2 * S.sichtM || Math.abs(c.iz * Z - az) > 2 * S.sichtM)
                    sk.zellen.delete(k);
        const lage = st.schwarm || (st.schwarm = {});
        Object.assign(lage, { fliegen: 0, imBild: 0, glieder: 0, nah: 0, paare: 0, flucht: 0, sitzt: 0 });
        const F = this._frustumCache;
        const f = S.form;
        const uhr = st.spielZeit;
        const zt = sk.zentrum;
        const p = sk.lagen;
        const voegel = sk.voegel;
        const zeugen = sk.zeugen || (sk.zeugen = []); // je ziehendem Schwarm im Bild: Zelle, erstes Glied, Glieder, nah
        zeugen.length = 0;
        let n = 0;
        const ix0 = Math.floor(ax / Z);
        const iz0 = Math.floor(az / Z);
        for (let ix = ix0 - r; ix <= ix0 + r; ix++)
            for (let iz = iz0 - r; iz <= iz0 + r; iz++) {
                const k = ix * 1048576 + iz;
                let c = sk.zellen.get(k);
                if (!c) {
                    const w = (j) => VG.wurf(sk.saat, ix, iz, j);
                    c = {
                        ix,
                        iz,
                        x: (ix + w(1)) * Z,
                        z: (iz + w(2)) * Z,
                        u: w(0),
                        wurf: [w(3), w(4), w(5), w(6), w(7)],
                    };
                    sk.zellen.set(k, c);
                }
                // das Revier folgt der Deckung (Pflanzen, Fällen; die Karte der Kronen steht erst nach dem Boot): je frischeS neu
                if (!(Math.abs(uhr - c.frisch) <= S.frischeS)) {
                    c.frisch = uhr;
                    c.revier = VG.schwarmRevier(c.u, this._kronenStreuAt(c.x, c.z), V);
                }
                if (!c.revier || !VG.schwarmZentrum(c.wurf, uhr, sonne, regen, V, zt)) {
                    c.leit = null;
                    continue;
                }
                lage.fliegen++;
                // das LEITTIER trägt das Zentrum: die Uhr, bis ein Ereignis (der Spieler, die Ruhe, die Krone) es führt
                const L = this._schwarmLeittier(c, zt, uhr);
                const [x, y, z] = [L.x, L.y, L.z];
                lage.flucht += L.modus === "flieht";
                lage.sitzt += L.modus === "sitzt";
                // die Hülle: der Ball der Formation, atmend und mit Welle und Zittern (großzügig: die Längs-Achse × 1,5)
                const huelle =
                    1.5 * f[0] * S.abstandM * Math.cbrt((zt.n * S.raumJeGlied) / (4.18879 * f[0] * f[1] * f[2])) + 1;
                if (Math.hypot(x - ax, z - az) > S.sichtM + huelle) continue;
                if (F && !F.intersectsSphere(sk.kugel.set(sk.kugel.center.set(x, y, z), huelle))) continue;
                lage.imBild++;
                lage.glieder += zt.n;
                const nah = Math.hypot(x - ax, y - ay, z - az) < S.nahM + huelle;
                lage.nah += nah;
                lage.paare += this._schwarmVerband(c, zt, x, y, z, uhr, nah, voegel, n);
                for (let i = 0; i < zt.n; i++, n++) {
                    const v = voegel[n];
                    v.x = p[3 * i];
                    v.y = p[3 * i + 1];
                    v.z = p[3 * i + 2];
                }
            }
        voegel.length = n;
        this._kleintierZeichnen(voegel, "vogel", "vogelSchwarmPool", "vogel");
        for (let i = 0; i < zeugen.length; i += 4)
            this._tierStrouhalFlug(zeugen[i], zeugen[i + 1], zeugen[i + 2], zeugen[i + 3], uhr); // leben.tiere.bewegung S2
    }
    // DER VERBAND DES SCHWARMS (luftwasser.K2, tetrapoda verbandZug — derselbe Zug wie die Herde): c die Zelle, zt ihr Zentrum
    // in diesem Takt an (x, y, z). Der Zustand je Glied (`c.verband`: Lage und Lauf im Kurs-Rahmen des Zentrums, quer und
    // längs) entsteht aus dem Wurf der Formation (`schwarmGlied`). Nah, je Takt der Welt-Uhr bis verband.dtMax: jedes Glied
    // wünscht seinen Kurs (`schwarmWunsch`), verbandZug zieht ihn zum Leittier (das Zentrum, leit) und zu den Gliedern
    // i + 1 + m·⌊n/k⌋ (k = maxNachbarn − 1 neben dem Leittier; VERHALTEN.herde, der Paar-Raum raumM), es fliegt ihn, die
    // Separation hält die Paare auseinander. Fern trägt das Zentrum die Formation in seinem Rahmen (gedreht mit seinem Kurs).
    // Die Höhe ist die Scheibe der Funktion, der Blick der Lauf. Das Tempo ist das des Leittiers (zt.tempo: die Flucht, der
    // Anflug). SITZT das Leittier, sitzt jedes Glied auf seinem Platz der Kuppel seiner Krone (`schwarmSitz`, die Schwingen
    // angelegt); im Anflug binnen bremsM sinkt jedes Glied mit der Nähe auf ihn. Schreibt die Lagen in die Karte (`lagen`),
    // Blick, Schlag und Sitz in voegel ab n0; liefert die Paare der Separation.
    _schwarmVerband(c, zt, x, y, z, uhr, nah, voegel, n0) {
        const VG = AnazhRealm._vogelGesetz();
        const V = VG.V;
        const S = V.schwarm;
        const sk = this._schwarmKarte;
        const [g, p, n] = [sk.glied, sk.lagen, zt.n];
        const [co, si] = [Math.cos(zt.gier), Math.sin(zt.gier)];
        const tempo = zt.tempo >= 0 ? zt.tempo : S.tempoMs;
        const leit = c.leit;
        const krone = leit && leit.krone;
        let vb = c.verband;
        // DER FADEN REISST wie der des Leittiers (`_schwarmLeit`, leittier.dtMax): lag mehr als verband.dtMax Welt-Uhr ohne Takt
        // dazwischen (fern, Pause, die gestellte Uhr), gilt wieder der Wurf der Formation zu dieser Uhr. Bis hier trug der Verband
        // die Lagen des letzten Flugs über jeden Sprung: zwei Boots derselben Welt zur selben Uhr hielten die Formation, die ihre
        // verschieden vielen Takte vor dem Sprung flogen (A gegen A an 88b3f266: `_schwarmKarte` lage · lauf · welt anders).
        if (vb && !(uhr - vb.zeit >= 0 && uhr - vb.zeit <= S.verband.dtMax)) vb = null;
        if (!vb || vb.n !== n) {
            vb = c.verband = { n, lage: new Float32Array(2 * n), lauf: new Float32Array(2 * n), zeit: uhr };
            for (let i = 0; i < n; i++) {
                VG.glied(i, n, uhr, c.wurf[0], zt.gier, V, g);
                vb.lage[2 * i] = co * g.x - si * g.z;
                vb.lage[2 * i + 1] = si * g.x + co * g.z;
                vb.lauf[2 * i + 1] = tempo;
            }
        }
        const L = vb.lage;
        const U = vb.lauf;
        if (leit && leit.modus === "sitzt") {
            for (let i = 0; i < n; i++) {
                VG.sitz(i, n, krone.r, V, g);
                p[3 * i] = krone.x + g.x;
                p[3 * i + 1] = krone.y + g.y;
                p[3 * i + 2] = krone.z + g.z;
                const v = voegel[n0 + i] || (voegel[n0 + i] = {});
                // je Glied ohne Array (w27-takt-gc: die Destrukturierung baute je Vogel und Bild eines)
                v.gier = g.gier;
                v.schlag = 0;
                v.sitzt = true;
                // der Rahmen dieses Takts trägt den Sitz: fliegt der Pulk auf, fliegt jedes Glied von seinem Platz
                const rx = p[3 * i] - x,
                    rz = p[3 * i + 2] - z;
                L[2 * i] = co * rx - si * rz;
                L[2 * i + 1] = si * rx + co * rz;
            }
            U.fill(0);
            Object.assign(vb, { zeit: uhr, x, z, gier: zt.gier });
            return 0;
        }
        const dt = uhr - vb.zeit;
        const fliegt = nah && dt > 0 && dt <= S.verband.dtMax;
        // der Rahmen der Lagen: das Zentrum des Vor-Takts (es fliegt) oder dieses (es trägt); Rahmen → Welt: x = c·q + s·l,
        // z = −s·q + c·l
        const [bx, bz, bg] = fliegt ? [vb.x, vb.z, vb.gier] : [x, z, zt.gier];
        const [bc, bs] = [Math.cos(bg), Math.sin(bg)];
        const W = vb.welt || (vb.welt = new Float32Array(2 * n));
        for (let i = 0; i < n; i++) {
            p[3 * i] = bx + bc * L[2 * i] + bs * L[2 * i + 1];
            p[3 * i + 2] = bz - bs * L[2 * i] + bc * L[2 * i + 1];
            W[2 * i] = bc * U[2 * i] + bs * U[2 * i + 1];
            W[2 * i + 1] = -bs * U[2 * i] + bc * U[2 * i + 1];
            VG.glied(i, n, uhr, c.wurf[0], zt.gier, V, g);
            p[3 * i + 1] = y + g.y;
            const v = voegel[n0 + i] || (voegel[n0 + i] = {});
            v.schlag = g.schlag;
            v.sitzt = false;
        }
        // DER SCHLAG IM REISEFLUG (leben.tiere.bewegung#2, tetrapoda `vogelSchlag` · `stImBand`): zieht der Pulk im Tempo des
        // Schwarms, liegt St = f·A/U seines Gesetzes im Band des Nervs, sonst ein Bruch im selben Bild (EINE Meldung je Schwarm). Das
        // erste Glied ist der Zeuge des Bilds (`_tierStrouhalFlug`: Takt aus seinem gezeichneten Schlag, Tempo aus seinem Weg). Flucht,
        // Anflug und Landung reisen nicht (Taylor et al. 2003: das Band gilt dem Reiseflug).
        if (!leit || leit.modus === "zieht") {
            const TC = globalThis.__tetrapodaCore;
            const Ns = TC.stImBand(TC.vogelSchlag(V, tempo).st);
            if (Ns.bruch && !c._stBruch) {
                c._stBruch = true; // (EINE Meldung je Schwarm: der Nerv ist ein Zeuge, keine Flut)
                this._bruchMelden(`TIER-SCHLAG: der Schwarm bei ${x.toFixed(1)},${z.toFixed(1)} reist mit ${tempo.toFixed(1)} m/s bei St ${Ns.st.toFixed(3)}, Band des Nervs ${TC.ST_NERV.join("–")} · Täter: stamm/kreatur-fauna.js _schwarmVerband (tetrapoda vogelSchlag, Buch tiere)`, new Error("strouhal")); // prettier-ignore
            }
            if (n > 0) sk.zeugen.push(c, n0, n, nah); // der Zeuge liest das GEZEICHNETE nach dem Zeichnen (`_tierStrouhalFlug`)
        } else c._st = null;
        let paare = 0;
        if (fliegt) {
            const K = AnazhRealm._steuerGesetz();
            const H = AnazhRealm._verhaltenGesetz().herde;
            const raum = S.raumM / 2;
            const k = Math.min(H.maxNachbarn - 1, n - 1);
            const schritt = Math.floor(n / k);
            const E = sk.eintraege || (sk.eintraege = []);
            for (let m = 0; m <= k; m++) E[m] = E[m] || { x: 0, z: 0, vx: 0, vz: 0, raum, leit: false };
            E.length = k + 1;
            Object.assign(E[0], { x, z, vx: tempo * si, vz: tempo * co, raum, leit: true });
            const N = vb.neu || (vb.neu = new Float32Array(2 * n));
            const w = sk.wunsch || (sk.wunsch = { x: 0, z: 0 });
            const zug = sk.zug || (sk.zug = { x: 0, z: 0, n: 0 });
            for (let i = 0; i < n; i++) {
                for (let m = 1; m <= k; m++) {
                    const j = (i + 1 + (m - 1) * schritt) % n,
                        e = E[m];
                    e.x = p[3 * j];
                    e.z = p[3 * j + 2];
                    e.vx = W[2 * j];
                    e.vz = W[2 * j + 1];
                }
                VG.wunsch(i, uhr, zt.gier, V, w, tempo);
                K.verbandZug(p[3 * i], p[3 * i + 2], w.x, w.z, tempo, raum, E, H, zug);
                N[2 * i] = zug.x;
                N[2 * i + 1] = zug.z;
            }
            for (let i = 0; i < n; i++) {
                W[2 * i] = N[2 * i];
                W[2 * i + 1] = N[2 * i + 1];
                p[3 * i] += W[2 * i] * dt;
                p[3 * i + 2] += W[2 * i + 1] * dt;
            }
            paare = VG.separation(p, n, S.raumM, sk.gitter);
        }
        // DER ANFLUG: binnen bremsM vor der Krone sinkt jedes Glied mit der Nähe (smoothstep) auf seinen Platz der Kuppel
        const a = leit && leit.modus === "landet" ? 1 - Math.hypot(krone.x - x, krone.z - z) / S.leittier.bremsM : 0;
        if (a > 0) {
            const b = a * a * (3 - 2 * a);
            for (let i = 0; i < n; i++) {
                VG.sitz(i, n, krone.r, V, g);
                p[3 * i] += (krone.x + g.x - p[3 * i]) * b;
                p[3 * i + 1] += (krone.y + g.y - p[3 * i + 1]) * b;
                p[3 * i + 2] += (krone.z + g.z - p[3 * i + 2]) * b;
            }
        }
        // zurück in den Rahmen dieses Takts (Welt → Rahmen: q = c·x − s·z, l = s·x + c·z); der Blick längs des Laufs
        for (let i = 0; i < n; i++) {
            const [rx, rz] = [p[3 * i] - x, p[3 * i + 2] - z];
            L[2 * i] = co * rx - si * rz;
            L[2 * i + 1] = si * rx + co * rz;
            U[2 * i] = co * W[2 * i] - si * W[2 * i + 1];
            U[2 * i + 1] = si * W[2 * i] + co * W[2 * i + 1];
            voegel[n0 + i].gier = zt.gier + Math.atan2(U[2 * i], U[2 * i + 1]);
        }
        Object.assign(vb, { zeit: uhr, x, z, gier: zt.gier });
        return paare;
    }
    // DAS LEITTIER DES SCHWARMS (luftwasser.K2 Staffel 2, tetrapoda schwarmLeittier): c die Zelle, zt ihr Zentrum der Uhr in
    // diesem Takt. Der Zustand c.leit trägt die Ereignisse — der Spieler (sein Leib) scheucht es auf, in der Ruhe nennt der
    // Wirt die Krone (`_schwarmKrone`), eine gefällte Krone lässt es auffliegen (die Karte trägt sie nicht mehr); über
    // leittier.dtMax ohne Takt (fern, Pause, gestellte Uhr) gilt wieder die Uhr. Liefert c.leit (Welt: x, y, z, gier, tempo,
    // modus) und setzt Kurs und Tempo des Zentrums (zt.gier, zt.tempo) für den Verband.
    _schwarmLeittier(c, zt, uhr) {
        const VG = AnazhRealm._vogelGesetz();
        const V = VG.V;
        const E = V.schwarm.leittier;
        const sk = this._schwarmKarte;
        const ziel = sk.ziel || (sk.ziel = { x: 0, y: 0, z: 0, gier: 0 });
        [ziel.x, ziel.z, ziel.gier] = [c.x + zt.dx, c.z + zt.dz, zt.gier];
        // DIE EBENE DES ZUGS (platz7 9.12., leben.tiere.bewegung#2): der Schwarm zieht in der Ebene über dem höchsten Boden seines
        // Kreises (die Mitte und acht Punkte des Kreises um die Zelle), nie im Auf und Ab des Bodens unter dem Kreis-Punkt — bis hier
        // trug der Weg im Bild das Steigen über jeden Hügel: U 13 → 15,6 m/s, St aus dem Bild 0,209 → 0,174 (unter Taylors 0,2 bei
        // gleichem Takt und Ausschlag). Ein Gedächtnis der Zelle, je frischeS neu wie ihr Revier (der Boden ändert sich mit Erdbau).
        if (!(Math.abs(uhr - c.ebeneUhr) <= V.schwarm.frischeS)) {
            const S = V.schwarm;
            const R = S.radiusM[0] + (S.radiusM[1] - S.radiusM[0]) * c.wurf[1];
            let b = this._terrainMacroSurfaceY(c.x, c.z);
            for (let k = 0; k < 8; k++)
                b = Math.max(
                    b,
                    this._terrainMacroSurfaceY(c.x + R * Math.cos(k * 0.785398), c.z + R * Math.sin(k * 0.785398))
                );
            [c.ebene, c.ebeneUhr] = [b, uhr];
        }
        const boden = c.ebene;
        ziel.y = boden + zt.h;
        let L = c.leit;
        const dt = L ? uhr - L.zeit : 0;
        if (!L || !(dt >= 0 && dt <= E.dtMax)) L = c.leit = { modus: "zieht", krone: null };
        L.zeit = uhr;
        const wk = this.state.wegeKarte;
        if (L.krone && !(wk && wk.kronen.get(L.krone.schluessel) === L.krone.c))
            [L.modus, L.krone] = [L.modus === "sitzt" ? "kehrt" : "sucht", null];
        const s = this.state.playerMesh.position;
        const unter = L.modus === "zieht" ? boden : this._terrainMacroSurfaceY(L.x, L.z);
        VG.leittier(L, uhr, dt, s, ziel, unter, c.wurf, V);
        if (L.modus === "sucht") {
            L.krone = this._schwarmKrone(L.x, L.z, s, E.kroneSuchM, L.ruheM);
            L.modus = L.krone ? "landet" : "kehrt";
            VG.leittier(L, uhr, dt, s, ziel, unter, c.wurf, V);
        }
        [zt.gier, zt.tempo] = [L.gier, L.tempo];
        return L;
    }
    // DIE KRONE ZUM LANDEN: die nächste Krone der Kronen-Karte (`wegeKarte.kronen` über ihren Raum-Index) binnen suchM um
    // (x, z), die ruheM fern vom Spieler s steht (die Ruhe) und deren Scheitel das Bild trägt (`_kronenOben`: der höchste
    // Punkt seiner gezeichneten Slots) — {schluessel, c, x, y (der Scheitel), z, r} oder null. Die Kosten hängen am Streifen der
    // Index-Zellen um den Ort, nie am Bestand, und fallen einmal je Ruhe.
    _schwarmKrone(x, z, s, suchM, ruheM) {
        const wk = this.state.wegeKarte;
        if (!wk || !wk.kronen.size) return null;
        const Z = AnazhRealm.LAUB_STREU.zelleM;
        let [best, bd] = [null, suchM];
        for (let ix = Math.floor((x - suchM) / Z); ix <= Math.floor((x + suchM) / Z); ix++)
            for (let iz = Math.floor((z - suchM) / Z); iz <= Math.floor((z + suchM) / Z); iz++) {
                const zelle = wk.kronenZellen.get(ix + "," + iz);
                if (zelle)
                    for (const [k, c] of zelle) {
                        const d = Math.hypot(c[0] - x, c[1] - z);
                        if (!(d < bd) || Math.hypot(c[0] - s.x, c[1] - s.z) < ruheM) continue;
                        const oben = this._kronenOben(c);
                        if (Number.isFinite(oben))
                            [best, bd] = [{ schluessel: k, c, x: c[0], y: oben, z: c[1], r: c[2] }, d];
                    }
            }
        return best;
    }
    // DIE ZELLE der Vogel-Karte: ihre Würfe (einmal: das Revier, die Mitte, die Bahn) und ihr Revier aus Leben und Deckung an
    // der Mitte (je Aufruf neu; die Deckung hebt auch den Singflug über das Dach); die Mitte steht auf der EINEN 2D-Höhe, im
    // Wasser wohnt keiner. `frisch`: die Stufe der Uhr (je F Sekunden, versetzt um den Wurf u), in der sie frischte.
    _vogelZelle(vk, c, uhr, F) {
        const VG = AnazhRealm._vogelGesetz();
        if (!c.wurf) {
            const w = (k) => VG.wurf(vk.saat, c.ix, c.iz, k);
            c.x = (c.ix + w(1)) * VG.V.zelleM;
            c.z = (c.iz + w(2)) * VG.V.zelleM;
            c.y = this._terrainMacroSurfaceY(c.x, c.z);
            c.u = w(0);
            c.wurf = [w(3), w(4), w(5), w(6)];
        }
        c.frisch = Math.floor(uhr / F + c.u);
        c.deckung = this._kronenStreuAt(c.x, c.z);
        c.revier = !this._nassAt(c.x, c.z) && VG.revier(c.u, this.auraAt(c.x, c.z).lebendig, c.deckung, VG.V);
        return c;
    }
    // DIE FISCHE (luftwasser.K3, tetrapoda FISCH_GESETZ): je Takt die Zellen binnen nahM um das Auge — je Zelle einmal ihr Stand
    // (`_fischZelle`: der Kolk aus ihren Würfen), je Stand seine Fische mit Lage, Gier und Flucht, je Takt ihr Schritt im Gesetz:
    // die Rheotaxis liest die EINE Strömung (`_waterFlowAt`) am Ort JEDES Fischs, die Flucht den Spieler. Je Takt frischt eine
    // Zelle nach (Pegel, Graben, Stau ändern den Lauf), ferne fallen — die Kosten hängen am Auge, nie an der Welt. Gezeichnet in
    // EINEM Pool (`_kleintierZeichnen`, tier:fisch).
    _fischTakt(dt) {
        const st = this.state;
        const pm = st.playerMesh;
        if (!pm || !st.scene) return;
        const FG = AnazhRealm._fischGesetz();
        const F = FG.F;
        const welt = AnazhRealm._saatJe(this);
        let fk = this._fischKarte;
        // die Karte gehört der Welt UND dem Bau ihrer Zellen: tauscht der Stamm `_fischZelle`, baut die neue Hand ihre Stände neu
        if (!fk || fk.welt !== welt || fk.bau !== this._fischZelle)
            fk = this._fischKarte = {
                welt,
                bau: this._fischZelle,
                saat: parseInt(this._fastHash(welt + "-fisch"), 16) >>> 0,
                zellen: new Map(),
                fische: new Map(),
                lebt: new Set(),
                liste: [],
                lauf: null,
            };
        const { x: px, z: pz } = pm.position;
        // das Auge des Bilds und sein Schirm: der Schwarm zählt seine Fische am Schirm (`_fischSchwarm`)
        const auge = st.camera ? st.camera.position : pm.position;
        const zeilen = this._schirm().hoehe;
        const Z = F.zelleM;
        const r = Math.ceil(F.nahM / Z);
        if (fk.zellen.size > 4 * (2 * r + 1) * (2 * r + 1)) {
            for (const [k, c] of fk.zellen)
                if (Math.abs(c.ix * Z - px) > 2 * F.nahM || Math.abs(c.iz * Z - pz) > 2 * F.nahM) fk.zellen.delete(k);
            fk.lauf = null;
        }
        if (fk.zellen.size) {
            let e = fk.lauf ? fk.lauf.next() : null;
            if (!e || e.done) e = (fk.lauf = fk.zellen.values()).next();
            this._fischZelle(fk, e.value);
        }
        const t = st.spielZeit;
        const sp = st.seasonPhase;
        const h = Math.min(0.25, Math.max(0, dt || 0));
        const liste = fk.liste;
        const lebt = fk.lebt;
        lebt.clear();
        const P = 6.283185307179586;
        let n = 0;
        let neu = F.zelleJeTakt;
        const ix0 = Math.floor(px / Z);
        const iz0 = Math.floor(pz / Z);
        for (let ix = ix0 - r; ix <= ix0 + r; ix++)
            for (let iz = iz0 - r; iz <= iz0 + r; iz++) {
                const k = ix * 1048576 + iz;
                let c = fk.zellen.get(k);
                if (!c) {
                    if (neu-- <= 0) continue; // die Ankunft an einem Lauf baut je Takt höchstens zelleJeTakt Zellen (Lehre 25)
                    fk.zellen.set(k, (c = this._fischZelle(fk, { ix, iz })));
                }
                const S = c.stand;
                if (!S || Math.hypot(S.x - px, S.z - pz) > F.nahM) continue;
                if (S.schwarm) {
                    n = this._fischSchwarm(S, ix, iz, fk, liste, n, px, pz, h, auge, zeilen);
                    continue;
                }
                // DER LACHSZUG (FISCH_GESETZ.zug, `fischZug`): im Fenster des Stands [an, bis] der Jahres-Phase stehen zugGlieder Lachse
                // mehr im Lauf, ihr Leib leibM (f.mass gegen den Leib des Gesetzes); außerhalb fallen sie
                const Z2 = S.lachs;
                const zieht = !!Z2 && (Z2.an <= Z2.bis ? sp >= Z2.an && sp <= Z2.bis : sp >= Z2.an || sp <= Z2.bis);
                const nAlle = S.n + (zieht ? Z2.n : 0);
                // der Trupp trägt je Fisch die Fläche des Laufs (truppM für F.glieder[1] Fische): ein Schwarm von n Fischen dehnt sich
                // um √(n ÷ glieder) — dieselbe Dichte, nie ein Knäuel
                const weit = Math.sqrt(Math.max(1, S.n / F.glieder[1]));
                for (let i = 0; i < nAlle; i++) {
                    const key = k * 128 + i; // je Zelle höchstens glieder[1] + zugGlieder Fische des Laufs (Schlüssel-Raum 128)
                    const lachs = i >= S.n;
                    const ph = FG.wurf(fk.saat, ix, iz, 20 + 3 * i);
                    // sein Platz im Trupp, längs und quer im Rahmen der Strömung des Stands, quer pendelnd
                    const a = (FG.wurf(fk.saat, ix, iz, 21 + 3 * i) - 0.5) * F.truppM[0] * weit;
                    const b =
                        (FG.wurf(fk.saat, ix, iz, 22 + 3 * i) - 0.5) * F.truppM[1] * weit +
                        F.pendelM * Math.sin(P * F.pendelHz * t + ph * P);
                    const platz = { x: S.x + a * S.u.x - b * S.u.z, y: S.y, z: S.z + a * S.u.z + b * S.u.x };
                    let f = fk.fische.get(key);
                    if (!f)
                        fk.fische.set(
                            key,
                            (f = {
                                x: platz.x,
                                y: platz.y,
                                z: platz.z,
                                gier: Math.atan2(-S.u.x, -S.u.z),
                                ziel: null,
                                bis: -Infinity,
                            })
                        );
                    f.mass = lachs ? FG.lachsMass : 1;
                    lebt.add(key);
                    // DIE FLUCHT: der Spieler binnen fluchtM — fort längs des Laufs, solange er binnen wegM bleibt, und ruheS danach
                    const dp = Math.hypot(f.x - px, f.z - pz);
                    if (
                        dp < F.flucht.fluchtM &&
                        !(f.ziel && Math.hypot(f.ziel.x - px, f.ziel.z - pz) >= F.flucht.fluchtM)
                    )
                        f.ziel = this._fischFluchtZiel(f, px, pz, S, FG);
                    if (dp < F.flucht.wegM) f.bis = t + F.flucht.ruheS;
                    if (f.ziel && t > f.bis && Math.hypot(platz.x - px, platz.z - pz) >= F.flucht.wegM) f.ziel = null;
                    const ziel = f.ziel || platz;
                    const eilt = !!f.ziel && Math.hypot(ziel.x - f.x, ziel.z - f.z) > 0.5;
                    FG.schritt(f, ziel, this._waterFlowAt(f.x, f.z), eilt, ph, t, h, F);
                    // DER NERV DES SCHLAGS (tetrapoda `stImBand`): fischSchritt setzt Takt und Ausschlag aus `fischWelle` (f.st)
                    const Ns = globalThis.__tetrapodaCore.stImBand(f.st);
                    if (Ns.bruch && !f._stBruch) {
                        f._stBruch = true; // (EINE Meldung je Fisch)
                        this._bruchMelden(`TIER-SCHLAG: der Fisch bei ${f.x.toFixed(1)},${f.z.toFixed(1)} schwimmt mit ${f.tempo.toFixed(2)} m/s bei St ${Ns.st.toFixed(3)}, Band des Nervs ${globalThis.__tetrapodaCore.ST_NERV.join("–")} · Täter: stamm/kreatur-fauna.js (tetrapoda fischSchritt · fischWelle, Buch tiere)`, new Error("strouhal")); // prettier-ignore
                    }
                    this._tierStrouhalSchwimm(f, h); // leben.tiere.bewegung S2
                    // DIE KÖRPERWELLE: EIN Leib je Fisch, seine Phase biegt ihn im Stoff (`_kleintierStoff`, tetrapoda `fischBiege`)
                    const v = liste[n] || (liste[n] = {});
                    [v.x, v.y, v.z, v.gier, v.mass, v.welle, v.tier] = [f.x, f.y, f.z, f.gier, f.mass, f.welle, f];
                    n++;
                }
            }
        for (const k of fk.fische.keys()) if (!lebt.has(k)) fk.fische.delete(k);
        liste.length = n;
        this._kleintierZeichnen(liste, "fisch", "fischPool", "tier:fisch");
    }
    // DER SCHWARM LEBT (karte2.leben.wasser.netz, Kopf 2): EIN Schritt je Schwarm — seine Mitte ist ein Fisch des Gesetzes
    // (`fischSchritt`: er kreist im stehenden Wasser, folgt der Strömung, flieht als Ganzes, wenn der Spieler an seinen Rand kommt),
    // jeder Fisch steht auf seinem Platz im Raum des Schwarms (`raum`, gleichverteilt im Ellipsoid, sein Wurf einmal je Stand),
    // pendelt quer und schlägt in seiner EIGENEN Phase der Körperwelle (der Schimmer). Wie viele Fische das Bild trägt, sagt der
    // Schirm, nie ein Deckel: die Fläche des Schwarms am Schirm (die Biomasse in Bildpunkten, `_schirmPx` — die EINE Brennweite)
    // ÷ die Dreiecke eines Fischs (`fischTris`) — ≈ 1 Dreieck je Bildpunkt (Karis 2021, Nanite), nah alle n, fern → 1; jeder
    // gezeichnete trägt n ÷ m Fische (sein Maß ∛(n ÷ m), das Volumen bleibt die Biomasse). Bis hier standen höchstens
    // schwarmNah 64 als Einzel-Leib mit eigenem Schritt und der Rest als EIN Oktaeder (`stand.leib`). Liefert die neue Länge der Liste.
    _fischSchwarm(S, ix, iz, fk, liste, n, px, pz, h, auge, zeilen) {
        const FG = AnazhRealm._fischGesetz();
        const F = FG.F;
        const P = 6.283185307179586;
        const t = this.state.spielZeit;
        const [gb, gy] = S.raum;
        const rand = gb / 2;
        const ph = FG.wurf(fk.saat, ix, iz, 20);
        let f = S.f;
        if (!f)
            f = S.f = {
                x: S.x,
                y: S.y - gy / 2,
                z: S.z,
                gier: Math.atan2(-S.u.x, -S.u.z),
                ziel: null,
                bis: -Infinity,
                mass: FG.meerMass,
            };
        // die Flucht des Ganzen: der Spieler binnen fluchtM von seinem Rand; das Ziel liegt den Radius weiter
        const dp = Math.hypot(f.x - px, f.z - pz) - rand;
        if (dp < F.flucht.fluchtM && !(f.ziel && Math.hypot(f.ziel.x - px, f.ziel.z - pz) - rand >= F.flucht.fluchtM)) {
            const z = this._fischFluchtZiel(f, px, pz, S, FG);
            if (z) {
                const l = Math.hypot(z.x - px, z.z - pz) || 1;
                z.x += ((z.x - px) / l) * rand;
                z.z += ((z.z - pz) / l) * rand;
                z.y -= gy / 2;
            }
            f.ziel = z;
        }
        if (dp < F.flucht.wegM) f.bis = t + F.flucht.ruheS;
        const platz = { x: S.x, y: S.y - gy / 2, z: S.z };
        if (f.ziel && t > f.bis && Math.hypot(platz.x - px, platz.z - pz) - rand >= F.flucht.wegM) f.ziel = null;
        const ziel = f.ziel || platz;
        FG.schritt(
            f,
            ziel,
            this._waterFlowAt(f.x, f.z),
            !!f.ziel && Math.hypot(ziel.x - f.x, ziel.z - f.z) > 0.5,
            ph,
            t,
            h,
            F
        );
        // die Zahl am Schirm: die Fläche des Schwarms (höchstens n Fische in ihrer Seitenansicht) in Bildpunkten ÷ Dreiecke je Fisch
        const d = Math.max(0.5, Math.hypot(f.x - auge.x, f.y - auge.y, f.z - auge.z));
        const A = AnazhRealm;
        const L = F.leib.groesse[2] * FG.meerMass;
        const H = F.leib.groesse[1] * FG.meerMass;
        const flaeche = Math.min(
            S.n * A._schirmPx(L, d, zeilen) * A._schirmPx(H, d, zeilen),
            (Math.PI / 4) * A._schirmPx(gb, d, zeilen) * A._schirmPx(Math.max(gb, gy), d, zeilen)
        );
        const m = Math.max(1, Math.min(S.n, Math.round(flaeche / FG.fischTris)));
        S.gezeichnet = m;
        // die Plätze im Raum (je Fisch a längs, b quer, c hoch im Einheits-Ellipsoid und seine Phase), einmal je Stand gewürfelt
        let W = S.plaetze;
        if (!W || W.length < 4 * m) {
            const alt = W ? W.length / 4 : 0;
            const neu = new Float32Array(4 * Math.max(m, 2 * alt));
            if (W) neu.set(W);
            for (let i = alt; i < neu.length / 4; i++) {
                const r = Math.cbrt(FG.wurf(fk.saat, ix, iz, 24 + 4 * i));
                const cz = 2 * FG.wurf(fk.saat, ix, iz, 25 + 4 * i) - 1;
                const q = P * FG.wurf(fk.saat, ix, iz, 26 + 4 * i);
                const sz = Math.sqrt(1 - cz * cz);
                neu[4 * i] = r * sz * Math.cos(q);
                neu[4 * i + 1] = r * sz * Math.sin(q);
                neu[4 * i + 2] = r * cz;
                neu[4 * i + 3] = FG.wurf(fk.saat, ix, iz, 27 + 4 * i);
            }
            W = S.plaetze = neu;
        }
        // das Maß des gezeichneten Fischs: ∛(n ÷ m)
        const s = Math.cbrt(S.n / m);
        const fische = S.fische || (S.fische = []);
        const sg = Math.sin(f.gier);
        const cg = Math.cos(f.gier);
        for (let i = 0; i < m; i++) {
            const e = fische[i] || (fische[i] = {});
            const pi = W[4 * i + 3];
            const a = (W[4 * i] * gb) / 2;
            const b = (W[4 * i + 1] * gb) / 2 + F.pendelM * Math.sin(P * F.pendelHz * t + pi * P);
            e.x = f.x + sg * a + cg * b;
            e.z = f.z + cg * a - sg * b;
            e.y = f.y + (W[4 * i + 2] * gy) / 2;
            e.gier = f.gier;
            e.welle = (f.welle || 0) + pi * P;
            e.mass = FG.meerMass * s;
            const v = liste[n] || (liste[n] = {});
            [v.x, v.y, v.z, v.gier, v.mass, v.welle, v.tier] = [e.x, e.y, e.z, e.gier, e.mass, e.welle, e];
            n++;
        }
        fische.length = m;
        return n;
    }
    // DER STAND EINER FISCH-ZELLE (FISCH_GESETZ): ihr Wurf, ob dort ein Stand ist; von standWuerfe Würfen im Lauf (Strömung des
    // EINEN Lesers, nass über `_nassAt`) der Kolk (`fischStand`), seine Tiefe (tiefe der Wassersäule über dem Bett, `_koerperWasser`),
    // die Richtung des Laufs dort und die Zahl seiner Fische.
    // DER SCHWARM IM STEHENDEN WASSER (karte2.leben.wasser.netz#3): liegt kein Wurf im Lauf, aber einer im stehenden Wasser (See,
    // Meer — ohne Strömung), trägt die Zelle einen Schwarm nach der Biomasse des Gesetzes (`fischNetz`): Fische je Zelle ÷ Fische je
    // Schwarm (geklumpt, Niwa 2003) — die Biomasse folgt der Primärproduktion der Säule am Ort (gelaende-core `produktionTyp`), der
    // Stand liegt auf dem ersten stehenden Wurf; ein Schwarm unter einem Fisch ist EIN Fisch (seltener). Sein Raum ist die Biomasse
    // (`raum`), seine Fische zählt der Schirm (`_fischSchwarm`).
    _fischZelle(fk, c) {
        const FG = AnazhRealm._fischGesetz();
        const F = FG.F;
        const w = (k) => FG.wurf(fk.saat, c.ix, c.iz, k);
        c.stand = null;
        if (!(w(0) < F.anteil)) return c;
        const proben = [];
        const orte = [];
        let still = -1;
        for (let k = 0; k < F.standWuerfe; k++) {
            const x = (c.ix + w(1 + 2 * k)) * F.zelleM;
            const z = (c.iz + w(2 + 2 * k)) * F.zelleM;
            const s = this._waterFlowAt(x, z);
            const nass = this._nassAt(x, z);
            orte.push([x, z, s]);
            proben.push(s && nass ? Math.hypot(s.x, s.z) : null);
            if (still < 0 && nass && !s) still = k;
        }
        const i = FG.stand(proben, F);
        if (i < 0) {
            if (still < 0) return c;
            const [x, z] = orte[still];
            const N = this._fischNetzAt(x, z);
            const n = Math.max(1, Math.round(N.schwarmFische));
            const jeZelle = (N.schwarmG * F.zelleM * F.zelleM) / F.spektrum.fischG;
            if (!(w(0) < jeZelle / n)) return c;
            const g = w(16) * 6.283185307179586;
            const y = this._fischTiefeY(x, z, F);
            // DER RAUM DES SCHWARMS (einmal je Stand): je Fisch eine Leib-Länge³ (Pitcher & Partridge 1979, Mar. Biol. 54:383 — die
            // Packung des Schwarms ≈ 1 Fisch je L³) als Ellipsoid der Ausdehnung [breit, hoch, breit] (π/6 · b² · h = n · L³); hoch so
            // weit die Säule unter dem Stand trägt, der Rest in die Breite — sein Volumen IST die Biomasse
            const L = F.leib.groesse[2] * FG.meerMass;
            const V = (n * L * L * L * 6) / Math.PI;
            const gy = Math.min(Math.cbrt(V), Math.max(F.leib.groesse[1] * FG.meerMass, y - this._voxelSurfaceY(x, z)));
            c.stand = {
                x,
                y,
                z,
                u: { x: Math.sin(g), z: Math.cos(g) },
                n,
                biomasseN: n,
                schwarm: true,
                raum: [Math.sqrt(V / gy), gy],
            };
            return c;
        }
        const [x, z, s] = orte[i];
        const m = proben[i];
        const ZG = F.zug.lachs.zugGlieder;
        const lauf = this._fischZugAt(x, z).lachs;
        c.stand = {
            x,
            y: this._fischTiefeY(x, z, F),
            z,
            u: { x: s.x / m, z: s.z / m },
            n: F.glieder[0] + Math.floor(w(15) * (F.glieder[1] - F.glieder[0] + 1)),
            lachs: lauf && { an: lauf.an, bis: lauf.bis, n: ZG[0] + Math.floor(w(17) * (ZG[1] - ZG[0] + 1)) },
        };
        return c;
    }
    // DIE ZÜGE AM ORT (tetrapoda `fischZug`, FISCH_GESETZ.zug): das Temperatur-Feld des Wassers an (x, z) mit der Trägheit seines
    // Körpers (`wasserKoerper` über der Säule Spiegel − Bett), das des Meers mit der Trägheit seiner Schicht (EIS.meerSchicht am
    // Meeres-Spiegel) und das Jahr des Kalenders → { lachs: { an, bis } | null, walPol, walTropen, reise } in Phasen des Jahrs.
    // Leser: der Stand im Lauf (`_fischZelle`), die Antwort des Orts (`fischZugAm`).
    _fischZugAt(x, z) {
        const K = globalThis.__gelaendeCore;
        const FG = AnazhRealm._fischGesetz();
        const L = this._gelaende();
        const stoff = this._wasserStoff();
        const bett = this._voxelSurfaceY(x, z);
        const y = this._koerperWasser(x, z, bett);
        const wl = Number.isFinite(L.waterLevel) ? L.waterLevel : (L.baseHeight || 0) - K.GRUND.meerUnterBasis;
        // ohne Wasser an (x, z) kein Lauf (der Satz der Reise fragt am Spieler: dort gilt nur das Meer)
        const fluss =
            Number.isFinite(y) && y > bett
                ? this._temperaturFeld(y, K.wasserKoerper(L, y, y - bett, stoff).traegTage)
                : null;
        const meer = this._temperaturFeld(wl, K.wasserKoerper(L, wl, K.EIS.meerSchicht, stoff).traegTage);
        return FG.zug(fluss, meer, this._kalender().jahrTage, FG.F);
    }
    // DAS NETZ AM ORT (tetrapoda `fischNetz`, FISCH_GESETZ.netz): die Primärproduktion des stehenden Wassers an (x, z) — der Typ
    // des Gewässers (`gewaesserAm`), die Säule über dem Bett, die Breite der Welt (der Anker der Sonne, vor ihm die Bühne), die Schiefe
    // und die Schwere der Welt; dieselben Argumente wie das Plankton des Wasser-Mediums (`_wasserMedium`). Fließendes Wasser: kein Netz.
    // DAS RIFF (`_riffSprosse`, phyto RIFF_GESETZ): liegt die Welt im Riff-Gürtel, trägt ihr Meer das Riff ihres Planeten — der
    // Schwarm folgt seiner Deckung (`mittel` gegen das volle Riff `traegt`); bevor die Reihe steht, ist kein Riff gerechnet (die
    // Zellen frischen je Takt nach).
    _fischNetzAt(x, z) {
        const K = globalThis.__gelaendeCore;
        const FG = AnazhRealm._fischGesetz();
        const art = K.gewaesserAm(this._gelaende(), x, z).art;
        const A = this._sonnenAnker;
        const bett = this._voxelSurfaceY(x, z);
        const saeule = this._koerperWasser(x, z, bett) - bett;
        const pp = K.produktionTyp(
            art,
            A ? A.breite : __weltLicht.BUEHNE_BAHN.breite,
            A ? A.koerper.neigungRad : 0,
            saeule > 0.05 ? saeule : 0,
            Math.abs(this.state.gravity)
        );
        return FG.netz(pp, FG.F, art === "meer" ? this._riffDeckung() : null);
    }
    // DIE TIEFE DES FISCHS (FISCH_GESETZ.tiefe der Säule über dem Bett — er folgt dem Pegel): die Mitte des Leibs höchstens
    // eine Leib-Höhe unter dem Spiegel (der Rücken bricht nie durch, auch am flachen Ufer-Kolk), nie tiefer als ein halber
    // Leib über dem Bett; trägt die Säule keinen Leib, steht er in ihrer Mitte.
    _fischTiefeY(x, z, F) {
        const bett = this._voxelSurfaceY(x, z);
        const spiegel = this._koerperWasser(x, z, bett);
        const h = Math.max(0, spiegel - bett);
        const leib = F.leib.groesse[1];
        return bett + Math.max(Math.min(F.tiefe * h, h - leib), Math.min(leib / 2, h / 2));
    }
    // Das Ziel der Flucht (`fischFlucht`) im Wasser: längs des Laufs auf der Seite des Fischs, ist es trocken die andere Seite,
    // sonst radial fort; ist keines nass, bleibt er (kein Fisch flieht an Land).
    _fischFluchtZiel(f, px, pz, S, FG) {
        const o = FG.flucht(f.x, f.z, px, pz, S.u, FG.F, {});
        const r = FG.flucht(f.x, f.z, px, pz, null, FG.F, {});
        for (const [x, z] of [
            [o.x, o.z],
            [2 * px - o.x, 2 * pz - o.z],
            [r.x, r.z],
        ])
            if (this._nassAt(x, z)) return { x, y: this._fischTiefeY(x, z, FG.F), z };
        return null;
    }
    // DIE BESTÄUBER (luftwasser.K4, tetrapoda BESTAEUBER_GESETZ): je Takt die Aktivität aus dem Feld am Auge — der Tag (Sonne),
    // der EINE Wind (`_windAt`), der Regen des Wetter-Felds — und je GEZEICHNETER Blüte (`_bestaeuberBlueten`) ihr Wurf im
    // Fenster mit dem Nektar aus der Feuchte und dem Leben am Ort (`bestaeuberBesuch`; das Leben je Kachel und FENSTER aus `auraAt`:
    // die Pflege-Geste zieht sie, luftwasser.K4#2), der Gast auf seiner Bahn gegen den Wind
    // (`bestaeuberBahn`). Die Kosten hängen an den Blüten im Ring der Nah-Streu, nie an der Welt; EIN Pool (tier:bestaeuber).
    _bestaeuberTakt(dt) {
        const st = this.state;
        const pm = st.playerMesh;
        if (!pm || !st.scene) return;
        const BG = AnazhRealm._bestaeuberGesetz();
        const B = BG.B;
        const liste = this._bestaeuberListe || (this._bestaeuberListe = []);
        const o = this._bestaeuberBahnAus || (this._bestaeuberBahnAus = {});
        const t = st.spielZeit;
        const wind = this._windAt(pm.position.x, pm.position.z, this._bildZeit);
        const grund = wind.staerke * AnazhRealm.WIND_BOE.mitte * globalThis.__phytoCore.WIND_FELD.sturmMS; // der Grundwind (m/s)
        const soll = BG.aktiv(this._sonnenRichtung().y, this._weatherFieldFor(st.weather).rain, grund, B);
        // die Trägheit des Sammelflugs: die Aktivität folgt dem Feld (traegS), beim ersten Takt steht sie auf ihm
        const a0 = this._bestaeuberAktiv;
        const aktiv = (this._bestaeuberAktiv =
            a0 === undefined ? soll : a0 + (soll - a0) * Math.min(1, Math.max(0, dt || 0) / B.traegS));
        let n = 0;
        // DER GAST AM SCHIRM (Gebot 7): ein Gast trägt am Schirm erst diesseits der Grenze, an der sein Leib LOD_SCHIRM.px
        // Bildpunkte trägt (`_schirmGrenze`, die EINE Brennweite) — eine Blüte jenseits rechnet keinen Besuch (ihr Gast wäre
        // kein Bildpunkt); vorher ging jede Blüte der Nah-Streu je Bild, mit dem Leben ihrer Kachel
        const auge = st.camera ? st.camera.position : pm.position;
        const G = B.leib.groesse;
        const D = AnazhRealm._schirmGrenze(Math.max(G[0], G[1], G[2]), this._schirm().hoehe);
        if (aktiv > 0)
            for (const e of this._bestaeuberBlueten()) {
                // DAS LEBEN DES ORTS JE KACHEL UND FENSTER (`auraAt` — der EINE Leser des Felds): der Gast entscheidet seinen Besuch,
                // wenn sein Fenster aufgeht (`bestaeuberBesuch` würfelt je Fenster fensterS), so liest die Kachel ihr Leben einmal
                // je Fenster — in der Phase ihres ersten Wurfs, nie alle Kacheln im selben Bild — und hält es, bis das nächste aufgeht
                // (die Pflege-Geste zieht die Gäste ab dem nächsten Fenster); gefragt, sobald eine ihrer Blüten am Schirm trägt. Vorher
                // las jede Kachel ihr Leben je Bild (GTX 1050, wiese: 76 Kacheln · 7 µs = 0,55 ms je Bild)
                const fk = e.n ? Math.floor((t + (e.h[0] / 4294967296) * B.fensterS) / B.fensterS) : 0;
                let leben = e.lebenK === fk ? e.leben : -1;
                for (let i = 0; i < e.n; i++) {
                    const ax = e.p[3 * i] - auge.x,
                        ay = e.p[3 * i + 1] - auge.y,
                        az = e.p[3 * i + 2] - auge.z;
                    if (ax * ax + ay * ay + az * az > D * D) continue;
                    if (leben < 0) {
                        leben = e.leben = this.auraAt(e.cx, e.cz).lebendig;
                        e.lebenK = fk;
                    }
                    const g = BG.besuch(e.h[i], t, aktiv, e.feuchte, B, o, leben, e.mal);
                    const tp = o.tp;
                    for (let j = 0; j < g; j++) {
                        const h = (e.h[i] + Math.imul(j, 0x9e3779b9)) >>> 0; // der Platz des Gasts am Kopf
                        BG.bahn(h, tp, t, wind.x, wind.z, B, o);
                        const v = liste[n] || (liste[n] = {});
                        v.x = e.p[3 * i] + o.dx;
                        v.y = e.p[3 * i + 1] + o.dy;
                        v.z = e.p[3 * i + 2] + o.dz;
                        v.gier = o.gier;
                        n++;
                    }
                }
            }
        liste.length = n;
        this._kleintierZeichnen(liste, "hummel", "bestaeuberPool", "tier:bestaeuber");
    }
    // DIE BLÜTEN, WIE DAS AUGE SIE SIEHT: die Blumen der Nah-Streu (Studio-kind flower; je Art × Gestalt × Stufe × Teil eine Senke
    // `streuNah:…`, je Kachel ein Block). Je Kachel und Gruppe EINMAL ihre Blüten — der Wurf aus der Ernte-Identität, der Scheitel
    // (die höchste Spitze ihrer Teile: Lage + Höhe der Geometrie × Skala) und die Feuchte des Felds an der Mitte der Kachel
    // (`_feuchteAt`, glatt über Meter) und das Mal ihrer Gestalt (`_bluetenSaftmal`) —, gemerkt am Block (ein neuer Block ist ein
    // neues Objekt). Liefert [{ n, h, p, feuchte, mal }].
    _bestaeuberBlueten() {
        const ns = this.state.nahStreu;
        const aus = this._bluetenAus || (this._bluetenAus = []);
        aus.length = 0;
        const arten = ns && this._nahStreuArten();
        if (!arten) return aus;
        if (!this._bluetenArten || this._bluetenArten.arten !== arten)
            this._bluetenArten = { arten, ids: new Set(arten.filter((a) => a.kind === "flower").map((a) => a.id)) };
        const memo = this._bluetenMemo || (this._bluetenMemo = new WeakMap());
        // DIE GRUPPEN BLEIBEN (w27-takt-gc): je Senke ihr Gruppen-Schlüssel einmal (`_bluetenSchluessel`), je Gruppe und Block EINE
        // Liste, im Bild geleert statt neu gebaut, in der Folge ihres ersten Blocks in diesem Bild (wie bisher) — vorher je Bild je
        // Senke eine Zeichenkette, je Block zwei und eine neue Liste (GTX 1050, dorf Ego: 1 MB/s)
        const schluessel = this._bluetenSchluessel || (this._bluetenSchluessel = new WeakMap());
        const gruppen = this._bluetenGruppen || (this._bluetenGruppen = new Map());
        const folge = this._bluetenFolge || (this._bluetenFolge = []);
        const bild = (this._bluetenBild = (this._bluetenBild || 0) + 1);
        if (gruppen.size > 512) gruppen.clear(); // was lange kein Bild trug, fällt
        folge.length = 0;
        for (const a of ns.senken.values()) {
            if (!this._bluetenArten.ids.has(a.preset)) continue;
            let g = schluessel.get(a);
            if (g === undefined) schluessel.set(a, (g = a.key.slice(0, a.key.lastIndexOf(":"))));
            let je = gruppen.get(g);
            if (!je) {
                gruppen.set(g, (je = new Map()));
                // das Mal der Gestalt (`_bluetenSaftmal`: die Gestalt der Nah-Streu IST die Saat der Foundry, Schlüssel art:v:L…)
                je.mal = this._bluetenSaftmal(Number(g.split(":")[1])).saftmal ? 1 : 0;
            }
            for (const kk of a.bloecke.keys()) {
                let L = je.get(kk);
                if (!L) je.set(kk, (L = []));
                L.mal = je.mal;
                if (L.bild !== bild) {
                    L.length = 0;
                    L.bild = bild;
                    folge.push(L);
                }
                L.push(a, a.bloecke.get(kk));
            }
        }
        for (const L of folge) {
            let e = memo.get(L[1]);
            if (!e) {
                const n = L[1].n;
                const h = new Uint32Array(n);
                const p = new Float32Array(3 * n);
                let cx = 0;
                let cz = 0;
                for (let i = 0; i < n; i++) {
                    h[i] = parseInt(this._fastHash(L[1].ids[i]), 16) >>> 0;
                    p[3 * i] = L[1].matrizen[16 * i + 12];
                    p[3 * i + 1] = -Infinity;
                    p[3 * i + 2] = L[1].matrizen[16 * i + 14];
                    cx += p[3 * i] / n;
                    cz += p[3 * i + 2] / n;
                }
                for (let j = 0; j < L.length; j += 2) {
                    const M = L[j + 1].matrizen;
                    if (L[j + 1].n !== n) continue;
                    if (!L[j].geo.boundingBox) L[j].geo.computeBoundingBox();
                    const top = L[j].geo.boundingBox.max.y;
                    for (let i = 0; i < n; i++)
                        p[3 * i + 1] = Math.max(p[3 * i + 1], M[16 * i + 13] + top * M[16 * i + 5]);
                }
                e = { n, h, p, cx, cz, feuchte: n ? this._feuchteAt(cx, cz) : 0, mal: L.mal };
                memo.set(L[1], e);
            }
            aus.push(e);
        }
        return aus;
    }
    // DER LEIB DER KLEINEN TIERE (leben.tiere.arten S1: Fisch, Vogel, Hummel — bis hier je Teil oder Glied ein Oktaeder der
    // Bau-Kiste): je Eintrag EINE Instanz der Gestalt seiner Art (`_kleintierGeo`, tetrapoda `kleintierGestalt`) im Pool `feld`
    // des Stands, um seine Lage, gedreht um die Gier (Blick +z), im Maß v.mass (der Lachs, der Schwarm-Fisch); EIN Stoff je Art
    // (`_kleintierStoff`: EIN Programm, EIN Befehl je Pool). Je Instanz das Feld aKleintier: der Fisch die Phase seiner
    // Körperwelle (v.welle), der Vogel Schlag und Sitz (v.schlag, v.sitzt — sitzend trägt ihn der Lauf um die Höhe des Rumpfs:
    // Amsel-Tarsus ≈ 3,4 cm, so hoch wie der halbe Rumpf). Trägt das Bild mehr Tiere als der Pool Plätze, wächst er auf das
    // Doppelte (der alte fällt über `_instanzAbschied`): kein Tier fällt still aus dem Bild.
    // DIE KREIS-ZEILE (`kreis`, der Singvogel: v.kreis aus `_vogelKreisZeile`): die Instanz steht an der Mitte ihres Reviers, der
    // Stoff fliegt sie auf der Uhr der Welt (aKreis: Versatz · Radius × Sinn · Höhe · φ0; aKleintier: Phase des Schlags · 0 · Kleid ·
    // 1). Jeder Leib behält seinen Platz, solange er im Pool ist; geschrieben wird nur die Zeile, die neu kommt oder sich ändert
    // (die Deckung hebt die Höhe), und die Lücke, die einer hinterlässt, wenn er geht (sie nimmt im nächsten Ruf einen Neuen).
    // Die Zahl der geschriebenen Zeilen je Pool zählt `_kleintierZeilen`.
    _kleintierZeichnen(liste, art, feld, name, kreis = false) {
        const st = this.state;
        let P = st[feld];
        const FORM = "kreis-2"; // die Gestalt der Felder je Instanz: ein Pool älterer Gestalt (der Tausch hält ihn) baut neu
        // ein Pool ohne die Gestalt seiner Art (der Tausch hält den Pool des alten Buchs) baut neu wie ein voller
        // … und ein Pool, dessen Stoff nicht der seines Gesetzes ist (der Kern wurde getauscht), baut neu
        if (
            P &&
            (liste.length > P.cap || P.art !== art || P.form !== FORM || P.mesh.material !== this._kleintierStoff(art))
        ) {
            st.scene.remove(P.mesh);
            this._instanzAbschied(P.mesh);
            P = st[feld] = null;
        }
        if (!P) {
            const cap = Math.max(64, 2 * liste.length);
            const geo = AnazhRealm._kleintierGeo(art);
            geo.setAttribute("aKleintier", new THREE.InstancedBufferAttribute(new Float32Array(4 * cap), 4));
            if (art === "vogel")
                geo.setAttribute("aKreis", new THREE.InstancedBufferAttribute(new Float32Array(4 * cap), 4));
            const mesh = this._kistenPool(name, cap, geo, this._kleintierStoff(art));
            const weiss = new THREE.Color(1, 1, 1); // die Farbe trägt die Gestalt je Ecke
            for (let i = 0; i < cap; i++) mesh.setColorAt(i, weiss);
            mesh.instanceColor.needsUpdate = true;
            st.scene.add(mesh);
            const K = AnazhRealm._kleintierArt(art);
            P = st[feld] = {
                mesh,
                cap,
                tier: [],
                art,
                form: FORM,
                stand: art === "vogel" ? K.G.rumpfe[0].groesse[1] : 0,
            };
        }
        const A = P.mesh.instanceMatrix.array;
        const Z = P.mesh.geometry.attributes.aKleintier;
        const W = Z.array;
        const zahl = this._kleintierZeilen || (this._kleintierZeilen = {});
        if (kreis) {
            P.kreis = true;
            const Q = P.mesh.geometry.attributes.aKreis;
            const R = Q.array;
            const takt = (P.takt = (P.takt | 0) + 1);
            for (const v of liste) v._takt = takt;
            let geschrieben = 0;
            // wer geht, hinterlässt eine Lücke ohne Gestalt (die Spalten 0–2 der Matrix 0, EINE Zeile); sie nimmt erst im nächsten
            // Ruf einen Neuen — rückte einer auf ihren Platz, trüge er das Vor des Gegangenen, und die Glättung des Bilds holte den
            // Grund von dort (`_gangSatzOrte`, Karis 2014)
            const frei = P.frei || (P.frei = []);
            const frisch = [];
            for (let i = 0; i < P.tier.length; i++) {
                const v = P.tier[i];
                if (!v || (v._takt === takt && v._pool === P)) continue;
                if (v._pool === P) v._pool = null;
                P.tier[i] = null;
                A.fill(0, 16 * i, 16 * i + 12);
                frisch.push(i);
                geschrieben++;
            }
            for (const v of liste) {
                const q = v.kreis;
                const z = v._zeile || (v._zeile = new Float64Array(9));
                const weib = v.weib ? 1 : 0;
                if (v._pool === P) {
                    let gleich = z[8] === weib;
                    for (let e = 0; gleich && e < 8; e++) gleich = z[e] === q[e];
                    if (gleich) continue;
                } else {
                    v._pool = P;
                    const i = frei.length ? frei.pop() : P.tier.length < P.cap ? P.tier.length : frisch.pop();
                    v._platz = i;
                    P.tier[i] = v;
                }
                z.set(q);
                z[8] = weib;
                const i = v._platz;
                const k = 16 * i;
                A.fill(0, k, k + 16);
                [A[k], A[k + 5], A[k + 10], A[k + 15]] = [1, 1, 1, 1];
                [A[k + 12], A[k + 13], A[k + 14]] = [q[5], q[6], q[7]];
                [W[4 * i], W[4 * i + 1], W[4 * i + 2], W[4 * i + 3]] = [q[4], 0, weib, 1];
                [R[4 * i], R[4 * i + 1], R[4 * i + 2], R[4 * i + 3]] = [q[0], q[1], q[2], q[3]];
                geschrieben++;
            }
            frei.push(...frisch);
            // das Ende der Senke folgt dem letzten Leib (die Lücken dahinter fallen aus dem Zug)
            let n = P.tier.length;
            while (n > 0 && !P.tier[n - 1]) n--;
            if (n < P.tier.length) {
                P.tier.length = n;
                P.frei = frei.filter((i) => i < n);
            }
            zahl[feld] = (zahl[feld] || 0) + geschrieben;
            AnazhRealm._instanzZahl(P.mesh, P.tier.length);
            if (geschrieben) P.mesh.instanceMatrix.needsUpdate = Z.needsUpdate = Q.needsUpdate = true;
            return;
        }
        for (let i = 0; i < liste.length; i++) {
            const v = liste[i];
            const m = v.mass > 0 ? v.mass : 1;
            const c = Math.cos(v.gier) * m;
            const s = Math.sin(v.gier) * m;
            const k = 16 * i;
            P.tier[i] = v.tier === undefined ? v : v.tier;
            A.fill(0, k, k + 16);
            A[k] = c;
            A[k + 2] = -s;
            A[k + 5] = m;
            A[k + 8] = s;
            A[k + 10] = c;
            A[k + 12] = v.x;
            A[k + 13] = v.y + (v.sitzt ? P.stand : 0);
            A[k + 14] = v.z;
            A[k + 15] = 1;
            W[4 * i] = art === "fisch" ? v.welle || 0 : v.schlag || 0;
            W[4 * i + 1] = v.sitzt ? 1 : 0;
            W[4 * i + 2] = v.weib ? 1 : 0;
            W[4 * i + 3] = 0;
        }
        P.tier.length = liste.length;
        zahl[feld] = (zahl[feld] || 0) + liste.length;
        AnazhRealm._instanzZahl(P.mesh, liste.length);
        if (liste.length) P.mesh.instanceMatrix.needsUpdate = Z.needsUpdate = true;
    }
    // DER STOFF EINER KLEINTIER-ART (EIN Programm je Art): die Farbe je Ecke der Gestalt (Rücken dunkel, Bauch hell, die Bänder),
    // die Rauheit des Gesetzes (gestalt.rau), die Nässe und der Licht-Pool der Welt (`_leuchtStoff`). Die Bewegung rechnet der
    // Vertex VOR der Instanz-Matrix (Lehre 22) aus dem Feld aKleintier: DER FISCH biegt jede Ecke an ihrer Stelle x = ½ − z/L
    // (0 Kopf … 1 Schwanz) quer um L·a(x)·sin(φ − 2πx/λ) und dreht ihre Normale in die Tangente — die Formel `fischBiege` des
    // Gesetzbuchs mit seinen Zahlen (huelle, wellenL); DER VOGEL dreht jede Flügel-Ecke (aTeil ±1) um die Schulter um ±Schlag
    // (fliegend) oder legt den Flügel an die Flanke, die Länge nach hinten, die Tiefe hoch (sitzend). Die Hummel steht starr.
    _kleintierStoff(art) {
        // DAS GEDÄCHTNIS TRÄGT SEIN GESETZ (tiere2 8.12., Lehre schnee8): der Stoff backt die Zahlen des Kerns (der Takt der Schwingen
        // `fluegelTaktHz`, das Tempo des Singflugs, die Welle der Forelle) — sein Schlüssel ist der Kern, aus dem er goss; ein Tausch
        // des Kerns gießt neu, ein Tausch des Buchs nimmt das Gedächtnis fort (ein Feld, kein Register). Bis hier schlug die Amsel nach
        // dem Tausch des Kerns weiter im alten Takt, bis die Seite neu lud.
        const kern = globalThis.__tetrapodaCore;
        if (!this._kleintierStoffMemo || this._kleintierStoffMemo.kern !== kern)
            this._kleintierStoffMemo = { kern, stoff: {} };
        const memo = this._kleintierStoffMemo.stoff;
        const schluessel = art + "|kreis-2"; // die Gestalt der Felder (`_kleintierZeichnen` FORM): nie ein Stoff älterer Gestalt (kreis-2: Neigung, Takt)
        if (memo[schluessel]) return memo[schluessel];
        const T = THREE.TSL;
        const K = AnazhRealm._kleintierArt(art);
        const m = new THREE.MeshStandardNodeMaterial({ color: 0xffffff, roughness: K.G.rau, metalness: 0 });
        m.name = "kleintier:" + schluessel; // Name = Schlüssel des Gedächtnisses (A143b)
        const farbe = T.attribute("color", "vec4");
        const a = AnazhRealm._senkenKnoten().attribut("aKleintier", "vec4");
        const [p, n] = [T.positionGeometry, T.normalGeometry];
        // DAS KLEID: die Farbe je Ecke; der Vogel trägt das zweite Kleid (colorW, das Weibchen) nach seiner Instanz (aKleintier.z),
        // die Forelle ihre Tupfen (`_fischTupfenKarte`) über der Farbe der Ecke; die Deckung (a) streut die Hummel-Flügel je
        // Pixel (alphaHash — derselbe Zeichen-Aufruf, keine Sortierung)
        let rgb = farbe.rgb;
        if (art === "vogel") rgb = T.mix(rgb, T.attribute("colorW", "vec3"), a.z);
        if (art === "fisch") {
            const L = AnazhRealm._fischGesetz().F.leib.groesse[2];
            const uv = T.vec2(
                T.float(0.5).sub(p.z.div(L)),
                T.atan(p.x, p.y)
                    .div(2 * Math.PI)
                    .add(0.5)
            );
            const tupf = T.texture(AnazhRealm._fischTupfenKarte(), uv);
            rgb = T.mix(rgb, tupf.rgb, tupf.a);
        }
        m.colorNode = T.vec4(rgb, farbe.a);
        if (art === "hummel") m.alphaHash = true;
        if (art === "fisch") {
            const F = AnazhRealm._fischGesetz().F;
            const [h0, h1, h2] = F.welle.huelle;
            const k = (2 * Math.PI) / F.welle.wellenL;
            const L = F.leib.groesse[2];
            m.positionNode = T.Fn(() => {
                const x = T.float(0.5).sub(p.z.div(L));
                const am = x.mul(h2).add(h1).mul(x).add(h0);
                const da = x.mul(2 * h2).add(h1);
                const q = a.x.sub(x.mul(k));
                const [sq, cq] = [T.sin(q), T.cos(q)];
                const neig = da.mul(sq).sub(am.mul(k).mul(cq)).negate();
                const c = T.float(1).div(T.sqrt(neig.mul(neig).add(1)));
                const s = neig.mul(c);
                T.normalLocal.assign(T.vec3(n.x.mul(c).add(n.z.mul(s)), n.y, n.z.mul(c).sub(n.x.mul(s))));
                return T.vec3(p.x.add(am.mul(sq).mul(L)), p.y, p.z);
            })();
        } else if (art === "vogel") {
            const [sx, sy, sz] = K.fluegel.schulter;
            const flanke = (K.G.rumpfe[0].groesse[0] + K.fluegel.groesse[1]) / 2;
            // DIE KREIS-ZEILE IM STOFF (aKleintier.w = 1, `_vogelKreisZeile`): derselbe Singflug wie `vogelBahn` als Funktion
            // der Welt-Uhr ab der Epoche der Weg-Uhr — die Phase tp in der Periode, das Fenster des Lieds S und die Glättung kk
            // (zwei Zahlen des Stoffs, `_vogelTakt`), der Kreis um die Mitte (die Matrix), die Gier tangential, der Schlag; außer
            // dem Fenster sitzt er an der Mitte. Ohne die Zeile (der Schwarm) tragen Matrix und aKleintier die Lage des Takts.
            const V = AnazhRealm._vogelGesetz().V;
            const Fl = V.flug;
            const kr = AnazhRealm._senkenKnoten().attribut("aKreis", "vec4");
            // die Schwere der Welt (`state.gravity`, `_vogelTakt`): die Querneigung im Kreis folgt ihr
            const U = { S: T.uniform(0), kk: T.uniform(0), g: T.uniform(9.81) };
            const uhr = this._wegUhr();
            const stand = K.G.rumpfe[0].groesse[1];
            const TK = AnazhRealm.VOGEL_TAKT;
            const leib = (zeit) => {
                const kreis = a.w.greaterThan(0.5);
                const tp = T.mod(zeit.add(kr.x), Fl.periodeS);
                const fliegt = tp.lessThan(U.S).and(U.kk.greaterThan(0));
                const sitzt = T.select(kreis, fliegt.not(), a.y.greaterThan(0.5));
                const g = T.clamp(T.min(tp, U.S.sub(tp)).div(Fl.steigS), 0, 1);
                const glatt = g
                    .mul(g)
                    .mul(T.float(3).sub(g.mul(2)))
                    .mul(U.kk);
                // die Ableitung der Glättung nach der Zeit (1/s): steigend im Aufstieg, fallend im Abstieg, 0 im vollen Kreis
                const dglatt = g
                    .mul(T.float(1).sub(g))
                    .mul(U.kk)
                    .mul(T.select(tp.lessThan(U.S.sub(tp)), 6 / Fl.steigS, -6 / Fl.steigS));
                const sinn = T.sign(kr.y);
                const R = T.max(T.abs(kr.y), 1e-3);
                const om = sinn.mul(Fl.tempoMs).div(R);
                const phi = kr.w.add(om.mul(tp));
                const [cp, sp] = [T.cos(phi), T.sin(phi)];
                // DER BLICK ENTLANG DER BAHN: die Geschwindigkeit ist die Ableitung des Orts (R·s·cos φ, h·s, R·s·sin φ) — im
                // vollen Kreis tangential, im Aufstieg die Spirale nach außen und oben (Gier und Nick), am Boden steil
                const R2 = R.mul(glatt);
                const eps = 1e-3; // am Fuß der Bahn (s = s' = 0) der Kreis-Sinn, nie atan(0, 0)
                const vx = R.mul(dglatt).mul(cp).sub(R2.add(eps).mul(sp).mul(om));
                const vz = R.mul(dglatt).mul(sp).add(R2.add(eps).mul(cp).mul(om));
                const vy = kr.z.mul(dglatt);
                const gier = T.select(fliegt, T.atan(vx, vz), kr.w.mul(0.5));
                const nick = T.select(fliegt, T.clamp(T.atan(vy, T.sqrt(vx.mul(vx).add(vz.mul(vz)))), -TK.nickMax, TK.nickMax), T.float(0)); // prettier-ignore
                // DIE QUERNEIGUNG (Pennycuick 2008, der koordinierte Kreis: tan φ = v² / (g·r)): die Bahn-Geschwindigkeit v·s auf dem
                // Kreis R·s trägt die Zentripetal-Beschleunigung v²·s / R — zur Mitte hin geneigt (Sinn), 0 am Boden, stetig im Aufstieg
                const quer = T.select(fliegt, sinn.mul(T.atan(glatt.mul(Fl.tempoMs * Fl.tempoMs).div(T.max(U.g, 0.1).mul(R)), T.float(1))), T.float(0)); // prettier-ignore
                // DER TAKT DER SCHWINGEN (VOGEL_TAKT, Flap-Gleiten der langsamen Flieger): je Revier aus seinem Wurf (φ0 der Zeile)
                // Schläge je Stoß und Anteil des Schlagens; im Gleiten liegen die Schwingen offen in leichter V-Stellung; im Auf- und
                // Abstieg schlägt er durch (die Leistung des Steigens). Die Übergänge glätten über einen halben Schlag.
                const wurf = T.fract(kr.w.mul(TK.wurfMul));
                const stoss = T.floor(T.mix(T.float(TK.schlaege[0]), T.float(TK.schlaege[1] + 0.999), wurf));
                const anteil = T.mix(T.float(TK.anteil[0]), T.float(TK.anteil[1]), T.fract(wurf.mul(7.13)));
                const zyklus = stoss.div(anteil.mul(V.leib.schlagHz));
                const u = T.fract(zeit.div(zyklus).add(wurf));
                const rand = T.float(0.5 / V.leib.schlagHz).div(zyklus);
                const takt = T.smoothstep(0, rand, u).mul(T.float(1).sub(T.smoothstep(anteil.sub(rand), anteil, u)));
                const schlaegt = T.max(takt, T.float(1).sub(g));
                const welle = T.mix(
                    T.float(TK.gleitRad),
                    T.sin(
                        T.fract(zeit.mul(V.leib.schlagHz))
                            .mul(2 * Math.PI)
                            .add(a.x)
                    ).mul(V.leib.schlagRad),
                    schlaegt
                );
                const schlag = T.select(kreis, T.select(fliegt, welle, T.float(0)), a.x);
                const t = T.attribute("aTeil", "float");
                const sd = T.sign(t);
                const fl = T.abs(t).greaterThan(0.5);
                const r = p.sub(T.vec3(sd.mul(sx), sy, sz));
                const th = sd.mul(schlag);
                const [c, s] = [T.cos(th), T.sin(th)];
                const flug = T.vec3(r.x.mul(c).sub(r.y.mul(s)), r.x.mul(s).add(r.y.mul(c)), r.z);
                const flugN = T.vec3(n.x.mul(c).sub(n.y.mul(s)), n.x.mul(s).add(n.y.mul(c)), n.z);
                const an = T.vec3(sd.mul(flanke - sx).sub(sd.mul(r.y)), r.z, sd.mul(r.x).negate());
                const anN = T.vec3(sd.mul(n.y).negate(), n.z, sd.mul(n.x).negate());
                const pk = T.select(fl, T.select(sitzt, an, flug).add(T.vec3(sd.mul(sx), sy, sz)), p);
                const nk = T.select(fl, T.select(sitzt, anN, flugN), n);
                // im Kreis: erst um die Längsachse geneigt (rechts hoch = zur Mitte links), dann die Nase gehoben, dann um die Gier
                // gedreht (wie die Matrix des Takts: x' = cx + sz, z' = cz − sx) und auf die Bahn gesetzt
                const [cg, sg] = [T.cos(gier), T.sin(gier)];
                const [cq, sq] = [T.cos(quer), T.sin(quer)];
                const [cn, sn] = [T.cos(nick), T.sin(nick)];
                const dreh = (v0) => {
                    const v1 = T.vec3(v0.x.mul(cq).sub(v0.y.mul(sq)), v0.x.mul(sq).add(v0.y.mul(cq)), v0.z);
                    const v = T.vec3(v1.x, v1.y.mul(cn).add(v1.z.mul(sn)), v1.z.mul(cn).sub(v1.y.mul(sn)));
                    return T.vec3(v.x.mul(cg).add(v.z.mul(sg)), v.y, v.z.mul(cg).sub(v.x.mul(sg)));
                };
                const bahn = T.select(fliegt, T.vec3(R2.mul(cp), kr.z.mul(glatt), R2.mul(sp)), T.vec3(0, stand, 0));
                return { lage: T.select(kreis, dreh(pk).add(bahn), pk), nrm: T.select(kreis, dreh(nk), nk) };
            };
            m.positionNode = T.Fn((builder) => {
                const jetzt = leib(uhr.jetzt);
                T.normalLocal.assign(jetzt.nrm);
                // die Bewegung des Bilds trägt die Bahn seit dem vorigen (die Matrix steht an der Mitte; WebGL2 trägt keine)
                const gl = !!(builder.renderer && builder.renderer.backend && builder.renderer.backend.isWebGLBackend);
                const bew = gl ? null : AnazhRealm._bewegungBau(builder);
                if (bew) {
                    const vor = leib(uhr.vor).lage.sub(jetzt.lage);
                    bew.lokal.addAssign(AnazhRealm._senkenKnoten().matrix.mul(T.vec4(vor, 0)).xyz);
                }
                return jetzt.lage;
            })();
            m.userData.kreisU = U;
        }
        const stoff = this._leuchtStoff(m, null);
        memo[schluessel] = stoff;
        return stoff;
    }
    // DIE ARTEN IM BILD (Karte 2 leben.tiere.arten S1, Wort der Station: „≥ 5 Arten im Bild (Klassen-Maske ≥ 200 px) · Spielgang
    // 1 h an 3 Biomen“): je `taktMs` der Welt-Uhr EIN Blick durch die Kamera des Bilds — je Art, ob ihre KLASSEN-MASKE im Bild
    // mindestens `minPx` Bildpunkte² deckt, und das Biom am lebenden Auge (`_daseinAuge`,
    // `_bodenKlasseAt`). Ein Tier ohne GANZEN Leib (`_leibGanz` false, das Bündel spielt nicht ab) und ein geparkter Leib
    // (`_kzFern` −1) sind keine Art im Bild. Gezählt wird über die letzte Spielstunde der Welt-Uhr (`spielZeit`, der Tag in seiner festen Länge); ist
    // sie voll gegangen und trug sie drei Biome, nennt das Gesetz seine Sprosse (`_sprosse`, Ort „gang <Kachel>“: die Bestands-
    // Kachel des Auges, wo der Gang begann — bis hier stand jeder Gang am EINEN Ort „spielgang“, die Ort-Zeile sah nie drei Orte;
    // nach dem Urteil beginnt ein neuer Gang an seiner Kachel; der Stand still, der Bruch laut, wenn ein Gang, der hielt, an
    // demselben Ort später unter fünf Arten fällt). Die Kosten hängen am Bild — die Leiber
    // und Glieder, die gezeichnet werden —, nie an der Welt. `_artenStand` trägt den Stand (Art → zuletzt gesehen, Biom → zuletzt).
    _artenImBild() {
        const st = this.state;
        const A = AnazhRealm.ARTEN_IM_BILD;
        const auge = this._daseinAuge();
        // der Takt des Blicks geht an der Welt-Uhr (nie an der Uhr des Geräts: steht die Welt, steht der Blick; springt die Uhr
        // zurück — ein Stand lädt —, blickt er sofort)
        const t = st.spielZeit;
        const [bis, taktS] = [this._artenNaechst, A.taktMs / 1000];
        if (!st._weltbildDa || !st.camera || !auge || (bis !== undefined && t < bis && t >= bis - taktS)) return;
        this._artenNaechst = t + taktS;
        // die Spielstunde der Station: ein Vierundzwanzigstel des Tags der Welt-Uhr in seiner festen Länge (der Leser misst sie so) —
        // nie die Stunde der Bewohner, die mit dem Regler der Tageszeit steht
        const stunde = (AnazhRealm.DAY_LENGTH_DEFAULT_MINUTES * 60) / 24;
        let S = this._artenStand;
        if (!S || t < S.zuletzt)
            S = this._artenStand = { arten: new Map(), biome: new Map(), seit: t, zuletzt: t, ort: this._bestandKey(auge.x, auge.z) }; // prettier-ignore
        S.zuletzt = t;
        const cam = st.camera;
        const M = this._artenM || (this._artenM = new THREE.Matrix4());
        M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
        const v = this._artenV || (this._artenV = new THREE.Vector3());
        const B = this._artenB || (this._artenB = new THREE.Box3());
        // DIE KLASSEN-MASKE (das Wort der Station: „Klassen-Maske ≥ 200 px“): die Bildpunkte, die die KLASSE im Bild deckt — die
        // Maske einer Segmentierung trägt jeden Bildpunkt ihrer Klasse, gleich wie viele Leiber ihn tragen (Long, Shelhamer &
        // Darrell 2015, FCN: die Maske je Klasse, nie je Instanz). Je Leib die Box seines GANZEN Leibs am Maß refW × refH (die
        // Tiere über ihren Leib, die Luft und das Wasser je Tier ihres Pools); die Klasse ist die Summe ihrer Leiber, gedeckelt
        // von ihrer Hülle im Bild (ein Bildpunkt zählt nie doppelt, wo Leiber sich decken). Bis hier zählte EIN Leib allein: ein
        // Star (0,25 m) im Schwarm 24–46 m hoch deckt je Vogel ~10 px², eine Hummel auf 3 m ~50 px² — die Klasse nie, der Schwarm
        // und die Blüte voller Hummeln aber Hunderte; das Maß konnte zwei der acht Arten nie fassen.
        const heute = new Set();
        const klasse = new Map();
        const decke = (art, bx) => {
            const q = rechteck(bx);
            if (!q) return;
            let K = klasse.get(art);
            if (!K) klasse.set(art, (K = { summe: 0, x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }));
            K.summe += (q[2] - q[0]) * (q[3] - q[1]);
            [K.x0, K.y0, K.x1, K.y1] = [
                Math.min(K.x0, q[0]),
                Math.min(K.y0, q[1]),
                Math.max(K.x1, q[2]),
                Math.max(K.y1, q[3]),
            ];
            if (Math.min(K.summe, (K.x1 - K.x0) * (K.y1 - K.y0)) >= A.minPx) heute.add(art);
        };
        // das Rechteck der Box im Bild (Bildpunkte am Maß refW × refH; hinter dem Auge, jenseits der Ferne oder außerhalb: null)
        const rechteck = (bx) => {
            let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
            for (let i = 0; i < 8; i++) {
                v.set(
                    i & 1 ? bx.max.x : bx.min.x,
                    i & 2 ? bx.max.y : bx.min.y,
                    i & 4 ? bx.max.z : bx.min.z
                ).applyMatrix4(M);
                if (!(v.z > -1 && v.z < 1)) return null;
                [x0, x1, y0, y1] = [Math.min(x0, v.x), Math.max(x1, v.x), Math.min(y0, v.y), Math.max(y1, v.y)];
            }
            [x0, x1, y0, y1] = [Math.max(x0, -1), Math.min(x1, 1), Math.max(y0, -1), Math.min(y1, 1)];
            return x1 > x0 && y1 > y0
                ? [((x0 + 1) / 2) * A.refW, ((y0 + 1) / 2) * A.refH, ((x1 + 1) / 2) * A.refW, ((y1 + 1) / 2) * A.refH]
                : null;
        };
        for (const c of st.creatures || []) {
            const u = c.userData;
            const wrap = u._tierBaum && u._tierBaum.wrap;
            if (!(c.visible || u._satz) || u._kzFern === -1 || (wrap && wrap.userData._leibGanz === false)) continue;
            const art = this._kreaturGattung(c);
            if (heute.has(art) || B.setFromObject(c).isEmpty()) continue;
            decke(art, B);
        }
        const m4 = this._artenM4 || (this._artenM4 = new THREE.Matrix4());
        // die Pools tragen je Instanz EIN Tier (die Gestalt seiner Art, `_kleintierZeichnen`; `tier` je Platz) — jedes Tier deckt
        // seine Klasse mit der Box seines GANZEN Leibs, wie die Tiere des Bestands (`setFromObject`)
        const T = this._artenT || (this._artenT = new THREE.Box3());
        for (const [feld, art] of A.pools) {
            const P = st[feld];
            const m = P && P.mesh;
            if (!m || !m.count || !m.visible || heute.has(art)) continue;
            if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
            const wer = (i) => (P.tier ? P.tier[i] : i);
            T.makeEmpty();
            for (let i = 0; i < m.count; i++) {
                // ein Pool mit Kreis-Zeile steht an der Mitte der Reviere: die Lage jetzt trägt der Leib (`_vogelTakt`)
                const v = P.kreis ? P.tier[i] : null;
                if (P.kreis && !v) continue; // eine Lücke ohne Gestalt
                if (v) m4.makeRotationY(v.gier).setPosition(v.x, v.y + (v.sitzt ? P.stand : 0), v.z);
                else m.getMatrixAt(i, m4);
                m4.premultiply(m.matrixWorld);
                T.union(B.copy(m.geometry.boundingBox).applyMatrix4(m4));
                if (i + 1 < m.count && wer(i + 1) === wer(i)) continue;
                decke(art, T);
                if (heute.has(art)) break;
                T.makeEmpty();
            }
        }
        for (const art of heute) S.arten.set(art, t);
        S.biome.set(this._bodenKlasseAt(auge.x, auge.z), t);
        for (const K of [S.arten, S.biome]) for (const [k, z] of K) if (z < t - stunde) K.delete(k);
        const stunden = (t - S.seit) / stunde;
        // DAS WORT DES BUCHS ALS ZAHLEN (Station leben.tiere.arten S1: „Spielgang 1 h an 3 Biomen: ≥ 5 Arten im Bild (Klassen-Maske
        // ≥ 200 px)“) — jedes Soll steht hier als Zahl, die Zeile ist seine EINE Quelle (die Schwelle des Gangs liest sie); die Maske
        // nennt, mit welcher Schwelle das Gesetz zählt (`minPx`)
        const masse = [
            { wort: "arten_bild", wert: S.arten.size, richtung: "≥", soll: 5, einheit: "zahl" },
            { wort: "biome", wert: S.biome.size, richtung: "≥", soll: 3 },
            { wort: "spielstunden", wert: +stunden.toFixed(2), richtung: "≥", soll: 1 },
            { wort: "klassen_maske_px", wert: A.minPx, richtung: "≥", soll: 200, einheit: "px" },
        ];
        if (!(stunden >= masse[2].soll) || S.biome.size < masse[1].soll) return;
        this._sprosse("leben.tiere.arten", 1, masse, "gang " + S.ort, {
            arten: [...S.arten.keys()].sort(),
            biome: [...S.biome.keys()].sort(),
        });
        this._artenStand = null; // der Gang ist geurteilt: der nächste beginnt an seiner Kachel
    }

    // ═══ DIE GESETZ-ZEILEN DER TIERE (Karte 2, die Leitern am Gesetzbuch tetrapoda ohne Zeile) ═══
    // Jede Zeile misst am LEBENDEN Tier der Welt und nennt den Ort, an dem es lebt (der Bestand `_bestandKey`, die Saat für ein
    // Maß der ganzen Welt); die Wörter stehen wörtlich wie im Buch (plan/worte.json). Die Zahlen des Messens: TIER_ZEILEN. Die
    // Zeile der Bewegung (S2, „aus dem Ausgabe-Bild“) misst das BILD: Schlag und Fußfall nennen die Kachel des Auges, an der es steht.
    // DIE STROUHAL-ZAHL DES SCHWIMMERS (leben.tiere.bewegung S2, „St = f·A/U aus dem Ausgabe-Bild“): je Fisch über fensterS die
    // Phase, die seine gezeichnete Körperwelle lief (f), der Ausschlag Spitze–Spitze seines gezeichneten Schwanzes (fischBiege:
    // 2·L·Hülle(1), L = Leib × mass) und sein Weg durch das Wasser (U)
    _tierStrouhalSchwimm(f, dt) {
        const T = AnazhRealm.TIER_ZEILEN;
        const z = f._st || (f._st = { w: f.welle, d: 0, t: 0, weg: 0 });
        z.d += (((f.welle - z.w) % T.tau) + T.tau) % T.tau;
        z.w = f.welle;
        z.t += dt;
        z.weg += (f.tempo || 0) * dt;
        if (z.t < T.fensterS) return;
        const F = AnazhRealm._fischGesetz().F;
        const U = z.weg / z.t;
        const A = globalThis.__tetrapodaCore.fischWelle(U, F, f.mass).A; // der Ausschlag des Gesetzes (der gezeichnete Leib)
        if (U >= F.minMs) this._tierZeileSt(((z.d / (T.tau * z.t)) * A) / U);
        z.d = z.t = z.weg = 0;
    }
    // DIE STROUHAL-ZAHL DES REISENDEN FLIEGERS AUS DEM BILD (der Zeuge von tetrapoda `vogelSchlag`, gerufen NACH dem Zeichnen): je
    // ziehendem Schwarm IM BILD (nah oder fern — nach dem Frustum) liest tetrapoda `schlagZeuge` (EIN Zeuge für Welt und Studio)
    // das Feld der GPU seines ersten Glieds (aKleintier: der gezeichnete Schlag) und seinen Ort aus der Instanz-Matrix: f ist der
    // Lauf der Phase des Gesetzes auf der Welt-Uhr (`schwarmSchlag`), der Ausschlag der Lock-in des Gezeichneten, U sein Weg — an
    // JEDER Bildzeit (bis 9.12. zählte der Stamm Nulldurchgänge und warf jedes Fenster über 1/(4f) = 20,2 ms je Bild weg: an der
    // OMEN, 21–36 ms, und der Radeon, 45–48 ms, stand nie ein St). Wechselt der Schwarm zwischen nah (Verband) und fern (Formation),
    // springt sein erstes Glied: das Fenster beginnt neu.
    // DER NERV (TIER-SCHLAG IM BILD, Konsum): je Bild steht die gezeichnete Pose JEDES Glieds gleich der Pose des Gesetzes zur Uhr
    // des Bilds (`schwarmSchlag`, Schwelle SCHLAG_ZEUGE.poseTolRad) — nach einem Sprung der Uhr im ersten Bild; und St aus dem Bild
    // liegt im Band des Nervs ST_NERV. EINE Meldung je Schwarm und Art.
    _tierStrouhalFlug(c, n0, gl, nah, uhr) {
        const T = AnazhRealm.TIER_ZEILEN;
        const TC = globalThis.__tetrapodaCore;
        const V = AnazhRealm._vogelGesetz().V;
        const P = this.state.vogelSchwarmPool;
        if (!P) return;
        const W = P.mesh.geometry.attributes.aKleintier.array;
        const M = P.mesh.instanceMatrix.array;
        const soll = this._stSoll || (this._stSoll = {});
        if (c._stNah !== nah) {
            c._stNah = nah;
            c._st = null;
        }
        let fehler = 0;
        let wo = 0;
        for (let i = gl - 1; i >= 0; i--) {
            TC.schwarmSchlag(i, uhr, V, soll);
            const d = Math.abs(W[4 * (n0 + i)] - soll.schlag);
            if (d > fehler) [fehler, wo] = [d, i];
        }
        const k = 16 * n0;
        const s = (c._st = TC.schlagZeuge(c._st, uhr, W[4 * n0], soll, M[k + 12], M[k + 13], M[k + 14]));
        if (fehler > TC.SCHLAG_ZEUGE.poseTolRad && !c._stPoseBruch) {
            c._stPoseBruch = true;
            this._bruchMelden(`TIER-SCHLAG IM BILD: Glied ${wo} des Schwarms bei ${M[k + 12].toFixed(1)},${M[k + 14].toFixed(1)} steht gezeichnet ${fehler.toFixed(4)} rad neben der Pose des Gesetzes zur Uhr ${uhr.toFixed(2)} s, Schwelle ${TC.SCHLAG_ZEUGE.poseTolRad} · Täter: stamm/kreatur-fauna.js _schwarmVerband → _kleintierZeichnen (tetrapoda schwarmSchlag, Buch tiere)`, new Error("strouhal")); // prettier-ignore
        }
        if (!s.fertig || !(s.fertig.U >= T.flugMinMs)) return;
        const st = TC.schlagZeugeSt(V, s.fertig);
        c._stZuletzt = { st, f: s.fertig.f, R: s.fertig.R, U: s.fertig.U, nah, uhr }; // die letzte Lesung des Schwarms (lies)
        this._tierZeileSt(st);
        if (TC.stImBand(st).bruch && !c._stBildBruch) {
            c._stBildBruch = true;
            this._bruchMelden(`TIER-SCHLAG IM BILD: der Schwarm bei ${M[k + 12].toFixed(1)},${M[k + 14].toFixed(1)} schlägt ${s.fertig.f.toFixed(2)} Hz mit ${s.fertig.R.toFixed(3)} rad bei ${s.fertig.U.toFixed(1)} m/s, St ${st.toFixed(3)} (Gesetz ${TC.vogelSchlag(V, s.fertig.U).st.toFixed(3)}), Band des Nervs ${TC.ST_NERV.join("–")} · Täter: stamm/kreatur-fauna.js _tierStrouhalFlug (tetrapoda schlagZeuge, Buch tiere)`, new Error("strouhal")); // prettier-ignore
        }
    }
    // die Strouhal-Zahl aus dem Bild an der Kachel des AUGES: das Bild, das sie zeigt, steht dort (wie der Fußfall und die Jungtiere)
    _tierZeileSt(st) {
        const R = this._tierZeilenOrt(this._bestandHier());
        R.stMin = Math.min(R.stMin, st);
        R.stMax = Math.max(R.stMax, st);
    }
    // DAS GEDÄCHTNIS DER ZEILEN TRÄGT SEIN BUCH (Lehre schnee8): die Zeilen sammeln, was dieses Buch maß — ein Tausch des Buchs
    // (TIER_ZEILEN entsteht mit ihm neu) beginnt sie neu (bis 9.12. trug die Kachel das St des alten Zeugen über jeden Tausch: OMEN
    // 0,176 neben 0,209). Den Kern hält es nicht am Wirt (die Pflicht des Kern-Tauschs verweigert jeden Halter des alten Buchs).
    _tierZeilenOrt(k) {
        let O = this._tierZeilenOrte;
        if (!O || O.buch !== AnazhRealm.TIER_ZEILEN)
            (O = this._tierZeilenOrte = new Map()).buch = AnazhRealm.TIER_ZEILEN;
        let R = O.get(k);
        if (!R) O.set(k, (R = { stMin: Infinity, stMax: -Infinity, an: 0, fuesse: 0, streif: [] }));
        return R;
    }
    // Je Bild: der FUSSFALL der gehenden Vierbeiner (leben.tiere.bewegung S2, „Fußfall-Diagramm“: der Tastgrad im Schritt ist der
    // Anteil der Zeit, in der ein Fuß steht — Alexander 1984, Hildebrand 1965: im Schritt ≥ 0,5). Je frisch gestelltem Leib
    // (die Pose `tierPose` lief seit dem letzten Bild) in der Gangart Schritt jeder Fuß, der steht (`_gang.fuss[i].an`). Je Takt
    // (taktS der Welt-Uhr) die Zeilen.
    _tierZeilen() {
        const st = this.state;
        const T = AnazhRealm.TIER_ZEILEN;
        const gesehen = this._tierPoseGesehen || (this._tierPoseGesehen = new WeakMap());
        let R = null; // die Kachel des Auges (das Bild, das den Fußfall zeigt)
        for (const c of st.creatures || []) {
            const tb = c.userData && c.userData._tierBaum;
            const g = tb && tb._gang;
            if (!g || !g.fuss || gesehen.get(g) === g.lastT) continue;
            gesehen.set(g, g.lastT);
            if (g.art !== "schritt" || !(g.v >= T.schrittMinMs)) continue;
            R = R || this._tierZeilenOrt(this._bestandHier());
            for (const L of g.fuss) R.an += L.an ? 1 : 0;
            R.fuesse += g.fuss.length;
        }
        const t = st.spielZeit;
        if (
            this._tierZeilenNaechst !== undefined &&
            t < this._tierZeilenNaechst &&
            t >= this._tierZeilenNaechst - T.taktS
        )
            return;
        this._tierZeilenNaechst = t + T.taktS;
        for (const [k, R] of this._tierZeilenOrte || [])
            if (R.stMax >= 0 && R.fuesse >= T.fussBilder)
                this._sprosse("leben.tiere.bewegung", 2, [
                    { wort: "strouhal_min", wert: R.stMin, richtung: "≥", soll: 0.2, einheit: "zahl" },
                    { wort: "strouhal_max", wert: R.stMax, richtung: "≤", soll: 0.4, einheit: "zahl" },
                    { wort: "fussfall_tastgrad_gehen_min", wert: R.an / R.fuesse, richtung: "≥", soll: 0.5, einheit: "zahl" },
                ], "bestand " + k); // prettier-ignore
        this._tierStreifTakt(t);
        this._tierGruppenTakt(t);
        this._fremdePhysikZeile(t);
        this._tierJungZeile();
    }
    // DIE JUNGTIERE DER HERDE IM FRÜHSOMMER (leben.tiere.lebenszyklus S2, „Jungtiere ≥ 10 % einer Herde im Frühsommer“): je
    // Herden-Art mit Setzzeit (tetrapoda WURF_GESETZ: der Hirsch im Gau über `wirt.beute.setz` und im Bestand, das Reh im Bestand) — der
    // Anteil der Jungen DIESES Jahrs (geboren nach dem Frühlings-Äquinoktium: alterS < Phase × Jahr) am lebenden Bestand, den die
    // Seite hält (die Bilder der Gaue, die Regionen des Bestands; gezeichnet oder nicht), im phänologischen Frühsommer
    // (`JAHR_PHAENO.fruehsommer`, das Fenster, in das auch das Wort „frühsommer“ springt). Der Ort ist die Kachel des Auges. Unter jungMin Köpfen einer Art schweigt sie (ein Anteil ohne Herde).
    _tierJungZeile() {
        const T = AnazhRealm.TIER_ZEILEN;
        const auge = this._daseinAuge();
        if (!auge) return;
        const phase = this._saisonPhaseZu(this.state.spielZeit);
        const tag = phase * this._kalender().jahrTage;
        const F = AnazhRealm.JAHR_PHAENO.fruehsommer;
        if (!(tag >= F[0] && tag < F[1])) return;
        const L = AnazhRealm._lebenKern();
        // DAS JAHR DER JUNGEN ist das Jahr des Gesetzes: im laufenden die Zeit seit dem Äquinoktium (Phase × Jahr), im GEHALTENEN
        // (`autoSeason` false) die Zeit seit dem Beginn seines Takt-Jahrs (die Spiel-Zeit modulo Jahr) — dort setzt jede Kuh einmal
        // je Takt-Jahr an ihrem Takt (leben-core `setzt`), der Tag steht. Mit der Phase gezählt hielt ein gehaltener Frühsommer nur die
        // letzten 0,22 seines Jahrs: 4496, 8.12., Takt 102 des Takt-Jahrs, 1 Kalb unter 14 Köpfen (7,1 %) — die Kälber der Kühe mit
        // Setz-Takt 0–55 zählten nicht, obwohl sie in diesem Takt-Jahr geboren waren.
        const jahrS = L.gesetz().refS / L.zeitJagd().jahreRef;
        const bisS = this.state.autoSeason === false ? (((this.state.spielZeit % jahrS) + jahrS) % jahrS) : phase * jahrS; // prettier-ignore
        const z = {};
        const zaehle = (g, t) => {
            const e = z[g] || (z[g] = { n: 0, jung: 0 });
            e.n++;
            if (t.alterS < bisS) e.jung++;
        };
        const beute = AnazhRealm.GAU.beute;
        for (const b of this._gauBilder().values())
            for (const t of b.tiere.values()) if (t.g === beute) zaehle(beute, t);
        const WG = globalThis.__tetrapodaCore.WURF_GESETZ;
        for (const R of Object.values(this._bestandRegionen().regionen || {}))
            for (const t of R.tiere || []) if (T.herde.includes(t.g) && WG[t.g]) zaehle(t.g, t);
        const kachel = this._bestandKey(auge.x, auge.z);
        for (const g of Object.keys(z).sort())
            if (z[g].n >= T.jungMin)
                this._sprosse("leben.tiere.lebenszyklus", 2, [
                    { wort: "jungtiere_pct", wert: (100 * z[g].jung) / z[g].n, richtung: "≥", soll: 10, einheit: "%" },
                ], g + " bestand " + kachel, { art: g, jung: z[g].jung, koepfe: z[g].n, tag: Math.round(tag) }); // prettier-ignore
    }
    // DAS STREIFGEBIET AM LEBENDEN TIER (leben.tiere.wanderung S3, „Spur über 7 Spieltage: Streifgebiet im Band der Telemetrie
    // ±Faktor 2“): je Tier eine Ortung je Spielstunde (ein Vierundzwanzigstel des Tags der Welt-Uhr); nach tageStreif Spieltagen
    // das 100-%-MCP der Ortungen (leben-core `huellenFlaeche`) gegen die Fläche der Telemetrie seines Leibs und seiner Kost
    // (π · leashM², leben-core `streifRadiusM`, Lindstedt et al. 1986). Der Ort ist der Bestand der ersten Ortung. Springt die Uhr
    // zurück (ein Stand lädt) oder fehlt dem Tier eine Spielstunde, beginnt seine Spur neu.
    _tierStreifTakt(t) {
        const T = AnazhRealm.TIER_ZEILEN;
        const stunde = (AnazhRealm.DAY_LENGTH_DEFAULT_MINUTES * 60) / 24;
        for (const c of this.state.creatures || []) {
            const ud = c.userData;
            let S = ud._streifSpur;
            if (S && (t < S.zuletzt || t - S.zuletzt > 2 * stunde)) S = null;
            if (!S)
                S = ud._streifSpur = {
                    seit: t,
                    zuletzt: t,
                    ort: this._bestandKey(c.position.x, c.position.z),
                    pts: [],
                };
            if (t - S.zuletzt < stunde && S.pts.length) continue;
            S.zuletzt = t;
            S.pts.push([c.position.x, c.position.z]);
            if (t - S.seit < T.tageStreif * 24 * stunde) continue;
            const r = this._creatureMoveCharacter(c).leashM;
            const R = this._tierZeilenOrt(S.ort);
            R.streif.push(AnazhRealm._lebenKern().huellenFlaeche(S.pts) / (Math.PI * r * r));
            ud._streifSpur = null;
            this._sprosse("leben.tiere.wanderung", 3, [
                { wort: "streifgebiet_verhaeltnis_min", wert: Math.min(...R.streif), richtung: "≥", soll: 0.5, einheit: "zahl" },
                { wort: "streifgebiet_verhaeltnis_max", wert: Math.max(...R.streif), richtung: "≤", soll: 2, einheit: "zahl" },
            ], "bestand " + S.ort); // prettier-ignore
        }
    }
    // DIE SCHWERE IM BEIN AM LEBENDEN TIER (leben.evolution.fremde-physik S1, „Regression aus 50 Saaten je g aus Bildern: Steigung
    // im Band der Statik“): je lebendem Vierbeiner der Querschnitt seiner vier Läufe an der Haut, die er trägt (tetrapoda
    // `beinQuerschnitt` an der Bind-Lage seiner Haut — dieselbe Fläche, die die Haut zeichnet), gegen den Querschnitt seiner Art
    // unter der Schwere der Erde (`_beinQuerErde`); die Steigung log A gegen log g der Welt, ihre Abweichung von der Statik (1,
    // Biewener 2005: Glied-Querschnitt ∝ Last) in %. Ein Lauf ohne geschlossenen Ring hat keine Zahl — die Zeile reißt dort. An der
    // Erde trägt der Leib keine Steigung: die Zeile schweigt. saaten_je_g: die Saaten, die diese Sitzung unter dieser Schwere
    // gemessen hat. Der Ort: der Bestand des Tiers. Je TIER_ZEILEN.fremdeS der Welt-Uhr.
    _fremdePhysikZeile(t) {
        const T = AnazhRealm.TIER_ZEILEN;
        if (this._fremdeNaechst !== undefined && t < this._fremdeNaechst && t >= this._fremdeNaechst - T.fremdeS)
            return;
        this._fremdeNaechst = t + T.fremdeS;
        const st = this.state;
        const gRel = -st.gravity / -AnazhRealm.WELT_GESETZ_ERDE.schwere;
        if (!(Math.abs(Math.log(gRel)) > T.fremdeLogG)) return;
        const saaten = this._fremdeSaaten || (this._fremdeSaaten = new Map());
        const gk = gRel.toFixed(3);
        if (!saaten.has(gk)) saaten.set(gk, new Set());
        saaten.get(gk).add(AnazhRealm._saatJe(this));
        const orte = new Map();
        for (const c of st.creatures || []) {
            const tb = c.userData && c.userData._tierBaum;
            const art = c.userData && AnazhRealm.TETRAPODA_SOUL_MAP[c.userData.soul];
            if (!art || !tb || !tb.teile || !tb.teile.flL) continue;
            const A1 = this._beinQuerErde(art);
            if (A1 === undefined) continue; // die Erd-Gestalt ist im Werk bestellt: der nächste Takt misst
            if (tb._beinQuer === undefined) tb._beinQuer = this._beinQuerLeib(c, tb);
            const k = this._bestandKey(c.position.x, c.position.z);
            const abw = AnazhRealm._beinStatikAbw(tb._beinQuer, A1, gRel);
            orte.set(k, orte.has(k) ? Math.max(orte.get(k), abw) : abw); // NaN (kein Ring) bleibt der schlechteste
        }
        for (const [k, abw] of orte)
            this._sprosse("leben.evolution.fremde-physik", 1, [
                { wort: "saaten_je_g", wert: saaten.get(gk).size, richtung: "≥", soll: 50, einheit: "zahl" },
                { wort: "steigung_statik_abw_pct", wert: abw, richtung: "≤", soll: 20, einheit: "%" },
            ], "bestand " + k); // prettier-ignore
    }
    // Der Bein-Querschnitt eines Leibs an seiner Haut in Bind-Lage: die Ecken der geskinnten Haut (ohne Fell-Schale) durch ihre
    // bindMatrix, die Gelenke aus den inversen Bind-Matrizen ihres Skeletts — der Raum, in dem die Haut gebunden wurde.
    _beinQuerLeib(gruppe, tb) {
        let haut = null;
        gruppe.traverse((n) => {
            if (!n.isSkinnedMesh || n.geometry.attributes.aSchale || !n.skeleton.bones.includes(tb.teile.flL)) return;
            if (!haut || n.geometry.attributes.position.count > haut.geometry.attributes.position.count) haut = n;
        });
        if (!haut) return NaN;
        const pa = haut.geometry.attributes.position;
        const e = haut.bindMatrix.elements;
        const P = new Float64Array(pa.count * 3);
        for (let i = 0; i < pa.count; i++) {
            const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i); // prettier-ignore
            for (let k = 0; k < 3; k++) P[3 * i + k] = e[k] * x + e[4 + k] * y + e[8 + k] * z + e[12 + k];
        }
        const sk = haut.skeleton;
        const M = new THREE.Matrix4();
        const lage = (name) => {
            const i = sk.bones.indexOf(tb.teile[name]);
            if (i < 0) return null;
            const m = M.copy(sk.boneInverses[i]).invert().elements;
            return [m[12], m[13], m[14]];
        };
        const I = haut.geometry.index ? haut.geometry.index.array : null;
        return globalThis.__tetrapodaCore.beinQuerschnitt(P, I, lage).A;
    }
    // Der Querschnitt der Art unter der Schwere der Erde (undefined, solange er im Werk ist): ihre Gestalt mit den Dials der Erde
    // (`_ofenKreaturDials` mit der Schwere der Erde — die Schwere der Welt reist nicht), EINMAL je Art aus dem Werk der
    // Foundry (`_foundryRequest`, nie ein Guss im Haupt-Faden, Lehre 14), zusammengesetzt wie jede Vorlage (`_ofenAssembleAsset`),
    // gemessen und gleich entsorgt — sie betritt das Ofen-Memo nie (sie verdrängte dort die Vorlagen eines Stands).
    _beinQuerErde(art) {
        const E = this._fremdeErde || (this._fremdeErde = new Map());
        if (E.has(art)) return E.get(art);
        const d = this._ofenKreaturDials(art, null, AnazhRealm.WELT_GESETZ_ERDE.schwere);
        if (!d) return NaN;
        E.set(art, undefined);
        this._foundryRequest(art, 0, 0, d.istDefault ? null : d.dials)
            .then((meshes) => {
                const A = this._beinQuerGuss(meshes);
                if (A === undefined)
                    E.delete(art); // kein Werk, keine Antwort: der nächste Takt bestellt wieder
                else E.set(art, A);
            })
            .catch((e) => {
                E.delete(art);
                this._stoffBruch("die Erd-Gestalt der Gattung " + art, e);
            });
        return undefined;
    }
    // Der Querschnitt aus der Antwort des Werks (die Einträge EINES Gusses, `_foundryRequest`): zusammengesetzt wie jede Vorlage
    // (`_ofenAssembleAsset`), an ihrer Haut gemessen (`_beinQuerLeib`), entsorgt — der EINE Messweg der Erd-Gestalt in der Welt und
    // des Kern-Laufs je Saat (diag-tier-anatomie --fremde-physik). undefined: keine Antwort.
    _beinQuerGuss(meshes) {
        const v = meshes && meshes.length ? this._ofenAssembleAsset(meshes) : null;
        if (!v) return undefined;
        const A = this._beinQuerLeib(v.root, v);
        v.root.traverse((n) => {
            if (n.geometry) this._queueDispose(n.geometry);
        });
        return A;
    }
    // Die Abweichung der Steigung log A gegen log g (A unter der Schwere gRel × Erde, A1 unter der der Erde) von der Statik (1) in %
    // — NaN, wo ein Lauf keinen Ring trägt (die Zeile reißt dort)
    static _beinStatikAbw(A, A1, gRel) {
        return Math.abs(Math.log(A / A1) / Math.log(gRel) - 1) * 100;
    }
    // DIE GRUPPE UND DER RÄUBER (leben.evolution.zivilisation S2, „Gruppengröße steigt mit Räuberdichte (Spearman ρ über die
    // Gruppen der Saat)“): je Spielstunde jede Gruppe der Pflanzen- und Allesfresser (die Glieder eines Verbands, `verband`; ohne
    // Verband das Tier allein) mit ihrer Kopfzahl gegen die Dichte der Fleischfresser (Kost der Gattung, `kostDerGattung`) in
    // ihrem Bestand (Tiere je km²); ρ und p über die Gruppen (leben-core `rangKorrelation`). Ein Maß der Welt: der Ort ist die Saat.
    _tierGruppenTakt(t) {
        const stunde = (AnazhRealm.DAY_LENGTH_DEFAULT_MINUTES * 60) / 24;
        if (
            this._tierGruppenNaechst !== undefined &&
            t < this._tierGruppenNaechst &&
            t >= this._tierGruppenNaechst - stunde
        )
            return;
        this._tierGruppenNaechst = t + stunde;
        const VG = AnazhRealm._verhaltenGesetz();
        const kostJe = new Map();
        const kost = (c) => {
            const g = this._kreaturGattung(c);
            if (!kostJe.has(g)) {
                const d = this._ofenKreaturDials(g, c.userData.gussDials || null);
                if (!d || !d.dials) return AnazhRealm._kernPflichtBruch("tetrapoda:GATTUNGEN." + g);
                kostJe.set(g, AnazhRealm._steuerGesetz().kostDerGattung(d.dials, VG.temperament.gattung));
            }
            return kostJe.get(g);
        };
        const raeuber = new Map();
        const gruppen = new Map();
        for (const c of this.state.creatures || []) {
            const k = this._bestandKey(c.position.x, c.position.z);
            if (kost(c) === "fleisch") raeuber.set(k, (raeuber.get(k) || 0) + 1);
            else {
                const id = c.userData.verband != null ? c.userData.verband : c;
                const G = gruppen.get(id) || (gruppen.set(id, { n: 0, ort: k }), gruppen.get(id));
                G.n++;
            }
        }
        const S = this._bestandSeite();
        const G = [...gruppen.values()];
        const r = AnazhRealm._lebenKern().rangKorrelation(
            G.map((g) => g.n),
            G.map((g) => ((raeuber.get(g.ort) || 0) * 1e6) / (S * S))
        );
        if (r.n < 3) return;
        this._sprosse("leben.evolution.zivilisation", 2, [
            { wort: "gruppe_raeuber_rho", wert: r.rho, richtung: ">", soll: 0, einheit: "zahl" },
            { wort: "gruppe_raeuber_p", wert: r.p, richtung: "≤", soll: 0.05, einheit: "zahl" },
        ], "saat " + AnazhRealm._saatJe(this), null, "welt"); // prettier-ignore
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_kreatur_fauna]);

// ===== ATLAS · Kreatur/fauna — Außen-Konstanten =====
// DIE ARTEN IM BILD (`_artenImBild`): das Maß der Station leben.tiere.arten S1 — Klassen-Maske minPx am Maß refW × refH, je
// taktMs ein Blick; die Pools der Luft und des Wassers mit ihrer Art (das Soll der Station steht als Zahl in der Zeile der Sprosse).
AnazhRealm.ARTEN_IM_BILD = Object.freeze({
    minPx: 200,
    refW: 1920,
    refH: 1080,
    taktMs: 1000,
    pools: Object.freeze([
        ["vogelPool", "singvogel"],
        ["vogelSchwarmPool", "star"],
        ["fischPool", "forelle"],
        ["bestaeuberPool", "hummel"],
    ]),
});
// DIE GESETZ-ZEILEN DER TIERE (`_tierZeilen`): tau = 2π; je Fisch ein Fenster fensterS der Welt-Uhr für seine Strouhal-Zahl (der Flieger in tetrapoda SCHLAG_ZEUGE; ein
// Flieger zählt ab flugMinMs Weg je Sekunde); der Fußfall ab schrittMinMs im Schritt, je Bestand geurteilt ab fussBilder
// gesehenen Füßen (≈ 100 Bilder je Fuß); je taktS die Zeilen; das Streifgebiet nach tageStreif Spieltagen.
AnazhRealm.TIER_ZEILEN = Object.freeze({
    tau: 2 * Math.PI,
    fensterS: 2,
    flugMinMs: 0.5,
    schrittMinMs: 0.2,
    fussBilder: 400,
    taktS: 1,
    tageStreif: 7,
    fremdeS: 10,
    fremdeLogG: 0.05,
    // die Herden-Arten der Jungtier-Zeile (`_tierJungZeile`, im Frühsommer `JAHR_PHAENO`); die Köpfe, ab denen sie spricht
    herde: Object.freeze(["deer", "reh"]),
    jungMin: 10,
});
// DER VOGEL (tetrapoda VOGEL_GESETZ + vogelWurf · vogelRevier · vogelLied · vogelBahn, Klang K1): Revier, Lied, Singflug und
// Leib — gelesen vom Vogel-Takt und vom Klang-Zensus (die Teile je Vogel); dazu der Schwarm (schwarmRevier · schwarmZentrum ·
// schwarmGlied · schwarmWunsch · schwarmLeittier · schwarmSitz · schwarmSeparation, luftwasser.K5 und K2), gelesen vom
// Schwarm-Takt. Fail-closed.
AnazhRealm._vogelGesetz = function () {
    if (AnazhRealm._vogelGesetzMemo) return AnazhRealm._vogelGesetzMemo;
    const k = typeof globalThis !== "undefined" ? globalThis.__tetrapodaCore : null;
    const V = k && k.VOGEL_GESETZ;
    if (
        V &&
        [V.zelleM, V.proHa, V.habitatBasis].every(Number.isFinite) &&
        V.lied &&
        V.flug &&
        V.leib &&
        V.schwarm &&
        [
            "vogelWurf",
            "vogelRevier",
            "vogelLied",
            "vogelBahn",
            "schwarmRevier",
            "schwarmZentrum",
            "schwarmGlied",
            "schwarmWunsch",
            "schwarmLeittier",
            "schwarmSitz",
            "schwarmSeparation",
        ].every((f) => typeof k[f] === "function") &&
        V.schwarm.verband &&
        V.schwarm.leittier
    ) {
        AnazhRealm._vogelGesetzMemo = Object.freeze({
            V,
            wurf: k.vogelWurf,
            revier: k.vogelRevier,
            lied: k.vogelLied,
            bahn: k.vogelBahn,
            schwarmRevier: k.schwarmRevier,
            schwarmZentrum: k.schwarmZentrum,
            glied: k.schwarmGlied,
            wunsch: k.schwarmWunsch,
            leittier: k.schwarmLeittier,
            sitz: k.schwarmSitz,
            separation: k.schwarmSeparation,
        });
        return AnazhRealm._vogelGesetzMemo;
    }
    return AnazhRealm._kernPflichtBruch("tetrapoda:VOGEL_GESETZ");
};
// DIE KREIS-ZEILE EINES REVIERS (der Stoff des Vogels, `_kleintierStoff`): der Singflug `vogelBahn` als Zeile, die der Stoff
// als Funktion der Welt-Uhr liest (Schöpfer 7.12.: „fern = f(saat, t) auf der GPU“) — Kreis um die Mitte mit Radius, Drehsinn,
// Phase und Höhe aus den Würfen der Zelle, das Fenster des Lieds aus dem Anteil der Welt (zwei Zahlen des Stoffs, je Takt).
// Die Uhren zählen ab der Epoche E der Weg-Uhr (`_wegUhr`: Float32 trägt die Uhr der Welt nur auf ms). Schreibt out
// [Versatz der Periode (s), Radius × Drehsinn (m), Höhe (m), φ0 (rad), Phase des Schlags (rad), Mitte x, y, z]. Kreisflug der
// Singvögel R 3–9 m bei 5 m/s (Delius 1963, Feldlerche); der Greif in der Thermik R 15–40 m, 8–12 m/s (Pennycuick 2008).
AnazhRealm._vogelKreisZeile = function (c, E, V, out) {
    const F = V.flug;
    const P = F.periodeS;
    const w = c.wurf;
    const d = c.deckung > 0 ? (c.deckung < 1 ? c.deckung : 1) : 0;
    const TAU = 2 * Math.PI;
    out[0] = (((E - w[0] * P) % P) + P) % P;
    out[1] = (w[3] < 0.5 ? -1 : 1) * (F.radiusM[0] + (F.radiusM[1] - F.radiusM[0]) * w[2]);
    out[2] = F.hoeheM[0] + (F.hoeheM[1] - F.hoeheM[0]) * w[1] + F.kroneM * d;
    out[3] = w[3] * 2 * TAU;
    out[4] = (((TAU * ((V.leib.schlagHz * E) % 1) + w[0] * 97) % TAU) + TAU) % TAU;
    [out[5], out[6], out[7]] = [c.x, c.y, c.z];
    return out;
};
// DER TAKT DER SCHWINGEN IM SINGFLUG (der Stoff des Vogels, `_kleintierStoff`): langsame Flieger schlagen nicht durch, sie wechseln
// Stöße und Gleiten (Flap-Gleiten; Tobalske & Dial 1994, J Exp Biol 187: der Wellensittich gleitet bei langsamem Flug zwischen den
// Stößen und hüpft erst schnell; Rayner et al. 2001, Am Zool 41: der Star im Flap-Glide-Zyklus ±1 m/s). Je Revier aus dem Wurf
// seiner Zeile (φ0): schlaege Schläge je Stoß, anteil der Zeit im Schlag; gleitRad die V-Stellung der offenen Schwingen; nickMax
// der steilste Nick im Aufstieg (die Feldlerche steigt fast senkrecht, Delius 1963).
AnazhRealm.VOGEL_TAKT = Object.freeze({
    schlaege: [4, 10],
    anteil: [0.55, 0.85],
    gleitRad: 0.08,
    nickMax: 1.1,
    wurfMul: 13.7,
});
// DER FISCH (tetrapoda FISCH_GESETZ + fischStand · fischSchritt · fischFlucht, luftwasser.K3) und DER BESTÄUBER (BESTAEUBER_GESETZ
// + bestaeuberAktiv · bestaeuberBesuch · bestaeuberBahn, luftwasser.K4) — gelesen von ihren Takten; der Wurf ist der des Vogels.
// Fail-closed.
AnazhRealm._fischGesetz = function () {
    const M = AnazhRealm._fischGesetzMemo;
    // das Gesetz gehört seinem Bau: nach einem Tausch des Stamms baut die neue Hand es neu (nie das Memo der alten)
    if (M && M.bau === AnazhRealm._fischGesetz) return M;
    const k = typeof globalThis !== "undefined" ? globalThis.__tetrapodaCore : null;
    const F = k && k.FISCH_GESETZ;
    if (
        F &&
        F.flucht &&
        F.leib &&
        F.leib.gestalt &&
        F.welle &&
        F.netz &&
        F.zug &&
        [
            "vogelWurf",
            "fischStand",
            "fischSchritt",
            "fischFlucht",
            "fischWelle",
            "fischBiege",
            "kleintierGestalt",
            "fischNetz",
            "fischZug",
        ].every((f) => typeof k[f] === "function")
    ) {
        const gz = F.leib.groesse[2];
        // DAS VOLUMEN DER GEZEICHNETEN GESTALT (m³, das EINE Massen-Gesetz `_leibMasse`: Volumen × ρ): die Gestalt des Pools
        // (`_kleintierGeo`, geschlossen gemessen wie jede Haut, `_geschlossenesVolumen`) — 0,3 m Leib → 0,257 kg, Fulton K 0,95 (das
        // Band: Fulton 1904, K = 100·W/L³ [g, cm], Salmoniden 0,9–1,3 — OMAFA 2024 → 30 cm: 0,24–0,35 kg)
        const geo = AnazhRealm._kleintierGeo("fisch");
        const form = AnazhRealm._geschlossenesVolumen(geo);
        const fischTris = geo.index.count / 3;
        geo.dispose();
        if (!form.geschlossen || !(form.v > 0))
            return AnazhRealm._kernPflichtBruch("leib:Gestalt des Fischs ohne geschlossene Haut");
        const leibV = form.v;
        // der Leib des Lachses (FISCH_GESETZ.zug.lachs.leibM): dieselbe Gestalt im Maß leibM / Leib des Gesetzes
        const lachsMass = F.zug.lachs.leibM / gz;
        // der Leib des Schwarm-Fischs im stehenden Wasser (FISCH_GESETZ.spektrum.fischG, der Fisch, den die Biomasse zählt): dieselbe
        // Gestalt im Maß ∛(fischG ÷ Masse des Leibs) — 15 g → 0,12 m (die Sardine; Fulton wie oben), nie die Forelle des Laufs
        const rho = k.MASSSTAB && k.MASSSTAB.dichteKgM3;
        if (!(rho > 0)) return AnazhRealm._kernPflichtBruch("tetrapoda:MASSSTAB.dichteKgM3");
        const meerMass = Math.cbrt(F.spektrum.fischG / 1000 / (leibV * rho));
        return (AnazhRealm._fischGesetzMemo = Object.freeze({
            leibV,
            F,
            wurf: k.vogelWurf,
            stand: k.fischStand,
            schritt: k.fischSchritt,
            flucht: k.fischFlucht,
            welle: k.fischWelle,
            biege: k.fischBiege,
            netz: k.fischNetz,
            zug: k.fischZug,
            lachsMass,
            meerMass,
            fischTris,
            bau: AnazhRealm._fischGesetz,
        }));
    }
    return AnazhRealm._kernPflichtBruch("tetrapoda:FISCH_GESETZ");
};
// DIE ART EINES KLEINTIERS (Fisch, Vogel, Hummel — gelesen von `_kleintierGeo` und `_kleintierStoff`): ihre Gestalt im Gesetzbuch
// (leib.gestalt), die Meter je Einheit ihrer Zahlen (Fisch und Hummel: Anteile ihrer Länge groesse[2]; der Vogel: Meter), die Farbe
// des Leibs und der Flügel des Vogels. Fail-closed.
AnazhRealm._kleintierArt = function (art) {
    const k = typeof globalThis !== "undefined" ? globalThis.__tetrapodaCore : null;
    const L =
        k &&
        (art === "fisch"
            ? k.FISCH_GESETZ && k.FISCH_GESETZ.leib
            : art === "vogel"
              ? k.VOGEL_GESETZ && k.VOGEL_GESETZ.leib
              : art === "hummel"
                ? k.BESTAEUBER_GESETZ && k.BESTAEUBER_GESETZ.leib
                : null);
    if (!L || !L.gestalt || !(L.gestalt.rau >= 0) || typeof k.kleintierGestalt !== "function")
        return AnazhRealm._kernPflichtBruch("tetrapoda:leib.gestalt " + art);
    const vogel = art === "vogel";
    return {
        G: L.gestalt,
        einheit: vogel ? 1 : L.groesse[2],
        farbe: vogel ? L.gestalt.rumpfe[0].farbe : L.farbe,
        fluegel: vogel ? L.fluegel : null,
        kern: k,
    };
};
// DIE GESTALT EINES KLEINTIERS als Geometrie (tetrapoda `kleintierGestalt`): Lage, Normale, die Farbe je Ecke (sRGB des Gesetzes →
// linear, Lehre 21), aTeil (±1 die Flügel) und der Index — EINE Quelle für den Pool (`_kleintierZeichnen`) und das Volumen des
// Fischs (`_fischGesetz` leibV). Je Ruf eine neue Geometrie (der Pool hängt sein Instanz-Feld an).
AnazhRealm._kleintierGeo = function (art) {
    const K = AnazhRealm._kleintierArt(art);
    const g = K.kern.kleintierGestalt(K.G, K.einheit, K.farbe, K.fluegel);
    const c = new THREE.Color();
    // die Farbe je Ecke linear mit ihrer Deckung (a), das zweite Kleid (colorW), wo das Gesetz eines trägt
    const n = g.farbe.length / 3;
    const [lin, linW] = [new Float32Array(4 * n), new Float32Array(3 * n)];
    for (let i = 0; i < n; i++) {
        c.setRGB(g.farbe[3 * i], g.farbe[3 * i + 1], g.farbe[3 * i + 2]).convertSRGBToLinear();
        [lin[4 * i], lin[4 * i + 1], lin[4 * i + 2], lin[4 * i + 3]] = [c.r, c.g, c.b, g.deckung[i]];
        c.setRGB(g.farbeW[3 * i], g.farbeW[3 * i + 1], g.farbeW[3 * i + 2]).convertSRGBToLinear();
        [linW[3 * i], linW[3 * i + 1], linW[3 * i + 2]] = [c.r, c.g, c.b];
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(g.lage, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(g.normale, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(lin, 4));
    if (g.farbeW.some((x, i) => x !== g.farbe[i])) geo.setAttribute("colorW", new THREE.BufferAttribute(linW, 3));
    geo.setAttribute("aTeil", new THREE.BufferAttribute(g.teil, 1));
    geo.setIndex(new THREE.BufferAttribute(g.index, 1));
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    geo.userData.kleintierGestalt = art; // die Marke (gate:asset-inventory: ein Kleintier-Pool ohne sie ist „Kleintier als Kiste“)
    return geo;
};
// DIE TUPFEN DER FORELLE als Karte (tetrapoda `fischTupfen`, sRGB, a die Deckung): je Ruf eine Textur — der Stoff des Fischs
// (`_kleintierStoff`, EIN Programm je Art) hält sie und liest sie über u = ½ − z/L und den Winkel um die Achse; ohne Stufen (die
// Naht des Winkels liegt am Bauch, wo keine Tupfen sind)
AnazhRealm._fischTupfenKarte = function () {
    const K = AnazhRealm._kleintierArt("fisch");
    if (typeof K.kern.fischTupfen !== "function" || !K.kern.FISCH_GESETZ.leib.tupfen)
        return AnazhRealm._kernPflichtBruch("tetrapoda:fischTupfen");
    const t = K.kern.fischTupfen(K.kern.FISCH_GESETZ);
    const tex = new THREE.DataTexture(t.rgba, t.breite, t.hoehe, THREE.RGBAFormat, THREE.UnsignedByteType);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
};
AnazhRealm._bestaeuberGesetz = function () {
    if (AnazhRealm._bestaeuberGesetzMemo) return AnazhRealm._bestaeuberGesetzMemo;
    const k = typeof globalThis !== "undefined" ? globalThis.__tetrapodaCore : null;
    const B = k && k.BESTAEUBER_GESETZ;
    if (
        B &&
        B.leib &&
        Number.isFinite(B.saftmalAus) &&
        ["bestaeuberAktiv", "bestaeuberBesuch", "bestaeuberBahn"].every((f) => typeof k[f] === "function")
    )
        return (AnazhRealm._bestaeuberGesetzMemo = Object.freeze({
            B,
            aktiv: k.bestaeuberAktiv,
            besuch: k.bestaeuberBesuch,
            bahn: k.bestaeuberBahn,
        }));
    return AnazhRealm._kernPflichtBruch("tetrapoda:BESTAEUBER_GESETZ");
};
