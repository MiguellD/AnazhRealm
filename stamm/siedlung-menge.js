class AnazhRealm_siedlung_menge {
    // ===== ATLAS · Siedlung/menge — Die Menge der Bewohner: der Leib im Ring (an · ab · Stand) · der Satz der Menge · Pose und Lagen · Gang im Feld · Backen · die Matrizen des Satzes =====
    // DAS BEIN SEINES BAUS OHNE LEIB (w28-leib-im-ring; Leser: der Gang-Takt `_gaitTakt`, das Rig seines Leibs): Ober- und
    // Unterschenkel der Gestalt in ihrer Ruhe (`G.mass`, am ersten Leib gemessen), gestellt von demselben Gesetz, das die
    // Knochen seines Leibs stellt (koerper `leibBauAuf` auf Daten-Knoten: nur die Höhen von Knie und Knöchel) — dieselben
    // Zahlen wie `_gaitBeinMass` am gebauten Leib.
    _bewohnerBeinMass(G, b) {
        const M = G.mass;
        const P = () => ({ position: { x: 0, y: 0, z: 0 }, scale: { x: 1, y: 1, z: 1 } });
        const t = { mensch: P(), torso: P(), head: P() };
        for (const s of ["1", "-1"]) for (const n of ["arm", "elbow", "hand", "knee", "ankle"]) t[n + s] = P();
        window.__koerperCore.leibBauAuf(t, G.dK, b.bauZu);
        const laenge = (p, dy) => Math.sqrt(p.x * p.x + (p.y + dy) * (p.y + dy) + p.z * p.z);
        const l1 = laenge(M.knie, t[M.knieName].position.y);
        const l2 = laenge(M.fuss, t[M.fussName].position.y);
        const [wpl, wz] = [M.wpl * b.groesse, M.wz * b.groesse];
        return { l1, l2, wpl, wz, L: (l1 + l2) * wpl };
    }

    // DER LEIB ZIEHT IN DIE HÜLLE (w28-leib-im-ring): der EINE Mensch-Bau unter den Dials seiner Gestalt (die Übergabe des
    // Spielers ruht — der Sentinel des Mitspielers) — Haut, Knochen und Grobstufe hängen an der Hülle des Bewohners, was der
    // Bau an seiner Gruppe trägt (`rig`, `_gelenk`, …), an ihrem `userData` (`_leibTeile` merkt die Namen für den Abschied).
    // Er hält seine Haltung jenseits der Stufen-Grenze (`haltungFest`: kein Sprung in die A-Pose der Vorlage). → trägt er ihn?
    _bewohnerLeibAn(S, b) {
        const g = b.leib;
        const u = g.userData;
        if (u.rig) return true;
        // DAS NEUE KÖRPER-BUCH KOMMT NOCH (heiss-tausch-1, `_bewohnerKoerperNeu`): die Gestalt liest schon seine Dials, ihre Vorlagen
        // backt der Faden noch — kein Leib, bis sie im Memo liegen (sonst gösse der Haupt-Faden ihn ohne Vorlage, Lehre 14)
        if (S.koerperNeu) return false;
        // der Leib gießt nie aus einem Satz vor dem Tausch (platz5, A16): trägt der Kopf den Stand des Körper-Buchs nicht, leitet er
        // jetzt ab — EIN Kopf, im Bild seines Eintritts (`_bewohnerAbleitEintritt`)
        this._bewohnerAbleitEintritt(S, b, true);
        const G = S.gestalten[b.gestalt];
        const alt = this._activePeerUebergabe;
        this._activePeerUebergabe = {};
        let k = null;
        try {
            k = this._buildHumanGroup(G.ov);
        } finally {
            this._activePeerUebergabe = alt;
        }
        const gl = k && k.userData._gelenk;
        if (!k || !k.userData.rig || !gl) {
            if (k) this._disposeSoulGroup(k);
            this._bruchMelden(`BEWOHNER: der Mensch-Bau lieferte keinen Leib („${S.plan.name || "?"}")`);
            return false;
        }
        u._leibTeile = Object.keys(k.userData);
        Object.assign(u, k.userData);
        while (k.children.length) g.add(k.children[0]);
        // Breite und Tiefe seines Genoms tragen die Hüllen (im Raum des Leibs, nach der Haut — wie die Matrix seines Satzes);
        // das Rig, die Glieder der Treffer und der Stand bleiben in seiner Höhe.
        // DER WURF IST DER SATZ (`_bewohnerSatz`): kein Teil des Leibs wirft, auch der nahe nicht — die Kaskaden zeichnen jeden
        // Bewohner im Nah-Kreis aus dem Wurf-Satz seiner Gestalt; sichtbar wird der Leib erst durch die Nah-Wahl (`_tickBewohner`)
        g.traverse((n) => {
            if (n.isSkinnedMesh) n.scale.set(b.breite, 1, b.tiefe);
            if (n.isMesh) [n.userData.__ton, n.castShadow] = [b.tonZeilen, false];
        });
        gl.haltungFest = true;
        // SEIN BAU AUF SEINEN KNOCHEN (w28-leib-genom, koerper BAU_GESETZ): der Guss seiner Gestalt steht im Kanon des Skeletts — die
        // Knochen DIESES Leibs stehen, wo der Guss seines eigenen Baus sie stellt (koerper `leibBauAuf`: dasselbe Gesetz, das den
        // Guss und die Tafel der Menge stellt — die Glieder in ihrer Länge, die Schulter in Abstand und Höhe; die Zeile des
        // Menschen, kein Baum: Mikrosekunden); die Ruhe der Gelenk-Gestalt (`_gelenkRuhe`) merkt sie. Die Ruhe seiner ARME an
        // seinem Rumpf rechnet der Löser am Baum des Gesetzes (~3,7 ms) — erst, wenn er nah gezeigt wird (`_tickBewohner`,
        // `bauZu`). Gang, Satz und Stand lesen diese Knochen.
        // DAS MASS DER GESTALT (am ersten Leib, vor seinem Bau): Knie und Knöchel in ihrer Ruhe, die Welt-Skala der Hüfte je
        // Größe 1, die Beinlänge je Größe 1 (das Tempo des Tags, `_bewohnerGeburt`) und die Zeile ihrer Gelenk-Gestalt (die
        // Grenze der Grobstufe, `_bewohnerGelenkAb`) — wer ohne Leib steht und geht, liest sie hier (`_bewohnerBeinMass`)
        const rig = u.rig;
        if (!G.mass || G.massStand !== S.massStand) {
            G.massStand = S.massStand; // (ein Gedächtnis des Körper-Buchs: `_bewohnerKoerperNeu` hebt den Stand)
            const M0 = this._gaitBeinMass(rig);
            G.mass = {
                knie: rig.legL.knee.position.clone(),
                fuss: rig.legL.ankle.position.clone(),
                knieName: rig.legL.knee.name,
                fussName: rig.legL.ankle.name,
                wpl: M0.wpl / b.groesse,
                wz: M0.wz / b.groesse,
                beinL: M0.L / b.groesse,
                gelenk: { art: gl.art, hyst: gl.hyst },
            };
            // die Glieder der Gattung zerlegt der Vorrat an einem Leib (`_gliederBestellen`, im Leerlauf): an diesem — wer
            // ohne Leib steht, bestellt nicht (`_gattungGlieder`)
            const echt = !(this.state.renderer && this.state.renderer._isHeadlessNull);
            if (echt && !(this._trefferGliedNamen && this._trefferGliedNamen.has(u.gattung))) this._gliederBestellen(g);
        }
        // (las er seine Zahlen an einem Maß aus dem alten Buch oder ohne Maß — jetzt steht es: er liest sie hier, `_bewohnerKoerperNeu`)
        if (b.ableitStand === S.ableitStand && b.massStand !== (S.massStand | 0)) this._bewohnerLeibZahlen(S, b);
        const { teile, ruhe } = this._leibBauAn(g, G.dK, b.bauZu);
        u._tierBaum = { teile, wrap: gl.nah.parent, ruhe };
        // das Bein seines Baus ist EINE Zahl (`_bewohnerBeinMass`): sein Rig liest sie, wie sein Stand sie las
        rig._beinMass = b.beinMass || undefined;
        b.armeOffen = true; // die Ruhe der Arme seines Baus stellt die Nah-Wahl an DIESEM Leib (`_tickBewohner`)
        this._stoffstromHand(b); // trägt er ein Werkzeug der Kette, hängt es an seiner Hand (mensch.wirtschaft.stoffstrom#1)
        this._leibMatrix(g);
        return true;
    }
    // DER BAU AUF DEN KNOCHEN EINES LEIBS (w28-leib-genom, koerper BAU_GESETZ; E2 Teil 3: das Körperstudio ruft DIESELBE Methode):
    // `g` ein Leib aus `_buildHumanGroup` (seine Gelenk-Gestalt `_gelenk`), gegossen unter `dK` (die Dials seiner Gestalt im Kanon
    // des Skeletts) — seine Knochen stehen, wo der Guss von `bauZu` (dieselben Dials mit SEINEM Bau) sie stellt (koerper `leibBauAuf`:
    // die Glieder in ihrer Länge, die Schulter in Abstand und Höhe); die Ruhe der Gelenk-Gestalt merkt sie. → { teile, ruhe }
    // (die Glieder beim Namen, die Ruhe je Glied). Leser: `_bewohnerLeibAn`, worlds/koerperstudio `leibGebaut`.
    _leibBauAn(g, dK, bauZu) {
        const gl = g.userData._gelenk;
        const teile = {};
        gl.nah.traverse((n) => {
            if ((n.isGroup || n.isBone) && n.name) teile[n.name] = n;
        });
        window.__koerperCore.leibBauAuf(teile, dK, bauZu);
        // (die Ruhe merkt Lage UND Skala: der Kopf seines Maßes, `leibEigen`, wächst am Knochen — der Satz, der an diesem Leib bäckt,
        // nimmt nur die Pose über der Ruhe, nie seinen Kopf in jede Zeile, `_bewohnerRaumStellen`)
        for (const e of gl.ruhe || []) [e[1].copy(e[0].position), e[3].copy(e[0].scale)];
        const ruhe = {};
        for (const [k, p, q, s] of gl.ruhe || []) if (k.name) ruhe[k.name] = { position: p, quaternion: q, scale: s };
        return { teile, ruhe };
    }
    // DIE ARME IN DER RUHE SEINES BAUS (w28-leib-genom, koerper `leibBauArme`): der Leib `g` hängt seine Arme an SEINEM Rumpf — von
    // der Ruhe des Gusses `von` (koerper `leibBauRuhe` seiner Gestalt) in die Ruhe seines Baus `bauZu` (der Löser am Baum des
    // Gesetzes, ~3,7 ms); die Ruhe der Gelenk-Gestalt merkt sie. Leser: `_tickBewohner` (einmal je Leib, wenn er nah gezeigt wird),
    // worlds/koerperstudio `leibGebaut`.
    _leibBauArmeAn(g, von, bauZu) {
        const [kc, rig] = [window.__koerperCore, g.userData.rig];
        kc.leibBauArme(rig, von, kc.leibBauRuhe(bauZu));
        [rig.armL, rig.armR].forEach((seite, i) => {
            for (const k in rig.armRuhe[i])
                for (const e of g.userData._gelenk.ruhe || [])
                    if (e[0] === seite[k]) e[2].setFromEuler(new THREE.Euler(...rig.armRuhe[i][k]));
        });
    }

    // DER LEIB GEHT (w28-leib-im-ring): Haut, Knochen und Grobstufe verlassen die Hülle über den EINEN Abschied
    // (`_disposeSoulGroup`: die Geometrie der Vorlage bleibt, die Render-Objekte lösen sich, die Vorlage zählt ihn ab) — der
    // Stand bleibt (Lage, Satz, Gang: Phase und Gewicht liegen am Bewohner). Wer als Leib im Bild steht, gibt ihn nicht.
    _bewohnerLeibAb(b) {
        const g = b.leib;
        const u = g && g.userData;
        if (!u || !u.rig || b.backt) return; // (an wem gebacken wird, der hält ihn: `_bewohnerBackt`)
        const k = new THREE.Group();
        while (g.children.length) k.add(g.children[0]);
        for (const n of u._leibTeile) delete u[n];
        for (const n of ["_leibTeile", "_tierBaum", "_trefferGlieder", "_gaitIK", "werkzeugMesh"]) delete u[n];
        this._disposeSoulGroup(k);
        b.armeOffen = false;
        g.visible = false;
    }

    // DIE GRENZE DER GROBSTUFE eines Bewohners in Metern (der Takt seines Gangs, `_creatureAnimDiv`): die Zeile der
    // Gelenk-Gestalt seiner Gestalt (`G.mass.gelenk`) × seine Größe — mit und ohne Leib dieselbe Zahl (`_gelenkAb`).
    _bewohnerGelenkAb(S, b) {
        return this._gelenkGrenzen(S.gestalten[b.gestalt].mass.gelenk).grenzen[0].ab * (b.leib.scale.x || 1);
    }

    // DER STAND DES LEIBS an (x, z): auf dem Boden jedes Körpers (Q4: die Fels-Grenze, nie das Dach), an der Tür auf ihrer
    // Stufe (`_bewohnerTritt`) — die Sohle des Gesetzes `b.sohleG`, an der der Gang rechnet; im Bild auf dem gezeichneten Boden
    // um sie (`_bewohnerGrund`), die Sohle PLAYER_FOOT_OFFSET unter dem Ursprung (Lehre 22); die Karte, auf der er steht
    // (`sichtK`), merkt sich der Stand — wechselt sie, folgt er ihr (`_bewohnerBildNeu`). Leser: die Geburt, die Ankunft.
    // DER ORT, DEN DAS BILD JETZT ZEIGT (bewohner29): die Lage der Matrix des Satzes und die Phase — aus der Zeile (`b.zugFp`, ab
    // `F.s0`), dem Zug des Bilds (`b.bildZug`) oder dem Stand, die es zuletzt trug; y im Raum der Matrix. Leser: der Satz
    // (`_bewohnerSatzSchreiben`: Zug und Zeile beginnen hier) und der Wechsel in die Nah-Wahl (`_tickBewohner`: der Gelenk-Leib
    // beginnt hier). → {x, y, z, ph} oder null
    // EINE LAGE FÜR BEIDE DARSTELLUNGEN (leib1, Satz 8 — der Wechsel ändert das WIE, nie das WO): zeigte das Bild ihn zuletzt als
    // Nah-Leib (`b.bildWie` „nah“, der Takt davor: `b.bildNah`), ist DAS der gezeigte Ort — der Satz beginnt seinen Zug dort, wo der
    // Gelenk-Leib stand, nie am Zug des Wurfs, der ihm einen Takt nachlief; zeigte ihn der Satz, ist es dessen Funktion der Uhr.
    // Der Nerv (`_leibStetigNerv`) liest dieselbe Funktion.
    _bewohnerGezeigt(b, jetzt = this.state.spielZeit) {
        const g = b.leib;
        const N = b.bildWie === "nah" ? b.bildNah : null;
        if (N && g) return { x: N.x, y: N.y + AnazhRealm.PLAYER_FOOT_OFFSET * (b.raumSkala - g.scale.y), z: N.z, ph: b.walkPhase || 0 }; // prettier-ignore
        const F = b.zugFp;
        if (F) {
            const s0 = F.s0 || 0;
            const s = s0 + Math.min(Math.max(F.v * (jetzt - F.t0), 0), F.L - s0);
            const fu = g ? AnazhRealm.PLAYER_FOOT_OFFSET * (b.raumSkala - g.scale.y) : 0;
            return { x: F.x0 + F.ux * s, y: F.y0 + F.gefaelle * s + fu, z: F.z0 + F.uz * s, ph: F.ph0 + F.kRad * s };
        }
        const Q = b.bildZug;
        if (!Q) return b.zugStand || null;
        const s = Math.min(Math.max(Q.v * (jetzt - Q.t0), 0), Q.L);
        return { x: Q.x0 + Q.ux * s, y: Q.y0 + Q.gef * s, z: Q.z0 + Q.uz * s, ph: Q.ph0 + Q.kRad * s };
    }

    _bewohnerStellen(b, g, x, z) {
        this._bewohnerSitzLos(b); // (wer gestellt wird, verlässt seinen Platz an der Tafel — der Sitz gehört dem Platz)
        const y = this._leibGrund(x, z, NaN); // (gestellt: von oben, die EINE Funktion des Grunds eines Leibs)
        g.position.set(x, y + AnazhRealm.PLAYER_FOOT_OFFSET * b.groesse, z);
        [b.sohleG, b.sohleY, b.sichtK] = [this._leibGrundG, g.position.y, this._bodenSichtAt(x, z)];
        b.frist = null; // er wählt neu
    }

    // DER SATZ DER MENGE (der EINE Gang-Satz, `_gangSatz` — Lehre 23: die Kosten der Menge hängen nie an der Kopfzahl): EINER je
    // Siedlung, ihr Leib-Raum (`_bewohnerRaum`, w26-leib-raum): der Leib der Menge im Auge (`leib`, die Mengen-Stufe 2 — mensch.K4:
    // EINE Hülle, die Farben in ihren Ecken) und sein Wurf aus der NUR-WURF-Stufe 3 (`wurf`, Studio-Vertrag B2: nie gezeigt, nur
    // auf der Wurf-Ebene, jeder im Nah-Kreis, auch die Nah-Wahl; Lehre 26: der Schatten ist derselbe Leib), EINE Senke je Stufe —
    // jede die Vorlage ihrer Stufe samt Formziel-Tafel (`raum`), jede Instanz ihr Punkt (die Zeile ihrer Palette, `satzZeilen`).
    // Befehle je Siedlung: einer im Auge, der Wurf je Kaskade (bis w26-leib-raum je Gestalt, 8 je Siedlung). DER GANG IM SATZ: das
    // EINE Gang-Gesetz des nahen Leibs in EINEM Band — `gangPhasen` Phasen des Doppelschritts und der Stand, am Leib `b` gestellt
    // und auf die Knochen der Vorlage gelegt (`_bewohnerRaumStellen`), je Instanz Phase und Gewicht ihres Gangs
    // (`_bewohnerSatzSchreiben`). Ein Bewohner im Satz ist eine Matrix und ein Punkt; der Satz geht mit seiner Siedlung.
    // DIE TRACHT DER FRAU (leib-ruhe-1 15): je Vorlage der Siedlung (`_bewohnerRaeume`: Mann, Frau) ihre zwei Senken — `leib`, `wurf`
    // der ersten, `leib1`, `wurf1` der zweiten; die Knochen teilen sie (derselbe Leib, nur der Schnitt wechselt), jede Instanz steht
    // in den Senken ihrer Vorlage (`raumI`, `_bewohnerSatzSchreiben`).
    _bewohnerSatz(S, b) {
        const senken = [];
        const quellen = [];
        let gesicht = null;
        for (const [R, lod, teil] of S.raeume.flatMap((R, ri) => [
            [R, 2, "leib" + (ri || "")],
            [R, 3, "wurf" + (ri || "")],
        ])) {
            const t = this._ofenMenschTemplate(R.dK, R.f.skin, R.f.hair, lod);
            const q = [];
            if (t && t.root && t.raum)
                t.root.traverse(
                    (m) => m.isSkinnedMesh && q.push({ m, beid: m.material.side === THREE.DoubleSide, raum: t.raum })
                );
            if (q.length !== 1) {
                this._bruchMelden(
                    `BEWOHNER: die Mengen-Stufe ${lod} trägt ihre Vorlage nicht („${S.plan.name || "?"}")`
                );
                return false;
            }
            quellen.push(q[0]);
            senken.push({ teil, quellen: q, stoff: q[0].m.material, wurf: lod === 3 });
            // DER FERNE LEIB (Kosten am Schirm, `_bewohnerSatzStufen`): jenseits des Abstands, an dem der Versatz der Stufe 3 gegen
            // die Stufe 2 einen Bildpunkt trägt, zeigt der Satz die Stufe 3 selbst — dieselbe Quelle wie ihr Wurf (dieselbe Vorlage,
            // dieselben Knochen, dieselbe Tafel), im Auge mit Ton und Gesicht (`fern`, `fern1`)
            if (lod === 3)
                senken.push({ teil: "fern" + teil.slice(4), quellen: q, stoff: q[0].m.material, wurf: false });
            // DAS GESICHT DES SATZES (w28-satz-menge): die Züge der Vorlage reisen mit ihrem Guss (`gesicht`, foundry-core
            // `__gesichtFern`) — ohne sie zeigte jeder Bewohner im Satz EINE Fläche unter der Haar-Kappe; nie still ohne
            if (lod === 2) {
                if (!t.gesicht) {
                    this._bruchMelden(
                        `BEWOHNER: die Mengen-Stufe 2 trägt das Gesetz ihres Gesichts nicht („${S.plan.name || "?"}")`
                    );
                    return false;
                }
                gesicht = gesicht || t.gesicht; // (die Züge der ersten Vorlage: der Kopf ist in jeder derselbe)
            }
        }
        return this._gangSatz(
            {
                name: "bewohner-satz",
                gesicht,
                inventar: "bewohner",
                n: AnazhRealm.BEWOHNER.gangPhasen,
                baender: window.__koerperCore.LEIB_SATZ.baender.length, // (je Gang des Satzes ein Band: der Gesunde, der Kranke)
                staende: AnazhRealm._bewohnerStandZahl(),
                standZeilen: window.__koerperCore.STAND.zeilen,
                quellen,
                cap: S.liste.length,
                senken,
                raum: true,
                weg: AnazhRealm.BEWOHNER.wegStueckM / 2, // (der Weg als Zeile, `_bewohnerWegAn`: die halbe Länge des längsten Stücks)
            },
            // die erste Zeile jedes Stands zuerst (der Satz steht, bis sein Gang gebacken ist, und steht in der ersten Zeile, bis die
            // Zeilen seiner Stände gebacken sind — `_bewohnerGangBacken` im Takt)
            (Z) => {
                Object.assign(Z, {
                    gebacken: 0,
                    tempo: b.tempoBand,
                    schluessel: this._bewohnerGedaechtnisSchluessel("satz"),
                }); // (der Schlüssel seines Gedächtnisses, platz4)
                for (let z = 0; z < Z.staende; z += Z.standZeilen)
                    this._bewohnerGangPose(b.leib, Z, Z.baender * Z.n + z, S);
            }
        );
    }

    // DIE POSE k (k < n: die Phase 2πk/n des Doppelschritts im EINEN Gang-Gesetz — `_gaitTick` mit dem Tempo des Leibs,
    // eingeschwungen, dann `_animateHuman`; k = n + z: die Stand-Zeile z, die Haltung ihres Namens zur Uhr ihres Teils des Zyklus
    // (`_bewohnerStandZeit`, koerper STAND — stand-lebt) — im Gesetz ändert die Haltung nur den Stand, nie den Gang) am Leib `g`: mit der Siedlung `S` die
    // Zeile k des Gang-Puffers ihres Satzes `Z` — die Pose auf die Knochen der Vorlage gelegt (`_bewohnerRaumStellen`) und in den
    // Raum des Leibs geskinnt (`_gangSatzPose`). Danach steht der Leib wieder im Stand.
    // DIE BÄNDER DES GANGS (leib-liest-satz-2, koerper LEIB_SATZ.baender): k < baender·n trägt das Band ⌊k/n⌋ — der Gesunde, der
    // Kranke: sein Tempo aus derselben Zeile wie sein Stand (`leibSatzTempo`), seine Pose aus seinem Namen (`tagesHaltung` des
    // Satzes → `leibSatzPose` im Gang); die Stände ab baender·n. Bis hier buk der Satz EIN Band: fern ging der Kranke wie der Gesunde.
    _bewohnerGangPose(g, Z, k, S) {
        const KC = window.__koerperCore;
        const B = Z.baender;
        if (k < B * Z.n) {
            const band = Math.floor(k / Z.n);
            const G = Z.gaenge || (Z.gaenge = []);
            if (!G[band]) {
                const satz = { krank: KC.LEIB_SATZ.baender[band] === "krank" };
                const [h, v] = [{}, KC.leibSatzTempo(Z.tempo, satz)];
                let gang = null;
                for (let i = 0; i < 40; i++) gang = this._gaitTick(g, h, v, 0.1, null);
                G[band] = { gang, gemuet: band ? { haltung: KC.tagesHaltung(null, null, satz) } : null };
            }
            this._animateHuman(g, 0, (2 * Math.PI * (k % Z.n)) / Z.n, true, false, G[band].gemuet, G[band].gang);
        } else {
            // (die Stand-Zeile zur Uhr ihres Teils des Zyklus, `_bewohnerStandZeit` — eingeschwungen, ohne die Zeile davor)
            const h = k - B * Z.n;
            window.__koerperCore.leibRigEingeschwungen(g.userData.rig);
            // (die Zeile eines Stands, der sitzt, sitzt auf der Bank der Tafel — die Sohle des Satzes liegt auf ihr, `_bewohnerSitzen`)
            this._bewohnerSitzRig(g.userData.rig, null, true);
            this._animateHuman(g, this._bewohnerStandZeit(h), 0, false, false, this._bewohnerStandGemuet(h));
        }
        this._leibMatrix(g);
        const P = this._bewohnerRaumStellen(S, g);
        this._gangSatzPose(Z, k, P.teile, P.wurzel.matrixWorld);
        if (k !== B * Z.n) {
            this._animateHuman(g, 0, 0, false, false, null);
            this._leibMatrix(g);
        }
    }

    // DIE KNOCHEN DER VORLAGE (w26-leib-raum): das Skelett der Mengen-Stufe 2 der Siedlung (ihr Leib-Raum, `_bewohnerRaum`) in
    // demselben Rahmen wie ein Leib (`_buildHumanoidRig`: die Hülle × Welt-Maß, die Sohle der Vorlage auf der Sohle der Kapsel),
    // einmal je Siedlung; `ruhe` die Lage jedes Knochens beim Bau. (Die Vorlagen der Siedlung tragen dasselbe Skelett — derselbe Leib
    // in zwei Schnitten, `_bewohnerRaeume` —, die erste stellt es für alle.)
    _bewohnerRaumPose(S) {
        const R = S.raeume[0];
        if (R.pose) return R.pose;
        const t = this._ofenMenschTemplate(R.dK, R.f.skin, R.f.hair, 2);
        const klon = t.root.clone(true);
        const meshes = [];
        klon.traverse((n) => n.isMesh && meshes.push(n));
        for (const m of meshes) m.parent.remove(m);
        const teile = {};
        klon.traverse((n) => {
            if ((n.isGroup || n.isBone) && n.name) teile[n.name] = n;
        });
        const f = (8 * AnazhRealm.PLAYER_KH) / 6;
        const wrap = new THREE.Group();
        wrap.scale.setScalar(f);
        wrap.position.y = -AnazhRealm.PLAYER_FOOT_OFFSET - f * AnazhRealm._ofenSohleY(t);
        wrap.add(klon);
        const wurzel = new THREE.Group();
        wurzel.add(wrap);
        const ruhe = {};
        for (const nm in teile)
            ruhe[nm] = {
                position: teile[nm].position.clone(),
                quaternion: teile[nm].quaternion.clone(),
                scale: teile[nm].scale.clone(),
            };
        wurzel.updateMatrixWorld(true);
        // DER SITZ DER VORLAGE (bewohner10, koerper `leibSitz` an IHRER Haut): die Höhe des Sitzes je Neigung und Beuge, gemessen
        // an der Hülle, die der Satz zeichnet — die Senke der Zeile, die sitzt, folgt aus ihr (`_bewohnerRaumStellen`)
        const knochen = {};
        t.root.traverse((n) => n.isBone && n.name && (knochen[n.name] = n));
        const joints = ["mensch", "hip1", "hip-1", "knee1", "knee-1"].map((n) => ({
            name: n,
            pos: [ruhe[n].position.x, n === "mensch" ? 0 : ruhe[n].position.y, ruhe[n].position.z],
            scale: ruhe[n].scale.toArray(),
        }));
        const sitzKipp = window.__koerperCore.leibSitz(t.root, { joints, root: "mensch" }, knochen);
        if (!sitzKipp)
            AnazhRealm._kernPflichtBruch("leib:die Vorlage der Menge trägt keine Höhe des Sitzes (leibSitz)");
        const v = new THREE.Vector3();
        const sitz = {
            hips: teile.mensch,
            legL: { hip: teile.hip1, knee: teile.knee1, ankle: teile.ankle1 },
            sitzKipp,
        };
        sitz.sitzMeter = Math.abs(teile.mensch.parent.getWorldScale(v).y);
        return (R.pose = { wurzel, teile, ruhe, sitz });
    }
    // DIE POSE EINES LEIBS AUF DER VORLAGE (w26-leib-raum, SMPL: dieselbe Pose θ, die Gelenke des Raums): je Knochen der Vorlage die
    // Winkel des gestellten Leibs `g` über seiner Ruhe (`_tierBaum.ruhe`; das Pose-Gesetz koerper `leibRigPose` ADDIERT sie) auf der Ruhe
    // der Vorlage — wo beide gleich ruhen, seine Drehung —, dazu der Schritt seiner Lage und das Maß seiner Skala (die Gelenke weichen quer
    // höchstens 21 mm ab: Schulter, Geschlecht). Bis hier galt die Drehung auch, wo der Arm nach seinem Bau anders ruht (`leibBauArme`): der
    // Pfarrer #16036 (1,2° anders) stand in sad 1,3° anders als sein Stand im Satz (gate:kreatur-takt bewohner, die Haltung).
    // DIE ABSPREIZUNG DER SCHULTER ist keine Summe über der Ruhe (a-haltung): die Pose nennt ihren Winkel vom Lot (`rig.armLot`), die
    // Ruhe ist der Boden — auf der Vorlage steht sie auf deren Ruhe. Bis hier trug die Vorlage den Winkel über der Ruhe des gestellten
    // Leibs: der Satz stand in joy und showcase 3,1° anders als der nahe Leib (gate:kreatur-takt bewohner an c42df2b0).
    _bewohnerRaumStellen(S, g) {
        const [P, tb] = [this._bewohnerRaumPose(S), g.userData._tierBaum];
        const [q, eR, eS] = this._bewohnerRaumQ || (this._bewohnerRaumQ = [new THREE.Quaternion(), new THREE.Euler(), new THREE.Euler()]); // prettier-ignore
        const rig = g.userData.rig;
        const lot = rig && rig.armLot && rig.armLot.length === 2 ? rig.armLot : null;
        // DER FALL DES UNTERARMS ZUM LOT ist keine Summe über der Ruhe (leib-ruhe 4): die Pose nennt je Seite ihre Mittelstellung
        // und was der Fall ihr an DIESEM Leib zulegte (`rig.ellbogenLot`, koerper `leibRigPose`) — auf der Vorlage steht der Fall
        // an deren Ruhe (`leibEllbogenLot`). Bis hier trug die Vorlage den Fall des gestellten Leibs: der Satz stand in showcase
        // 2,6° anders als der nahe Leib, sein neutraler Stand 19,2° (gate:kreatur-takt bewohner am Baum vor diesem Schnitt).
        const eLot = rig && rig.ellbogenLot && rig.ellbogenLot.length === 2 ? rig.ellbogenLot : null;
        for (const nm in P.teile) {
            const [d, r, s, sr] = [P.teile[nm], P.ruhe[nm], tb.teile[nm], tb.ruhe[nm]];
            if (!s || !sr) continue;
            if (Math.abs(r.quaternion.dot(sr.quaternion)) > 1 - 1e-9) d.quaternion.copy(r.quaternion).multiply(q.copy(sr.quaternion).invert().multiply(s.quaternion)); // prettier-ignore
            else d.rotation.set(eR.setFromQuaternion(r.quaternion, s.rotation.order).x + s.rotation.x - eS.setFromQuaternion(sr.quaternion, s.rotation.order).x, eR.y + s.rotation.y - eS.y, lot && s === rig.armL.shoulder ? Math.max(eR.z, lot[0]) : lot && s === rig.armR.shoulder ? Math.min(eR.z, lot[1]) : eR.z + s.rotation.z - eS.z, s.rotation.order); // prettier-ignore
            const si = !eLot ? -1 : s === rig.armL.elbow ? 0 : s === rig.armR.elbow ? 1 : -1;
            if (si >= 0) {
                const a = eLot[si].d;
                const v = window.__koerperCore.leibEllbogenLot(eR.setFromQuaternion(r.quaternion, s.rotation.order).z, eLot[si].py, si); // prettier-ignore
                const [dx, dz] = [(v ? v[0] : 0) - (a ? a[0] : 0), (v ? v[1] : 0) - (a ? a[1] : 0)];
                if (dx || dz) d.rotation.set(d.rotation.x + dx, d.rotation.y, d.rotation.z + dz, s.rotation.order);
            }
            d.position.copy(r.position).add(s.position).sub(sr.position);
            d.scale.copy(r.scale).multiply(s.scale).divide(sr.scale);
        }
        // DIE ZEILE, DIE SITZT (bewohner10, koerper `leibRigSitzLage`): Hüfte und Knie sind Winkel und reisen, die Senke ist eine
        // Länge — sie folgt aus dem Leib der Vorlage (ihre Beine, ihre Haut, `R.pose.sitz`) auf derselben Fläche. Bis hier trug der
        // Satz die Senke des Leibs, an dem er buk (ein kurzbeiniger: 1,58 statt 2,42 E) — am Markt Daetert saß die ferne Stufe
        // 0,24 m über der Bank, das Gesäß auf Höhe der Tischkante.
        if (rig && rig._sitzSenke > 0 && rig.sitzKipp) {
            const KC = window.__koerperCore;
            const [L, T] = [KC.leibRigSitzLage(rig, rig._kpmulT), Object.assign(P.sitz, { sitzAb: rig.sitzAb, sitzBodenM: rig.sitzBodenM })]; // prettier-ignore
            const LT = KC.leibRigSitzLage(T, rig._kpmulT);
            const w = L.senke > 0 ? rig._sitzSenke / L.senke : 0;
            P.teile.mensch.position.y += (L.senke - LT.senke) * w;
            for (const [h, k] of [
                ["hip1", "knee1"],
                ["hip-1", "knee-1"],
            ]) {
                P.teile[h].rotation.x -= (LT.huefte - L.huefte) * w;
                P.teile[k].rotation.x += (LT.knie - L.knie) * w;
            }
        }
        P.wurzel.updateMatrixWorld(true);
        return P;
    }

    // AN IHM WIRD GEBACKEN (w28-leib-im-ring): er hält seinen Leib, bis der Satz der Siedlung und die Glieder seiner Gattung
    // stehen (`_bewohnerGangBacken` gibt ihn frei) — der Ring nimmt ihn so lange nicht.
    _bewohnerBackt(S, b) {
        if (!b.backt) (S.backt || (S.backt = [])).push(b);
        b.backt = true;
        return b;
    }

    // DER GANG WIRD GEBACKEN (Lehre 14: schwere deterministische Arbeit im Takt, nie als Spitze): je Takt höchstens `je`
    // Phasen des Satzes der Siedlung (am ersten Leib, der nicht als Leib lebt: ein Leib der Nah-Wahl trägt seine eigene
    // Pose); ist er gebacken, lädt die Textur EINMAL neu und
    // er geht (`fertig`). DIE ZEILEN DER STÄNDE (stand-lebt): nach dem Gang die übrigen Zeilen jedes Stands über seinen Zyklus (die
    // erste stand ab der Geburt) — sind sie gebacken (`standFertig`, die Textur lädt noch einmal), liest jeder Bewohner die Zeile
    // seiner Uhr (`_bewohnerStandLage`). Liefert, ob der Satz eben fertig wurde (sein Gang oder seine Stände).
    _bewohnerGangBacken(S, je) {
        let fertig = false;
        // (w28-leib-im-ring: gebacken wird an einem Leib — der Erste, der frei ist, trägt ihn für das Backen, `backt`, und
        // gibt ihn zurück, sobald der Satz und die Glieder seiner Gattung stehen)
        const frei = () => {
            // (mittag-heiler: nie an einem, der seinen Leib für das Auge trägt — der Ring hält ihn wach, `_bewohnerRuhig`)
            const x = S.liste.find((x) => x.leib && !x.nah && !x.amSteuer && (x.backt || !x.leib.userData.rig));
            return x && this._bewohnerLeibAn(S, x) ? this._bewohnerBackt(S, x) : null;
        };
        if (S.backt && S.backt.length) {
            const echt = !(this.state.renderer && this.state.renderer._isHeadlessNull);
            const warm = (x) =>
                !echt || (this._trefferGliedNamen && this._trefferGliedNamen.has(x.leib.userData.gattung));
            S.backt = S.backt.filter((x) => {
                x.backt = !((!S.satz || (S.satz.fertig && S.satz.standFertig && !S.satz.neu)) && warm(x));
                // der Leib des Backens geht mit ihm (mittag-heiler): der Ruhende käme sonst erst in seinem Takt an den Ring
                if (!x.backt && !x.nah && !x.amSteuer) this._bewohnerLeibAb(x);
                return x.backt;
            });
        }
        // die Zeilen der Stände nach dem Gang, je Stand ohne seine erste (`standGebacken`: die nächste Zeile unter allen); → ob alle stehen
        const [N, H] = [window.__koerperCore.STAND.zeilen, AnazhRealm._bewohnerStandZahl()];
        const staende = (X, leib) => {
            if (!(X.standGebacken > 0)) X.standGebacken = 1;
            for (; je > 0 && X.standGebacken < H; X.standGebacken++) {
                if (X.standGebacken % N === 0) continue;
                this._bewohnerGangPose(leib, X, X.baender * X.n + X.standGebacken, S);
                je--;
            }
            return X.standGebacken >= H;
        };
        const Z = S.satz;
        // DER SATZ IST EIN GEDÄCHTNIS (platz4 9.12., Schlange A16; `BEWOHNER_GEDAECHTNIS.satz`): trifft ein Tausch ein Glied seiner Hülle
        // (sein Schlüssel `_bewohnerGedaechtnisSchluessel("satz")` steigt), backt der Takt jede Zeile neu HINTER dem stehenden Satz — `fertig`
        // bleibt, die Leute gehen weiter als Zeile auf der GPU, die Textur lädt EINMAL am Ende (`Z.neu`: der Schlüssel, auf den er backt,
        // und die nächste Zeile); ein Tausch mitten im Backen beginnt von vorn. Bis hier setzte `_bewohnerKoerperAlle` den Satz auf
        // ungebacken: jeder Gehende fiel aus der Zeile in den Stand der ersten Zeile, ≈ 500 Takte lang (Sprünge im Blick 80/min)
        if (Z && Z.fertig && Z.standFertig) {
            const s = this._bewohnerGedaechtnisSchluessel("satz");
            if (Z.schluessel === undefined) Z.schluessel = s; // (ein Satz von vor diesem Gesetz trägt den jetzigen)
            if (Z.schluessel !== s && !(Z.neu && Z.neu.schluessel === s))
                [Z.neu, Z.gaenge] = [{ schluessel: s, k: 0, t0: performance.now() }, null];
            const x = Z.neu && je > 0 ? frei() : null;
            if (x) {
                // (der Gang zuerst — jeder Gehende im Schirm liest ihn —, die Textur lädt, sobald er steht: der neue Körper geht nach
                // baender·n / gangJeTakt Takten; die Stände folgen, die Textur lädt am Ende noch einmal. Kennwert: `Z.neuMs`, Gang und alles)
                const [gang, alle] = [Z.baender * Z.n, Z.baender * Z.n + H];
                for (; je > 0 && Z.neu.k < alle; je--) this._bewohnerGangPose(x.leib, Z, Z.neu.k++, S);
                if (Z.neu.k >= gang && !Z.neu.gangMs)
                    [Z.tex.needsUpdate, Z.neu.gangMs] = [true, performance.now() - Z.neu.t0];
                if (Z.neu.k >= alle) {
                    Z.neuMs = { gang: Z.neu.gangMs, alle: performance.now() - Z.neu.t0 };
                    [Z.tex.needsUpdate, Z.schluessel, Z.neu, fertig] = [true, Z.neu.schluessel, null, true];
                }
            }
            return fertig;
        }
        const b = Z && !(Z.fertig && Z.standFertig) && je > 0 ? frei() : null;
        if (b) {
            for (; je > 0 && Z.gebacken < Z.baender * Z.n; je--) this._bewohnerGangPose(b.leib, Z, Z.gebacken++, S);
            if (!Z.fertig && Z.gebacken >= Z.baender * Z.n) {
                Z.tex.needsUpdate = true;
                Z.fertig = fertig = true;
            }
            if (Z.fertig && !Z.standFertig && staende(Z, b.leib)) {
                Z.tex.needsUpdate = true;
                Z.standFertig = fertig = true;
            }
        }
        return fertig;
    }

    // DIE MATRIZEN DES SATZES (nur, wenn sich eine Wahl oder Lage ändert — Lehre 25): dicht ([0, n) lebt) — im Auge (der Leib)
    // jeder Bewohner im Nah-Kreis, den die Nah-Wahl nicht trägt, im Wurf jeder im Nah-Kreis. Je Instanz Phase (`walkPhase` / 2π)
    // und Gewicht (`_gaitW`) seines Gangs — bis der Gang gebacken ist, der Stand — und die Zeilen seiner Palette (`satzZeilen`:
    // seine, darin sein Punkt im Leib-Raum, und die der Vorlage). Die Laufzeit-Marke `_satz` sagt jedem Leser, dass der Leib im
    // Satz gezeichnet wird. Jeder merkt seine Plätze (`satzOrt`: Wurf, Leib); wechselt keine Wahl, rückt der Takt nur die Bewegten
    // (`bewegt`) an ihren Plätzen — der Takt kostet die Gehenden, nie die Menge (mensch.K3: der Morgengang trägt das ganze Dorf).
    _bewohnerSatzSchreiben(S, bewegt = null) {
        const m4 = this._bewohnerM4 || (this._bewohnerM4 = new THREE.Matrix4());
        const v3 = this._bewohnerV3 || (this._bewohnerV3 = new THREE.Vector3());
        const o3 = this._bewohnerO3 || (this._bewohnerO3 = new THREE.Vector3());
        // je Art die Senke des Satzes: der Wurf, der Leib, der ferne Leib — in der Vorlage seines Schnitts (`raumI`: `leib`, `leib1`,
        // `_bewohnerSatz`); der Leib zeigt sich in der Stufe seines Abstands (`satzFern`, `_bewohnerSatzStufen`)
        const ARTEN = ["wurf", "leib", "fern"];
        const BW = AnazhRealm.BEWOHNER;
        const senke = (k, b) => k + (b.raumI || "");
        const Z = S.satz || null;
        // seine Matrix: Ort, Blick, seine Größe gegen die Vorlage (`raumSkala`) und Breite und Tiefe seines Genoms, wie sie die
        // Hüllen seines Leibs tragen (w28-gestalt) — die Sohle bleibt, wo die seines Leibs steht
        // (der Ursprung liegt PLAYER_FOOT_OFFSET × Skala über ihr, `_bewohnerStellen`)
        // DER WEG ALS ZEILE (`b.fp`, `_bewohnerWegAn`): wer als Funktion der Uhr geht, steht in der Mitte seines Stücks, das Gefälle
        // als Hub des ganzen Leibs (`aWegY`: ein Schritt längs des Stücks hebt ihn um sein Gefälle, nie eine Scherung), Phase am Abgang
        // DER ZUG DES BILDS (bewohner29; Schöpfer 7.12.: „leute in der ferne porten sich umher, deine fliessende bewegung mehr“): wer
        // nicht als Zeile geht, geht im Bild vom Ort, an dem es ihn zeigt (`gezeigt`), zum Ort seines Schritts der CPU in der Zeit
        // dieses Schritts (`b.schrittDt`) — dieselbe Algebra wie die Zeile (`aWeg`, `_wegS` im Stoff), koerper `leibZug` setzt
        // Tempo und Rangfolge (ungesehen sofort, gesehen höchstens 2,53 m/s); die Zeile beginnt am gezeigten Ort (`F.s0`). Bis hier
        // stand jeder an dem Ort, den sein letzter Schritt schrieb: den gesehenen Fernen setzt die Scheibe des Budgets auf Achten, und
        // der Satz zeigte jeden Schritt als Sprung — am Markt Daetert 4496 17,4 Uhr 200 Sprünge im Blick je Minute, 198 „gang lang“,
        // der größte 1,16 m in einem Bild (×11 Schritt). Band: Bohannon 1997 (n = 230): je Bild von 33 ms höchstens ≈ 0,07 m
        const KC = window.__koerperCore;
        const jetzt = this.state.spielZeit;
        const quer = this._bewohnerQ4 || (this._bewohnerQ4 = new THREE.Quaternion());
        const hoch = this._bewohnerHoch || (this._bewohnerHoch = new THREE.Vector3(0, 1, 0));
        const fuss = (g, b) => AnazhRealm.PLAYER_FOOT_OFFSET * (b.raumSkala - g.scale.y);
        const gezeigt = (g, b) => this._bewohnerGezeigt(b, jetzt);
        // (die Uhr des Bilds davor: zwischen ihm und diesem rückt ein Stand, den der Schritt der CPU versetzt — `lage`, der Nerv)
        const U = this._satzUhr || (this._satzUhr = { vor: jetzt, jetzt });
        if (U.jetzt !== jetzt) [U.vor, U.jetzt] = [U.jetzt, jetzt];
        const zugVon = (g, b) => {
            const [ex, ey, ez] = [g.position.x, g.position.y + fuss(g, b), g.position.z];
            const Q = b.bildZug;
            if (!b.zugFp && Q && Math.abs(Q.ex - ex) < 1e-3 && Math.abs(Q.ez - ez) < 1e-3 && Math.abs(Q.ey - ey) < 1e-2)
                return Q;
            const D = b.satzWar && Z && Z.weg && Z.fertig ? gezeigt(g, b) : null;
            b.lageWeg = !D ? "zug ohne bild" : b.sitzBox ? "zug sitz" : "zug";
            [b.zugFp, b.bildFp, b.bildZug] = [null, null, null];
            b.zugStand = { x: ex, y: ey, z: ez, ph: b.walkPhase || 0, t: jetzt };
            // EIN SITZENDER HAT KEINEN ZUG (bewohner31, Satz 8: Sitzen ist Geschichte — ein Ereignis mit Zeit, danach gilt die Haltung
            // aus dem Sitz): die 0,45 m auf die Bank sind keine Strecke — die Sohle steht im Bild sofort auf ihr, die Pose senkt die
            // Hüfte (`sitzAb`, `sitzBodenM`). Der letzte Schritt ZUM Sitz ist eine (platz5 9.12., Rot zuerst 6dcbdc6cec): der Zug geht
            // waagrecht vom gezeigten Ort an den Platz, in der Höhe der Bank (`gef` 0). Bis hier endete der Zug, sobald die Bank ihn
            // trug, und der Leib sprang um den Schritt der CPU an seinen Platz (Markt Debaunert 4496 nach dem kalten Laden: 5 Sprünge
            // „zug sitz“ in 13 min, bis 0,36 m in einem Bild — Bohannon 1997: ≤ 0,04 m je Bild); davor ging er als Zug vom Boden auf
            // die Bank (2–5 cm in 0,45 m Höhe) und behielt ihn, solange er saß
            if (!D) return null;
            const sitzt = !!b.sitzBox;
            const Zg = KC.leibZug(ex - D.x, ez - D.z, b.schrittDt || 1 / 30, b.gesehen !== false);
            if (Zg.sofort || !(Zg.L >= KC.LEIB_STETIG.epsM)) return ((b.lageWeg = Zg.sofort ? "zug sofort" : "zug kurz"), null); // prettier-ignore
            const kRad = !sitzt && b._gait && b.tempoBand > 0 ? b._gait.omega / b.tempoBand : 0;
            return (b.bildZug = { x0: D.x, y0: sitzt ? ey : D.y, z0: D.z, ux: Zg.ux, uz: Zg.uz, L: Zg.L, v: Zg.v, t0: jetzt, gef: sitzt ? 0 : (ey - D.y) / Zg.L, ph0: D.ph, kRad, ex, ey, ez }); // prettier-ignore
        };
        // die Zeile beginnt, wo das Bild ihn zeigt: liegt der gezeigte Ort auf ihrer Geraden hinter dem Abgang, reicht sie dorthin
        // zurück (`s0` ≤ 0) und geht dieselbe Uhr — der Ort der CPU bleibt der Abgang
        // — liegt er neben ihr (die Biegung: sein Zug lag noch auf dem Bein davor), geht das Bild vom gezeigten Ort zum Ende der Zeile
        // in ihrer Zeit (`b.bildFp`: der Zug trägt die Zeile, bis sie endet); bis hier sprang er an ihren Abgang (Markt Daetert
        // 4496 17,9 Uhr: 8 von 10 Sprüngen im Blick je Minute, 0,8 m in 134 m)
        const zeileVon = (g, b, F) => {
            if (b.zugFp === F || b.bildFp === F) return;
            const D = b.satzWar && b.gesehen !== false ? gezeigt(g, b) : null;
            let s0 = 0;
            b.bildFp = null;
            b.lageWeg = D ? "zeile abgang" : "zeile ohne bild";
            if (D) {
                const [dx, dz] = [D.x - F.x0, D.z - F.z0];
                // DIE UHR DES ABGANGS (platz8 9.12., B2 der Schlange): die Zeile geht ab ihrer Uhr `F.t0` — liest der Satz sie erst
                // Bilder nach ihrem Abgang, steht ihr Ort JETZT schon v · (jetzt − t0) hinter ihm; sie reicht um diesen Weg weiter
                // zurück, damit sie jetzt am gezeigten Ort steht (`gezeigt` und der Stoff rechnen dieselbe Gerade). Bis hier begann
                // sie zur Uhr ihres Abgangs am gezeigten Ort — der Leib sprang um den Weg, den die Uhr seither ging.
                const a = dx * F.ux + dz * F.uz - F.v * Math.max(0, jetzt - F.t0);
                if (
                    a <= 0 &&
                    Math.abs(dx * F.uz - dz * F.ux) < KC.LEIB_STETIG.epsM && // (leib1: neben der Geraden bis 0,1 m sprang er
                    // quer auf sie — der Nerv nannte am Markt 15 Sprünge „satz gang“ von 0,05 m; daneben trägt ihn der Zug)
                    -a <= KC.LEIB_STETIG.vMaxMS * KC.LEIB_STETIG.zugMaxS
                )
                    [s0, b.lageWeg] = [a, "zeile zurück"];
                else if (Math.hypot(dx, dz) >= KC.LEIB_STETIG.epsM) {
                    const [ex, ez] = [F.x0 + F.ux * F.L, F.z0 + F.uz * F.L];
                    const ey = F.y0 + F.gefaelle * F.L + fuss(g, b);
                    const Zg = KC.leibZug(ex - D.x, ez - D.z, Math.max(1e-3, F.t0 + F.L / F.v - jetzt), true);
                    if (!Zg.sofort && Zg.L >= KC.LEIB_STETIG.epsM) {
                        const kRad = F.kRad || 0;
                        b.bildZug = { x0: D.x, y0: D.y, z0: D.z, ux: Zg.ux, uz: Zg.uz, L: Zg.L, v: Zg.v, t0: jetzt, gef: (ey - D.y) / Zg.L, ph0: D.ph, kRad, ex, ey, ez }; // prettier-ignore
                        [b.bildFp, b.zugFp, b.zugStand, b.lageWeg] = [F, null, null, "zeile zug"];
                        this._satzBahnNerv(S, b, D.x, D.y, D.z, ex, ey, ez, "zeile zug");
                        return;
                    }
                }
            }
            F.s0 = s0; // (beginnt sie an ihrem Abgang fern vom gezeigten Ort, ist es ein Sprung: ihn nennt der Nerv in `lage`)
            [b.zugFp, b.bildZug, b.zugStand] = [F, null, null];
            const [x0, z0, y0] = [F.x0 + F.ux * s0, F.z0 + F.uz * s0, F.y0 + F.gefaelle * s0 + fuss(g, b)];
            const [ux, uz] = [F.x0 + F.ux * F.L, F.z0 + F.uz * F.L];
            this._satzBahnNerv(S, b, x0, y0, z0, ux, F.y0 + F.gefaelle * F.L + fuss(g, b), uz, b.lageWeg);
        };
        // DER NERV DES RISSES (bewohner31; Schöpfer 7.12.: „die haut zerreist und kein nerv feuert, schmerzt?“): wo der Satz die
        // Matrix eines Leibs SETZT, fragt er den Kern, ob sie seine Hülle hält (koerper `leibHuelleHaelt`: jede Zahl endlich, der
        // Kasten des Leibs — Höhe 1,7, Breite 0,5, Tiefe 0,3 in seinem Maß — höchstens 1,5× so hoch wie aufrecht); reißt sie, ist es
        // ein Bruch des Spiels im selben Bild (`_bruchMelden`, die Wunde) mit Leib, Ort, Haltung und dem Buch als Täter
        // DER NERV DER STETIGKEIT (leib1, koerper `leibStetig`): zeigte das Bild den Leib bis hier im Satz, steht er vor dem Setzen
        // dort, wo seine Funktion ihn JETZT zeigt (`gezeigt`, dieselbe Uhr: dt 0); zeigte es ihn als Nah-Leib, dort, wo er im Takt
        // davor stand — nach dem Setzen fragt der Nerv, ob der Satz ihn am selben Ort weiterzeichnet (`_leibStetigNerv`)
        // DER STAND HAT SEINE UHR (platz8 9.12., B2 der Schlange): zeigte der Satz ihn als Stand (`b.zugStand`: keine Funktion der
        // Uhr — der Satz backt noch, er sitzt, sein Zug war kürzer als `epsM`), rückt er mit dem Schritt der CPU um dessen Weg, und
        // das Bild sah ihn zuletzt im Bild davor: der Nerv misst den Weg gegen die Zeit seit dem Stand, höchstens seit dem Bild
        // davor (`U.vor`). Bis hier maß er ihn mit dt 0 — bei 13 Bildern je s ging ein Gehender je Bild 0,1 m und der Nerv nannte
        // jedes Bild einen Sprung (Markt Debaunert: wohnhaus#13 neun „Sprünge“ in 2 s, 0,09–0,16 m; FUND a851f43cba: 22)
        const lage = (g, b) => {
            const so = b.satzOrt;
            const imSatz = !!so && (so[1] >= 0 || so[2] >= 0) && !b.nah;
            const A = imSatz && b.bildWie ? gezeigt(g, b) : null;
            const standDt = A && A === b.zugStand && Number.isFinite(A.t) ? Math.max(0, Math.min(jetzt - A.t, jetzt - U.vor)) : 0; // prettier-ignore
            const m = lageM(g, b);
            if (imSatz) {
                const wieA = b.bildWie;
                b.bildWie = "satz"; // (ab hier zeigt ihn der Satz: `gezeigt` liest dessen Funktion)
                const D = gezeigt(g, b);
                if (A && D)
                    this._leibStetigNerv(S, b, A, D, wieA === "nah" ? jetzt - b.bildNah.t : standDt, wieA, "satz");
            }
            const grund = KC.leibHuelleHaelt(m.elements, 1.7, 0.5, 0.3);
            if (grund && b.riss !== grund) {
                const nm = AnazhRealm._bewohnerStaende()[Math.floor((b.standZeile || 0) / (KC.STAND.zeilen * KC.STAND.seiten))]; // prettier-ignore
                const R = S.riss || (S.riss = { wer: `#${b.nr} ${b.rolle} bei ${m.elements[12].toFixed(1)},${m.elements[14].toFixed(1)} (Haltung ${nm}${b.sitzBox ? ", auf der Bank" : ""}): ${grund}` }); // prettier-ignore
                this._bruchMelden(`LEUTE: ein Leib reißt im Satz von „${S.plan.name || S.key}“ — seine Matrix verlässt die Hülle; zuerst ${R.wer} · Täter: stamm/siedlung-menge.js (die Matrix des Satzes)`, new Error("riss")); // prettier-ignore
            }
            b.riss = grund;
            return m;
        };
        const lageM = (g, b) => {
            const F = Z && Z.weg && Z.fertig ? b.fp : null;
            const sz = b.raumSkala * b.tiefe;
            v3.set(b.raumSkala * b.breite, b.raumSkala, sz);
            if (F) zeileVon(g, b, F);
            if (F && b.bildFp !== F) {
                const h = ((F.s0 || 0) + F.L) / 2;
                m4.compose(
                    o3.set(F.x0 + F.ux * h, F.y0 + F.gefaelle * h + fuss(g, b), F.z0 + F.uz * h),
                    g.quaternion,
                    v3
                );
                return m4;
            }
            const Q = F ? b.bildZug : zugVon(g, b);
            if (!Q) {
                m4.compose(o3.set(g.position.x, g.position.y + fuss(g, b), g.position.z), g.quaternion, v3);
                return m4;
            }
            const h = Q.L / 2;
            const q = Q.L > 0.05 ? quer.setFromAxisAngle(hoch, Math.atan2(Q.ux, Q.uz)) : g.quaternion;
            m4.compose(o3.set(Q.x0 + Q.ux * h, Q.y0 + Q.gef * h, Q.z0 + Q.uz * h), q, v3);
            return m4;
        };
        // (der Stand: die Zeile seiner Uhr und der Anteil der nächsten, `_bewohnerStandLage` — stand-lebt)
        const setze = (k, i, b) => {
            const F0 = Z.weg && Z.fertig ? b.fp : null;
            const F = F0 && b.bildFp !== F0 ? F0 : null; // (die Zeile, die das Bild als Zug trägt, zeichnet der Zug)
            const Q = !F && Z.weg && Z.fertig ? b.bildZug : null;
            const s0 = F ? F.s0 || 0 : 0;
            // (wer als Funktion geht, trägt Stand und Gewicht seines Abgangs — seine Zeile bleibt bis zur Biegung Byte für Byte, wer
            // sie auch neu schreibt: am Markt Daetert wechselten 178 von 966 Zeilen im Stück, 133 nur an der Uhr des Stands)
            const st = F ? F.st || (F.st = this._bewohnerStandLage(b, Z, [0, 0, 0])) : this._bewohnerStandLage(b, Z);
            const sz = b.raumSkala * b.tiefe;
            AnazhRealm._gangSatzInstanz(
                Z[k],
                i,
                m4,
                Z.fertig ? b.gangBand || 0 : 0, // (das Band seines Gangs, `_bewohnerGang`: der Kranke)
                Z.fertig ? ((F ? F.ph0 + F.kRad * s0 : Q ? Q.ph0 : b.walkPhase) || 0) / (2 * Math.PI) : 0,
                Z.fertig ? (F ? F.w || (F.w = b._gaitW) : b._gaitW) || 0 : 0,
                b.satzZeilen,
                st[0],
                st[2],
                F
                    ? [
                          F.t0 - this._wegUhr().E,
                          F.v / sz,
                          (F.L - s0) / sz,
                          (F.kRad * sz) / (2 * Math.PI),
                          F.gefaelle * b.tiefe,
                      ]
                    : Q
                      ? [Q.t0 - this._wegUhr().E, Q.v / sz, Q.L / sz, (Q.kRad * sz) / (2 * Math.PI), Q.gef * b.tiefe]
                      : null
            );
        };
        if (bewegt) {
            if (!Z) return;
            const dran = new Set();
            for (const b of bewegt) {
                if (!b.satzOrt || !b.leib) continue;
                b.satzWar = b.satzOrt.some((i) => i >= 0);
                lage(b.leib, b);
                b.satzOrt.forEach((i, j) => {
                    if (i < 0) return;
                    setze(senke(ARTEN[j], b), i, b);
                    dran.add(Z[senke(ARTEN[j], b)]);
                });
            }
            for (const m of dran) AnazhRealm._gangSatzNeu(m);
            return;
        }
        // WAS DIE KAMERA NICHT SIEHT, KOSTET NICHTS (bewohner4, `_bewohnerSichtTakt`): im Auge steht nur, wen der Sicht-Leser sieht
        // (`b.gesehen`, ungeurteilt gilt er gesehen); sein Wurf, solange er gesehen wird oder im Ring der Leiber steht (sein Schatten
        // fällt dort ins Bild). Bis hier stand jeder draußen im Satz, ob hinter dem Haus oder im Rücken: am Markt Daetert 255 Leiber
        // gezeichnet, ≈ 50 im Bild (Meister-Welt 6.12.)
        // DER FESTE PLATZ (`_gangSatzOrte`): je Senke behält jeder seinen Platz, solange er in ihr steht — bis hier zählte ein Zähler
        // die Plätze dicht nach der Liste, und wer hinter einem stand, dessen Wahl wechselte, rückte auf einen fremden Platz (sein
        // Vektor des Bilds davor zeigte auf den Ort eines anderen: die Schliere hinter dem Leib)
        const wurfR2 = (this._randSchirm("leib") * (1 + BW.nahHyst + BW.ringHyst)) ** 2;
        const je = {};
        for (const b of S.liste) {
            const g = b.leib;
            if (!g) continue;
            g.userData._satz = !!b.kreis && !b.nah && !!Z;
            if (!Z && !S.satzFehlt && (S.satzFehlt = AnazhRealm.satzNerv(Z, b)))
                this._bruchMelden(`LEUTE OHNE SATZ: „${S.plan.name || S.key}“ — zuerst ${S.satzFehlt} · Täter: stamm/siedlung-bewohner.js (_bewohnerSatzLage)`); // prettier-ignore
            b.satzWar = !!(b.satzOrt && b.satzOrt.some((i) => i >= 0)); // (zeigte ihn das Bild bis hier — `gezeigt`)
            b.satzOrt = null;
            if (!b.kreis || !Z) {
                if (!b.nah) b.bildWie = null;
                continue;
            }
            b.satzOrt = ARTEN.map((k) => {
                if (k !== "wurf" && (b.nah || (k === "fern") !== !!b.satzFern)) return -1;
                if (b.gesehen === false && (k !== "wurf" || !((b.dA2 || 0) < wurfR2))) return -1;
                (je[senke(k, b)] || (je[senke(k, b)] = [])).push(b);
                return 0;
            });
            // (zeigt das Bild seinen Leib weder im Satz noch nah, ist seine nächste Lage frei — der Nerv vergisst die letzte)
            if (!b.nah && b.satzOrt[1] < 0 && b.satzOrt[2] < 0) b.bildWie = null;
        }
        if (!Z) return;
        for (const m of Z.senken) {
            const P = AnazhRealm._gangSatzOrte(m, [m], je[m.userData.teil] || []);
            for (const b of je[m.userData.teil] || []) {
                const i = P.ort.get(b);
                b.satzOrt[ARTEN.findIndex((k) => senke(k, b) === m.userData.teil)] = i;
                lage(b.leib, b); // (seine Matrix in `m4`, die `setze` liest)
                setze(m.userData.teil, i, b);
            }
            AnazhRealm._gangSatzZahl(m, P.n);
        }
    }

    // DIE STUFEN DES SATZES AM SCHIRM (Gebot 7, die Kosten am Schirm, nie an der Kopfzahl): je Bewohner im Satz die EINE Wahl
    // (`_stufeNachGrenzen`) an der Grenze des EINEN Gesetzes des Wechsels (`_wechselGesetz`: der Fehler der Zeile
    // LOD_SCHIRM.fehler.koerper.satz × die EINE Brennweite / LOD_SCHIRM.px, die Hysterese LOD_SCHIRM.hyst, je Schirm einmal
    // gerechnet) — jenseits zeigt der Leib die Stufe 3 (`satzFern`; 360 statt 1 700 Dreiecke). Liefert, ob einer die Stufe wechselte (der Satz schreibt dann neu,
    // `_bewohnerSatzSchreiben`). Bis hier zeigte der Satz jeden Bewohner in der Stufe 2, gleich wie fern: am Markt von stadt-voll
    // (Pose 838 58,2 452 → 857 56,8 449) zog die GPU-Wahl 358 Leiber × 1 700 Dreiecke.
    _bewohnerSatzStufen(S, auge) {
        const Z = S.satz;
        if (S.eingetreten && (!Z || !Z.fern || !auge)) S.eingetreten.length = 0;
        if (!Z || !Z.fern || !auge) return false;
        const z = this._schirm().hoehe,
            w = this._schirm().wahl;
        if (!Z.grenzen || Z.grenzenZeilen !== z || Z.grenzenWahl !== w) {
            const ab = AnazhRealm._wechselGesetz("koerper", 1, 1, z, "satz");
            Z.grenzen = { erste: 0, grenzen: [{ stufe: 1, ab, h: AnazhRealm.LOD_SCHIRM.hyst }] };
            Z.grenzenZeilen = z;
            Z.grenzenWahl = w;
        }
        // DIE STUFE FOLGT DER ÄNDERUNG (bewohner23, Gebot 7): stand das Auge (unter `SICHT.freiNeuM` seit dem letzten Gang über
        // alle) und blieben Grenzen und Liste, fragt sie nur die Köpfe des Takts — wer nicht im Takt geht, rührte sich nicht, seine
        // Ferne blieb binnen der Hysterese. Bis hier ging sie je Takt über die ganze Liste: am Markt Daetert 4496 7.12. 695 Köpfe
        // für ≈ 75 in der Blase, 0,3 ms je Bild
        const A = Z.stufenAuge;
        // DIE STUFE RECHNET NUR, WAS DER SCHIRM ZEIGT ODER WAS SICH ÄNDERTE (menge3 9.12., `AnazhRealm.imSchirmOderGeaendert`): im
        // Gang über alle (das Auge wanderte) steht nur, wen der Schirm zeigt — der Ungezeigte trägt im Satz nur seinen Wurf, den die
        // Stufe nicht wählt; er rechnet, wenn die Liste oder die Grenzen wechseln (das Ereignis) oder wenn er in den Schirm tritt
        // (`S.eingetreten`, `_bewohnerSichtTakt`: im Takt des Eintritts, vor dem Satz). Bis hier rechnete der Gang jeden im Kreis.
        const M = AnazhRealm;
        const E = Z.stufenEreignis || (Z.stufenEreignis = { t: 0 });
        const ereignis = !A || A.liste !== S.liste || A.grenzen !== Z.grenzen;
        if (ereignis) E.t++;
        const voll = ereignis || !S.koepfe || (A.x - auge.x) ** 2 + (A.y - auge.y) ** 2 + (A.z - auge.z) ** 2 > AnazhRealm.SICHT.freiNeuM ** 2; // prettier-ignore
        if (voll) Z.stufenAuge = { x: auge.x, y: auge.y, z: auge.z, liste: S.liste, grenzen: Z.grenzen };
        let anders = false;
        let [gerechnet, gezeigt] = [0, 0];
        const stufe = (b, imGang) => {
            const g = b.leib;
            if (!g || !b.kreis) return;
            const st = b.stufeStand || (b.stufeStand = { gerechnetT: -Infinity });
            if (imGang) {
                if (b.gesehen !== false) gezeigt++;
                if (!M.imSchirmOderGeaendert(st, b.gesehen, E)) return;
                gerechnet++;
            }
            st.gerechnetT = E.t;
            const d = Math.hypot(g.position.x - auge.x, g.position.y - auge.y, g.position.z - auge.z);
            const fern = AnazhRealm._stufeNachGrenzen(d, b.satzFern ? 1 : 0, Z.grenzen, b.raumSkala || 1) === 1;
            if (fern !== !!b.satzFern) {
                b.satzFern = fern;
                anders = true;
            }
        };
        // (die Köpfe des Takts rührten sich: ihre Änderung trägt sie; wer in den Schirm trat, ist das Ereignis seines Eintritts)
        if (voll) for (const b of S.liste) stufe(b, true);
        else for (const b of S.koepfe) stufe(b, false);
        for (const b of S.eingetreten || []) stufe(b, false);
        if (S.eingetreten) S.eingetreten.length = 0;
        // DER NERV DER RECHNUNG (die Ratsche, `AnazhRealm.rechnungNerv`): ein Gang ohne Ereignis, der mehr Ungezeigte rechnet als
        // das Band (Epic MaxTickedOffsreen 4), rechnet neben dem Schirm — ein Bruch im selben Bild, Täter dieses Buch
        const grund = voll && M.rechnungNerv(gerechnet, gezeigt, ereignis);
        S.rechnung = { gerechnet, gezeigt, voll, ereignis };
        if (grund) this._bruchMelden(`MENGE RECHNET NEBEN DEM SCHIRM: die Stufe des Satzes von „${S.plan.name || S.key}“ — ${grund} · Täter: stamm/siedlung-menge.js (_bewohnerSatzStufen)`); // prettier-ignore
        return anders;
    }

    // DER SICHT-LESER (bewohner4, Gebot 7 — die Kosten am Schirm, nie an der Kopfzahl): SIEHT DIE KAMERA DIESES DING? Ein Körper
    // (Fuß bei x, y, z, Höhe h) kostet Dreiecke und Aufrufe nur, wenn er im Kegel des Bilds steht (`_sichtKegel`: das Frustum der
    // Kamera, um `SICHT.drehRad` geweitet, und groß genug: seine
    // Höhe trägt am Schirm LOD_SCHIRM.px) und nicht verdeckt ist (`_sichtVerdeckt`: der Strahl vom Auge zu Kopf und Mitte geht durch
    // keine Box eines Baus im Blocker-Netz). Der Profi: Assassin's Creed Unity (Cournoyer, GDC 2015) zeichnet die Menge in drei
    // Stufen (bis 12 m, 12–40 m, darüber ≈ 2 000 Dreiecke) unter einem Haushalt von 300 000 Dreiecken; Haar & Aaltonen (SIGGRAPH
    // 2015) verwerfen jede Instanz vor dem Zug an Frustum und Verdeckung. Leser: die Menge der Bewohner (`_bewohnerSichtTakt`:
    // der Satz, die Nah-Wahl, der Kennwert `_bewohnerBlickStand` lesen DASSELBE Urteil `b.gesehen`); Kreaturen, Wagen und Möbel
    // fragen dieselbe Methode. Ohne Kamera (kein Bild) sieht er alles.
    _sieht(x, y, z, h) {
        const K = this._sichtStand();
        return !K || (this._sichtKegel(x, y, z, h, K) && !this._sichtVerdeckt(x, y, z, h, K));
    }
    // DER PREIS EINES LEIBS AM SCHIRM (bewohner6, Gebot 7 — der Preis zählt, was das Bild trägt): Dreiecke und Zeichen-Aufrufe der
    // Stufe, die seine Gelenk-Gestalt ZEIGT (`_gelenk.istFern`: nah oder grob; die andere liegt auf Ebene 0 und zeichnet nie), je
    // Hülle ihre Stoffe ein Aufruf — gemerkt je Stufe. Bis hier zählte er alle Hüllen beider Stufen (≈ 54 000), gezeichnet trug ein
    // naher Leib 8 Hüllen ≈ 40 000 (Markt Daetert 6.12., Ebenen-Probe nur der Leiber: je Leib 6 Aufrufe / 31 000 im Bild, der Rest
    // im Kegel verworfen). Wer noch keinen Leib trägt, kostet, was der letzte gebaute dieser Siedlung trug. → { dreiecke, aufrufe }
    _leibPreis(S, g) {
        const u = g.userData;
        if (!u.rig) return S.leibPreis || { dreiecke: 0, aufrufe: 0 };
        const gl = u._gelenk;
        const fern = !!(gl && gl.istFern);
        if (!u._preis || u._preis.fern !== fern) {
            const P = { fern, dreiecke: 0, aufrufe: 0 };
            const still = gl ? (fern ? gl.nah : gl.fern) : null; // (die Stufe, die nicht gezeigt wird)
            const unter = (n) => {
                for (let p = n; p && p !== g; p = p.parent) if (p === still) return true;
                return false;
            };
            g.traverse((n) => {
                const q = n.isMesh && n.visible && !(still && unter(n)) && n.geometry;
                if (!q) return;
                P.dreiecke += (q.index ? q.index.count : q.attributes.position ? q.attributes.position.count : 0) / 3;
                P.aufrufe += Array.isArray(n.material) ? n.material.length : 1;
            });
            P.dreiecke = Math.round(P.dreiecke);
            u._preis = S.leibPreis = P;
        }
        return u._preis;
    }
    // DER PREIS DES SATZES IM AUGE (bewohner6): je Senke des Auges (der Leib, der ferne Leib — nie der Wurf, er zeichnet nur auf der
    // Wurf-Ebene) ihre lebenden Instanzen × die Dreiecke ihrer Vorlage und ein Aufruf je belebter Senke — der Satz teilt den Haushalt
    // der Menge mit den Leibern (Cournoyer, GDC 2015: 300 000 Dreiecke für die GANZE Menge im Bild). → { dreiecke, aufrufe }
    _satzPreis(S) {
        const P = { dreiecke: 0, aufrufe: 0 };
        for (const m of (S.satz && S.satz.senken) || []) {
            if (!m.count || !m.visible || /^wurf/.test(m.userData.teil || "")) continue;
            const q = m.geometry;
            P.dreiecke += (m.count * (q.index ? q.index.count : q.attributes.position.count)) / 3;
            P.aufrufe++;
        }
        P.dreiecke = Math.round(P.dreiecke);
        return P;
    }
    // DIE MENGE IM BILD (bewohner6, der EINE Leser für Preis und Kennwert): der Satz im Auge und jeder Leib, der draußen gezeigt wird
    // und den die Kamera sieht (`b.gesehen`), mit dem Preis seiner Stufe (`_leibPreis`); `nurFahrer`: von den Leibern nur, wen der
    // Verkehr am Steuer zeigt (`_verkehrSitz` — der Anfang des Haushalts der Nah-Wahl, `_tickBewohner`).
    // → { dreiecke, aufrufe, leiber, leibAufrufe, leibDreiecke }
    _bewohnerMengePreis(S, nurFahrer = false) {
        const P = this._satzPreis(S);
        Object.assign(P, { leiber: 0, leibAufrufe: 0, leibDreiecke: 0 });
        for (const b of S.liste || []) {
            const g = b.leib;
            if (!g || !g.visible || !g.userData.rig || b.drinnen || b.gesehen === false) continue;
            if (nurFahrer && !b.amSteuer) continue;
            // (den Fahrer urteilt der Sicht-Takt nicht, `b.gesehen` bleibt offen: ihn fragt der EINE Sicht-Leser selbst)
            const h = 1.8 * (g.scale.y || 1);
            if (b.gesehen == null && !this._sieht(g.position.x, g.position.y - AnazhRealm.PLAYER_FOOT_OFFSET * (g.scale.y || 1), g.position.z, h)) continue; // prettier-ignore
            const p = this._leibPreis(S, g);
            P.leiber++;
            [P.leibAufrufe, P.leibDreiecke] = [P.leibAufrufe + p.aufrufe, P.leibDreiecke + p.dreiecke];
        }
        [P.dreiecke, P.aufrufe] = [P.dreiecke + P.leibDreiecke, P.aufrufe + P.leibAufrufe];
        return P;
    }
    // die Lage der Kamera dieses Bilds: ihr Frustum aus dem EINEN Bau (`_frustumVon`, dirigent-takt — die Kamera, wie sie STEHT,
    // in ihrem Koordinaten-System), das Auge, die Brennweite in Bildpunkten (die Zeilen des Schirms, `_schirm`) und die Generation
    // `gen` (neu, sobald Matrix oder Projektion wechseln)
    _sichtStand() {
        const cam = this.state.camera;
        if (!cam || !cam.matrixWorld || !cam.projectionMatrix || !this.state.renderer) return null;
        let K = this._sichtLage;
        if (!K) K = this._sichtLage = { e: new Float64Array(18).fill(NaN), pm: new THREE.Matrix4(), fr: null, kugel: new THREE.Sphere(), auge: new THREE.Vector3(), brenn: 0, gen: 0 }; // prettier-ignore
        K.fr = this._frustumVon(cam, true, K.fr || undefined, K.pm);
        const [m, p] = [cam.matrixWorld.elements, cam.projectionMatrix.elements];
        let neu = K.e[16] !== p[0] || K.e[17] !== p[5];
        for (let i = 0; i < 16 && !neu; i++) neu = K.e[i] !== m[i];
        if (!neu) return K;
        K.e.set(m);
        [K.e[16], K.e[17]] = [p[0], p[5]];
        K.auge.setFromMatrixPosition(cam.matrixWorld);
        K.brenn = (Math.abs(p[5]) * this._schirm().hoehe) / 2;
        K.gen++;
        return K;
    }
    // IM KEGEL UND GROSS GENUG (der billige Filter zuerst, Lehre 25): die Kugel um den Körper — um `SICHT.drehRad` je Meter Ferne
    // geweitet: wer sich zwischen zwei Takten ins Bild dreht, steht schon da — im Frustum, seine Höhe ≥ LOD_SCHIRM.px
    _sichtKegel(x, y, z, h, K) {
        K.kugel.center.set(x, y + h / 2, z);
        const d = K.auge.distanceTo(K.kugel.center);
        K.kugel.radius = h / 2 + d * AnazhRealm.SICHT.drehRad;
        if (!K.fr.intersectsSphere(K.kugel)) return false;
        return d <= h || (h * K.brenn) / d >= AnazhRealm.LOD_SCHIRM.px;
    }
    // FREI VOM AUGE (die Verdeckung, Haar & Aaltonen 2015 auf der CPU): je Probe (`SICHT.proben`: Anteile der Höhe — Kopf, Mitte)
    // der Strahl vom Auge längs des EINEN Blocker-Netzes (`_blockerLaengs`, die Zellen der Strecke — Amanatides & Woo 1987); eine
    // Box verdeckt, wenn der Strahl ihren Grundriss (achsparallel oder gedreht, `obb` wie `_boxAbstand2`) zwischen botY und topY
    // kreuzt. Wand ist nur der Bau (`_istNatur` nie: ein Stamm verdeckt keinen Menschen ganz; die Trittfläche `tritt` nie, der
    // fahrende Wagen nie); was am Ziel selbst steht (der letzte halbe Meter), auch nicht — Tisch und Bank, an denen er sitzt. Frei,
    // sobald eine Probe frei ist.
    // DER BODEN VERDECKT AUCH (Lloyd & Egbert 2002, Horizont-Verdeckung im Gelände: wer hinter dem Kamm steht, fällt, ehe ein Bau
    // gefragt wird): der Strahl vom Auge (E + t·(dx, dy, dz)) über das Gelände, ohne den ersten und den letzten halben Meter (Fuß
    // des Auges, Fuß des Ziels), als Marsch der Lücke (`AnazhRealm.sichtBoden`). Bis hier fragte die Sicht erst nur den Bau (an
    // der OMEN 29 von 29 Gesehenen hinter dem Boden), dann den Boden je 3 m an festen Stellen — ein Grat 0,55 m über dem Strahl
    // zwischen zwei Proben (26,5 m vor dem Auge) ließ den Leib dahinter „gezeigt“ stehen, das Bild zeigte ihn nicht.
    _sichtUeberBoden(E, dx, dy, dz, L) {
        if (typeof this.getTerrainHeightAt !== "function") return true;
        const aus = this._sichtBodenAus || (this._sichtBodenAus = { steil: 0, proben: 0 });
        const frei = AnazhRealm.sichtBoden(this, E, dx, dy, dz, L, AnazhRealm.SICHT, aus);
        const grund = !this._sichtBodenGemeldet && AnazhRealm.sichtBodenNerv(aus, AnazhRealm.SICHT);
        if (grund && (this._sichtBodenGemeldet = true)) this._bruchMelden(`SICHT ÜBER DEN BODEN: ${grund} bei (${E.x.toFixed(0)}, ${E.z.toFixed(0)}) · Täter: stamm/siedlung-menge.js (sichtBoden)`); // prettier-ignore
        return frei;
    }
    // DER BODEN ZUERST, AM HÖCHSTEN STRAHL (platz2 12.12., Lloyd & Egbert 2002): die Proben stehen vom Kopf abwärts (`SICHT.proben`
    // fallend), und der Boden ist monoton in der Höhe des Ziels — an jeder Stelle t liegt der tiefere Strahl unter dem höheren;
    // verdeckt der Kamm den Kopf, verdeckt er jede tiefere Probe: verborgen, ehe ein Bau gefragt ist (`_blockerLaengs` geht nie).
    // Bis hier ging jeder hinter dem Hang durch die Blocker-Zellen und zweimal über den Boden.
    // DER GRUND DER VERDECKUNG (platz2 12.12., A79b): null = frei, sonst „boden“ oder „bau“ — der Term des Leibs
    // (`AnazhRealm.bewohnerTerm`) trägt ihn, die Schau nennt ihn, der Zähler (`_bewohnerGesehen`) liest denselben Term.
    _sichtVerdeckt(x, y, z, h, K) {
        const E = K.auge;
        const [dx, dz] = [x - E.x, z - E.z];
        const L = Math.hypot(dx, dz);
        if (!(L > 0.5)) return null;
        const pr = AnazhRealm.SICHT.proben;
        if (!this._sichtUeberBoden(E, dx, y + pr[0] * h - E.y, dz, L)) return "boden";
        let weil = "boden";
        const kand = this._sichtKand || (this._sichtKand = []);
        const P = this._sichtP || (this._sichtP = { x: 0, z: 0 });
        [P.x, P.z] = [x, z];
        kand.length = 0;
        this._blockerLaengs(E, P, 0, 0, kand);
        const tEnde = 1 - 0.5 / L;
        for (let j = 0; j < pr.length; j++) {
            const dy = y + pr[j] * h - E.y;
            let frei = j === 0 || this._sichtUeberBoden(E, dx, dy, dz, L);
            for (let i = 0; frei && i < kand.length; i++) {
                const ent = kand[i];
                if (!ent.blockerAABBs || ent._verkehrFaehrt || this._istNatur(ent)) continue;
                for (const box of ent.blockerAABBs) {
                    if (box.tritt || !(box.topY > box.botY)) continue;
                    // die Strecke im Raum der Box (gedreht: ihre Achsen), dann die Platten in x und z (Kay & Kajiya 1986)
                    let [ox, oz, vx, vz, hx, hz] = [E.x, E.z, dx, dz, 0, 0];
                    const ob = box.obb;
                    if (ob) {
                        const [rx, rz] = [E.x - ob.cx, E.z - ob.cz];
                        [ox, oz, vx, vz, hx, hz] = [rx * ob.c - rz * ob.s, rx * ob.s + rz * ob.c, dx * ob.c - dz * ob.s, dx * ob.s + dz * ob.c, ob.hx, ob.hz]; // prettier-ignore
                    } else {
                        [hx, hz] = [(box.maxX - box.minX) / 2, (box.maxZ - box.minZ) / 2];
                        [ox, oz] = [E.x - (box.minX + box.maxX) / 2, E.z - (box.minZ + box.maxZ) / 2];
                    }
                    let [t0, t1] = [0, tEnde];
                    for (const [o, v, hh] of [
                        [ox, vx, hx],
                        [oz, vz, hz],
                    ]) {
                        if (Math.abs(v) < 1e-9) {
                            if (Math.abs(o) > hh) t0 = Infinity;
                            continue;
                        }
                        const [ta, tb] = [(-hh - o) / v, (hh - o) / v];
                        [t0, t1] = [Math.max(t0, Math.min(ta, tb)), Math.min(t1, Math.max(ta, tb))];
                    }
                    if (!(t0 <= t1)) continue;
                    const [ya, yb] = [E.y + dy * t0, E.y + dy * t1];
                    if (Math.max(ya, yb) >= box.botY && Math.min(ya, yb) <= box.topY) {
                        [frei, weil] = [false, "bau"];
                        break;
                    }
                }
            }
            if (frei) return null;
        }
        return weil;
    }
    // DIE SICHT DER MENGE JE TAKT (bewohner4, der Leser `_sieht` für jeden Leib draußen): Kegel und Größe je Takt für jeden (Mikro-
    // sekunden), die Verdeckung in Raten (`SICHT.freiMs` je Takt, mindestens ein Strahl) — neu gefragt, wer im Kegel steht und noch
    // kein Urteil trägt oder dessen Auge oder Leib seit seinem Urteil mehr als `SICHT.freiNeuM` wanderte; bis dahin gilt sein
    // letztes, und wer noch keins trägt, gilt als gesehen (nie fehlt ein Mensch im Bild). Das Urteil `b.gesehen` lesen der Satz
    // (`_bewohnerSatzSchreiben`: im Auge nur, wer gesehen wird), die Nah-Wahl und der Kennwert. → wechselte eins (der Satz neu)?
    // DIE SICHT FOLGT DER ÄNDERUNG (bewohner19, die Blase — Gebot 7): steht der Kegel (`K.gen`) und blieb kein Urteil offen, fragt
    // sie nur die Köpfe des Takts (wer ruht, rührte sich nicht, sein Urteil gilt); dreht er sich, fragt sie jeden. Wer jenseits der
    // Blase ruht (`ruht` „fern“), ist die Funktion seiner Uhr — ihn fragt sie erst, wenn das Radar ihn weckt. Bis hier ging sie
    // je Takt über die ganze Liste: am Markt Daetert 695 Köpfe für 243 im Kreis.
    // DER REST WARTET IN SEINER REIHE (bewohner23, Gebot 7): riss die Frist, trägt der nächste Takt die noch offenen Köpfe weiter
    // (`S.sichtRest`, die Ältesten vorn) und fragt daneben nur die Köpfe des Takts — die übrigen rührten sich nicht, ihr Urteil
    // und ihr Platz in der Reihe gelten, solange der Kegel steht. Bis hier ging jeder Takt nach einem Riss wieder über die ganze
    // Liste und sortierte jeden Offenen neu: am Markt Daetert 4496 7.12. riss die Frist fast jeden Takt, 695 Köpfe je Takt
    _bewohnerSichtTakt(S) {
        const K = this._sichtStand();
        const [F, fuss, kopf] = [AnazhRealm.SICHT, AnazhRealm.PLAYER_FOOT_OFFSET, AnazhRealm.BEWOHNER.kopfM];
        // (das Gesetz gehört in den Schlüssel des Urteils, Satz 8: ein getauschtes Buch urteilt im ersten Takt neu)
        const voll = !K || S.sichtGen !== K.gen || S.sichtListe !== S.liste || !S.koepfe || S.sichtGesetz !== F;
        [S.sichtGen, S.sichtListe, S.sichtGesetz] = [K && K.gen, S.liste, F];
        const L = voll ? S.liste : S.koepfe;
        const rest = !voll && S.sichtOffen && S.sichtRest ? S.sichtRest : null;
        const takt = (S.sichtTakt = (S.sichtTakt | 0) + 1);
        if (rest) for (const b of L) b.sichtTakt = takt; // (wer im Takt geht, urteilt unten neu — nie doppelt in der Reihe)
        let anders = false;
        const offen = rest ? rest.filter((b) => b.sichtTakt !== takt && b.leib && b.kreis && b.ruht !== "fern") : [];
        const alt0 = offen.length; // (die Reihe des Rests ist schon nach Alter geordnet)
        for (const b of L) {
            const g = b.leib;
            if (!g || !b.kreis || b.ruht === "fern") continue;
            const s = g.scale.y || 1;
            const [x, y, z] = [g.position.x, g.position.y - fuss * s, g.position.z];
            const kegel = !K || this._sichtKegel(x, y, z, kopf * s, K);
            let ja = kegel;
            if (ja && K) {
                // DAS FENSTER DER RATE VERLÄNGERT NUR GEDÄCHTNIS (platz2 A79b, Satz 8): wer ohne Urteil in den Kegel tritt oder
                // dessen Urteil an einem anderen Ort gefällt wurde (Auge oder Leib jenseits `freiAltM`: der Sprung, die Reise, die
                // Ankunft), wird in DIESEM Bild gefragt — nur ein Urteil von nebenan wartet in der Reihe. Bis hier galt das alte
                // Urteil, bis die Rate kam, und wer keins trug, galt als gesehen: OMEN 12.12. reise Pelfmuon 12 Uhr, im ersten Bild
                // 0 Leute, gestanden (13 s) 11 — der Zähler zählte am Hang 3–5, das Bild zeigte keinen.
                const V = b.sichtFrei;
                const wie = AnazhRealm.sichtUrteil(V, x, z, K.auge, F);
                if (wie === "leer") ja = this._sichtUrteilen(b, x, y, z, kopf * s, K, F);
                else {
                    if (wie === "alt") offen.push(b);
                    const grund = AnazhRealm.sichtGedaechtnisNerv(V, x, z, K.auge, F);
                    if (grund && !S.sichtNervGemeldet && (S.sichtNervGemeldet = true)) this._bruchMelden(`SICHT: „${S.plan.name || S.key}“ #${b.nr} — ${grund} · Täter: stamm/siedlung-menge.js (_bewohnerSichtTakt)`); // prettier-ignore
                    ja = V.frei;
                }
            }
            b.sichtWeil = ja ? null : !kegel ? "blick" : (b.sichtFrei && b.sichtFrei.weil) || "blick";
            if (ja !== b.gesehen) anders = this._sichtTritt(S, b, ja);
            else if (ja && b.ableitStand !== S.ableitStand) this._bewohnerAbleitEintritt(S, b); // (aus dem Haus in den Schirm)
        }
        [S.sichtOffen, S.sichtRest] = [false, null];
        if (!offen.length) return anders;
        // die Ältesten zuerst (wer nie geurteilt wurde vor allen), unter der Frist der Rate; der Rest steht vorn, die neuen dahinter
        const alter = (a, c) => (a.sichtFrei ? a.sichtFrei.gen : -1) - (c.sichtFrei ? c.sichtFrei.gen : -1);
        if (!alt0) offen.sort(alter);
        else if (offen.length > alt0) offen.splice(alt0, offen.length - alt0, ...offen.slice(alt0).sort(alter));
        // EINE Frist je Bild für alle Siedlungen (`sichtRate`, Epic BudgetMs): jede Siedlung trägt mindestens einen Strahl
        const T = this._bauFristBuch;
        const R = AnazhRealm.sichtRate(this._sichtRateBuch || (this._sichtRateBuch = {}), T ? T.nr : NaN, performance.now(), F.freiMs); // prettier-ignore
        let i = 0;
        for (; i < offen.length; i++) {
            const spaet = performance.now() >= R.bis;
            if (spaet && i > 0) break;
            if (spaet) R.nach++;
            const b = offen[i];
            const g = b.leib;
            const s = g.scale.y || 1;
            const frei = this._sichtUrteilen(b, g.position.x, g.position.y - fuss * s, g.position.z, kopf * s, K, F);
            b.sichtWeil = frei ? null : b.sichtFrei.weil;
            if (frei !== b.gesehen) anders = this._sichtTritt(S, b, frei);
        }
        S.sichtOffen = i < offen.length; // (die Frist riss: der nächste Takt trägt den Rest weiter)
        if (S.sichtOffen) S.sichtRest = offen.slice(i);
        const grund = AnazhRealm.sichtRateNerv(R);
        if (grund && !R.gemeldet) {
            R.gemeldet = true;
            this._bruchMelden(`SICHT ÜBER DER FRIST: die Verdeckung von „${S.plan.name || S.key}“ — ${grund} · Täter: stamm/siedlung-menge.js (_bewohnerSichtTakt)`); // prettier-ignore
        }
        return anders;
    }
    // DAS URTEIL EINES LEIBS (`_bewohnerSichtTakt`): die Verdeckung (`_sichtVerdeckt`) an seinem Ort, gemerkt mit ihrem Schlüssel
    // (Ort, Auge, Takt des Kegels, Gesetz) in `b.sichtFrei` → frei, und ihr Grund (`weil`: „boden“ · „bau“)
    _sichtUrteilen(b, x, y, z, h, K, F) {
        const weil = this._sichtVerdeckt(x, y, z, h, K);
        const frei = !weil;
        const V = b.sichtFrei || (b.sichtFrei = { auge: new THREE.Vector3() });
        [V.x, V.z, V.frei, V.weil, V.gen, V.gesetz] = [x, z, frei, weil, K.gen, F];
        V.auge.copy(K.auge);
        return frei;
    }
    // DAS URTEIL DES SCHIRMS WECHSELT (`_bewohnerSichtTakt`): wer aus dem Ungezeigten in den Schirm tritt, ist ein Ereignis — die
    // Stufe des Satzes rechnet ihn in diesem Takt (`S.eingetreten`, `_bewohnerSatzStufen`). → true (eine Wahl wechselte)
    // Ein Gerufener des Zugs, den der Takt außer dem Schirm nicht fragte (`zugSprung`, `_zugTakt`), steht im Takt seines Eintritts an
    // seinem Platz der Stunde (`_zugStellen`) — bevor der Satz ihn zum ersten Mal zeigt.
    _sichtTritt(S, b, ja) {
        if (b.gesehen === false && ja !== false) {
            (S.eingetreten || (S.eingetreten = [])).push(b);
            const Z = S.zug;
            if (b.zugSprung && !b.ankunft && Z && Z.ereignis && Z.ereignis.marsch) this._zugStellen(S, Z, b);
            this._bewohnerAbleitEintritt(S, b); // der Satz eines Kopfs vor dem Tausch des Körper-Buchs leitet bei seinem Eintritt ab (A16)
        }
        b.gesehen = ja;
        return true;
    }
    // DER NERV DER ZELLE (leib1; Schöpfer 8.12. 20:15: „einen passiven nerv integrieren, damit wir nicht rückschritte haben, wie eine
    // ratsche, aber passiv, nichts kostend“): wo der Wirt die Lage eines Leibs SETZT — der Satz (`lage` in `_bewohnerSatzSchreiben`:
    // Zug, Zeile, Stand) und der Nah-Leib (`_tickBewohner`, je Takt) —, fragt er koerper `leibStetig` mit dem Ort, den das Bild
    // zuvor zeigte (`A`, Darstellung `wieA`), und dem, den es jetzt zeigt (`D`, `wieD`), nach dt Sekunden; O(1), still bis zum Bruch.
    // Reißt die Lage vor einem Auge (`_sieht` am alten ODER neuen Ort, am Schirm ≥ `LEIB_STETIG.pxFehler`), meldet `_bruchMelden`
    // im selben Bild Leib, Ort, Darstellung vorher → nachher, Weg in m und den Zweig, der ihn stellte (`versatzWer`) — und dieselbe
    // Zeile „Versatz“ der Antwort jedes Tauschs zählt ihn (`S.versatz`). Bis hier zählte ein eigener Rufer (`_bewohnerVersatz`) nur
    // den Wechsel, den der Zug des Satzes selbst „sofort“ nannte: der Sprung beim Eintritt in die Nah-Wahl und beim Austritt fiel
    // ungezählt — „Sprünge im Blick 0/min“, während der Schöpfer die Leute am Rand der Nähe springen sah.
    // DIE HINDERNISSE AM ORT (menge2, B2 der Schlange: die Hindernisse sind DIESELBEN Körper, die Boden und Siedlung schon tragen —
    // keine zweite Liste): um (P.x, P.z) binnen `r` der Spieler (`_bewohnerSpieler`, der Leib mit Vorrang) und jede Box des EINEN
    // Blocker-Netzes (`_blockerLaengs`), die koerper `gangSperre` vom Boden an sperren lässt (die Bank der Tafel) und die den Leib
    // in seiner Höhe trifft (Sohle `y` bis Scheitel `h`). `b` (frei): wessen Platz an einer Tafel in einem Sitz derselben Hülle
    // liegt (`orte.*.sitz`), dem ist diese Bank kein Hindernis — er kommt in ihr an, sitzt in ihr, steht aus ihr auf.
    // → [{ art: "spieler" | "bank", abstandM, ent }] (gemerkt im Feld des Wirts: der Ruf kostet keinen Müll)
    // DIE BAHN STATT DES PUNKTS (platz7 11.12., B2 der Schlange; Mononen 2009 Recast/Detour: der Weg fragt die Kante, nie den Punkt
    // je Bild): `Q` (frei) ist das Ende einer Strecke P → Q — die Bahn eines Leibs im Satz, gefragt EINMAL, wenn sie gesetzt wird.
    // Bis hier fragte nur der Nah-Leib seinen Punkt je Takt; der ferne Leib ging ungefragt durch die Bank.
    _hindernisseAus(P, r, y, h, b = null, Q = P) {
        const aus = this._hindernisseFeld || (this._hindernisseFeld = []);
        aus.length = 0;
        const SP = this._bewohnerSpieler;
        // (der Spieler nur am Punkt: er steht nicht still, eine Bahn fragt nur die Bänke — ihn fragt der Nah-Leib je Takt)
        if (Q === P && SP && SP.leib && SP.leib !== (b && b.leib)) {
            const d = Math.hypot(SP.leib.position.x - P.x, SP.leib.position.z - P.z);
            if (d < 2 * r) aus.push({ art: "spieler", abstandM: d, ent: null });
        }
        const KC = window.__koerperCore;
        const kand = this._hindernisseKand || (this._hindernisseKand = []);
        kand.length = 0;
        this._blockerLaengs(P, Q, r, 0, kand);
        let plaetze = null; // (die eigenen Sitze erst, wenn eine Bank nah ist — die Bahn ohne Bank kostet keinen Müll)
        for (const ent of kand) {
            const boxen = ent.blockerAABBs;
            if (!boxen) continue;
            let best = Infinity;
            for (const box of boxen) {
                if (KC.gangSperre(box, AnazhRealm.PLAYER_STEP_UP) !== 0 || box.botY > y + h || box.topY < y + 0.05)
                    continue;
                best = Math.min(best, Math.sqrt(this._streckeBoxAbstand2(box, P.x, P.z, Q.x, Q.z)));
            }
            if (!(best < r)) continue;
            plaetze = plaetze || (b && b.orte ? Object.values(b.orte).filter((q) => q && q.sitz === true) : []);
            const eigen = plaetze.some((q) => boxen.some((s) => s.sitz === true && this._streckeBoxAbstand2(s, q.x, q.z, q.x, q.z) < 1e-12)); // prettier-ignore
            if (!eigen) aus.push({ art: "bank", abstandM: best, ent });
        }
        return aus;
    }
    // DER NERV DES LEIBS IN EINEM KÖRPER (menge2, koerper `leibDurchdringt`; die Ratsche der Zelle): wo der Wirt die Lage des Nah-Leibs
    // SETZT (`_tickBewohner`, nach dem Nerv der Stetigkeit), fragt er die Hindernisse am Ort (`_hindernisseAus`) — steht die Mitte eines
    // Gehenden näher als die halbe Körper-Tiefe (Fruin 1971) an einer Bank oder näher als zwei an der Mitte des Spielers, meldet
    // `_bruchMelden` im selben Bild Siedlung, Art, Leib, Abstand und Ort; `S.durchdrungen` zählt je Art (die Zeile des Tauschs).
    // Wer sitzt oder drinnen ist, ist kein Gehender.
    _leibInKoerperNerv(S, b, P) {
        if (b.drinnen || b.sitzBox) return;
        const C = window.__koerperCore;
        const F = C.LEIB_IN_KOERPER;
        const sk = (b.leib && b.leib.scale.y) || 1;
        const y = P.y - AnazhRealm.PLAYER_FOOT_OFFSET * sk;
        const H = this._hindernisseAus(P, 2 * F.tiefeM, y, AnazhRealm.BEWOHNER.kopfM * sk, b);
        // DER GÄNGER IN DER KAMERA (platz8, menge-core `gaengerAbstand` — dieselbe Funktion liest jede Art mit ihrer Länge, das Pferd
        // wie der Mensch): steckt das Auge des Bilds in der Hülle eines Gehenden (seine Höhe von der Sohle bis zum Scheitel), zeigt der
        // Schirm sein Inneres — ein Bruch im selben Bild, gezählt als Art „kamera“
        const cam = this.state.camera;
        if (cam && cam.position.y >= y && cam.position.y <= y + AnazhRealm.BEWOHNER.kopfM * sk) {
            const MG = AnazhRealm.Gesetz("menge:GAENGER");
            const d = AnazhRealm.Gesetz("menge:gaengerAbstand")(cam.position.x, cam.position.z, P.x, P.z, 0, 0, 0, MG.mensch, MG.augeM); // prettier-ignore
            if (d < 0) H.push({ art: "kamera", abstandM: d, ent: null });
        }
        for (const o of H) {
            const U = o.art === "kamera" ? { grenze: 0 } : C.leibDurchdringt(o.abstandM, o.art === "spieler");
            if (!U) continue;
            const Z = S.durchdrungen || (S.durchdrungen = { bank: 0, spieler: 0, kamera: 0, erst: new Map() });
            Z[o.art] = (Z[o.art] || 0) + 1;
            if (!Z.erst.has(o.art)) Z.erst.set(o.art, `#${b.nr} ${b.rolle} ${o.abstandM.toFixed(2)} m (Grenze ${U.grenze.toFixed(2)}) bei ${P.x.toFixed(1)},${P.z.toFixed(1)}`); // prettier-ignore
            this._bruchMelden(`LEIB IN KÖRPER: ein Gehender steht in ${o.art === "spieler" ? "dem Spieler" : o.art === "kamera" ? "der Kamera" : "einer Bank"} („${S.plan.name || S.key}“) — koerper leibDurchdringt; zuerst ${Z.erst.get(o.art)} · Täter: stamm/siedlung-bewohner.js (_bewohnerWand, _bewohnerAusweichen)`); // prettier-ignore
        }
    }
    // DER NERV DER BAHN (platz7 11.12., B2 der Schlange: „Menschen gehen nicht durch Bänke“; Fruin 1971: Körper-Tiefe 0,46 m, die
    // Grenze ist ihre Hälfte, koerper `leibDurchdringt`; Mononen 2009 Recast/Detour: die Strecke fragt die Kante): der Satz zeichnet
    // den fernen Leib als Funktion der Uhr längs einer GERADEN — der Zeile (`b.zugFp`) oder des Zugs des Bilds (`b.bildZug`). Wo er
    // sie SETZT, fragt diese Funktion EINMAL die Bänke längs ihrer Kapsel (`_hindernisseAus` mit dem Ende `Q`): still, solange die
    // Bahn neben jeder Bank geht; schneidet sie eine, meldet `_bruchMelden` im selben Bild Zweig, Leib, Abstand und Ort, und
    // `S.durchdrungen` zählt „bahn“. Bis hier fragte nur der Nah-Leib seinen Punkt je Takt — die Bahn des fernen ging ungefragt;
    // `S.bahnen` zählt die gefragten (Soll: jede gesetzte).
    _satzBahnNerv(S, b, x0, y0, z0, x1, y1, z1, wie) {
        if (b.drinnen) return null;
        const C = window.__koerperCore;
        const sk = (b.leib && b.leib.scale.y) || 1;
        const P = this._bahnP || (this._bahnP = { x: 0, z: 0 });
        const Q = this._bahnQ || (this._bahnQ = { x: 0, z: 0 });
        [P.x, P.z, Q.x, Q.z] = [x0, z0, x1, z1];
        const y = Math.min(y0, y1) - AnazhRealm.PLAYER_FOOT_OFFSET * sk;
        const h = AnazhRealm.BEWOHNER.kopfM * sk + Math.abs(y1 - y0);
        const H = this._hindernisseAus(P, 2 * C.LEIB_IN_KOERPER.tiefeM, y, h, b, Q);
        S.bahnen = (S.bahnen || 0) + 1;
        for (const o of H) {
            const U = C.leibDurchdringt(o.abstandM, false);
            if (!U) continue;
            const Z = S.durchdrungen || (S.durchdrungen = { bank: 0, spieler: 0, kamera: 0, erst: new Map() });
            Z.bahn = (Z.bahn || 0) + 1;
            if (!Z.erst.has("bahn")) Z.erst.set("bahn", `#${b.nr} ${b.rolle} ${wie} ${o.abstandM.toFixed(2)} m (Grenze ${U.grenze.toFixed(2)}) ${x0.toFixed(1)},${z0.toFixed(1)} → ${x1.toFixed(1)},${z1.toFixed(1)}`); // prettier-ignore
            this._bruchMelden(`LEIB IN KÖRPER: eine Bahn des Satzes geht durch eine Bank („${S.plan.name || S.key}“) — koerper leibDurchdringt; zuerst ${Z.erst.get("bahn")} · Täter: stamm/siedlung-menge.js (_bewohnerSatzSchreiben ${wie})`); // prettier-ignore
            return U;
        }
        return null;
    }
    _leibStetigNerv(S, b, A, D, dt, wieA, wieD) {
        const C = window.__koerperCore;
        const BW = AnazhRealm.BEWOHNER;
        const t = this.state.spielZeit || 0;
        const V = S.versatz || (S.versatz = { eimer: [], spruenge: [] });
        if (!V.erst) V.erst = new Map(); // (die erste Tat je Zweig)
        const wer = (b.versatzWer || "sonst") + (wieD === "satz" && b.lageWeg ? " · " + b.lageWeg : "");
        b.versatzWer = null;
        const v = Math.max(b.tempo || 0, b.tempoJetzt || 0, C.LEIB_STETIG.vMinMS) * (1 + BW.aufholen);
        const U = C.leibStetig(A, D, dt, Math.min(v, C.LEIB_STETIG.vMaxMS));
        if (!U) return;
        const e = V.eimer.length && t - V.eimer[V.eimer.length - 1].t0 < 10 ? V.eimer[V.eimer.length - 1] : null;
        const E = e || (V.eimer.push({ t0: t, m: 0, vielfach: 0, wer: null }), V.eimer[V.eimer.length - 1]);
        while (V.eimer.length && t - V.eimer[0].t0 > 60) V.eimer.shift();
        while (V.spruenge.length && t - V.spruenge[0].t > 60) V.spruenge.shift();
        const zweig = wieA === wieD ? `${wieD} ${wer}` : `${wieA}→${wieD} ${wer}`;
        if (U.vielfach > E.vielfach) [E.m, E.vielfach, E.wer] = [U.m, U.vielfach, zweig];
        const K = b.gesehen !== false ? this._sichtStand() : null;
        if (!K) return;
        const sk = b.leib.scale.y || 1;
        const [y, h] = [b.leib.position.y - AnazhRealm.PLAYER_FOOT_OFFSET * sk, BW.kopfM * sk];
        const d = Math.max(
            0.1,
            Math.min(Math.hypot(D.x - K.auge.x, D.z - K.auge.z), Math.hypot(A.x - K.auge.x, A.z - K.auge.z))
        );
        const px = (U.m * K.brenn) / d;
        if (!(px >= C.LEIB_STETIG.pxFehler) || !(this._sieht(A.x, y, A.z, h) || this._sieht(D.x, y, D.z, h))) return;
        V.spruenge.push({ t, m: U.m, px, d, wer: zweig, nr: b.nr, rolle: b.rolle });
        V.n = (V.n || 0) + 1; // (seit dem Laden der Siedlung: die Zahl, die vorher ↔ nachher vergleicht, über die Minute hinaus)
        if (V.spruenge.length > 200) V.spruenge.shift();
        // (der Text ist der Schlüssel des Buchs: je Siedlung und Zweig EINE Zeile, die erste Tat nennt ihn — die Wiederholung zählt)
        if (!V.erst.has(zweig)) V.erst.set(zweig, `#${b.nr} ${b.rolle} ${U.m.toFixed(2)} m (erlaubt ${U.erlaubt.toFixed(2)}) in ${dt.toFixed(3)} s, ${Math.round(px)} px in ${Math.round(d)} m, bei ${D.x.toFixed(1)},${D.z.toFixed(1)}`); // prettier-ignore
        this._bruchMelden(`LEUTE: ein Leib springt im Bild von „${S.plan.name || S.key}“ (${zweig}) — die Lage bricht koerper leibStetig; zuerst ${V.erst.get(zweig)} · Täter: stamm/siedlung-menge.js · stamm/siedlung-bewohner.js (der Ort, der die Lage setzt)`); // prettier-ignore
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_siedlung_menge]);

// ===== ATLAS · Siedlung/menge — Außen-Konstanten =====
// DIE SICHT (`_sieht`, bewohner4): `drehRad` weitet die Kugel je Meter Ferne (≈ 7°: die Drehung eines Takts bei schnellem Blick),
// `proben` die Anteile der Körperhöhe, an denen der Strahl fragt (Mitte, Kopf), `freiNeuM` so weit wandern Auge oder Leib, bis
// die Verdeckung neu fragt, `freiMs` die Frist der Verdeckung je BILD über alle Siedlungen (platz2 12.12.; bis hier je Takt und
// Siedlung 0,6 ms: am Hang bei Tag 0,87 ms je Bild), `proben` fallend (der Kopf zuerst: der Boden ist monoton, `_sichtVerdeckt`)
// Band: Epic, Animation Budget Allocator (UE5, 2022): a.Budget.BudgetMs 1,0 ms je Bild für alle Agenten, nicht je Gruppe.
// `freiAltM` (platz2 A79b): bis so weit trägt ein Urteil als Gedächtnis (die Rate fragt es neu); jenseits ist es leer und der Takt
// fragt im selben Bild — zwei Schritte des Laufs (2 × 1 m): das Auge, das weiter kam, steht an einem anderen Ort (der Sprung).
// Band: Nielsen 1993 (0,1 s gilt als sofort — wer neu im Blick ist, steht im Bild, in dem er es wurde).
// `bodenSteig` (platz2 A79b, platz3 A79b) die Schranke der Steigung des Geländes (2,7 m/m = 70°: am Heim-Ort der Meister-Welt 12.12. stieg es 2,48–2,67 m/m zwischen zwei Proben, an der OMEN 1,43), `bodenMinM` der kürzeste Schritt des Marschs,
// `bodenProben` seine Decke je Strahl (`sichtBoden`). Band: Hart 1996, Sphere Tracing — Schritt = Lücke / Lipschitz-Schranke.
// `bodenFeinM` (platz3 A79b) der feinste Rücktritt, wo die Lücken zweier Proben unter der gemessenen Steigung nicht überlappen.
AnazhRealm.SICHT = Object.freeze({ drehRad: 0.12, proben: Object.freeze([0.92, 0.5]), freiNeuM: 0.5, freiAltM: 2, freiMs: 0.45, bodenSteig: 2.7, bodenMinM: 0.5, bodenFeinM: 0.0625, bodenProben: 64 }); // prettier-ignore
// DER STRAHL ÜBER DEN BODEN ALS MARSCH DER LÜCKE (rein, platz2 A79b; Hart 1996, Sphere Tracing: wer λ-Lipschitz ist, ändert sich
// binnen Δ um höchstens λ·Δ): `H` trägt `getTerrainHeightAt`, `E` das Auge, (dx, dy, dz) der Strahl bis zum Ziel, `L` seine Länge
// in der Ebene, `F` das Gesetz (SICHT). Die Lücke g = Strahl − Boden ändert sich je Meter um höchstens λ + |dy|/L — der nächste
// Schritt ist g / dieser Schranke (mindestens `bodenMinM`, höchstens `bodenProben` Proben), vom ersten bis zum letzten halben
// Meter. DIE SCHRANKE JE ABSCHNITT (platz3 A79b; Galin, Guérin, Paris, Peytavie 2020, Segment Tracing, CGF 39(2) 545–554: die
// Lipschitz-Schranke gilt je Abschnitt des Strahls, nicht global): λ ist die steilste Steigung, die der Strahl bisher maß
// (mindestens `bodenSteig`); überlappen die Lücken zweier Proben nicht (g₁ + g₂ < λ·Δ: dazwischen kann der Boden den Strahl
// kreuzen), tritt der Marsch zurück — bis `bodenFeinM` —, außer der Schritt war von der Decke erzwungen und der Boden nicht steiler
// als λ (`aus.weit`). Bleibt ein Schritt unbelegt, auf dem der Boden steiler als λ stieg, zählt `aus.offen` ihn. `aus` (frei)
// nimmt die steilste gemessene Steigung (`steil`), Proben, Rücktritte (`rueck`), `offen` und `weit`. → true (frei) · false
AnazhRealm.sichtBoden = function (H, E, dx, dy, dz, L, F, aus) {
    const q = Math.abs(dy) / L;
    const ende = Math.max(0.5, L - 0.5);
    let [s, n, hv, sv, gv, lam, zw] = [Math.min(0.5, L / 2), 0, 0, 0, 0, F.bodenSteig, false];
    if (aus) [aus.steil, aus.proben, aus.rueck, aus.offen, aus.weit] = [0, 0, 0, 0, 0];
    for (;;) {
        const t = s / L;
        const hh = H.getTerrainHeightAt(E.x + dx * t, E.z + dz * t);
        n++;
        if (aus) aus.proben = n;
        const g = E.y + dy * t - hh;
        if (g < 0) return false;
        if (n > 1 && s > sv) {
            const [d, sig] = [s - sv, Math.abs(hh - hv) / (s - sv)];
            if (aus && sig > aus.steil) aus.steil = sig;
            const steiler = sig > lam;
            lam = Math.max(lam, sig);
            if (gv + g < (lam + q) * d) {
                if ((steiler || !zw) && d > F.bodenFeinM * 1.001 && n < F.bodenProben) {
                    s = sv + Math.max(F.bodenFeinM, Math.min(d / 2, gv / (lam + q)));
                    zw = F.bodenFeinM > gv / (lam + q);
                    if (aus) aus.rueck++;
                    continue;
                }
                if (aus) aus[steiler ? "offen" : "weit"]++;
            }
        }
        if (s >= ende) return true;
        if (n >= F.bodenProben) {
            if (aus) aus.weit++;
            return true;
        }
        [hv, sv, gv] = [hh, s, g];
        const [frei, zwang] = [Math.max(F.bodenMinM, g / (lam + q)), (ende - s) / Math.max(1, F.bodenProben - n)];
        zw = zwang > frei;
        s = Math.min(ende, s + Math.max(frei, zwang));
    }
};
// DER NERV DES MARSCHS (die Ratsche, O(1) auf den Proben, die der Strahl ohnehin nahm; platz3 A79b): ein steiler Boden allein ist
// kein Bruch — der Rücktritt belegt den Schritt, solange die Lücken überlappen. Er feuert, wo ein Schritt unbelegt blieb: am
// feinsten Rücktritt (`bodenFeinM`) oder an der Decke überlappen die Lücken unter einer Steigung über λ noch nicht — dort kann
// ein Grat übersprungen sein. Die Decke allein (`weit`, der Boden nicht steiler als λ) ist Budget, kein Bruch.
AnazhRealm.sichtBodenNerv = function (aus, F) {
    if (!aus || !(aus.offen > 0)) return null;
    return `${aus.offen} Schritt(e) des Strahls über den Boden blieben unbelegt (steilste Probe ${aus.steil.toFixed(2)} m/m über der Schranke ${F.bodenSteig} m/m, ${aus.proben} Proben, ${aus.rueck} Rücktritte bis ${F.bodenFeinM} m; Galin 2020: Schranke je Abschnitt, g₁ + g₂ ≥ λ·Δ) — ein Grat kann übersprungen sein`; // prettier-ignore
};
// DER TERM EINES BEWOHNERS (rein, platz2 A79b): was die Welt mit ihm im Bild tut — der Zähler (`_bewohnerGesehen`) zählt
// „gezeigt“, die Schau (`schau --ziel leib`) nennt denselben Term: ungeboren (kein Leib) · drinnen · fern (außer dem Kreis der
// Leiber) · gezeigt · verdeckt Boden · verdeckt Bau (`b.sichtWeil` aus `_sichtVerdeckt`) · ausser Blick (außer dem Kegel)
AnazhRealm.bewohnerTerm = function (b) {
    if (!b || !b.leib) return "ungeboren";
    if (b.drinnen) return "drinnen";
    if (!b.kreis) return "fern";
    if (b.gesehen !== false) return "gezeigt";
    return b.sichtWeil === "boden" ? "verdeckt Boden" : b.sichtWeil === "bau" ? "verdeckt Bau" : "ausser Blick";
};
// der Beweis (rein): `B`/`N`/`T` eine fremde Fassung (der Mutant: die alten festen Proben je 3 m, ein tauber Nerv) — leer = hält
AnazhRealm.sichtBodenSelbsttest = function (
    B = AnazhRealm.sichtBoden,
    N = AnazhRealm.sichtBodenNerv,
    T = AnazhRealm.bewohnerTerm
) {
    const bruch = [];
    const fall = (ja, text) => ja || bruch.push(text);
    const F = AnazhRealm.SICHT;
    const E = { x: 0, y: 1.6, z: 0 };
    // der Grat der OMEN (12.12.): 26,5 m vor dem Auge 0,55 m über dem Strahl zum Kopf 40 m fern, 1,1 m breit
    const grat = { getTerrainHeightAt: (x) => Math.max(0, 2.126 - Math.abs(x - 26.5)) };
    const eben = { getTerrainHeightAt: () => 0 };
    const aus = { steil: 0, proben: 0 };
    fall(B(grat, E, 40, -0.036, 0, 40, F, aus) === false, "sichtBoden: der Grat zwischen zwei Proben verdeckt nicht");
    fall(B(eben, E, 40, -0.036, 0, 40, F) === true, "sichtBoden: ebener Boden verdeckt");
    fall(B(eben, E, 200, 0, 0, 200, F, aus) === true && aus.proben <= F.bodenProben, "sichtBoden: der Strahl über 200 m Ebene nimmt mehr Proben als seine Decke"); // prettier-ignore
    // der Hang am Heim-Platz (13.12.: 2,48–2,67 m/m an 6 −8): steiler als die Schranke, die Lücken überlappen — belegt, der Nerv schweigt
    const hang = { getTerrainHeightAt: (x) => (x < 10 ? 0 : -2.6 * (x - 10)) };
    const ah = {};
    fall(B(hang, E, 40, 0, 0, 40, F, ah) === true && N(ah, F) === null, "sichtBodenNerv: ein belegter Hang über der Schranke feuert"); // prettier-ignore
    // der Grat über einer Senke (2,6 m/m unter der Schranke, 0,46 m über dem Strahl breit): der belegte Schritt findet ihn an
    // jedem Ort 21…30 m (37 von 37), der Schritt nach fester Schranke 1,5 m/m an 6 von 37
    const kante = { getTerrainHeightAt: (x) => Math.max(-6, 2.2 - 2.6 * Math.abs(x - 23)) };
    fall(B(kante, E, 40, 0, 0, 40, F) === false, "sichtBoden: die steile Kante hinter der Senke verdeckt nicht");
    fall(N({ offen: 1, steil: 3, proben: 9, rueck: 2 }, F) !== null, "sichtBodenNerv: ein unbelegter Schritt schweigt"); // prettier-ignore
    fall(N({ offen: 0, steil: 3, proben: 9, rueck: 2 }, F) === null, "sichtBodenNerv: ein belegter Strahl feuert"); // prettier-ignore
    // die Kuppe (AASHTO 2011, Haltesichtweite: Auge 1,08 m, Ziel 0,60 m über der Fahrbahn): Parabel y = −c·(x − 60)² über 120 m —
    // bei c = 2,6e-4 ragt sie 0,11 m über die Sichtlinie (verdeckt), bei c = 2,0e-4 bleibt sie 0,10 m darunter (frei)
    const kuppe = (c) => ({ getTerrainHeightAt: (x) => -c * (x - 60) ** 2 });
    const ak = (c) => ({ x: 0, y: 1.08 - c * 3600, z: 0 });
    fall(B(kuppe(2.6e-4), ak(2.6e-4), 120, -0.48, 0, 120, F) === false, "sichtBoden: die Kuppe 0,11 m über der Sichtlinie (Ziel 0,60 m) verdeckt nicht"); // prettier-ignore
    fall(B(kuppe(2.0e-4), ak(2.0e-4), 120, -0.48, 0, 120, F) === true, "sichtBoden: die Kuppe 0,10 m unter der Sichtlinie (Ziel 0,60 m) verdeckt"); // prettier-ignore
    const L = {};
    fall(T({}) === "ungeboren" && T({ leib: L, drinnen: true }) === "drinnen", "bewohnerTerm: ungeboren · drinnen");
    fall(T({ leib: L, kreis: false }) === "fern" && T({ leib: L, kreis: true }) === "gezeigt", "bewohnerTerm: fern · gezeigt"); // prettier-ignore
    fall(
        T({ leib: L, kreis: true, gesehen: false, sichtWeil: "boden" }) === "verdeckt Boden",
        "bewohnerTerm: verdeckt Boden"
    );
    fall(
        T({ leib: L, kreis: true, gesehen: false, sichtWeil: "bau" }) === "verdeckt Bau",
        "bewohnerTerm: verdeckt Bau"
    );
    fall(
        T({ leib: L, kreis: true, gesehen: false, sichtWeil: "blick" }) === "ausser Blick",
        "bewohnerTerm: ausser Blick"
    );
    return bruch;
};
// DAS URTEIL IST GEDÄCHTNIS, NIE GESCHICHTE (rein, platz2 A79b; DENKWEISE Satz 8): `V` das Urteil eines Leibs (`x`, `z`, `auge`,
// `gesetz`), (`x`, `z`) sein Ort jetzt, `auge` das Auge jetzt, `F` das Gesetz (SICHT) → "frisch" (es gilt) · "alt" (es gilt als
// Gedächtnis, bis die Rate neu fragt: Auge oder Leib wanderten über `freiNeuM`) · "leer" (keins, ein anderes Gesetz, oder sein
// Schlüssel liegt jenseits `freiAltM`: der Takt fragt im selben Bild)
AnazhRealm.sichtUrteil = function (V, x, z, auge, F) {
    if (!V || V.gesetz !== F || !V.auge) return "leer";
    const m = Math.max(
        Math.hypot(V.x - x, V.z - z),
        Math.hypot(V.auge.x - auge.x, V.auge.y - auge.y, V.auge.z - auge.z)
    );
    return !(m <= F.freiAltM) ? "leer" : m > F.freiNeuM ? "alt" : "frisch";
};
// DER NERV DES GEDÄCHTNISSES (die Ratsche, O(1)): wo der Takt ein Urteil als Gedächtnis liest (`ja = V.frei`), lag sein Schlüssel
// binnen `freiAltM` — sonst stand ein Leib nach einem Sprung unter dem Urteil eines anderen Orts im Bild (null: hält)
AnazhRealm.sichtGedaechtnisNerv = function (V, x, z, auge, F) {
    const leib = V ? Math.hypot(V.x - x, V.z - z) : NaN;
    const blick = V && V.auge ? Math.hypot(V.auge.x - auge.x, V.auge.y - auge.y, V.auge.z - auge.z) : NaN;
    if (Math.max(leib, blick) <= F.freiAltM) return null;
    return `ein Urteil der Verdeckung gilt als Gedächtnis jenseits seines Orts: Leib ${leib.toFixed(1)} m, Auge ${blick.toFixed(1)} m seit ihm (Schwelle freiAltM ${F.freiAltM} m, Nielsen 1993)`; // prettier-ignore
};
// der Beweis (rein): `U`/`N` eine fremde Fassung (der Mutant: die alte Rate `() => "alt"`, ein tauber Nerv `() => null`) — leer = hält
AnazhRealm.sichtUrteilSelbsttest = function (U = AnazhRealm.sichtUrteil, N = AnazhRealm.sichtGedaechtnisNerv) {
    const bruch = [];
    const fall = (ja, text) => ja || bruch.push(text);
    const F = AnazhRealm.SICHT;
    const V = { x: 10, z: 0, auge: { x: 0, y: 1.6, z: 0 }, gesetz: F, frei: false };
    fall(U(null, 10, 0, V.auge, F) === "leer", "sichtUrteil: wer kein Urteil trägt, gilt ohne Frage");
    fall(U(V, 10, 0, V.auge, F) === "frisch", "sichtUrteil: das Urteil am selben Ort gilt nicht");
    fall(U(V, 11, 0, V.auge, F) === "alt", "sichtUrteil: 1 m Weg des Leibs fragt nicht neu in der Reihe");
    fall(
        U(V, 10, 0, { x: 0, y: 1.6, z: 124 }, F) === "leer",
        "sichtUrteil: nach dem Sprung des Auges (124 m) gilt das alte Urteil"
    );
    fall(
        U(Object.assign({}, V, { gesetz: {} }), 10, 0, V.auge, F) === "leer",
        "sichtUrteil: ein getauschtes Gesetz trägt das alte Urteil"
    );
    fall(
        N(V, 10, 0, { x: 0, y: 1.6, z: 124 }, F) !== null,
        "sichtGedaechtnisNerv: das Urteil eines anderen Orts als Gedächtnis schweigt"
    );
    fall(N(V, 11, 0, V.auge, F) === null, "sichtGedaechtnisNerv: ein Urteil von nebenan feuert");
    return bruch;
};
// DIE RATE DER SICHT JE BILD (rein): `R` das Buch, `bild` die Nummer des Takts (`_bauFristBuch.nr`; NaN: jeder Ruf seine Frist),
// `jetzt` ms — ein neues Bild setzt die Frist `bis` und leert die Zähler (`nach`: Strahlen nach der Frist, `siedlungen`: wer fragte)
AnazhRealm.sichtRate = function (R, bild, jetzt, fristMs) {
    if (!(R.bild === bild)) [R.bild, R.bis, R.nach, R.siedlungen, R.gemeldet] = [bild, jetzt + fristMs, 0, 0, false];
    R.siedlungen++;
    return R;
};
// DER NERV DER RATE (die Ratsche): nach der Frist trägt jede Siedlung höchstens ihren EINEN Strahl — mehr heißt, eine Siedlung
// ging an der Frist des Bilds vorbei (null: hält)
AnazhRealm.sichtRateNerv = function (R) {
    if (!(R.nach > R.siedlungen)) return null;
    return `${R.nach} Strahlen nach der Frist in ${R.siedlungen} Siedlungen eines Bilds — mehr als einer je Siedlung (Epic BudgetMs)`;
};
// der Beweis (rein): `Q`/`N` eine fremde Fassung (der Mutant: die alte Frist je Siedlung `(R, b, j, f) => ({ bis: j + f, … })`,
// ein tauber Nerv `() => null`) — leer = sie hält
AnazhRealm.sichtRateSelbsttest = function (Q = AnazhRealm.sichtRate, N = AnazhRealm.sichtRateNerv) {
    const bruch = [];
    const fall = (ja, text) => ja || bruch.push(text);
    const R = {};
    const a = Q(R, 7, 100, 0.45).bis;
    fall(Q(R, 7, 105, 0.45).bis === a, "sichtRate: die zweite Siedlung desselben Bilds trägt eine eigene Frist");
    fall(R.siedlungen === 2, "sichtRate: zählt die Siedlungen des Bilds nicht");
    fall(Q(R, 8, 120, 0.45).bis === 120.45 && R.siedlungen === 1, "sichtRate: das neue Bild setzt die Frist nicht neu");
    fall(Q({}, NaN, 5, 1).bis === 6 && Q(Object.assign({}, R, { bild: NaN }), NaN, 9, 1).bis === 10, "sichtRate: ohne Takt-Nummer gilt keine eigene Frist je Ruf"); // prettier-ignore
    fall(N({ nach: 2, siedlungen: 2 }) === null, "sichtRateNerv: ein Strahl je Siedlung feuert");
    fall(N({ nach: 3, siedlungen: 2 }) !== null, "sichtRateNerv: der dritte Strahl nach der Frist schweigt");
    return bruch;
};
// DIE RECHNUNG FOLGT SCHIRM UND ÄNDERUNG (menge3 9.12., D9 Ankunft/Bild; DENKWEISE Satz 8, Gebot 7): ein Agent der Menge (ein Leib
// des Satzes, ein Gerufener des Zugs) steht im Takt nur, wenn der Schirm ihn zeigt (`schirm` nicht false — ungeurteilt gilt er
// gezeigt) oder wenn sich seit seiner letzten Rechnung etwas änderte: an ihm (`agent.t`, seine Geschichte) oder an der Welt
// (`ereignis.t`: Liste, Grenzen, Aufbruch, Sprung der Uhr). Sonst ist er f(Saat, Ort, t), gerechnet erst beim Eintritt in den
// Schirm. `agent.gerechnetT` die Stelle seiner letzten Rechnung auf derselben Uhr. Rein; die Statik des Stamms, weil der Tausch
// eines Kerns die Leute neu baut (Vorversuch: menge-core getauscht → Bildzeit 8,4 → 66,9 ms, Selbst-Rückzug).
// Band: Epic, Animation Budget Allocator (UE5, 2022): a.Budget.BudgetMs 1,0 ms, a.Budget.MaxTickedOffsreen 4 je Bild.
AnazhRealm.RECHNUNG = Object.freeze({ ungesehenMax: 4 });
AnazhRealm.imSchirmOderGeaendert = function (agent, schirm, ereignis) {
    if (schirm !== false) return true;
    const zahl = (x) => (Number.isFinite(x) ? x : -Infinity);
    const war = zahl(agent && agent.gerechnetT);
    return !(war >= Math.max(zahl(agent && agent.t), zahl(ereignis && ereignis.t)));
};
// DER NERV DER RECHNUNG (die Ratsche): je Gang ohne Ereignis die gerechneten Agenten gegen die gezeigten — wer mehr als
// `ungesehenMax` Ungezeigte rechnet, rechnet neben dem Schirm (null: hält)
AnazhRealm.rechnungNerv = function (gerechnet, gezeigt, mitEreignis, R = AnazhRealm.RECHNUNG) {
    if (mitEreignis || !(gerechnet - gezeigt > R.ungesehenMax)) return null;
    return `${gerechnet} gerechnet, ${gezeigt} im Schirm — ${gerechnet - gezeigt} Ungezeigte über ${R.ungesehenMax} (Epic MaxTickedOffsreen)`;
};
// der Beweis (rein): `F`/`N` eine fremde Fassung (der Mutant: der alte volle Gang `() => true`, ein tauber Nerv `() => null`) —
// leer = sie hält
AnazhRealm.rechnungSelbsttest = function (F = AnazhRealm.imSchirmOderGeaendert, N = AnazhRealm.rechnungNerv) {
    const bruch = [];
    const fall = (ja, text) => ja || bruch.push(text);
    fall(F({ gerechnetT: 5 }, true, { t: 0 }), "imSchirmOderGeaendert: der Gezeigte rechnet nicht");
    fall(F({ gerechnetT: 5 }, undefined, { t: 0 }), "imSchirmOderGeaendert: der Ungeurteilte rechnet nicht");
    fall(!F({ gerechnetT: 5, t: 3 }, false, { t: 4 }), "imSchirmOderGeaendert: der Ungezeigte ohne Änderung rechnet");
    fall(
        F({ gerechnetT: 5, t: 6 }, false, { t: 0 }),
        "imSchirmOderGeaendert: der Ungezeigte mit eigener Änderung rechnet nicht"
    );
    fall(
        F({ gerechnetT: 5 }, false, { t: 7 }),
        "imSchirmOderGeaendert: das Ereignis der Welt rechnet den Ungezeigten nicht"
    );
    fall(F({}, false, { t: 0 }), "imSchirmOderGeaendert: der nie Gerechnete rechnet nicht");
    fall(N(10, 6, false) === null, "rechnungNerv: 4 Ungezeigte feuern");
    fall(N(11, 6, false) !== null, "rechnungNerv: 5 Ungezeigte schweigen");
    fall(N(40, 6, true) === null, "rechnungNerv: der Gang des Ereignisses feuert");
    return bruch;
};
// DER SATZ IST EINE FUNKTION SEINER LEIBER (ankunft2 10.12., A17 Rot an der OMEN, D5 Gemeinschaft): sein Träger ist der erste
// Leib der Liste, dessen Gestalt ihr Maß trägt — gibt es ihn, steht der Satz im selben Takt (`_bewohnerSatzLage`), sonst null.
// Bis hier lag er nur bei Geburt und Körper-Tausch: Daetert trug 671 Leiber mit Maß und den Satz null, 15 Gesehene ohne Leib.
// Band: arXiv 2510.20558 (2025, CC BY 4.0): die Menge trägt auf jeder der fünf Abstandsstufen D0–D4 EINE Darstellung, keine ohne.
AnazhRealm.satzTraeger = function (liste, gestalten) {
    for (const b of liste || []) if (b && b.leib && gestalten[b.gestalt] && gestalten[b.gestalt].mass) return b;
    return null;
};
// DER NERV DES SATZES (die Ratsche): wo der Satz die Marke `_satz` eines Leibs SETZT, steht er im Kreis jenseits der Nah-Wahl
// und der Satz fehlt — ein Gesehener ohne Darstellung (null: hält)
AnazhRealm.satzNerv = function (satz, b) {
    if (satz || !b || !b.leib || !b.kreis || b.nah) return null;
    return `#${b.nr} ${b.rolle} im Kreis jenseits der Nah-Wahl, der Satz ist ${satz}`;
};
// der Beweis (rein): `T`/`N` eine fremde Fassung (der Mutant: der Träger nur bei der Geburt `() => null`, ein tauber Nerv) — leer = hält
AnazhRealm.satzSelbsttest = function (T = AnazhRealm.satzTraeger, N = AnazhRealm.satzNerv) {
    const bruch = [];
    const fall = (ja, text) => ja || bruch.push(text);
    const G = [{ mass: null }, { mass: { beinL: 0.9 } }];
    const a = { leib: {}, gestalt: 0 };
    const b = { leib: {}, gestalt: 1, kreis: true, nah: false, nr: 7, rolle: "bauer" };
    fall(T([a, b], G) === b, "satzTraeger: der Leib mit Maß trägt den Satz nicht");
    fall(T([a, { gestalt: 1 }], G) === null, "satzTraeger: ein Kopf ohne Leib trägt den Satz");
    fall(N(null, b) !== null, "satzNerv: der Gesehene ohne Satz schweigt");
    fall(N({}, b) === null, "satzNerv: der Gesehene im Satz feuert");
    fall(N(null, { ...b, nah: true }) === null, "satzNerv: der Nahe (sein Rig zeichnet) feuert");
    return bruch;
};
// der Beweis des Nervs der Bahn (platz7 11.12.): `A` die laufende Welt, die Bank eine Box 1,6 × 0,5 m — die Bahn quer durch sie
// feuert, die Bahn 0,75 m daneben schweigt, und die beiden Enden der durchgehenden, als Punkt gefragt (der Nerv bis hier), schweigen:
// die Lücke, die der Nerv der Bahn schließt. `N` eine fremde Fassung (der Mutant: `() => null`) — leer = hält
AnazhRealm.bahnSelbsttest = function (A, N = A && A._satzBahnNerv) {
    const bruch = [];
    const fall = (ja, text) => ja || bruch.push(text);
    const bank = { minX: -0.8, maxX: 0.8, minZ: -0.25, maxZ: 0.25, botY: 0, topY: 0.45, sitz: true };
    const meld = [];
    const W = Object.create(A);
    W._blockerLaengs = (P, Q, r, n, kand) => kand.push({ blockerAABBs: [bank] });
    [W._bewohnerSpieler, W._hindernisseFeld, W._hindernisseKand] = [null, [], []];
    W._bruchMelden = (t) => meld.push(t);
    const S = { key: "probe", plan: { name: "probe" } };
    const b = { nr: 1, rolle: "probe", leib: null };
    const y = AnazhRealm.PLAYER_FOOT_OFFSET;
    fall(N.call(W, S, b, -3, y, 0, 3, y, 0, "probe") !== null, "satzBahnNerv: die Bahn durch die Bank schweigt");
    fall(
        meld.length === 1 && S.durchdrungen && S.durchdrungen.bahn === 1,
        "satzBahnNerv: der Bruch ist nicht gemeldet"
    );
    fall(N.call(W, S, b, -3, y, 1, 3, y, 1, "probe") === null, "satzBahnNerv: die Bahn neben der Bank feuert");
    fall(S.bahnen === 2, "satzBahnNerv: die gefragten Bahnen sind nicht gezählt");
    const H = W._hindernisseAus({ x: -3, z: 0 }, 0.46, 0, 1.7, null).length + W._hindernisseAus({ x: 3, z: 0 }, 0.46, 0, 1.7, null).length; // prettier-ignore
    fall(H === 0, "die Enden als Punkt sehen die Bank — die Probe zeigt die Lücke nicht");
    return bruch;
};
