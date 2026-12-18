class AnazhRealm_koerper_bewegung {
    // ===== ATLAS · Koerper/bewegung — Spieler-Bewegung · Sprung · Charakter-Physik · Fahr-Hülle · Ego-Sicht und Kamera =====
    // Soul-gebundener Sprung-Steilheits-Check: auf zu steilem Hang (state.onSteepSlope) springt nur ein
    // leichter Körper ab — `0.7 × lebendig − 0.3 × dichte` ≥ 0.4 (Phönix 0.42 kann, Drache 0.35 und
    // Mensch 0.31 nicht). Modi schöpfer + frieden überspringen den Check; nur pfad erlebt die Reibung.
    _canSoulJumpFromSlope() {
        if (!this.state.onSteepSlope) return true;
        const mode = this.getGameMode ? this.getGameMode() : "frieden";
        if (mode !== "pfad") return true;
        const tags = (this.state.player && this.state.player.statTags) || {};
        const lebendig = typeof tags.lebendig === "number" ? tags.lebendig : 0.5;
        const dichte = typeof tags.dichte === "number" ? tags.dichte : 0.5;
        const score = 0.7 * lebendig - 0.3 * dichte;
        return score >= 0.4;
    }

    // Decken-Probe: freie Höhe über dem Body-Top (feld-nativer Raycast → Terrain-Dichtefeld UND
    // Struktur-AABBs); Infinity = freier Himmel. Start knapp über der Body-Box (halfExtent 0.5), damit
    // der Strahl nicht den eigenen Körper trifft. DER STAND-FIXPUNKT (K2 Belegung): die Ego-Kamera fragt je Bild — im Stand
    // dieselbe Decke; der Strahl marschiert das Feld nur, wenn Leib, Welt (`_weltRegung`), Edits (`_editGenZaehler`) oder
    // Bestand (Zahl, Ordnung, Neubau des Blocker-Netzes) sich regen, nie während ein Werk wandert (`beweger`).
    _ceilingHeadroom() {
        const pm = this.state.playerMesh;
        if (!pm) return Infinity;
        const sf = this.state.scaleFactor || 1;
        const x = pm.position.x,
            y0 = pm.position.y + 0.55,
            z = pm.position.z;
        const N = this._blockerNetz(),
            D = this._deckeStand || (this._deckeStand = {});
        const welt = this._weltRegung | 0,
            edit = this._editGenZaehler | 0,
            n = N.liste ? N.liste.length : 0;
        const steht = D.x === x && D.y === y0 && D.z === z && D.sf === sf && D.welt === welt && D.edit === edit;
        if (steht && D.n === n && D.gen === N.gen && D.seq === N.seq && !N.beweger.size) return D.h;
        const rs = this.setVec(this.state.tmpVec1, x / sf, y0 / sf, z / sf);
        const re = this.setVec(this.state.tmpVec2, x / sf, (y0 + 4.5) / sf, z / sf);
        const hitY = this._runRaycast(rs, re, (cb, hit) => {
            if (!hit) return null;
            return cb.get_m_hitPointWorld().y() * sf;
        });
        const h = hitY === null ? Infinity : Math.max(0, hitY - y0);
        Object.assign(D, { x, y: y0, z, sf, welt, edit, n, gen: N.gen, seq: N.seq, h });
        return h;
    }

    // DIE KRAFT DER BEINE (N, leib.K2): die Sprungkraft der Seele (`state.jumpPower`, das Abdruck-Tempo, das sie ihrem Leib
    // gibt) als Kraft nach koerper LEIB.sprung (`leibSprungKraft`) an der Masse des Leibs, dessen Beine es sind (im Schritt des
    // Mitspieler-Geists die Masse seines Leibs, `_geistKg`); Leser: `_sprungAbdruck`. Bis nerv-bewegung trug der Kern dafür
    // die Bezugs-Masse refKg 89 — der Leib wiegt 80,9 kg, jeder Sprung stieg über die Sprungkraft der Seele.
    _sprungKraft() {
        const m = this.state._geistKg || this._leibMasse(this.state.playerMesh);
        return AnazhRealm._leibTakt().leibSprungKraft(this.state.jumpPower, m);
    }

    // DER ABDRUCK (m/s, leib.K2): die Beine strecken den Leib über den Abdruck-Weg mit der Kraft F gegen sein Gewicht
    // (`leibAbdruck`) — mit der EINEN Masse des Leibs (`_leibMasse`; im Schritt des Mitspieler-Geists die Masse seines Leibs aus
    // dem Anker, `_geistKg`) und der Schwere der Welt. Ein schwererer Leib springt niedriger und kürzer, stärkere Beine höher.
    _sprungAbdruck() {
        const m = this.state._geistKg || this._leibMasse(this.state.playerMesh);
        return AnazhRealm._leibTakt().leibAbdruck(this._sprungKraft(), m, Math.abs(this.state.gravity));
    }

    // DER BODEN-SPRUNG: der EINE Bewegungs-Takt (koerper-core `leibSprung`, dasselbe Gesetz wie im Körper-Studio) — geerdet oder
    // im Coyote-Fenster, am Steilhang die Seele (`_canSoulJumpFromSlope`), der Abdruck, die Decke (`_ceilingHeadroom`).
    handleJump(currentTime) {
        AnazhRealm._leibTakt().leibSprung(this.state, this._leibOrt(), currentTime);
    }

    // DER WIRT DES BEWEGUNGS-TAKTS (die Rückrufe von leibPlan / leibSprung): die Erdung (`isPlayerGrounded`), die Seele am
    // Steilhang, der Abdruck, der Kopfraum, die Schwere, die Sprung-Zeile des Logs; die Felder des Schritts setzt
    // `_loopPlayerMovement` (Tempo, Hang, Ritt, Fahrt, Wasser, Leben, Geräte, Lage). Einmal je Avatar gebaut.
    _leibOrt() {
        if (this._leibOrtMemo) {
            this._leibOrtMemo.g = Math.abs(this.state.gravity);
            return this._leibOrtMemo;
        }
        const K = (this._leibOrtMemo = {
            tempo: 0,
            gehTempo: 0,
            hang: 1,
            ritt: null,
            rittKAcc: null,
            rittKBrake: null,
            reitet: false,
            fahr: null,
            wasser: false,
            wasserKBrake: 0,
            leben: null,
            angebote: null,
            lage: [0, 0, 0],
            beinM: 0,
            mass: null,
            masse: 0,
            g: Math.abs(this.state.gravity), // die Schwere der Welt schon beim ersten Ruf (bis E5 hier 9,81 — der erste Sprung einer fremden Welt fiel unter der Erde)
            amBoden: () => this.isPlayerGrounded(),
            hangSprung: () => this._canSoulJumpFromSlope(),
            abdruck: () => this._sprungAbdruck(),
            kopfraum: () => this._ceilingHeadroom(),
            gesprungen: (t) => {
                if (t - this.state.lastJumpLog >= this.state.jumpLogInterval) {
                    this.log("Spieler springt!", "INFO");
                    this.state.lastJumpLog = t;
                }
            },
        });
        return K;
    }

    // DIE GERÄTE IN REICHWEITE (w4-koerper-park): die Angebote der gesetzten Werke des Fachwerks (fachwerk `geraetAngebot`: Verb,
    // Griff- und Tritt-Anker, Achse, Bahn), mit der Lage des Werks in die Welt gedreht wie seine Teile (`_blockerComputePartAABB`:
    // Ursprung position − 0,5 m, Gier rotationY, Skala) — je Werk einmal gebaut, der Zustand des Geräts (der Winkel der Schaukel,
    // der Wippe) lebt an ihm. Nur Werke in GERAET_REICH_M um den Leib; ohne Gerät die leere Liste (kein Gerät, kein Verb).
    // DER SCHRITT KOSTET DIE NÄHE (K54, Gebot 7): gefragt werden die Geräte des Verzeichnisses um den Leib (`_blockerUmPlatz` mit
    // dem Namen „geraet", in der Ordnung des Bestands) — bis hier ging jeder Sim-Schritt den ganzen Bestand der Welt durch
    // (Wiese Third headless, die Leine der GTX mit 16 Takten je Bild: 1,07 ms Selbstzeit je Bild, ohne ein Gerät in Reichweite).
    _leibAngebote() {
        const out = this._leibAngeboteListe || (this._leibAngeboteListe = []);
        out.length = 0;
        const arches = this.state.architectures;
        const pm = this.state.playerMesh;
        if (!arches || !arches.length || !pm) return out;
        const memo = this._leibAngebotMemo || (this._leibAngebotMemo = new WeakMap()); // das Werk trägt sein Angebot, solange es lebt
        const R = AnazhRealm.GERAET_REICH_M;
        const nah = this._leibGeraeteNah || (this._leibGeraeteNah = []);
        nah.length = 0;
        this._blockerUmPlatz(pm.position.x, pm.position.z, R + 1e-6, nah, "geraet");
        for (const e of nah) {
            if ((e.position.x - pm.position.x) ** 2 + (e.position.z - pm.position.z) ** 2 > R * R) continue;
            let liste = memo.get(e);
            if (!liste) {
                liste = this._geraetAngebotWelt(e, e.type.slice(e.type.indexOf("_") + 1));
                memo.set(e, liste);
            }
            for (const a of liste) out.push(a);
        }
        nah.length = 0;
        return out;
    }
    // das Angebot eines gesetzten Geräts im Welt-Rahmen: die EINE Platzierung des Gesetzbuchs (fachwerk `geraetAngebotIn`) am
    // Ursprung des Werks (position − 0,5 m wie seine Teile), mit seiner Gier und Skala
    _geraetAngebotWelt(e, rez) {
        const sc = (Number.isFinite(e.scale) && e.scale > 0 ? e.scale : 1) * this._studioWeltSkala(e);
        const lage = {
            x: e.position.x,
            y: e.position.y - 0.5,
            z: e.position.z,
            gier: Number.isFinite(e.rotationY) ? e.rotationY : 0,
            skala: sc,
        };
        return globalThis.__fachwerkCore.geraetAngebotIn(rez, lage).map((b) => Object.assign(b, { werk: e }));
    }
    _geraeteSchwingen(dt) {
        const L = this._leibAngeboteListe;
        if (!L || !L.length) return;
        const KC = AnazhRealm._leibTakt();
        const g = Math.abs(this.state.gravity);
        const v = this.state.leibVerb;
        for (const a of L) if (!v || v.ang !== a) KC.leibGeraetAusschwingen(a, g, dt);
    }
    // DIE KETTE DES LEIBS (koerper-core `leibKette`) aus dem Rig des Spielers: die Ruhe-Lage seiner Gelenke (die Glieder drehen,
    // sie wandern nie), die Skala der Wurzel, die Hand-Mitte des Gusses — je Rig einmal
    _leibKette() {
        const pm = this.state.playerMesh;
        const rig = pm && pm.userData && pm.userData.rig;
        if (!rig) return AnazhRealm._kernPflichtBruch("leib:der Spieler trägt kein Rig (leibKette)");
        if (rig._leibKette) return rig._leibKette;
        const namen = [
            "mensch",
            "torso",
            "head",
            "arm1",
            "arm-1",
            "elbow1",
            "elbow-1",
            "hand1",
            "hand-1",
            "hip1",
            "hip-1",
            "knee1",
            "knee-1",
            "ankle1",
            "ankle-1",
        ];
        const teile = {
            mensch: rig.hips,
            torso: rig.chest,
            head: rig.head,
            arm1: rig.armL.shoulder,
            "arm-1": rig.armR.shoulder,
            elbow1: rig.armL.elbow,
            "elbow-1": rig.armR.elbow,
            hand1: rig.armL.wrist,
            "hand-1": rig.armR.wrist,
            hip1: rig.legL.hip,
            "hip-1": rig.legR.hip,
            knee1: rig.legL.knee,
            "knee-1": rig.legR.knee,
            ankle1: rig.legL.ankle,
            "ankle-1": rig.legR.ankle,
        };
        const joints = namen.map((n) => {
            const o = teile[n];
            if (!o) return AnazhRealm._kernPflichtBruch("leib:dem Rig fehlt das Gelenk " + n);
            return {
                name: n,
                parent: o.parent ? o.parent.name : null,
                pos: [o.position.x, n === "mensch" ? 0 : o.position.y, o.position.z],
                quat: [0, 0, 0, 1],
                scale: o.scale.toArray(),
            };
        });
        // die Höhe des Sitzes und die Dicke der Glieder misst der Kern an der gegossenen Haut des Spielers (koerper `leibSitz` ·
        // `leibGlieder`, dieselbe Messung wie das Labor)
        const KC = AnazhRealm._leibTakt();
        const sk = { joints, root: "mensch", handMitte: this._leibHandMitte(rig) };
        sk.sitz = KC.leibSitz(pm, sk, teile);
        sk.glieder = KC.leibGlieder(pm, sk, teile);
        if (!sk.sitz || !sk.glieder)
            return AnazhRealm._kernPflichtBruch(
                "leib:die Haut des Spielers trägt keine Höhe des Sitzes bzw. Dicke der Glieder (leibSitz · leibGlieder)"
            );
        rig._leibKette = KC.leibKette(sk);
        return rig._leibKette;
    }

    // DIE GREIFENDE HAND DES SPIELERS (hand2, erleben.spieler.hand#1 — B5): steht der Leib frei (kein Verb, kein Gang, kein Sattel),
    // nimmt die linke Hand das Teil im Blick — der Stiel eines gesetzten Werks (bau-buch `_attachPointFor(bp, "griff")`, der stiel-
    // artigste Teil), den der Strahl des Auges (Gier, Nick) am nächsten streift und den die Pose des Griffs erreicht (koerper leibPose
    // `reicht`). Gegriffen wird, wo das Auge den Stiel trifft (koerper `griffZiel`); der Wechsel der Absicht ist Geschichte mit Uhr
    // (`greifBeginn`: die Hand, wie das Bild sie eben zeigte), Lage UND Drehung der Hand sind danach f(t) in der Glocke mit früher Spitze
    // (`greifPose` → koerper `greifRuck`) über der Gang-Pose; lässt die Absicht los, kehren Schulter, Ellbogen und Hand im selben Profil in die Gang-
    // Pose zurück. Dasselbe Gesetz greift im Körper-Studio. Die Spur (`state._greif`) trägt, was das Bild ohnehin rechnet: die Hand
    // gegen ihr Ziel, ihre Drehung je Bild, die Zeit vom Wechsel zum ersten Bild mit Wirkung; die Nerven `handVerfehlt` und
    // `handSpringt` melden beim Bruch-Buch. Entschieden wird je Bild unter den Werken im Umkreis, die je GREIF_UMKREIS_TAKT_S
    // gesammelt werden (die Rate des Entscheidens, Engine-Gesetz 6).
    _greifTakt(group, rg, frei) {
        const st = this.state;
        const KC = AnazhRealm._leibTakt();
        const GG = KC.GREIF_GESETZ;
        let G = st._greif;
        // das Gedächtnis gilt nur für SEIN Rig und in der Gestalt dieses Buchs (ein heißer Tausch erbt das Feld der Instanz: ohne `wirk`
        // als Zelle der Wirkung ist es das Gedächtnis eines älteren Buchs und fällt)
        if (!G || G.rig !== rg || !G.wirk || typeof G.wirk !== "object")
            G = st._greif = { rig: rg, ziel: null, G: null, t0: 0, los: null, letzt: null, zeig: null, tVor: -1, kand: [], kandT: -Infinity, wirk: {}, fehlerCm: 0, fehlerMaxCm: 0, sprungGrad: 0, sprungMaxGrad: 0, abwZellen: 0, abwMaxZellen: 0, treffer: 0, wechsel: 0, gemeldet: false }; // prettier-ignore
        const t = st._simZeit;
        // die linke Hand hält schon ein Gerät (der Bogen, eine Fackel): sie greift nichts Zweites
        if (frei && rg.armL.wrist.children.some((c) => c.userData && c.userData.foundryHeld)) frei = false;
        const ms = performance.now();
        // DIE EINGABE (platz2, die Wirkung im Bild): der Stempel der Maus, die den Blick drehte — die Taste stempelt der Hörer der
        // Leib-Antwort (`_tasteT`, dirigent-takt); der Hörer hängt einmal, vor jedem Hörer des Spiels (Capture)
        if (!this._blickHoerer && typeof window !== "undefined") {
            this._blickHoerer = (e) => {
                if (e.movementX || e.movementY) this._blickT = e.timeStamp;
            };
            window.addEventListener("mousemove", this._blickHoerer, true);
        }
        // die Hand des vorigen Bilds gilt nur, wenn die Uhr fortlief (ein Sprung der Uhr oder des Orts ist Geschichte: neu von der Gang-Pose)
        const vor = t > G.tVor && t - G.tVor < 1 && G.zeig && G.zeig.qL ? G.zeig : null;
        const tVor = G.tVor;
        G.tVor = t;
        G.zeig = null;
        if (!G.ziel && !G.los) {
            if (!frei) return;
            // nichts gegriffen: die Kandidaten erst im Takt des Entscheidens prüfen, solange keiner im Umkreis liegt
            if (t - G.kandT < AnazhRealm.GREIF_UMKREIS_TAKT_S && t >= G.kandT && !G.kand.length) return;
        }
        // DIE HAND OHNE MITTE GREIFT NICHT (giesserei2 9.12., OMEN :4851 50 min im Ladeschirm, 30 094 Loop-Würfe „KERN-PFLICHT verletzt:
        // der Guss trägt keine Hand-Mitte (leibKette, Ofen L0)“): die Hand-Mitte gießt nur die feine Stufe (`_leibHandMitte`); trägt der
        // Leib nah die Grobstufe und liegt die feine noch nicht da (der Ego-Boot, die feine kommt nach dem Bild), warf die Kette in
        // JEDEM Takt vor dem Bild — `_ankunftsBild` lief nie, der Schirm wich nie, die feine wurde nie bestellt. Die Hand wartet auf
        // ihre Mitte: vor dem Bild nichts, danach bestellt `_leibFuerHand` die feine als Kopf der Ankunft
        if (!this._leibHandMitte(rg)) return void this._leibFuerHand();
        const arm = rg.armL;
        arm.wrist.updateWorldMatrix(true, false);
        const K = this._leibKette();
        const hm = K.handMitte.hand1;
        const V = this._greifVk || (this._greifVk = { a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), h: new THREE.Vector3(), q: new THREE.Quaternion(), k: new THREE.Quaternion() }); // prettier-ignore
        const zeige = () => {
            const s = arm.shoulder.getWorldPosition(V.a);
            const e = arm.elbow.getWorldPosition(V.b);
            const h = arm.wrist.localToWorld(V.h.set(hm[0], hm[1], hm[2]));
            const q = arm.wrist.getWorldQuaternion(V.q);
            // die Drehung der Hand im Becken (qL): sie misst der Nerv — dreht der ganze Leib (die Maus, ein Umzug), springt keine Hand
            const l = rg.hips.getWorldQuaternion(V.k).invert().multiply(q);
            return {
                p: [h.x, h.y, h.z],
                q: [q.x, q.y, q.z, q.w],
                qL: [l.x, l.y, l.z, l.w],
                ell: [e.x, e.y, e.z],
                s: [s.x, s.y, s.z],
            };
        };
        const jetzt = zeige(); // die Hand, wie die Gang-Pose sie in diesem Bild legt
        const hp = rg.hips.getWorldPosition(V.c);
        const hq = rg.hips.getWorldQuaternion(V.q);
        const tq = rg.chest.rotation;
        const kq = rg.head.rotation;
        const basis = { wurzel: { p: [hp.x, hp.y, hp.z], q: [hq.x, hq.y, hq.z, hq.w] }, rumpf: { x: tq.x, y: tq.y, z: tq.z }, kopf: { x: kq.x, y: kq.y, z: kq.z } }; // prettier-ignore
        // DIE ABSICHT: der Stiel im Blick (Strahl des Auges), in Reichweite der Pose des Griffs
        let wahl = null;
        if (frei) {
            if (t - G.kandT >= AnazhRealm.GREIF_UMKREIS_TAKT_S || t < G.kandT) {
                G.kandT = t;
                G.kand = this._greifUmkreis(group.position);
            }
            rg.head.updateWorldMatrix(true, false);
            const auge = rg.head.getWorldPosition(V.a);
            const d = this._blickVorn(st.yaw, st.pitch);
            const blick = { o: [auge.x, auge.y, auge.z], d: [d.x, d.y, d.z] };
            let best = null;
            for (const k of G.kand) {
                const halt = G.ziel && G.ziel.entry === k.entry;
                const z = KC.griffZiel(k.teil, blick);
                if (z.abstand > (halt ? GG.haltM : GG.blickM) || z.tiefe > AnazhRealm.GREIF_UMKREIS_M) continue;
                // die gehaltene Absicht behält ihren Punkt (Geschichte), solange der Blick den Stiel hält
                const punkt = halt ? G.ziel.punkt : z.punkt;
                const P0 = Object.assign({}, basis, { haende: { hand1: punkt }, griff: { hand1: z.achse } });
                if (!KC.leibPose(K, P0).reicht.hand1) continue;
                if (!best || z.abstand < best.abstand)
                    best = { entry: k.entry, punkt, achse: z.achse, abstand: z.abstand };
            }
            wahl = best;
        }
        const quat = (o, a) => o.quaternion.fromArray(a);
        if (wahl) {
            if (!G.ziel || G.ziel.entry !== wahl.entry) {
                // DER WECHSEL DER ABSICHT: von der gezeigten Hand (im Griff die des vorigen Bilds, sonst die der Gang-Pose)
                G.ziel = wahl;
                // die Eingabe kam im Lauf des vorigen Bilds (das Auge traf den Stiel zwischen zwei Bildern): die Bewegung beginnt dort, das
                // erste Bild nach der Eingabe zeigt schon die Wirkung s(dt / dauer) — erleben.spieler.hand#1 „Eingabe → erstes Bild mit Wirkung“
                // (ankunft2, B5a): auch ohne gezeigte Hand des vorigen Bilds (der Leib ging noch, der Umkreis war leer, die Hand wartete
                // auf ihre Mitte), solange die Uhr fortlief — die Hand jenes Bilds war die Gang-Pose, `jetzt` ist ihr nächstes Bild; bis hier
                // begann ein solcher Griff im Bild des Wechsels mit s(0) = 0, und seine Wirkung stand ein Bild zu spät
                G.t0 = vor || (t > tVor && t - tVor < 1) ? tVor : t;
                // die Hand des vorigen Bilds in der Wurzel DIESES Bilds (ihre Drehung im Becken): wandte sich der Leib dazwischen, springt sie nicht
                const qv = vor ? V.k.fromArray(basis.wurzel.q).multiply(V.q.fromArray(vor.qL)) : null;
                const von = vor ? Object.assign({}, vor, { q: [qv.x, qv.y, qv.z, qv.w] }) : jetzt;
                G.G = KC.greifBeginn(K, basis, "hand1", von, { punkt: wahl.punkt, achse: wahl.achse });
                // die Probe der Wirkung beginnt an der Eingabe, die diesen Wechsel trug (koerper `handWirkungWechsel`), gemessen ab der Hand,
                // wie das Bild davor sie zeigte
                KC.handWirkungWechsel(
                    G.wirk,
                    Math.max(this._blickT || -Infinity, this._tasteT || -Infinity),
                    ms,
                    von.p
                );
                G.los = null;
                G.wechsel++;
                G.gemeldet = false;
            }
            const GP = KC.greifPose(K, basis, G.G, t - G.t0);
            const P = GP.pose;
            quat(arm.shoulder, P.q.arm1);
            quat(arm.elbow, P.q.elbow1);
            quat(arm.wrist, P.q.hand1);
            G.letzt = { arm1: P.q.arm1, elbow1: P.q.elbow1, hand1: P.q.hand1 };
            arm.wrist.updateWorldMatrix(true, false);
            const z = zeige();
            // das Soll: unterwegs der Punkt des Wegs, im Griff die Mitte der Hand an der Stange aus der GEZEIGTEN Schulter (koerper `_griff`)
            const soll = GP.lage.fertig ? KC.leibGriff(z.s, G.ziel.punkt, G.ziel.achse).mitte : GP.lage.p;
            const fehler = Math.hypot(z.p[0] - soll[0], z.p[1] - soll[1], z.p[2] - soll[2]);
            G.fehlerCm = fehler * 100;
            const ob = [z.ell[0] - z.s[0], z.ell[1] - z.s[1], z.ell[2] - z.s[2]];
            const ua = [z.p[0] - z.ell[0], z.p[1] - z.ell[1], z.p[2] - z.ell[2]];
            const beuge = Math.acos(Math.max(-1, Math.min(1, (ob[0] * ua[0] + ob[1] * ua[1] + ob[2] * ua[2]) / (Math.hypot(...ob) * Math.hypot(...ua) || 1)))); // prettier-ignore
            if (GP.lage.fertig) {
                // der Treffer: der Punkt der Stange, an dem die Hand liegt (die Mitte der Hand auf die Achse gelotet), gegen den Punkt, auf den
                // das Auge zielte, und ihr Abstand von der Achse gegen den Versatz des Griffs — in Zellen von 1 cm (GREIF_GESETZ.zelleM)
                const a = G.ziel.achse;
                const r = [z.p[0] - G.ziel.punkt[0], z.p[1] - G.ziel.punkt[1], z.p[2] - G.ziel.punkt[2]];
                const u = r[0] * a[0] + r[1] * a[1] + r[2] * a[2];
                const quer = Math.hypot(r[0] - u * a[0], r[1] - u * a[1], r[2] - u * a[2]);
                const g = KC.leibGriff(z.s, G.ziel.punkt, a);
                const versatz = Math.hypot(g.mitte[0] - G.ziel.punkt[0], g.mitte[1] - G.ziel.punkt[1], g.mitte[2] - G.ziel.punkt[2]); // prettier-ignore
                G.abwZellen = Math.hypot(u, quer - versatz) / GG.zelleM;
                G.abwMaxZellen = Math.max(G.abwMaxZellen, G.abwZellen);
                G.fehlerMaxCm = Math.max(G.fehlerMaxCm, G.fehlerCm);
                if (!G.ziel.getroffen && fehler <= GG.zelleM) {
                    G.ziel.getroffen = true;
                    G.treffer++;
                }
            }
            const nerv = KC.handVerfehlt(fehler, P.reicht.hand1, beuge);
            this._greifSpur(G, KC, vor, z, ms, nerv, t - tVor);
            G.zeig = z;
            return;
        }
        G.ziel = null;
        // DAS LOSLASSEN: Schulter, Ellbogen und Hand kehren aus der letzten Pose des Griffs im selben Profil in die Gang-Pose zurück
        // die Dauer des Loslassens ist dasselbe Gesetz wie die des Griffs (koerper `greifDauer`) über SEINEN Weg: die Drehung der drei
        // Gelenke von der letzten Pose des Griffs zur Gang-Pose (ihre Summe, die obere Schranke der Drehung der Hand) oder die Drehung
        // der gezeigten Hand im Becken bis zur Gang-Hand (was der Nerv `handSpringt` misst), die größere, und der Weg der Hand — bis hier
        // erbte es die Dauer des Griffs, und ein kurzer Griff (0,69 s) ließ über einen weiten Rückweg los: HAND SPRINGT Loslassen
        // 15–61° je Bild (Radeon Akt 4200, OMEN 7 in 9 Griffen)
        if (G.letzt && vor && !G.los) {
            let w = 2 * Math.acos(Math.min(1, Math.abs(vor.qL[0] * jetzt.qL[0] + vor.qL[1] * jetzt.qL[1] + vor.qL[2] * jetzt.qL[2] + vor.qL[3] * jetzt.qL[3]))); // prettier-ignore
            let summe = 0;
            for (const [o, n] of [[arm.shoulder, "arm1"], [arm.elbow, "elbow1"], [arm.wrist, "hand1"]]) summe += o.quaternion.angleTo(V.k.fromArray(G.letzt[n])); // prettier-ignore
            w = Math.max(w, summe);
            const weg = Math.hypot(vor.p[0] - jetzt.p[0], vor.p[1] - jetzt.p[1], vor.p[2] - jetzt.p[2]);
            G.los = { t0: t, letzt: G.letzt, dauer: KC.greifDauer(w, weg) };
        }
        G.letzt = null;
        // DIE HAND IN DER RUHE IST GEZEIGT (platz2, erleben.spieler.hand#1): die Gang-Pose dieses Bilds ist die Hand, von der der nächste
        // Griff ausgeht — ohne sie begann ein Griff aus der Ruhe erst im Bild NACH der Eingabe (t0 = t), seine Wirkung stand ein Bild
        // später (an der Radeon 18 von 40 Proben bei 64–160 ms); mit ihr beginnt er im Bild davor wie aus dem Loslassen (koerper
        // `handWirkungLauf`, Mutant „der Griff aus der Ruhe beginnt ein Bild zu spät“)
        if (!G.los) return void (G.zeig = jetzt);
        const s = KC.greifRuck((t - G.los.t0) / G.los.dauer);
        // das Ende des Loslassens ist ein gezeigtes Bild wie die Ruhe (platz2, B5a): die Gang-Pose dieses Bilds ist die Hand — bis hier
        // blieb `G.zeig` in genau diesem Bild leer, und ein Griff aus ihm begann ein Bild zu spät (Radeon Markt, Griff nach dem
        // Loslassen: 12 von 16 Proben erst im zweiten Bild)
        if (s >= 1 || !vor) {
            G.los = null;
            return void (G.zeig = jetzt);
        }
        const Q = V.q;
        for (const [o, n] of [[arm.shoulder, "arm1"], [arm.elbow, "elbow1"], [arm.wrist, "hand1"]]) o.quaternion.slerp(Q.fromArray(G.los.letzt[n]), 1 - s); // prettier-ignore
        arm.wrist.updateWorldMatrix(true, false);
        const z = zeige();
        this._greifSpur(G, KC, vor, z, ms, null, t - tVor);
        G.zeig = z;
    }
    // die Werke im Umkreis des Leibs, die einen Griff tragen (je Bauplan EINMAL: `_attachPointFor(bp, "griff")` — das Gedächtnis ist der
    // Bauplan selbst, sein Schlüssel) → [{entry, teil}] für koerper `griffZiel`
    _greifUmkreis(p) {
        const aus = [];
        const R = AnazhRealm.GREIF_UMKREIS_M;
        const bps = this.state.blueprints;
        const M = this._greifAp || (this._greifAp = new WeakMap());
        const dickeMax = AnazhRealm._leibTakt().GREIF_GESETZ.dickeMax;
        for (const e of this.state.architectures || []) {
            const q = e && e.position;
            if (!q || Math.abs(q.x - p.x) > R || Math.abs(q.z - p.z) > R || Math.abs(q.y - p.y) > 4) continue;
            const bp = bps && bps[e.type];
            if (!bp) continue;
            let ap = M.get(bp);
            if (ap === undefined) {
                const a = this._attachPointFor(bp, "griff");
                const part = a.part != null ? bp.parts[a.part] : null;
                ap = part ? { punkt: [a.point.x, a.point.y, a.point.z], groesse: [part.size ? part.size.x : 0.3, part.size ? part.size.y : 0.3, part.size ? part.size.z : 0.3], dreh: part.rotation || null } : null; // prettier-ignore
                if (ap)
                    ap.dicke = [Math.abs(ap.groesse[0]), Math.abs(ap.groesse[1]), Math.abs(ap.groesse[2])].sort(
                        (x, y) => y - x
                    )[1]; // die grössere Querachse
                M.set(bp, ap);
            }
            if (!ap) continue;
            // die Lage der Teile wie gezeichnet und gefühlt (`_blockerComputePartAABB`, der EINE Chokepoint von Kapsel, Strahl und
            // Stempel): der Ursprung 0,5 m unter der Lage des Werks, die Skala des Eintrags × die Welt-Skala des Studio-Werks
            const sk = (Number.isFinite(e.scale) && e.scale > 0 ? e.scale : 1) * this._studioWeltSkala(e);
            // was die Faust nicht umfasst (dicker als koerper GREIF_GESETZ.dickeMax: die Wand, der Laternenpfahl), ist kein Griff
            if (ap.dicke * sk > dickeMax) continue;
            aus.push({
                entry: e,
                teil: Object.assign({ lage: { p: [q.x, q.y - 0.5, q.z], gier: e.rotationY || 0, skala: sk } }, ap),
            });
        }
        return aus;
    }
    // die Spur der Hand je Bild: ihre Drehung gegen das vorige Bild (der Nerv `handSpringt`), das erste Bild mit Wirkung nach der Eingabe
    // (koerper `handWirkungBild`: die Hand steht EIN Pixel des Schirms von ihrer Lage vor dem Wechsel — das Pixel an ihr aus Abstand,
    // Öffnung und Höhe des Bilds, `bildPixelM`; der Nerv `handWirkungSpaet` urteilt, wenn eine Probe fällt), der Nerv `handVerfehlt` —
    // gemeldet einmal je Absicht beim Bruch-Buch
    _greifSpur(G, KC, vor, z, ms, nerv, dtS) {
        if (vor && !vor.qL) vor = null; // die Hand eines Bilds vor dem Tausch trägt keine Drehung im Becken
        const sp = vor ? KC.handSpringt(vor.qL, z.qL, dtS) : null;
        if (vor) {
            const d = Math.abs(vor.qL[0] * z.qL[0] + vor.qL[1] * z.qL[1] + vor.qL[2] * z.qL[2] + vor.qL[3] * z.qL[3]);
            G.sprungGrad = (2 * Math.acos(Math.min(1, d)) * 180) / Math.PI;
            G.sprungMaxGrad = Math.max(G.sprungMaxGrad, G.sprungGrad);
            // dieselbe Drehung auf ein Bild von 1/30 s gerechnet (die Zahl, gegen die der Nerv urteilt: 10° je Bild)
            G.sprung30MaxGrad = Math.max(G.sprung30MaxGrad || 0, G.sprungGrad / Math.max(1, dtS * 30));
        }
        if (Number.isFinite(G.wirk.t0)) {
            const cam = this.state.camera;
            const el = this.state.renderer && this.state.renderer.domElement;
            const d = cam ? Math.hypot(z.p[0] - cam.position.x, z.p[1] - cam.position.y, z.p[2] - cam.position.z) : NaN;
            const px = KC.bildPixelM(d, cam ? (cam.fov * Math.PI) / 180 : NaN, el ? el.height : NaN);
            if (KC.handWirkungBild(G.wirk, ms, z.p, px) != null) {
                const U = KC.handWirkungSpaet(G.wirk);
                if (U) {
                    // der Täter aus der Zerlegung (koerper `handWirkungSpaet`): steht die Wirkung im ersten Bild nach der Eingabe, ist es die
                    // Bildzeit der Welt; sonst die Hand (der Griff begann ein Bild zu spät, oder die Anfahrt nimmt zu spät ein Pixel)
                    const wer = U.taeter === "bild" ? "die Bildzeit der Welt (leiter same.preis.takt)" : "stamm/koerper-bewegung.js _greifTakt (der Anfang des Griffs) · koerper greifLage (die Anfahrt)"; // prettier-ignore
                    this._bruchMelden(`HAND: die Wirkung im Bild bricht koerper handWirkungSpaet — p95 ${U.ms} ms über ${U.schwelle} ms in ${U.n} Proben, im ersten Bild ${Math.round(100 * U.erstes)} % (Bild ${(dtS * 1000).toFixed(0)} ms) · Täter: ${wer} · platz2`); // prettier-ignore
                }
            }
        }
        if ((nerv || sp) && !G.gemeldet) {
            G.gemeldet = true;
            const was = G.ziel ? G.ziel.entry.type : "Loslassen";
            this._bruchMelden(
                nerv
                    ? `HAND VERFEHLT ${was}: ${nerv.wie} ${(nerv.m * 100).toFixed(2)} cm (Schwelle ${(nerv.schwelle * 100).toFixed(1)} cm) · Täter hand2 (koerper greifPose/leibPose)` // prettier-ignore
                    : `HAND SPRINGT ${was}: ${sp.grad.toFixed(1)}° in einem Bild (Schwelle ${sp.schwelle}°) · Täter hand2 (koerper greifBeginn/greifLage)` // prettier-ignore
            );
        }
    }

    // Vertikale Schwimm-Geschwindigkeit, reine Funktion (testbar): Shift taucht ab, Space hebt, ohne
    // Eingabe trägt der Auftrieb den Körper sanft an seine Wasserlinie. currentVy (m/s), depth = Tiefe unter
    // der Wasserlinie des Körpers (m; negativ = darüber — der Körper sinkt zurück), dive/rise = Tasten-Flags
    // → Ziel-vy.
    _swimVerticalVelocity(currentVy, depth, dive, rise) {
        // SCHWIMM-HEIMAT — die Zahlen wohnen im koerperstudio-Gesetzbuch
        // (fx.bewegung.schwimmen, _schwimmGesetz fail-closed).
        const S = AnazhRealm._schwimmGesetz();
        const d = Math.max(-S.tiefeCap, Math.min(S.tiefeCap, depth));
        if (dive) {
            // Abtauchen: Ziel-Sinkgeschwindigkeit −tauchV m/s, lerp-geglättet —
            // überwindet den Auftrieb, der Spieler sinkt kontrolliert.
            return currentVy + (-S.tauchV - currentVy) * S.lerp;
        }
        if (rise) {
            // Auftauchen: aktiv nach oben schwimmen, Ziel +aufV m/s.
            return currentVy + (S.aufV - currentVy) * S.lerp;
        }
        // Neutral: Auftrieb — tiefer = stärkerer Aufwärts-Drift, gedeckelt.
        return Math.min(S.hubCap, Math.max(-S.hubCap, currentVy * S.hubK) + d * S.tiefeK);
    }

    // Vertikale Geschwindigkeit im lifting-Auftriebs-Feld, reine Funktion; strength 0..1 = nächster
    // lifting-Compound. Ein Fall wird gedämpft (bis 85 % bei voller Stärke), ein sanfter Drift hebt —
    // Aufstieg gedeckelt auf 2.5 m/s; eigene Aufwärts-Bewegung (currentVy > 0) wird nicht gebremst.
    _liftVerticalVelocity(currentVy, strength) {
        const s = Math.max(0, Math.min(1, strength || 0));
        const damped = currentVy < 0 ? currentVy * (1 - 0.85 * s) : currentVy;
        const drift = AnazhRealm.LIFTING_DRIFT_PER_SEC * s;
        return Math.min(2.5, damped + drift);
    }

    // ===== DIE HÜLLE DES GERITTENEN WAGENS (Welle L, Q5 — Befund 06.10.: im Sattel kollidierte die Reiter-Kapsel r 0,35
    // am Ursprung — der Bug stak 1,97–2,32 m im Fichtenstamm, 2,17 m in der Hauswand, 1,83 m in der Plattform, ein Bär
    // ganz im Wagen). Der Körper des Gesetz-Fahrzeugs ist seine Hülle: ein Rechteck längs der Fahrt (Bug bis Heck, ±halbe
    // Karosserie-Breite), das Band von der Rad-Ebene + Stufe (radR/2, vehicle-core FAHR.schritt.stufeRad) bis zum Dach.
    // Studio-Fahrzeug: exportDrive.huelle; Teile-Werk: seine Hülle (die halbe Spanne längs, die halbe Breite quer). null:
    // kein Fahr-Gesetz (dann trägt die Reiter-Kapsel). ZWEI ROLLEN, EINE FORM (D5): fahrend kollidiert der Wagen als DIESES
    // gedrehte Rechteck; als Hindernis für andere (Spieler-Kapsel, Wesen, ein zweiter Wagen) steht er als seine Teil-Boxen
    // (`_populateBlockerAABBs`, im Ritt bis 0,5 m / 0,1 rad nachgezogen), jede eine gedrehte Box (`obb` aus
    // `_blockerComputePartAABB`), gegen die jeder Löser im Rahmen der Box rechnet — auch `_resolveHuelleVsAABB`.
    _fahrHuelle(entry) {
        if (!entry || !entry._fahr || !entry._fahrSatz || !Number.isFinite(entry._fahr.y)) return null;
        return this._fahrHuelleBau(entry, entry._fahrSatz);
    }
    // DER UMRISS eines Wagens im Fahrt-Rahmen (m): Bug, Heck, halbe Breite, Dach und seine Stütz-Punkte `ecken` [l, y, q, …]
    // (längs, hoch, quer). EIN STUDIO-WAGEN TRÄGT DEN UMRISS SEINER GEZEICHNETEN GESTALT (physik.K2 Staffel 2, Kollision = Bild):
    // das Maß, das der Kern an dem Bau misst, den er liefert (vehicle-core `gestaltMass`, Beipack `__mass` → `_wagenMassSetzen`)
    // × Größe × Welt-Skala. Bis hier las die Hülle die Stationen des Gesetzes (exportDrive.huelle noseX · tailX · bw): der
    // Supersport zeichnet 2,09 m Bug und 1,06 m halbe Breite gegen 1,95 m und 0,96 m — an der Mauer stand der gezeichnete Bug
    // 8,2 cm in ihr (GTX da0e790f, headless dieselbe Zahl); die Breite bleibt die des Gesetzes (`_wagenMassSetzen`: die Fahrbahn der
    // Städte plant mit ihr). Solange die Gestalt nicht gezeichnet ist, stehen die Stationen
    // (nichts im Bild widerspricht ihnen); ein Teile-Werk steht als die Gestalt seines Bauplans. Leser: die Hülle des Ritts und
    // des Platzes (`_fahrHuelleBau`), die Boxen des stehenden Wagens (`_fahrzeugBlockerParts`), die Natur-Wand (`_imWagen`).
    _fahrUmriss(entry) {
        const sc = Number.isFinite(entry.scale) ? entry.scale : 1;
        const M = entry._fahrAchseX ? entry._gestaltMass : null;
        if (M) {
            const k = sc * M.skala;
            return { bug: M.bug * k, heck: M.heck * k, hw: M.hw * k, dach: M.dach * k, ecken: M.ecken, k };
        }
        const fzg = entry._fahrAchseX ? this._fahrzeugGesetzFor(entry) : null;
        const h = fzg && fzg.drive ? fzg.drive.huelle : null;
        if (h && Number.isFinite(h.noseX) && Number.isFinite(h.tailX) && Number.isFinite(h.bw) && h.noseX > h.tailX)
            return {
                bug: h.noseX * sc,
                heck: h.tailX * sc,
                hw: h.bw * sc,
                dach: (Number.isFinite(h.yRoof) ? h.yRoof : 1.3) * sc,
            };
        const bp = this.state.blueprints && this.state.blueprints[entry.type];
        const ext = bp ? this._compoundVisualExtent(bp) : null;
        const halb = Number.isFinite(entry._rideHalfLen) ? entry._rideHalfLen : 1;
        return {
            bug: halb,
            heck: -halb,
            hw: ext ? Math.max(0.3, (Math.min(ext.dx, ext.dz) * sc) / 2) : 0.6,
            dach: ext && Number.isFinite(ext.dy) ? Math.max(0.6, ext.dy * sc) : 1.5,
        };
    }

    // Die Hülle aus dem Gesetz (je Eintrag einmal, `mountArchitecture` setzt sie frisch): der Ritt liest sie über
    // `_fahrHuelle`, der Platz eines Wagens, den die Welt hinstellt (`_fahrPlatzFrei`), schon vor der ersten Fahrt.
    // DIE FORM (physik.K2 Staffel 2): ein Stütz-Polygon — `m` Ecken (rl · ry · rq: längs, hoch, quer in Ruhe) und `n` Richtungen
    // (ul · uq), je Richtung die Stütz-Weite `h` der Ecken, wie der Wagen in diesem Schritt steht (`_fahrHuelleStellen`: Gier,
    // Nick, Wank). Der Umriss der Gestalt bringt 64 Ecken und ihre 64 Richtungen; ohne ihn (Stationen, Teile-Werk) ist die Form
    // das Rechteck Bug–Heck × ±halbe Breite: vier Ecken, sechzehn Richtungen (jede zweite eine Ecken-Normale: der Abstand
    // eines Leibs zur Ecke liest die größte Stütz-Differenz). EINE Form, EIN Löser — vorher löste nur das Rechteck.
    _fahrHuelleBau(entry, G) {
        if (entry._fahrHuelleKette) return entry._fahrHuelleKette;
        const { bug, heck, hw, dach, ecken, k: skala } = this._fahrUmriss(entry);
        // die Stufe aus dem Kern (FAHR.schritt.stufeRad × radR des Fahr-Satzes; radR ist Pflicht des Satzes)
        const stufe = AnazhRealm._fahrSchrittGesetz().S.stufeRad * G.radR;
        // Der UMRISS (Fahrt-Rahmen: längs l, quer q, Außen-Normale nl/nq): die vier Ecken, Bug- und Heck-Mitte und je
        // Flanke drei Punkte — wo das Gelände dort steil über die Ebene + Stufe ragt, steht eine Wand.
        const umriss = [];
        const s2 = Math.SQRT1_2;
        for (const [l, nl] of [
            [bug, 1],
            [heck, -1],
        ]) {
            umriss.push({ l, q: 0, nl, nq: 0 });
            umriss.push({ l, q: hw, nl: nl * s2, nq: s2 });
            umriss.push({ l, q: -hw, nl: nl * s2, nq: -s2 });
        }
        for (const t of [0.25, 0.5, 0.75])
            for (const sq of [-1, 1]) umriss.push({ l: heck + (bug - heck) * t, q: sq * hw, nl: 0, nq: sq });
        // die Ecken in Ruhe und ihre Richtungen: der Umriss der Gestalt (Vorlagen-Raum x · y · z, quer = −z; Richtung j der
        // Winkel 2π·j/n des Kerns — benachbarte Richtungen stützen oft dieselbe Ecke, sie zählt einmal) oder das Rechteck
        const n = ecken ? ecken.length / 3 : 16;
        const roh = ecken
            ? Array.from({ length: n }, (_, i) => [
                  ecken[i * 3] * skala,
                  ecken[i * 3 + 1] * skala,
                  -ecken[i * 3 + 2] * skala,
              ])
            : [bug, heck, heck, bug].map((l, i) => [l, 0, i < 2 ? hw : -hw]);
        const eck = roh.filter((e, i) => e.some((x, k) => x !== roh.at(i - 1)[k]));
        const m = eck.length;
        const [rl, ry, rq] = [0, 1, 2].map((k) => Float64Array.from(eck, (e) => e[k]));
        const [ul, uq] = [Math.cos, (w) => -Math.sin(w)].map((f) =>
            Float64Array.from({ length: n }, (_, j) => f((2 * Math.PI * j) / n))
        );
        entry._fahrHuelleKette = {
            bug,
            heck,
            mitte: (bug + heck) / 2,
            hl: (bug - heck) / 2,
            hw,
            dach,
            stufe,
            umriss,
            m,
            n,
            rl,
            ry,
            rq,
            ul,
            uq,
            // der Stand dieses Schritts (`_fahrHuelleStellen` setzt ihn): die Ecken im Grundriss (pl · pq), je Richtung ihre
            // Stütz-Weite (h) und die Richtung in der Welt (wx · wz), Bug-Achse, Quer-Achse, Band, Schübe
            // m0 die Ecken in Ruhe; der liegende Aufbau (form#2) stützt dazu jede Ecke auf Dach-Höhe: m = 2 · m0. pl · pq sind
            // je Stand genau m Ecken lang (die Sicht auf den einen Puffer, `_fahrHuelleStellen` wählt sie) — ein Leser, der die
            // Reihe ganz liest, liest keine leere Ecke (vorher Puffer 2 · m0 in Ruhe: Kollision = Bild las NaN als Spalt 999 m)
            m0: m,
            plPuffer: new Float64Array(2 * m),
            pqPuffer: new Float64Array(2 * m),
            pl: null,
            pq: null,
            h: new Float64Array(n),
            wx: new Float64Array(n),
            wz: new Float64Array(n),
            fX: 0,
            fZ: 1,
            qX: 1,
            qZ: 0,
            unten: 0,
            oben: 0,
            schub: [],
            schubQuelle: [], // der Gegner je Schub (Bauwerk, Wagen, Leib; null = starr)
            quelle: null,
            eigen: entry.id, // die eigenen Boxen löst die Hülle nie
        };
        return this._fahrHuelleStellen(entry._fahrHuelleKette, 0, 1, 0, 0, 0, 0);
    }

    // DIE HÜLLE STEHT (der EINE Schreiber ihres Stands: der Kontakt des Schritts `_fahrHuelleKontakt` und der Platz
    // `_fahrStandFrei`): Bug-Achse (fX, fZ), Nick `rp` (Bug ab = +) und Wank `rr` im Körper — dieselbe Lage, mit der die
    // Instanz gezeichnet wird (`_archRittNeigung`: R_z(−rp) · R_x(rr) im Vorlagen-Raum) —, das Band unten/oben, die Schübe leer.
    // Der Nick trägt eine Ecke in der Höhe y um y · sin rp nach vorn: ohne ihn stand der gezeichnete Bug (0,55 m hoch) bei
    // 1,8° Nick 1,7 cm vor seiner Hülle.
    // Der gekippte Aufbau (form#2, `dq` ≠ 0: der Querversatz der Stütze aus `_wagenLage`) liegt mit seiner Flanke: die Ecken in
    // Ruhe tragen den Boden des Wagens, darum stützt die Hülle jede Ecke dazu auf Dach-Höhe (k.dach) — sonst läge der Grundriss
    // des liegenden Wagens 4 cm breit statt Radlinie bis Dach.
    _fahrHuelleStellen(k, fX, fZ, rp, rr, unten, oben, dq = 0) {
        const [qX, qZ] = [fZ, -fX];
        const [cp, sp, cr, sr] = [Math.cos(rp), Math.sin(rp), Math.cos(rr), Math.sin(rr)];
        const [m0, pl, pq] = [k.m0, k.plPuffer, k.pqPuffer];
        for (let i = 0; i < m0; i++) {
            pq[i] = k.rq[i] * cr - k.ry[i] * sr + dq;
            pl[i] = k.rl[i] * cp + (k.ry[i] * cr + k.rq[i] * sr) * sp;
            if (dq) {
                pq[m0 + i] = k.rq[i] * cr - k.dach * sr + dq;
                pl[m0 + i] = k.rl[i] * cp + (k.dach * cr + k.rq[i] * sr) * sp;
            }
        }
        k.m = dq ? 2 * m0 : m0;
        if (!k.pl || k.pl.length !== k.m) [k.pl, k.pq] = [pl.subarray(0, k.m), pq.subarray(0, k.m)];
        for (let j = 0; j < k.n; j++) {
            let h = -Infinity;
            for (let i = 0; i < k.m; i++) h = Math.max(h, k.pl[i] * k.ul[j] + k.pq[i] * k.uq[j]);
            k.h[j] = h;
            k.wx[j] = k.ul[j] * fX + k.uq[j] * qX;
            k.wz[j] = k.ul[j] * fZ + k.uq[j] * qZ;
        }
        [k.fX, k.fZ, k.qX, k.qZ, k.unten, k.oben] = [fX, fZ, qX, qZ, unten, oben];
        k.schub.length = 0;
        k.schubQuelle.length = 0;
        return k;
    }

    // DIE HÜLLE GEGEN EINE BOX (der Körper-Fall des EINEN Struktur-Lösers `_stepCharacterStructures`, wie die Kapsel
    // `_resolveCapsuleVsAABB`): das Stütz-Polygon der Hülle (um pos, `_fahrHuelleStellen`) gegen die Box, getrennt auf den
    // Richtungen der Hülle (ihre Stütz-Weite gegen die Box) und den vier Seiten der Box (die Ecken der Hülle ihr entgegen);
    // überlappt die Box das Band der Hülle, schiebt der kürzeste Weg den Wagen heraus (pos mutiert, der Schub reist in h.schub
    // für die Fahrt). DIE GEDREHTE BOX (D5, Welle L — die Haus-Hülle `HausBox`): ihre Achsen und Halb-Maße sind die der `obb`,
    // die Welt-AABB bleibt der Vorfilter der Leser. Vorher löste die Hülle gegen die Welt-AABB (eine 34° gedrehte Wand
    // 12 × 0,8 m: der Wagen hielt 2,36 m vor der Wand), bis physik.K2 Staffel 2 als Rechteck (die runde Ecke des Bugs stand
    // an der 11°-Mauer 8,8 cm vor ihr, sobald das Rechteck die Gestalt umschloss).
    _resolveHuelleVsAABB(box, pos, h) {
        if (!(box.topY > h.unten && box.botY < h.oben)) return;
        const ob = box.obb;
        // die Achsen der Box in der Welt (lokal x → (c, −s), lokal z → (s, c); `HausBox`) und ihre Halb-Maße
        const b1x = ob ? ob.c : 1;
        const b1z = ob ? -ob.s : 0;
        const b2x = ob ? ob.s : 0;
        const b2z = ob ? ob.c : 1;
        const ex = ob ? ob.hx : (box.maxX - box.minX) * 0.5;
        const ez = ob ? ob.hz : (box.maxZ - box.minZ) * 0.5;
        const cx = pos.x - (ob ? ob.cx : (box.minX + box.maxX) * 0.5);
        const cz = pos.z - (ob ? ob.cz : (box.minZ + box.maxZ) * 0.5);
        let best = Infinity;
        let ax = 0;
        let az = 0;
        for (let j = 0; j < h.n; j++) {
            const ux = h.wx[j];
            const uz = h.wz[j];
            const ov =
                h.h[j] + ex * Math.abs(b1x * ux + b1z * uz) + ez * Math.abs(b2x * ux + b2z * uz) + cx * ux + cz * uz;
            if (ov <= 0) return; // getrennt
            if (ov < best) {
                best = ov;
                ax = -ux;
                az = -uz;
            }
        }
        for (let i = 0; i < 4; i++) {
            const wx = i === 0 ? b1x : i === 1 ? -b1x : i === 2 ? b2x : -b2x;
            const wz = i === 0 ? b1z : i === 1 ? -b1z : i === 2 ? b2z : -b2z;
            const dl = wx * h.fX + wz * h.fZ;
            const dq = wx * h.qX + wz * h.qZ;
            let tief = Infinity; // die Ecke der Hülle, die am weitesten gegen diese Seite steht
            for (let p = 0; p < h.m; p++) tief = Math.min(tief, h.pl[p] * dl + h.pq[p] * dq);
            const ov = (i < 2 ? ex : ez) - tief - (cx * wx + cz * wz);
            if (ov <= 0) return;
            if (ov < best) {
                best = ov;
                ax = wx;
                az = wz;
            }
        }
        pos.x += ax * best;
        pos.z += az * best;
        h.schub.push(ax * best, az * best);
        if (h.schubQuelle) h.schubQuelle.push(h.quelle || null);
    }

    // DAS GLEITEN AN DER WAND (PM_ClipVelocity, Quake/Source) — DIE Schleife des EINEN Kontakt-Lösers für beide Körper: die
    // Kapsel (`_stepCharacter` 5b) und die Hülle des Wagens (`_fahrHuelleKontakt`; vorher eine Kopie, Gegenprüfung 07.10.).
    // `wand(nx, nz, vx, vz)` meldet am Kandidaten den Kontakt-Punkt {x, y, z} oder null; je Kontaktebene fällt die
    // Normal-Komponente der Geschwindigkeit (n = horizontale Spur der `_fieldGradient`-Außennormale am Kontakt-Punkt), bis
    // SLIDE_CLIP_PLANES Ebenen, jede Iteration am NEUEN Kandidaten; |∇| ≈ 0 oder rein vertikale Normale → fail-closed
    // Voll-Stopp (nie eindringen). Schreibt {x, z, vx, vz} in `aus`.
    _wandGleiten(x0, z0, vx, vz, dt, wand, aus) {
        let nx = x0 + vx * dt;
        let nz = z0 + vz * dt;
        let w = vx !== 0 || vz !== 0 ? wand(nx, nz, vx, vz) : null;
        if (w) {
            const nrm = this._kopplungClipN || (this._kopplungClipN = {});
            let frei = false;
            for (let pl = 0; pl < AnazhRealm.SLIDE_CLIP_PLANES; pl++) {
                this._fieldGradient(w.x, w.y, w.z, nrm);
                const nh = Math.hypot(nrm.x, nrm.z);
                if (!(nrm.mag > 1e-6) || !(nh > 1e-4) || !Number.isFinite(nh)) break; // NaN-Wand
                const nhx = nrm.x / nh;
                const nhz = nrm.z / nh;
                const into = vx * nhx + vz * nhz;
                if (into >= -1e-9) break; // keine Bewegung mehr IN die Ebene → festgefahren
                vx -= nhx * into; // PM_ClipVelocity: die Ebenen-Normal-Komponente fällt
                vz -= nhz * into;
                nx = x0 + vx * dt;
                nz = z0 + vz * dt;
                w = wand(nx, nz, vx, vz);
                if (!w) {
                    frei = true;
                    break;
                }
            }
            if (!frei) {
                nx = x0; // fail-closed: der Voll-Stopp vor der Wand (nie eindringen)
                nz = z0;
                vx = 0;
                vz = 0;
            }
        }
        aus.x = nx;
        aus.z = nz;
        aus.vx = vx;
        aus.vz = vz;
        return aus;
    }

    // DER KONTAKT DER HÜLLE im EINEN Kontakt-Löser (`_stepCharacter` ruft ihn für den gerittenen Gesetz-Wagen statt der
    // Kapsel-Schritte 5b · 6 · 7): (1) GELÄNDE — ragt das Feld an einem Umriss-Punkt steil über Ebene + Stufe (oder auf
    // Brust-Höhe), gleitet der Wagen an der Wand (`_wandGleiten`, dieselbe Schleife wie die Kapsel; sonst steht er); (2) BAUWERKE — das Rechteck gegen die Blocker-AABBs im EINEN Struktur-Löser
    // (`_stepCharacterStructures` mit der Hülle als Körper; ein Stamm dünner als die Rad-Stufe
    // wird überrollt — der Hasel-Trieb hält keinen Wagen, der Kiefern-Stamm schon); (3) KREATUREN — das Rechteck gegen
    // den Leib eines Wesens (`_kreaturLeib`, D2: derselbe Leib, mit dem das Tier gegen jede Hülle löst). Was die Hülle
    // schiebt, nimmt der Fahrt die Normal-Komponente. Liefert {x, z, vx, vz}.
    // DIE WAND DES GELÄNDES an einem Punkt (px, pz) der Hülle über der Ebene `yE` ihrer Räder — EINE Regel für den Kontakt
    // der Hülle (`_fahrHuelleKontakt`) und den Platz eines Wagens (`_fahrStandFrei`): Feld über Ebene + Rad-Stufe ist eine
    // Wand, wenn seine Fläche steiler steht als die Ebenen-Klammer des Kerns (ein Hang, den die Räder nehmen, hebt den Wagen —
    // er hält ihn nicht) und, in Fahrt (wx, wz ≠ 0), dem Wagen zugewandt ist; Feld auf Brust-Höhe ist immer eine Wand.
    // Liefert den Kontakt-Punkt {x, y, z} oder null.
    _fahrGelaendeWand(px, pz, yE, k, wx, wz) {
        const ctx = this._terrainColumnContext(px, pz);
        const yS = yE + k.stufe + 0.02;
        if (this._fieldSolid(px, yS, pz, ctx)) {
            const n = this._fahrHuelleN || (this._fahrHuelleN = {});
            this._fieldGradient(px, yS, pz, n);
            const steilY = Math.cos(AnazhRealm._fahrSchrittGesetz().S.ebeneMax); // die Ebenen-Klammer des Kerns
            if (!(n.mag > 1e-6) || (n.y < steilY && ((wx === 0 && wz === 0) || n.x * wx + n.z * wz < 0)))
                return { x: px, z: pz, y: yS };
        }
        const brust = Math.min(k.dach, 1.2);
        if (this._fieldSolid(px, yE + brust, pz, ctx)) return { x: px, z: pz, y: yE + brust };
        return null;
    }

    _fahrHuelleKontakt(entry, k, x0, z0, vx, vz, dt, meldet = true) {
        const fz = entry._fahr;
        const ry = Number.isFinite(entry._rideYaw) ? entry._rideYaw : 0;
        const fX = Math.sin(ry);
        const fZ = Math.cos(ry);
        const qX = Math.cos(ry);
        const qZ = -Math.sin(ry);
        const tS = Math.tan(fz.steig || 0);
        const tW = Math.tan(fz.wank || 0);
        // die Ebene der Räder um die Lage, an der der Fahr-Schritt sie stellte (die Lage vor diesem Schritt: x0/z0)
        const ebene = (px, pz) => {
            const dx = px - x0;
            const dz = pz - z0;
            return fz.y + tS * (dx * fX + dz * fZ) + tW * (dx * qX + dz * qZ);
        };
        // (1) GELÄNDE: die führenden Umriss-Punkte gegen das Feld. Eine WAND ist Feld über Ebene + Stufe, dessen Fläche
        // steiler steht als die Ebenen-Klammer (ein Hang, den die Räder nehmen, hebt den Wagen — er hält ihn nicht) UND dem
        // Wagen zugewandt ist, oder Feld auf Brust-Höhe. Zeigt die Fläche in die Fahrt, ist sie die Rückseite einer Kuppe
        // (Leben-Schau 07.10., Spaltkante −904/−975: der Rand fällt zum 23-m-Spalt, seine Fläche zeigt mit n·Fahrt 0,97 nach
        // vorn — die Gleit-Schleife fand keine Bewegung in die Ebene und stoppte den Wagen aus 11,44 m/s in EINEM Schritt,
        // Gas danach 0,00 m); die Vertikale des Kerns trägt ihn über die Kante, er fällt.
        const wandAm = (ox, oz, wx, wz) => {
            for (const p of k.umriss) {
                const nx = p.nl * fX + p.nq * qX;
                const nz = p.nl * fZ + p.nq * qZ;
                if (nx * wx + nz * wz <= 0) continue; // nur, wohin die Hülle fährt
                const px = ox + p.l * fX + p.q * qX;
                const pz = oz + p.l * fZ + p.q * qZ;
                const w = this._fahrGelaendeWand(px, pz, ebene(px, pz), k, wx, wz);
                if (w) return w;
            }
            return null;
        };
        // das Gleiten an der Wand ist DIE Schleife des Kontakt-Lösers (`_wandGleiten`, wie die Kapsel in Schritt 5b)
        const gl = this._wandGleiten(x0, z0, vx, vz, dt, wandAm, this._fahrHuelleGl || (this._fahrHuelleGl = {}));
        const nx = gl.x;
        const nz = gl.z;
        vx = gl.vx;
        vz = gl.vz;
        // (2) BAUWERKE — der Stand dieses Schritts an die Hülle (Gier, Nick und Wank, mit denen `_wagenLage` den
        // Wagen zeichnet; ein Teile-Werk trägt seine Ecken am Boden); zwei Durchgänge (eine Ecke zwischen zwei Boxen).
        const neigt = entry._fahrAchseX ? 1 : 0;
        const rp = -neigt * ((fz.steig || 0) + (fz.fNick || 0));
        // der gekippte Aufbau (form#2): die Hülle liegt, wie `_wagenLage` ihn zeichnet — die Rolle um den Kipp, die Ecken quer um
        // den Versatz der Stütze (`_rideKippX/Z` liegt auf der Quer-Achse der Hülle: _rideYaw = yaw + π/2)
        const kipp = fz.kipp && entry._fahrSatz && entry._fahrSatz.kipp ? fz.kipp : 0;
        this._fahrHuelleStellen(
            k,
            fX,
            fZ,
            rp,
            neigt * ((fz.wank || 0) + (fz.fWank || 0)) + kipp,
            fz.y + k.stufe,
            fz.y + k.dach,
            kipp ? (entry._rideKippX || 0) * qX + (entry._rideKippZ || 0) * qZ : 0
        );
        const pos = this._fahrHuellePos || (this._fahrHuellePos = { x: 0, z: 0 });
        pos.x = nx;
        pos.z = nz;
        for (let pass = 0; pass < 2; pass++) {
            this._stepCharacterStructures(pos, 0, 0, 0, k);
        }
        // DER SCHUB JE SCHRITT IST BEGRENZT (Hangfuß-Falle, Leben-Schau 07.10.: die flache Box eines Glutbrunnens lag unter
        // dem Band der Hülle, bis der Wagen am Hangfuß absank — dann löste der Löser die ganze Überlappung auf einmal und
        // versetzte ihn in EINEM Schritt 0,97 m quer): eine Box nimmt zurück, was der Wagen in DIESEM Schritt in sie hinein
        // fuhr, und entdringt darüber hinaus höchstens eine Rad-Stufe je Schritt (die Stufe der Vertikale, `k.stufe`) — eine
        // tiefe Überlappung löst sich über Schritte, nie als Satz (die Entdringungs-Grenze der Physik-Engines).
        {
            const bx = pos.x - nx;
            const bz = pos.z - nz;
            const bd = Math.hypot(bx, bz);
            if (bd > 1e-9) {
                const hinein = Math.max(0, -((nx - x0) * bx + (nz - z0) * bz) / bd);
                const kappe = hinein + k.stufe;
                if (bd > kappe) {
                    pos.x = nx + (bx * kappe) / bd;
                    pos.z = nz + (bz * kappe) / bd;
                }
            }
        }
        // (3) KREATUREN — das Rechteck gegen den LEIB eines Wesens (D2, Welle L): `_kreaturLeib`, die EINE Größe je Tier, mit
        // der das Tier selbst gegen jede Hülle löst (`_kreaturHuellenKontakt`) — drei Achsen längs seiner Gier (−halb · 0 ·
        // +halb), je Achse sein Radius, die Höhe vom Fuß bis zum Kopf; das Band der Hülle zählt wie eine Box für das Tier
        // (über der Stufe seines Fußes, unter seinem Kopf). Je Achse der nächste Punkt des Rechtecks; liegt die Achse im
        // Rechteck, der kürzeste Weg hinaus. Vorher ein ZWEITER Leib: der Kreis VERHALTEN.separation × bodySize um die
        // Mitte (beim Bären 0,64 m gegen den Leib-Radius 0,19 m — der Wagen hielt 0,46 m vor der Flanke).
        // Der Spieler zu Fuß ist ein Leib wie ein Tier (0710-4): eine Achse, seine Kapsel r PLAYER_WALL_RADIUS, vom Fuß bis
        // über den Kopf — ein rutschender Wagen schiebt ihn nicht durch, er stößt ihn (der eigene, gerittene Wagen nie).
        const wesen = this.state.creatures;
        const pmK = this.state.playerMesh;
        const spielerLeib =
            pmK &&
            pmK.position &&
            !(this.state.player && this.state.player.mountedArch != null) &&
            Math.abs(pmK.position.x - pos.x) <= 12 &&
            Math.abs(pmK.position.z - pos.z) <= 12;
        if ((wesen && wesen.length) || spielerLeib) {
            const leib = this._fahrLeib || (this._fahrLeib = {});
            const stufeTier = AnazhRealm.PLAYER_STEP_UP;
            const koerper = this._fahrLeibKoerper || (this._fahrLeibKoerper = []);
            koerper.length = 0;
            if (wesen) for (const cr of wesen) koerper.push(cr);
            if (spielerLeib) koerper.push(pmK);
            for (const cr of koerper) {
                if (!cr || !cr.position) continue;
                if (Math.abs(cr.position.x - pos.x) > 12 || Math.abs(cr.position.z - pos.z) > 12) continue;
                if (cr === pmK) {
                    const fd = AnazhRealm.PLAYER_FOOT_OFFSET;
                    leib.radius = AnazhRealm.PLAYER_WALL_RADIUS;
                    (leib.rad || (leib.rad = [0, 0, 0]))[1] = leib.radius;
                    leib.halb = 0;
                    leib.hoehe = 2 * fd + stufeTier;
                    leib.fx = 0;
                    leib.fz = 1;
                    leib.fuss = cr.position.y - fd;
                } else {
                    this._kreaturLeib(cr, 0, leib);
                    leib.fuss = cr.position.y;
                }
                if (k.oben <= leib.fuss + stufeTier || k.unten >= leib.fuss + leib.hoehe) continue;
                for (let o = leib.halb > 0 ? -1 : 0; o <= (leib.halb > 0 ? 1 : 0); o++) {
                    const rc = leib.rad[o + 1]; // je Achse ihr Radius (`_kreaturLeib`)
                    // der Abstand der Achse zur Hülle: die größte Stütz-Differenz über ihre Richtungen (innen negativ), der
                    // Schub längs DER Fläche, durch die sie in diesem Schritt kam — die Fläche, vor der sie an der Lage davor
                    // (x0, z0) lag (die Seite des Eintritts, wie die Wand des Tiers „von AUSSEN"). Der kürzeste Weg hinaus
                    // allein schob bei 81,67 m/s (1,36 m je Schritt) die End-Achse eines quer stehenden Bären durch die runde
                    // Ecke des Bugs zur Seite, und der Wagen fuhr durch ihn (gate:kollision-bild, 4 von 4 Takten)
                    const ax = cr.position.x + leib.fx * o * leib.halb;
                    const az = cr.position.z + leib.fz * o * leib.halb;
                    let [d, jd, d0, j0] = [-Infinity, 0, -Infinity, 0];
                    for (let j = 0; j < k.n; j++) {
                        const e = (ax - pos.x) * k.wx[j] + (az - pos.z) * k.wz[j] - k.h[j];
                        const e0 = (ax - x0) * k.wx[j] + (az - z0) * k.wz[j] - k.h[j];
                        if (e > d) [d, jd] = [e, j];
                        if (e0 > d0) [d0, j0] = [e0, j];
                    }
                    if (d >= rc) continue;
                    if (d0 >= rc) [jd, d] = [j0, (ax - pos.x) * k.wx[j0] + (az - pos.z) * k.wz[j0] - k.h[j0]];
                    let sx = -k.wx[jd] * (rc - d);
                    let sz = -k.wz[jd] * (rc - d);
                    // Ein Wesen schiebt keinen Wagen: der Schub nimmt höchstens zurück, was der Wagen in DIESEM Schritt auf
                    // das Wesen zu fuhr (läuft es selbst in den stehenden Wagen, bleibt der Wagen stehen — das Ausweichen
                    // ist Sache des Wesens).
                    const sd = Math.hypot(sx, sz);
                    if (sd > 1e-9) {
                        const hin = -((pos.x - x0) * sx + (pos.z - z0) * sz) / sd;
                        const kappe = Math.max(0, Math.min(sd, hin));
                        sx *= kappe / sd;
                        sz *= kappe / sd;
                    }
                    pos.x += sx;
                    pos.z += sz;
                    k.schub.push(sx, sz);
                    k.schubQuelle.push(cr);
                }
            }
        }
        // KEIN SCHUB INS GELÄNDE (Befund 07.10., Fahr-Linse S4: ein beim Remesh auf den Wagen gestreuter Felsbogen schob ihn
        // 3,3 m in den Hang — 2,43 m unter dem Boden, und die Wand-Regel der Vertikale hielt ihn dort für immer): trifft die
        // geschobene Lage eine Wand in Schub-Richtung, bleibt die Hülle am Kandidaten (fail-closed, nie eindringen); der
        // Schub nimmt der Fahrt trotzdem die Komponente in die Berührung.
        const schubX = pos.x - nx;
        const schubZ = pos.z - nz;
        if ((schubX !== 0 || schubZ !== 0) && wandAm(pos.x, pos.z, schubX, schubZ)) {
            pos.x = nx;
            pos.z = nz;
        }
        // DER STOSS (das EINE Impuls-Gesetz, AnazhRealm.STOSS — 0710-2): je Gegner EIN Stoß längs der Summe seiner Schübe
        // (ein Baum trägt 44 Boxen, er stößt einmal). Ein starrer Gegner (Bauwerk, Fels, Baum) wirft den Wagen mit
        // seiner Stoß-Zahl zurück; ein Wagen und ein Leib bekommen ihren Impuls nach Masse (Kern und Leib), der Wagen behält,
        // was ihm bleibt. Vorher nahm die Hülle der Fahrt nur die Komponente in die Berührung — ein Stopp ohne Folge.
        const ST = AnazhRealm.STOSS;
        const mW = this._fahrMasse(entry, entry._fahrSatz && entry._fahrSatz.m);
        const gegner = this._fahrStossGegner || (this._fahrStossGegner = new Map());
        gegner.clear();
        for (let i = 0; i < k.schub.length; i += 2) {
            const q = k.schubQuelle[i >> 1] || null;
            let g = gegner.get(q);
            if (!g) gegner.set(q, (g = { x: 0, z: 0 }));
            g.x += k.schub[i];
            g.z += k.schub[i + 1];
        }
        let dvEigen = 0;
        let aufprall = 0;
        let gegnerStoff = null;
        for (const [q, g] of gegner) {
            const d = Math.hypot(g.x, g.z);
            if (!(d > 1e-9)) continue;
            const nx = g.x / d; // vom Gegner zum Wagen
            const nz = g.z / d;
            // der Gegner in der Sprache des Gesetzes (`_stossKoerper`: Tier · Spieler zu Fuß · freier Körper · Wagen); keiner davon
            // = starr. Ein freier Körper (physik.K3) wird in der Mitte des Bands getroffen, in dem Hülle und seine Box sich überlappen.
            if (q && q._frei) this._freiStossHoehe(q, k.unten, k.oben);
            const G =
                q && q !== entry
                    ? this._stossKoerper(q, this._fahrStossGegnerK || (this._fahrStossGegnerK = {}))
                    : null;
            const leib = !!(G && G.art !== "wagen" && G.art !== "frei");
            const wagen = !!(G && G.art === "wagen");
            // die RELATIVE Geschwindigkeit längs der Normalen: gleitet der Gegner schon schneller fort, als der Wagen
            // nachkommt, stößt nichts (Befund gate:fahr-leben L5: der Bär rutschte nach dem ersten Stoß fort, die Hülle
            // berührte ihn weiter, und jeder Schritt stieß ihn erneut mit der vollen Fahrt — 7,92 → 1,71 m/s)
            const hinein = -((vx - (G ? G.vx : 0)) * nx + (vz - (G ? G.vz : 0)) * nz);
            if (!(hinein > 0)) continue;
            const mG = G ? G.m : Infinity;
            const e = leib ? ST.stossZahl.leib : wagen ? ST.stossZahl.wagen : ST.stossZahl.starr;
            // ohne Masse des eigenen Wagens (ein Werk ohne Fahr-Satz) nimmt die Berührung nur die Komponente
            const J = mW > 0 ? AnazhRealm._stossImpuls(mW, mG, hinein, e) : 0;
            const dv = mW > 0 ? J / mW : hinein;
            vx += nx * dv;
            vz += nz * dv;
            if (G) this._stossAuf(G, -nx, -nz, J / mG);
            dvEigen = Math.max(dvEigen, dv);
            if (hinein > aufprall) {
                aufprall = hinein;
                // der Stoff des Gegners (halten.K2): ein Leib seine Zeile, ein Wagen seine Hülle, ein Bauwerk sein Werk, das
                // Starre ohne Eintrag (Fels) der Stoff des Felds am Stoß
                gegnerStoff = leib
                    ? this._leibStoff(G.art !== "tier")
                    : wagen
                      ? this._wagenStoff(q)
                      : q && q.type
                        ? this._werkStoff(q)
                        : this._terrainMaterialAt(pos.x, pos.z, fz.y + k.stufe);
            }
        }
        if (meldet && aufprall >= ST.ereignisMs)
            this._stossEreignis(
                gegnerStoff,
                dvEigen,
                { x: pos.x, y: fz.y + k.stufe, z: pos.z },
                this._wagenStoff(entry)
            );
        return { x: pos.x, z: pos.z, vx, vz };
    }

    // DER FAHR-SATZ EINES GESTOSSENEN (das EINE Impuls-Gesetz): ein Werk mit Fahr-Gesetz (Studio-Wagen, Kern-Profil) trägt
    // seine Masse im Fahr-Satz; alles andere ist starr.
    _fahrStossSatz(entry) {
        if (!entry || !entry.position) return null;
        const prof = this._vehicleProfile(entry);
        const G = prof ? this._fahrSatz(entry, prof) : null;
        return G && G.m > 0 ? G : null;
    }

    // DER GESTOSSENE WAGEN (das EINE Impuls-Gesetz): ein geparkter Wagen bekommt seinen Impuls als Fahrt im eigenen Rahmen
    // (vlong/vlat des Kerns) und rutscht im Nachlauf mit der Handbremse (`_fahrNachlauf`), bis er steht.
    // DIE GESCHWINDIGKEIT EINES ANDEREN WAGENS (m/s, Welt-XZ) aus seinem Fahr-Zustand (die Umkehr von _fahrWagenStoss);
    // ein Wagen ohne Fahr-Zustand steht.
    _fahrWagenGeschw(entry) {
        const fz = entry && entry._fahr;
        if (!fz || !Number.isFinite(fz.yaw) || !Number.isFinite(fz.vlong) || !Number.isFinite(fz.vlat)) return null;
        const cy = Math.cos(fz.yaw);
        const sy = Math.sin(fz.yaw);
        return { x: fz.vlong * cy - fz.vlat * sy, z: -fz.vlong * sy - fz.vlat * cy };
    }
    _fahrWagenStoss(entry, G, dvx, dvz) {
        const pl = this.state.player;
        if (pl && pl.mountedArch === entry.id) return;
        const { vc } = AnazhRealm._fahrSchrittGesetz();
        let fz = entry._fahr;
        if (!fz || !Number.isFinite(fz.y)) {
            const ry = Number.isFinite(entry.rotationY) ? entry.rotationY : 0;
            const fahrt = entry._fahrAchseX ? ry + Math.PI / 2 : ry; // die Umkehr von _rittGier
            fz = entry._fahr = vc.fahrZustand(entry.position.x, entry.position.z, fahrt - Math.PI / 2);
            vc.fahrStand(fz, G, this._fahrBoden(entry), 0);
            if (!Number.isFinite(fz.y)) return;
        }
        // DIE HAFTUNG DER BREMSE (0710-4): ein abgestellter Wagen steht mit Handbremse — sie nimmt je Sim-Schritt bis zu
        // handDecel · dt eines Stoßes auf (der Kern: G.handDecel), erst der Rest bewegt ihn. Vorher fuhr der Wagen jeden
        // Stoß im selben Schritt, bevor die Bremse griff: ein Spieler, der mit W gegen einen geparkten GT drückte, schob ihn
        // 0,27 m in 4 s (gate:fahr-leben L6).
        const dv = Math.hypot(dvx, dvz);
        const haft = (Number.isFinite(G.handDecel) ? G.handDecel : 0) * AnazhRealm.FIXED_DT;
        if (!(dv > haft)) return;
        const rest = (dv - haft) / dv;
        dvx *= rest;
        dvz *= rest;
        const cy = Math.cos(fz.yaw);
        const sy = Math.sin(fz.yaw);
        fz.vlong += dvx * cy - dvz * sy;
        fz.vlat += -dvx * sy - dvz * cy;
        entry._fahrSatz = G;
        (this._fahrLos || (this._fahrLos = new Set())).add(entry);
    }

    // DAS STOSS-EREIGNIS (das EINE Impuls-Gesetz): ein Aufprall erreicht Kamera, Klang und BILD — der Kamera-Ruck über den EINEN
    // Landungs-Dip (_landImpactPending, wie der Treffer) mit dem Sprung der eigenen Fahrt (am leichten Tier klein, am Fels
    // voll), Klang und Funken über das Stoff-Paar Hülle × Gegner (`_trefferPaar`; stumm ohne Symphonie); das Bild dieses
    // Schritts zeichnet die Lage des Stoßes (`_stossImSchritt`, der Leser `_loopFixedStep`).
    _stossEreignis(gegner, dv, ort, eigen) {
        this.state._stossImSchritt = true;
        const G = AnazhRealm._arenaGesetz().gefuehl;
        const e = Math.max(0, Math.min(1, dv / AnazhRealm.STOSS.ruckRefMs));
        this.state._landImpactPending = Math.max(
            this.state._landImpactPending || 0,
            G.dipMin + (G.dipMax - G.dipMin) * e
        );
        this._trefferPaar(eigen, gegner, ort, e);
    }

    // ===== DER FELD-NATIVE KAPSEL-CHARACTER-CONTROLLER =====
    // Treibt den Spieler aus dem Dichtefeld (`_field*`-Helfer) — deterministisch, kein BVH-Build, ein
    // gecarvter Tunnel ist sofort begehbar. Die Bewegungs-LOGIK bleibt EINE Quelle:
    // `_loopPlayerMovement` schreibt die horizontale Intent-Velocity in `state.playerVel`, dieser
    // Controller liest sie und integriert vertikal/Kollision selbst (vy lebt in `_fieldVy`).
    _stepCharacter(delta, currentTime) {
        const s = this.state;
        const mesh = s.playerMesh;
        if (!mesh || !s.playerVel) return;
        const dt = Math.min(0.1, Math.max(0.0001, delta));
        const footDrop = AnazhRealm.PLAYER_FOOT_OFFSET; // Füße = position.y − footDrop (Box-Unterkante)

        // 1. Velocity lesen: horizontal = die Intent-Velocity aus `_loopPlayerMovement`
        //    (feld-eigen in `state.playerVel`). vy = feld-eigen (`_fieldVy`); ein frischer
        //    Sprung (handleJump schrieb playerVel.y = jumpPower) wird übernommen.
        const vBody = s.playerVel;
        // DAS GERÄT FÜHRT (w4-koerper-park): solange ein Verb seine Lage trägt (der Sitz der Schaukel, die Sprosse, der Holm),
        // steht der Leib dort, wo das Gesetz ihn hält — kein Kontakt-Löser (wie im Sattel). Endet es, beginnt der freie Leib an
        // seiner letzten Lage (`_verbLage`).
        const verb = s.leibVerb;
        if (verb && verb.lage) {
            mesh.position.set(verb.lage[0], verb.lage[1] + footDrop, verb.lage[2]);
            s._groundedCache = false;
            s._groundedCachedAt = s._simZeit;
            s._fieldWasGrounded = false;
            s._kapselTraegerY = NaN;
            s._kapselStruktur = false;
            return;
        }
        if (s._verbLage) {
            mesh.position.set(s._verbLage[0], s._verbLage[1] + footDrop, s._verbLage[2]);
            s._verbLage = null;
        }
        let vx = vBody.x();
        let vz = vBody.z();
        // der frische Sprung-Impuls (koerper-core `leibImpuls`): schrieb der Plan einen Sprung, übernimmt ihn die Vertikale
        let vy = AnazhRealm._leibTakt().leibImpuls(s);

        // 3. WASSER — die EINE Wasser-Wahrheit am Körper (`_koerperWasser`: der Spiegel, den das Auge sieht, über dem
        //    Grund unter dem Körper). Der Körper liegt nach seiner GESTALT im Wasser: er SCHWIMMT, sobald die Säule über
        //    dem Grund seine Brustkorb-Linie übersteigt (`_schwimmBrustM`, koerper-core) — der Auftrieb hält dann die
        //    Wasserlinie am Brustkorb; flacher WATET er (geerdet, der Fuß im Wasser, der Schritt platscht). Schwimmen ist
        //    ein eigener Zustand: nicht Luft (Beschleunigung, Landung) und nie vom Boden-Snap gegriffen. Das trägt nur, was
        //    nicht dichter ist als Wasser (`_leibGetragen`, ρ der Stoff-Zeile, physik K1): ein dichterer Leib sinkt und geht
        //    auf dem Grund.
        const feet0 = mesh.position.y - footDrop;
        const brustM = AnazhRealm._schwimmBrustM();
        const grund0 = this._koerperGrund(
            mesh.position.x,
            feet0 + AnazhRealm.PLAYER_STEP_UP,
            mesh.position.z,
            AnazhRealm.PLAYER_STEP_UP + AnazhRealm.HYDROSPHERE.carveLakeBedDepth + brustM
        );
        // Ohne Grund in Reichweite (tiefes Wasser, eine hohe Höhlen-Halle) urteilt die Wahrheit an den Füßen — die Decke
        // (D11) gilt auch dort.
        const waterY = this._koerperWasser(mesh.position.x, mesh.position.z, grund0 !== null ? grund0 : feet0);
        const schwimmt =
            waterY > feet0 &&
            (waterY - feet0 > brustM || grund0 === null || waterY - grund0 > brustM) &&
            this._leibGetragen(true);
        s.playerUnderwater = schwimmt;
        s.playerEyesUnderwater = waterY > feet0 && mesh.position.y + 1.6 < waterY;

        // 4. Vertikale Integration. Im Wasser: Schwimm-Auftrieb (dieselbe reine Funktion) zur Brustkorb-Linie;
        //    an Land: Schwerkraft, gecappt (Anti-Tunneling, wie der Ammo-Fall-Cap −25).
        if (schwimmt) {
            // SCHWIMM-HEIMAT — Drag + Ausdauer aus dem koerperstudio-Gesetzbuch:
            // aktive Züge (Shift-Tauchen / Space-Auftauchen) zehren ausdauerProS;
            // erschöpft (stamina 0) trägt NUR der Auftrieb den Körper zur
            // Oberfläche (kein Ertrinken — die Züge versiegen, das Wasser hebt).
            const SG = AnazhRealm._schwimmGesetz();
            let dive = s.verbTafel.sprint;
            let rise = s.verbTafel.sprung;
            const pl = s.player;
            if (pl && (dive || rise)) {
                if (pl.stamina > 0) pl.stamina = Math.max(0, pl.stamina - SG.ausdauerProS * dt);
                if (pl.stamina <= 0) {
                    dive = false;
                    rise = false;
                }
            }
            // Die Tiefe unter der Wasserlinie des Körpers: Füße am Spiegel − Brustkorb-Linie. Das Wasser bremst die
            // Horizontale nur ohne Zug (`_loopPlayerMovement`, schwimmen.drag) — bis V18.531 bremste es JEDEN Schritt
            // auch den Zug (Kraulen 0,141 m/s = 14 % des Gesetzes).
            vy = this._swimVerticalVelocity(vy, waterY - brustM - feet0, dive, rise);
        } else {
            // AN LAND der EINE Takt (koerper-core `leibFall`): der Griff des Kletterns ersetzt die Schwere (W + frische Wand +
            // Ausdauer, der Steig-Wert reist im koerperstudio-Gesetzbuch), sonst fällt der Leib, gedeckelt gegen das Tunneln
            vy = AnazhRealm._leibTakt().leibFall(s, vy, s.gravity, dt);
            // SOLANGE DER ORT DER REISE BAUT, RUHT DIE SCHWERE (A162): unter den Füßen steht noch kein Körper des Ziels, und der
            // Griff `_spielerAufGrund` setzt ihn nach dem Boden auf sein Gesetz — bis hier fiel er im Bau (:4496 05:39, 30 m im Berg),
            // und bis der Boden unter ihm gezeichnet ist (`_reiseBaut`): zwischen Tausch und Netz fiel er 22 m (OMEN 17.12.)
            if (this._reiseBaut() && vy < 0) vy = 0;
        }
        // IM SATTEL führt das Gefährt die Vertikale (Welle L, Q1 F-D10): der Reiter sitzt — kein Fall, kein Boden-Snap
        // (Schritt 8); den Sitz setzt `_rittSchritt` im selben Sim-Schritt aus der Ebene der Räder. Vorher fiel die
        // Kapsel je Schritt frei und galt in 421 von 421 Frames als „in der Luft" (0,425 m über dem Haft-Band).
        const geritten = !!(s.player && s.player.mountedArch !== null && s.player.mountedArch !== undefined);
        if (geritten) vy = 0;

        // 4b. STRÖMUNG — die EINE Kopplung jedes Körpers im Wasser (Spieler, Boot, Tier): er bewegt sich RELATIV zum
        // Wasser, das Wasser trägt ihn mit (`_waterFlowAt`, EINE Quelle): v_Welt = v_eigen + Strömung. Gate: der
        // Schwimmer oder das gerittene schwimmende Gefährt (`_afloat`, von `_tickMountedMovement` gestempelt); Land-Läufer
        // und Watende nie. Der Körper integriert v_Welt (Wand-Klip und Kollision inbegriffen), `playerVel` behält das
        // Eigene. Bis V18.531 zwei Gesetze: der Spieler mit Schlupf (v += (Strom − v)·0,3 je Schritt, ruhend ~0,56 ×
        // Strömung), das Tier additiv.
        let stromX = 0;
        let stromZ = 0;
        {
            const rideEntry = this._mountedEntry;
            const afloat = !!(
                rideEntry &&
                s.player &&
                rideEntry.id === s.player.mountedArch &&
                rideEntry._afloat === true
            );
            if (schwimmt || afloat) {
                const fl = this._waterFlowAt(mesh.position.x, mesh.position.z);
                if (fl) {
                    stromX = fl.x;
                    stromZ = fl.z;
                    vx += stromX;
                    vz += stromZ;
                }
            }
        }

        // 5. Position vorintegrieren (world units, scaleFactor = 1).
        let nx = mesh.position.x + vx * dt;
        let ny = mesh.position.y + vy * dt;
        let nz = mesh.position.z + vz * dt;

        const feetY = ny - footDrop;
        const headY = ny + footDrop;

        // 5a. IM SATTEL EINES GESETZ-WAGENS ist seine HÜLLE der Körper (Welle L, Q5): ihr Kontakt (Gelände · Bauwerke ·
        // Kreaturen) ersetzt die Kapsel-Schritte 5b · 6 · 7 — vorher hielt die Reiter-Kapsel r 0,35 am Ursprung,
        // und der Bug fuhr 1,97–2,32 m in den Stamm.
        const fahrE =
            geritten && this._mountedEntry && this._mountedEntry.id === s.player.mountedArch
                ? this._mountedEntry
                : null;
        const fahrHuelle = fahrE ? this._fahrHuelle(fahrE) : null;
        if (fahrHuelle) {
            const hk = this._fahrHuelleKontakt(fahrE, fahrHuelle, mesh.position.x, mesh.position.z, vx, vz, dt);
            nx = hk.x;
            nz = hk.z;
            vx = hk.vx;
            vz = hk.vz;
        }

        // 5b. GLEITEN STATT VOLLSTOPP (PM_ClipVelocity, Quake/Source): vor einer nicht erklimmbaren Wand
        // (Terrain im Körperband feetY+STEP_UP..feetY+1.5, unter Augenhöhe → Tunnel-Decken zählen nicht)
        // wird v je Kontaktebene geclippt, v −= n·(v·n), bis SLIDE_CLIP_PLANES Ebenen (jede Iteration am NEUEN
        // Kandidaten); n = horizontale Spur der `_fieldGradient`-Außennormale. |∇| ≈ 0 oder rein vertikale
        // Normale → fail-closed Voll-Stopp (nie Eindringen). Läuft VOR der Struktur-/Kugel-Auflösung. Die Schleife ist
        // DIE des Kontakt-Lösers (`_wandGleiten`, dieselbe für die Hülle des Wagens).
        if (!fahrHuelle && (vx !== 0 || vz !== 0)) {
            const wallLine = feetY + AnazhRealm.PLAYER_STEP_UP + 0.05;
            // Wand-Probe am Kandidaten: (a) Band-Probe feetY+STEP_UP..feetY+1.5 (findet
            // Ledges/Wand-Köpfe im Körperband), (b) Solid-Probe auf Rumpf-Höhe feetY+1.1
            // (fängt die HOHE Wand, deren Kopf über dem Band liegt — dort startet die
            // Band-Probe im Soliden und sieht innerhalb des Bandes keine Kante). Liefert
            // den Kontakt-Punkt (Probe-Höhe für den Gradienten) oder null (frei).
            const pt = this._kopplungWandP || (this._kopplungWandP = { x: 0, y: 0, z: 0 });
            const wallAt = (px, pz) => {
                let y = null;
                const sB = this._fieldSurfaceBelow(px, feetY + 1.5, pz, 1.5 - AnazhRealm.PLAYER_STEP_UP);
                if (sB !== null && sB > wallLine) y = Math.min(sB, feetY + 1.1);
                else if (this._fieldSolid(px, feetY + 1.1, pz)) y = feetY + 1.1;
                if (y === null) return null;
                pt.x = px;
                pt.y = y;
                pt.z = pz;
                return pt;
            };
            const gl = this._wandGleiten(
                mesh.position.x,
                mesh.position.z,
                vx,
                vz,
                dt,
                wallAt,
                this._kopplungGl || (this._kopplungGl = {})
            );
            nx = gl.x;
            nz = gl.z;
            vx = gl.vx;
            vz = gl.vz;
        }

        // 6. STRUKTUR-KOLLISION (feld-native, kein Ammo): die Kapsel gegen die soliden
        //    Part-AABBs naher Bauwerke (`entry.blockerAABBs` — dichte ≥ 0.3, EINE Quelle mit
        //    dem Wasser-Blocker). Wände BLOCKEN horizontal (mutiert nx/nz = gleiten), Dächer/
        //    Plattformen (die Start-Plattform!) TRAGEN → der Spieler steht drauf statt durch
        //    sie zu fallen. Liefert die höchste begehbare Auflage-Oberkante im Snap-Band.
        const structPos = { x: nx, z: nz };
        const schubWagen = this._spielerSchubQuellen || (this._spielerSchubQuellen = []);
        schubWagen.length = 0;
        const structTop = fahrHuelle
            ? -Infinity
            : this._stepCharacterStructures(structPos, feetY, headY, AnazhRealm.PLAYER_WALL_RADIUS, null, schubWagen);
        // DER SPIELER AN EINEM WAGEN (0710-4): schob ein Wagen den Spieler aus seiner Hülle, stoßen sie längs der
        // Schub-Richtung (vom Wagen zum Spieler) — der Wagen bekommt seinen Impuls (er rutscht im Nachlauf), der Spieler
        // seinen (er prallt ab). Vorher hielt die Box den Spieler ohne Folge für den Wagen.
        // Die Geschwindigkeit dieses Schritts ist die lokale (vx, vz): das Paar liest und schreibt sie über playerVel.
        // Ein freier Körper (physik.K3) stößt wie ein Wagen: die Kiste, gegen die der Spieler läuft, bekommt ihren Impuls.
        for (let w = 0; w < schubWagen.length; w += 3) {
            const sd = Math.hypot(schubWagen[w + 1], schubWagen[w + 2]);
            const frei = !!schubWagen[w]._frei;
            if (!(sd > 1e-9) || !(frei || this._fahrStossSatz(schubWagen[w]))) continue;
            if (frei) this._freiStossHoehe(schubWagen[w], feetY, headY);
            vBody.setValue(vx, vBody.y(), vz);
            this._stossPaar(schubWagen[w], mesh, schubWagen[w + 1] / sd, schubWagen[w + 2] / sd);
            vx = vBody.x();
            vz = vBody.z();
        }
        nx = structPos.x;
        nz = structPos.z;
        // DAS EIS (stoffe.K3): ein gefrorener Spiegel unter den Füßen (`_eisAt`) ist eine Auflage — eben, die Sicht steht auf
        // ihm. Die höchste der begehbaren Auflagen (Bauwerk ODER Eis) trägt den Spieler.
        const eisTop = fahrHuelle
            ? null
            : this._eisAt(
                  nx,
                  nz,
                  feetY + AnazhRealm.PLAYER_STEP_UP,
                  footDrop + AnazhRealm.PLAYER_STEP_UP + AnazhRealm.PLAYER_GROUND_SNAP + 4
              );
        const supTop = Math.max(structTop, eisTop === null ? -Infinity : eisTop);

        // 7. TERRAIN-WAND-KOLLISION — nur HORIZONTAL, und VOR dem Boden-Snap (so wird der Spieler
        //    erst aus der Wand geschoben, bevor Schritt 8 vertikal entscheidet → der Anti-Clip
        //    feuert nicht beim bloßen Wand-Berühren). Die Wand-Kugeln beginnen ERST über der
        //    Stufe-hoch-Linie (feetY + STEP_UP): Stufen ≤ STEP_UP fängt der Snap, nur echte Wände
        //    blocken (kein Hängenbleiben am Riser). Die obere Kugel klemmt den Aufstieg an Decken.
        const wR = AnazhRealm.PLAYER_WALL_RADIUS;
        const baseWallY = feetY + AnazhRealm.PLAYER_STEP_UP + wR;
        const p = { x: 0, y: 0, z: 0 };
        const wallYs = fahrHuelle ? [] : [baseWallY, baseWallY + 0.6]; // Rumpf · Schulter/Kopf (die Hülle trug 5a)
        for (let k = 0; k < wallYs.length; k++) {
            p.x = nx;
            p.y = wallYs[k];
            p.z = nz;
            const oy = p.y;
            if (this._fieldResolveSphere(p, wR, null)) {
                nx = p.x; // nur die horizontale Korrektur übernehmen (an Wänden gleiten)
                nz = p.z;
                if (k === wallYs.length - 1 && p.y < oy - 0.001 && vy > 0) vy = 0; // Decke
            }
        }

        // 8. BODEN (vertikal). Die Probe startet bei feetY+STEP_UP. ZWEI Pfade:
        let grounded = false;
        let groundNormalY = 1.0;
        let traegerStruktur = false; // trägt ein Bauwerk/das Eis (supTop) statt des Geländes?
        const probeStart = feetY + AnazhRealm.PLAYER_STEP_UP;
        const buriedDeep = !geritten && this._fieldSolid(nx, probeStart, nz); // Füße > STEP_UP tief im Soliden?
        if (geritten) {
            // der Reiter sitzt auf dem Gefährt (auch im Flug des Wagens: er fliegt mit ihm, nie für sich — die Vertikale
            // trägt der Fahr-Schritt; gate:fahr-leben T misst die Lage selbst: Sitz und Aufstand, nie dieses Flag)
            grounded = true;
        } else if (buriedDeep) {
            // 8a. ANTI-CLIP: stecken die Füße TIEF im Terrain, scannt die Probe AUFWÄRTS zur Oberkante (30 m,
            // nur im seltenen Penetrations-Fall) und setzt den Spieler BEDINGUNGSLOS hoch — er darf NIE im
            // Soliden stecken (sonst Clip durch den Boden auf eine Höhlen-Schicht).
            const top = this._fieldSurfaceBelow(nx, probeStart, nz, 30);
            if (top !== null) {
                ny = top + footDrop;
                if (vy < 0) vy = 0;
                grounded = true;
                groundNormalY = this._fieldGradient(nx, top, nz, {}).y;
            }
        } else {
            let terrSurf = this._fieldSurfaceBelow(
                nx,
                probeStart,
                nz,
                footDrop + AnazhRealm.PLAYER_STEP_UP + AnazhRealm.PLAYER_GROUND_SNAP + 4
            );
            // DIE SCHNEE-DECKE (wetter.K4): der Leib steht um ihren Tritt in ihr, wie jeder Körper (`_koerperGrund`)
            const terrFels = terrSurf; // die Fels-Grenze trägt die Normale des Hangs
            if (terrSurf !== null) terrSurf -= this._schneeTrittAt(nx, terrSurf, nz);
            // 8b. Kein Forward-Block: das Gleiten an Wänden übernimmt Schritt 5b (PM_ClipVelocity).
            // 8c. BODEN-SNAP — die effektive Oberfläche = die HÖHERE aus Terrain UND Struktur.
            const effSurf = Math.max(terrSurf === null ? -Infinity : terrSurf, supTop);
            const wasGrounded = s._fieldWasGrounded === true;
            if (vy <= 0.5) {
                if (effSurf > -Infinity) {
                    const restY = effSurf + footDrop;
                    const gap = ny - restY; // > 0: Oberfläche UNTER den Füßen (Luft/bergab) · ≤ 0: AUF/ÜBER
                    // ZWEI getrennte Fälle (sonst zieht die Haftung den Fallenden wie ein Magnet an):
                    //  (a) AT/ÜBER den Füßen [−STEP_UP .. 0] → Landung ODER Stufe-hoch: rauf-snappen.
                    //      Der Fall landet NATÜRLICH (Füße erreichen den Boden), KEIN Vorab-Sog.
                    //  (b) knapp UNTER den Füßen (0 .. GROUND_SNAP] → Boden-Haftung bergab, NUR wenn
                    //      vorher geerdet (sanft bergab); im Fall NICHT → kein Magnet. Größerer gap
                    //      (Kamm/Klippe) → kein Snap → natürlicher Sprung-Bogen.
                    // Der Schwimmer haftet nie bergab (das Wasser trägt ihn — bis V18.531 zog die Haftung jeden, der
                    // vom Ufer hineinging, Schritt für Schritt am Grund entlang, bis 4,68 m unter den Spiegel).
                    const catchOrStep = gap <= 0 && gap >= -AnazhRealm.PLAYER_STEP_UP;
                    const gentleDownhill = gap > 0 && gap <= AnazhRealm.PLAYER_GROUND_SNAP && wasGrounded && !schwimmt;
                    if (catchOrStep || gentleDownhill) {
                        if (s.isInAir) s._sturzTempo = Math.max(0, -vy); // der Aufprall des Leibs (_loopPhysicsSync)
                        if (s.isInAir && vy < -AnazhRealm.LAND_DIP_MIN_SPEED) {
                            s._landImpactPending = Math.max(s._landImpactPending || 0, -vy);
                        }
                        ny = restY;
                        vy = 0;
                        grounded = true;
                        if (supTop >= (terrSurf === null ? -Infinity : terrSurf)) {
                            groundNormalY = 1.0; // Struktur-/Eis-Auflage: eben per Definition
                            traegerStruktur = true;
                        } else {
                            const gN = this._kopplungSlideN || (this._kopplungSlideN = {});
                            this._fieldGradient(nx, terrFels, nz, gN);
                            groundNormalY = gN.y;
                            // STEILHANG: Gravitation entlang der Ebene. Auf zu steilem Grund (ny < hang.maxSlopeY — dieselbe
                            // Schwelle wie onSteepSlope, aus dem fail-closed Steilhang-Gesetz) rutscht der Körper:
                            // g_t = g − n·(g·n) hat horizontal n.xz·n.y·|g| (bergab per Konstruktion); vertikal führt der
                            // Boden-Snap. NaN-Wand: |∇| ≈ 0 → `_fieldGradient` liefert (0,1,0) → kein Term.
                            // Keine Brems-Kurve auf Steilhang → der Rutsch beschleunigt physikalisch.
                            const hangMaxSlopeY = AnazhRealm._bewegungsBlock("hang", ["maxSlopeY", "malus"]).maxSlopeY;
                            if (gN.mag > 1e-6 && gN.y > 1e-4 && gN.y < hangMaxSlopeY) {
                                const gMag = -s.gravity;
                                vx += gN.x * gN.y * gMag * dt;
                                vz += gN.z * gN.y * gMag * dt;
                            }
                        }
                    }
                }
            }
        }

        // 9. Killplane (wie der Ammo-Pfad): tief unter dem Welt-Boden → auf die Oberfläche.
        const killPlaneY =
            s.worldMeta && s.worldMeta.voxelTerrain ? (s.terrainBaseHeight || 0) - 88 : (s.minHeight || -50) - 30;
        if (ny < killPlaneY) {
            const above = this.findSurfaceAbove(nx, ny, nz);
            ny = above + 0.5 + footDrop;
            vy = 0;
            grounded = false;
        }

        // 9b. DIE TAT DER HÖHLE (A178, `spielerHoehleTat`): steht er auf Gelände, misst die Zelle (1 m, je neue Zelle einmal die
        //     Fläche `_voxelSurfaceY`), ob er unter der Fläche steht; hineingehen schreibt die Tat mit ihrer Zeit, die Fläche endet
        //     sie. Der Stand trägt sie (`spielerHoehle`), ohne sie stellt Laden und Reise ihn auf die Fläche.
        if (grounded && !geritten && !traegerStruktur) {
            const zelle = Math.floor(nx) * 65536 + Math.floor(nz);
            if (s._hoehleZelle !== zelle) {
                s._hoehleZelle = zelle;
                s._hoehleFlaeche = this._voxelSurfaceY(nx, nz);
            }
            const fussY = ny - footDrop;
            const unter = Number.isFinite(s._hoehleFlaeche) && fussY < s._hoehleFlaeche - 1;
            s._spielerHoehle = AnazhRealm.spielerHoehleTat(s._spielerHoehle, unter, s._hoehleFlaecheY, fussY, +s.spielZeit || 0); // prettier-ignore
            if (!unter) s._hoehleFlaecheY = fussY;
        }

        // 10. Ergebnis schreiben: Mesh-Position + die feld-eigene Velocity (vx/vy/vz) +
        //    vy in `_fieldVy`. Die Grounded-Wahrheit in den State (die EINEN Leser:
        //    isPlayerGrounded-Cache, Slope-Penalty, handleJump-Coyote). Kein Ammo-Body.
        mesh.position.set(nx, ny, nz);
        s._fieldVy = vy;
        // Das Eigene bleibt (die Strömung trug den Rest, 4b).
        s.playerVel.setValue(vx - stromX, vy, vz - stromZ);

        s.groundNormalY = grounded ? groundNormalY : 1.0;
        s.onSteepSlope =
            grounded && groundNormalY < AnazhRealm._bewegungsBlock("hang", ["maxSlopeY", "malus"]).maxSlopeY;
        s._groundedCache = grounded;
        s._groundedCachedAt = s._simZeit;
        s._fieldWasGrounded = grounded; // für die Boden-Haftung im nächsten Frame (kein Magnet im Fall)
        // DER TRÄGER dieses Schritts — die Sicht-Schicht liest ihn (`_gaitBodenY` → `_standSicht`): die Fläche unter den
        // Füßen (Gelände, in der Höhle ihr Boden) bzw. das Bauwerk; in der Luft keiner (die Fuß-IK ruht).
        s._kapselTraegerY = grounded ? ny - footDrop : NaN;
        s._kapselStruktur = grounded && traegerStruktur;
        // DIE ERDUNG (koerper-core `leibLandung`): geerdet füllt die Landung die Luft-Sprünge auf und beendet den Sprung; der
        // Schwimmer ist nicht in der Luft (er beschleunigt wie zu Fuß, der Übergang Luft → Wasser ist eine Landung)
        AnazhRealm._leibTakt().leibLandung(s, grounded, schwimmt, currentTime);
    }

    // DETERMINISMUS-BOGEN P3 — Ammo ist RAUS, die Feld-Physik ist die EINZIGE Physik
    // (kein A/B mehr). `state.fieldPhysics` bleibt als stehendes true-Flag (die Leser
    // im Schritt-/Raycast-Pfad lesen es), der frühere Ammo-Rückweg ist entfallen.
    setFieldPhysics() {
        const s = this.state;
        s.fieldPhysics = true;
        this.log("Feld-Physik (Determinismus-Controller) — die einzige Physik (Ammo ist raus).", "INFO");
        return true;
    }

    // Feld-native Struktur-Kollision: löst die Kapsel-Achse (pos.x/z, vertikal feetY..headY) gegen die
    // soliden Part-AABBs naher Bauwerke (`entry.blockerAABBs`, dichte ≥ 0.3 — DIESELBE Quelle wie der
    // Wasser-Blocker, Tür-Lücke/Glas begehbar). AUFLAGE trägt (liefert die höchste), WAND schiebt
    // horizontal heraus. Mutiert pos.x/z; O(nahe Bauwerke × Parts).
    // `huelle` (Welle L, Q5): der Körper ist die Hülle eines gerittenen Gesetz-Wagens (`_fahrHuelle`) statt der Kapsel —
    // dieselbe Bauwerks-Schleife, die Box gegen das Rechteck (`_resolveHuelleVsAABB`); ein Stamm dünner als die Rad-Stufe
    // (`box.dick`) wird überrollt. Die Hülle trägt keine Auflage (−Infinity).
    _stepCharacterStructures(pos, feetY, headY, radius, huelle, quellen) {
        const arches = this.state.architectures;
        if (!arches || !arches.length) return -Infinity;
        let supportTop = -Infinity;
        // Das GERITTENE Gefährt blockt seinen Reiter nicht — er sitzt per Definition in dessen
        // blockerAABBs und würde sonst beim Aufsteigen herausgedrückt.
        // DIE NACHBARSCHAFT (0710-7): eine Box wirkt nur, wenn der Körper ihre Hülle erreicht — die Kapsel ihren Radius weit
        // (Auflage und Wand verlangen die Position in der Hülle ± radius), die Hülle des Wagens |mitte| + hl + hw weit (sonst
        // trennt eine Achse ihr Rechteck von der Box). Gelöst werden nur die Einträge der Nachbarschaft (`_blockerNahe`),
        // deren Hülle diese Reichweite um die Position berührt, in der Ordnung des Bestands; schiebt ein Eintrag den Körper,
        // fragt der Löser die Nachbarschaft der neuen Stelle hinter ihm nach. So sieht jede Box die Position, die sie in der
        // Schleife über das Array sah, und ein ausgelassener Eintrag hätte mit ihr nichts bewirkt: der Löser ist byte-gleich
        // (gate:blocker-netz, Kapsel und Hülle). Vorher löste jeder Schritt jede Box im 60-m-Umkreis (Wiese: 12 034).
        const reich = (huelle ? Math.abs(huelle.mitte) + huelle.hl + huelle.hw : radius) + 1e-6;
        const nah = this._blockerNahListe || (this._blockerNahListe = []);
        nah.length = 0;
        this._blockerNahe(pos.x, pos.z, reich, -Infinity, nah);
        for (let a = 0; a < nah.length; a++) {
            const e = nah[a];
            if (!e.blockerAABBs || !e.position) continue;
            if (this._gerittenesWerk(e)) continue;
            // grobe XZ-Distanz — nur nahe Bauwerke berühren den Spieler.
            // V18.464: + gestempelte Blocker-Reichweite (_blockerReach) — der
            // Zentrums-Cull verlor bei großen/skalierten Bauwerken die Rand-Parts.
            const cullR = 60 + (e._blockerReach || 0);
            if (Math.abs(e.position.x - pos.x) > cullR || Math.abs(e.position.z - pos.z) > cullR) continue;
            if (huelle && huelle.eigen === e.id) continue; // ein rutschender Wagen löst nie gegen sich selbst
            const boxes = e.blockerAABBs;
            if (huelle) huelle.quelle = e; // der Gegner jedes Schubs (das EINE Impuls-Gesetz)
            const vorX = pos.x;
            const vorZ = pos.z;
            for (let b = 0; b < boxes.length; b++) {
                if (huelle) {
                    if (!(boxes[b].dick < huelle.stufe)) this._resolveHuelleVsAABB(boxes[b], pos, huelle);
                } else supportTop = this._resolveCapsuleVsAABB(boxes[b], pos, feetY, headY, radius, supportTop);
            }
            if (pos.x !== vorX || pos.z !== vorZ) {
                // der Schub dieses Bauwerks (der Spieler-Pfad sammelt ihn: ein Wagen bekommt seinen Impuls, 0710-4)
                if (quellen) quellen.push(e, pos.x - vorX, pos.z - vorZ);
                // der Schub trug den Körper an eine neue Stelle: deren Nachbarschaft, hinter diesem Eintrag
                nah.length = 0;
                this._blockerNahe(pos.x, pos.z, reich, e._blockerSeq, nah);
                a = -1;
            }
        }
        return supportTop;
    }

    // Die EINE Quelle für „Kapsel gegen eine AABB": (1) AUFLAGE — liegt die Box-Oberkante im
    // Haft-Band [feetY − SNAP .. feetY + STEP] über dem Fuß-Fußabdruck → Kandidat zum Draufstehen
    // (gibt die höchste als neuen supportTop). (2) WAND — eine Box, deren Oberkante über der
    // Stufe-hoch-Linie liegt + vertikal mit dem Körper überlappt, schiebt die Achse horizontal
    // heraus (gleiten). Mutiert pos.x/z. Jedes Bauwerk teilt diese Mathematik.
    _resolveCapsuleVsAABB(box, pos, feetY, headY, radius, supportTop, kontakt = null) {
        const STEP = AnazhRealm.PLAYER_STEP_UP;
        const SNAP = AnazhRealm.PLAYER_GROUND_SNAP;
        const bodyLo = feetY + STEP;
        // DIE GEDREHTE BOX (Haus-Hülle, Welle L): der Vorfilter ist ihre Welt-AABB, die Lösung geschieht im Box-Rahmen —
        // die Achse lokal, dieselbe Auflage-/Wand-Mathematik gegen die lokalen Halb-Maße, der Schub zurück in die Welt.
        // Vorher las die Kapsel den gedrehten Riegel als achsparallele Welt-AABB (sie stand mitten im Raum).
        const ob = box.obb;
        if (ob) {
            if (
                pos.x < box.minX - radius ||
                pos.x > box.maxX + radius ||
                pos.z < box.minZ - radius ||
                pos.z > box.maxZ + radius
            )
                return supportTop;
            const dx = pos.x - ob.cx;
            const dz = pos.z - ob.cz;
            const lp = this._obbLokal || (this._obbLokal = { x: 0, z: 0 });
            lp.x = dx * ob.c - dz * ob.s;
            lp.z = dx * ob.s + dz * ob.c;
            const lb = this._obbBox || (this._obbBox = { minX: 0, maxX: 0, minZ: 0, maxZ: 0, topY: 0, botY: 0 });
            lb.minX = -ob.hx;
            lb.maxX = ob.hx;
            lb.minZ = -ob.hz;
            lb.maxZ = ob.hz;
            lb.topY = box.topY;
            lb.botY = box.botY;
            lb.gedeckt = box.gedeckt === true;
            const ax = lp.x;
            const az = lp.z;
            // Der Kontakt der lokalen Lösung landet im lokalen Empfänger und reist gedreht zu SEINEM Körper zurück (D5): ein
            // Tier (`kontakt`, _kreaturHuellenKontakt) schreibt nie die Parkour-Wand des Spielers — vorher fiel `kontakt` hier
            // heraus, jedes Tier an einem gedrehten Haus schrieb state._wandKontakt* im Rahmen der Box.
            const lk = this._obbKontakt || (this._obbKontakt = { nx: 0, nz: 0 });
            lk.nx = 0;
            lk.nz = 0;
            const st = this._resolveCapsuleVsAABB(lb, lp, feetY, headY, radius, supportTop, lk);
            const px = lp.x - ax;
            const pz = lp.z - az;
            if (px !== 0 || pz !== 0) {
                pos.x += px * ob.c + pz * ob.s;
                pos.z += -px * ob.s + pz * ob.c;
            }
            if (lk.nx !== 0 || lk.nz !== 0)
                this._wandKontaktSetzen(kontakt, lk.nx * ob.c + lk.nz * ob.s, -lk.nx * ob.s + lk.nz * ob.c);
            return st;
        }
        // die FUGE trägt nie (`gedeckt`, `_blockerFugen`): auf ihr sitzt eine Box desselben Werks
        // DER FUSSABDRUCK IST DER KREIS DER KAPSEL (nerv-bewegung): eine Oberkante trägt, wo der Kreis (Radius der Kapsel) ihre
        // Grundfläche trifft (`_boxAbstand2` ≤ r²) — dieselbe Regel wie das Tier (`_kreaturAuflage`), der Bewohner
        // (`_bewohnerTritt`) und die Wand hier darunter. Bis hier trug die um r geweitete Box, ein Quadrat: neben jeder Ecke stand
        // der Leib bis 0,145 m (r·(√2 − 1)) neben der Fläche in der Luft — gate:haus-welt W2: im Haus der Welt auf der vierten
        // Stufe 0,360 m neben ihrer Ecke, 18,2 cm über der Stufe, die sein Kreis trifft (3 von 26 Häusern, am Gehen 1,58 m/s;
        // am Gehen 1,15 m/s hielt der Leib 3 cm davor, ruhend stand er ebenso daneben).
        if (
            box.gedeckt !== true &&
            box.topY <= feetY + STEP &&
            box.topY >= feetY - SNAP &&
            box.topY > supportTop &&
            this._boxAbstand2(box, pos.x, pos.z) <= radius * radius
        ) {
            supportTop = box.topY;
        }
        if (box.topY > bodyLo && box.botY < headY) {
            const cx = Math.max(box.minX, Math.min(pos.x, box.maxX));
            const cz = Math.max(box.minZ, Math.min(pos.z, box.maxZ));
            const dx = pos.x - cx;
            const dz = pos.z - cz;
            const d2 = dx * dx + dz * dz;
            if (d2 < radius * radius) {
                if (d2 > 1e-8) {
                    const d = Math.sqrt(d2);
                    const push = radius - d;
                    pos.x += (dx / d) * push;
                    pos.z += (dz / d) * push;
                    // PARKOUR — die WAND-WAHRHEIT fällt am EINEN Kapsel-Chokepoint
                    // gratis ab: der horizontale Push IST der Kontakt (Normale =
                    // Push-Richtung, von der Wand weg). Die Parkour-Leser
                    // (Wandsprung/Klettern) lesen sie mit kurzem Verfall.
                    this._wandKontaktSetzen(kontakt, dx / d, dz / d);
                } else {
                    // Achse genau in der Box → zur nächsten Seite hinausschieben
                    const toMinX = pos.x - box.minX + radius;
                    const toMaxX = box.maxX - pos.x + radius;
                    const toMinZ = pos.z - box.minZ + radius;
                    const toMaxZ = box.maxZ - pos.z + radius;
                    const m = Math.min(toMinX, toMaxX, toMinZ, toMaxZ);
                    if (m === toMinX) pos.x = box.minX - radius;
                    else if (m === toMaxX) pos.x = box.maxX + radius;
                    else if (m === toMinZ) pos.z = box.minZ - radius;
                    else pos.z = box.maxZ + radius;
                }
            }
        }
        return supportTop;
    }

    // DIE WAND-WAHRHEIT hat EINEN Schreiber: der Kapsel-Löser meldet die Normale (von der Wand weg, Welt-Rahmen) an den
    // Körper, der ihn rief — ein Tier an seinen eigenen Empfänger (`kontakt`, _kreaturHuellenKontakt), der Spieler an die
    // Parkour-Wand (state._wandKontakt*, Wandsprung/Klettern lesen sie mit kurzem Verfall).
    _wandKontaktSetzen(kontakt, nx, nz) {
        if (kontakt) {
            kontakt.nx = nx;
            kontakt.nz = nz;
            return;
        }
        this.state._wandKontaktNx = nx;
        this.state._wandKontaktNz = nz;
        this.state._wandKontaktAt = this.state._simZeit;
    }

    // Der waagrechte Abstand² eines Punkts zu einer Blocker-Box — im Rahmen der GEDREHTEN Box (`obb`, die Haus-Hülle und
    // das Podest), sonst gegen die Welt-AABB; 0 im Inneren. Der Innen-Test und der Reichweiten-Filter des Tier-Leibs lesen
    // ihn (D5): die Welt-AABB einer gedrehten Box ist größer als die Box — ein Tier in ihren Ecken galt als „innen" und ging
    // frei durch die Wand.
    _boxAbstand2(box, x, z) {
        const ob = box.obb;
        let ix;
        let iz;
        if (ob) {
            const dx = x - ob.cx;
            const dz = z - ob.cz;
            const lx = dx * ob.c - dz * ob.s;
            const lz = dx * ob.s + dz * ob.c;
            ix = lx - Math.max(-ob.hx, Math.min(lx, ob.hx));
            iz = lz - Math.max(-ob.hz, Math.min(lz, ob.hz));
        } else {
            ix = x - Math.max(box.minX, Math.min(x, box.maxX));
            iz = z - Math.max(box.minZ, Math.min(z, box.maxZ));
        }
        return ix * ix + iz * iz;
    }

    // Der waagrechte Abstand² einer STRECKE a → e zu einer Blocker-Box (derselbe Rahmen wie `_boxAbstand2`): 0, wo die Strecke
    // die Box schneidet (Liang-Barsky), sonst das Kleinste aus ihren Enden gegen die Box und den Ecken der Box gegen sie — die
    // Kapsel, die längs der Strecke geht. Leser: der Weg der Bewohner (`_bewohnerWand`).
    _streckeBoxAbstand2(box, ax, az, ex, ez) {
        const ob = box.obb;
        let x0, x1, z0, z1, px, pz, qx, qz;
        if (ob) {
            x0 = -ob.hx;
            x1 = ob.hx;
            z0 = -ob.hz;
            z1 = ob.hz;
            px = (ax - ob.cx) * ob.c - (az - ob.cz) * ob.s;
            pz = (ax - ob.cx) * ob.s + (az - ob.cz) * ob.c;
            qx = (ex - ob.cx) * ob.c - (ez - ob.cz) * ob.s;
            qz = (ex - ob.cx) * ob.s + (ez - ob.cz) * ob.c;
        } else {
            x0 = box.minX;
            x1 = box.maxX;
            z0 = box.minZ;
            z1 = box.maxZ;
            px = ax;
            pz = az;
            qx = ex;
            qz = ez;
        }
        const dx = qx - px;
        const dz = qz - pz;
        let t0 = 0;
        let t1 = 1;
        for (let k = 0; k < 4 && t0 <= t1; k++) {
            const p = k === 0 ? -dx : k === 1 ? dx : k === 2 ? -dz : dz;
            const q = k === 0 ? px - x0 : k === 1 ? x1 - px : k === 2 ? pz - z0 : z1 - pz;
            if (p === 0) {
                if (q < 0) t0 = 2;
            } else if (p < 0) t0 = Math.max(t0, q / p);
            else t1 = Math.min(t1, q / p);
        }
        if (t0 <= t1) return 0;
        let d2 = Infinity;
        for (let k = 0; k < 2; k++) {
            const x = k ? qx : px;
            const z = k ? qz : pz;
            const ix = x - Math.max(x0, Math.min(x, x1));
            const iz = z - Math.max(z0, Math.min(z, z1));
            d2 = Math.min(d2, ix * ix + iz * iz);
        }
        const L2 = dx * dx + dz * dz;
        for (let k = 0; k < 4; k++) {
            const cx = k & 1 ? x1 : x0;
            const cz = k & 2 ? z1 : z0;
            let t = L2 > 1e-12 ? ((cx - px) * dx + (cz - pz) * dz) / L2 : 0;
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const ux = px + dx * t - cx;
            const uz = pz + dz * t - cz;
            d2 = Math.min(d2, ux * ux + uz * uz);
        }
        return d2;
    }

    _loopPlayerMovement(currentTime, dtOverride) {
        this.state._simZeit = currentTime; // die Uhr des Schritts (auch Replay, Lockstep): die Parkour-Wand stempelt und liest sie
        // ### Spielerbewegung ###
        // `dtOverride` (FIXED_DT im Sim-Schritt) macht die Bewegung zur reinen Funktion von (Input, dt);
        // ohne Override dt aus der Wall-Clock. Die horizontale Intent-Velocity lebt in `state.playerVel`,
        // `_stepCharacter` integriert. Die Eingabe ist die Verb-Tafel (leib.K5): unter Wasser ist Sprint die Tauch-Geste.
        const T = this.state.verbTafel;
        let currentSpeed = T.sprint && !this.state.playerUnderwater ? this.state.sprintSpeed : this.state.speed;
        // Wasser bremst: das Tempo kommt aus dem Schwimm-Gesetz (speedMul, Kraul relativ zum Gehen; der Leser ist
        // fail-closed — das Literal 0,55 neben dem Gesetz 0,85 fiel, W-K3).
        if (this.state.playerUnderwater) currentSpeed *= AnazhRealm._schwimmGesetz().speedMul;

        // Die Richtung des Schritts (koerper-core `leibRichtung`): vorwärts, rechts — bewusst NICHT „intuitiv" invertiert:
        // `state.right` ist die arithmetische Richtung (cos yaw, 0, −sin yaw) = player-anatomisch LINKS, die Tafel trägt quer + =
        // links (A, der Stick nach links) — und die Absicht vorwärts·vor + rechts·quer.
        // (in der freien Sicht fliegt die Tafel das Auge, `_freieSicht`: der Leib steht und blickt, wohin er blickte)
        const frei = this.state.cameraMode === "frei" ? this._frei : null;
        AnazhRealm._leibTakt().leibRichtung(
            this.state,
            frei ? frei.gier0 : this.state.yaw,
            frei ? 0 : T.vor,
            frei ? 0 : T.quer
        );

        if (this.state.playerVel) {
            // Auf zu steilem Hang (onSteepSlope via isPlayerGrounded) wird der Bewegungs-Input gedrosselt
            // (fx.bewegung.hang.malus): 0 nähme jede Kontrolle, 1 erlaubte Wand-Klettern; der Malus lässt
            // seitliches Rauslenken zu. hang.maxSlopeY lesen die Steilhang-Leser direkt (kein State-Seed).
            const slopePenalty = this.state.onSteepSlope
                ? AnazhRealm._bewegungsBlock("hang", ["maxSlopeY", "malus"]).malus
                : 1.0;
            // Bewegungs-Feel: Beschleunigungs-/Brems-KURVEN statt Sofort-Velocity + Luftkontrolle (in der Luft
            // greift der Input schwächer, Momentum bleibt). exp-Lerp 1−e^(−k·dt) ist framerate-unabhängig; die
            // k-Werte wohnen im Gesetzbuch (fx.bewegung.luft). Der Sim-Schritt reicht FIXED_DT als `dtOverride`.
            const nowDt = Number.isFinite(dtOverride)
                ? Math.min(0.1, Math.max(0.001, dtOverride))
                : Math.min(0.1, Math.max(0.001, currentTime - (this.state._lastMoveT || currentTime)));
            if (!Number.isFinite(dtOverride)) this.state._lastMoveT = currentTime;
            // Im SATTEL führt das Gefährt die Kurven: sein Substanz-Profil ersetzt die Fuß-k-Werte (topSpeedMul,
            // kAcc ∝ 1/Masse, niedriges kBrake = rollt aus) — dieselben exp-Kurven, nur andere Konstanten.
            const ride =
                this.state.player &&
                this.state.player.mountedArch !== null &&
                this.state.player.mountedArch !== undefined
                    ? this._mountedVehicleProfile()
                    : null;
            // A5/N6.4 — je Profil-Größe EIN Lese-Ort (die Hoists speisen BEIDE
            // Zweige: den richtungs-folgenden Ritt UND den Lenk-Pfad unten).
            const rideTop = ride ? ride.topSpeedMul : 1;
            const rideKAcc = ride ? ride.kAcc : null;
            const rideKBrake = ride ? ride.kBrake : null;
            // VMAX-Anker: ein Studio-Fahrzeug fährt seine eigene Kern-Wahrheit vmax (m/s aus carPhys/
            // exportDrive), nicht Spieler-Tempo × Mul; im Sattel sprintet niemand. Ohne vmax (Kreatur-Ritt/
            // kaltes Buch) topSpeedMul-relativ.
            const rideVmax = ride && Number.isFinite(ride.vmax) && ride.vmax > 0 ? ride.vmax : null;
            if (rideVmax !== null) currentSpeed = rideVmax;
            else currentSpeed *= rideTop;
            // Trägt das gerittene Werk ein Fahr-Gesetz (fahrprofil.lenkung + zweispur, vehicle-core), fährt es den EINEN
            // Fahr-Schritt des Kerns (`_fahrSatz`, Welle L Q13): W/S = Gas/Bremse, A/D = Lenkung, Shift = Handbremse — dasselbe
            // Gesetz wie die Probefahrt. Ohne Fahr-Gesetz der richtungs-folgende Ritt (Kreatur, Bein-Werk).
            const fahrG = ride && this._mountedEntry ? this._fahrSatz(this._mountedEntry, ride) : null;
            // DER EINE BEWEGUNGS-TAKT (koerper-core `leibPlan`, w4-koerper-park — dasselbe Gesetz wie im Körper-Studio): Rutsch,
            // Antrieb und Bremse, Sprung-Fenster und Boden-Sprung, Wand- und Doppelsprung, Klettern an der Wand und die Verben an
            // den Geräten (das Angebot der gesetzten Werke, `_leibAngebote`). Im Sattel führt das Gefährt: mit Fahr-Gesetz der EINE
            // Fahr-Schritt (`fahr`), sonst seine Kurven (rittKAcc · rittKBrake); im Wasser bremst der Zug (schwimmen.drag).
            const K = this._leibOrt();
            K.tempo = currentSpeed;
            K.gehTempo = this.state.speed;
            K.hang = slopePenalty;
            K.ritt = ride;
            K.rittKAcc = rideKAcc;
            K.rittKBrake = rideKBrake;
            K.reitet = !!(
                this.state.player &&
                this.state.player.mountedArch !== null &&
                this.state.player.mountedArch !== undefined
            );
            K.wasser = !!this.state.playerUnderwater;
            K.wasserKBrake = K.wasser ? -Math.log(AnazhRealm._schwimmGesetz().drag) / AnazhRealm.FIXED_DT : 0;
            K.leben = this.state.player;
            K.fahr = fahrG ? () => this._fahrPlan(fahrG, ride, T, nowDt) : null;
            const pmL = this.state.playerMesh;
            K.lage[0] = pmL ? pmL.position.x : 0;
            K.lage[1] = pmL ? pmL.position.y - AnazhRealm.PLAYER_FOOT_OFFSET : 0;
            K.lage[2] = pmL ? pmL.position.z : 0;
            // das Bein des Leibs (m, die Länge des Pendels der Balance, physik.K5): ohne Rig setzt kein Fuß
            const rigL = pmL && pmL.userData && pmL.userData.rig;
            K.beinM = rigL ? this._gaitBeinMass(rigL).L : 0;
            K.angebote = this._leibAngebote();
            if (K.angebote.length) {
                const kt = this._leibKette();
                K.mass = kt.mass;
                K.masse = this.state._geistKg || this._leibMasse(this.state.playerMesh);
            }
            AnazhRealm._leibTakt().leibPlan(this.state, T, K, currentTime, nowDt);
        }
    }

    // DER FAHR-SCHRITT IM PLAN (Welle L, Q13 — Befund 06.10.: der Stamm integrierte eine zweite Kopie des Zweispur-Modells): die
    // Lage setzte der EINE Kontakt-Löser (`_stepCharacter`) zu Beginn des Sim-Schritts; was er der Fahrt nahm (eine Wand, das
    // Wasser), kehrt in den Körperrahmen zurück. Dann: Stand (Ebene der Räder, ballistische Vertikale, Federn) an DIESER Lage,
    // Kräfte → die Geschwindigkeit, die der Kontakt-Löser im nächsten Schritt fährt — dieselbe Folge wie die Probefahrt.
    _fahrPlan(fahrG, ride, T, nowDt) {
        const { vc } = AnazhRealm._fahrSchrittGesetz();
        const ent = this._mountedEntry;
        const pmF = this.state.playerMesh.position;
        const v = this.state.playerVel;
        const z =
            ent._fahr ||
            (ent._fahr = vc.fahrZustand(
                pmF.x,
                pmF.z,
                (Number.isFinite(ent._rideYaw) ? ent._rideYaw : this.state.yaw) - Math.PI / 2
            ));
        z.x = pmF.x;
        z.z = pmF.z;
        const cyF = Math.cos(z.yaw);
        const syF = Math.sin(z.yaw);
        z.vlong = v.x() * cyF - v.z() * syF;
        z.vlat = -v.x() * syF - v.z() * cyF;
        vc.fahrStand(z, fahrG, this._fahrBoden(ent), nowDt);
        // Gas, Bremse und Lenkung analog aus der Verb-Tafel (W/S/A/D/Shift oder RT/LT/Stick/B — dieselben Felder)
        vc.fahrKraefte(
            z,
            {
                throttle: T.gas,
                brake: T.bremse,
                steer: T.lenken,
                hand: T.handbremse,
                tiefe: this._fahrTiefe(z), // das Wasser am Wagen (Schau-2: Widerstand, Ansaugung)
                haft: this._fahrHaft(z), // μ des Bodens × die Nässe am Reibkreis (fahrzeug.K1, feld.K1)
                wind: this._fahrWind(z), // der EINE Wind auf der Flanke (wetter.K5)
                boden: this._fahrRad(z, fahrG, true), // das Rad im weichen Boden und seine Spur (fahrzeug-medium)
            },
            fahrG,
            nowDt
        );
        const cy2 = Math.cos(z.yaw);
        const sy2 = Math.sin(z.yaw);
        this.state.playerVel.setValue(z.vlong * cy2 - z.vlat * sy2, v.y(), -z.vlong * sy2 - z.vlat * cy2);
        // Die Gier ans Gefährt (Fahrt-Richtung (sin, cos) = Bug); der Lenk-Einschlag fürs Bild.
        ent._rideYaw = z.yaw + Math.PI / 2;
        ent._rideSteerYaw = z.steer;
    }

    // DIE EGO-SICHT AM CHOKEPOINT: der EINE Schreiber der 1st/3rd-Person-Avatar-Sicht (Kopf-Part + _creatureSkin-Wrap;
    // 3rd sieht das Auge den Leib, 1st nicht — die Kamera sitzt im Leib). Aufrufer: Avatar-Guss (applyPlayerSoul),
    // Modus-Schalter (setCameraMode) und _loopCamera (idempotenter Halter, je Frame vor dem Render) — lebte die Regel nur
    // im per-Frame-Tick, zeigte jeder Render davor den Kopf von innen.
    // DER EINE EBENEN-SCHALTER (0910-5): im 1st verlässt der Leib die Ebene 0 der Haupt-Kamera; was wirft, liegt weiter
    // auf SHADOW_TWIN_LAYER (der Wurf-Ebene, K72) — die Kaskaden sehen ihn GANZ (wie den Kronen-Zwilling), das Auge nie.
    // Bis 0910-5 schaltete die
    // Regel `visible` und nahm mit der Haut den Wurf: in der Ego-Sicht, dem Standard-Blick, warf der Spieler keinen Schatten
    // (Lehre 26: unsichtbar für die Haupt-Kamera heißt Ebene, nie Transparenz). `visible` bleibt unberührt — die Stufen-Regel
    // (`_gelenkStufe`) behält ihr Wort. Ebenen erbt kein Kind: die Regel geht jeden Knoten, verschiebt nur, was auf
    // Ebene 0 liegt, und merkt dessen Maske (`_maskeVorEgo`); 3rd gibt genau sie zurück — ein Knoten, der schon nur in den
    // Kaskaden lebt (ein Zwilling), bleibt, wie er ist. Das Gerät in der Hand (`_gehalten`, _refreshHeldMesh) ist keine
    // Haut: es bleibt auf Ebene 0, das Auge sieht es, es wirft. Es hängt am Handgelenk IN der Hülle (Welle LF 09.10., K-L4:
    // eine verborgene Hülle nahm es mit, Bild ks01) — r184 projiziert die Kinder jedes Knotens ohne Ebenen-Test, so zeichnet
    // es unter Knochen auf Ebene 2 (gate:vendor-anker). Je Aufruf über den Baum (rund hundert Knoten): eine neue Haut
    // (Seelen-Wechsel, Kleid) oder ein neues Gerät gilt sofort.
    _applyEgoSicht() {
        const player = this.state.playerMesh;
        if (!player) return;
        const third = this.state.cameraMode !== "first"; // Third und die freie Sicht (`_freieSicht`) sehen den Leib
        // K72: der Wurf IST die Wurf-Ebene (`castShadow`, `_wurfEbene`) — der Schalter nimmt nur das Auge (Ebene 0); wer
        // wirft, wirft weiter, wer nicht wirft, liegt im 1st auf keiner Ebene. 3rd gibt die Ebenen des Auges zurück, der Wurf
        // bleibt, wie `castShadow` ihn inzwischen schrieb.
        const wurf = 1 << AnazhRealm.SHADOW_TWIN_LAYER;
        const leib = (o) => {
            const u = o.userData;
            if (u._gehalten) return;
            const m = o.layers.mask;
            if (third) {
                if (u._maskeVorEgo !== undefined) {
                    o.layers.mask = ((u._maskeVorEgo & ~wurf) | (m & wurf)) >>> 0;
                    u._maskeVorEgo = undefined;
                }
            } else if (m & 1) {
                u._maskeVorEgo = m;
                o.layers.mask = (m & ~1) >>> 0;
            }
            for (const k of o.children) leib(k);
        };
        const headPart = player.userData && player.userData.parts && player.userData.parts.head;
        if (headPart) leib(headPart);
        for (const ch of player.children) {
            if (ch && ch.userData && ch.userData._creatureSkin) leib(ch);
        }
    }

    // DIE BLICK-WAHRHEIT (Welle L 06.10., Befunde K-D14 + V-D4): EINE Vorwärts-Richtung aus Gier und Neigung,
    // (sin yaw · cos pitch, sin pitch, cos yaw · cos pitch) — yaw 0 blickt nach +z. Sie lesen die Ego-Kamera, der
    // Pfeil, das Bau-Phantom, jede „vor dir"-Position der DSL und das Dorf-Ausrichten (Neigung 0 = waagrecht vorn).
    // Vorher rechnete jeder Leser seine eigene: die Kamera ohne cos(pitch) (Blick bei Pitch −90° nur −45°), „vor dir"
    // mit −(sin, cos) (die Birken standen HINTER dir, cos −0,96…−1,00). Die Neigung bleibt eine Haaresbreite unter
    // ±90° (lookAt braucht eine waagrechte Spur der Gier).
    _blickVorn(yaw, pitch, out) {
        const g = Math.PI / 2 - 1e-3;
        const p = Math.max(-g, Math.min(g, Number.isFinite(pitch) ? pitch : 0));
        const y = Number.isFinite(yaw) ? yaw : 0;
        const o = out || {};
        const cp = Math.cos(p);
        o.x = Math.sin(y) * cp;
        o.y = Math.sin(p);
        o.z = Math.cos(y) * cp;
        return o;
    }

    // Die Gier, die in die Richtung (dx, dz) blickt — die Umkehrung von _blickVorn (Dorf-Ausrichten).
    _blickGierZu(dx, dz) {
        return Math.atan2(dx, dz);
    }

    // DER STRAHL DES FADENKREUZES (Gegenprüfung Runde 2): jede Probe durch die Bildmitte — Bau-Pick, Welt-Treffer (Pfeil ·
    // Graben · Aufschütten), Bau-Phantom, Kreatur-Pick, Streu-Pick, Brennglas, Blick-Ziel, Klingen-Achse — nimmt DIESEN
    // Strahl: die Richtung der Kamera, der Anfang dort, wo er die Ebene des Ziels (`_kamZielSetzen`: 3rd die Brust) kreuzt.
    // Was davor liegt, zwischen Auge und Spieler, ist durchsichtig (`_durchsichtGewicht`) und wird nie getroffen — ab der
    // Kamera trafen die Strahlen in 3rd die durchsichtige Pflanze HINTER dem Spieler (12 Bäume × 8 Richtungen: Bau-Pick 76,
    // Welt-Treffer 67 von 96): der Pfeil flog nach hinten, Graben und Phantom landeten hinter ihm, ein Klick fällte den
    // unsichtbaren Baum. Im 1st ist das Ziel das Auge, der Strahl beginnt an der Kamera. Rückgabe { o, d } (wiederverwendet;
    // o der Anfang, d die Einheits-Richtung) oder null ohne Kamera.
    _fadenkreuzStrahl() {
        const cam = this.state.camera;
        if (!cam || typeof cam.getWorldDirection !== "function") return null;
        const F = this._fkStrahl || (this._fkStrahl = { o: new THREE.Vector3(), d: new THREE.Vector3() });
        cam.getWorldDirection(F.d);
        const c = cam.position;
        F.o.copy(c);
        const z = this.state._kamZiel;
        // das Ziel gilt nur der Kamera-Stellung, für die `_kamZielSetzen` es schrieb (eine Sonde, die die Kamera selbst
        // stellt, hat keines)
        if (z && Math.abs(z.ex - c.x) + Math.abs(z.ey - c.y) + Math.abs(z.ez - c.z) < 1e-6) {
            // die Ebene durch das Ziel, senkrecht zum Sicht-Strahl Auge → Ziel: s = |Z − C|² / ((Z − C) · d)
            const zx = z.x - c.x;
            const zy = z.y - c.y;
            const zz = z.z - c.z;
            const L2 = zx * zx + zy * zy + zz * zz;
            const k = zx * F.d.x + zy * F.d.y + zz * F.d.z;
            if (L2 > 1e-8 && k > 1e-6) F.o.addScaledVector(F.d, L2 / k);
        }
        return F;
    }

    // DER FADENKREUZ-PUNKT: wo der Strahl des Fadenkreuzes (`_fadenkreuzStrahl`) zuerst trifft — ein Tier (_pickCreatureAtCrosshair)
    // oder die Welt (Gelände und Bauten, _raycastWorldHit) —, sonst der Punkt in maxDist auf dem Strahl. Der Pfeil zielt darauf:
    // aus der Mündung an der Schulter kreuzt er das Fadenkreuz am Ziel. DAS TIER ZUERST (Welle LF, Posten 4): vorher zählte nur
    // die Welt — der Pfeil zielte auf das Gelände HINTER dem Tier und flog aus der tieferen Mündung bei 13 m 0,4 m unter dem
    // Punkt des Fadenkreuzes durch, zwischen den Läufen unter dem Bauch hindurch.
    _blickZiel(maxDist) {
        const F = this._fadenkreuzStrahl();
        if (!F) {
            const pm = this.state.playerMesh;
            const v = this._blickVorn(this.state.yaw, this.state.pitch);
            const o = pm ? pm.position : { x: 0, y: 0, z: 0 };
            return { x: o.x + v.x * maxDist, y: o.y + 1.6 + v.y * maxDist, z: o.z + v.z * maxDist };
        }
        const hit = this._raycastWorldHit(maxDist);
        const ox = F.o.x,
            oy = F.o.y,
            oz = F.o.z;
        const tier = this._pickCreatureAtCrosshair();
        const pt = tier && tier.point;
        const dT = pt ? Math.hypot(pt.x - ox, pt.y - oy, pt.z - oz) : Infinity;
        const dW = hit && hit.hit ? Math.hypot(hit.x - ox, hit.y - oy, hit.z - oz) : Infinity;
        if (dT <= maxDist && dT < dW) return { x: pt.x, y: pt.y, z: pt.z };
        if (hit && hit.hit) return { x: hit.x, y: hit.y, z: hit.z };
        return { x: ox + F.d.x * maxDist, y: oy + F.d.y * maxDist, z: oz + F.d.z * maxDist };
    }

    // DAS ZIEL DER KAMERA (`uKamZiel` und `state._kamZiel`, Leben-Schau 07.10. L-Kamera): wohin das Auge blickt — 3rd der
    // Blickpunkt (die Brust, zu Fuß um die Schulter versetzt), mit dem Radius, bis zu dem eine Pflanze um den Sicht-Strahl durchsichtig wird (zu Fuß KAMERA_DURCHSICHT.fussM,
    // im Ritt rittM: der Wagen ist breiter als der Leib); 1st das Auge selbst (die Strecke ist leer). Dazu die NAH-KUGEL um
    // das Auge (`uKamNah`, Leben-Schau 2, 09.10.): `nahLaub`, `nahRinde`, `nahBoden` je Stoff-Art (`_kameraDurchsichtNode`)
    // — in 3rd hält der Schreiber jede Kugel samt Saum vor der Ebene des Ziels (der Stamm vor dem Spieler steht, der Strahl
    // des Fadenkreuzes beginnt auf ihr und trifft nie Durchsichtiges; Infinity heißt: bis an diese Ebene), −Saum heißt:
    // nichts fällt. Die Durchsicht (`_durchsichtGewicht`) und der Strahl des Fadenkreuzes (`_fadenkreuzStrahl`) lesen
    // dasselbe Ziel. Der EINE Schreiber ist `_loopCamera`, je Bild nach dem Setzen der Kamera.
    _kamZielSetzen(x, y, z, r, nahLaub, nahRinde, nahBoden) {
        const k =
            this.state._kamZiel ||
            (this.state._kamZiel = { ex: 0, ey: 0, ez: 0, x: 0, y: 0, z: 0, r: 0, nl: 0, nr: 0, nb: 0 });
        // das Auge, für das das Ziel gilt: die eben gesetzte Spieler-Kamera — eine Sonde, die die Kamera selbst stellt, hat
        // kein Ziel (ihr Strahl beginnt an ihr, ihr Bild schneidet nur die Strecke des Spielers)
        const c = this.state.camera.position;
        const S = AnazhRealm.KAMERA_DURCHSICHT.saumM;
        const L = Math.hypot(x - c.x, y - c.y, z - c.z);
        const deckel = L > 1e-4 ? L - S : Infinity; // in 3rd endet die Kugel samt Saum vor der Ebene des Ziels
        const radius = (n) => {
            const v = typeof n === "number" && !Number.isNaN(n) ? Math.min(n, deckel) : -S;
            return Number.isFinite(v) ? Math.max(-S, v) : -S;
        };
        const nl = radius(nahLaub);
        const nr = radius(nahRinde);
        const nb = radius(nahBoden);
        k.ex = c.x;
        k.ey = c.y;
        k.ez = c.z;
        k.x = x;
        k.y = y;
        k.z = z;
        k.r = r;
        k.nl = nl;
        k.nr = nr;
        k.nb = nb;
        const lu = this.state.lodUniforms;
        if (lu && lu.uKamZiel) lu.uKamZiel.value.set(x, y, z, r);
        if (lu && lu.uKamAuge) lu.uKamAuge.value.set(c.x, c.y, c.z);
        if (lu && lu.uKamNah) lu.uKamNah.value.set(nl, nr, nb);
    }

    // DIE FAHRT (A174): eine Liste von Stationen {auge, blick, fov, weltTag, s} — Daten, ihre Zeit eine Achse. Die EINE reine
    // Funktion `fahrtBei` (samen-core) gibt je Film-Sekunde Auge, Blick, Sichtfeld und Tag der Welt; der Fortschritt läuft auf
    // der Film-Uhr (Wand), nie auf der beschleunigten. Die betrachtete Zeit (`spielZeit`, was jeder im Bild liest) folgt dem
    // Tag der Fahrt vor und zurück; das JETZT (`_weltJetzt`, die späteste Zeit, bis zu der Geschichte steht — gespeichert, an
    // Mitspieler gereicht, nie zurück) läuft derweil weiter wie die Wand. Am Ende steht die Uhr auf dem Jetzt, die Kamera,
    // wo sie vorher stand.
    _weltJetzt() {
        const F = this._fahrt;
        return F ? F.jetzt : this.state.spielZeit;
    }

    // `stunde` (0..24, optional): die Stunde der Schau — zeigt die Fahrt mehr als `FAHRT_SCHAU.tageMax` Tage, steht die Sonne der
    // Schau still (bild-himmel `_schauUhr`), ohne Wahl im Seitenlicht (`_schauSeitenlicht`); die Welt-Uhr läuft weiter, EINE Uhr
    _fahrtLos(fahrt, rueck, stunde) {
        const st = this.state;
        const cam = st.camera;
        if (!cam || !fahrt || !(fahrt.stationen && fahrt.stationen.length >= 2)) return false;
        if (this._fahrt) this._fahrtHalt();
        const S = fahrt.stationen;
        const tage = Math.abs(S[S.length - 1].weltTag - S[0].weltTag);
        const h = Number(stunde);
        const schau =
            tage > AnazhRealm.FAHRT_SCHAU.tageMax
                ? Number.isFinite(h)
                    ? (((h / 24) % 1) + 1) % 1
                    : this._schauSeitenlicht()
                : null;
        this._fahrt = {
            fahrt,
            rueck: !!rueck,
            t0: null,
            jetzt: st.spielZeit,
            vorher: { pos: cam.position.clone(), quat: cam.quaternion.clone(), fov: cam.fov },
            pose: null,
            ende: false,
            schau,
            luft: schau == null ? null : this._schauLuft(),
            bahn: schau == null ? null : this._sonnenBahn(),
        };
        this.kameraFuehren((camera) => this._fahrtAuge(camera));
        return true;
    }

    _fahrtHalt() {
        if (this._fahrt) this._fahrt.ende = true; // der nächste Takt stellt Uhr und Kamera zurück (`_fahrtUhr`)
    }

    // die Tür der Uhr im Takt (dirigent-takt): gibt die betrachtete Zeit dieses Takts
    _fahrtUhr(delta) {
        const F = this._fahrt;
        F.jetzt += delta;
        if (F.ende) {
            const cam = this.state.camera;
            if (cam) {
                cam.position.copy(F.vorher.pos);
                cam.quaternion.copy(F.vorher.quat);
                cam.fov = F.vorher.fov;
                cam.updateProjectionMatrix();
                cam.updateMatrixWorld(true);
            }
            this.kameraFuehren(null);
            this._fahrt = null;
            this._weltUhrSprung = (this._weltUhrSprung | 0) + 1; // wer seinen Tag aus der Uhr liest, stellt sich neu
            return F.jetzt;
        }
        const wand = performance.now() / 1000;
        if (F.t0 === null) F.t0 = wand;
        const dauer = F.fahrt.dauer;
        let s = wand - F.t0;
        if (s >= dauer) [s, F.ende] = [dauer, true];
        const P = AnazhRealm.fahrtBei(F.fahrt, F.rueck ? dauer - s : s);
        // der Nerv der Fahrt: der Tag zwischen zwei Stationen bleibt zwischen ihren Tagen (Fritsch-Carlson, monoton)
        const b = AnazhRealm.fahrtBruch(F.fahrt, P);
        if (b) this._bruchMelden(`FAHRT: ${b} — koerper-bewegung.js _fahrtUhr`);
        F.pose = P;
        const wm = this.state.worldMeta;
        const uhr = this._kalenderUhr((P.weltTag - ((wm && +wm.tagNull) || 0)) * this._kalender().normS);
        // der Nerv der Schau: das letzte Bild las die Sonne der Schau, und die Welt-Uhr läuft (`schauBruch`)
        const sonne = this.state._sonne;
        const sb =
            F.uhr === undefined
                ? ""
                : AnazhRealm.schauBruch(
                      F.schau,
                      sonne && sonne.t,
                      F.uhr,
                      uhr,
                      this.state.wetterWort ? null : F.luft,
                      this.state.weather
                  );
        if (sb) this._bruchMelden(`FAHRT-SCHAU: ${sb} — koerper-bewegung.js _fahrtUhr (A194, Schwelle 0)`);
        F.uhr = uhr;
        return uhr;
    }

    _fahrtAuge(camera) {
        const P = this._fahrt && this._fahrt.pose;
        if (!P) return;
        camera.position.set(P.auge[0], P.auge[1], P.auge[2]);
        camera.lookAt(P.blick[0], P.blick[1], P.blick[2]);
        if (camera.fov !== P.fov) {
            camera.fov = P.fov;
            camera.updateProjectionMatrix();
        }
        camera.updateMatrixWorld(true);
        const KD = AnazhRealm.KAMERA_DURCHSICHT;
        this._kamZielSetzen(camera.position.x, camera.position.y, camera.position.z, 0, KD.ichM, -KD.saumM, KD.ichM);
        this._lodAugeGesetzt(); // die Kamera IST das Auge der Stufen, wie in der freien Sicht
    }

    _loopCamera(currentTime) {
        // ### Kamera ###
        // V9.44-f — player/camera kamen vorher aus der Bewegungs-Sektion
        // (gemeinsame Loop-locals); jetzt aus this.state neu gelesen.
        const player = this.state.playerMesh;
        const camera = this.state.camera;
        // DIE KAMERA-FÜHRUNG eines Studios (`kameraFuehren`): solange eine steht, setzt SIE die Kamera — der Spieler bleibt,
        // wo er ist, die Welt streamt um ihn wie immer.
        if (this._kameraFuehrung && player && camera) {
            this._kameraFuehrung(camera, currentTime, player.position);
            return;
        }
        if (player && camera && this.state.cameraMode === "frei") return this._freieSicht(player, camera);
        if (player && camera) {
            this._leibSichtLage(player); // der Leib im Bild auf dem Boden, den das Auge sieht (praesenz1) — vor jedem Leser des Bilds
            // Spieler-Mesh in Yaw-Richtung drehen, damit die Seele in
            // Bewegungsrichtung schaut — wichtig für asymmetrische Formen
            // (Drache hat lange Z-Achse) und Vorbereitung für V2-Glieder.
            // DER LEIB IM STAND (mensch.K4 Staffel 1, Messschuld M7): in Third umkreist die Kamera den stehenden Leib frei — er
            // dreht auf die Gier, sobald er geht, springt, sprintet, reitet oder eine Aktion hält (die Klinge trifft, worauf das
            // Fadenkreuz zeigt). Bis mensch.K4 drehte ihn jedes Bild: die Kamera stand immer hinter dem Kopf, das Gesicht des
            // Spielers war an der Kamera des Spiels nie im Bild.
            const T = this.state.verbTafel;
            const p0 = this.state.player;
            const steht =
                this.state.cameraMode === "third" &&
                !(p0 && p0.mountedArch != null) &&
                !T.vor &&
                !T.quer &&
                !T.sprung &&
                !T.sprint &&
                !Object.values(T.gehalten || {}).some(Boolean);
            if (!steht) player.rotation.y = this.state.yaw;
            // Fahrer sitzt in der Kabine: die Studio-Karosserien (huelle) sind geschlossen, der Gesetz-Sitz
            // (0.475 m) liegt unter dem Dach → beim Gesetz-Fahrzeug-Ritt ist der Avatar unsichtbar
            // (render-only; Physik/Sitz-Anker unberührt). Die Chase-Cam gilt JEDEM gesetz-gelenkten Ritt, die
            // Kabine nur der geschlossenen Karosserie (offenes Eigenwerk: Reiter sichtbar). Idempotent je
            // Frame; der Abstieg stellt die Sichtbarkeit im selben Chokepoint wieder her.
            const _fahrRitt = (() => {
                const p = this.state.player;
                if (!p || p.mountedArch === null || p.mountedArch === undefined) return null;
                const ent = this._mountedEntry;
                if (!ent) return null;
                const prof = this._vehicleProfile(ent);
                if (!prof || !prof.lenkung) return null;
                const fzg = this._fahrzeugGesetzFor(ent);
                // (die offene Gattung — Leiterwagen, Boot: vehicle-core `gattungArt` offen — trägt eine Hülle, aber kein Dach und keine
                // Kabine: ihr Reiter sitzt sichtbar. Bis leib-ruhe 5 verbarg jede Hülle ihn: auf dem Karren an der Mess-Wiese, Sicht
                // Third, stand der Sitz leer)
                return {
                    ent,
                    kam: prof.kamera || null,
                    kabine: !!(fzg && fzg.drive && fzg.drive.huelle && !(fzg.drive.art && fzg.drive.art.offen)),
                };
            })();
            // Im 1st-Person verlässt der Leib (Kopf und Haut, ohne das Gerät in der Hand) die Ebene 0 der Haupt-Kamera und
            // wirft weiter in den Kaskaden; die Regel wohnt in _applyEgoSicht (EINE Quelle, der Ebenen-Schalter).
            player.visible = !(_fahrRitt && _fahrRitt.kabine);
            this._applyEgoSicht();
            // DAS GEDÄCHTNIS DER KAMERA lebt mit ihrem RIG (Sicht × gerittenes Werk): der Arm der 3rd-Kamera, Azimut und Elevation der
            // Chase-Cam und ihre Uhr gelten nur dem Rig, das sie schrieb — jeder Wechsel (Ego ↔ Third, Auf- und Abstieg, ein
            // anderes Werk) beginnt frei. Befund des Schöpfers 17.10.: der Azimut lebte am Werk und nur der Third-Zweig schrieb
            // ihn, zurückgesetzt nur beim Aufstieg — nach einer Fahrt in Ego begann Third aus der alten Richtung (Spielgang,
            // Null-Renderer: 18° und 20° neben der Gier nach 10 Bildern, die Gier drehte in Ego 73° und 83°).
            const rig = `${this.state.cameraMode}:${_fahrRitt ? _fahrRitt.ent.id : ""}`;
            // DER ÜBERGANG (F1 b, 19.10.): ein Auf- oder Abstieg in DERSELBEN Sicht setzt die Kamera nie um — sie gleitet von dort,
            // wo sie stand (`_kamGleiten`), und zu Fuß in Third blickt sie, wohin die Chase-Cam blickte: Gier und Neigung übernehmen
            // Azimut und Elevation ihres Blicks (der Orbit steht dann `cameraThirdDistance` hinter der Brust, so hoch, dass er aus
            // derselben Elevation auf sie blickt — am Steilhang über dem Hang, nie im Boden). Bis hier sprang sie beim Abstieg in
            // voller Fahrt 14,4 m (Third, auf die alte Gier der Maus) bzw. 1,55 m (Ego, vom Sitz neben den Wagen) in einem Bild
            // (gate:fahr-leben T4). Ein Sicht-Wechsel bleibt ein Schnitt des Orts; das Sichtfeld gleitet bei JEDEM Wechsel des
            // Rigs (`_kamFov`) — Ego → Third in voller Fahrt setzte das Tempo-FOV sonst in einem Bild (T4 sichtfeld).
            if (this.state._kamRig !== rig) {
                const gleiten = String(this.state._kamRig).startsWith(this.state.cameraMode + ":");
                this.state._kamVon = gleiten ? (this.state._kamVon || new THREE.Vector3()).copy(camera.position) : null;
                this.state._kamFovVon = this._kamFovSoll; // was `_kamFov` zuletzt schrieb (eine Sonde mit eigenem FOV bleibt)
                this.state._kamVersatz = this.state._kamFovVersatz = null;
                const blick =
                    gleiten &&
                    !_fahrRitt &&
                    this.state.cameraMode === "third" &&
                    camera.getWorldDirection(new THREE.Vector3());
                if (blick && blick.x * blick.x + blick.z * blick.z > 1e-6) {
                    this.state.yaw = Math.atan2(blick.x, blick.z);
                    // tan e = (Höhe − 1 − d · sin p) / (d · cos p) ⇔ p = asin((Höhe − 1) · cos e / d) − e (e = Elevation des Blicks)
                    const e = -Math.asin(Math.max(-1, Math.min(1, blick.y)));
                    const a = (this.state.cameraThirdHeight - 1.0) / this.state.cameraThirdDistance;
                    this.state.pitch = Math.asin(Math.max(-1, Math.min(1, a * Math.cos(e)))) - e;
                }
                // DAS VERLASSENE WERK (`_kamAb`): gleitet die Third-Kamera vom Rig eines Wagens zu Fuß, hielt ihr Arm bis hier am
                // Wagen, sobald der gleitende Wunsch über ihn strich — 7 und 12 Bilder NACH dem Abstieg sprang sie 10,04 und 8,85 m
                // in einem Bild (gate:fahr-leben T4, die Reihe der Lagen: die Maus hielt das Rig 0,6 und 1,2 rad seitlich). Der
                // Übergang kennt das Werk, das er verließ; der Arm unten gleitet zu ihm.
                this._kamAb = (gleiten && !_fahrRitt && this.state.cameraMode === "third" && this._kamRigWerk) || null;
                this._kamRigWerk = _fahrRitt ? _fahrRitt.ent : null;
                this.state._kamRig = rig;
                this.state._kamArm = this.state._kamChase = this.state._kamT = this.state._augeStufe = undefined;
                this.state._kamSteig = this.state._kamSchulter = undefined;
            }
            let tempoFov = 0; // das Tempo der Chase-Cam (H3), nur im Ritt in Third
            if (this.state.cameraMode === "third") {
                // die Uhr des Rigs: EIN Takt-Abstand für den Azimut der Chase-Cam und den gleitenden Arm
                const kamT = this.state._kamT;
                this.state._kamT = currentTime;
                // Orbit-Kamera hinter + über dem Spieler: Pitch hebt/senkt vertikal, Distanz konstant, Look-At auf
                // die Brust. Pitch-Vorzeichen gegenüber 1st bewusst invertiert (3rd: Maus hoch = Kamera höher).
                // Beim Gesetz-Fahrzeug-Ritt die Studio-CHASE-CAM: das EINE Gesetz des Kerns (`chaseKamera`, die Probefahrt der Garage
                // liest es auch) — hinter dem Wagen, Azimut-Ease auf den Fahrtvektor, Elevation über der Fahrbahn, Arm und FOV atmen das
                // Tempo (H3); Boden-Clamp + Kollision unten gelten gleich.
                let camX, camZ, camY;
                let leibY = player.position.y; // die Höhe des Leibs für das Auge: zu Fuß geglättet (`_augeHoehe`), im Ritt der Sitz
                if (_fahrRitt && _fahrRitt.kam) {
                    const ent = _fahrRitt.ent;
                    const K = _fahrRitt.kam;
                    // die Gier des GEZEICHNETEN Wagens (`_tickMountedMovement` lief davor): Lage und Gier aus EINER Bild-Lage
                    const yawF = Number.isFinite(ent.rotationY)
                        ? ent.rotationY + (ent._fahrAchseX ? Math.PI / 2 : 0)
                        : Number.isFinite(ent._rideYaw)
                          ? ent._rideYaw
                          : this.state.yaw;
                    // DIE ELEVATION ZUR FAHRBAHN (F1, Befund des Schöpfers 17.10.: „am Steilhang bergab folgt die Kamera komisch"):
                    // der Arm steht `el` über der Ebene der Räder (die Steigung des Kerns `steig`), nie über der Welt — bergab stand
                    // die Welt-Elevation unter dem Hang hinter dem Wagen, der Boden-Deckel schob die Kamera über jede Welle
                    // (Spielgang, Null-Renderer, Hang 0,49: p05 4,7° UNTER der Fahrbahn, Ruck p95 0,31 m je Bild); die Feder mit
                    // Dämpfer (zwei Stufen) trägt der Kern. Gier des Kerns = Fahrt − π/2 (Studio-Wagen: Bug +x).
                    const kDt = Math.min(0.1, Math.max(0.001, currentTime - (kamT || currentTime)));
                    const c = (this.state._kamChase = this.state._kamChase || {});
                    // DIE MAUS IM RITT (H3): was das mousemove seit dem letzten Bild an state.yaw/pitch drehte, greift das Rig
                    // (`chaseGreif`, dieselbe Klemme wie die Probefahrt), in diesem Bild folgt der Azimut nicht (Gier NaN); lässt sie
                    // los, kehrt es in `rueckS` zurück. Die Welt reicht den Fahr-Zustand IHRES Wagens (das Tempo atmet absolut).
                    const vc = AnazhRealm._fahrSchrittGesetz().vc;
                    const mausDa = Number.isFinite(c.maus);
                    const gAz = mausDa ? this.state.yaw - c.maus : 0;
                    const gEl = mausDa ? c.mausP - this.state.pitch : 0;
                    c.maus = this.state.yaw;
                    c.mausP = this.state.pitch;
                    const greift = gAz !== 0 || gEl !== 0;
                    if (greift) vc.chaseGreif(c, gAz, gEl, K);
                    const v = vc.chaseKamera(
                        c,
                        greift ? NaN : yawF - Math.PI / 2,
                        ent._fahr ? ent._fahr.steig : 0,
                        kDt,
                        K,
                        ent._fahr
                    );
                    tempoFov = v.fovPlus;
                    camX = ent.position.x + v.x;
                    camZ = ent.position.z + v.z;
                    camY = ent.position.y + v.y;
                } else {
                    const dist = this.state.cameraThirdDistance;
                    const height = this.state.cameraThirdHeight;
                    const cosPitch = Math.cos(this.state.pitch);
                    // Wunsch und Drehpunkt stehen über der Höhe, die das Auge vom Leib liest (EIN Gesetz mit Ego): ein Tritt auf
                    // eine Stufe hebt den Leib in einem Schritt, die Kamera gleitet nach; Füße, Deckel und Würfe lesen den Leib selbst
                    [leibY] = this._augeHoehe(player.position.y, currentTime, false);
                    camX = player.position.x - Math.sin(this.state.yaw) * dist * cosPitch;
                    camZ = player.position.z - Math.cos(this.state.yaw) * dist * cosPitch;
                    camY = leibY + height - Math.sin(this.state.pitch) * dist;
                }
                // DIE KAMERA HAT EINEN LEIB (K06, WE-05/FZ-07): eine Kugel vom Radius `fx.bewegung.kamera.armRadiusM`
                // (koerper-core). Sie steht nie unter dem SICHTBAREN Boden: der Deckel liest die Boden-Karte des gezeichneten
                // Mesh (`_standSicht` ohne Träger) + r, an der Wunsch-Stelle und an der Stelle nach dem Arm — solange die Karte
                // im STAND_SICHT_BAND über den Füßen oder der Kamera liegt (darüber trägt sie die Oberkante der Säule: Höhle,
                // Überhang); auf einem Bau dessen Oberkante, ohne Karte der Träger. Das Gesetz fragt nur der Wurf (die Kugel
                // hält r vor jeder Fläche): der Deckel tastet nie das Feld (Prüfung 1: der Stand-Leser der Füße las am 30°-Hang
                // je Bild das Gesetz unter der Kamera). Vorher die Füße − 0,2 m, das Gesetz statt des Bildes (Lehre 22: der
                // Boden des Mesh liegt bis 0,6 m über ihm): R-CAM unterBoden 9 von 50.
                const KAM = AnazhRealm._bewegungsBlock("kamera", ["armRadiusM", "armRuhe"]);
                const kr = KAM.armRadiusM;
                const fussY = player.position.y - AnazhRealm.PLAYER_FOOT_OFFSET;
                const aufBau = this.state._kapselStruktur === true;
                const boden = (x, z, y) => {
                    if (aufBau) return fussY + kr;
                    const k = this._standSicht(x, z, NaN, false);
                    if (!Number.isFinite(k)) return fussY + kr;
                    return k - Math.max(fussY, y) <= AnazhRealm.STAND_SICHT_BAND ? k + kr : -Infinity;
                };
                const minCamY = boden(camX, camZ, camY);
                if (camY < minCamY) camY = minCamY;
                // Pitch-Wunsch-Höhe (nach Boden-Deckel, VOR der Kollision) als State spiegeln: der Playtest prüft die
                // Pitch-Inversion daran deterministisch (die Kollision hängt von der Umgebung ab), den Deckel an `_kamBodenY`.
                this.state._cameraDesiredY = camY;
                this.state._kamBodenY = minCamY;
                // Kamera-Kollision: der Wurf der Kugel vom Blickziel zur Wunsch-Position (`_fieldRaycast` mit `radius`: Boxen
                // und gedrehte Boxen um r aufgeblasen, das Gelände Mittelstrahl + Ring der Kugel an ihrer Stelle) — der Arm
                // hält absolut r vor dem ersten Treffer (vorher 0,85 × Treffer: an einem 1-m-Arm 0,15 m vor dem Fels, in Ecken
                // streifte die Linse die Wand). Die Boxen sind jede gezeichnete Gestalt eines Baus, auch der Tür- und Tor-Flügel als
                // Instanz in der Lage, die er zeichnet (`_fluegelLeib`, leib.K4: vorher ging die Kugel durch das offene Blatt, Bau-Pixel
                // im Nahbereich in 5 Proben); steht die Kugel am Start schon an einer Haut und streift der Wurf tiefer an die Box,
                // hält sie am Start (`_hautTiefer`). EINE PFLANZE HÄLT SIE NIE (Leben-Schau 07.10. L-Kamera, Gegenprüfung Runde 1): der Wurf geht
                // `durchPflanzen`, und was von einer Pflanze zwischen Auge und Spieler liegt, wird durchsichtig
                // (`_kameraDurchsichtNode`). Die Kronen-Hülle (5167fd85) hielt die Verfolger-Kamera in 641 von 2400 Fahr-Proben
                // unter 3 m (am Wagendach, 137 Sprünge > 2 m) und die Kamera zu Fuß in 43 % der Proben in Baumnähe auf dem
                // 2-m-Minimum — ein Wald ist für eine Kamera mit 9,6 m Arm nie frei.
                // DER DREHPUNKT HAT DEN LEIB DER KUGEL (leib.K4 Staffel 2): vor jeder Fläche hält die Kugel am Drehpunkt (Arm 0),
                // darum steigt er als Kugel zur Brust (1 m über der Mitte des Leibs) — derselbe Wurf, nur über die Bauten (kein Feld:
                // die Feld-Proben je Bild bleiben, gate:kamera-leib K2) — vom höchsten Start, den der Leib frei hält: r über der
                // Stufe, die er übersteigt (dort hält die Kapsel jede Box PLAYER_WALL_RADIUS fern); berührt die Kugel dort schon
                // eine Box (der Leib unter einer Decke, die er unterläuft), aus seiner Mitte. Bis hier stand er 1 m über der Mitte,
                // auch unter der Treppe des haus_alemannisch, 1,02 m über der Stufe, auf der der Leib im Sprint stand
                // (gate:kamera-leib gang2, innen-sprint: die Kugel in 125 von 870 Bildern im Bau).
                const y1 = leibY + 1.0;
                const yStufe = fussY + AnazhRealm.PLAYER_STEP_UP + kr;
                // DIE SÄULE TRITT AUS DEM LEIB DES STRAHLS (`_kamSaeule`): steht der Leib im Geländer, steht der Drehpunkt daneben
                const [bx, bz] = this._kamSaeule(player.position.x, player.position.z, yStufe, y1, kr);
                const steigt = (y0) => {
                    const w = this._fieldRaycast(bx, y0, bz, bx, y1, bz, {
                        durchPflanzen: true,
                        radius: kr,
                        gelaende: false,
                    });
                    // frei: byte-alt; sonst hält er KAMERA_SPIEL_M unter dem Halt (nie auf der Haut, s. die Konstante)
                    return w.t >= 1 ? y1 : Math.max(y0, y0 + (y1 - y0) * w.t - AnazhRealm.KAMERA_SPIEL_M);
                };
                // DER GLEITENDE RIG (leib.K4 Staffel 2): jeder Freiheitsgrad des Rigs folgt dem Gesetz des Arms — ein Hindernis
                // zieht ihn sofort heran, frei gleitet er hinaus (der Rest `armRuhe` je Sekunde): der
                // Aufstieg des Drehpunkts und die Schulter sprangen je Bild zwischen ihrem Hindernis und dem freien Maß (unter der
                // Treppe des haus_alemannisch 0,23 ↔ 1,0 m und 0 ↔ 0,6 m: Ruck p95 0,06–0,085 m im Sprint, gleitend 0,034–0,046). Beide bleiben in der frei
                // gewürfelten Strecke (vom Start des Aufstiegs bis zu seinem Halt, von der Säule bis zur Schulter) — sicher wie der Arm.
                const gleit = (alt, frei, lo) =>
                    Number.isFinite(alt) && frei > alt
                        ? Math.max(lo, alt + (frei - alt) * (1 - Math.pow(KAM.armRuhe, rigDt)))
                        : frei;
                const rigDt = Math.min(0.1, Math.max(0.0001, currentTime - (kamT || currentTime)));
                let y0Steig = yStufe;
                let by = steigt(yStufe);
                if (by === yStufe) by = steigt((y0Steig = player.position.y));
                by =
                    player.position.y +
                    gleit(this.state._kamSteig, by - player.position.y, y0Steig - player.position.y);
                this.state._kamSteig = by - player.position.y;
                // DIE SCHULTER (Gegenprüfung Runde 1: das Fadenkreuz stand in 3rd auf dem Kopf der Figur): zu Fuß blickt die
                // Kamera über die rechte Schulter — Auge und Blickziel stehen KAMERA_SCHULTER_M rechts (Bildschirm-rechts
                // = (−cos Gier, 0, sin Gier)), die Figur steht links der Bildmitte, das Fadenkreuz trifft daneben die Welt.
                // Steht rechts eine Wand, rückt die Schulter vor ihr ein: die Bauten um r aufgeblasen (der Wurf ohne
                // Gelände-Strahl), der Fels als Feld-Punkt am Rand der Kugel (bis zu 5 Proben, Bisektion) — die Strahlen des
                // Frames gehören dem Arm. Der Ritt blickt auf die Kabine (der Wagen).
                let sx = 0;
                let sz = 0;
                if (!_fahrRitt) {
                    const S = AnazhRealm.KAMERA_SCHULTER_M;
                    const rx = -Math.cos(this.state.yaw);
                    const rz = Math.sin(this.state.yaw);
                    const fest = (s) => this._fieldSolid(bx + rx * (s + kr), by, bz + rz * (s + kr));
                    const sw = this._fieldRaycast(bx, by, bz, bx + rx * S, by, bz + rz * S, {
                        durchPflanzen: true,
                        radius: kr,
                        gelaende: false,
                    }).t;
                    let s = sw >= 1 ? S : Math.max(0, S * sw - AnazhRealm.KAMERA_SPIEL_M);
                    if (fest(s)) {
                        let lo = 0;
                        let hi = s;
                        if (fest(0)) hi = 0;
                        else
                            for (let i = 0; i < 3; i++) {
                                const mid = (lo + hi) / 2;
                                if (fest(mid)) hi = mid;
                                else lo = mid;
                            }
                        s = lo;
                    }
                    s = gleit(this.state._kamSchulter, s, 0);
                    this.state._kamSchulter = s;
                    sx = rx * s;
                    sz = rz * s;
                }
                // DAS GEHOBENE AUGE hebt Drehpunkt und Wunsch gleich (`_augeHeben` vom Drehpunkt aus): der Arm bleibt kurz, sein
                // Wurf fragt die Luft über dem Leib; die Decke hält Drehpunkt und Kamera die Kugel unter sich
                const hub = this._augeHeben(bx, bz, by, currentTime, 0.12 + kr + Math.max(0, camY - by)) - by;
                const tx = bx + sx;
                const ty = by + hub;
                const tz = bz + sz;
                camX += sx;
                camY += hub;
                camZ += sz;
                // der Übergang des Rigs gleitet den WUNSCH (`_kamGleiten`): Wurf und Arm unten halten die gleitende Kamera vor
                // jedem Bau (gate:kamera-leib K2 — glitt die fertige Lage, stand sie nach dem Aufstieg im Haus neben dem Wagen)
                const gw = this._kamGleiten(
                    (this._kamP || (this._kamP = new THREE.Vector3())).set(camX, camY, camZ),
                    currentTime
                );
                [camX, camY, camZ] = [gw.x, gw.y, gw.z];
                // DER GLEITENDE ARM: ein Hindernis zieht die Kamera sofort heran (sie steht nie in Boden oder Bau), frei
                // fährt sie gleitend hinaus — der Rest 1 − Ruhe^dt je Bild, im Ritt die Ruhe des Kern-Gesetzes
                // (`kamera.posEase`, mit der die Probefahrt-Kamera ihrer Stelle folgt), zu Fuß `fx.bewegung.kamera.armRuhe`.
                // Der Wurf kostet den Mittelstrahl und frei 4 Proben des Rings (berührt er, die Bisektion) — diag-kamera-laub zählt
                // die Feld-Proben je 3rd-Bild.
                const ab = this._kamAb;
                const wurf = this._fieldRaycast(tx, ty, tz, camX, camY, camZ, {
                    durchPflanzen: true,
                    radius: kr,
                    ohne: ab,
                });
                let t = wurf.t;
                const armDt = Math.min(0.1, Math.max(0.0001, currentTime - (kamT || currentTime)));
                let arm = this.state._kamArm;
                // DER ARM GLEITET ZUM VERLASSENEN WERK (`_kamAb`): solange der Übergang des Rigs lebt, fragt der Wurf des Arms das
                // Werk nicht (jeder andere Bau und das Gelände ziehen ihn sofort, wie immer); EIN Wurf nur über die Bauten kennt es.
                // Hält es innerhalb des Arms, fährt der Arm zu ihm mit dem Rest des EINEN Deckels des Übergangs (`vMax` × dt minus
                // dem Weg, den der Wunsch in diesem Bild glitt, `_kamGleitWeg`) — die Kamera reist je Bild nie weiter als ihr Rig
                // plus dieser Deckel. Ruht der Übergang und hält das Werk nichts mehr im Arm, gehört es wieder dem Wurf.
                let gleitet = false;
                if (ab) {
                    const tw = Math.min(
                        t,
                        this._fieldRaycast(tx, ty, tz, camX, camY, camZ, {
                            durchPflanzen: true,
                            radius: kr,
                            gelaende: false,
                        }).t
                    );
                    const ruht = !this.state._kamVersatz;
                    if (arm >= 0 && tw < arm) {
                        const frei = AnazhRealm.KAMERA_UEBERGANG.vMax * armDt - (this.state._kamGleitWeg || 0);
                        const len = Math.hypot(camX - tx, camY - ty, camZ - tz);
                        arm = Math.max(tw, arm - Math.max(0, frei) / Math.max(len, 1e-6));
                        gleitet = true;
                    } else if (arm >= 0 || ruht) t = tw; // das Werk steht außerhalb des Arms (er fährt nur bis zu ihm hinaus) oder kein Übergang
                    if (ruht && !(tw < arm)) this._kamAb = null;
                }
                if (gleitet) {
                    // der Arm steht schon
                } else if (!(arm >= 0) || t <= arm) arm = t;
                else {
                    const ruhe =
                        _fahrRitt && _fahrRitt.kam && _fahrRitt.kam.posEase > 0 ? _fahrRitt.kam.posEase : KAM.armRuhe;
                    arm += (t - arm) * (1 - Math.pow(ruhe, armDt));
                }
                this.state._kamArm = arm;
                const kx = tx + (camX - tx) * arm;
                const kz = tz + (camZ - tz) * arm;
                const ky = ty + (camY - ty) * arm;
                camera.position.set(kx, Math.max(ky, boden(kx, kz, ky)), kz);
                camera.lookAt(tx, ty, tz);
                const KD = AnazhRealm.KAMERA_DURCHSICHT;
                // Das Ziel ist der Blickpunkt T (Integration V18.536, Gelb 1 der dritten v1-Gegenprüfung): die Ebene des
                // Fadenkreuz-Strahls steht senkrecht zum Blick und der Strahl beginnt bei jedem Arm an T. Mit der Brust B als
                // Ziel stand die Ebene senkrecht zu B − Kamera, der Strahl begann 0,36/Arm Meter hinter T (Arm 0,5 m vor einer
                // Hauswand: 0,52–0,78 m tot, eine Kreatur dort in 1 von 5 verfehlt). Die Brust liegt höchstens
                // KAMERA_SCHULTER_M (0,6 m) neben T, innerhalb des Durchsicht-Radius `fussM` (0,9 m). DER FREIRAUM DER KAMERA
                // (Leben-Schau 2, 09.10.): Laub und Rinde fallen bis an die Ebene des Ziels — die Kamera schwebt frei, kein
                // Leib steht an ihr, und in der Krone (die Eiche am Ufer, die Weide über dem Wagen) füllte das Laub zwischen
                // Linse und Figur das Bild; die Boden-Streu (Blume, Farn, Gestrüpp) nur in der Nähe der Linse (bodenM, im
                // Ritt bodenRittM), die Wiese zwischen Kamera und Figur bleibt.
                this._kamZielSetzen(
                    tx,
                    ty,
                    tz,
                    _fahrRitt ? KD.rittM : KD.fussM,
                    Infinity,
                    Infinity,
                    _fahrRitt ? KD.bodenRittM : KD.bodenM
                );
            } else {
                // View-Height-Smoothing (à la Source `SmoothViewOnStairs`): Füße/Kollision rasten hart auf den Boden,
                // das AUGE gleitet gedämpft nach → der Körper federt Stufen/Buckel ab. Nur am Boden glätten; in der
                // Luft exakt tracken (ballistische Kurve 1:1), bei großem Versatz (Fall/Teleport) snappen.
                let landDip = this.state._landDip || 0;
                const pendingImpact = this.state._landImpactPending || 0;
                // LANDUNG zuerst: der Dip absorbiert den Aufprall (∝ Tempo, gedeckelt); die Glättung
                // snappt auf die Füße (sonst hebt ihr Lag das Auge genau so viel an, wie der Dip es
                // senkt → sie fechten, der Dip verpufft, gemessen).
                // DER ZUGANG (spielgang.K4): ohne Kopfwackeln (`state.zugang.wackeln` false) nickt das Auge bei der Landung nicht
                const nickt = !(this.state.zugang && this.state.zugang.wackeln === false);
                const [smoothBodyY, camDt] = this._augeHoehe(player.position.y, currentTime, pendingImpact > 0);
                if (pendingImpact > 0) {
                    const kick = nickt
                        ? -Math.min(AnazhRealm.LAND_DIP_MAX, pendingImpact * AnazhRealm.LAND_DIP_SCALE)
                        : 0;
                    if (kick < landDip) landDip = kick;
                    this.state._landImpactPending = 0;
                }
                landDip += (0 - landDip) * (1 - Math.exp(-AnazhRealm.LAND_DIP_RECOVER_K * camDt));
                if (landDip > -0.001) landDip = 0;
                this.state._landDip = landDip;
                // Kamera-Clip-Wand: das Ego-Auge sitzt 1.6 m über dem Body-Zentrum (Box-halfExtent 0.5; nicht das
                // Lab-eyeY 1.62) — die Decken-Probe klemmt es unter eine niedrige Decke (0.12 m Marge), sonst sieht
                // man den Fels von innen. Die Seitenwände hält die Physik-Box.
                let eyeY = smoothBodyY + AnazhRealm.EGO_AUGE_M + landDip;
                eyeY = this._augeHeben(player.position.x, player.position.z, eyeY, currentTime, 0.12);
                const headroomFP = this._ceilingHeadroom();
                if (Number.isFinite(headroomFP)) {
                    eyeY = Math.min(eyeY, player.position.y + 0.55 + headroomFP - 0.12);
                }
                const ep = (this._kamP || (this._kamP = new THREE.Vector3())).set(
                    player.position.x,
                    eyeY,
                    player.position.z
                );
                camera.position.copy(this._kamGleiten(ep, currentTime));
                const blick = this._blickVorn(
                    this.state.yaw,
                    this.state.pitch,
                    this._egoBlick || (this._egoBlick = {})
                );
                camera.lookAt(camera.position.x + blick.x, camera.position.y + blick.y, camera.position.z + blick.z);
                // das Ziel ist das Auge: zwischen Auge und Ziel liegt nichts, der Strahl des Fadenkreuzes beginnt am Auge; die
                // Nah-Kugel nimmt Laub und Boden-Streu (KAMERA_DURCHSICHT.ichM — ein Strauch, eine Krone, durch die der Leib
                // geht), die Rinde, an der der Leib steht, bleibt ganz
                const KD1 = AnazhRealm.KAMERA_DURCHSICHT;
                this._kamZielSetzen(player.position.x, eyeY, player.position.z, 0, KD1.ichM, -KD1.saumM, KD1.ichM);
            }
            this._kamFov(tempoFov, currentTime);
            this._lodAugeGesetzt(); // das Rig setzte das Auge der Stufen (K36): die Maske und die Wahl messen von hier
            // DER NERV DER KAMERA (praesenz1, koerper `kameraImFels`): das Auge, das das Rig eben setzte, gegen den gezeichneten Boden an
            // seinem Ort — nur, wo die Karte im Band über Fuß und Auge liegt (darüber trägt sie die Säule: Höhle, Überhang)
            const kk = this._standSicht(camera.position.x, camera.position.z, NaN, false);
            const fy = player.position.y - AnazhRealm.PLAYER_FOOT_OFFSET;
            if (kk - Math.max(fy, camera.position.y) <= AnazhRealm.STAND_SICHT_BAND)
                this._leibAmBodenNerv(
                    "die Kamera",
                    AnazhRealm._leibTakt().kameraImFels(camera.position.y, kk),
                    camera.position
                );
            if (currentTime - this.state.lastCameraLog >= this.state.cameraLogInterval) {
                this.log(
                    `Kamera: (${camera.position.x.toFixed(2)}, ${camera.position.y.toFixed(2)}, ${camera.position.z.toFixed(2)})`,
                    "DEBUG"
                );
            }
        }
    }

    // DIE FREIE SICHT (erleben.bild.kamera S1, `setCameraMode("frei")`) — EIN AUGE: die Kamera IST das Auge des Spielers, kein Rig
    // setzt sie auf seinen Kopf zurück. Der Leib steht (`_loopPlayerMovement` gibt ihm keinen Schritt) und ist im Bild; die Tafel
    // des Gehens fliegt das Auge längs SEINES Blicks (vor · quer, FREI_SICHT.tempoMS, im Sprint × FREI_SICHT.sprint, an der WELT-Uhr
    // `spielZeit` wie jedes Rig — nie an der Gerätezeit, spec/uhr/geraetezeit.json: derselbe Takt fliegt auf jedem Gerät denselben
    // Weg), die Maus dreht es um die Schritte, die Gier und Neigung seit dem letzten Bild taten. Wer die Kamera
    // selbst setzt (die Sonde `werkbank bild`, ein Standbild), hat das Auge gesetzt: es bleibt — und jede Stufen- und Cull-Wahl
    // misst in JEDEM Takt von ihm (`_lodAugeGesetzt`). Bis hier nahm die Welt keine Sicht außer Ego und Third: eine Sonde stellte
    // die Kamera hinter den Rücken des Rigs, das Rig setzte sie je Takt auf den Kopf zurück, und der Haus-Cull (er läuft NACH dem
    // Rig) bestellte die Stufen für den Kegel des SPIELERS — das Bild zeigte abseits seines Blicks die Kisten der Ferne.
    _freieSicht(player, camera) {
        const st = this.state;
        const F = this._frei; // `setCameraMode` legt ihn an: der EINE Schreiber der Sicht
        const jetzt = st.spielZeit; // die Welt-Uhr (Sekunden): hält die Welt, hält der Flug des Auges
        const dt = F.t > 0 ? Math.min(0.1, Math.max(0, jetzt - F.t)) : 0;
        F.t = jetzt;
        // ob der Leib gezeichnet wird, ist EIN Zustand (`playerMesh.visible`), gesetzt bei seinem Ereignis (das Rig von Ego/Third, das
        // Laden, die Sonde `/bild` stellt das Auge frei) — die freie Sicht liest ihn und schreibt ihn nie je Takt zurück (platz51 A239:
        // bis hier setzte diese Zeile ihn in jedem Takt sichtbar, die Hand des Spielers deckte 10,4 % des Paars am Fluss)
        this._applyEgoSicht();
        if (!this._zeitLeiste) this._zeitLeisteEin(); // die Leiste der Zeit (A176) entsteht mit der freien Sicht, nie erst beim Neu-Laden
        st._kamRig = "frei:"; // das Gedächtnis des Rigs gilt nur ihm: Ego und Third beginnen danach frei (ein Schnitt des Orts)
        const v = camera.getWorldDirection(this._freiV || (this._freiV = new THREE.Vector3()));
        const [dg, dn] = [st.yaw - F.gier, st.pitch - F.nick];
        [F.gier, F.nick] = [st.yaw, st.pitch];
        if (dg || dn) {
            // der Blick des Auges in Gier und Neigung (`_blickVorn` umgekehrt), um die Schritte der Maus gedreht
            const b = this._blickVorn(Math.atan2(v.x, v.z) + dg, Math.asin(Math.max(-1, Math.min(1, v.y))) + dn, v);
            camera.lookAt(camera.position.x + b.x, camera.position.y + b.y, camera.position.z + b.z);
        }
        const T = st.verbTafel;
        if (dt > 0 && (T.vor || T.quer)) {
            const m = AnazhRealm.FREI_SICHT.tempoMS * (T.sprint ? AnazhRealm.FREI_SICHT.sprint : 1) * dt;
            const n = Math.hypot(v.x, v.z) || 1;
            // vor längs des Blicks, quer + = links (die Tafel, wie `leibRichtung`)
            camera.position.x += (v.x * T.vor + (v.z / n) * T.quer) * m;
            camera.position.y += v.y * T.vor * m;
            camera.position.z += (v.z * T.vor - (v.x / n) * T.quer) * m;
        }
        camera.updateMatrixWorld(true);
        const KD = AnazhRealm.KAMERA_DURCHSICHT;
        this._kamZielSetzen(camera.position.x, camera.position.y, camera.position.z, 0, KD.ichM, -KD.saumM, KD.ichM);
        this._kamFov(0, st.spielZeit);
        this._lodAugeGesetzt(); // die Kamera IST das Auge der Stufen: die Maske, die Wahl und der Cull messen von hier
    }
    // DAS STANDBILD DER WELT (erleben.bild.kamera S1): das nächste gezeichnete Bild der Leinwand als PNG — der Zeichner nimmt es
    // im Takt seines Bilds (`_standbildNehmen`: WebGPU gibt die Leinwand nur dort her). In der freien Sicht löst der Hieb aus
    // (`_standbildSpeichern`: die Datei des Spielers). Das Gesetz nennt seine Sprosse selbst: je Standbild aus freier Lage (eine
    // andere als die des letzten, mit Zeichnung: mehr als ein Ton im Bild) eines — die letzten 20 verlangten zählen, und mit ihnen
    // die LÜCKE je Klasse (`_standbildLuecke`: was im Kegel des Auges da ist und nicht gezeichnet wird, Soll ≤ 2 %), die Orte im
    // Ring des Auges ohne ihre Leute und die leeren Bilder (ein Ton): fehlt etwas, steht die Sprosse ROT.
    // DAS STANDBILD IST EIN BILD IN VOLLER AUFLÖSUNG: solange es verlangt ist, rendert die Szene in Skala 1 (`_szeneSkalaWirk`
    // liest den Wunsch), die Geschichte der zeitlichen Auflösung beginnt mit dem Wunsch neu (`_traaR.neu`) und das Bild fällt
    // erst, wenn sie das Mittel aus STANDBILD_MITTEL zitternden Bildern in dieser Skala trägt (`_standbildNehmen`) — danach
    // gilt wieder die Skala des Spiels. Bis hier nahm es das laufende Bild: Skala 0,75 an der Radeon, die Fenster als Treppen.
    // DAS LICHT WIE IM SPIEL: das Bild NACH dem Standbild ist wieder das SPIELBILD (Skala und Geschichte des Spiels, `voll`
    // false) — sein Licht ist das Maß, an dem das Standbild steht (`_standbildBuchen`), einen Takt neben ihm.
    standbild() {
        if (!this._standbildWunsch) this._standbildWunsch = Object.assign([], { takte: 0, voll: false });
        return new Promise((ok) => this._standbildWunsch.push(ok));
    }
    // DIE PROBE DER LEINWAND (im Takt des Bilds): eine 32 × 18-Verkleinerung — ihre Töne (eine leere Leinwand trägt einen) und
    // ihre mittlere Leuchtdichte (Rec. 709 auf den linearen Werten des sRGB, IEC 61966-2-1)
    _standbildLicht() {
        const c = this.state.renderer && this.state.renderer.domElement;
        const k = this._standbildProbe || (this._standbildProbe = document.createElement("canvas"));
        [k.width, k.height] = [32, 18];
        const x = k.getContext("2d", { willReadFrequently: true });
        x.drawImage(c, 0, 0, 32, 18);
        return this._standbildToene(x.getImageData(0, 0, 32, 18).data);
    }
    // … ihre Töne und ihr Licht aus 32 × 18 Pixeln (RGBA, sRGB) — die Leinwand des Spielbilds und das Ziel der Tür messen gleich
    _standbildToene(d) {
        const S = new Set();
        const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        let L = 0;
        for (let i = 0; i < d.length; i += 4) {
            S.add((d[i] >> 3) | ((d[i + 1] >> 3) << 5) | ((d[i + 2] >> 3) << 10));
            L += 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]);
        }
        return { toene: S.size, L: L / (d.length / 4) };
    }
    _standbildSpeichern() {
        return this.standbild().then((url) => {
            if (!url || typeof document === "undefined") return url;
            const a = document.createElement("a");
            [a.href, a.download] = [url, `anazh-standbild-${this.state.weltTakt}.png`]; // der Name: der Takt der Welt, in dem es entstand
            a.click();
            return url;
        });
    }
    // DIE LÜCKE DES STANDBILDS („die Welt bleibt ganz: kein fehlendes Ding“): je Klasse [da, gezeichnet] im Kegel der Kamera
    // dieses Bilds — die ORTE im Ring des Daseins (`_daseinAuge`, nearM) und die mit lebender Liste; die MENSCHEN draußen (geboren,
    // nicht am Steuer) und wen die Nah-Wahl als Leib oder der Satz der Menge zeichnet; die WAGEN, die HÄUSER (jeder Bau) und die
    // BÄUME (jedes Karten-Ding, `_archKartenPreset`: ihr Horizont ist der Schirm, `_archKartenHorizont` — eigen gezählt) und
    // wer in seiner Stufe im Bild steht (`_archImBild`); die WARE der Stände im Kreis ihres Bilds (der Rand am Schirm `ware` vom Auge)
    // und wessen Kisten dem Bestand folgen; das WASSER — die Zellen des Fern-Blatts (ein Viertel-Chunk) im Kreis seines Ankers um
    // das lebende Auge, über deren Spalte das Gesetz mehr Wasser trägt, als das Fern-Blatt unter dem Spiegel liegt (FAR_WATER.drop:
    // dort stünde selbst das fernste Blatt über dem Grund), und die das Blatt ihres Chunks (`_wasserBildAt`) oder das Fern-Blatt
    // (`_fernWasserDeckt`) zeichnet. Einmal je Standbild, nie je Takt.
    _standbildLuecke() {
        const st = this.state;
        const F = this._frustumVon(st.camera); // der EINE Bau des Sichtkegels (stamm/dirigent-takt.js) — einmal je Standbild
        const K = this._standbildK || (this._standbildK = new THREE.Sphere());
        const im = (p, r, h = 0) => (K.center.set(p.x, (p.y || 0) + h, p.z), (K.radius = r), F.intersectsSphere(K));
        const z = {
            orte: [0, 0],
            menschen: [0, 0],
            wagen: [0, 0],
            haeuser: [0, 0],
            baeume: [0, 0],
            wasser: [0, 0],
            ware: [0, 0],
        };
        const zaehl = (k, ja) => (z[k][0]++, ja && z[k][1]++);
        const [a, s] = [this._daseinAuge(), this._lodAuge()];
        const [nah, wareM] = [AnazhRealm.AUTO_SETTLEMENT.nearM, this._randSchirm("ware")];
        for (const S of this._bewohnerSiedlungen && a ? this._bewohnerSiedlungen.values() : []) {
            if (S.gemeldet || (S.ox - a.x) ** 2 + (S.oz - a.z) ** 2 > nah * nah) continue;
            zaehl("orte", !!S.liste);
            for (const b of S.liste || []) {
                const [g, H, G] = [b.leib, b.bestand, b.bestandBild];
                const w = b.orte && b.orte.werk;
                if (
                    H &&
                    H.art === "stand" &&
                    w &&
                    Math.hypot(w.x - s.x, w.z - s.z) < wareM &&
                    im({ x: w.x, y: s.y, z: w.z }, wareM)
                )
                    zaehl("ware", !!G && G.userData.kisten >= 0);
                if (!g || b.drinnen || b.amSteuer || !im(g.position, 1, 1)) continue;
                zaehl("menschen", b.nah ? g.visible : !!(S.satz && b.satzOrt && b.satzOrt.some((i) => i >= 0)));
            }
            for (const W of S.verkehr ? S.verkehr.wagen : [])
                if (W.entry && im(W.entry.position, (W.hl || 2) + 1, 1)) zaehl("wagen", this._archImBild(W.entry));
        }
        // DER BAUM IN DER STUFE EINES ANDEREN AUGES (`_augeOffen`): eine Streu-Zelle im Kreis der Berührung, ein Baum als Karte
        // diesseits der Verdeckungs-Grenze — da, doch nicht als Krone gezeichnet. Bis hier galt jede Karte als gezeichnet: die Lücke
        // der Bäume stand bei 0 %, während 15 Streu-Bäume 0–40 m vor der Kamera als Lappen standen (Daetert, Radeon 5.12.)
        const anders = new Set();
        this._augeOffen((art, d) => {
            if (art === "baum") return void anders.add(d);
            if (art === "karte") return; // (das Karten-Ding ohne Bild zählt die Schleife der Bauten unten)
            if (im({ x: d.x, y: Number.isFinite(d.y) ? d.y : this._voxelSurfaceY(d.x, d.z) || s.y, z: d.z }, 6, 3))
                zaehl("baeume", false);
        });
        for (const e of st.architectures || [])
            if (e && e.position && !e._verkehrWagen && im(e.position, 6, 3))
                zaehl(this._archKartenPreset(e) ? "baeume" : "haeuser", this._archImBild(e) && !anders.has(e));
        const FW = AnazhRealm.FAR_WATER;
        const sp = this._voxelChunkConfig(0).span; // das Blatt ankert im Chunk des Auges (`_ensureFarWaterSheet`): ≤ span·√2 fern
        const [m, R] = [sp / 4, FW.maxRadius - sp * Math.SQRT2];
        for (let x = a ? (Math.floor((a.x - R) / m) + 0.5) * m : Infinity; a && x < a.x + R; x += m)
            for (let y = (Math.floor((a.z - R) / m) + 0.5) * m; y < a.z + R; y += m) {
                if ((x - a.x) ** 2 + (y - a.z) ** 2 > R * R || !(this._atlasWaterLevelAt(x, y, -Infinity) > -Infinity))
                    continue;
                const grund = this._voxelSurfaceY(x, y);
                if (grund === null || !Number.isFinite(grund) || !im({ x, y: grund, z: y }, m)) continue;
                if (this._atlasWaterLevelAt(x, y, grund) > grund + FW.drop)
                    zaehl("wasser", typeof this._wasserBildAt(x, y) === "number" || this._fernWasserDeckt(x, y));
            }
        return z;
    }
    _standbildNehmen() {
        const W = this._standbildWunsch;
        // DAS SPIELBILD DANACH (erleben.bild.kamera S1, derselbe Zustand): das Licht des Standbilds misst sich am Spielbild des
        // NÄCHSTEN Bilds — dieselbe Pose, dieselbe Welt bis auf einen Takt, wieder in der Skala und Geschichte des Spiels. Bis
        // hier maß es das Spielbild VOR dem Mittel: zwischen beiden lagen ≥ STANDBILD_MITTEL Bilder (1–4 s), in denen die lebende
        // Welt nachlud (gemessen am Markt nach dem Sprung: 77 Regungen in 3 s, `_naturSetzen` und die Nah-Wiese) — so wich das
        // Licht ab, ohne dass das Standbild anders belichtet war
        if (W.nach) return this._standbildBuchen(W);
        // DIE POSE HÄLT: wechselt die Sicht oder springt das Auge (weiter als ZEIT_SPRUNG_M in einem Bild, das Maß der
        // Geschichte), beginnt das Mittel neu; wer geht, behält seinen Wunsch (die Geschichte folgt ihm)
        const e = this.state.camera.matrixWorld.elements;
        const pose = [e[12], e[13], e[14], this.state.cameraMode];
        const P = W.pose;
        if (
            W.voll &&
            (!P ||
                P[3] !== pose[3] ||
                Math.hypot(P[0] - pose[0], P[1] - pose[1], P[2] - pose[2]) > AnazhRealm.ZEIT_SPRUNG_M)
        )
            [W.voll, W.takte] = [false, 0];
        W.pose = pose;
        if (!W.voll) {
            // ab hier volle Skala und neue Geschichte
            W.voll = true;
            if (this.state._traaR) this.state._traaR.neu = true;
            return;
        }
        // das Mittel der Geschichte seit dem Wunsch (`_anlauf`: Bilder seit ihrem Neubeginn); ein Lade-Takt, der sie je Bild neu
        // beginnt, hält es höchstens 4 × STANDBILD_MITTEL Bilder auf — das Bild nennt dann sein Mittel (das Maß „schärfe“)
        const tr = this.state.traaNode;
        const K = AnazhRealm.STANDBILD_MITTEL;
        const mittel = tr && tr._anlauf ? tr._anlauf.value + 1 : K;
        if (mittel < K && ++W.takte < 4 * K) return;
        const sp = this.state.scenePass;
        const c = this.state.renderer && this.state.renderer.domElement;
        const N = (W.nach = { skala: sp ? sp.getResolutionScale() : 1, spiel: this._szeneSkalaSpiel(), mittel, url: null, toene: 0, L: 0 }); // prettier-ignore
        N.streamt = !this._weltSteht(); // lud die Welt noch nach (`_weltSteht`): die Zahl „beim streamen“, ohne Urteil
        try {
            N.url = c.toDataURL("image/png");
            const P = this._standbildLicht(); // die Zeichnung im Bild (Töne) und sein Licht
            [N.toene, N.L] = [P.toene, P.L];
        } catch (err) {
            this._bruchMelden("STANDBILD: die Leinwand gab kein Bild her (" + (err && err.message) + ")", err);
        }
        const lage = Array.from(this.state.camera.matrixWorld.elements, (e) => Math.round(e * 100)).join(",");
        N.frei = this.state.cameraMode === "frei" && lage !== this._standbildLage && N.toene > 1;
        this._standbildLage = lage;
        N.z = this._standbildLuecke();
        W.voll = false; // das nächste Bild ist wieder das Spielbild
    }
    _standbildBuchen(W) {
        const N = W.nach;
        this._standbildWunsch = null;
        let licht = null;
        try {
            // DAS LICHT WIE IM SPIEL: |log2(Leuchtdichte Standbild ÷ Spielbild)| in Blendenstufen (EV), Soll ≤ 0,1 — ein
            // Zehntel einer Stufe liegt unter der Unterscheidungsschwelle des Auges für Helligkeit (Weber-Bruch ≈ 1–2 %,
            // 0,1 EV = 7 %); ohne Bild (leer) bleibt das Maß offen
            const S = this._standbildLicht();
            if (S.L > 0 && N.L > 0) licht = Math.abs(Math.log2(N.L / S.L));
        } catch (err) {
            this._bruchMelden("STANDBILD: die Leinwand gab kein Spielbild her (" + (err && err.message) + ")", err);
        }
        const e = {
            frei: N.frei,
            leer: N.toene <= 1,
            skala: N.skala,
            spiel: N.spiel,
            mittel: N.mittel,
            licht,
            streamt: N.streamt,
            z: N.z,
        };
        this._standbildReiheBuchen(e);
        for (const ok of W) ok(N.url);
    }
    // DAS STANDBILD DER TÜR (erleben.bild.kamera S1, aus dem Fluss der Macher): jeder Schuss der Tür (`werkbank bild`, die Aufnahme
    // in scripts/lib/ausgabe-aufnahme.cjs) stellt die freie Sicht und zeichnet über `_loopRender` in sein Ausgabe-Ziel — die Welt
    // selbst setzt nie eines (`setOutputRenderTarget`). Das IST ein Standbild aus freier Lage; bis hier speiste es das Gesetz nicht,
    // die Reihe stand an der Meister-Welt bei 0, weil dort niemand den Auslöser des Spielers drückt. Jetzt nimmt das Gesetz es am
    // ENDE des Bilds, in dem die Geschichte das volle Mittel trägt (STANDBILD_MITTEL), aus dem Ziel (die Leinwand trägt im Schuss
    // noch das Spielbild von vorher) — der letzte solche Augenblick eines Schusses gilt, je Lage EINES (die Mess- und Klassen-Schüsse
    // derselben Pose sind kein neues Standbild). Gebucht wird am ersten Bild danach ohne Ziel, dem SPIELBILD: steht es an derselben
    // Pose, misst sich das Licht an ihm; sonst bleibt das Maß offen und das Bild zählt als eines mit anderem Licht.
    // Unity ScreenCapture (Doku 6000.x): aufnehmen erst, wenn das Bild ganz gerendert ist (WaitForEndOfFrame), superSize 1 = die
    // Ausgabe-Auflösung des Spiels — Band: der Schuss fällt am Ende von `_loopRender` nach der Post-Kette, scharf heißt: nicht unter
    // der Skala, in der das Spiel an diesem Gerät zeichnet (`_szeneSkalaSpiel`; das Wort: „Schärfe wie im Spiel“).
    _standbildTuerNehmen() {
        const st = this.state;
        const Z = st.renderer.getOutputRenderTarget();
        const T = this._standbildTuer;
        if (T && T.ziel !== Z) this._standbildTuerBuchen(T, !Z); // der Schuss ist vorbei: ohne Ziel ist dies das Spielbild
        if (!Z || st.cameraMode !== "frei") return;
        const tr = st.traaNode;
        const K = AnazhRealm.STANDBILD_MITTEL;
        const mittel = tr && tr._anlauf ? tr._anlauf.value + 1 : K;
        const selbe = !!T && T.ziel === Z;
        if (tr && tr._anlauf ? mittel !== K : selbe) return;
        const lage = Array.from(st.camera.matrixWorld.elements, (e) => Math.round(e * 100)).join(",");
        if (!selbe && lage === this._standbildLage) return;
        const sp = st.scenePass;
        const [w, h] = [Z.width, Z.height];
        const N = {
            ziel: Z,
            lage,
            mittel,
            spiel: this._szeneSkalaSpiel(),
            skala: sp ? sp.getResolutionScale() : 1,
            streamt: !this._weltSteht(),
            probe: null,
        };
        N.z = this._standbildLuecke();
        // die Lesung des Ziels steht in der Schlange der GPU vor jedem weiteren Bild des Schusses: sie trägt DIESES Bild
        N.lesung = st.renderer.readRenderTargetPixelsAsync(Z, 0, 0, w, h).then(
            (px) => (N.probe = this._standbildToene(this._standbildVerkleinern(px, w, h))),
            (err) =>
                this._bruchMelden("STANDBILD: das Ziel der Tür gab kein Bild her (" + (err && err.message) + ")", err)
        );
        this._standbildTuer = N;
    }
    // 32 × 18 aus dem Ziel: je Feld das Mittel seiner Pixel (jedes zweite in jeder Richtung) — die Verkleinerung der Leinwand
    // (`_standbildLicht`), aus Zeilen zu W·4 Byte, die WebGPU auf 256 Byte ausrichtet
    _standbildVerkleinern(px, w, h) {
        const roh = px instanceof Uint8Array ? px : new Uint8Array(px.buffer || px);
        const zeile = roh.length >= Math.ceil((w * 4) / 256) * 256 * h ? Math.ceil((w * 4) / 256) * 256 : w * 4;
        const d = new Uint8ClampedArray(32 * 18 * 4);
        for (let j = 0; j < 18; j++)
            for (let i = 0; i < 32; i++) {
                const [x0, x1, y0, y1] = [
                    (i * w) >> 5,
                    ((i + 1) * w) >> 5,
                    Math.floor((j * h) / 18),
                    Math.floor(((j + 1) * h) / 18),
                ];
                const s = [0, 0, 0];
                let n = 0;
                for (let y = y0; y < y1; y += 2)
                    for (let x = x0, o = y * zeile + x * 4; x < x1; x += 2, o += 8, n++)
                        ((s[0] += roh[o]), (s[1] += roh[o + 1]), (s[2] += roh[o + 2]));
                const q = (j * 32 + i) * 4;
                [d[q], d[q + 1], d[q + 2], d[q + 3]] = [s[0] / n, s[1] / n, s[2] / n, 255];
            }
        return d;
    }
    _standbildTuerBuchen(T, spielbild) {
        const st = this.state;
        this._standbildTuer = null;
        this._standbildLage = T.lage;
        let L = 0;
        const lage = Array.from(st.camera.matrixWorld.elements, (e) => Math.round(e * 100)).join(",");
        try {
            if (spielbild && lage === T.lage) L = this._standbildLicht().L;
        } catch (err) {
            this._bruchMelden("STANDBILD: die Leinwand gab kein Spielbild her (" + (err && err.message) + ")", err);
        }
        T.lesung.then(() => {
            const P = T.probe;
            if (!P) return;
            const licht = L > 0 && P.L > 0 ? Math.abs(Math.log2(P.L / L)) : null;
            this._standbildReiheBuchen({ frei: P.toene > 1, leer: P.toene <= 1, skala: T.skala, spiel: T.spiel, mittel: T.mittel, licht, streamt: T.streamt, z: T.z, tuer: true }); // prettier-ignore
        });
    }
    // DIE REIHE DER LETZTEN 20 (des Spielers und der Tür): frei und gezeichnet · leer (ein Ton) · unscharf (unter der Skala des Spiels oder ohne
    // das volle Mittel) · das Licht gegen das Spielbild · die Lücke je Klasse (`_standbildLuecke`)
    _standbildReiheBuchen(eintrag) {
        const K = AnazhRealm.STANDBILD_MITTEL;
        let R = this._standbildReihe || (this._standbildReihe = []);
        if (R.length && !(R[0].z && R[0].z.wasser && R[0].skala && "streamt" in R[0])) R = this._standbildReihe = []; // (die Reihe vor ihren Klassen)
        R.push(eintrag);
        if (R.length > 20) R.shift();
        // (jedes Standbild nennt den Stand: bis 20 freie Bilder stehen, hält das Maß „standbilder“ die Sprosse ROT)
        // die Lücke einer Klasse: das schlechteste Bild der Reihe, in Prozent dessen, was dort da ist
        const luecke = (k) => Math.max(...R.map((e) => (e.z[k][0] ? (100 * (e.z[k][0] - e.z[k][1])) / e.z[k][0] : 0)));
        // DIE SPROSSE URTEILT ÜBER DIE VOLLE REIHE: vor dem zwanzigsten Bild schweigt sie (bis hier rief jedes Bild ROT
        // „standbilder 2 … 6 (Soll ≥ 20)“ ins Bruch-Buch); „beim streamen“ steht frei daneben (`bau`: wie viele der 20 fielen,
        // während die Welt nachlud — ihr Licht misst sich trotzdem am Spielbild des nächsten Takts)
        if (R.length < 20) return;
        const tuer = R.filter((e) => e.tuer); // die Täter der Tür beim Namen (`_standbildTuerNehmen`)
        this._sprosse(
            "erleben.bild.kamera",
            1,
            // DIE WÖRTER DER SPROSSE, genau die des Richters (plan/worte.json): ein leeres Bild ist kein freies (`frei` verlangt
            // mehr als einen Ton), ein Bild ohne Licht-Maß eines mit anderem Licht (`!(licht ≤ EV)`); Sichten und Orte ohne Leute
            // stehen im Befund daneben
            [
                { wort: "standbilder", wert: R.filter((e) => e.frei).length, richtung: "≥", soll: 20 },
                {
                    wort: "unscharfe standbilder",
                    // SCHÄRFE WIE IM SPIEL: die Szene in der Skala, in der das Spiel an diesem Gerät zeichnet (`_szeneSkalaSpiel`), oder
                    // feiner, und die volle Geschichte (bis hier verlangte das Maß Skala 1 — jedes Bild des Spiels an der Radeon hieß unscharf)
                    wert: R.filter((e) => e.skala < (e.spiel ?? 1) - 0.005 || e.mittel < K).length,
                    richtung: "≤",
                    soll: 0,
                },
                // das Licht wie im Spiel: gemessen an jedem der 20 (`licht_abw_ev`), keines weicht über 0,1 EV ab
                {
                    wort: "standbilder mit anderem licht",
                    wert: R.filter((e) => !(e.licht <= AnazhRealm.STANDBILD_LICHT_EV)).length,
                    richtung: "≤",
                    soll: 0,
                },
                ...["menschen", "wagen", "haeuser", "baeume", "wasser", "ware"].map((k) => ({
                    wort: "luecke " + k + " %",
                    wert: luecke(k),
                    richtung: "≤",
                    soll: 2,
                })),
            ],
            "",
            `standbilder beim streamen ${R.filter((e) => e.streamt).length} von ${R.length} · leer ${R.filter((e) => e.leer).length} · orte ohne leute ${R.reduce((n, e) => Math.max(n, e.z.orte[0] - e.z.orte[1]), 0)} · sichten ${AnazhRealm.SICHTEN.length}${tuer.length ? ` · aus der Tür ${tuer.length} (unter der Skala des Spiels ${tuer.filter((e) => e.skala < (e.spiel ?? 1) - 0.005).length}: der Halter der Linse; ohne Spielbild an ihrer Pose ${tuer.filter((e) => e.licht === null).length})` : ""}`,
            "welt"
        ); // Geltungsraum: die Kamera ist EINE je Welt
    }
    // DAS EINE SICHTFELD (H3): der EINZIGE Schreiber von camera.fov in der Welt, je Bild aus dem Rig gerufen — die Ruhe
    // KAM_FOV_GRAD, dazu das Tempo der Chase-Cam (`chaseKamera` → fovPlus) und der Bogen-Auszug (fovZug − fovRuhe) × Anteil;
    // das Fernglas (`_zoomActive`) steht auf ZOOM_FOV_DEG. Vorher schrieben `_tickBogenZug`, `_bogenRelease` und `setZoomActive`
    // je ihr FOV und stellten eine gemerkte Ruhe zurück. Er schreibt nur, wenn sein Soll (auf 0,01° gerastert) sich ändert —
    // eine Sonde, die für einen Schuss ein FOV setzt, behält es — und stellt die Kaskaden nach (CSMShadowNode: updateFrustums
    // nach jeder Änderung der Kamera, wie der resize). DER ÜBERGANG (F1 b wie der Ort): wechselt das Rig (Auf- und Abstieg,
    // der Sicht-Wechsel), gleitet der Versatz zwischen dem Sichtfeld, das die Kamera trug (`_kamFovVon`), und dem Soll des
    // neuen Rigs mit dem Gesetz des Übergangs (`_kamRest`, höchstens fovGradS je Sekunde) — beim Abstieg in voller Fahrt
    // fiel das Tempo-FOV in EINEM Bild auf die Ruhe (gate:fahr-leben T4: 5,06° je Bild bei 8,4 m/s, Third).
    _kamFov(tempo, t) {
        const st = this.state;
        const d = st.player && st.player._bogenDraw;
        const A = d && Number.isFinite(d.frac) ? AnazhRealm._arenaGesetz().bogen : null;
        // DER ZUGANG (spielgang.K4, `state.zugang`): die Ruhe ist das Sichtfeld des Spielers (`fov`, sonst KAM_FOV_GRAD); ohne
        // Kopfwackeln (`wackeln` false) atmet das Sichtfeld nicht mit dem Tempo
        const Z = st.zugang || {};
        const ruhe = Number.isFinite(Z.fov) ? Z.fov : AnazhRealm.KAM_FOV_GRAD;
        let roh = st._zoomActive
            ? AnazhRealm.ZOOM_FOV_DEG
            : ruhe + (Z.wackeln === false ? 0 : tempo || 0) + (A ? (A.fovZug - A.fovRuhe) * d.frac : 0);
        if (Number.isFinite(st._kamFovVon)) st._kamFovVersatz = { f: st._kamFovVon - roh, t };
        st._kamFovVon = null;
        const g = st._kamFovVersatz;
        const rest = g ? this._kamRest(g, Math.abs(g.f), t, AnazhRealm.KAMERA_UEBERGANG.fovGradS) : 0;
        if (!(rest > 0.01)) st._kamFovVersatz = null;
        else {
            g.f = Math.sign(g.f) * rest;
            roh += g.f;
        }
        const soll = Math.round(roh * 100) / 100;
        const nahNeu = this._kamNah();
        if (soll === this._kamFovSoll && !nahNeu) return;
        if (soll !== this._kamFovSoll) this._kamFovSoll = st.camera.fov = soll;
        st.camera.updateProjectionMatrix();
        if (st.csmNode && st.csmNode.camera) st.csmNode.updateFrustums();
    }
    // DIE NAHE EBENE (samen-core `kameraNah`, platz51; die Bühne liest dieselbe): derselbe Schreiber der Projektion setzt sie aus der Höhe des Auges über seinem Grund —
    // dem gezeichneten am Auge (`_standSicht`: Karte, Eis, Schnee), ohne Karte dem Gesetz des Geländes; gilt für Spieler und Tür
    // gleich (beide Rigs rufen `_kamFov`). Er schreibt nur, wenn ihr Soll sich ändert (true), eine Sonde behält ihr near; danach
    // prüft der Nerv (`kameraNahRiss`), ob die Ebene hinter dem Grund unter dem Auge steht.
    _kamNah() {
        const cam = this.state.camera;
        const p = cam.position;
        let g = this._standSicht(p.x, p.z, NaN, false);
        if (!Number.isFinite(g) && globalThis.__gelaendeCore && this._gelaende)
            g = globalThis.__gelaendeCore.hoehe(this._gelaende(), p.x, p.z);
        const h = p.y - g;
        const S = globalThis.__samenCore;
        const soll = S.kameraNah(h);
        const neu = soll !== this._kamNahSoll;
        if (neu) this._kamNahSoll = cam.near = soll;
        const riss = S.kameraNahRiss(cam.near, h);
        if (riss) this._bruchMelden(`KAMERA NAH HINTER DEM GRUND (koerper-bewegung kameraNahRiss, platz51): ${riss}`);
        return neu;
    }

    // DIE SÄULE DES DREHPUNKTS (leib.K4 Staffel 2): die Kugel (r) zwischen y0 und y1 über (x, z). Der Leib des Gangs hält jede Box
    // der Hülle PLAYER_WALL_RADIUS fern, nie den Leib des Strahls (`_strahlBoxenVon`: das Geländer der Treppe — seine Spur ist so
    // breit wie der Leib —, der offene Flügel): steht er in ihm, stand die Kugel dort in jeder Höhe am Start einer Haut, Wurf und
    // Arm fielen auf 0 und die Linse stand in seiner Mitte, 0,10 m vor der Wange (gate:kamera-leib gang2, innen-sprint: Bau 16 % in
    // 47 Proben). Die Säule tritt waagrecht aus jeder Strahl-Box, die sie in ihrer Höhe berührt — je Box quer zu ihrer schmalen Achse
    // (Wange, Stab, Blatt sind Platten: hinaus auf die Seite, auf der die Säule steht; am Stoß zweier Tritt-Stücke schöbe der kürzere
    // Weg längs der Wange in das nächste) aus der um r geweiteten Box in ihrem Rahmen (obb), bis keine mehr berührt (höchstens 4
    // Runden) —, höchstens PLAYER_WALL_RADIUS weit: so fern hält die Kapsel jede Wand des Gangs, die Säule quert keine (die Höhe
    // in ihr wählt danach der Aufstieg, `steigt`). Ohne Strahl-Box in der Nähe: die Mitte des Leibs, byte-alt.
    _kamSaeule(x, z, y0, y1, r) {
        const nah = this._blockerNahe(x, z, r, -Infinity, this._kamSaeuleNah || (this._kamSaeuleNah = []));
        let px = x;
        let pz = z;
        for (let runde = 0; runde < 4; runde++) {
            let rein = false;
            for (const e of nah)
                for (const b of this._strahlBoxenVon(e)) {
                    if (b.topY < y0 - r || b.botY > y1 + r) continue;
                    const o = b.obb;
                    const [mx, mz, c, s, hx, hz] = o
                        ? [o.cx, o.cz, o.c, o.s, o.hx, o.hz]
                        : [
                              (b.minX + b.maxX) / 2,
                              (b.minZ + b.maxZ) / 2,
                              1,
                              0,
                              (b.maxX - b.minX) / 2,
                              (b.maxZ - b.minZ) / 2,
                          ];
                    const qx = px - mx;
                    const qz = pz - mz;
                    const lx = qx * c - qz * s;
                    const lz = qx * s + qz * c;
                    const ax = hx + r - Math.abs(lx);
                    const az = hz + r - Math.abs(lz);
                    if (!(ax > 0 && az > 0)) continue;
                    rein = true;
                    // lokal (dx, dz) → Welt (dx·c + dz·s, −dx·s + dz·c), wie `HausBox`
                    const quer = hx <= hz;
                    const dx = quer ? (lx < 0 ? -1 : 1) * (ax + AnazhRealm.KAMERA_SPIEL_M) : 0;
                    const dz = quer ? 0 : (lz < 0 ? -1 : 1) * (az + AnazhRealm.KAMERA_SPIEL_M);
                    px += dx * c + dz * s;
                    pz += -dx * s + dz * c;
                }
            if (!rein) break;
        }
        nah.length = 0;
        const d = Math.hypot(px - x, pz - z);
        const k = d > AnazhRealm.PLAYER_WALL_RADIUS ? AnazhRealm.PLAYER_WALL_RADIUS / d : 1;
        return [x + (px - x) * k, z + (pz - z) * k];
    }

    // DIE HÖHE DES LEIBS FÜR DAS AUGE — EIN Gesetz für Ego und Third (koerper `augeStufe`, Satz 8: Funktion oder Geschichte): das
    // Auge steht auf dem Leib, nur der Rest der letzten STUFE (was der Leib über den Hang hinaus stieg — ein Ereignis mit Zeit)
    // schwindet mit `CAMERA_SMOOTH_K` (Source `SmoothViewOnStairs`: nur der Tritt federt). In der Luft, beim ersten Bild, über
    // `CAMERA_STEP_MAX_LAG` (Fall, Teleport) und mit `schnitt` (die Landung in Ego: ihr Dip trägt den Aufprall) steht es auf dem
    // Leib. Bis hier (praesenz1) folgte das Auge dem Leib als Tiefpass: am 30°-Hang hielt es v·tan 30°/14 zurück (Gehen 5,8 cm,
    // Sprint 23 cm) — die gehaltene Lage neben dem Leib, die der Leib auf dem rauen Gesetz brauchte; er steht im Bild jetzt auf dem
    // gezeichneten Boden (`_leibSichtLage`). Gibt [Höhe, dt] zurück.
    _augeHoehe(bodyY, t, schnitt) {
        const st = this.state;
        const dt = Math.min(0.1, Math.max(0.0001, t - (st._camSmoothT || t)));
        st._camSmoothT = t;
        const p = st.playerMesh.position;
        const S = st._augeStufe || (st._augeStufe = {});
        const y = AnazhRealm._leibTakt().augeStufe(S, bodyY, p.x, p.z, t, AnazhRealm.CAMERA_SMOOTH_K, AnazhRealm.CAMERA_STEP_MAX_LAG, schnitt || st.isInAir === true); // prettier-ignore
        return [y, dt];
    }

    // DIE LAGE DES LEIBS IM BILD (praesenz1, erleben.spieler.praesenz#1; Satz 8): der Leib steht im Bild auf dem Boden, den das Auge
    // sieht — der Stand-Leser der Sicht (`_standSicht`, die Karte des gezeichneten Meshs um den Träger) unter der interpolierten
    // Lage, eine Funktion des Orts; die Sim (`_stepCharacter`) steht weiter auf dem Gesetz (der nächste Schritt stellt ihre Lage
    // wieder her: `_fixedRenderPos` nennt, was das Bild setzte). Nur am Boden, nie auf einem Bau, im Wasser oder im Sattel. Bis hier
    // stand der Leib im Bild auf dem Gesetz neben der Karte (Markt Debaunert, 402 Punkte: p50 1,7 cm, p95 40 cm), die Fuß-IK senkte
    // das Becken nur („heben macht die Physik“) und das Auge glättete die Rauheit des Gesetzes nach.
    _leibSichtLage(mesh) {
        const st = this.state;
        const p0 = st.player;
        if (!Number.isFinite(st._kapselTraegerY) || st._kapselStruktur === true || st.isInAir === true) return;
        if (st.playerUnderwater || (p0 && p0.mountedArch != null)) return;
        const fuss = mesh.position.y - AnazhRealm.PLAYER_FOOT_OFFSET;
        const k = this._standSicht(mesh.position.x, mesh.position.z, fuss, false);
        if (!Number.isFinite(k) || k === fuss) return;
        mesh.position.y = k + AnazhRealm.PLAYER_FOOT_OFFSET;
        if (st._fixedRenderPos) st._fixedRenderPos.y = mesh.position.y;
    }

    // DAS GEHOBENE AUGE (same.massstab.spanne#1): das Verb `steigen`/`sinken` (Verb-Tafel `steigen`, −1..1, gehalten) hebt das
    // Auge vom Leib — EIN Gesetz für Ego und Third: die Höhe a des Auges über dem Grund der Saat (`_augeAn`) wächst mit sich selbst
    // (`_augeSchritt`), ab dem Auge des Rigs `y0`; eine Decke über dem Leib (`_ceilingHeadroom`, die Probe des Ego-Auges) hält a
    // `rand` unter ihr. Sinkt a unter das Auge des Rigs, ruht es (`augeHoehe` 0: das Rig byte-alt). Zurück das Auge dieses Bilds.
    // Vorher folgte die Kamera nur dem Leib: kein Verb hob das Auge, die Spanne 0,5 → 700 m stand ohne Leser.
    _augeHeben(x, z, y0, t, rand) {
        const st = this.state;
        const dt = Math.min(0.1, Math.max(0, t - (Number.isFinite(st._augeT) ? st._augeT : t)));
        st._augeT = t;
        // DER ZOOM DER REISE (A162): solange `_ortTausch` den Ort tauscht, hält `reiseZoomHoehe` das Auge — kein Ladeschirm, kein Verb
        const Z = st._reiseZoom;
        if (Z) {
            const jetzt = performance.now();
            const tz = (jetzt - Z.t0) / 1000;
            const az = AnazhRealm.reiseZoomHoehe(tz, Z.ab == null ? null : (jetzt - Z.ab) / 1000);
            const riss = Z.laut ? null : AnazhRealm.reiseZoomBruch(tz, Z.ab == null ? null : 0);
            if (riss) this._bruchMelden(`REISE-ZOOM (netz-portal.js _ortTausch): ${(Z.laut = riss)}`);
            if (az == null) st._reiseZoom = null;
            else return Math.max(y0, this._augeAn(null, x, z, az));
        }
        const s = st.verbTafel.steigen || 0;
        if (!(st.augeHoehe > 0) && !(s > 0)) return y0;
        const g = this._augeAn(null, x, z, 0);
        const a0 = y0 - g;
        let a = this._augeSchritt(Math.max(st.augeHoehe || 0, a0), s, dt);
        if (a > a0) a = Math.min(a, st.playerMesh.position.y + 0.55 + this._ceilingHeadroom() - rand - g);
        st.augeHoehe = a > a0 ? a : 0;
        return a > a0 ? g + a : y0;
    }

    // DER SCHRITT DES STEIGENS: die Höhe a über dem Grund nach dt Sekunden unter dem Verb s (−1..1) — da/dt = s·k·a, jede
    // Größenordnung gleich lang (AUGE_STEIG), höchstens maxM. Leser: das gehobene Auge und der Fächer der Sprosse (jede Adresse).
    _augeSchritt(a, s, dt) {
        const A = AnazhRealm.AUGE_STEIG;
        return Math.min(A.maxM, a * Math.exp(s * A.k * dt));
    }

    // DAS AUGE AN EINER ADRESSE: die Höhe y des Auges a m über dem Grund der Saat `saat` (null: die geladene) an (x, z) — der Grund
    // ist der Gelände-Kern (`hoehe` über `_gelaende(saat)`), an jeder Saat dieselbe Funktion. Leser: `_augeHeben`, der Fächer.
    _augeAn(saat, x, z, a) {
        return globalThis.__gelaendeCore.hoehe(this._gelaende(saat), x, z, true) + a;
    }

    // DER ÜBERGANG DES RIGS (F1 b): der Versatz zwischen dem Ort, an dem die Kamera beim Wechsel stand (`_kamVon`), und dem
    // ersten Ort des neuen Rigs schwindet je Bild mit der Ruhe `KAMERA_UEBERGANG.ruheS`, höchstens `vMax` × dt — die Kamera
    // reist je Bild nie weiter als ihr Rig plus dieser Deckel. `p` (der Ort des Rigs) wird verschoben zurückgegeben.
    _kamGleiten(p, t) {
        const st = this.state;
        const U = AnazhRealm.KAMERA_UEBERGANG;
        st._kamGleitWeg = 0; // der Weg, den der Wunsch in diesem Bild glitt: den Rest des Deckels bekommt der Arm (`_kamAb`)
        if (st._kamVon) {
            const o = st._kamVon.clone().sub(p);
            st._kamVersatz = o.length() <= U.maxM ? { o, t } : null; // weiter ist ein Sprung des Spielers: ein Schnitt
            if (!st._kamVersatz) st._kamFovVon = null; // der Schnitt gilt dem Sichtfeld mit (`_kamFov` gleitet nur mit dem Ort)
            st._kamVon = null;
        }
        const g = st._kamVersatz;
        if (!g) return p;
        const l = g.o.length();
        const rest = this._kamRest(g, l, t, U.vMax);
        st._kamGleitWeg = l - rest;
        if (!(rest > 0.01)) st._kamVersatz = null;
        else p.add(g.o.multiplyScalar(rest / l));
        return p;
    }

    // DAS GESETZ DES ÜBERGANGS (F1 b), EINES für Ort (`_kamGleiten`, vMax m/s) und Sichtfeld (`_kamFov`, fovGradS °/s): der
    // Rest eines Versatzes der Länge l fällt seit seinem Stempel g.t je `ruheS` auf 1/e, höchstens deckel × dt (dt ≤ 0,1 s).
    _kamRest(g, l, t, deckel) {
        const dt = Math.min(0.1, Math.max(0, t - g.t));
        g.t = t;
        return l - Math.min(deckel * dt, l * (1 - Math.exp(-dt / AnazhRealm.KAMERA_UEBERGANG.ruheS)));
    }

    // DAS ERSTE WELTBILD ALS EREIGNIS: wer darauf wartet (der Vorrat, K30), wartet auf dieses Versprechen, nie auf die Uhr.
    // Steht das Bild schon, ist es erfüllt; sonst erfüllt es der EINE Schreiber `_weltbildSteht`. Nullt eine Probe das Bild
    // (`_weltbildDa = 0`), wartet der nächste Frager auf ein neues Versprechen.
    _weltbildKommt() {
        const st = this.state;
        if (st._weltbildDa) return Promise.resolve(st._weltbildDa);
        if (!st._weltbildWarten) {
            const w = {};
            w.da = new Promise((r) => (w.erfuellt = r));
            st._weltbildWarten = w;
        }
        return st._weltbildWarten.da;
    }

    // ### Hilfsfunktionen ### V7.56
    isPlayerGrounded() {
        // DETERMINISMUS-BOGEN P3 — die Erdungs-Wahrheit kommt aus `_stepCharacter` (es setzt
        // `_groundedCache` jeden Frame aus dem Dichtefeld). Der Cache-Hit unten serviert sie;
        // der 9-Ray-Fallback (jetzt feld-nativer `_runRaycast`) greift nur, falls der Cache fehlt.
        if (!this.state.playerMesh) return false;

        // Erdungs-Cache (2 Sim-Schritte, auf state): isPlayerGrounded wird mehrfach je Schritt gerufen (Bewegung,
        // Sprung, Ground-Track, handleJump) — alle teilen ein Resultat, 1/3 Raycasts. Die Uhr ist die des Schritts
        // (`_simZeit`): Replay, Lockstep und ein Nachhol-Frame treffen dieselbe Entscheidung wie der erste Lauf.
        const now = this.state._simZeit;
        if (
            typeof this.state._groundedCachedAt === "number" &&
            now - this.state._groundedCachedAt < 2 * AnazhRealm.FIXED_DT
        ) {
            // Side-effect bestNormalY + onSteepSlope wurden beim ersten Call
            // dieses Frames bereits gesetzt — keine Notwendigkeit zu wiederholen.
            return this.state._groundedCache === true;
        }

        const rays = [
            { offsetX: 0, offsetZ: 0 },
            { offsetX: 0.45, offsetZ: 0 },
            { offsetX: -0.45, offsetZ: 0 },
            { offsetX: 0, offsetZ: 0.45 },
            { offsetX: 0, offsetZ: -0.45 },
            { offsetX: 0.45, offsetZ: 0.45 },
            { offsetX: -0.45, offsetZ: -0.45 },
            { offsetX: 0.45, offsetZ: -0.45 },
            { offsetX: -0.45, offsetZ: 0.45 },
        ];

        let isGrounded = false;

        // `groundDistance` 0.6 (nicht 0.5): ein auf einer Bauwerks-Plattform aufsetzender Spieler liegt oft
        // knapp über der Box-Oberseite — sonst wird der Sprung um einen Frame verweigert.
        const groundDistance = 0.6;

        // Slope-Steepness: je Hit die FLACHSTE Fläche (höchstes normal.y) tracken; liegt keine über
        // hang.maxSlopeY (Steilhang-Gesetz), gilt der Spieler als „auf steilem Hang" (gedrosselt, rutscht).
        let bestNormalY = 0;

        for (const ray of rays) {
            const rayStart = this.setVec(
                this.state.tmpVec1,
                (this.state.playerMesh.position.x + ray.offsetX) / this.state.scaleFactor,
                (this.state.playerMesh.position.y - 0.5) / this.state.scaleFactor,
                (this.state.playerMesh.position.z + ray.offsetZ) / this.state.scaleFactor
            );
            const rayEnd = this.setVec(
                this.state.tmpVec2,
                (this.state.playerMesh.position.x + ray.offsetX) / this.state.scaleFactor,
                (this.state.playerMesh.position.y - 3.0) / this.state.scaleFactor,
                (this.state.playerMesh.position.z + ray.offsetZ) / this.state.scaleFactor
            );
            this._runRaycast(rayStart, rayEnd, (cb, hit) => {
                if (!hit) return;
                const hitPoint = cb.get_m_hitPointWorld();
                const hitY = hitPoint.y() * this.state.scaleFactor;
                const distance = Math.abs(hitY - (this.state.playerMesh.position.y - 0.5));
                if (distance < groundDistance) {
                    isGrounded = true;
                    // Normal aufsammeln — flachste (höchstes y) gewinnt: wenn
                    // ein Ray auf eine flache Sub-Fläche trifft (Treppe, kleine
                    // Plattform), zählt der Spieler als „begehbar geerdet".
                    const hitNormal = cb.get_m_hitNormalWorld();
                    const ny = hitNormal.y();
                    if (ny > bestNormalY) bestNormalY = ny;
                }
            });
        }

        this.state.groundNormalY = isGrounded ? bestNormalY : 1.0;
        this.state.onSteepSlope =
            isGrounded && bestNormalY < AnazhRealm._bewegungsBlock("hang", ["maxSlopeY", "malus"]).maxSlopeY;

        // Welle 6.X.5 D1 — Cache-Set am Ende des frischen Compute. Side-effects
        // (groundNormalY, onSteepSlope) sind oben bereits aktualisiert; Cache-
        // Hits in den nächsten 2 Frames lesen die nun stehen-gelassenen Werte.
        this.state._groundedCache = isGrounded;
        this.state._groundedCachedAt = now;
        return isGrounded;
    }

    findSurfaceAbove(x, _currentY, z) {
        const vy = this._voxelSurfaceY(x, z);
        return typeof vy === "number" && Number.isFinite(vy) ? vy : this.state.terrainBaseHeight || 0;
    }

    // ═══ DIE VERB-TAFEL (leib.K5, Meisterkarte Leib H) ═══
    // Jede Eingabe schreibt in die EINE Tafel `state.verbTafel`, jedes Verb liest NUR sie: die Tastatur (über die EINE
    // Tasten-Tafel `state.keybindings` an den Auslöser), die Maus (Blick und Knöpfe) und das Gamepad (`_eingabeTakt`). Analog, wo
    // das Verb analog ist — das Gehen stufenlos aus der Stick-Auslenkung hinter der Totzone, Lenken und Gas der Fahrt, die
    // Kamera-Kugel —, digital, wo es digital ist: jede Aktion geht durch den EINEN Auslöser `_verbTaste`. Vorher las jedes Verb
    // `state.keys` selbst (11 Glieder, die Linse checkBandGamepadVerben nennt jedes beim Namen), und kein Glied las ein Gamepad.

    // Der Sammler am Kopf jedes Sim-Schritts (`_stepFixedSim`): das Halten der Aktionen (`gehalten`, Tastatur und Pad-Knöpfe) und
    // die Sticks dieses Bilds → die analogen und gehaltenen Verben der Tafel; die Fahrt liest dieselben Aktionen (`FAHR_TASTEN`).
    // Replay und Lockstep setzen die Tafel selbst und fahren denselben Schritt ohne ihn.
    _verbTafelSammeln() {
        const st = this.state;
        const [T, p, FT] = [st.verbTafel, st._pad, AnazhRealm.FAHR_TASTEN];
        const g = T.gehalten;
        const achse = (plus, minus, pad) => Math.max(-1, Math.min(1, (g[plus] ? 1 : 0) - (g[minus] ? 1 : 0) + pad));
        T.vor = achse("vor", "zurueck", p ? -p.ly : 0);
        T.quer = achse("links", "rechts", p ? -p.lx : 0);
        T.sprint = !!g.sprint;
        T.sprung = !!g.jump;
        T.rutsch = !!g.rutschen;
        T.gas = Math.max(g[FT.gas.aktion] ? 1 : 0, p ? p.rt : 0);
        T.bremse = Math.max(g[FT.bremse.aktion] ? 1 : 0, p ? p.lt : 0);
        T.lenken = achse(...FT.lenken.aktionen, p ? -p.lx : 0);
        T.handbremse = !!(g[FT.handbremse.aktion] || g.handbremse);
        T.steigen = achse("steigen", "sinken", 0); // das gehobene Auge (`_augeHeben`)
        if (this._fahrer) this._fahrerSchritt(T); // der Fahrer am Steuer schreibt dieselben Felder (fahrzeug.K2)
    }

    // Das Gamepad je Bild, vor dem Akkumulator und auch bei offenem Portal: das erste verbundene Pad → `state._pad` (die Sticks radial
    // hinter der Totzone auf 0..1 gedehnt, die Abzüge analog); jede Knopf-Kante geht über die freie Belegung an `_verbTaste` (im Fangen
    // der Belegung bindet der Knopf). Dann der BLICK: was Maus und rechter Stick seit dem letzten Bild drehten, dreht die Kamera-Kugel.
    // Unter dem Ladeschirm gehört kein Knopf der Welt (wie die Tasten): das Pad gilt dann als getrennt.
    _eingabeTakt(dt) {
        const st = this.state;
        const [T, P] = [st.verbTafel, AnazhRealm.PAD_GESETZ];
        const liste =
            typeof navigator !== "undefined" &&
            navigator.getGamepads &&
            !this._ladeschirmSteht() &&
            navigator.getGamepads();
        let gp = null;
        for (const g of liste || []) if (!gp && g && g.connected) gp = g;
        const p =
            st._pad || (gp ? (st._pad = { lx: 0, ly: 0, rx: 0, ry: 0, lt: 0, rt: 0, knoepfe: [], gp: null }) : null);
        if (p) {
            const ax = gp ? gp.axes : [];
            const kn = gp ? gp.buttons : [];
            const stick = (x, y) => {
                const m = Math.hypot(x, y);
                const f = m > P.totzone ? Math.min(1, (m - P.totzone) / (1 - P.totzone)) / m : 0;
                return [x * f, y * f];
            };
            [p.lx, p.ly] = stick(ax[0] || 0, ax[1] || 0);
            [p.rx, p.ry] = stick(ax[2] || 0, ax[3] || 0);
            [p.lt, p.rt, p.gp] = [kn[6] ? kn[6].value : 0, kn[7] ? kn[7].value : 0, gp];
            for (let i = 0; i < Math.max(kn.length, p.knoepfe.length); i++) {
                const an = !!(kn[i] && kn[i].pressed);
                if (an === !!p.knoepfe[i]) continue;
                p.knoepfe[i] = an;
                if (an && st.keybindRebind) this._completeKeybindRebind("Pad" + i);
                else for (const a in st.padBelegung) if (st.padBelegung[a] === "Pad" + i) this._verbTaste(a, an);
            }
            if (!gp) st._pad = null;
        }
        if (this._portalOverlay) return; // die Heimat ruht — nur der Zurück-Knopf (`_verbTaste`) verlässt das Portal
        if (st._handeln) this._handelnTakt(T);
        if (gp) {
            T.blickGier -= p.rx * P.blickRadS * dt;
            T.blickNeig -= p.ry * P.neigRadS * dt;
        }
        if (T.blickGier !== 0 || T.blickNeig !== 0) {
            st.yaw += T.blickGier;
            st.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, st.pitch + T.blickNeig));
            T.blickGier = T.blickNeig = 0;
        }
    }

    // DAS HANDELN (ankunft2 B5b; Koordinator 9.12.: „der Spieler HANDELT per Akt, greifen auf ein Ziel … derselbe Weg der Eingabe wie
    // eine Taste des Spielers“, dazu FUND 1c4c1571ea „gehen mit Richtung, Gleiten je Schritt“): eine Absicht als Folge der Eingaben des
    // Spielers — der Blick dreht über die Tafel der Maus (`verbTafel.blickGier/blickNeig`, gestempelt wie `mousemove`), die Taste „vor“
    // hält über den EINEN Auslöser (`_verbTaste`), bis der Leib am Ziel steht (`ziel` [x,y,z], `bisM` waagrecht) oder den Weg ging
    // (`richtung` [x,z], `wegM`); dann ruht die Taste, und am Ziel legt sich das Auge auf den Punkt — ob die Hand greift, entscheidet
    // `_greifTakt` wie bei jedem Spieler. `state._handeln` trägt den Stand (`fertig`, `grund`, `ms`, `weg`, je Bild der Schritt in `spur`);
    // ein Werkzeug jedes Machers über `lies`/die Folge, `handeln(null)` lässt los
    handeln(H) {
        const st = this.state;
        if (st._handeln && st._handeln.vor) this._verbTaste("vor", false);
        if (!H) return (st._handeln = null);
        const p = st.playerMesh.position;
        return (st._handeln = Object.assign({ bisM: 0.35, wegM: 5, maxS: 20 }, H, { von: [p.x, p.z], t0: performance.now(), fertig: false, grund: null, vor: false, weg: 0, spur: [] })); // prettier-ignore
    }
    _handelnTakt(T) {
        const st = this.state;
        const H = st._handeln;
        if (H.fertig) return;
        const p = st.playerMesh.position;
        const jetzt = performance.now();
        H.weg = Math.hypot(p.x - H.von[0], p.z - H.von[1]);
        if (H.spur.length < 600) H.spur.push([+p.x.toFixed(3), +p.y.toFixed(3), +p.z.toFixed(3)]);
        const ende = (grund) => {
            if (H.vor) this._verbTaste("vor", false);
            Object.assign(H, { vor: false, fertig: true, grund, ms: Math.round(jetzt - H.t0), bei: [p.x, p.y, p.z] });
        };
        // die Richtung als Gier des Blicks: die Seite der Drehung aus `_blickVorn` selbst (keine Annahme über die Achsen der Kamera)
        const gierZu = (dx, dz) => {
            const a = Math.atan2(dx, dz);
            const v = this._blickVorn(a, 0);
            return v.x * dx + v.z * dz >= 0 ? a : Math.atan2(-dx, -dz);
        };
        const dreh = (gier, neig) => {
            const w = (x) => Math.atan2(Math.sin(x), Math.cos(x));
            T.blickGier += w(gier - st.yaw);
            if (neig !== null) T.blickNeig += neig - st.pitch;
            this._blickT = jetzt; // der Stempel der Eingabe, wie ihn der Hörer der Maus setzt (`_greifTakt`)
        };
        if (jetzt - H.t0 > H.maxS * 1000) return ende("frist");
        const [dx, dz] = H.ziel ? [H.ziel[0] - p.x, H.ziel[2] - p.z] : H.richtung;
        const rest = H.ziel ? Math.hypot(dx, dz) - H.bisM : H.wegM - H.weg;
        if (rest > 0) {
            dreh(gierZu(dx, dz), H.ziel ? 0 : null);
            if (!H.vor) this._verbTaste("vor", (H.vor = true));
            return;
        }
        if (H.vor) this._verbTaste("vor", (H.vor = false));
        if (!H.ziel) return ende("weg");
        // am Ziel: das Auge auf den Punkt (die Neigung mit der Seite aus `_blickVorn`, wie die Gier)
        const rg = st._greif && st._greif.rig;
        const ay = rg
            ? rg.head.getWorldPosition(this._handelnV || (this._handelnV = new THREE.Vector3())).y
            : p.y + 1.6;
        const hz = Math.hypot(dx, dz);
        const n = Math.atan2(H.ziel[1] - ay, hz);
        const g = gierZu(dx, dz);
        dreh(g, this._blickVorn(g, 0.1).y > 0 ? n : -n);
        ende("ziel");
    }

    // Die Taste → ihre Aktion: die freie Belegung (`state.keybindings`, die EINE Tasten-Tafel — Gehen, Sprint, Sprung, Rutschen,
    // E · Z · H, die Hotbar-Slots 1–9 und jede Schublade), Esc als das Zurück (TASTEN_FEST) und eine DSL-Fähigkeit unter ihrem
    // Tasten-Namen (rule: die Welt bindet sie, nicht der Spieler).
    _tastenAktion(event) {
        const name = String(event.key || "").toLowerCase();
        return (
            this._actionForBindingCode(event.code) ||
            AnazhRealm.TASTEN_FEST[event.code] ||
            (name && Object.prototype.hasOwnProperty.call(this.state.abilities, name) ? name : null)
        );
    }

    // DER EINE AUSLÖSER jeder digitalen Aktion — Tastatur, Maus und Gamepad rufen ihn: er hält `gehalten`, löst beim Drücken das Verb
    // und beim Lösen, was das Halten beendet (das Fernglas, das Mahlen, den gespannten Bogen). true = die Aktion griff (der Hörer
    // verbraucht sein Ereignis). Ist ein Portal offen, ruht die Heimat: nur das Zurück verlässt es.
    _verbTaste(aktion, an) {
        const st = this.state;
        st.verbTafel.gehalten[aktion] = an;
        if (this._portalOverlay) return an && aktion === "cancelBuild" && (this.exitPortal(), true);
        const welt = st.uiActiveDrawer !== "werkstatt";
        if (!an) {
            if (aktion === "zoom") this.setZoomActive(false);
            if (aktion === "break" && st.player && st.player._bogenDraw) this._bogenRelease();
            return false;
        }
        const slot = /^slot(\d)$/.exec(aktion);
        if (slot || aktion === "slotVor" || aktion === "slotZurueck") {
            const i = st.buildMode && st.buildMode.slotIndex >= 0 ? st.buildMode.slotIndex : 0;
            this.selectHotbarSlot(slot ? +slot[1] : (i + (aktion === "slotVor" ? 1 : 8)) % 9);
            return !slot;
        }
        const schublade = { drawerKreaturen: "kreaturen", drawerSpieler: "spieler", drawerWerkstatt: "werkstatt" };
        schublade.drawerEinstellungen = "einstellungen";
        if (schublade[aktion]) return !st.buildMode.active && (this.toggleDrawer(schublade[aktion]), true);
        switch (aktion) {
            case "jump":
                this.handleJump(st._simZeit); // die Uhr des Schritts, an der die Landung stempelt (Coyote)
                return false;
            case "confirmBuild":
                return !!this.confirmBuild();
            case "cancelBuild":
                if (st.inventoryOpen) return (this.toggleInventoryOverlay(false), true);
                if (st.buildMode.active) this._clearBuildMode();
                this._updateHotbarHighlight();
                return false;
            case "einsteigen": // ein Portal in Reichweite schlägt den Tausch am Stand, der Tausch das Reiten (nie im Werkstatt-Drawer: dort ist E der Dreh-Modus)
                return (
                    welt &&
                    (this._tryEnterPortalAtPlayer() || this._bestandTausch() || this.toggleMountAtPlayer(), true)
                );
            case "zoom":
                return welt && (this.setZoomActive(true), true);
            case "hud": // beim Spielen gehört der Bildschirm der Welt
                return welt && (document.body.classList.toggle("hud-hidden"), true);
            case "swapHands":
                return (this.swapHands(), true);
            case "cameraToggle": // mit gehaltenem Sprint: die freie Sicht (`_freieSicht`); aus ihr zurück in die Sicht des Leibs
                if (st.cameraMode === "frei") return (this.setCameraMode(this._frei ? this._frei.von : "first"), true);
                if (st.verbTafel.sprint) return (this.setCameraMode("frei"), true);
                return (this.setCameraMode(st.cameraMode === "first" ? "third" : "first"), true);
            case "inventory":
                return (this.toggleInventoryOverlay(), true);
            case "chat":
                return this._chatOeffnen();
            case "break": // ist die UI offen, ist die Welt taub (V-D2); das Halten mahlt in `_tickHarvest`
                if (st.inventoryOpen || this._uiSchubladeOffen()) return false;
                // in der freien Sicht ist der Hieb der Auslöser des Standbilds
                if (st.cameraMode === "frei") return (this._standbildSpeichern(), true);
                st.player.lastHarvestStrikeAt = st.spielZeit;
                return (this.tryMouseBreak(), true);
            case "place":
                return !st.inventoryOpen && !this._uiSchubladeOffen() && (this.tryMousePlace(), true);
        }
        return false; // gehalten, ohne Druck-Verb: Sprint, Rutsch, Handbremse, eine DSL-Fähigkeit (die Schleife liest `gehalten`)
    }

    // DAS RUMBLE aus dem Zustand, je Takt nach der Sim: stark = der Stoß des Leibs (`player._stoss`, geschrieben vom eigenen Treffer
    // `_kampfHitJuice` und der Wunde `damagePlayer`, verbraucht hier, klingt in Takten ab) und der Reifen-Schlupf der Fahrt samt
    // Landung; schwach = das Tempo der Fahrt und der Boden-Stoß unter den Rädern. Ein neuer Effekt geht nur bei einer Änderung oder vor dem Ablauf des laufenden.
    _rumbleTakt(dt, t) {
        const st = this.state;
        const [p, R, pl] = [st._pad, AnazhRealm.PAD_GESETZ.rumble, st.player];
        const akt = p && p.gp && p.gp.vibrationActuator; // ein Pad ohne Zwei-Motoren-Rumble (`effects`/`type`) rumpelt nicht
        if (!akt || !pl || !(akt.effects ? akt.effects.includes("dual-rumble") : akt.type === "dual-rumble")) return;
        let stoss = Math.max((p.stoss || 0) * Math.exp(-dt / R.abklingS), pl._stoss || 0);
        pl._stoss = 0;
        const e = pl.mountedArch != null ? this._mountedEntry : null;
        const z = e && e._fahr;
        let [schlupf, schwach] = [0, 0];
        if (z && !z.luft) {
            schlupf = Math.min(1, (Math.abs(z.slipF || 0) + Math.abs(z.slipR || 0)) / R.schlupfVoll);
            // der Boden-Stoß des Fahr-Schritts (vehicle-core `bodenStoss`, dieselbe Größe, die die Hub-Feder erregt): Unebenheit summt
            schwach = Math.max(
                Math.min(1, Math.abs(z.vlong) / R.tempoVoll) * R.fahrtSchwach,
                Math.min(1, Math.abs(z.bodenStoss || 0) / R.bodenVoll)
            );
            if (p.luftVor) stoss = Math.max(stoss, R.landung);
        }
        [p.stoss, p.luftVor] = [stoss, !!(z && z.luft)];
        const stark = Math.max(stoss, schlupf);
        const r0 = p.rumble || (p.rumble = { stark: 0, schwach: 0, bis: 0 });
        if (stark < R.min && schwach < R.min) {
            if (r0.stark || r0.schwach) (([r0.stark, r0.schwach] = [0, 0]), akt.reset && akt.reset());
            return;
        }
        if (Math.abs(stark - r0.stark) < R.schritt && Math.abs(schwach - r0.schwach) < R.schritt && t < r0.bis) return;
        Object.assign(r0, { stark, schwach, bis: t + R.dauerMs / 2000 });
        const effekt = { startDelay: 0, duration: R.dauerMs, strongMagnitude: stark, weakMagnitude: schwach };
        akt.playEffect("dual-rumble", effekt).catch((err) =>
            this._bruchMelden(`Rumble: das Pad lehnt dual-rumble ab (${err})`)
        );
    }
    // VIEW-HEIGHT-SMOOTHING: die Füße rasten hart, das AUGE folgt per exp-Tiefpass (das Voxel-Terrain
    // ist auf Frame-Skala rau, ~0.23 m/Frame). K = Dämpfungs-Rate (höher = responsiver); ein leichter
    // Lag auf rauem Grund IST die Dämpfung. MAX_LAG = darüber snappt das Auge (Teleport/Respawn). In der
    // Luft 1:1; bei harter Landung führt der View-Punch-Dip. Das Landungs-/Kamera-Gefühl wohnt im
    // Gesetzbuch (fx.bewegung.landung: dipProV/dipMax/minTempo/erholK/kameraK; minTempo gatet auch den
    // Landungs-Klang) — die Statics sind Leser (Getter, fail-closed).
    static get CAMERA_SMOOTH_K() {
        return AnazhRealm._landungGesetz().kameraK;
    }
    static get LAND_DIP_SCALE() {
        return AnazhRealm._landungGesetz().dipProV;
    }
    static get LAND_DIP_MAX() {
        return AnazhRealm._landungGesetz().dipMax;
    }
    static get LAND_DIP_MIN_SPEED() {
        return AnazhRealm._landungGesetz().minTempo;
    }
    static get LAND_DIP_RECOVER_K() {
        return AnazhRealm._landungGesetz().erholK;
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_koerper_bewegung]);

// ===== ATLAS · Koerper/bewegung — Außen-Konstanten =====
// Der EINE Schwimm-Gesetz-Leser: die Wasser-Bewegung des Avatars (Physik, Takt, Lehne, Kraul-Pose,
// Ausdauer) aus PRESETS.mensch.fx.bewegung.schwimmen. Fail-closed (Kern-Pflicht); Memo nur im
// Erfolgs-Fall.
AnazhRealm._schwimmGesetz = function () {
    if (AnazhRealm._schwimmGesetzMemo) return AnazhRealm._schwimmGesetzMemo;
    const s = AnazhRealm.Gesetz("koerper:bewegung.schwimmen", null);
    if (s && Number.isFinite(s.tauchV) && s.lean && s.pose && s.leanSoul && Number.isFinite(s.leanSoul.moving)) {
        AnazhRealm._schwimmGesetzMemo = s;
        return s;
    }
    return AnazhRealm._kernPflichtBruch("koerper:bewegung.schwimmen");
};
// Die WASSERLINIE des Menschen-Körpers: die Brustkorb-Linie über der Sohle (Meter) aus seiner Gestalt — die
// Brustwarzen-Höhe der Proportionen (koerper-core labProportionen, nippleY/H) × die Welt-Körperhöhe des Avatars
// (8 Kopf-Einheiten PLAYER_KH). Der Schwimmer liegt mit dieser Linie am Spiegel; flacheres Wasser watet er.
// Fail-closed (Kern-Pflicht); Memo nur im Erfolgs-Fall.
AnazhRealm._schwimmBrustM = function () {
    if (AnazhRealm._schwimmBrustMemo) return AnazhRealm._schwimmBrustMemo;
    const lp = AnazhRealm.Gesetz("koerper:labProportionen", null);
    const P = typeof lp === "function" ? lp() : null;
    if (P && Number.isFinite(P.nippleY) && P.H > 0) {
        AnazhRealm._schwimmBrustMemo = (P.nippleY / P.H) * 8 * AnazhRealm.PLAYER_KH;
        return AnazhRealm._schwimmBrustMemo;
    }
    return AnazhRealm._kernPflichtBruch("koerper:labProportionen");
};
// DER EINE BEWEGUNGS-TAKT DES LEIBS (w4-koerper-park): koerper-core trägt den Plan, die Vertikale, die Erdung, die Verben an den
// Geräten und die Pose (LEIB_TAKT) — Welt und Körper-Studio rufen dieselben Funktionen. Fail-closed: fehlt der Kern oder ein
// Feld seines Gesetzes (`leibGesetz` prüft jedes), bricht der Takt laut (der stille Rückfall „Kern kalt → KEIN Parkour" fiel).
AnazhRealm._leibTakt = function () {
    if (AnazhRealm._leibTaktMemo) return AnazhRealm._leibTaktMemo;
    const KC = globalThis.__koerperCore;
    if (!KC || typeof KC.leibPlan !== "function" || typeof KC.leibGesetz !== "function")
        return AnazhRealm._kernPflichtBruch("koerper:leibPlan (der EINE Bewegungs-Takt)");
    if (typeof KC.leibStossPose !== "function" || typeof KC.leibStossMerke !== "function")
        return AnazhRealm._kernPflichtBruch("koerper:leibStossPose (der Stoß im Gang, physik.K5)");
    KC.leibGesetz();
    AnazhRealm._leibTaktMemo = KC;
    return KC;
};
// Der EINE Bewegungs-Block-Leser: luft (Beschleunigungs-/Brems-Kurven), sprung (Coyote-/Buffer-
// Fenster), schritt (Compound-Takt, Klang-Schwelle), gang (die Zweibeiner-Zeile des Gang-Gesetzes) aus fx.bewegung.<block>. Fail-closed: Block fehlt oder
// ein Pflicht-Feld (felder) nicht-finit → Bruch, nie Misch-Gesetz. Memo nur im Erfolgs-Fall.
AnazhRealm._bewegungsBlock = function (block, felder) {
    const memo = AnazhRealm._bewegungsBlockMemo || (AnazhRealm._bewegungsBlockMemo = Object.create(null));
    if (memo[block]) return memo[block];
    const g = AnazhRealm.Gesetz("koerper:bewegung." + block, null);
    if (g) {
        let ok = true;
        for (const k of felder) {
            if (!Number.isFinite(g[k])) {
                ok = false;
                break;
            }
        }
        if (ok) {
            memo[block] = g;
            return g;
        }
    }
    return AnazhRealm._kernPflichtBruch("koerper:bewegung." + block);
};

// DAS EINE IMPULS-GESETZ (0710-2: der Stoß der Fahrt und der Rückstoß des Kampfs, K-D9): jeder Stoß zweier Körper —
// Wagen an Fels, Wagen an Wagen, Wagen an Tier, Klinge und Pfeil am Tier — tauscht Impuls längs der Stoß-Normalen,
// J = (1 + e) · v_rel / (1/mA + 1/mB) (ein starrer Gegner: 1/mB = 0), mit der Stoß-Zahl e des Paars. Die Masse kommt
// aus der EINEN Stoff-Zeile (das Tier: seine geschlossene Haut mal ρ(fleisch), der Mensch: sein Leib aus dem Ofen mal ρ(leib), `_leibMasse`; der Wagen:
// sein Blech-Anteil am carPhys-Volumen mal ρ(blech), `_fahrMasse`; der Schlag: die wirksame Masse des Schmiede-Urteils). Was ein Leib an Geschwindigkeit bekommt, trägt ihn im festen Sim-Schritt, bis die Reibung am Boden
// sie aufzehrt (`_kreaturStossSchritt`, der Weg gegen die EINE Hülle) — der Bär rutscht wenig, der Fuchs fliegt; ein
// gestoßener Wagen rutscht mit der Handbremse (`_fahrNachlauf`). Vorher stand der Wagen in EINEM Frame
// (Leben-Schau 07.10.: Baum 10,41 → 0,16, GT 11,28 → 0,00, Bär 9,27 → 0,17 m/s), und jeder Treffer versetzte jedes
// Ziel 2,16 m (eine Kappe, kein Gesetz).
AnazhRealm.STOSS = Object.freeze({
    stossZahl: Object.freeze({ starr: 0.2, wagen: 0.3, leib: 0.1 }), // Fels/Bauwerk/Baum · Wagen an Wagen · Leib
    ruheMs: 0.05, // m/s: darunter ruht der Stoß
    ereignisMs: 1, // m/s Aufprall-Geschwindigkeit, ab der ein Stoß Kamera und Klang erreicht
    ruckRefMs: 8, // m/s Sprung der eigenen Fahrt, bei dem der Kamera-Ruck (der Landungs-Dip) voll ist
});
AnazhRealm.LIFTING_DRIFT_PER_SEC = 2.0;
// V18.355 — PHASE C (Fixed-Timestep, Fiedler): die FIXE Sim-Schrittweite (60 Hz). TAKT_DECKEL_S (K21) ist
// die EINE Obergrenze des Spiel-Takts, an der Wurzel in startEternalLoop: ein 2-s-Hitch akkumuliert nicht
// 120 Steps, eine 10-s-Pause trägt kein Tier 40 m weit (jede Bewegung liest den gedeckelten Takt, nie die
// Wanduhr; die Anzeige-Uhren von Schwung und Pfeil deckeln ihren Stempel-Abstand mit derselben Zahl);
// FIXED_MAX_STEPS ist die harte Obergrenze pro Frame (überschüssige Zeit fällt weg → kein Einhol-Sturm).
AnazhRealm.FIXED_DT = 1 / 60;
// Die Schulter der 3rd-Kamera zu Fuß (m): Auge und Blickziel stehen so weit rechts, die Figur links der Bildmitte.
AnazhRealm.KAMERA_SCHULTER_M = 0.6;
// DER SPIELRAUM DES DREHPUNKTS (m, leib.K4 Staffel 2): Aufstieg, Schulter und Säule halten ihn so weit vor der Haut (der um r
// geweiteten Box), an der sie halten. Stand er AUF ihr, kannte der Wurf des Arms von dort nur „hinaus frei, hinein 0" — der Arm
// sprang beim Orbit in EINEM Bild von 0,99 auf 0 (5,9 m, innen-sprint); mit Spielraum wächst der Wurf stetig mit der Richtung.
AnazhRealm.KAMERA_SPIEL_M = 0.05;
// Der Übergang des Rigs (`_kamRest`, F1 b): Ruhe (s, der Versatz fällt je ruheS auf 1/e), Tempo-Deckel (m/s) des Gleitens und
// der weiteste Versatz (m, zwei Arme der Chase-Cam), der gleitet — ein Sprung des Spielers (Tor, Rettung) bleibt ein Schnitt;
// das Sichtfeld gleitet mit dem Deckel fovGradS (°/s: 0,4° im längsten Bild von 33 ms, ein Tempo-FOV von 9° in ~0,8 s).
AnazhRealm.KAMERA_UEBERGANG = Object.freeze({ ruheS: 0.15, vMax: 6, maxM: 20, fovGradS: 12 });
// DAS MITTEL DES STANDBILDS (`_standbildNehmen`): so viele zitternde Bilder in Skala 1 trägt die Geschichte, bevor das Standbild
// fällt — ein voller Umlauf der Halton-Folge des Zeit-Knotens (vendor/TRAANode.js `_haltonOffsets`, 32). Quelle: Epic, Movie
// Render Queue (Unreal-Doku „Cinematic Rendering Image Quality“): ab 8 gemittelten zitternden Bildern gleicht das Bild dem AA ohne seine Mängel.
AnazhRealm.STANDBILD_MITTEL = 32;
// DAS LICHT DES STANDBILDS (`_standbildNehmen`): höchstens so viele Blendenstufen weicht seine mittlere Leuchtdichte von der des
// Spielbilds an derselben Pose ab — 0,1 EV = 7 %, an der Schwelle, an der das Auge zwei Helligkeiten trennt (Weber-Bruch 1–8 %)
AnazhRealm.STANDBILD_LICHT_EV = 0.1;
// DAS GESETZ DES STEIGENS (same.massstab.spanne#1, `_augeSchritt`): das Auge steigt, wie Cesium es fährt — das Camera-Tutorial
// bewegt die Kamera je Bild um ihre Höhe / 100 (`moveRate = cameraHeight / 100.0`, 60 Hz), also da/dt = k·a mit k = 60·ln 1,01
// ≈ 0,597/s: jede Größenordnung 3,9 s, 0,5 → 700 m in 12,1 s. maxM: so hoch trägt der gezeichnete Grund — der Fern-Ring endet
// bei 8 km (FERN_RING), aus 2 km liegt sein Rand 14° unter dem Horizont und innerhalb der fernen Ebene (8,5 km).
AnazhRealm.AUGE_STEIG = Object.freeze({ k: 60 * Math.log(1.01), maxM: 2000 });

// Kapsel-Maße des Spielers, am 1-m-Box-Collider geeicht: footDrop = halbe Box-Höhe (Füße =
// position.y − 0.5 = die Grounded-Annahme); STEP_UP = wie hoch der Spieler ohne Sprung aufsteigt.
// Die Zahlen sind die Kapsel des Leibs im Gesetzbuch (koerper-core LEIB.kapsel, w4-koerper-park) — das Körper-Studio trägt
// dieselbe Kapsel gegen seine Park-Boxen.
AnazhRealm.PLAYER_FOOT_OFFSET = AnazhRealm._kernKopie("koerper", "PLAYER_FOOT_OFFSET", (K) => K.LEIB.kapsel.fussM);
AnazhRealm.PLAYER_STEP_UP = AnazhRealm._kernKopie("koerper", "PLAYER_STEP_UP", (K) => K.LEIB.kapsel.stufeM);
// Boden-Haftung: bis zu dieser Distanz UNTER den Füßen klebt der Läufer am Boden — nur wenn er
// vorher geerdet war, NIE im Fall (sonst Magnet-Sog). Kleiner als STEP_UP: am Kamm löst die
// Haftung → natürlicher Sprung-Bogen.
AnazhRealm.PLAYER_GROUND_SNAP = AnazhRealm._kernKopie("koerper", "PLAYER_GROUND_SNAP", (K) => K.LEIB.kapsel.haftM);
// Wand-Kollisions-Radius — schlanker als die Boden-Kapsel, und die Wand-Kugeln beginnen ERST
// über der Stufe-hoch-Linie (feetY + STEP_UP): so trifft keine Kugel einen Stufen-Riser ≤
// STEP_UP (sonst blockt die Wand-Kollision den Aufstieg, bevor der Boden-Snap heben kann —
// der gemessene Stufe-hoch-Konflikt). Nur echte Wände (höher als STEP_UP) blocken.
AnazhRealm.PLAYER_WALL_RADIUS = AnazhRealm._kernKopie("koerper", "PLAYER_WALL_RADIUS", (K) => K.LEIB.kapsel.radiusM);
// Die Reichweite der Geräte (m, w4-koerper-park): so weit um den Leib reicht der Takt nach den Angeboten gesetzter Werke —
// jenseits ruht jedes Gerät als Zahl (sein Zustand schwingt nur, solange es wach ist).
AnazhRealm.GERAET_REICH_M = 8;
// Der Umkreis der greifenden Hand (hand2, `_greifTakt`): die Werke, deren Ursprung so nah am Leib steht (m, Kasten um ihn), sind die
// Kandidaten des Griffs — ein Marktstand von 4 m Breite trägt seinen Pfosten 2 m neben der Mitte; gesammelt je GREIF_UMKREIS_TAKT_S
// (die Rate des Entscheidens), gegriffen wird je Bild, was die Pose des Griffs erreicht (koerper leibPose `reicht`).
AnazhRealm.GREIF_UMKREIS_M = 3;
AnazhRealm.GREIF_UMKREIS_TAKT_S = 0.25;
// Der Stab: eine Blocker-Box, deren Grundfläche schmaler ist als ein Fuß, trägt keinen Leib (`_blockerFugen`).
AnazhRealm.PLAYER_STAB = 0.15;
// ═══ KOPPLUNG — Strömung (gate:wasser-leben K4 STRÖMUNG) · Gleiten · Wind · Gras (gate:kopplung) ═══
// Die Strömung ist das Gesetz (`_waterFlowAt` liest WASSER_GESETZ.wellen.adv), die Kopplung additiv (`_stepCharacter` 4b).
// SLIDE_CLIP_PLANES: max. Kontaktebenen im PM_ClipVelocity-Wand-Klip (Quake
// PM_SlideMove: Wand = 1, Ecke = 2, Kerbe = 3 — mehr Ebenen sind degeneriert,
// dann greift der fail-closed Voll-Stopp).
AnazhRealm.SLIDE_CLIP_PLANES = 3;
// Der größte Versatz, den das Auge gleitend nachholt (`_augeHoehe`): der höchste Tritt des Leibs in EINEM Schritt — Stufe +
// Haftung der Kapsel (koerper-core `LEIB.kapsel`: 0,6 + 0,25 m); darüber ist es ein Fall oder Teleport (Schnitt). Vorher eine
// eigene Zahl 0,5 m: die höchste legale Stufe galt dem Auge als Teleport.
AnazhRealm.CAMERA_STEP_MAX_LAG = AnazhRealm.PLAYER_STEP_UP + AnazhRealm.PLAYER_GROUND_SNAP;
// DAS GAMEPAD (leib.K5): die Totzone der Sticks (radial; dahinter 0..1 gedehnt, das Tempo folgt der Auslenkung stufenlos), der Blick
// bei vollem Stick (rad/s, Gier und Neigung) und das Rumble: Abklingen des Stoßes (s), Tempo des vollen Fahrt-Brummens (m/s) und sein
// Anteil, Reifen-Schlupf vorn + hinten des vollen Rumpelns (rad), der Boden-Stoß des vollen Summens (m/s², vehicle-core
// `bodenStoss`), der Landungs-Stoß der Fahrt, die Wunde (Stoß je Anteil der
// Lebenskraft: ein Achtel nimmt das volle Rumble — ein Hieb von 1 % der 134 HP lag sonst unter der Schwelle), Effekt-Dauer (ms), die
// kleinste Stärke und die Stufe, ab der ein neuer Effekt geht.
AnazhRealm.PAD_GESETZ = Object.freeze({
    totzone: 0.15,
    blickRadS: 3,
    neigRadS: 2,
    rumble: Object.freeze({
        abklingS: 0.12,
        tempoVoll: 30,
        fahrtSchwach: 0.3,
        schlupfVoll: 0.35,
        bodenVoll: 20,
        landung: 0.6,
        wunde: 8,
        dauerMs: 120,
        min: 0.02,
        schritt: 0.05,
    }),
});
// DIE BELEGUNG DES GAMEPADS (Standard-Layout: 0 A · 1 B · 2 X · 3 Y · 4 LB · 5 RB · 6 LT · 7 RT · 8 Zurück · 9 Start · 10/11 Stick-Druck ·
// 12–15 Kreuz ↑↓←→ · 16 Home): Aktion → Knopf, frei umzubinden wie die Tastatur (`setKeybinding` mit „Pad<n>"), auch auf eine
// DSL-Fähigkeit; ohne Standard-Knopf bleiben das Gespräch und die Schubladen (frei zu binden). Ein Knopf darf zwei Aktionen tragen, die einander nie begegnen (B: zurück zu Fuß, Handbremse in der Fahrt). Die
// Sticks tragen Gehen und Blick, RT und LT analog Gas und Bremse (`_verbTafelSammeln`).
AnazhRealm.PAD_BELEGUNG = Object.freeze({
    jump: "Pad0",
    cancelBuild: "Pad1",
    handbremse: "Pad1",
    einsteigen: "Pad2",
    swapHands: "Pad3",
    place: "Pad4",
    break: "Pad5",
    zoom: "Pad6",
    cameraToggle: "Pad8",
    inventory: "Pad9",
    sprint: "Pad10",
    rutschen: "Pad11",
    confirmBuild: "Pad12",
    hud: "Pad13",
    slotZurueck: "Pad14",
    slotVor: "Pad15",
});
// Je Knopf des Standard-Layouts der Schlüssel seines Namens in der Sprach-Tafel (`taste.pad-*`, „Pad A" …), Leser
// `_formatBindingCode`; ein Knopf jenseits des Layouts heißt nach seiner Nummer (`taste.pad-nummer`).
AnazhRealm.PAD_KNOPF_NAMEN = Object.freeze([
    "taste.pad-a",
    "taste.pad-b",
    "taste.pad-x",
    "taste.pad-y",
    "taste.pad-lb",
    "taste.pad-rb",
    "taste.pad-lt",
    "taste.pad-rt",
    "taste.pad-zurueck",
    "taste.pad-start",
    "taste.pad-l3",
    "taste.pad-r3",
    "taste.pad-hoch",
    "taste.pad-runter",
    "taste.pad-links",
    "taste.pad-rechts",
    "taste.pad-home",
]);

// DIE FAHRT (A174, Schöpfer 16.12.: „kamerafahrt … zeitraffer des vulkanausbruch aus guter perspektive“): Daten, nie ein Ablauf —
// eine Liste von Stationen { s, auge: [x,y,z], blick: [x,y,z], fov, weltTag } (s = Sekunde der Film-Uhr, aufsteigend). `fahrtBei`
// gibt zu jeder Film-Sekunde Auge, Blick (der Punkt, auf den das Auge sieht), Öffnung und Welt-Tag: je Größe EINE kubische
// Hermite-Kurve, stetig in Ort und Tempo (C1: kein Ruck an der Station), Anfang und Ende aus der Ruhe, zwischen zwei Stationen ohne
// Überschwingen — der Tag läuft zwischen zwei Stationen nie gegen ihre Richtung, das Auge taucht nie unter beide.
// Fritsch & Carlson 1980 (SIAM J. Numer. Anal. 17:238): liegen α = m_i/δ und β = m_{i+1}/δ im Quadrat 0…3, ist die Kurve monoton.
AnazhRealm.FAHRT_FC = 3;
AnazhRealm._fahrtSteigung = function (st, g, i) {
    const n = st.length;
    if (i <= 0 || i >= n - 1) return 0; // aus der Ruhe, in die Ruhe
    const [h0, h1] = [st[i].s - st[i - 1].s, st[i + 1].s - st[i].s];
    const [d0, d1] = [(g(st[i]) - g(st[i - 1])) / h0, (g(st[i + 1]) - g(st[i])) / h1];
    if (!(d0 * d1 > 0)) return 0; // die Station ist ein Wendepunkt der Größe: dort steht sie
    const m = (h1 * d0 + h0 * d1) / (h0 + h1);
    const k = AnazhRealm.FAHRT_FC * Math.min(Math.abs(d0), Math.abs(d1));
    return Math.abs(m) > k ? Math.sign(m) * k : m;
};
AnazhRealm.FAHRT_GROESSEN = Object.freeze([
    ["auge", 0], ["auge", 1], ["auge", 2], ["blick", 0], ["blick", 1], ["blick", 2], ["fov", -1], ["weltTag", -1],
]); // prettier-ignore
AnazhRealm.fahrtBei = function (fahrt, s) {
    const st = (fahrt && fahrt.stationen) || fahrt;
    const n = (st && st.length) | 0;
    if (!n) return null;
    const dauer = st[n - 1].s;
    const t = Math.max(st[0].s, Math.min(dauer, +s || 0));
    let i = 0;
    while (i < n - 2 && st[i + 1].s <= t) i++;
    const P = { s: t, auge: [0, 0, 0], blick: [0, 0, 0], fov: 0, weltTag: 0, i: i };
    const [a, b] = [st[i], st[Math.min(i + 1, n - 1)]];
    const h = b.s - a.s;
    const u = h > 0 ? (t - a.s) / h : 0;
    const [u2, u3] = [u * u, u * u * u];
    const [h00, h10, h01, h11] = [2 * u3 - 3 * u2 + 1, u3 - 2 * u2 + u, -2 * u3 + 3 * u2, u3 - u2];
    for (const [k, j] of AnazhRealm.FAHRT_GROESSEN) {
        const g = j < 0 ? (p) => +p[k] : (p) => +p[k][j];
        const w = h > 0 ? h00 * g(a) + h10 * h * AnazhRealm._fahrtSteigung(st, g, i) + h01 * g(b) + h11 * h * AnazhRealm._fahrtSteigung(st, g, i + 1) : g(a); // prettier-ignore
        if (j < 0) P[k] = w;
        else P[k][j] = w;
    }
    return P;
};
// DER NERV DER FAHRT (O(1), auf dem Wert, den das Bild ohnehin rechnet): der Welt-Tag einer Pose liegt zwischen den Tagen ihrer
// beiden Stationen (Fritsch-Carlson: kein Überschwingen) — reißt das, nennt er beide Tage und den Wert; sonst ''
AnazhRealm.fahrtBruch = function (fahrt, P) {
    const st = (fahrt && fahrt.stationen) || fahrt;
    if (!P || !st || !st.length) return "";
    const [a, b] = [st[P.i], st[Math.min(P.i + 1, st.length - 1)]];
    const [lo, hi] = [Math.min(a.weltTag, b.weltTag), Math.max(a.weltTag, b.weltTag)];
    const e = 1e-9 * Math.max(1, Math.abs(hi));
    return Number.isFinite(P.weltTag) && P.weltTag >= lo - e && P.weltTag <= hi + e ? "" : `Welt-Tag ${P.weltTag} außerhalb der Stationen ${a.weltTag}…${b.weltTag} (Station ${P.i}, s ${P.s})`; // prettier-ignore
};
// DIE FAHRT UM EIN EREIGNIS (der Satz `fahrt ausbruch <n>`): `n` Stationen auf einem Viertelkreis um den Ort `o` {x, y, z} der
// Gestalt (Höhe `H`, halbe Breite `um.B`, Fahne `um.fahne` im Wind `um.wind`) — jede Station ist der gute Standpunkt (samen-core
// `standpunkt`, A175: ganz im Bild, unverdeckt von Boden `um.boden`, über Grund und Wasser, die Fahne nie zum Auge, Seitenlicht zur
// Sonne `um.sonne`); der Bogen liegt um den besten, eine Station, die dort nicht hält, rückt zu ihm hin. Der Welt-Tag läuft von
// `tagA` bis `tagB` in gleichen Schritten, die Film-Sekunden von 0 bis `dauer`; `frei` zählt die Stationen, die halten
AnazhRealm.fahrtUmOrt = function (o, H, tagA, tagB, dauer, n, um) {
    n = Math.max(2, n | 0 || 8);
    const SC = globalThis.__samenCore;
    if (!um || !um.boden || !um.sonne) throw new Error("fahrtUmOrt: ohne Boden und Sonne kein Standpunkt (A175)");
    const Z = { x: o.x, y: o.y, z: o.z, H: H > 0 ? H : 1500, B: um.B > 0 ? um.B : 0.2 * (H > 0 ? H : 1500), wind: um.wind || null, fahne: um.fahne || 0 }; // prettier-ignore
    const S0 = SC.standpunkt(Z, um.boden, um.sonne, { sicht: "mitte" });
    const a0 = Number.isFinite(S0.azimut) ? S0.azimut : 0;
    const st = [];
    let frei = 0;
    for (let k = 0; k < n; k++) {
        const q = k / (n - 1);
        let S = S0;
        for (let r = 1; r >= 0 && S0.frei; r -= 0.25) {
            const s = SC.standpunkt(Z, um.boden, um.sonne, { sicht: "mitte", azimut: a0 + (q - 0.5) * 0.5 * Math.PI * r }); // prettier-ignore
            if (s.frei) { S = s; break; } // prettier-ignore
        }
        frei += S.frei ? 1 : 0;
        st.push({ s: dauer * q, auge: S.auge.slice(), blick: S.blick.slice(), fov: S.fov, weltTag: tagA + (tagB - tagA) * q, standpunkt: S }); // prettier-ignore
    }
    return { stationen: st, dauer: dauer, frei: frei, grund: S0.grund };
};
// DIE SCHAU DER FAHRT (A194): zeigt eine Fahrt mehr als `tageMax` Tage, liefe die Sonne in 60 s Film 17-mal um die Welt — Tag und
// Nacht wechselten alle 3,5 s, die Blende pumpte, Bilder brannten aus. Steht dann die SONNE der Schau, nie die Welt-Uhr: das
// Ereignis läuft, Sonne, Himmel und Blende lesen EINE Stunde (bild-himmel `_schauUhr`). Ohne Wahl im Seitenlicht, an der oberen
// Kante der goldenen Stunde (timeanddate/Wikipedia „Golden hour“: Sonnenhöhe 0–6°, erweitert bis 10° — lange Schatten zeigen das
// Relief, der Kontrast ist klein, die Lichter brennen am wenigsten aus): `seitenGrad` 10, am Nachmittag
AnazhRealm.FAHRT_SCHAU = { tageMax: 2, seitenGrad: 10, schritt: 1 / 288 };
// die Stunde des Seitenlichts (0..1) aus `hoehe(t)` → Sonnenhöhe in Grad zur Uhr t: nach dem höchsten Stand des Tags die erste
// Uhr, deren Sonne nicht höher als `seitenGrad` steht; erreicht die Sonne die Höhe nie (Polarwinter), ihr höchster Stand
AnazhRealm.schauSeitenlicht = function (hoehe) {
    const { seitenGrad, schritt } = AnazhRealm.FAHRT_SCHAU;
    let [tMax, hMax] = [0.5, -Infinity];
    for (let t = 0; t < 1; t += schritt) {
        const h = hoehe(t);
        if (h > hMax) [tMax, hMax] = [t, h];
    }
    if (!(hMax > seitenGrad)) return tMax;
    for (let t = tMax; t < tMax + 1; t += schritt) if (hoehe(t % 1) <= seitenGrad) return t % 1;
    return tMax;
};
// DER NERV DER SCHAU (O(1), auf der Uhr, die der Himmel ohnehin las): steht die Sonne der Schau, las der Himmel IHRE Stunde, und
// die Welt-Uhr lief weiter — eine Sonne der Welt-Uhr im Bild der Schau (ein Leser vorbei an `_schauUhr`) oder eine Welt-Uhr,
// die mit der Sonne stand, nennt er; sonst ''
AnazhRealm.schauBruch = function (schau, uhrHimmel, spielVorher, spielJetzt, luft, wort) {
    if (schau == null || !Number.isFinite(uhrHimmel)) return "";
    if (Math.abs(uhrHimmel - schau) > 1e-9) return `der Himmel las Uhr ${uhrHimmel.toFixed(4)} statt der Schau ${schau.toFixed(4)}`; // prettier-ignore
    if (luft && wort !== luft) return `das Wetter zog zu ${wort}, die Schau hält ${luft}`;
    if (spielJetzt === spielVorher) return `die Welt-Uhr stand mit der Sonne (${spielVorher} → ${spielJetzt})`;
    return "";
};
{
    // Selbsttest der Schau: eine Sonne bis 60° hoch (Mittag 0,5) steht am Nachmittag auf 10° bei asin(10/60)·12/π h nach 18 Uhr
    // zurück; eine Sonne bis 8° bleibt im Mittag; der Nerv schweigt auf der Schau und feuert auf der Welt-Uhr und auf ihrem Stand
    const sonne = (max) => (t) => max * Math.sin(2 * Math.PI * (t - 0.25));
    const soll = 0.75 - Math.asin(10 / 60) / (2 * Math.PI);
    const t1 = AnazhRealm.schauSeitenlicht(sonne(60));
    const riss = [];
    if (!(Math.abs(t1 - soll) <= AnazhRealm.FAHRT_SCHAU.schritt)) riss.push(`Seitenlicht ${t1} statt ${soll}`);
    if (Math.abs(AnazhRealm.schauSeitenlicht(sonne(8)) - 0.5) > AnazhRealm.FAHRT_SCHAU.schritt)
        riss.push("Polarwinter");
    if (AnazhRealm.schauBruch(0.7, 0.7, 10, 11) || AnazhRealm.schauBruch(null, 0.3, 10, 10))
        riss.push("der Nerv feuert ohne Bruch");
    if (
        !AnazhRealm.schauBruch(0.7, 0.7, 10, 11, "sunny", "rainy") ||
        AnazhRealm.schauBruch(0.7, 0.7, 10, 11, "sunny", "sunny")
    )
        riss.push("der Nerv der Luft");
    if (!AnazhRealm.schauBruch(0.7, 0.31, 10, 11) || !AnazhRealm.schauBruch(0.7, 0.7, 10, 10))
        riss.push("die Mutante schweigt");
    if (riss.length) throw new Error("koerper-bewegung.js: Selbsttest der Schau — " + riss.join(" · "));
}
{
    // Selbsttest (Laden, O(1)): an der Station steht die Station, das Tempo ist an ihr stetig (beidseitige Ableitung gleich), der
    // Tag überschwingt nie zwischen zwei Stationen; die Mutante (ein Tag, der zurück springt) lässt den Nerv feuern
    const riss = [];
    const eben = { hoehe: () => 0 }; // flacher Grund, Sonne im Osten, Wind nach Süden: jede Station hält
    const F = AnazhRealm.fahrtUmOrt({ x: 100, y: 50, z: -20 }, 2000, 10, 12, 60, 8, { boden: eben, sonne: [1, 0.5, 0], wind: [0, 1], fahne: 1000 }); // prettier-ignore
    const st = F.stationen;
    if (F.frei !== 8) riss.push(`Standpunkt: ${F.frei} von 8 Stationen frei (${F.grund})`);
    for (const t of st) if (globalThis.__samenCore.standpunktHaelt(t.standpunkt, eben, { x: 100, y: 50, z: -20, wind: [0, 1] })) riss.push("der Nerv an Station " + t.s); // prettier-ignore
    st[3].weltTag = 11.6; // ein Sprung im Tag: die Kurve darf zwischen 2 und 3 und 3 und 4 nicht über ihn hinaus
    if (
        Math.abs(AnazhRealm.fahrtBei(F, st[2].s).auge[0] - st[2].auge[0]) > 1e-9 ||
        AnazhRealm.fahrtBei(F, st[5].s).weltTag !== st[5].weltTag
    )
        riss.push("die Station");
    const e = 1e-4;
    for (const k of [2, 4]) {
        const s = st[k].s;
        const [l, r] = [(AnazhRealm.fahrtBei(F, s).auge[0] - AnazhRealm.fahrtBei(F, s - e).auge[0]) / e, (AnazhRealm.fahrtBei(F, s + e).auge[0] - AnazhRealm.fahrtBei(F, s).auge[0]) / e]; // prettier-ignore
        if (Math.abs(l - r) > 1e-2 * Math.max(1, Math.abs(l))) riss.push(`Ruck an Station ${k}: ${l} gegen ${r}`);
    }
    for (let s = 0; s <= 60; s += 0.25)
        if (AnazhRealm.fahrtBruch(F, AnazhRealm.fahrtBei(F, s))) riss.push("Überschwingen bei s " + s);
    if (AnazhRealm.fahrtBei(F, 0).weltTag !== 10 || AnazhRealm.fahrtBei(F, 99).weltTag !== 12)
        riss.push("Anfang oder Ende");
    if (!AnazhRealm.fahrtBruch(F, Object.assign(AnazhRealm.fahrtBei(F, 20), { weltTag: 13 })))
        riss.push("die Mutante schweigt");
    if (riss.length) throw new Error("koerper-bewegung.js: Selbsttest der Fahrt — " + riss.join(" · "));
}
