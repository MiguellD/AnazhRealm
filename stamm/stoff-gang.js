class AnazhRealm_stoff_gang {
    // ===== ATLAS · Stoff/gang — Der Gang-Satz: je Gestalt EIN Knochen-Puffer · Pose · Ecken · Instanz-Gang · die Hülle der Wahl (Bewohner und Tiere) =====
    // DER GANG-SATZ — der EINE Baustein jeder Menge gelenkiger Gestalten (Bewohner, Tiere; Lehre 23: WebGPU zieht jeden Draw
    // einzeln — die Kosten der Menge hängen nie an der Kopfzahl): je Gestalt EIN Knochen-Puffer, eine Textur — `baender` Bänder
    // zu je `n` Phasen des Doppelschritts und `staende` Stände (die Zeilen ab baender·n: der neutrale zuerst, dann je Haltung
    // des Gesetzes einer — `spec.staende`, ohne Wort einer; w28-steh-haltung), je Zeile die Matrix jedes Knochens jeder Quelle in den
    // Raum des Leibs (`_gangSatzPose`, drei Texel je Knochen: die Zeilen der affinen Matrix). Die Kosten gehören dem Skelett,
    // nie den Ecken (Lehre 19: je Gestalt 3·J·(baender·n + staende) Texel statt einer Lage je Ecke und Phase). Jede Senke
    // (`spec.senken`: ihr Teil, ihre Quellen, ihr Stoff, ob sie wirft) ist eine Instanz-Senke über den EINEN Zeichner
    // (`_instanzMesh`); jede Ecke trägt ihre Vorlage (`aRoh`, `aRohN` — die Rückseite eines beidseitigen Teils mit gekehrter
    // Normale), ihre vier Knochen (`aKnochen`, Platz im Puffer) und Gewichte (`aGewicht`), ihre Lage im Stand (`position`,
    // `normal`: `_gangSatzEcke`); jede Instanz Band + Phase und Gewicht ihres Gangs (`aGang`, `_gangSatzInstanz`). Der Knoten
    // liest VOR der Instanz-Matrix (Lehre 22), die Normale mit, und der Wurf liest denselben Puffer (Lehre 26: der Schatten
    // geht, wie das Auge sieht). Ein Stoff wird EINMAL geklont (der Gang-Knoten ist EINER je Gestalt). `stand(satz)` schreibt
    // die Stand-Zeile, bevor die Senken ihre Ecken aus ihr nehmen. Eine Gestalt im Satz ist eine Matrix.
    _gangSatz(spec, stand) {
        const T = THREE;
        // DIE PLÄTZE DER KNOCHEN: ein Knochen, den mehrere Quellen mit derselben Bindung tragen (Name und Inverse × Bindung
        // gleich), hat EINEN Platz — je Quelle `q.platz[j]`, je Platz seine Quelle und sein Knochen (`knochen`)
        const knochen = [];
        const plaetze = new Map();
        const bindung = new T.Matrix4();
        for (const q of spec.quellen) {
            const m = q.m;
            q.platz = m.userData.__skinJoints.map((nm, j) => {
                const b = bindung.multiplyMatrices(m.skeleton.boneInverses[j], m.bindMatrix).elements;
                const key = nm + "|" + Array.from(b, (x) => x.toFixed(6)).join(",");
                if (!plaetze.has(key)) {
                    plaetze.set(key, knochen.length);
                    knochen.push({ q, j, nm });
                }
                return plaetze.get(key);
            });
        }
        const J = knochen.length;
        const N = spec.n;
        const B = spec.baender || 1;
        const H = spec.staende || 1;
        // DER STAND IN DER ZEIT (stand-lebt, koerper STAND): je Stand `standZeilen` Zeilen über seinen Zyklus — die Zeilen eines Stands
        // liegen beieinander, die Instanz nennt die erste ihrer Uhr und den Anteil der nächsten (`_gangSatzInstanz`); ohne Wort eine
        const HZ = spec.standZeilen || 1;
        if (!(H % HZ === 0))
            throw this._stoffBruch(`die Stände des Satzes (${spec.name})`, new Error(`${H} Zeilen, je Stand ${HZ}`));
        // DER TON JE ECKE (mensch.K4): tragen die Quellen ihn (der Mensch, koerper `menschTon`), färbt jede Instanz ihre Ecken nach
        // ihrer Palette — die Zeilen der Ton-Tafel [Leib, Gestalt] reisen je Instanz in `aGang.zw` (`_gangSatzInstanz`), gelesen am
        // Index des Gangs (`_senkenKnoten().gang`: in der Wahl der GPU der Eintrag ihrer Liste, nie der Index des Zugs)
        const ton = spec.quellen.every((q) => !!q.m.geometry.attributes.aTon);
        // DER LEIB-RAUM (w26-leib-raum, koerper LEIB_RAUM): trägt der Satz ihn (`spec.raum`, die Menge der Bewohner), ist jede Quelle
        // eine Vorlage mit ihrer Formziel-Tafel (`q.raum`, foundry-core `__leibRaumTafel`) — ihre Ecken nehmen Zeilen der Tafel der
        // Seite (`zielNimm`), jede Ecke trägt ihre Zeile (`aZiel`), und der Knoten legt je Instanz die Formziele ihres Punkts auf
        // die Vorlage (`_gangSatzKnoten`). Ohne Ton kein Punkt (er steht in der Zeile der Palette): fail-closed.
        const raum = !!spec.raum;
        if (raum && (!ton || spec.quellen.some((q) => !q.raum || q.raum.n !== q.m.geometry.attributes.position.count)))
            throw this._stoffBruch(
                `der Leib-Raum des Satzes (${spec.name})`,
                new Error("eine Quelle ohne Ton oder Tafel")
            );
        // DER WEG ALS ZEILE (`spec.weg`, die Menge der Bewohner — `_bewohnerWegAn`): je Instanz `aWeg` (Abgang · Tempo · Länge ·
        // Gang-Zyklen je Einheit), der Knoten legt den Ort auf dem Stück aus der Welt-Uhr; `spec.weg` ist die halbe Länge des
        // längsten Stücks in Einheiten der Instanz — um sie weitet sich die Kugel der Wahl (die Matrix steht in der Mitte des Stücks)
        const weg = spec.weg > 0 ? spec.weg : 0;
        const seite = this._gangSeite(spec.name, N, B, ton, J, raum, H, HZ, weg > 0);
        const tex = seite.tex;
        const satz = {
            quellen: spec.quellen,
            n: N,
            baender: B,
            staende: H,
            standZeilen: HZ,
            J,
            knochen,
            tex,
            geos: [],
            stoffe: [],
            senken: [],
            cap: spec.cap,
            seite,
            J0: seite.nimm(J), // der erste Platz des Satzes auf seiner Seite
            weg,
        };
        seite.saetze.add(satz);
        // je Quelle die erste Zeile ihrer Tafel und je Ecke die Grenze ihres Wegs (die Kugel der Wahl weitet sich um sie)
        if (raum)
            for (const q of spec.quellen) {
                q.zielA = seite.zielNimm(q.raum);
                q.raumGrenze = AnazhRealm._leibRaumGrenze(q.raum);
            }
        satz.raum = raum;
        stand(satz);
        tex.needsUpdate = true;
        const knoten = seite.knoten;
        satz.ton = ton;
        const tonFarbe = seite.tonFarbe;
        // DAS GESICHT DES SATZES (w28-satz-menge, foundry-core `__gesichtFern`): trägt die Vorlage die Züge ihres Baus (`spec.gesicht`),
        // zeichnet der Stoff im Auge sie als Funktion (`seite.tonGesicht`) — ihre Zahlen stehen am Stoff des Satzes (`userData.gangGesicht0…10`,
        // elf Vierer: Auge L + Radius · Auge R + halbe Breite der Lidspalte · oben, unten, Iris quer, hoch · Weiß + Pupille ·
        // Iris · Pupille · Braue L + halbe Breite · Braue R + halbe Höhe · Mund + halbe Breite · halbe Höhe, Linie, ihre halbe Höhe ·
        // der Anteil der Mund-Linie je Kanal); der Wurf zeichnet keine Farbe
        const GE = ton && spec.gesicht ? spec.gesicht : null;
        const gesicht = GE
            ? Float32Array.from([
                  ...GE.augen.slice(0, 3), GE.r,
                  ...GE.augen.slice(3, 6), GE.spalt[0],
                  GE.spalt[1], GE.spalt[2], GE.iris[0], GE.iris[1],
                  ...GE.fest.slice(0, 3), GE.iris[2],
                  ...GE.fest.slice(3, 6), 0,
                  ...GE.fest.slice(6, 9), 0,
                  ...GE.brauen.slice(0, 3), GE.brauen[3],
                  ...GE.brauen.slice(5, 8), GE.brauen[4],
                  ...GE.mund.slice(0, 3), GE.mund[3],
                  GE.mund[4], GE.mund[5], GE.mund[6], 0,
                  ...GE.mundLinie, 0,
              ]) // prettier-ignore
            : null;
        satz.gesicht = gesicht;
        const S = (ton ? 15 : 14) + (raum ? 1 : 0); // die Ecke im EINEN Puffer: Vorlage, Normale, Knochen, Gewichte (Ton, Zeile)
        // je Stoff EIN Klon je Rolle (das Auge, der Wurf): eine Vorlage, die zeigt und wirft (die Stufe 3 des Bewohners, der ferne Leib
        // und sein Wurf), trägt im Auge Ton und Gesicht, im Wurf den Ton allein
        const klone = [new Map(), new Map()];
        const e = new Float32Array(6);
        for (const sk of spec.senken) {
            let stoff = klone[+!!sk.wurf].get(sk.stoff);
            if (!stoff) {
                stoff = sk.stoff.clone();
                if (sk.stoff.userData.hautStreu) AnazhRealm._hautStreuAn(stoff); // (der Klon verliert das Lichtmodell der Haut)
                stoff.name = spec.name;
                stoff.positionNode = knoten;
                if (tonFarbe) stoff.colorNode = gesicht && !sk.wurf ? seite.tonGesicht : tonFarbe;
                if (gesicht)
                    for (let i = 0; i < 11; i++)
                        stoff.userData["gangGesicht" + i] = new T.Vector4().fromArray(gesicht, i * 4);
                klone[+!!sk.wurf].set(sk.stoff, stoff);
                satz.stoffe.push(stoff);
            }
            const P = [];
            const Nn = [];
            const C = [];
            const R = [];
            const RN = [];
            const KI = [];
            const KW = [];
            const TN = [];
            const ZR = [];
            const I = [];
            for (const q of sk.quellen) {
                const a = q.m.geometry.attributes;
                const ix = q.m.geometry.index.array;
                const basis = P.length / 3;
                for (let i = 0; i < a.position.count; i++) {
                    AnazhRealm._gangSatzEcke(satz, B * N, q, i, e);
                    P.push(e[0], e[1], e[2]);
                    Nn.push(e[3], e[4], e[5]);
                    C.push(a.color.getX(i), a.color.getY(i), a.color.getZ(i));
                    R.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i));
                    RN.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i));
                    if (ton) TN.push(a.aTon.getX(i));
                    if (raum) ZR.push(q.zielA + i);
                    for (let c = 0; c < 4; c++) {
                        KI.push(satz.J0 + q.platz[a.skinIndex.getComponent(i, c)]); // der Platz auf der Seite
                        KW.push(a.skinWeight.getComponent(i, c));
                    }
                }
                for (let t = 0; t < ix.length; t++) I.push(basis + ix[t]);
                // ein beidseitiger Teil (die Strähnen-Kreuzquads des Haars) trägt im Satz seine Rückseite als eigene Fläche
                if (q.beid && !sk.wurf) {
                    const b2 = P.length / 3;
                    for (let i = basis; i < b2; i++) {
                        for (let c = 0; c < 3; c++) {
                            P.push(P[i * 3 + c]);
                            Nn.push(-Nn[i * 3 + c]);
                            C.push(C[i * 3 + c]);
                            R.push(R[i * 3 + c]);
                            RN.push(-RN[i * 3 + c]);
                        }
                        for (let c = 0; c < 4; c++) {
                            KI.push(KI[i * 4 + c]);
                            KW.push(KW[i * 4 + c]);
                        }
                        if (ton) TN.push(TN[i]);
                        if (raum) ZR.push(ZR[i]);
                    }
                    for (let t = 0; t < ix.length; t += 3) I.push(b2 + ix[t], b2 + ix[t + 2], b2 + ix[t + 1]);
                }
            }
            const geo = new T.BufferGeometry();
            const n = P.length / 3;
            geo.setAttribute("position", new T.BufferAttribute(new Float32Array(P), 3));
            geo.setAttribute("normal", new T.BufferAttribute(new Float32Array(Nn), 3));
            geo.setAttribute("color", new T.BufferAttribute(new Float32Array(C), 3));
            // die Vorlage und die Knochen in EINEM Puffer (WebGPU trägt höchstens 8 Vertex-Puffer je Pipeline), der Ton mit ihnen
            const V = new Float32Array(n * S);
            for (let i = 0; i < n; i++) {
                V.set(R.slice(i * 3, i * 3 + 3), i * S);
                V.set(RN.slice(i * 3, i * 3 + 3), i * S + 3);
                V.set(KI.slice(i * 4, i * 4 + 4), i * S + 6);
                V.set(KW.slice(i * 4, i * 4 + 4), i * S + 10);
                if (ton) V[i * S + 14] = TN[i];
                if (raum) V[i * S + 15] = ZR[i];
            }
            const vb = new T.InterleavedBuffer(V, S);
            geo.setAttribute("aRoh", new T.InterleavedBufferAttribute(vb, 3, 0));
            geo.setAttribute("aRohN", new T.InterleavedBufferAttribute(vb, 3, 3));
            geo.setAttribute("aKnochen", new T.InterleavedBufferAttribute(vb, 4, 6));
            geo.setAttribute("aGewicht", new T.InterleavedBufferAttribute(vb, 4, 10));
            if (ton) geo.setAttribute("aTon", new T.InterleavedBufferAttribute(vb, 1, 14));
            if (raum) geo.setAttribute("aZiel", new T.InterleavedBufferAttribute(vb, 1, 15));
            // der Mensch blendet nie (`_foundryTreeMaterial`): seine Menge trägt keinen Stufen-Stempel
            if (!ton)
                for (const nm of ["aLodLevel", "aH0", "aH0L"])
                    geo.setAttribute(nm, new T.BufferAttribute(new Float32Array(n), 1));
            // je Instanz Band + Phase, Gewicht und die Zeilen ihrer Palette (ohne Ton die Eins) — EIN Maß für jeden Satz, wie der
            // Speicher-Puffer der Wahl es liest (`_senkenKnoten().gang`, vec4)
            const G = 4;
            geo.setAttribute("aGang", new T.InstancedBufferAttribute(new Float32Array(spec.cap * G), G));
            if (weg) geo.setAttribute("aWeg", new T.InstancedBufferAttribute(new Float32Array(spec.cap * 4), 4));
            geo.setIndex(new T.BufferAttribute(AnazhRealm._indexSchmal(Uint32Array.from(I), n), 1));
            geo.computeBoundingSphere();
            AnazhRealm._gangSatzKugelWeg(geo, weg, 0);
            satz.geos.push(geo);
            const m = AnazhRealm._instanzMesh(geo, stoff, spec.cap);
            m.__wahlGpu = this._instanzWahlArt({ geom: geo }, !!sk.wurf, false) === "gpu";
            m.name = spec.name;
            m.userData.inventar = spec.inventar;
            m.userData.teil = sk.teil;
            // `J` die Breite einer Zeile in Plätzen, `puffer` die Seite (`_gangSeite` stellt beides beim Wachsen nach), `bytes` der
            // Teil des Satzes
            m.userData.gang = {
                n: N,
                baender: B,
                staende: H,
                standZeilen: HZ,
                J: seite.breite,
                puffer: tex.image.data,
                bytes: 3 * J * (B * N + H) * 16,
            };
            m.receiveShadow = !sk.wurf;
            m.layers.mask = sk.wurf ? 0 : 1; // der Wurf nur auf der Wurf-Ebene (`_wurfEbene`), das Auge nur auf Ebene 0
            m.castShadow = !!sk.wurf;
            AnazhRealm._instanzZahl(m, 0);
            this.state.scene.add(m);
            satz[sk.teil] = m;
            satz.senken.push(m);
        }
        satz.kugeln = AnazhRealm._gangSatzKugeln(satz);
        // jeder weitere Stand (`staende`: seine erste Zeile, geschrieben vor den Senken) weitet die Kugel wie jede gebackene Zeile
        for (let h = HZ; h < H; h += HZ) AnazhRealm._gangSatzHuelle(satz, B * N + h);
        return satz;
    }

    // DIE ZEILE `zeile` DES KNOCHEN-PUFFERS an der gestellten Gestalt: je Platz sein Knochen (`teile` je Name) Pose × Inverse
    // der Vorlage × Bindung seiner Quelle in den Raum der Wurzel (`wurzel`, ihre Welt-Matrix). Die Pose stellt der Rufer (der Bewohner mit
    // dem Gang-Gesetz des Menschen, das Tier mit dem seines Leibs); jede Quelle ist eine geskinnte Stufe mit ihren
    // Knochen-Namen (`__skinJoints`).
    _gangSatzPose(satz, zeile, teile, wurzel) {
        const inv = (this._gangSatzInv || (this._gangSatzInv = new THREE.Matrix4())).copy(wurzel).invert();
        const k = this._gangSatzK || (this._gangSatzK = new THREE.Matrix4());
        const D = satz.tex.image.data;
        satz.knochen.forEach(({ q, j, nm }, p) => {
            const e = k
                .multiplyMatrices(inv, teile[nm].matrixWorld)
                .multiply(q.m.skeleton.boneInverses[j])
                .multiply(q.m.bindMatrix).elements;
            const o = AnazhRealm._gangOrt(satz, zeile, p);
            for (let r = 0; r < 3; r++) {
                D[o + r * 4] = e[r];
                D[o + r * 4 + 1] = e[4 + r];
                D[o + r * 4 + 2] = e[8 + r];
                D[o + r * 4 + 3] = e[12 + r];
            }
        });
        if (satz.kugeln) AnazhRealm._gangSatzHuelle(satz, zeile);
    }
    // DIE ECKE i DER QUELLE q in der Zeile `zeile` auf der CPU, wie der Knoten sie zeichnet: Lage und Normale nach `aus`
    static _gangSatzEcke(satz, zeile, q, i, aus) {
        const D = satz.tex.image.data;
        const a = q.m.geometry.attributes;
        const v = [a.position.getX(i), a.position.getY(i), a.position.getZ(i)];
        const nv = [a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)];
        aus.fill(0);
        for (let c = 0; c < 4; c++) {
            const w = a.skinWeight.getComponent(i, c);
            if (w === 0) continue;
            const o = AnazhRealm._gangOrt(satz, zeile, q.platz[a.skinIndex.getComponent(i, c)]);
            for (let r = 0; r < 3; r++) {
                const b = o + r * 4;
                aus[r] += w * (D[b] * v[0] + D[b + 1] * v[1] + D[b + 2] * v[2] + D[b + 3]);
                aus[3 + r] += w * (D[b] * nv[0] + D[b + 1] * nv[1] + D[b + 2] * nv[2]);
            }
        }
        const l = Math.hypot(aus[3], aus[4], aus[5]) || 1;
        for (let r = 3; r < 6; r++) aus[r] /= l;
    }

    // DIE INSTANZ i EINER SENKE DES SATZES: die Matrix und der Gang (Band + Phase in Zyklen — der ganze Teil wählt das Band,
    // der Rest die Phase — und das Gewicht des Gangs, 0 = der Stand); trägt der Satz den Ton (mensch.K4), die Zeilen ihrer
    // Palette in der Ton-Tafel [Leib, Gestalt] (`zeilen`, ohne sie die Eins). DER STAND DER INSTANZ (w28-steh-haltung): die Zeile
    // ihres Stands unter den Ständen des Satzes (`stand`, 0 = neutral) reist mit dem Gewicht — y = 2 · Stand + Gewicht, der
    // Knoten liest beides (`_gangSatzKnoten`); `aGang` trägt keine freie Komponente. DER STAND IN DER ZEIT (stand-lebt): `stand` ist
    // die Zeile k0 seiner Uhr, der Anteil der nächsten (`standT`, 0 … 1) reist im Bruch der Zeile der Gestalt (w = Zeile + Anteil —
    // jeder Leser der Palette nimmt die Zeile ganz, `TSL.int`). DER WEG ALS ZEILE (`weg`, nur ein Satz mit `aWeg`): Abgang, Tempo und
    // Länge des Stücks und die Gang-Zyklen je Einheit — ohne ihn steht die Instanz, wo ihre Matrix sie hinstellt (`aWeg` 0)
    static _gangSatzInstanz(m, i, m4, band, phase, w, zeilen, stand = 0, standT = 0, weg = null) {
        m.setMatrixAt(i, m4);
        const a = m.geometry.attributes.aGang;
        const x = band + phase - Math.floor(phase);
        const t = Math.min(0.999, Math.max(0, standT || 0));
        a.setXYZW(i, x, 2 * stand + Math.min(1, w), zeilen ? zeilen[0] : 0, (zeilen ? zeilen[1] : 0) + t);
        const wA = m.geometry.attributes.aWeg;
        if (!wA) return;
        const KC = window.__koerperCore;
        if (!weg) {
            // (platz6, B2) die leere Zeile: der Nerv fragt, ob der Stoff sie endlich liest — las er −∞, rechnete der Knoten 0 · −∞ = NaN
            // in jede Ecke, und jeder Sitzende und Stehende fiel aus dem Bild
            wA.setXYZW(i, 0, 0, 0, 0);
            const leer = KC.wegHubHaelt(0, NaN, 0, 1);
            if (leer && globalThis.anazhRealm)
                globalThis.anazhRealm._bruchMelden(`WEG-ZEILE: die leere Zeile liest unendlich — ${m.name || "Satz"} stellt jeden Stehenden als NaN ins Bild (Gefälle vorher endlich → jetzt ${leer.m}, Schwelle: endlich, IEEE 754-2019) · Täter: koerper-core.js (wegZeileLesen) · stamm/stoff-gang.js (_gangSatzInstanz)`); // prettier-ignore
            return;
        }
        // DER HUB REIST IN DER ZEILE (platz4, B3; koerper `wegZeileW`): die vierte Zahl trägt die Gang-Zyklen je Einheit als Stufe und
        // das Gefälle (`weg[4]`, Höhe je Einheit der Tiefe) im Bruch — bis hier fiel der fünfte Wert, und jeder Gehende stand am Hang
        // auf der Höhe der Mitte seines Stücks. Der Nerv fragt am Schreiben, ob der Stoff den Hub liest, den das Gesetz gab
        const w4 = KC.wegZeileW(weg[3], weg[4]);
        wA.setXYZW(i, weg[0], weg[1], weg[2], w4);
        const riss = KC.wegHubHaelt(w4, weg[4], weg[2] / 2, Math.abs(m4.elements[5]));
        if (riss && globalThis.anazhRealm)
            globalThis.anazhRealm._bruchMelden(`WEG-ZEILE: der Hub reist nicht — ${m.name || "Satz"} steht am Ende seines Stücks ${(riss.m * 100).toFixed(1)} cm neben dem Grund (Gefälle ${Number(weg[4]).toFixed(3)} je Einheit, Schwelle ${riss.schwelle * 100} cm) · Täter: stamm/stoff-gang.js (_gangSatzInstanz) · koerper-core.js (wegZeileW)`); // prettier-ignore
        // (platz5, B3c) DER FUSS IM HANG: der Fuß im Aufsetzen steht auf dem Grund seines Stücks, wie der Knoten ihn hebt (koerper `wegHang`)
        const hv = AnazhRealm._gangSatzHang(m.geometry, !!m.geometry.attributes.aZiel);
        const fuss = hv ? KC.wegHangHaelt(weg[4], weg[2], hv.hoehe, Math.abs(m4.elements[5]), true) : null;
        if (fuss && globalThis.anazhRealm)
            globalThis.anazhRealm._bruchMelden(`WEG-HANG: der Fuß steht im Hang — ${m.name || "Satz"} setzt ihn ${(fuss.m * 100).toFixed(1)} cm neben den Grund seines Stücks (Gefälle ${Number(weg[4]).toFixed(3)}, Länge ${Number(weg[2]).toFixed(2)} je Einheit, Schwelle ${fuss.schwelle * 100} cm) · Täter: stamm/stoff-gang.js (_gangSatzKnoten) · koerper-core.js (wegHang)`); // prettier-ignore
    }
    // DIE VORLAGE DES HANGS (`_gangSatzKnoten`, koerper `wegHang`): Sohle und Höhe der Ruhelage einer Senke (`aRoh`), einmal gemessen und an
    // ihrer Geometrie gemerkt (ein Gedächtnis ihrer Ecken), und ob ihr Leib lotrecht bleibt → { sohle, hoehe, lotrecht } oder null
    static _gangSatzHang(geo, lotrecht) {
        const a = geo && geo.attributes && geo.attributes.aRoh;
        if (!a) return null;
        const u = geo.userData || (geo.userData = {});
        if (u.hang && u.hang.n === a.count) return u.hang;
        let [lo, hi] = [Infinity, -Infinity];
        for (let i = 0; i < a.count; i++) [lo, hi] = [Math.min(lo, a.getY(i)), Math.max(hi, a.getY(i))];
        u.hang = hi > lo ? { n: a.count, sohle: lo, hoehe: hi - lo, lotrecht: lotrecht ? 1 : 0 } : null;
        return u.hang;
    }
    // DER ORT AUF DEM STÜCK (der Weg als Zeile, `_bewohnerWegAn`): s = clamp(v · (T − t0), 0, L) — EIN Gesetz über einer Algebra:
    // der Stoff rechnet es in TSL (`_windTsl`, `_gangSatzKnoten`), die CPU in Zahlen (`WEG_ZAHLEN`, `_bewohnerWegOrt`), nie ein
    // Zwilling von Hand. Band: Treuille, Cooper & Popović 2006 (Continuum Crowds §5) — die Entscheidung mit 2–5 Hz, das Bild
    // rechnet die Zwischenbilder mit 24 fps.
    static _wegS(A, t0, v, L, T) {
        return A.min(A.max(A.mul(v, A.add(T, A.mul(A.k(-1), t0))), A.k(0)), L);
    }
    // DER FESTE PLATZ JE INSTANZ (die Bewegung des Bilds davor, `_bewegungSenke` · `_block`): das Vor eines Platzes ist die Matrix,
    // die er im Bild davor trug — vergibt der Rufer die Plätze dicht nach seiner Liste, rückt jeder hinter einem, der ging, auf
    // einen fremden Platz, und sein Vektor zeigt auf den Ort eines anderen: die zeitliche Glättung holt den Grund von dort
    // (Karis 2014, „High Quality Temporal Supersampling“: die Geschichte ist nur so gut wie der Vektor je Pixel). Befund 6.12.
    // (Meister-Welt, Markt Daetert, ruhende Kamera, 12 Proben je 1 s): 19 von 284 Leibern wechselten ihren Platz. Hier behält
    // jeder (`liste`, Schlüssel ist das Ding selbst) seinen Platz, solange er im Satz steht; wer geht, hinterlässt eine Lücke ohne
    // Gestalt (die Spalten 0–2 der Matrix 0, die Lage bleibt — kein Dreieck, die Kugel der Senke wächst nicht); ein frei
    // gewordener Platz nimmt erst im nächsten Ruf einen Neuen (sonst trüge der Neue für ein Bild das volle Vor des Gegangenen — so
    // trägt er für ein Bild den Punkt, an dem der Gegangene verschwand: das Vor eines Neuen ist offen, der Wechsel der Bleibenden nicht). Liefert `ort` (je Ding sein Platz), `n` (die
    // Zahl der Senke) und `anders` (eine Lücke oder ein Neuer schrieb).
    static _gangSatzOrte(reg, senken, liste) {
        const P = reg.__orte || (reg.__orte = { wer: [], ort: new Map(), anders: false });
        P.anders = false;
        for (let i = 0; i < P.wer.length; i++) if (P.wer[i] === false) P.wer[i] = null; // (die Lücke des letzten Rufs ist frei)
        const da = new Set(liste);
        for (let i = 0; i < P.wer.length; i++) {
            const w = P.wer[i];
            if (w === null || w === false || da.has(w)) continue;
            P.wer[i] = false;
            P.ort.delete(w);
            for (const m of senken) {
                const a = m.instanceMatrix.array;
                for (const k of [0, 1, 2, 4, 5, 6, 8, 9, 10]) a[i * 16 + k] = 0;
            }
            P.anders = true;
        }
        let frei = 0;
        for (const w of liste) {
            if (P.ort.has(w)) continue;
            while (frei < P.wer.length && P.wer[frei] !== null) frei++;
            P.wer[frei] = w;
            P.ort.set(w, frei);
            P.anders = true;
        }
        while (P.wer.length && (P.wer[P.wer.length - 1] === null || P.wer[P.wer.length - 1] === false)) P.wer.pop();
        P.n = P.wer.length;
        return P;
    }
    // DIE ZAHL EINER SENKE DES SATZES (dicht, [0, n) lebt): `_instanzZahl`, und was sich schrieb, lädt neu
    static _gangSatzZahl(m, n) {
        AnazhRealm._instanzZahl(m, n);
        if (n > 0) AnazhRealm._gangSatzNeu(m);
    }
    // WAS SICH IN EINER SENKE DES SATZES SCHRIEB, LÄDT NEU: Matrizen und Gang, die Kugel misst neu
    static _gangSatzNeu(m) {
        m.instanceMatrix.needsUpdate = true;
        m.geometry.attributes.aGang.needsUpdate = true;
        if (m.geometry.attributes.aWeg) m.geometry.attributes.aWeg.needsUpdate = true;
        m.boundingSphere = null;
    }
    // DER ABSCHIED EINES SATZES: jede Senke über `_instanzAbschied`, ihre Geometrien, die geklonten Stoffe, der Gang-Puffer
    _gangSatzAbschied(satz) {
        for (const m of satz.senken) {
            if (m.parent) m.parent.remove(m);
            this._instanzAbschied(m);
        }
        for (const geo of satz.geos) geo.dispose();
        for (const st of satz.stoffe) st.dispose();
        satz.seite.gib(satz.J0, satz.J);
        if (satz.raum) for (const q of satz.quellen) satz.seite.zielGib(q.raum);
        satz.seite.saetze.delete(satz);
    }

    // DIE SEITE DES GANGS (w4-knoten-wurzel): je Familie (Name · Phasen · Bänder · Ton) EIN Knochen-Puffer und EIN Knoten — jeder
    // Satz der Familie nimmt dort seine Plätze (`nimm`: der erste freie Bereich, `J0`), seine Ecken tragen die Plätze der Seite
    // (`aKnochen`), sein Abschied gibt sie zurück (`gib`). Bis hier trug jeder Satz seine eigene Textur und darum seinen eigenen
    // Knoten: r184 schlüsselt das Programm nach Knoten-Identität, jede Gestalt der Menge baute byte-gleiches WGSL neu (Radeon kalt,
    // V18.546.159: 8 Bauten des bewohner-satz und 10 seines Wurfs, EIN Programm je Pass). Die Seite wächst in der Breite (doppelt,
    // bis GANG_SEITE.max Plätze: drei Texel je Platz unter der Textur-Grenze 8192), jede Zeile zieht dabei um; erst eine volle
    // Seite öffnet die nächste (ein Knoten mehr).
    _gangSeite(name, n, baender, ton, J, raum = false, staende = 1, standZeilen = 1, weg = false) {
        const S = this._gangSeiten || (this._gangSeiten = new Map());
        const G = AnazhRealm.GANG_SEITE;
        if (!(J <= G.max)) throw this._stoffBruch(`die Seite des Gangs (${name})`, new Error(`${J} Plätze > ${G.max}`));
        const key = `${name}|${n}|${baender}|${staende}|${standZeilen}|${ton ? "ton" : ""}|${raum ? "raum" : ""}|${weg ? "weg" : ""}`;
        const liste = S.get(key) || S.set(key, []).get(key);
        let seite = liste.find((x) => x.passt(J));
        if (seite) return seite;
        const T = THREE;
        const TSL = T.TSL;
        const zeilen = baender * n + staende;
        const tex = new T.DataTexture(
            new Float32Array(3 * G.start * zeilen * 4),
            3 * G.start,
            zeilen,
            T.RGBAFormat,
            T.FloatType
        );
        tex.name = name + "-gang";
        tex.minFilter = tex.magFilter = T.NearestFilter;
        tex.generateMipmaps = false;
        const ziel = raum ? this._gangZielTafel(name) : null;
        const tonFarbe = ton
            ? TSL.vec4(
                  TSL.varying(
                      TSL.attribute("color", "vec3").mul(this._tonFaktor(TSL, AnazhRealm._senkenKnoten().gang.zw)),
                      "vTonFarbe"
                  ),
                  1
              )
            : null;
        // DAS GESICHT IM STOFF DES SATZES (w28-satz-menge): der Leib der Menge ist EINE Hülle ohne Auge, Braue und Lippe (946 Ecken) —
        // seine Züge zeichnet das Fragment am Ort der Ecke in der VORLAGE (`aRoh`, starr unter Pose und Formziel): die Lidspalte
        // (die Mandel des Gesetzes: halbe Breite, oben, unten) mit Weiß, Iris und Pupille, die Braue und der Mund als Ellipsen ihrer
        // Kästen, die Mund-Linie darin — jede Kante über den Fußabdruck des Bildpunkts geglättet (ein Zug unter einem Bildpunkt trägt
        // seinen Anteil, nie Rauschen). Lippe und Braue färbt die Palette des Bewohners (die Zeile seiner Instanz in der Ton-Tafel),
        // die Zahlen der Vorlage liest der Stoff (`userData.gangGesicht0…10`, `_gangSatz`). Kein Dreieck, kein Befehl, kein Programm je
        // Bewohner: die Kosten hängen an den Bildpunkten des Kopfs. Bis hier zeigte jeder Bewohner im Satz EINE Fläche unter der Haar-Kappe.
        const tonGesicht = ton
            ? (() => {
                  const KC = window.__koerperCore;
                  const tafel = this._tonTafel();
                  const zeile = TSL.int(AnazhRealm._senkenKnoten().gang.z);
                  const palette = (klasse, nm) => TSL.varying(TSL.textureLoad(tafel, TSL.ivec2(TSL.int(KC.menschTon(klasse)), zeile), TSL.int(0)).rgb, nm); // prettier-ignore
                  const [lippe, braue] = [palette("lips", "vGesichtLippe"), palette("braue", "vGesichtBraue")];
                  // die Zahlen der Vorlage sind Stoff-Werte (`_stoffWert`): der Stoff ist je Satz geklont, der Graph EINER je Seite
                  const U = Array.from({ length: 11 }, (_, i) =>
                      this._stoffWert(TSL, "userData.gangGesicht" + i, "vec4")
                  );
                  const ort = TSL.varying(TSL.attribute("aRoh", "vec3"), "vGesichtOrt");
                  const R = U[0].w.max(1e-6);
                  const px = TSL.fwidth(ort.x).max(TSL.fwidth(ort.y)).div(R).max(1e-4); // der Bildpunkt in Augapfel-Radien
                  const ab = (kante, x) => TSL.smoothstep(kante.sub(px), kante.add(px), x); // 0 unter der Kante, 1 darüber
                  const band = (lo, hi, x) => ab(lo, x).sub(ab(hi, x));
                  let c = tonFarbe.rgb;
                  // der Mund: die Ellipse im Kasten beider Lippen im Ton der Lippe, die Linie darin
                  const dm = ort.sub(U[8].xyz).div(R);
                  const [mw, mh] = [U[8].w.div(R), U[9].x.div(R).max(1e-4)];
                  const vornM = TSL.step(-2.5, dm.z);
                  c = TSL.mix(
                      c,
                      lippe,
                      TSL.float(1)
                          .sub(ab(mw, TSL.length(TSL.vec2(dm.x, dm.y.mul(mw).div(mh)))))
                          .mul(vornM)
                  );
                  const [ly, lh] = [U[9].y.div(R), U[9].z.div(R)];
                  c = TSL.mix(c, lippe.mul(U[10].xyz), band(ly.sub(lh), ly.add(lh), dm.y).mul(TSL.float(1).sub(ab(mw.mul(0.92), dm.x.abs()))).mul(vornM)); // prettier-ignore
                  for (const [e, b, bh] of [
                      [U[0], U[6], U[7].w],
                      [U[1], U[7], U[7].w],
                  ]) {
                      const d = ort.sub(e.xyz).div(R);
                      const wk = U[1].w;
                      const bogen = TSL.float(1).sub(d.x.div(wk).pow(2)).max(0); // 1 in der Mitte, 0 an den Winkeln
                      const spalt = band(wk.negate(), wk, d.x).mul(band(bogen.mul(U[2].y).negate(), bogen.mul(U[2].x), d.y)).mul(TSL.step(0, d.z)); // prettier-ignore
                      const rI = TSL.length(TSL.vec2(d.x, d.y.mul(U[2].z).div(U[2].w.max(1e-4))));
                      c = TSL.mix(c, U[3].xyz, spalt);
                      c = TSL.mix(c, U[4].xyz, TSL.float(1).sub(ab(U[2].z, rI)).mul(spalt));
                      c = TSL.mix(
                          c,
                          U[5].xyz,
                          TSL.float(1)
                              .sub(ab(U[3].w, TSL.length(d.xy)))
                              .mul(spalt)
                      );
                      const db = ort.sub(b.xyz).div(R);
                      const bw = U[6].w.div(R);
                      c = TSL.mix(c, braue, TSL.float(1).sub(ab(bw, TSL.length(TSL.vec2(db.x, db.y.mul(U[6].w).div(bh.max(1e-6)))))).mul(TSL.step(-1.5, db.z))); // prettier-ignore
                  }
                  return TSL.vec4(c, 1);
              })()
            : null;
        seite = {
            tex,
            breite: G.start,
            frei: [[0, G.start]], // [erster Platz, Zahl] je freiem Bereich
            saetze: new Set(),
            knoten: AnazhRealm._gangSatzKnoten(
                tex,
                n,
                baender,
                ziel && ziel.knoten(this._tonTafel()),
                standZeilen,
                weg ? this._wegUhr() : null
            ),
            zielNimm: ziel ? ziel.nimm : null,
            zielGib: ziel ? ziel.gib : null,
            ziel,
            tonFarbe,
            tonGesicht,
            passt: (j) => seite.frei.some(([, z]) => z >= j) || seite.breite < G.max,
            nimm: (j) => {
                let f = seite.frei.find(([, z]) => z >= j);
                while (!f) {
                    const alt = seite.breite;
                    const neu = Math.min(G.max, alt * 2);
                    const D0 = tex.image.data;
                    const D = new Float32Array(3 * neu * zeilen * 4);
                    for (let z = 0; z < zeilen; z++) D.set(D0.subarray(z * alt * 12, (z + 1) * alt * 12), z * neu * 12);
                    tex.image = { data: D, width: 3 * neu, height: zeilen };
                    tex.needsUpdate = true;
                    seite.breite = neu;
                    const letzter = seite.frei.find(([a, z]) => a + z === alt);
                    if (letzter) letzter[1] += neu - alt;
                    else seite.frei.push([alt, neu - alt]);
                    for (const s of seite.saetze)
                        for (const m of s.senken) Object.assign(m.userData.gang, { J: neu, puffer: D });
                    f = seite.frei.find(([, z]) => z >= j);
                }
                const a = f[0];
                [f[0], f[1]] = [a + j, f[1] - j];
                if (f[1] === 0) seite.frei.splice(seite.frei.indexOf(f), 1);
                return a;
            },
            gib: (a, j) => AnazhRealm._freiZurueck(seite.frei, a, j),
        };
        liste.push(seite);
        return seite;
    }
    // EIN FREIER BEREICH KEHRT ZURÜCK (die Plätze der Seite, die Zeilen der Formziel-Tafel): eingereiht, Nachbarn verschmolzen
    static _freiZurueck(frei, a, j) {
        frei.push([a, j]);
        frei.sort((x, y) => x[0] - y[0]);
        for (let i = frei.length - 1; i > 0; i--) {
            const [v, w] = [frei[i - 1], frei[i]];
            if (v[0] + v[1] === w[0]) {
                v[1] += w[1];
                frei.splice(i, 1);
            }
        }
    }
    // DIE FORMZIEL-TAFEL DER SEITE (w26-leib-raum, koerper LEIB_RAUM): je Vorlage (ihre Tafel, foundry-core `__leibRaumTafel`) so
    // viele Zeilen wie Ecken, je Zeile die Formziele ihrer Ecke an jedem Knoten jeder Achse (ein Texel je Knoten, xyz) — die Breite
    // ist die Zahl der Knoten des Gesetzes, je Texel ein Halb-Float (0,04 mm im Raum eines Leibs). Jede Tafel liegt EINMAL auf der
    // Seite, gleich wie viele Sätze sie tragen (`nutzer`), und geht mit dem letzten; die Höhe wächst in Schritten von
    // GANG_SEITE.zielSchritt Zeilen bis GANG_SEITE.zielMax, so weit die Tafeln reichen. `knoten(ton)` gibt dem Gang-Knoten den Weg jeder Ecke:
    // je Achse der Punkt der Instanz (in der Zeile ihrer Palette auf der Ton-Tafel `ton`, hinter den Tönen, `_tonZeile`) zwischen
    // zwei Knoten, ihre Formziele gemischt — Vorlage + Σ je Achse, wie SMPL (Loper et al. 2015) seine Formen legt.
    _gangZielTafel(name) {
        const kc = window.__koerperCore;
        if (!kc || !kc.LEIB_RAUM || !kc.MENSCH_TON) return AnazhRealm._kernPflichtBruch("koerper:LEIB_RAUM");
        const T = THREE;
        const G = AnazhRealm.GANG_SEITE;
        const achsen = [];
        let breite = 0;
        for (const a of kc.LEIB_RAUM.achsen) {
            achsen.push({ s0: breite, K: a.knoten.length });
            breite += a.knoten.length;
        }
        const tex = new T.DataTexture(
            new Uint16Array(breite * G.zielSchritt * 4),
            breite,
            G.zielSchritt,
            T.RGBAFormat,
            T.HalfFloatType
        );
        tex.name = name + "-formziel";
        tex.minFilter = tex.magFilter = T.NearestFilter;
        tex.generateMipmaps = false;
        const halb = THREE.DataUtils.toHalfFloat;
        const Z = { tex, breite, hoehe: G.zielSchritt, frei: [[0, G.zielSchritt]], belegt: new Map() };
        const bruch = (text) => this._stoffBruch(`die Formziel-Tafel (${name})`, new Error(text));
        Z.nimm = (tafel) => {
            const b = Z.belegt.get(tafel);
            if (b) return (b.nutzer++, b.a);
            if (tafel.ziele.length !== tafel.n * breite * 3)
                throw bruch(`${tafel.ziele.length / 3 / tafel.n} Knoten je Ecke statt ${breite}`);
            let f = Z.frei.find(([, z]) => z >= tafel.n);
            while (!f) {
                if (Z.hoehe >= G.zielMax) throw bruch(`${Z.hoehe} Zeilen belegt, ${tafel.n} gesucht`);
                const alt = Z.hoehe;
                const neu = Math.min(G.zielMax, Math.ceil((alt + tafel.n) / G.zielSchritt) * G.zielSchritt);
                const D = new Uint16Array(breite * neu * 4);
                D.set(tex.image.data);
                tex.image = { data: D, width: breite, height: neu };
                Z.hoehe = neu;
                AnazhRealm._freiZurueck(Z.frei, alt, neu - alt);
                f = Z.frei.find(([, z]) => z >= tafel.n);
            }
            const a = f[0];
            [f[0], f[1]] = [a + tafel.n, f[1] - tafel.n];
            if (f[1] === 0) Z.frei.splice(Z.frei.indexOf(f), 1);
            const D = tex.image.data;
            const zi = tafel.ziele;
            for (let i = 0; i < tafel.n; i++)
                for (let k = 0; k < breite; k++) {
                    const o = ((a + i) * breite + k) * 4,
                        q = (i * breite + k) * 3;
                    [D[o], D[o + 1], D[o + 2]] = [halb(zi[q]), halb(zi[q + 1]), halb(zi[q + 2])];
                }
            tex.needsUpdate = true;
            Z.belegt.set(tafel, { a, nutzer: 1 });
            return a;
        };
        Z.gib = (tafel) => {
            const b = Z.belegt.get(tafel);
            if (!b || --b.nutzer > 0) return;
            Z.belegt.delete(tafel);
            AnazhRealm._freiZurueck(Z.frei, b.a, tafel.n);
        };
        const nTon = kc.MENSCH_TON.length;
        Z.knoten = (ton) => ({
            weg: (gang) => {
                const TS = THREE.TSL;
                const zeile = TS.int(gang.z);
                const zr = TS.int(TS.attribute("aZiel", "float"));
                const punkt = [];
                for (let i = 0; i < Math.ceil(achsen.length / 4); i++)
                    punkt.push(TS.textureLoad(ton, TS.ivec2(nTon + i, zeile), TS.int(0)).toVar());
                const weg = TS.vec3(0).toVar();
                const lies = (x) => TS.textureLoad(tex, TS.ivec2(x, zr), TS.int(0)).xyz;
                achsen.forEach(({ s0, K }, ai) => {
                    const f = punkt[ai >> 2]["xyzw"[ai & 3]];
                    const j = TS.clamp(TS.floor(f), 0, K - 2).toVar();
                    const x0 = TS.int(j).add(s0).toVar();
                    weg.addAssign(TS.mix(lies(x0), lies(x0.add(1)), f.sub(j)));
                });
                return weg;
            },
        });
        return Z;
    }
    // DER LEIB EINES PUNKTS auf der CPU (w26-leib-raum), wie der Knoten ihn zeichnet (`_gangZielTafel` `weg`): je Ecke der Vorlage
    // (`tafel.lage`, ihre Lage in der Ruhe) je Achse das Formziel des Punkts zwischen seinen zwei Knoten. Nach `aus` (Float32Array
    // 3n). Leser: die Linse der Menge (mensch.K4, gate:mensch-anatomie: die Form jedes Leibs im Satz).
    static _leibRaumLeib(tafel, punkt, aus = new Float32Array(tafel.n * 3)) {
        const breite = tafel.ziele.length / 3 / tafel.n;
        const Z = tafel.ziele;
        aus.set(tafel.lage);
        let s0 = 0;
        tafel.achsen.forEach((a, ai) => {
            const K = a.knoten.length;
            const j = Math.max(0, Math.min(K - 2, Math.floor(punkt[ai])));
            const u = punkt[ai] - j;
            for (let i = 0; i < tafel.n; i++) {
                const o = (i * breite + s0 + j) * 3;
                for (let c = 0; c < 3; c++) aus[i * 3 + c] += (1 - u) * Z[o + c] + u * Z[o + 3 + c];
            }
            s0 += K;
        });
        return aus;
    }
    // Die Grenze des Wegs jeder Ecke einer Tafel: Σ je Achse das größte Formziel ihrer Knoten (die Kugel der Wahl weitet sich um sie)
    static _leibRaumGrenze(tafel) {
        const out = new Float32Array(tafel.n);
        const breite = tafel.ziele.length / 3 / tafel.n;
        for (let i = 0; i < tafel.n; i++) {
            let k = 0;
            for (const a of tafel.achsen) {
                let m = 0;
                for (let j = 0; j < a.knoten.length; j++, k++) {
                    const q = (i * breite + k) * 3;
                    m = Math.max(m, Math.hypot(tafel.ziele[q], tafel.ziele[q + 1], tafel.ziele[q + 2]));
                }
                out[i] += m;
            }
        }
        return out;
    }
    // DER ORT des Platzes p eines Satzes in der Zeile `zeile` seiner Seite (Float-Index, drei Texel je Platz) — der EINE Rechner der
    // Lage im Puffer (Pose, Ecke, Hülle)
    static _gangOrt(satz, zeile, p) {
        return (zeile * satz.seite.breite + satz.J0 + p) * 12;
    }

    // DER KNOTEN DES GANGS (Lehre 22: r184 rechnet den positionNode VOR der Instanz-Matrix — die Vorlage ist der Raum des
    // Leibs): je Ecke ihre vier Knochen, je Knochen die Matrix zwischen den zwei Phasen um die Phase der Instanz in ihrem Band,
    // gemischt mit dem Stand nach dem Gewicht des Gangs, an die Vorlage der Ecke; die Normale ebenso — sie geht als
    // normalLocal in die Instanz-Normale. Die Mischung ist linear in der Matrix, also dieselbe wie zwischen den Lagen. DER STAND IN
    // DER ZEIT (stand-lebt): trägt der Satz je Stand `standZeilen` Zeilen, mischt der Stand die Zeile k0 seiner Uhr mit der nächsten
    // seines Zyklus (k1 = k0 + 1, nach der letzten die erste) um den Anteil im Bruch von `aGang.w` (`_gangSatzInstanz`).
    // DER WEG ALS ZEILE (`weg`: die Welt-Uhr jetzt und im vorigen Bild, `_wegUhr`): die Instanz geht ihr Stück (`aWeg`, `_wegS`) längs
    // ihrer z-Achse, die Matrix steht in seiner Mitte — dieselbe Strecke treibt die Phase (Gang-Zyklen je Einheit: der Fuß rutscht
    // nicht), und die Bewegung des Bilds trägt die Strecke seit dem vorigen (`_bewegungBau`).
    static _gangSatzKnoten(tex, n, baender, raum = null, standZeilen = 1, weg = null) {
        const T = THREE.TSL;
        return T.Fn((builder) => {
            const K = AnazhRealm._senkenKnoten();
            const a = K.gang; // der Gang der Instanz (in der Wahl der GPU am Index ihrer Liste)
            const ki = T.attribute("aKnochen", "vec4");
            const kw = T.attribute("aGewicht", "vec4");
            const roh = T.vec4(raum ? T.attribute("aRoh", "vec3").add(raum.weg(a)) : T.attribute("aRoh", "vec3"), 1);
            const rohN = T.attribute("aRohN", "vec3");
            const wg0 = weg ? K.attribut("aWeg", "vec4") : null;
            const A = weg ? AnazhRealm._windTsl(T) : null;
            const s = weg ? AnazhRealm._wegS(A, wg0.x, wg0.y, wg0.z, weg.jetzt).toVar() : null;
            // (die vierte Zahl der Zeile: Gang-Zyklen je Einheit und der Hub je Einheit, koerper `wegZeileLesen` — dieselbe Algebra)
            const AT = weg ? { ...A, floor: (x) => T.floor(x), abs: (x) => T.abs(x), div: (a, b) => a.div(b) } : null;
            const hub = weg ? window.__koerperCore.wegZeileLesen(AT, wg0.w) : null;
            const band = T.floor(a.x).mul(n);
            const f = (weg ? T.fract(T.fract(a.x).add(s.mul(hub.k))) : T.fract(a.x)).mul(n);
            const k0 = T.floor(f);
            const t = f.sub(k0).toVar();
            const hs = T.floor(a.y.mul(0.5));
            const wg = a.y.sub(hs.mul(2));
            const zs = T.int(hs.add(baender * n)).toVar();
            const HZ = standZeilen;
            const ks = HZ > 1 ? T.mod(hs, HZ) : null;
            const zs1 =
                HZ > 1
                    ? T.int(
                          hs
                              .sub(ks)
                              .add(T.mod(ks.add(1), HZ))
                              .add(baender * n)
                      ).toVar()
                    : null;
            const ts = HZ > 1 ? T.fract(a.w).toVar() : null;
            const z0 = T.int(band.add(k0)).toVar();
            const z1 = T.int(band.add(T.mod(k0.add(1), n))).toVar();
            const lage = T.vec3(0).toVar();
            const nrm = T.vec3(0).toVar();
            for (const c of ["x", "y", "z", "w"]) {
                const j = T.int(ki[c]).mul(3).toVar();
                const lies = (r, z) => T.textureLoad(tex, T.ivec2(j.add(r), z), T.int(0));
                const stand = (r) => (HZ > 1 ? T.mix(lies(r, zs), lies(r, zs1), ts) : lies(r, zs));
                const R = [0, 1, 2].map((r) => T.mix(stand(r), T.mix(lies(r, z0), lies(r, z1), t), wg).toVar());
                lage.addAssign(T.vec3(T.dot(R[0], roh), T.dot(R[1], roh), T.dot(R[2], roh)).mul(kw[c]));
                nrm.addAssign(T.vec3(T.dot(R[0].xyz, rohN), T.dot(R[1].xyz, rohN), T.dot(R[2].xyz, rohN)).mul(kw[c]));
            }
            if (weg) {
                // (der ganze Leib steigt mit dem Gefälle seines Stücks — Hub, nie Scherung: am Ende g · L/2 über der Mitte)
                const d = s.sub(wg0.z.mul(0.5)).toVar();
                // DER HANG UNTER DEN FÜSSEN (platz5, B3c; koerper `wegHang`): der Gang ist für die Ebene gebacken — am Hang steigt jede
                // Ecke unter der Hüfte um z · g (die Sohle folgt dem Grund des Stücks), der Rumpf bleibt lotrecht (den Leib-Raum trägt nur
                // der Mensch, Leroux 2002), das Tier folgt ganz; Sohle und Höhe misst die Vorlage der Senke (`_gangSatzHang`). Bis hier
                // stand der vordere Fuß um z · g im Grund (Debaunert 4496, Gefälle 0,39: 14 cm)
                const V = AnazhRealm._gangSatzHang(builder.geometry, !!raum);
                // (platz8, B3d) die Sohle bleibt auf ihrem Stück: `s` die Stelle der Hüfte — jenseits der Enden steigt keine Ecke weiter
                if (V) lage.addAssign(T.vec3(0, window.__koerperCore.wegHang(AT, roh.y, lage.z, s, hub.g, wg0.z, T.float(V.sohle), T.float(V.hoehe), T.float(V.lotrecht)), 0)); // prettier-ignore
                lage.addAssign(T.vec3(0, d.mul(hub.g), d));
                // (der WebGL2-Rückfall trägt keine Bewegung der Instanz, `_senkenKnoten`)
                const gl = !!(builder.renderer && builder.renderer.backend && builder.renderer.backend.isWebGLBackend);
                const bew = gl ? null : AnazhRealm._bewegungBau(builder);
                if (bew) {
                    const sVor = AnazhRealm._wegS(A, wg0.x, wg0.y, wg0.z, weg.vor);
                    const ds = sVor.sub(s);
                    bew.lokal.addAssign(K.matrix.mul(T.vec4(0, ds.mul(hub.g), ds, 0)).xyz);
                }
            }
            T.normalLocal.assign(T.normalize(nrm));
            return lage;
        })();
    }
    // DIE KUGEL DES WEGS (`_gangSatz`, der Faden): ein Satz mit Weg-Zeile steht in der Mitte seines Stücks — sein Ende liegt `weg`
    // Einheiten längs z daneben und der Hub hebt es um g · weg (koerper `WEG_HUB`: die Kugel nimmt das Knie als Steigung, |g| ≤ 2 ·
    // knie trägt jeden begehbaren Hang). Der Faktor, um den die Kugel schon geweitet ist, steht an der Geometrie (`ohne`: der Faktor
    // einer Geometrie, die ihn nicht nennt — 0 frisch gemessen, 1 vom Gesetz ohne Hub), so weitet der Faden nur die Differenz
    static _gangSatzKugelWeg(geo, weg, ohne = 1) {
        if (!(weg > 0) || !geo.boundingSphere) return;
        const F = Math.hypot(1, 2 * window.__koerperCore.WEG_HUB.knie);
        const alt = Number.isFinite(geo.userData.wegKugel) ? geo.userData.wegKugel : ohne;
        geo.boundingSphere.radius += weg * (F - alt);
        geo.userData.wegKugel = F;
    }
    // DER FADEN DES GANG-KNOTENS (STAMM_FAEDEN `_gangSatzKnoten`, platz4 B3c): ein Tausch des Gesetzes, das der Knoten jeder Seite
    // trägt (Pose, Weg, Hub), baut je Seite den Knoten aus dem Gesetz von jetzt — derselbe Ruf wie `_gangSeite`, die Familie aus dem
    // Schlüssel der Seite — und jeder Stoff ihrer Sätze nimmt ihn am Ort (das Programm baut neu, Netz, Puffer und Plätze bleiben);
    // die Kugel jedes Satzes mit Weg folgt dem Hub. Bis hier fuhr jeder solche Tausch die Ankunft der Welt am Ort (≈ 40 s, 5 Brüche,
    // Meister-Welt 9.12.). Rückgabe: „<Seiten> Seiten · <Stoffe> Stoffe“
    // DER FUSS IM GRUND ZUR UHR DES BILDS (platz8, B3d; koerper `wegFussGrund`): ein Bewohner, den der Satz als Zeile zeigt (`zugFp`,
    // dieselbe Funktion der Uhr wie `_bewohnerGezeigt`), steht mit vier Stellen des Doppelschritts auf dem Grund, den sein Leib dort
    // hätte (`_leibGrund`) — B3c rechnete den Fuß gegen das Gerade seines Stücks, das Bild zeigt ihn gegen den Grund. → { cm (das
    // größte |Sohle − Grund|), d (cm je Stelle), g, s } oder null. Den nahen setzt die Fuß-IK (B3d, `_gaitTick` mit `boden`): seine
    // Lage ist die Lage der Sohle dieses Bilds über ihrem Grund, die der Nerv (`_fussNerv`) ohnehin rechnet — d je tragendem Fuß
    _gangSatzFussImGrund(b, jetzt = this.state.spielZeit) {
        const ik = b && b.bildWie === "nah" && b.leib ? b.leib.userData._gaitIK : null;
        if (ik && ik.boden) {
            const d = [ik.probeL, ik.probeR]
                .filter((p) => p && Number.isFinite(p.d))
                .map((p) => +(p.d * 100).toFixed(1));
            if (!d.length) return null;
            return { cm: Math.max(...d.map(Math.abs)), d, g: +(-ik.hang || 0).toFixed(3), s: 0, nah: true };
        }
        // DER ZEUGE MISST, WAS DAS BILD ZEIGT (platz8 10.12., B3d): die Zeile nur, wenn der Satz ihn in diesem Bild als Satz oder fern
        // trägt (`satzOrt`, dieselbe Bedingung wie `lage` im Satz) — `zugFp` bleibt stehen, wenn der Leib den Kreis verlässt. Bis hier
        // maß die Bahn an der OMEN (Welt 01:15) 12 Zeilen, p95 6,1 cm: 12 von 12 gehörten Leibern außerhalb des Kreises, 590 s nach ihrem Ende
        const so = b && b.satzOrt;
        const F = b && b.bildWie !== "nah" && so && (so[1] >= 0 || so[2] >= 0) ? b.zugFp : null;
        if (!F || typeof this._leibGrund !== "function") return null;
        const s0 = F.s0 || 0;
        const s = s0 + Math.min(Math.max(F.v * (jetzt - F.t0), 0), F.L - s0);
        const fo = AnazhRealm.PLAYER_FOOT_OFFSET * (b.groesse || 1);
        const Z = { x0: F.x0, y0: F.y0, z0: F.z0, ux: F.ux, uz: F.uz, g: F.gefaelle, L: F.L };
        const d = window.__koerperCore.wegFussGrund(Z, s, 1.75 * (b.groesse || 1), (x, z) => this._leibGrund(x, z, b.sohleG) + fo); // prettier-ignore
        const cm = d.map((x) => +(x * 100).toFixed(1));
        return { cm: Math.max(...cm.map(Math.abs)), d: cm, g: +F.gefaelle.toFixed(3), s: +s.toFixed(2) };
    }
    _gangSatzFaden() {
        const S = this._gangSeiten;
        let [seiten, stoffe] = [0, 0];
        // DIE SEITE EINES LEBENDEN SATZES KEHRT INS REGISTER ZURÜCK (platz5 9.12.): ändert ein Tausch einen Bauer der Seite (`_gangSatz`,
        // `_gangSeite`), leert der Merker des Tauschs `_gangSeiten` (studio-bruecke `_merkerLeeren`) — der Satz der Leute lebt weiter mit
        // seiner Seite, nur dieser Faden fand ihn nicht mehr (Debaunert 4496: Register 2 → 0 Seiten, der Knoten des Hangs kam nie an)
        const leben = [...(this._bewohnerSiedlungen ? this._bewohnerSiedlungen.values() : [])].map((B) => B.satz);
        for (const v of this._tierSaetze ? this._tierSaetze.values() : []) leben.push(v && v.seite ? v : v && v.satz);
        for (const z of leben) {
            if (!S || !z || !z.seite || !z.senken || !z.senken.length) continue;
            const g0 = z.geos[0];
            const key = `${z.senken[0].name}|${z.n}|${z.baender}|${z.staende}|${z.standZeilen}|${g0 && g0.attributes.aTon ? "ton" : ""}|${z.raum ? "raum" : ""}|${z.weg > 0 ? "weg" : ""}`; // prettier-ignore
            const liste = S.get(key) || S.set(key, []).get(key);
            if (!liste.includes(z.seite)) liste.push(z.seite);
        }
        for (const [key, liste] of S || []) {
            const f = key.split("|");
            const [n, baender, standZeilen, weg] = [+f[f.length - 7], +f[f.length - 6], +f[f.length - 4], f[f.length - 1] === "weg"]; // prettier-ignore
            for (const seite of liste) {
                const k = AnazhRealm._gangSatzKnoten(
                    seite.tex,
                    n,
                    baender,
                    seite.ziel && seite.ziel.knoten(this._tonTafel()),
                    standZeilen,
                    weg ? this._wegUhr() : null
                );
                seite.knoten = k;
                seiten++;
                for (const satz of seite.saetze) {
                    for (const st of satz.stoffe) {
                        st.positionNode = k;
                        st.needsUpdate = true;
                        stoffe++;
                    }
                    for (const geo of satz.geos) AnazhRealm._gangSatzKugelWeg(geo, satz.weg);
                    for (const m of satz.senken) m.boundingSphere = null;
                }
            }
        }
        return `${seiten} Seiten · ${stoffe} Stoffe`;
    }
    // DIE WELT-UHR DES WEGS (`_gangSatzKnoten`): die Uhr der Welt im Bild (`_bildZeit` = `spielZeit`) ab ihrer Epoche `E` — Float32
    // trägt die Uhr der Meister-Welt (124 326 s, 7.12.) nur auf 7,8 ms, ein Gehender spränge je Bild um einen Zentimeter; ab der
    // Epoche trägt sie nach einer Stunde 0,24 ms. Dazu die Uhr des vorigen Bilds (die Bewegung des Bilds) — je Render gefragt, rückt
    // sie, sobald die Uhr ein neues Bild nennt. Der Schreiber der Zeile zählt `t0` ab derselben Epoche (`_bewohnerSatzSchreiben`).
    _wegUhr() {
        if (this._wegUhrKnoten) return this._wegUhrKnoten;
        const E = Math.floor(this._bildZeit || 0);
        const s = { jetzt: 0, vor: 0, t: NaN };
        const lies = () => {
            const t = (this._bildZeit || 0) - E;
            if (t !== s.t) [s.vor, s.jetzt, s.t] = [Number.isFinite(s.t) ? s.t : t, t, t];
        };
        const jetzt = THREE.TSL.uniform(0).onRenderUpdate(() => (lies(), s.jetzt));
        const vor = THREE.TSL.uniform(0).onRenderUpdate(() => (lies(), s.vor));
        this._wegUhrKnoten = { E, jetzt, vor };
        return this._wegUhrKnoten;
    }

    // DIE HÜLLE DES GANGS (die Kugel der Wahl einer Gestalt im Satz, `_gangSatz`): die Kugel jeder Senke maß der Stand — jede
    // gebackene Zeile des Knochen-Puffers (`_gangSatzPose`) weitet sie um das Bild der Kugel jedes Knochen-Platzes (`kugeln`:
    // die Ecken, die er trägt, im Raum ihrer Bindung; ihr Bild liegt höchstens die größte Streckung der Zeile mal den Radius
    // neben dem Bild der Mitte). Jede Ecke einer Zeile mischt solche Bilder, der Knoten mischt die Zeilen: die Kugel deckt jede
    // Pose des Gangs, nicht nur den Stand.
    static _gangSatzKugeln(satz) {
        const K = new Float64Array(satz.J * 4),
            B = new Float64Array(satz.J * 6).fill(Infinity),
            v = [0, 0, 0];
        for (let gang = 0; gang < 2; gang++)
            for (const q of satz.quellen) {
                const a = q.m.geometry.attributes;
                for (let i = 0; i < a.position.count; i++) {
                    v[0] = a.position.getX(i);
                    v[1] = a.position.getY(i);
                    v[2] = a.position.getZ(i);
                    for (let c = 0; c < 4; c++) {
                        if (!(a.skinWeight.getComponent(i, c) > 0)) continue;
                        const p = q.platz[a.skinIndex.getComponent(i, c)] * 4;
                        if (gang)
                            K[p + 3] = Math.max(
                                K[p + 3],
                                Math.hypot(v[0] - K[p], v[1] - K[p + 1], v[2] - K[p + 2]) +
                                    (q.raumGrenze ? q.raumGrenze[i] : 0)
                            );
                        else
                            for (let k = 0; k < 3; k++) {
                                B[p * 1.5 + k] = Math.min(B[p * 1.5 + k], v[k]);
                                B[p * 1.5 + 3 + k] = Math.min(B[p * 1.5 + 3 + k], -v[k]);
                                K[p + k] = (B[p * 1.5 + k] - B[p * 1.5 + 3 + k]) / 2;
                            }
                    }
                }
            }
        return K;
    }
    static _gangSatzHuelle(satz, zeile) {
        const D = satz.tex.image.data,
            K = satz.kugeln;
        for (const geo of satz.geos) {
            const s = geo.boundingSphere,
                c = [s.center.x, s.center.y, s.center.z];
            for (let p = 0; p < satz.J; p++) {
                const o = AnazhRealm._gangOrt(satz, zeile, p);
                let d2 = 0,
                    st = 0;
                for (let r = 0; r < 3; r++) {
                    const b = o + r * 4,
                        w = D[b] * K[p * 4] + D[b + 1] * K[p * 4 + 1] + D[b + 2] * K[p * 4 + 2] + D[b + 3] - c[r];
                    d2 += w * w;
                    st = Math.max(st, D[o + r] ** 2 + D[o + 4 + r] ** 2 + D[o + 8 + r] ** 2); // die Spalte r der Zeile
                }
                s.radius = Math.max(s.radius, Math.sqrt(d2) + Math.sqrt(st) * K[p * 4 + 3] + (satz.weg || 0));
            }
        }
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_stoff_gang]);

// ===== ATLAS · Stoff/gang — Außen-Konstanten =====
// DIE SEITE DES GANGS (`_gangSeite`): Plätze (je drei Texel) zu Beginn und höchstens je Seite — 3 · max ≤ 8192, die Breiten-Grenze
// einer WebGPU-Textur
// (die Formziel-Tafel des Leib-Raums, `_gangZielTafel`: der Schritt ihres Wachstums und ihre Höhe höchstens in Zeilen — je
// Vorlage eine Zeile je Ecke, die Mengen-Stufen 2 und 3 zusammen 1 191)
AnazhRealm.GANG_SEITE = Object.freeze({ start: 128, max: 2730, zielSchritt: 256, zielMax: 8192 });
// Die Zahlen-Algebra des Wegs als Zeile (`_wegS`): die CPU rechnet den Ort auf dem Stück, wie der Stoff ihn rechnet
AnazhRealm.WEG_ZAHLEN = Object.freeze({
    k: (n) => n,
    add: (a, b) => a + b,
    mul: (a, b) => a * b,
    min: (a, b) => Math.min(a, b),
    max: (a, b) => Math.max(a, b),
});
