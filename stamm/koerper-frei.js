class AnazhRealm_koerper_frei {
    // ===== ATLAS · Koerper/frei — Der freie Körper · der EINE Löser · Kisten, Fässer und die Trümmer des Einsturzes =====
    // ═══ DER FREIE KÖRPER (physik.K3): EIN Löser für Starrkörper im festen Sim-Schritt ═══
    // Ein Werk, dessen Bauplan `frei` trägt (EIN Teil: Box oder Zylinder — Kiste, Fass), ist ein freier Starrkörper: Lage des
    // Schwerpunkts, Drehung (Quaternion), Geschwindigkeit und Drall, Masse und Trägheit aus der Gestalt mal ρ seiner Zeile
    // (`_stoffRho`). Gesetzt über die EINE Wurzel jedes Werks (`spawnArchitecture`), gezeichnet über die Pose des Werks
    // (`_werkPoseZeigen`, die Instanz-Matrix `_archEntryWorldMatrix`), gestoßen über das EINE Impuls-Gesetz. Der Wagen-Kern und
    // der Leib-Löser tragen keinen Starrkörper, den man verallgemeinern könnte: der Fahr-Schritt (vehicle-core `fahrStand`) ist
    // eine Ebene der vier Räder ohne Drall, der Leib-Löser (`_leibKontakte`) löst Strecken in der Ebene. Vorher gab es in der
    // Welt keinen freien Körper: was fiel, fiel als ½ g t² ohne Boden-Kontakt, was kippte, kippte als Pendel um eine Kante
    // (`_werkSturzSchritt`), nichts stapelte, nichts warf ein Wagen um.
    // Die Gestalt: der Zylinder hat den Kreis als Querschnitt (size.x = ⌀, seine Achse die Hoch-Achse des Teils), die Kugel ihn in jeder Richtung
    // (size.x = ⌀, `_makePartGeometry`; same.physik.flug#2: der Ball), jede andere Form trägt die Kiste ihrer Größe (die
    // Trümmer eines Werks: Keil, Kegel stoßen als ihre Hülle). Die Lage trägt der Eintrag: `drehung` (die Quaternion
    // [w, x, y, z] des Stands oder des Bruchs, `_werkBricht`), sonst die Gier; `ruht` (der Stand) legt ihn schlafend hin, wie
    // er lag. `druck` (Pa über der Luft, der aufgepumpte Ball): er trägt mit seinem Innendruck (`_freiPrallZahl`).
    _freiKoerperSetzen(entry, bp) {
        // DIE HÜLLE EINES WERKS AUS NORMTEILEN (baukasten K2): trägt der Plan `huelle` (die Kiste aus Brettern, das Fass aus
        // Dauben), stößt der Körper als diese Gestalt und wiegt die Masse seiner Teile (`huelle.masse`, fachwerk-core normGestalt)
        const teil =
            bp && bp.frei === true && bp.huelle
                ? bp.huelle
                : bp && bp.frei === true && Array.isArray(bp.parts) && bp.parts.length === 1
                  ? bp.parts[0]
                  : null;
        if (!teil) return null;
        const ball = teil.shape === "sphere";
        const kiste = !ball && teil.shape !== "cylinder";
        const F = AnazhRealm.FREI;
        const s = Number.isFinite(entry.scale) && entry.scale > 0 ? entry.scale : 1;
        const sz = teil.size || {};
        const tp0 = teil.position || {};
        const hx = ((sz.x || 1) / 2) * s;
        const hy = ball ? hx : ((sz.y || sz.x || 1) / 2) * s;
        const hz = ball ? hx : ((sz.z || sz.x || 1) / 2) * s;
        const r = hx; // der Zylinder: size.x = ⌀ (`_makePartGeometry`), seine Achse die Hoch-Achse des Teils
        if (tp0.x || tp0.z) return null; // der Schwerpunkt über dem Ursprung des Plans
        // MASSE UND TRÄGHEIT der Gestalt (um den Schwerpunkt, Hauptachsen = Achsen des Teils): der volle Körper minus seinen
        // Hohlraum (`wand`: die Stärke der Wand in m, ohne sie voll) — je mal ρ der Stoff-Zeile
        const rho = this._stoffRho(teil.material);
        const w = Number.isFinite(teil.wand) && teil.wand > 0 ? teil.wand * s : 0;
        const koerper = (ax, ay, az) => {
            if (!(ax > 0 && ay > 0 && az > 0)) return [0, 0, 0, 0];
            const mk =
                (kiste ? 8 * ax * ay * az : ball ? (4 / 3) * Math.PI * ax * ax * ax : 2 * Math.PI * ax * ax * ay) * rho;
            const quer = (mk * (3 * ax * ax + 4 * ay * ay)) / 12;
            const kugel = 0.4 * mk * ax * ax;
            return kiste
                ? [mk, (mk * (ay * ay + az * az)) / 3, (mk * (ax * ax + az * az)) / 3, (mk * (ax * ax + ay * ay)) / 3]
                : ball
                  ? [mk, kugel, kugel, kugel]
                  : [mk, quer, (mk * ax * ax) / 2, quer];
        };
        const voll = koerper(hx, hy, hz);
        const hohl = w ? koerper(hx - w, hy - w, hz - w) : [0, 0, 0, 0];
        const [m0, ...I0] = voll.map((x, i) => x - hohl[i]);
        // die Masse der Teile trägt die Trägheit der Hülle mit (dieselbe Verteilung, das Gewicht der Teile)
        const k = Number.isFinite(teil.masse) && teil.masse > 0 && m0 > 0 ? (teil.masse * s * s * s) / m0 : 1;
        const [m, ...I] = [m0 * k, ...I0.map((x) => x * k)];
        if (!(m > 0)) return null;
        // DIE PUNKTE DER GESTALT (im Rahmen des Schwerpunkts): die Kiste ihre 8 Ecken und 12 Kanten-Mitten, das Fass je Rand
        // FREI.rundPunkte Punkte — sie berühren Boden, Bau und den anderen Körper; dazu je Rand sein FUSS (die letzten zwei: der
        // tiefste Punkt des Kreises gegen den Grund, `_freiRandFuss` je Schritt) — der Rand rollt als Kreis, nie als Vieleck. Die
        // Kugel: die 26 Richtungen der Kisten-Punkte auf ihrer Fläche (Bau und Körper) und ihr FUSS (der letzte: die Mitte
        // minus r längs der Normalen des Grunds, `_freiUmwelt` je Schritt) — sie rollt als Kugel
        const pk = kiste ? this._freiKistenPunkte(hx, hy, hz) : [];
        if (ball) {
            for (let i = 0; i < 27; i++) {
                const d = [(i % 3) - 1, (((i / 3) | 0) % 3) - 1, ((i / 9) | 0) - 1];
                const l = Math.hypot(...d);
                if (l > 0) pk.push((r * d[0]) / l, (r * d[1]) / l, (r * d[2]) / l);
            }
            pk.push(0, -r, 0);
        } else if (!kiste) {
            for (let i = 0; i < F.rundPunkte; i++) {
                const a = (2 * Math.PI * i) / F.rundPunkte;
                pk.push(r * Math.cos(a), hy, r * Math.sin(a), r * Math.cos(a), -hy, r * Math.sin(a));
            }
            pk.push(r, hy, 0, r, -hy, 0);
        }
        const um = { x: 0, y: tp0.y || 0, z: 0 };
        const ry = Number.isFinite(entry.rotationY) ? entry.rotationY : 0;
        // die Gier des Eintrags wandert in die Drehung des Körpers (die Pose dreht um den Schwerpunkt im Rahmen des Plans)
        entry.rotationY = 0;
        const d = entry.drehung;
        const dl = Array.isArray(d) && d.length === 4 && d.every(Number.isFinite) ? Math.hypot(...d) : 0;
        delete entry.drehung;
        this._werkGesetzAus(entry); // die Statik des Werks (Sturz, Rollen) trägt ihn nicht: er gehorcht dem Löser
        entry._gesetz = { pose: { q: new THREE.Quaternion(), um, sinken: 0 } };
        const K = (entry._frei = {
            e: entry,
            id: (this._freiZaehler = (this._freiZaehler || 0) + 1),
            kiste,
            ball,
            hx,
            hy,
            hz,
            halb: [hx, hy, hz],
            r,
            s,
            druck: Number.isFinite(teil.druck) && teil.druck > 0 ? teil.druck : 0,
            stoff: teil.material,
            m,
            invM: 1 / m,
            invI: I.map((x) => 1 / x),
            pk: Float64Array.from(pk),
            pw: new Float64Array(pk.length),
            kasten: new Float64Array(6),
            ebene: new Float64Array((pk.length / 3) * 4), // je Punkt die Ebene des Bodens dieses Schritts (y, n)
            rad: kiste ? Math.hypot(hx, hy, hz) : ball ? r : Math.hypot(r, hy),
            // die Vektoren des Körpers sind Float64Array (EINE Form je Feld: der Gang liest sie je Kontakt)
            p: Float64Array.of(entry.position.x, entry.position.y - 0.5 + um.y * s, entry.position.z),
            p0: new Float64Array(3),
            q:
                dl > 0.5
                    ? Float64Array.from(d, (x) => x / dl)
                    : Float64Array.of(Math.cos(ry / 2), 0, Math.sin(ry / 2), 0),
            v: new Float64Array(3),
            w: new Float64Array(3),
            tempo: 0,
            weg: 0,
            R: new Float64Array(9),
            Iw: new Float64Array(9),
            bauten: [],
            nachbarn: [],
            boden: 0,
            welt: false,
            schlaf: entry.ruht === true,
            ruhe: 0,
            // der Fall seit dem Wecken (`_freiSprosse`): flog — ohne Kontakt, ehe er lag; liegt — Sekunden seit dem ersten Aufsetzen
            flog: false,
            liegt: 0,
            // die Kugeln der drei Testpunkte der Ruhe (`_freiRuhig`: je Mitte und Radius; −1: neu beginnen)
            kugel: Float64Array.of(0, 0, 0, -1, 0, 0, 0, -1, 0, 0, 0, -1),
            stempel: null,
            // DER FLÜGEL (form#3): ein Plan mit `flug` trägt die Polare seiner Teile (`_flugPolare`) — der Löser hebt ihn mit ihr
            flug: bp.flug ? this._flugPolare(bp) : null,
            // DAS SEGEL (medium#3): ein Plan mit `segel` trägt sein Rigg (`_segelRigg`) — Tuch, Schwert und Rumpf im Wasser
            segel: bp.segel ? this._segelRigg(bp) : null,
            // DAS TUCH DES FLÜGELS (form#3): das gewölbte Netz des Plans (`flug.tuch`), der Löser zeichnet es mit dem Werk (`_segelZeigen`)
            tuch: bp.flug && bp.flug.tuch ? bp.flug.tuch : null,
        });
        delete entry.ruht;
        (this._freiImTakt || (this._freiImTakt = new Set())).add(entry);
        this._freiLage(K);
        this._freiZeigen(K);
        if (K.segel || K.tuch) this._segelZeigen(K);
        K.stempel = null; // die Wurzel stempelt die Teile des Plans danach: der erste Schritt stempelt die Hülle neu
        return K;
    }

    // Die Lage im Takt: die Dreh-Matrix aus der Quaternion (`_freiDreh`), die Welt-Trägheit (R · I⁻¹ · Rᵀ) und die Punkte der
    // Gestalt in der Welt.
    _freiLage(K) {
        this._freiDreh(K);
        const R = K.R;
        const a = K.invI[0];
        const b = K.invI[1];
        const c = K.invI[2];
        for (let i = 0; i < 3; i++)
            for (let j = 0; j < 3; j++)
                K.Iw[i * 3 + j] =
                    R[i * 3] * a * R[j * 3] + R[i * 3 + 1] * b * R[j * 3 + 1] + R[i * 3 + 2] * c * R[j * 3 + 2];
        const pk = K.pk;
        const pw = K.pw;
        const p = K.p;
        for (let i = 0; i < pk.length; i += 3)
            for (let k = 0; k < 3; k++)
                pw[i + k] = p[k] + R[k * 3] * pk[i] + R[k * 3 + 1] * pk[i + 1] + R[k * 3 + 2] * pk[i + 2];
        this._freiKasten(K);
    }
    // die achsen-parallele Hülle der Punkte (die Paar-Suche verwirft, was sich nicht nähert, bevor sie die Flächen fragt)
    _freiKasten(K) {
        const pw = K.pw;
        const H = K.kasten;
        H[0] = H[1] = H[2] = Infinity;
        H[3] = H[4] = H[5] = -Infinity;
        for (let i = 0; i < pw.length; i += 3)
            for (let k = 0; k < 3; k++) {
                const x = pw[i + k];
                if (x < H[k]) H[k] = x;
                if (x > H[k + 3]) H[k + 3] = x;
            }
    }
    // nähern sich zwei Hüllen bis auf `rand`?
    _freiKastenNah(A, B, rand) {
        const a = A.kasten;
        const b = B.kasten;
        return (
            a[0] <= b[3] + rand &&
            b[0] <= a[3] + rand &&
            a[1] <= b[4] + rand &&
            b[1] <= a[4] + rand &&
            a[2] <= b[5] + rand &&
            b[2] <= a[5] + rand
        );
    }
    // die Dreh-Matrix allein (jeder Teil-Schritt: die Anker der Kontakte drehen mit dem Körper)
    _freiDreh(K) {
        const w = K.q[0];
        const x = K.q[1];
        const y = K.q[2];
        const z = K.q[3];
        const R = K.R;
        R[0] = 1 - 2 * (y * y + z * z);
        R[1] = 2 * (x * y - w * z);
        R[2] = 2 * (x * z + w * y);
        R[3] = 2 * (x * y + w * z);
        R[4] = 1 - 2 * (x * x + z * z);
        R[5] = 2 * (y * z - w * x);
        R[6] = 2 * (x * z - w * y);
        R[7] = 2 * (y * z + w * x);
        R[8] = 1 - 2 * (x * x + y * y);
    }
    // die Punkte einer Kiste im Rahmen ihres Schwerpunkts: ihre 8 Ecken und 12 Kanten-Mitten
    _freiKistenPunkte(hx, hy, hz) {
        const pk = [];
        for (let i = 0; i < 27; i++) {
            const a0 = (i % 3) - 1;
            const a1 = (((i / 3) | 0) % 3) - 1;
            const a2 = ((i / 9) | 0) - 1;
            if (Math.abs(a0) + Math.abs(a1) + Math.abs(a2) >= 2) pk.push(a0 * hx, a1 * hy, a2 * hz);
        }
        return Float64Array.from(pk);
    }

    // DER PUNKT IM KÖRPER: ragt (x, y, z) in die Gestalt (oder liegt er näher als `rand` vor genau einer ihrer Flächen), die
    // Tiefe (negativ: der Spalt) und die Außen-Normale der nächsten Fläche nach `out`; sonst false.
    _freiInnen(K, x, y, z, rand, out) {
        const R = K.R;
        const dx = x - K.p[0];
        const dy = y - K.p[1];
        const dz = z - K.p[2];
        if (K.ball) {
            // die Kugel: die Tiefe unter ihrer Fläche, die Normale aus ihrer Mitte
            const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
            out.tiefe = K.r - d;
            if (!(out.tiefe > -rand)) return false;
            [out.nx, out.ny, out.nz] = d > 1e-9 ? [dx / d, dy / d, dz / d] : [0, 1, 0];
            return true;
        }
        const lx = R[0] * dx + R[3] * dy + R[6] * dz;
        const ly = R[1] * dx + R[4] * dy + R[7] * dz;
        const lz = R[2] * dx + R[5] * dy + R[8] * dz;
        let n0 = 0;
        let n1 = 0;
        let n2 = 0;
        if (K.kiste) {
            const k = this._freiFlaeche(K.hx - Math.abs(lx), K.hy - Math.abs(ly), K.hz - Math.abs(lz), rand, out);
            if (k < 0) return false;
            if (k === 0) n0 = lx < 0 ? -1 : 1;
            else if (k === 1) n1 = ly < 0 ? -1 : 1;
            else n2 = lz < 0 ? -1 : 1;
        } else {
            const rho = Math.sqrt(lx * lx + lz * lz);
            const dr = K.r - rho;
            const da = K.hy - Math.abs(ly);
            if (dr < 0 && da < 0) return false;
            const rund = da >= 0 && (dr < 0 || dr < da);
            out.tiefe = rund ? dr : da;
            if (!(out.tiefe > -rand)) return false;
            if (!rund) n1 = ly < 0 ? -1 : 1;
            else if (rho > 1e-9) {
                n0 = lx / rho;
                n2 = lz / rho;
            } else n0 = 1;
        }
        out.nx = R[0] * n0 + R[1] * n1 + R[2] * n2;
        out.ny = R[3] * n0 + R[4] * n1 + R[5] * n2;
        out.nz = R[6] * n0 + R[7] * n1 + R[8] * n2;
        return true;
    }
    // die nächste Fläche einer Box aus den Abständen zu ihren drei Flächen-Paaren: innen die kleinste, genau eine negativ ihr
    // Spalt (≤ rand), sonst −1; die Tiefe nach `out`
    _freiFlaeche(d0, d1, d2, rand, out) {
        const neg = (d0 < 0) + (d1 < 0) + (d2 < 0);
        if (neg > 1) return -1;
        const k = neg ? (d0 < 0 ? 0 : d1 < 0 ? 1 : 2) : d0 <= d1 && d0 <= d2 ? 0 : d1 <= d2 ? 1 : 2;
        out.tiefe = k === 0 ? d0 : k === 1 ? d1 : d2;
        return out.tiefe > -rand ? k : -1;
    }

    // DIE UMWELT DES KÖRPERS je Sim-Schritt — derselbe Boden und dieselben Bauten wie Leib und Wagen: EINE Ebene des Grunds je
    // Körper (`_freiGrund`: die Höhe des Gesetzes unter ihm, `_koerperBodenUnter` ab seiner Höhe, an seiner Mitte und vier Punkten
    // seines Umrisses, die Ebene durch sie; ihr Stoff `_kontaktStoffAt` und seine Reibung) — je Punkt ihr Abstand —, die Boxen der
    // Bauten in Reichweite (`_blockerNahe`) als ruhende Kisten (`_freiStatisch`) außer den freien Körpern (sie stoßen als Körper)
    // und dem gerittenen Wagen (er stößt über seine Hülle, `_fahrHuelleKontakt`). DAS GEDÄCHTNIS (Gebot 7: die Kosten folgen der
    // Änderung, nie der Zahl): Grund und Bauten gelten, bis der Körper FREI.umweltM weiter steht, die Welt edits
    // (`_editGenZaehler`) oder ein Bau eintritt (die Folge des Blocker-Netzes); ein Abbau und ein Edit wecken, was dort ruht
    // (`_freiWeckenIn`). Vorher fragte je Schritt jeder Punkt nahe dem Grund das Gesetz und jeder Körper das Netz (samt der 99
    // anderen Körper, sortiert): 100 wache Kisten 5,8 ms je Schritt allein dafür (Null-Renderer, die Mess-Wiese). `K.weg`: so weit
    // reicht sein Kontakt in diesem Schritt (sein Tempo mal dt und der Spalt) — die Kontakte gelten den ganzen Schritt (spekulativ:
    // ein Spalt darf sich schließen, nie mehr).
    _freiUmwelt(K, dt) {
        const F = AnazhRealm.FREI;
        const p = K.p;
        const pw = K.pw;
        const eb = K.ebene;
        const weg = (K.weg = K.tempo * dt + F.spalt);
        const gr = this._freiGrund(K);
        const n0 = -gr.b / gr.l;
        const n1 = 1 / gr.l;
        const n2 = -gr.c / gr.l;
        if (K.ball) {
            // der Fuss der Kugel: die Mitte minus r längs der Normalen des Grunds (im Rahmen Rᵀ · (−r n))
            const [R, i, r] = [K.R, pw.length - 3, K.r];
            K.pk[i] = -r * (R[0] * n0 + R[3] * n1 + R[6] * n2);
            K.pk[i + 1] = -r * (R[1] * n0 + R[4] * n1 + R[7] * n2);
            K.pk[i + 2] = -r * (R[2] * n0 + R[5] * n1 + R[8] * n2);
            [pw[i], pw[i + 1], pw[i + 2]] = [p[0] - r * n0, p[1] - r * n1, p[2] - r * n2];
        } else if (!K.kiste) this._freiRandFuss(K, n0, n1, n2, dt);
        for (let i = 0, j = 0; i < pw.length; i += 3, j += 4) {
            const g = gr.a + gr.b * (pw[i] - gr.x) + gr.c * (pw[i + 2] - gr.z);
            if ((pw[i + 1] - g) * n1 > weg) {
                eb[j] = NaN;
                continue;
            }
            eb[j] = g;
            eb[j + 1] = n0;
            eb[j + 2] = n1;
            eb[j + 3] = n2;
        }
        K.boden = gr.a + gr.b * (p[0] - gr.x) + gr.c * (p[2] - gr.z);
        K.muBoden = gr.mu;
        // die Bauten: gemerkt mit FREI.umweltM Rand, neu nach Weg oder Eintritt eines Baus
        const N = this._blockerNetz();
        const B = K.bautenVon || (K.bautenVon = { x: NaN, z: NaN, y: NaN, seq: -1, gen: -1 });
        const um = F.umweltM;
        const neu =
            B.gen !== N.gen || Math.abs(p[0] - B.x) > um || Math.abs(p[2] - B.z) > um || Math.abs(p[1] - B.y) > um;
        // neu gefragt nach Weg oder neuem Netz; sonst nur, wer seither eintrat (die Folge des Netzes, `_blockerNahe` nachSeq)
        if (neu || B.seq !== N.seq) {
            const seit = neu ? -Infinity : B.seq;
            if (neu) Object.assign(B, { x: p[0], y: p[1], z: p[2], gen: N.gen });
            B.seq = N.seq;
            const r = K.rad + 2 * um;
            const nah = this._blockerNahe(B.x, B.z, r, seit, this._freiNah || (this._freiNah = []));
            const reitet = this.state.player && this.state.player.mountedArch;
            if (neu) K.bauten.length = 0;
            for (const e of nah)
                if (!e._frei && !(reitet != null && e.id === reitet))
                    for (const b of e.blockerAABBs || [])
                        if (b.topY > B.y - r && b.botY < B.y + r) K.bauten.push(this._freiStatisch(b, e));
            nah.length = 0;
        }
    }

    // DER FUSS JE RAND (same.physik.koerper#1): der tiefste Punkt jedes Rand-Kreises gegen die Normale n des Grunds — im Rahmen
    // des Körpers die Mitte des Rands (0, ±hy, 0) minus r längs der Projektion von n in die Ebene des Rands. Vorher trug das
    // Fass nur seine FREI.rundPunkte Ecken: auf der Seite lag es auf einem Sechzehneck, die Mitte hob und senkte sich um
    // r(1 − cos(π/16)) = 5,8 mm je Kante — es schaukelte in der Mulde seiner Fläche, nach der Landung 3,1 s statt zu rollen
    // und zu ruhen. Steht die Achse näher an n als an der Fläche (|n in der Rand-Ebene| ≤ FREI.fussLiegt, das Fass auf seinem
    // Boden), tragen die Ecken des Rands und der Fuss bleibt, wo er war: dort dreht ein Grad Neigung ihn um den halben Rand,
    // der Anker sprang je Schritt — das stehende Fass im Gras schaukelte ohne Ende (+2,2 W, die Mitte stieg 3,6 cm in 8 s).
    // DER LAUF DES FUSSES (K.fussLauf, rad/s): wie schnell der tiefste Punkt des Rands über den Rand wandert — der Weg der
    // Berührung über die Fläche, den der Rollwiderstand walkt (`_freiKoerperPacken`): das liegende Fass rollt (der Lauf ist
    // seine Drehung um die Achse), das taumelnde rollt auf dem Rand, das kippende dreht um einen festen Punkt (Lauf 0).
    _freiRandFuss(K, n0, n1, n2, dt) {
        const R = K.R;
        const lx = R[0] * n0 + R[3] * n1 + R[6] * n2;
        const lz = R[2] * n0 + R[5] * n1 + R[8] * n2;
        const q = Math.sqrt(lx * lx + lz * lz);
        const fr = K.fussRichtung || (K.fussRichtung = [NaN, NaN]);
        if (q > 1e-3) {
            const [ux, uz] = [lx / q, lz / q];
            K.fussLauf =
                fr[0] === fr[0] && dt > 0
                    ? Math.abs(Math.atan2(fr[0] * uz - fr[1] * ux, fr[0] * ux + fr[1] * uz)) / dt
                    : 0;
            [fr[0], fr[1]] = [ux, uz];
        } else [K.fussLauf, fr[0], fr[1]] = [0, NaN, NaN];
        if (!(q > AnazhRealm.FREI.fussLiegt)) return;
        const pk = K.pk;
        const pw = K.pw;
        const p = K.p;
        const [fx, fz] = [(-K.r * lx) / q, (-K.r * lz) / q];
        for (let i = pk.length - 6; i < pk.length; i += 3) {
            pk[i] = fx;
            pk[i + 2] = fz;
            for (let k = 0; k < 3; k++) pw[i + k] = p[k] + R[k * 3] * fx + R[k * 3 + 1] * pk[i + 1] + R[k * 3 + 2] * fz;
        }
    }

    // DER GRUND DES KÖRPERS (gemerkt, `_freiUmwelt`): die Ebene g = a + b·(x − x₀) + c·(z − z₀) durch die Höhe des Gesetzes unter
    // seiner Mitte und vier Punkten seines Umrisses (± seiner Hülle, längs x und z), ab seiner Höhe; ihr Stoff und die Reibung
    // beider (μ des Bodens; die des Körpers aus seiner Zeile). Neu, sobald er FREI.umweltM weiter oder höher steht oder die Welt
    // edits — wer fällt, behält ihn: der erste Grund unter seiner alten Höhe ist der erste unter jeder tieferen über ihm.
    _freiGrund(K) {
        const F = AnazhRealm.FREI;
        const p = K.p;
        const marke = this._editGenZaehler | 0;
        const gr = K.grund;
        if (
            gr &&
            gr.marke === marke &&
            Math.abs(p[0] - gr.x) <= F.umweltM &&
            Math.abs(p[2] - gr.z) <= F.umweltM &&
            p[1] - gr.y <= F.umweltM
        )
            return gr;
        const r = Math.max(0.1, K.rad * 0.7);
        const h = (dx, dz) => this._koerperBodenUnter(p[0] + dx, p[1], p[2] + dz);
        const [g0, gx0, gx1, gz0, gz1] = [h(0, 0), h(-r, 0), h(r, 0), h(0, -r), h(0, r)];
        const fest = (v, w) => (Number.isFinite(v) ? v : w);
        const a = fest(g0, -Infinity);
        // die Neigung aus den Paaren (ein Paar ohne Grund: flach)
        const b = Number.isFinite(gx0) && Number.isFinite(gx1) ? (gx1 - gx0) / (2 * r) : 0;
        const c = Number.isFinite(gz0) && Number.isFinite(gz1) ? (gz1 - gz0) / (2 * r) : 0;
        const st = Number.isFinite(a)
            ? this._stoff(
                  this._kontaktStoffAt(p[0], p[2], a, Math.hypot(b, c)),
                  "der Boden unter dem freien Körper reibt nicht"
              )
            : null;
        const z = this._stoff(K.stoff, "der freie Körper aus „" + K.stoff + "“ reibt nicht");
        K.mu = z && z.mu > 0 ? z.mu : 0;
        K.zeile = z;
        const prall = this._freiPrallZahl(
            K,
            null,
            st,
            this._freiStossJetzt || (this._freiStossJetzt = new Float64Array(2))
        );
        return (K.grund = {
            e: prall[0],
            vy: prall[1],
            x: p[0],
            y: p[1],
            z: p[2],
            marke,
            a,
            b,
            c,
            l: Math.sqrt(b * b + 1 + c * c),
            mu: st && st.mu > 0 ? st.mu : 0,
            roll: this._rollWiderstand(z, st),
        });
    }

    // DER ROLLWIDERSTAND zweier Stoffe (same.physik.koerper#1), C_rr = F/N: der Verlustfaktor η des WEICHEREN Partners
    // (kleineres E der Stoff-Tafel, schmiede-core STOFF_GESETZ) — er walkt in der Spur und gibt die Arbeit nicht zurück: das
    // Holz-Fass im Gras 0,3, auf Erde 0,2, das Rad auf Stein und das Fass auf Eis 0,01. Vorher hielt jeden Körper auf jedem
    // Grund dieselbe Verzögerung des Fahr-Gesetzes (vehicle:FAHR.rollDecel 1 m/s², geteilt durch die Hülle statt den Roll-
    // Radius): das Fass rollte im Gras wie auf Stein. Leser: der freie Körper (`_freiKoerperPacken`) und das rollende Werk
    // (`_werkRollSchritt`). Ohne Zeile eines Partners rollt er ohne Widerstand (und der Melder `_stoff` nennt ihn).
    _rollWiderstand(a, b) {
        if (!a || !b) return 0;
        const w = a.E <= b.E ? a : b;
        return w.eta > 0 ? w.eta : 0;
    }

    // DIE STOSSZAHL ZWEIER STOFFE (same.physik.flug#2) — e = e_η · e_σ, nach `aus` [e_η, V_Y] (der Prall des Kontakts liest
    // beide gegen sein Tempo, `_freiGang`):
    // e_η = e^(−π η / 2), η der Verlustfaktor des WEICHEREN Partners (derselbe, der im Rollen walkt, `_rollWiderstand`): die
    //   viskoelastische Feder verliert je halber Schwingung den Anteil π η ihrer Arbeit (e² = 1 − π η ≈ e^(−π η)).
    // e_σ = min(1, 1,185 · (V_Y / V)^¼) über der Fließ-Geschwindigkeit V_Y (Thornton, J. Appl. Mech. 64, 383, 1997): dort fließt
    //   der weichere — die Hertz-Pressung p₀ = 2 E* a / (π R) erreicht FREI.prall.fliessDruck · σ_Y, ½ m V_Y² = (8/15) E* √R δ_Y^(5/2)
    //   (Johnson, Contact Mechanics 1985, §11.4): V_Y = √(k σ_Y⁵ R³ / (E*⁴ m)), k = (16/15) (0,64 π²)^(5/2) = 107; m und R die
    //   reduzierten beider (der Grund, die Box eines Baus: unendlich; R der Roll-Radius), E* aus beiden E und dem ν der Tafel
    //   (STOFF_GESETZ.DRUCK.nu). Der aufgepumpte Ball (`druck`) trägt mit seinem Innendruck: liegt er unter der Fließ-Pressung
    //   des weicheren, fließt nichts, er prallt nach e_η allein.
    // Vorher prallte jedes Paar mit EINER Zahl (STOSS.stossZahl.starr 0,2): der Ball sprang aus 2 m auf Gras 0,059 m, auf Stein
    // 0,354 m (FIFA: 0,60–0,85 / 1,35–1,55 m). Ohne Zeile eines Partners prallt er nicht (e 0; der Melder `_stoff` nennt ihn).
    _freiPrallZahl(A, B, zb, aus) {
        const za = A.zeile || (A.zeile = this._stoff(A.stoff, "der freie Körper aus „" + A.stoff + "“ prallt nicht"));
        if (!za || !zb || !(za.E > 0) || !(zb.E > 0)) {
            [aus[0], aus[1]] = [0, Infinity];
            return aus;
        }
        const P = AnazhRealm.FREI.prall;
        const nu = globalThis.__schmiedeCore.STOFF_GESETZ.DRUCK.nu;
        const Es = 1 / ((1 - nu * nu) / za.E + (1 - nu * nu) / zb.E);
        const Y = (za.E <= zb.E ? za : zb).sigY;
        const roll = (K) => (!K || K.statisch ? Infinity : K.kiste ? Math.min(K.hx, K.hy, K.hz) : K.r);
        const R = 1 / (1 / roll(A) + 1 / roll(B));
        const m = 1 / (1 / A.m + (B && !B.statisch ? 1 / B.m : 0));
        const druck = Math.max(A.druck || 0, (B && B.druck) || 0);
        const k = (16 / 15) * Math.pow(0.64 * Math.PI * Math.PI, 2.5);
        aus[0] = Math.exp(-0.5 * Math.PI * this._rollWiderstand(za, zb));
        aus[1] =
            !(Y > 0) || (druck > 0 && druck < P.fliessDruck * Y)
                ? Infinity
                : Math.sqrt((k * Math.pow(Y / Es, 4) * Y * R * R * R) / m);
        return aus;
    }

    // EIN ABBAU ODER EDIT WECKT, WAS DORT RUHT: jeder schlafende freie Körper, dessen Hülle den Kasten [x0, x1] × [z0, z1] (± 0,1 m)
    // berührt, wacht auf und fragt seinen Grund neu — die Kiste auf dem abgebauten Pfosten fällt, der Trümmer über dem Loch auch.
    _freiWeckenIn(x0, x1, z0, z1) {
        if (!this._freiImTakt) return;
        for (const e of this._freiImTakt) {
            const K = e._frei;
            const k = K.kasten;
            if (k[0] > x1 + 0.1 || k[3] < x0 - 0.1 || k[2] > z1 + 0.1 || k[5] < z0 - 0.1) continue;
            this._freiWecken(K);
            K.grund = null;
            if (K.bautenVon) K.bautenVon.seq = -1;
        }
    }

    // DIE BOX EINES BAUS ALS RUHENDE KISTE (auch gedreht, `obb`): derselbe Kisten-Kontakt wie Körper an Körper (`_freiPaarKisten`,
    // beide Seiten — vorher stießen nur die Punkte des Körpers an die Box: ein Balken, quer über einen Pfosten gefallen, fiel durch
    // ihn), Masse unendlich, schlafend wie die Welt. Gemerkt je Box, neu, sobald die Box anders steht.
    _freiStatisch(b, e) {
        const M = this._freiStatischM || (this._freiStatischM = new WeakMap());
        const ob = b.obb;
        let S = M.get(b);
        if (
            S &&
            S.m0 === b.minX &&
            S.m1 === b.maxX &&
            S.m2 === b.botY &&
            S.m3 === b.topY &&
            S.m4 === b.minZ &&
            S.m5 === b.maxZ &&
            S.m6 === (ob ? ob.cx + ob.cz + ob.c : 0)
        )
            return S;
        const c = ob ? ob.c : 1;
        const s = ob ? ob.s : 0;
        const hx = ob ? ob.hx : (b.maxX - b.minX) / 2;
        const hy = (b.topY - b.botY) / 2;
        const hz = ob ? ob.hz : (b.maxZ - b.minZ) / 2;
        const bs = this._stoff(b.stoff || this._werkStoff(e), "die Box reibt nicht");
        S = {
            id: (this._freiZaehler = (this._freiZaehler || 0) + 1),
            statisch: true,
            schlaf: true,
            kiste: true,
            hx,
            hy,
            hz,
            halb: [hx, hy, hz],
            rad: Math.sqrt(hx * hx + hy * hy + hz * hz),
            p: Float64Array.of(
                ob ? ob.cx : (b.minX + b.maxX) / 2,
                (b.topY + b.botY) / 2,
                ob ? ob.cz : (b.minZ + b.maxZ) / 2
            ),
            p0: new Float64Array(3),
            v: new Float64Array(3),
            w: new Float64Array(3),
            R: Float64Array.of(c, 0, s, 0, 1, 0, -s, 0, c),
            mu: bs && bs.mu > 0 ? bs.mu : 0,
            zeile: bs,
            m0: b.minX,
            m1: b.maxX,
            m2: b.botY,
            m3: b.topY,
            m4: b.minZ,
            m5: b.maxZ,
            m6: ob ? ob.cx + ob.cz + ob.c : 0,
        };
        const pk = this._freiKistenPunkte(hx, hy, hz);
        S.pw = new Float64Array(pk.length);
        for (let i = 0; i < pk.length; i += 3)
            for (let k = 0; k < 3; k++)
                S.pw[i + k] = S.p[k] + S.R[k * 3] * pk[i] + S.R[k * 3 + 1] * pk[i + 1] + S.R[k * 3 + 2] * pk[i + 2];
        S.kasten = new Float64Array(6);
        this._freiKasten(S);
        M.set(b, S);
        return S;
    }

    // DER SCHRITT DES LÖSERS (aus `_stepFixedSim`, dt = FIXED_DT) — der weiche Schritt der Besten (Box2D v3 „soft step", Catto
    // 2024): die Kontakte EINMAL je Schritt aus der Lage seines Beginns (Boden-Ebenen und Bauten aus `_freiUmwelt`, Körper an
    // Körper), spekulativ bis zu ihrem Weg; dann FREI.teile Teil-Schritte, je Teil-Schritt die Schwere der Welt (`state.gravity`,
    // ein Wort des Spielers ändert sie), der Warmstart, ein Gang mit der weichen Feder des Kontakts (FREI.hertz, FREI.daempfung;
    // die Durchdringung drückt sie mit höchstens FREI.schubMs heraus — kein getrennter Lage-Impuls mehr), die Lage (die Anker
    // drehen mit, die Trennung des Punkts folgt seinem Weg), ein Gang ohne Feder (die Entspannung: kein Schub fliegt weg), dann
    // die Stoßzahl der Stoffe beider (`_freiPrallZahl`, je Kontakt) über FREI.prallMs; Reibung nach Coulomb (μ = √(μ₁ μ₂) der
    // Stoff-Zeilen), der Rollwiderstand der Stoffe (`_rollWiderstand`) am Boden. Ein Körper, der FREI.ruheS ruhig
    // liegt und dessen Nachbarn ruhen, schläft — der Schlaf kostet nichts: ruht jeder Körper, rechnet der Löser nichts, bis ein
    // Stoß, ein Wort oder ein bewegter Nachbar ihn weckt. Vorher trug jeder der 4 Teil-Schritte seine eigene Kontakt-Suche und
    // 8 + 8 Gänge (Geschwindigkeit und Lage): 100 wache Kisten 24 ms je Schritt (Node, flacher Boden, der Haufen der Bank).
    _freiSchritt(dt) {
        const B = this._freiImTakt;
        if (!B || !B.size || !(dt > 0)) return;
        const F = AnazhRealm.FREI;
        const L = this._freiListe || (this._freiListe = []);
        L.length = 0;
        let wach = 0;
        for (const e of B) {
            L.push(e._frei);
            if (!e._frei.schlaf) wach++;
        }
        if (this._segelNetze && this._segelNetze.size) this._segelAufraeumen(B);
        if (!wach) return;
        for (const K of L) {
            const v = K.v;
            const w = K.w;
            K.tempo = Math.max(
                Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]),
                Math.sqrt(w[0] * w[0] + w[1] * w[1] + w[2] * w[2]) * K.rad
            );
            K.sx = K.kasten[0] - K.tempo * dt;
        }
        // die Paare: Hüllen in Reichweite (Sweep-and-Prune längs x, dann die Kästen), einer wach; ein bewegter weckt den schlafenden
        const P = this._freiPaare || (this._freiPaare = []);
        P.length = 0;
        const S = this._freiSweepOrdnung(L);
        for (let si = 0; si < S.length; si++) {
            const A = S[si];
            const bisX = A.kasten[3] + A.tempo * dt + F.spalt;
            for (let sj = si + 1; sj < S.length; sj++) {
                const C = S[sj];
                if (C.sx > bisX) break;
                if (A.schlaf && C.schlaf) continue;
                const r = (A.tempo + C.tempo) * dt + F.spalt;
                const a = A.kasten;
                const c = C.kasten;
                if (a[1] > c[4] + r || c[1] > a[4] + r || a[2] > c[5] + r || c[2] > a[5] + r || c[0] > a[3] + r)
                    continue;
                if (A.schlaf && C.tempo > F.ruheMs) this._freiWecken(A);
                if (C.schlaf && A.tempo > F.ruheMs) this._freiWecken(C);
                P.push(A, C);
            }
        }
        const W = this._freiWach || (this._freiWach = []);
        W.length = 0;
        for (const K of L)
            if (!K.schlaf) {
                W.push(K);
                K.nachbarn.length = 0;
                K.welt = false;
                this._freiUmwelt(K, dt); // die Lage trägt er seit dem Ende seines letzten Schritts (oder der Geburt, dem Stoß)
                K.p0[0] = K.p[0];
                K.p0[1] = K.p[1];
                K.p0[2] = K.p[2];
            }
        const g = this.state.gravity; // das Gesetz der Welt (`_weltGesetz`, die Erde: planet-core `PLANET_ERDE.g`) — nie ein Ersatz
        const X = this._freiKoerperPacken(W, Math.abs(g));
        // DIE KONTAKTE des Schritts: der Boden (je Punkt der Abstand zur Ebene des Gesetzes unter ihm), die Bauten, die Paare
        const o = this._freiInnenAus || (this._freiInnenAus = {});
        // die Stoßzahl der Kontakte, die jetzt entstehen (`_freiPrallZahl`: je Grund, Bau und Paar; `_freiKontakt` schreibt sie)
        const SJ = this._freiStossJetzt || (this._freiStossJetzt = new Float64Array(2));
        let n = 0;
        for (const K of W) {
            const pw = K.pw;
            const eb = K.ebene;
            const muB = Math.sqrt(K.muBoden * K.mu);
            const n0 = n;
            [SJ[0], SJ[1]] = [K.grund.e, K.grund.vy];
            for (let i = 0, j = 0; i < pw.length; i += 3, j += 4)
                if (eb[j] === eb[j]) {
                    const tiefe = (eb[j] - pw[i + 1]) * eb[j + 2];
                    if (tiefe > -K.weg)
                        n = this._freiKontakt(
                            n,
                            K,
                            null,
                            pw[i],
                            pw[i + 1],
                            pw[i + 2],
                            eb[j + 1],
                            eb[j + 2],
                            eb[j + 3],
                            tiefe,
                            muB,
                            this._freiSchluessel(K, null) + i / 3
                        );
                }
            n = this._freiVier(n0, n, dt, g);
            for (const Z of K.bauten) {
                if (!this._freiKastenNah(K, Z, K.weg)) continue;
                const m0 = n;
                const mu = Math.sqrt(Z.mu * K.mu);
                this._freiPrallZahl(K, Z, Z.zeile, SJ);
                n = K.kiste
                    ? this._freiPaarKisten(n, K, Z, mu, K.weg)
                    : this._freiPaar(this._freiPaar(n, K, Z, mu, o, K.weg), Z, K, mu, o, K.weg);
                n = this._freiVier(m0, n, dt, g);
            }
        }
        for (let k = 0; k < P.length; k += 2) {
            const A = P[k];
            const Z = P[k + 1];
            const rand = F.spaltKoerper + (A.tempo + Z.tempo) * dt;
            if (!this._freiKastenNah(A, Z, rand)) continue;
            const mu = Math.sqrt(A.mu * Z.mu);
            const n0 = n;
            this._freiPrallZahl(
                A,
                Z,
                Z.zeile || (Z.zeile = this._stoff(Z.stoff, "der freie Körper aus „" + Z.stoff + "“ prallt nicht")),
                SJ
            );
            if (A.kiste && Z.kiste) n = this._freiVier(n0, this._freiPaarKisten(n, A, Z, mu, rand), dt, g);
            else {
                n = this._freiVier(n0, this._freiPaar(n, A, Z, mu, o, rand), dt, g);
                n = this._freiVier(n, this._freiPaar(n, Z, A, mu, o, rand), dt, g);
            }
        }
        // vorbereiten (Hebel, Tangenten, wirksame Massen, die Feder, das Tempo vor dem Stoß), der Warmstart aus dem vorigen Schritt
        const h = dt / F.teile;
        const weich = this._freiWeich(h, F);
        const alt = this._freiWarm || (this._freiWarm = new Map());
        const CS = AnazhRealm.FREI_KONTAKT;
        for (const K of W) X[K.slot + 26] = K.welt ? 1 : 0;
        for (let k = 0; k < n; k++) this._freiKontaktBereit(k * CS, X, weich, alt);
        const invH = 1 / h;
        const G = this._freiG;
        for (let t = 0; t < F.teile; t++) {
            this._freiZiehen(X, W.length, h, g, true);
            this._freiGang(G, n, X, invH, true, F.schubMs, true);
            for (let it = 0; it < F.gaenge; it++) this._freiGang(G, n, X, invH, true, F.schubMs, false);
            this._freiZiehen(X, W.length, h, g, false);
            this._freiGang(G, n, X, invH, false, F.schubMs, false);
        }
        // der Prall: wer schneller als FREI.prallMs aufschlug und getragen wurde, springt mit der Stoßzahl seiner Stoffe zurück
        // (je Kontakt, `_freiPrallZahl`) — in FREI.prall.gaenge Gängen: EIN Gang gab dem ersten Kontakt der Fläche den ganzen
        // Rück-Stoß an seiner Ecke, den übrigen den Rest (Gauß-Seidel in Reihe) — das flach landende Fass sprang aus 4 m mit
        // 0,72 rad/s Kipp-Drall, lag nach 0,6 s Flug 20° schief auf dem Rand und taumelte 2–4 s; die Gänge laufen zur Lösung der
        // ganzen Fläche (der Kipp-Drall 0,72 → 0 rad/s)
        const prall = this._freiPrall || (this._freiPrall = {});
        prall.ab = F.prallMs;
        prall.thornton = F.prall.thornton;
        for (let i = 0; i < F.prall.gaenge; i++) this._freiGang(G, n, X, invH, false, F.schubMs, false, prall);
        // zurück aus dem Puffer: Bewegung und Lage in die Körper
        for (const K of W) {
            const x = K.slot;
            for (let d = 0; d < 3; d++) {
                K.v[d] = X[x + d];
                K.w[d] = X[x + 3 + d];
                K.p[d] = X[x + 6 + d];
            }
            for (let d = 0; d < 4; d++) K.q[d] = X[x + 12 + d];
            if (K.leine) this._freiLeine(K);
        }
        // der Warmstart des nächsten Schritts (die Zelle wandert mit, kein Müll)
        const neu = this._freiWarmNeu || (this._freiWarmNeu = new Map());
        neu.clear();
        for (let k = 0, c = 0; k < n; k++, c += CS) {
            if (!(G[c + 48] > 0)) continue;
            const w = alt.get(G[c + 74]) || new Float64Array(3);
            w[0] = G[c + 48];
            w[1] = G[c + 49];
            w[2] = G[c + 50];
            neu.set(G[c + 74], w);
        }
        this._freiWarm = neu;
        this._freiWarmNeu = alt;
        // die Lage am Ende des Schritts (die Ruhe liest ihre Testpunkte), dann die Ruhe (`_freiRuhig`): ruhig ist, wessen drei
        // Testpunkte binnen ½ FREI.ruheMs · FREI.ruheS bleiben; er schläft nach FREI.ruheS, ruhen seine Nachbarn
        for (const K of W) this._freiLage(K);
        // RUHE HEISST, DIE KRÄFTE GLEICHEN SICH (same.physik.flug#3): wen kein Kontakt trägt und wessen Auftrieb sein Gewicht um
        // mehr als ruheMs / ruheS verfehlt (`K.nassRest`, `_freiAuftrieb`), der ist nach ruheS schneller als ruheMs — er ruht
        // nicht, auch wenn er am Umkehrpunkt seines Tauchens still steht (vorher schlief der Eis-Würfel 6 cm zu tief ein)
        for (const K of W)
            K.ruhe =
                this._freiRuhig(K, 0.5 * F.ruheMs * F.ruheS) && (K.welt || !(K.nassRest > F.ruheMs / F.ruheS))
                    ? K.ruhe + dt
                    : 0;
        for (const K of W) {
            this._freiSchwimmt(K); // das Werk des Wassers misst seine Grenze, wo es ruhig schwimmt (form#3)
            if (K.flieger) this._freiFlieger(K, dt); // der Flieger läuft an und landet (form#3)
            this._freiFliegt(K, dt); // das Werk mit Flügel misst seine Grenze im Gleiten (form#3)
            if (K.segel) this._freiSegler(K, dt); // der Segler steuert, schotet und misst (medium#3)
            // der Fall: ohne Kontakt, ehe er lag, fliegt er; ab dem ersten Aufsetzen zählt jede Sekunde bis zum Schlaf (auch ein Sprung)
            if (!K.welt && !(K.liegt > 0)) K.flog = true;
            else if (K.flog) K.liegt = (K.liegt || 0) + dt; // ein Körper aus der Zeit vor dem Tausch trägt das Feld noch nicht
            let still = K.ruhe >= F.ruheS && !(K.segler && K.segler.segelt); // wer segelt, schläft nicht
            if (K.flieger && (K.flieger.phase === "lauf" || K.flieger.phase === "flug")) still = false; // wer läuft oder fliegt, auch nicht
            for (let j = 0; still && j < K.nachbarn.length; j++)
                still = K.nachbarn[j].schlaf || K.nachbarn[j].ruhe >= F.ruheS;
            if (still) {
                K.schlaf = true;
                K.v[0] = K.v[1] = K.v[2] = K.w[0] = K.w[1] = K.w[2] = 0;
                this._freiSchwimmt(K, true); // das Werk des Wassers misst im Einschlafen (form#3, #4)
                if (K.flog) this._freiSprosse(K);
                K.flog = false;
                K.liegt = 0;
            }
        }
        for (const K of W) {
            this._freiZeigen(K);
            if (K.segel || K.tuch) this._segelZeigen(K);
        }
    }

    // DIE RUHE EINES KÖRPERS (Jolt, J. Rouwe: Body.cpp `UpdateSleepStateInternal`, der Rand `max_movement` =
    // mPointVelocitySleepThreshold · mTimeBeforeSleep in PhysicsSystem.cpp): drei Testpunkte — der Schwerpunkt und die Mitten der
    // Flächen seiner zwei größten Achsen —, je eine Kugel, die jeden ihrer Orte seit der letzten Unruhe umschließt (Jolt
    // `Sphere::EncapsulatePoint`); wächst eine über `rand`, beginnen Kugeln und Ruhe am Ort von jetzt. Der Rand ist der HALBE Weg
    // (½ ruheMs · ruheS): ein gerader Weg der Länge v · ruheS spannt eine Kugel vom Radius v · ruheS / 2 — so schläft, was gerade
    // geht, erst unter ruheMs (Jolts Wort „velocity lower than this value“; sein Rand, der ganze Weg, ließe das Doppelte schlafen),
    // und was beschränkt wippt, schläft. Vorher las die Ruhe das
    // Tempo des Augenblicks: ein Haufen aus sechs Platten, der in einem Grenz-Zyklus wippt (Platte 12 der Saat 174 auf EINEM
    // Punkt, 1,6 mm alle 7 Schritte, Spitze 0,0505 m/s), riss ruheMs je Zyklus einmal und schlief nie.
    _freiRuhig(K, rand) {
        const KG = K.kugel;
        const H = K.halb;
        const R = K.R;
        const p = K.p;
        const T = this._freiRuhPunkte || (this._freiRuhPunkte = new Float64Array(9));
        // die kleinste Achse fällt (Jolt `GetSleepTestPoints`)
        const lo = H[0] < H[1] ? (H[2] < H[0] ? 2 : 0) : H[2] < H[1] ? 2 : 1;
        for (let i = 0; i < 3; i++) {
            const a = i === 1 ? (lo === 0 ? 1 : 0) : lo === 2 ? 1 : 2;
            const h = i === 0 ? 0 : H[a];
            T[i * 3] = p[0] + R[a] * h;
            T[i * 3 + 1] = p[1] + R[3 + a] * h;
            T[i * 3 + 2] = p[2] + R[6 + a] * h;
        }
        let ruhig = KG[3] >= 0; // ein geweckter Körper (Radius −1) beginnt seine Kugeln neu
        for (let i = 0; i < 3 && ruhig; i++) {
            const o = i * 4;
            const dx = T[i * 3] - KG[o];
            const dy = T[i * 3 + 1] - KG[o + 1];
            const dz = T[i * 3 + 2] - KG[o + 2];
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 > KG[o + 3] * KG[o + 3]) {
                // der neue Durchmesser ist der alte Radius plus der Abstand, die Mitte rückt um den Zuwachs zum Punkt
                const d = Math.sqrt(d2);
                const r = 0.5 * (KG[o + 3] + d);
                const f = (r - KG[o + 3]) / d;
                KG[o] += f * dx;
                KG[o + 1] += f * dy;
                KG[o + 2] += f * dz;
                KG[o + 3] = r;
            }
            ruhig = KG[o + 3] <= rand;
        }
        if (!ruhig)
            for (let i = 0; i < 3; i++) {
                KG[i * 4] = T[i * 3];
                KG[i * 4 + 1] = T[i * 3 + 1];
                KG[i * 4 + 2] = T[i * 3 + 2];
                KG[i * 4 + 3] = 0;
            }
        return ruhig;
    }

    // DIE ORDNUNG DES SWEEPS längs x (Sweep-and-Prune): die Reihe des vorigen Schritts lebt weiter, wer ging, fällt, wer kam,
    // tritt hinten an, dann Einfügen — die Körper wandern je Schritt wenig, die Reihe ist fast geordnet (kein Sortieren je Schritt).
    _freiSweepOrdnung(L) {
        const S = this._freiSweep || (this._freiSweep = []);
        const gen = (this._freiSweepGen = (this._freiSweepGen | 0) + 1);
        for (const K of L) K.sweepGen = gen;
        let m = 0;
        for (let i = 0; i < S.length; i++) if (S[i].sweepGen === gen) ((S[m++] = S[i]), (S[i].sweepGen = -gen));
        S.length = m;
        for (const K of L) if (K.sweepGen === gen) S.push(K);
        for (let i = 1; i < S.length; i++) {
            const K = S[i];
            let j = i - 1;
            while (j >= 0 && S[j].sx > K.sx) S[j + 1] = S[j--];
            S[j + 1] = K;
        }
        return S;
    }

    // DIE FEDER DES KONTAKTS je Teil-Schritt h (Box2D v3 `b2MakeSoft`): ω = 2π·Hertz, Dämpfung ζ — die Rate, mit der die
    // Durchdringung schließt, und die Skalen des Impulses; der starre Gegner (Welt, Bau, schlafender Körper) mit doppelter Hertz.
    _freiWeich(h, F) {
        const W = this._freiWeichZ || (this._freiWeichZ = new Float64Array(7));
        if (W[6] === h) return W;
        for (let k = 0; k < 2; k++) {
            const om = 2 * Math.PI * F.hertz * (k ? 2 : 1);
            const a1 = 2 * F.daempfung + h * om;
            const a2 = h * om * a1;
            const a3 = 1 / (1 + a2);
            W[k * 3] = om / a1;
            W[k * 3 + 1] = a2 * a3;
            W[k * 3 + 2] = a3;
        }
        W[6] = h;
        return W;
    }

    // KÖRPER AN KÖRPER: die Punkte von A in der Gestalt von B; die Normale zeigt aus B heraus. Schläft der Besitzer der Punkte
    // (oder ruht er als Bau), trägt der wache Partner den Kontakt (dieselbe Berührung, die Normale umgekehrt) — sonst verlöre die
    // wache Kiste auf der schlafenden die Hälfte ihrer Stütze.
    _freiPaar(n, A, B, mu, o, rand) {
        const dx = A.p[0] - B.p[0];
        const dy = A.p[1] - B.p[1];
        const dz = A.p[2] - B.p[2];
        const r = A.rad + B.rad + rand;
        if (dx * dx + dy * dy + dz * dz > r * r) return n;
        const pw = A.pw;
        const n1 = n;
        for (let i = 0; i < pw.length; i += 3) {
            if (!this._freiInnen(B, pw[i], pw[i + 1], pw[i + 2], rand, o)) continue;
            const key = this._freiSchluessel(A, B) + i / 3;
            if (A.schlaf)
                n = this._freiKontakt(n, B, A, pw[i], pw[i + 1], pw[i + 2], -o.nx, -o.ny, -o.nz, o.tiefe, mu, key);
            else n = this._freiKontakt(n, A, B, pw[i], pw[i + 1], pw[i + 2], o.nx, o.ny, o.nz, o.tiefe, mu, key);
        }
        if (n > n1) this._freiNachbarn(A, B);
        return n;
    }
    // DER SCHLÜSSEL des Warmstarts eines Punkts: Besitzer der Punkte, Gegner (0: der Boden), der Punkt — je 12, 12 und 6 Bit,
    // eine kleine ganze Zahl (eine Zahl über 2³¹ ist im Map ein Objekt je Kontakt und Schritt); gleiche Reste mod 4095 zweier
    // Körper im selben Schritt teilten einen Warmstart, ein Schritt mit falschem Startwert, kein Bruch.
    _freiSchluessel(A, B) {
        return ((A.id % 4095) + 1) * 262144 + (B ? (B.id % 4095) + 1 : 0) * 64;
    }
    _freiNachbarn(A, B) {
        if (!A.statisch && !B.statisch) {
            if (!A.nachbarn.includes(B)) A.nachbarn.push(B);
            if (!B.nachbarn.includes(A)) B.nachbarn.push(A);
        }
    }

    // KISTE AN KISTE: EINE Normale je Paar — die Fläche kleinster Überlappung unter den sechs Flächen-Normalen beider (SAT) ist
    // die Referenz (ihre Kiste Y), die Fläche der anderen (X), die ihr am meisten entgegensieht, die Gegen-Fläche. Kontakte: die
    // Punkte von X quer in den Grenzen der Referenz, ihre Tiefe unter deren Ebene; die Punkte von Y quer in den Grenzen der
    // Gegen-Fläche, ihre Tiefe längs der Normalen bis zu deren Ebene. Vorher nahm jeder Punkt seine nächste Fläche (an der Kante
    // die Seite: die fallende Kiste wurde waagerecht weggestoßen, der Stapel fiel), danach je Seite ihre eigene Fläche (zwei
    // Normalen: 0,1° Neigung aus dem slop schoben die obere Kiste 1 mm/s seitwärts, der Stapel wanderte). Auch die Box eines Baus
    // ist eine Kiste (`_freiStatisch`).
    _freiPaarKisten(n, A, B, mu, rand) {
        const d0 = A.p[0] - B.p[0];
        const d1 = A.p[1] - B.p[1];
        const d2 = A.p[2] - B.p[2];
        let best = Infinity;
        let ref = 0;
        for (let a = 0; a < 6; a++) {
            const R = a < 3 ? A.R : B.R;
            const u0 = R[a % 3];
            const u1 = R[3 + (a % 3)];
            const u2 = R[6 + (a % 3)];
            // die halben Breiten beider Schatten längs u, weniger der Abstand der Mitten
            const P = A.R;
            const Q = B.R;
            const ov =
                A.hx * Math.abs(P[0] * u0 + P[3] * u1 + P[6] * u2) +
                A.hy * Math.abs(P[1] * u0 + P[4] * u1 + P[7] * u2) +
                A.hz * Math.abs(P[2] * u0 + P[5] * u1 + P[8] * u2) +
                B.hx * Math.abs(Q[0] * u0 + Q[3] * u1 + Q[6] * u2) +
                B.hy * Math.abs(Q[1] * u0 + Q[4] * u1 + Q[7] * u2) +
                B.hz * Math.abs(Q[2] * u0 + Q[5] * u1 + Q[8] * u2) -
                Math.abs(d0 * u0 + d1 * u1 + d2 * u2);
            if (!(ov > -rand)) return n; // eine trennende Achse: kein Kontakt
            if (ov < best - 1e-9) {
                best = ov;
                ref = a;
            }
        }
        // Y trägt die Referenz, n zeigt aus ihr heraus zu X
        const refA = ref < 3;
        const Y = refA ? A : B;
        const X = refA ? B : A;
        const sd = refA ? -1 : 1;
        const k = ref % 3;
        const RY = Y.R;
        const RX = X.R;
        const sg = sd * (d0 * RY[k] + d1 * RY[3 + k] + d2 * RY[6 + k]) < 0 ? -1 : 1;
        const n0 = sg * RY[k];
        const n1 = sg * RY[3 + k];
        const n2 = sg * RY[6 + k];
        const ebeneY = Y.p[0] * n0 + Y.p[1] * n1 + Y.p[2] * n2 + Y.halb[k];
        // die Gegen-Fläche: die Achse von X, die n am nächsten liegt; ihre Außen-Normale m sieht n entgegen
        let j = 0;
        let jd = 0;
        for (let a = 0; a < 3; a++) {
            const da = RX[a] * n0 + RX[3 + a] * n1 + RX[6 + a] * n2;
            if (Math.abs(da) > Math.abs(jd)) {
                j = a;
                jd = da;
            }
        }
        const ms = jd > 0 ? -1 : 1;
        const m0 = ms * RX[j];
        const m1 = ms * RX[3 + j];
        const m2 = ms * RX[6 + j];
        const ebeneX = X.p[0] * m0 + X.p[1] * m1 + X.p[2] * m2 + X.halb[j];
        const nm = n0 * m0 + n1 * m1 + n2 * m2; // < 0
        const vorher = n;
        for (let seite = 0; seite < 2; seite++) {
            // seite 0: die Punkte von X in den Grenzen der Referenz (Y, ohne Achse k); seite 1: die von Y in denen der Gegen-Fläche
            const Q = seite ? Y : X;
            const G = seite ? X : Y;
            const ohne = seite ? j : k;
            const RG = G.R;
            const hG = G.halb;
            const pw = Q.pw;
            const kopf = this._freiSchluessel(Q, G);
            for (let i = 0; i < pw.length; i += 3) {
                const x = pw[i];
                const y = pw[i + 1];
                const z = pw[i + 2];
                const tiefe = seite ? (ebeneX - (x * m0 + y * m1 + z * m2)) / -nm : ebeneY - (x * n0 + y * n1 + z * n2);
                if (!(tiefe > -rand)) continue;
                const e0 = x - G.p[0];
                const e1 = y - G.p[1];
                const e2 = z - G.p[2];
                let quer = true;
                for (let a = 0; a < 3 && quer; a++)
                    if (a !== ohne && Math.abs(RG[a] * e0 + RG[3 + a] * e1 + RG[6 + a] * e2) > hG[a]) quer = false;
                if (!quer) continue;
                if (X.schlaf) n = this._freiKontakt(n, Y, X, x, y, z, -n0, -n1, -n2, tiefe, mu, kopf + i / 3);
                else n = this._freiKontakt(n, X, Y, x, y, z, n0, n1, n2, tiefe, mu, kopf + i / 3);
            }
        }
        if (n > vorher) this._freiNachbarn(X, Y);
        return n;
    }

    // DIE VIER (die Mannigfaltigkeit einer Berührung): von ihren Kontakten [n0 … n) im Puffer bleiben höchstens vier — der
    // tiefste, der weiteste von ihm, der mit ihnen das größte Dreieck spannt, und der jenseits ihrer Kante am weitesten; die
    // Fläche trägt wie mit allen, die Gänge kosten ein Viertel (das stehende Fass trug 16 Rand-Punkte am Boden).
    // `dt`, `g`: der Schritt und die Schwere (`_freiSchritt`) — die Frage, welcher Kontakt im Schritt schließt.
    _freiVier(n0, n, dt, g) {
        if (n - n0 <= 4) return n;
        const G = this._freiG;
        const CS = AnazhRealm.FREI_KONTAKT;
        // WAS IM SCHRITT SCHLIESST, FÄLLT NIE (same.physik.koerper#1): ein spekulativer Kontakt (Catto, Box2D: er zählt, solange
        // sein Spalt im Schritt schließen kann) zählt nur, wenn sein Spalt binnen dt zugeht — Spalt ≤ (Annäherung längs n + |g| dt)
        // · dt, die Annäherung aus v + ω × r beider —; die Wahl der vier läuft unter ihnen. Vorher wählte sie unter allen Punkten
        // im Weg des Körpers (Tempo · dt + 2 cm): am taumelnden Fass nahm sie den tiefsten und den weitesten (21 mm über dem
        // Grund, er trägt nie) und warf den Nachbarn des tiefsten (1,6 mm, er senkt sich im Schritt auf den Grund): der sank
        // ungehalten 2–4,6 mm ein, die Feder hob ihn heraus — +0,05–0,2 J je Schritt, das Fass taumelte ohne Ende (15 s ohne
        // Schlaf an 10 von 11 Orten der Stadt-Pose). Schließt keiner, bleibt die Wahl unter allen.
        if (dt > 0) {
            const X = this._freiX;
            const gh = Math.abs(g) * dt;
            let m = n0;
            for (let k = n0; k < n; k++) {
                const c = k * CS;
                const a = G[c + 58] | 0;
                const b = G[c + 59] | 0;
                const r0 = G[c + 65];
                const r1 = G[c + 66];
                const r2 = G[c + 67];
                let u0 = X[a] + X[a + 4] * r2 - X[a + 5] * r1;
                let u1 = X[a + 1] + X[a + 5] * r0 - X[a + 3] * r2;
                let u2 = X[a + 2] + X[a + 3] * r1 - X[a + 4] * r0;
                if (b >= 0) {
                    const q0 = G[c + 71];
                    const q1 = G[c + 72];
                    const q2 = G[c + 73];
                    u0 -= X[b] + X[b + 4] * q2 - X[b + 5] * q1;
                    u1 -= X[b + 1] + X[b + 5] * q0 - X[b + 3] * q2;
                    u2 -= X[b + 2] + X[b + 3] * q1 - X[b + 4] * q0;
                }
                const vn = u0 * G[c] + u1 * G[c + 1] + u2 * G[c + 2];
                if (-G[c + 75] > (Math.max(0, -vn) + gh) * dt) continue;
                if (m !== k) G.copyWithin(m * CS, k * CS, k * CS + CS);
                m++;
            }
            if (m > n0) {
                n = m;
                if (n - n0 <= 4) return n;
            }
        }
        // WAS ÜBER EINEM TIEFEREN LIEGT, TRÄGT NICHT (same.physik.reaktion#2): ein Kontakt, in dessen Lot ein tieferer derselben
        // Berührung liegt (näher an seiner Normalen als quer zu ihr: |Δ|² ≤ 2 (Δ·n)²), ist derselbe Stütz-Punkt eine Lage weiter —
        // er fällt vor der Wahl. Am flachen Körper (dünner als der Spalt: die Scherbe, das Brett) sind Ober- und Unterseite zugleich
        // Kontakt; „der weiteste“ maß im Raum und nahm die Ecke der Oberseite (um ihre Dicke weiter): die Platte ruhte auf EINEM
        // tiefen Punkt und drei schwebenden, sank ein und wippte.
        let faellt = 0;
        const aus =
            this._freiVierAus && this._freiVierAus.length >= n - n0
                ? this._freiVierAus
                : (this._freiVierAus = new Uint8Array(2 * (n - n0)));
        for (let k = n0; k < n; k++) {
            const c = k * CS;
            const x = G[c + 65];
            const y = G[c + 66];
            const z = G[c + 67];
            const t = G[c + 75];
            let ueber = 0;
            for (let j = n0; j < n && !ueber; j++) {
                const d = j * CS;
                if (!(G[d + 75] > t)) continue;
                const v0 = G[d + 65] - x;
                const v1 = G[d + 66] - y;
                const v2 = G[d + 67] - z;
                const dn = v0 * G[c] + v1 * G[c + 1] + v2 * G[c + 2];
                if (v0 * v0 + v1 * v1 + v2 * v2 <= 2 * dn * dn) ueber = 1;
            }
            aus[k - n0] = ueber;
            faellt += ueber;
        }
        if (faellt) {
            let m = n0;
            for (let k = n0; k < n; k++) {
                if (aus[k - n0]) continue;
                if (m !== k) G.copyWithin(m * CS, k * CS, k * CS + CS);
                m++;
            }
            n = m;
            if (n - n0 <= 4) return n;
        }
        // die Wahl je Index (nichts wandert, bis die vier feststehen); der Anker r_a des Kontakts k liegt ab k·CS + 65
        let b = n0;
        for (let k = n0 + 1; k < n; k++) if (G[k * CS + 75] > G[b * CS + 75]) b = k;
        const i0 = b;
        const p0 = G[i0 * CS + 65];
        const p1 = G[i0 * CS + 66];
        const p2 = G[i0 * CS + 67];
        let best = -1;
        for (let k = n0; k < n; k++) {
            const c = k * CS + 65;
            const d = (G[c] - p0) ** 2 + (G[c + 1] - p1) ** 2 + (G[c + 2] - p2) ** 2;
            if (k !== i0 && d > best) {
                best = d;
                b = k;
            }
        }
        const i1 = b;
        const u0 = G[i1 * CS + 65] - p0;
        const u1 = G[i1 * CS + 66] - p1;
        const u2 = G[i1 * CS + 67] - p2;
        // die Normale des Dreiecks p, q, r (unnormiert): ihr Betrag ist die doppelte Fläche, ihr Vorzeichen längs m die Seite
        best = -1;
        let m0 = 0;
        let m1 = 0;
        let m2 = 0;
        for (let k = n0; k < n; k++) {
            if (k === i0 || k === i1) continue;
            const c = k * CS + 65;
            const v0 = G[c] - p0;
            const v1 = G[c + 1] - p1;
            const v2 = G[c + 2] - p2;
            const x = u1 * v2 - u2 * v1;
            const y = u2 * v0 - u0 * v2;
            const z = u0 * v1 - u1 * v0;
            const a = x * x + y * y + z * z;
            if (a > best) {
                best = a;
                b = k;
                m0 = x;
                m1 = y;
                m2 = z;
            }
        }
        const i2 = b;
        best = Infinity;
        for (let k = n0; k < n; k++) {
            if (k === i0 || k === i1 || k === i2) continue;
            const c = k * CS + 65;
            const v0 = G[c] - p0;
            const v1 = G[c + 1] - p1;
            const v2 = G[c + 2] - p2;
            const a = (u1 * v2 - u2 * v1) * m0 + (u2 * v0 - u0 * v2) * m1 + (u0 * v1 - u1 * v0) * m2;
            if (a < best) {
                best = a;
                b = k;
            }
        }
        if (!(best < 0)) {
            best = -1;
            const s0 = G[i2 * CS + 65];
            const s1 = G[i2 * CS + 66];
            const s2 = G[i2 * CS + 67];
            for (let k = n0; k < n; k++) {
                if (k === i0 || k === i1 || k === i2) continue;
                const c = k * CS + 65;
                const d = (G[c] - s0) ** 2 + (G[c + 1] - s1) ** 2 + (G[c + 2] - s2) ** 2;
                if (d > best) {
                    best = d;
                    b = k;
                }
            }
        }
        // die vier nach vorn: über einen Zwischen-Puffer (sie liegen irgendwo in [n0, n))
        const T = this._freiVierT || (this._freiVierT = new Float64Array(4 * CS));
        T.set(G.subarray(i0 * CS, i0 * CS + CS), 0);
        T.set(G.subarray(i1 * CS, i1 * CS + CS), CS);
        T.set(G.subarray(i2 * CS, i2 * CS + CS), 2 * CS);
        T.set(G.subarray(b * CS, b * CS + CS), 3 * CS);
        G.set(T, n0 * CS);
        return n0 + 4;
    }

    // der Puffer der Kontakte trägt n Kontakte (er wächst, was er trug, bleibt)
    _freiPlatz(n) {
        const CS = AnazhRealm.FREI_KONTAKT;
        const G = this._freiG;
        if (G && G.length >= n * CS) return;
        const neu = new Float64Array(Math.max(64, n * 2) * CS);
        if (G) neu.set(G);
        this._freiG = neu;
    }

    _freiWecken(K) {
        K.schlaf = false;
        K.ruhe = 0;
        K.kugel[3] = -1;
        K.flog = false; // geweckt am Ort (ein Stoß, ein Nachbar): kein Fall, bis er abhebt
        K.liegt = 0;
    }

    // DAS WERK SCHWIMMT (mensch.fahrzeug.form#3): ein Werk des Mediums Wasser (Bauplan `medium`, das Floß), das ohne Kontakt am
    // Spiegel ruhig liegt (sein Heben unter FREI.ruheMs — es schläft nie: die Strömung trägt es weiter), misst höchstens einmal
    // je Sekunde der Welt-Uhr seinen Tiefgang (Spiegel − tiefster Punkt der Hülle) und nennt die GRENZE sinkt ↔ schwimmt: die
    // Last, bei der das Wasser die Stämme ganz deckt, aus dem gemessenen Tiefgang (m · d ÷ T) gegen Archimedes (ρ_Wasser · A · d,
    // A die Wasserlinie der Teile, `huelle.wasserlinie`) — das Verhältnis ist T_Archimedes ÷ T_gemessen, Band ±15 % wie die
    // Station. Die Zahl trägt die EINE Sprosse der gebauten Hülle (`_huelleSprosse`); das Wasserfahrzeug des Orts (medium#3)
    // nennt der Anleger allein (`_anlegerLegen`).
    // `ruht` (der Löser, im Augenblick, in dem das Werk einschläft): es liegt still auf dem Spiegel, keine Welle hebt es mehr — die
    // Probe dieses Augenblicks gilt ohne die Sekunde und ohne die fünf Proben (bis hier schlief das Floß nach EINER Probe ein und maß nie)
    _freiSchwimmt(K, ruht = false) {
        const S = K.wasser ? K.wasser[3] : -Infinity;
        const uhr = this.state.spielZeit;
        const bp = this.state.blueprints || {};
        const plan = bp[K.e.type] || {};
        // DIE AUFGABE DES WERKS (form#4, `_huelleSprosse`): das Werk des Wassers, das auf dem Trockenen ruht, trägt keine Last
        if (plan.medium === "wasser" && !(S > -Infinity) && Math.abs(K.v[1]) < AnazhRealm.FREI.ruheMs)
            K.aufgabe = { erfuellt: false, grund: "trocken" };
        if (K.welt || !(S > -Infinity) || !K.kiste || !(Math.abs(K.v[1]) < AnazhRealm.FREI.ruheMs) || (!ruht && uhr - (K.schwamm || -Infinity) < 1)) return; // prettier-ignore
        if (plan.medium !== "wasser") return;
        K.schwamm = uhr;
        // der Tiefgang an der MITTE des Bodens (Schwerpunkt − hy längs der Hoch-Achse): das Floß rollt im Wasser um ±2° (die
        // Rollperiode, `_freiSegler`) — die tiefste Ecke tauchte 1,2 m · sin 2° = 4 cm tiefer als die Mitte, flossQ 0,80
        const tief = K.p[1] - K.hy * K.R[4];
        // die Wasserlinie der Teile (fachwerk `normGestalt`: die Fläche der Stämme), nie die des Kastens — ohne sie reißt die Sprosse
        const A = plan.huelle && plan.huelle.wasserlinie * K.s * K.s;
        const soll = K.m / (this._stoff("wasser").rho * A);
        // der Tiefgang im Mittel der Proben (die Welle hebt und senkt ihn um Zentimeter; ab der fünften Sekunde urteilt er)
        const T = K.tiefgang || (K.tiefgang = [0, 0]);
        [T[0], T[1]] = [T[0] + S - tief, T[1] + 1];
        if (T[1] < 5 && !ruht) return;
        const H = this._wirtSammler("_huelleStand", () => ({}));
        H.floss = { q: soll / (T[0] / T[1]), masse_kg: Math.round(K.m), tiefgang_m: +(T[0] / T[1]).toFixed(3), archimedes_m: +soll.toFixed(3), proben: T[1], x: Math.round(K.p[0]), z: Math.round(K.p[2]) }; // prettier-ignore
        K.huelleAbw = 100 * Math.abs(H.floss.q - 1); // die Abweichung von der Formel am Werk selbst (form#3 je Ort)
        // DIE AUFGABE DES FLOSSES (form#4): es trägt seine Last (Teile und Segler, `K.m`), ohne zu sinken — der FREIBORD, die Höhe
        // der Hülle über dem Spiegel (2 hy − Tiefgang), bleibt über null
        const freibord = 2 * K.hy * K.R[4] - T[0] / T[1];
        K.aufgabe = { erfuellt: freibord > 0, freibord_m: +freibord.toFixed(3) };
        this._huelleSprosse();
    }

    // DER FLUG DES WERKS (mensch.fahrzeug.form#3): ein Werk mit Flügel (`K.flug`, `_flugPolare`), das ohne Kontakt durch die Luft
    // gleitet, misst je Schritt ab FREI.flug.messAbS im Flug (ein Kontakt beginnt den Flug neu) die Gleitzahl über die
    // ENERGIE-Höhe — der Weg durch die Luft ÷ die Höhe, die er dafür gibt: Δs ÷ −Δ(y + |u|² ÷ 2g), u gegen den EINEN Wind; so zählt
    // das Pendeln um den Gleitpfad (das Phugoid) nie als Gewinn — und die GRENZE fällt ↔ fliegt: sein Tempo durch die Luft gegen
    // das Tempo, bei dem der Auftrieb seines Anstellwinkels das Gewicht trägt (√(2 m g cos γ ÷ (ρ S c_L(α)))), als Mittel über
    // die Zeit √⟨(u ÷ v_Soll)²⟩ = √⟨Auftrieb ÷ Gewicht⟩ (im Pendeln trägt der Flügel einmal mehr, einmal weniger, im Mittel
    // das Gewicht). Nach je einer Sekunde der Welt-Uhr ab messAbS und einer Periode des Phugoids Zahl der EINEN Sprosse der gebauten Hülle (`_huelleSprosse`).
    _freiFliegt(K, dt) {
        const F = K.flug;
        if (!F) return;
        // im Anlauf tragen ihn die Beine (`_freiFlieger`): das ist kein Gleiten
        if (K.welt || (K.flieger && K.flieger.phase === "lauf")) {
            K.flugS = 0;
            K.flugProben = null;
            return;
        }
        K.flugS = (K.flugS || 0) + dt;
        if (K.flugS < AnazhRealm.FREI.flug.messAbS) return;
        const w = K.wind || [0, 0, 0, 0, 0];
        const [ux, uy, uz] = [K.v[0] - w[3], K.v[1], K.v[2] - w[4]];
        const u = Math.hypot(ux, uy, uz);
        if (!(u > 0)) return;
        const g = Math.abs(this.state.gravity); // die Schwere der Welt (`WELT_GESETZ_ERDE.schwere`, ein Wort des Spielers ändert sie)
        const R = K.R;
        const cL = this._flugBeiwerte(
            F,
            Math.atan2(-(ux * R[1] + uy * R[4] + uz * R[7]), ux * R[0] + uy * R[3] + uz * R[6])
        )[0];
        // die Energie-Höhe und der Weg durch die Luft seit der ersten Probe dieses Flugs; Auftrieb ÷ Gewicht · cos γ über die Zeit
        const P =
            K.flugProben ||
            (K.flugProben = { weg: 0, e0: K.p[1] + (u * u) / (2 * g), lg: 0, t: 0, v: 0, uhr: this.state.spielZeit });
        P.weg += Math.hypot(ux, uz) * dt;
        P.lg += ((F.rho * F.S * cL * u * u) / (2 * K.m * g * (Math.hypot(ux, uz) / u))) * dt;
        P.v += u * dt;
        P.t += dt;
        const uhr = this.state.spielZeit;
        // erst nach einer Periode des Phugoids (Lanchester 1908: T = π √2 · v* ÷ g, v* das Tempo des besten Gleitens, bei 10,5 m/s
        // 4,8 s): im Abfangen trägt der Flügel mehr als das Gewicht und die Zahl fällt, über der Kuppe weniger und sie steigt — erst
        // die ganze Schwingung misst das Gleiten (vorher meldete die erste Sekunde über der Kuppe 4,96 bei E 4,0)
        if (P.t < (Math.PI * Math.SQRT2 * Math.sqrt(g / (F.k * F.cLs))) / g || uhr - P.uhr < 1) return;
        P.uhr = uhr;
        const fall = P.e0 - (K.p[1] + (u * u) / (2 * g));
        if (!(fall > 0)) return;
        const H = this._wirtSammler("_huelleStand", () => ({}));
        // DIE AUFGABE DES GLEITERS (form#4): er gleitet mit der Gleitzahl der Quelle (FREI.flug.gleitzahl, Band ± tol)
        const GZ = AnazhRealm.FREI.flug.gleitzahl;
        K.aufgabe = { erfuellt: Math.abs(P.weg / fall / GZ.soll - 1) <= GZ.tol, gleitzahl: +(P.weg / fall).toFixed(2) };
        H.gleiter = { gleitzahl: P.weg / fall, q: Math.sqrt(P.lg / P.t), tempo_ms: +(P.v / P.t).toFixed(2), weg_m: Math.round(P.weg), energie_fall_m: +fall.toFixed(1), mess_s: +P.t.toFixed(1), masse_kg: Math.round(K.m), S_m2: +F.S.toFixed(2), streckung: +F.AR.toFixed(2), E_polare: +F.E.toFixed(2), x: Math.round(K.p[0]), y: Math.round(K.p[1]), z: Math.round(K.p[2]) }; // prettier-ignore
        K.huelleAbw = 100 * Math.max(Math.abs(H.gleiter.q - 1), Math.abs(H.gleiter.gleitzahl / GZ.soll - 1)); // form#3 je Ort
        this._huelleSprosse();
    }

    // DIE SPROSSE DER GEBAUTEN HÜLLE (mensch.fahrzeug.form#3, „Rumpf, Segel, Flügel aus Teilen") — ihr EINER Schreiber: die Werke
    // aus Teilen, die sich als Körper unter Kraft bewegen und ihre Grenze gemessen haben (das Floß im Wasser `_freiSchwimmt`, der
    // Gleiter in der Luft `_freiFliegt`) mit dem Wort des Buchs (punkte.cjs worte: „Floß sinkt/schwimmt, Gleiter fällt/fliegt an der
    // Formel-Grenze ± 15 %“): die GRÖSSTE Abweichung von der Formel in % — der Tiefgang des Floßes gegen Archimedes, der Auftrieb des
    // Gleiters gegen sein Gewicht, seine Gleitzahl gegen die Quelle (FREI.flug.gleitzahl, Band ± tol) — je Ort, die Zahlen je
    // Werk im Bau-Feld.
    _huelleSprosse() {
        const H = this._huelleStand || {};
        const G = AnazhRealm.FREI.flug.gleitzahl;
        // JE ORT (Geltungsraum „ort“, dienst.js `_sprosse`: die Zeile urteilt erst über drei Orte): die Werke eines Dorfs — das Floß
        // an seinem Anleger, der Gleiter an seinem Startplatz (derselbe Schlüssel). Gesehen ist ein Ort, sobald JEDES seiner Werke
        // gemessen hat; bis hier schrieben beide Zeilen ohne Ort und schwiegen in jeder Welt („1 von 3 Orten gesehen“)
        const orte = new Map();
        const zu = (k, art, K) => (orte.get(k) || orte.set(k, []).get(k)).push([art, K]);
        for (const [k, A] of this._anleger || []) if (A && A.floss && A.floss._frei) zu(k, "floss", A.floss._frei);
        for (const [k, P] of this._startplatz || []) if (P && P.e && P.e._frei) zu(k, "gleiter", P.e._frei);
        for (const [k, W] of orte) {
            const je = W.map(([art, K]) => Object.assign({ art }, K.aufgabe || { grund: "ohne Probe" }, Number.isFinite(K.huelleAbw) ? { abw_pct: +K.huelleAbw.toFixed(2) } : {})); // prettier-ignore
            const bau = { werke: je, gleiter_fluege: H.gleiter ? H.gleiter.fluege : null };
            if (W.every(([, K]) => Number.isFinite(K.huelleAbw)))
                this._sprosse("mensch.fahrzeug.form", 3, [
                    { wort: "faellt_fliegt_formel_grenze_abw_pct", wert: Math.max(...W.map(([, K]) => K.huelleAbw)), richtung: "≤", soll: 100 * G.tol, einheit: "%" },
                ], k, bau); // prettier-ignore
            // DIE AUFGABE IM SPIEL (form#4, „≥ 90 % erfüllen die Aufgabe im Spiel“): je Werk die Aufgabe nach seinem Gesetz (`K.aufgabe`:
            // das Floß trägt seine Last mit Freibord über null, `_freiSchwimmt`; der Gleiter gleitet mit der Gleitzahl im Band, `_freiFliegt`)
            if (W.every(([, K]) => K.aufgabe))
                this._sprosse("mensch.fahrzeug.form", 4, [
                    { wort: "erfuellen_aufgabe_spiel_pct", wert: (100 * W.filter(([, K]) => K.aufgabe.erfuellt).length) / W.length, richtung: "≥", soll: 90, einheit: "%" },
                ], k, bau); // prettier-ignore
        }
    }

    // DIE WERKE DES PLANS JE DORF (mensch.fahrzeug.form#3 und #4, Klasse „1 von 3 Orten gesehen“, Koordinator 4.12.): an jedem Ort,
    // den die Sitzung kennt (`_stlWegeRaten`: der wache und der fern gemeldete), seine Werke aus dem Gesetz, ohne dass er erwacht —
    // der Gleiter, wo der Ort seinen Hang hat (`_startplatzOrt`, die Funktion der Welt), das Floß, wo sein Anleger schon liegt.
    // Je Werk MODELL GEGEN QUELLE, nie die Formel gegen sich selbst: der Gleiter die Gleitzahl seiner Polare aus der Geometrie des
    // Plans (`_flugPolare`, dieselbe, mit der die Welt fliegt) gegen die der Quelle (FREI.flug.gleitzahl); das Floß der Tiefgang des
    // Schwimm-Lösers im Gleichgewicht (`_flossGleichgewicht`, die Zellen des Volumens) gegen Archimedes an der Wasserlinie seiner
    // Teile, ohne Last. Der Ort heißt wie am wachen Ort (`dorf:<Schlüssel>`): dort schreibt die gemessene Lesung darüber
    // (`_huelleSprosse`) und zählt weiter. Ein Ort ohne Werk ist kein Ort dieser Zeilen.
    _werkeSprosse(origin, key) {
        const bp = this.state.blueprints || {};
        const G = AnazhRealm.FREI.flug.gleitzahl;
        const ort = "dorf:" + (key.startsWith("ferne:") ? key.slice(6).split(":").slice(0, -2).join(":") : key);
        const W = [];
        const gl = bp[AnazhRealm.STARTPLATZ.werk];
        if (gl && gl.huelle && this._startplatzOrt(origin.x, origin.z, gl)) {
            const E = this._flugPolare(gl).E;
            W.push({ art: "gleiter", abw: 100 * Math.abs(E / G.soll - 1), erfuellt: Math.abs(E / G.soll - 1) <= G.tol, gleitzahl: +E.toFixed(2) }); // prettier-ignore
        }
        const A = this._anleger && this._anleger.get(ort);
        const fl = bp[AnazhRealm.ANLEGER.floss];
        const T = A && fl && fl.huelle ? this._flossGleichgewicht(fl) : null;
        // DAS FLOSS AUS DEM PLAN SCHWEIGT (Koordinator 4.12.): seine Wasserlinie ist die Grundfläche seiner Kiste (6 × 2,4 m), der
        // Löser trägt es darum genau wie Archimedes — das ist Bau-Identität, keine Messung. Es zählt kein Werk der Zeile; am wachen Ort
        // misst der echte Tiefgang (`_freiSchwimmt`)
        const floss = T ? { grund: "still: Löser = Archimedes durch Bau-Identität, keine Messung", tiefgang_m: +T.loeser.toFixed(3), archimedes_m: +T.archimedes.toFixed(3) } : null; // prettier-ignore
        if (!W.length) return;
        const bau = { werke: W, aus: "Plan", ...(floss ? { floss } : {}) };
        this._sprosse("mensch.fahrzeug.form", 3, [
            { wort: "faellt_fliegt_formel_grenze_abw_pct", wert: Math.max(...W.map((w) => w.abw)), richtung: "≤", soll: 100 * G.tol, einheit: "%" },
        ], ort, bau); // prettier-ignore
        this._sprosse("mensch.fahrzeug.form", 4, [
            { wort: "erfuellen_aufgabe_spiel_pct", wert: (100 * W.filter((w) => w.erfuellt).length) / W.length, richtung: "≥", soll: 90, einheit: "%" },
        ], ort, bau); // prettier-ignore
    }
    // DAS FLOSS IM GLEICHGEWICHT (der Schwimm-Löser als reine Funktion, ohne Leib): die Hülle des Plans als Kiste wie der Körper
    // (`_freiKoerperSetzen`: Maße, Masse der Teile), ihre Zellen des Volumens (`_freiZellen`) aufrecht im Spiegel 0 — der Tiefgang,
    // bei dem Archimedes je Zelle (`_freiAuftrieb`) die Masse trägt (Halbierung), gegen den Tiefgang von Archimedes an der
    // Wasserlinie der Teile (`huelle.wasserlinie`). Rückgabe { loeser, archimedes, q, freibord } oder null.
    _flossGleichgewicht(bp) {
        const t = bp.huelle;
        if (!t || t.shape === "sphere" || t.shape === "cylinder" || !(t.wasserlinie > 0)) return null;
        const sz = t.size || {};
        const [hx, hy, hz] = [(sz.x || 1) / 2, (sz.y || sz.x || 1) / 2, (sz.z || sz.x || 1) / 2];
        const rho = this._stoffRho(t.material);
        const w = Number.isFinite(t.wand) && t.wand > 0 ? t.wand : 0;
        const m0 = 8 * (hx * hy * hz - (w ? Math.max(0, hx - w) * Math.max(0, hy - w) * Math.max(0, hz - w) : 0)) * rho;
        const m = Number.isFinite(t.masse) && t.masse > 0 ? t.masse : m0;
        if (!(m > 0)) return null;
        const K = { kiste: true, ball: false, hx, hy, hz, r: hx, invI: [0, 0, 0] };
        this._freiZellen(K);
        const rhoW = this._stoff("wasser").rho;
        const Z = K.zellen;
        const verdraengt = (py) => {
            let V = 0;
            for (let i = 0; i < Z.length; i += 7) {
                const e = Z[i + 5];
                const anteil = (0 - (py + Z[i + 1] - e)) / (2 * e);
                if (anteil > 0) V += Z[i + 3] * Math.min(1, anteil);
            }
            return V;
        };
        let [lo, hi] = [-hy, hy]; // die Mitte der Kiste: ganz unter (−hy) bis ganz darüber (+hy)
        if (rhoW * verdraengt(lo) < m)
            return { loeser: 2 * hy, archimedes: m / (rhoW * t.wasserlinie), q: NaN, freibord: 0 };
        for (let k = 0; k < 60; k++) {
            const mid = (lo + hi) / 2;
            if (rhoW * verdraengt(mid) > m) lo = mid;
            else hi = mid;
        }
        const loeser = hy - (lo + hi) / 2;
        const archimedes = m / (rhoW * t.wasserlinie);
        return { loeser, archimedes, q: archimedes / loeser, freibord: 2 * hy - loeser };
    }

    // DIE POLARE EINES FLÜGELS AUS TEILEN (mensch.fahrzeug.form#3): das Gesetz liest den gebauten Plan — das Tuch des Flügels
    // (`flug.tuch`, die Felder bis `fluegelIdx`: ihre Fläche S in der Draufsicht und ihre Spannweite b), die Stäbe (ihre Stirnfläche
    // gegen die Strömung längs x — die Projektion der gedrehten Latte, Σ Fläche × |x-Anteil der Normalen| — mal c_w der Walze,
    // FREI.luft.cwWalzeQuer) und den Flieger (`flug.lastCwA`) — und die Masse der Hülle (Teile + Flieger,
    // `huelle.masse`). Daraus: die Streckung Λ = b² ÷ S, der Anstieg des Auftriebs nach Helmbold (1942) a = 2πΛ ÷ (2 + √(Λ² + 4)),
    // der Nullauftriebswinkel der gewölbten Platte α₀ = −2 f/c (Theorie der dünnen Profile, Wölbung `flug.woelbung`), der
    // Oswald-Faktor nach Raymer (Aircraft Design 2012, Gl. 12.48: e = 1,78 (1 − 0,045 Λ^0,68) − 0,64), der Nullwiderstand
    // c_D0 = c_d,Profil + Σ c_w A_Stirn ÷ S. Der Flieger trimmt auf das beste Gleiten: c_L* = √(c_D0 π e Λ), E* = c_L* ÷ 2 c_D0
    // (Anderson, Introduction to Flight, §6.13). Gemerkt je Plan. Leser: der Löser (`_freiKoerperSetzen`), der Startplatz.
    _flugPolare(bp) {
        const M = this._flugPolareMerk || (this._flugPolareMerk = new WeakMap());
        if (M.has(bp)) return M.get(bp);
        const L = AnazhRealm.FREI.flug;
        const rho = AnazhRealm._fahrSchrittGesetz().vc.FAHR.luft.rho;
        const T = bp.flug.tuch;
        let [S, b, cwA] = [0, 0, bp.flug.lastCwA];
        for (let i = 0; i < T.fluegelIdx; i += 3) {
            const [p, q, r] = [3 * T.idx[i], 3 * T.idx[i + 1], 3 * T.idx[i + 2]];
            const [P, Q] = [T.pos, [T.pos[q] - T.pos[p], T.pos[q + 2] - T.pos[p + 2], T.pos[r] - T.pos[p], T.pos[r + 2] - T.pos[p + 2]]]; // prettier-ignore
            S += Math.abs(Q[0] * Q[3] - Q[1] * Q[2]) / 2;
            b = Math.max(b, 2 * Math.abs(P[p + 2]), 2 * Math.abs(P[q + 2]), 2 * Math.abs(P[r + 2]));
        }
        for (const p of bp.parts) {
            if (p.leib) continue;
            // die erste Zeile der Drehung R = Rx·Ry·Rz (three.js „XYZ“): die x-Anteile der Achsen des Teils
            const [s, d] = [p.size, p.rotation || {}];
            const [cy, sy, cz, sz] = [Math.cos(d.y || 0), Math.sin(d.y || 0), Math.cos(d.z || 0), Math.sin(d.z || 0)];
            const stirn = s.y * s.z * Math.abs(cy * cz) + s.x * s.z * Math.abs(cy * sz) + s.x * s.y * Math.abs(sy);
            cwA += AnazhRealm.FREI.luft.cwWalzeQuer * stirn;
        }
        const AR = (b * b) / S;
        const e = 1.78 * (1 - 0.045 * Math.pow(AR, 0.68)) - 0.64;
        const cd0 = L.cdProfil + cwA / S;
        const cLs = Math.sqrt(cd0 * Math.PI * e * AR);
        const P = {
            S,
            b,
            AR,
            e,
            rho,
            a: (2 * Math.PI * AR) / (2 + Math.sqrt(AR * AR + 4)),
            a0: -2 * bp.flug.woelbung,
            cd0,
            cLs,
            E: cLs / (2 * cd0),
            k: (0.5 * rho * S) / bp.huelle.masse, // ½ ρ S ÷ m
        };
        P.alpha = P.a0 + cLs / P.a; // der Anstellwinkel des besten Gleitens
        P.gamma = Math.atan(1 / P.E); // der Gleitwinkel
        M.set(bp, P);
        return P;
    }

    // DIE BEIWERTE DES FLÜGELS beim Anstellwinkel α (rad, `_flugPolare`): bis zum Abriss (|α| ≤ FREI.flug.abrissRad) die gerade
    // c_L = a (α − α₀) mit dem Widerstand c_D0 + c_L² ÷ (π e Λ); darüber die abgerissene Platte (Hoerner 1965, 3-16): die
    // Normalkraft c_N = c_w,Platte sin α, ihr Teil quer zur Anströmung c_N |cos α|, längs c_N sin α. Rückgabe [c_L, c_D].
    _flugBeiwerte(P, al) {
        if (Math.abs(al) <= AnazhRealm.FREI.flug.abrissRad) {
            const cL = P.a * (al - P.a0);
            return [cL, P.cd0 + (cL * cL) / (Math.PI * P.e * P.AR)];
        }
        const cN = AnazhRealm.FREI.luft.cwPlatte * Math.sin(al);
        return [cN * Math.abs(Math.cos(al)), P.cd0 + cN * Math.sin(al)];
    }

    // DER FLÜGEL IM TEIL-SCHRITT (`_freiZiehen`, statt des Widerstands der Quer-Fläche): u das Tempo durch die Luft (gegen den
    // Wind), α der Winkel der Anströmung zur Sehne (die Achse x des Körpers, die Hoch-Achse y), q = ½ ρ S |u|² ÷ m: der Auftrieb
    // q c_L quer zu u in der Ebene der Hoch-Achse, der Widerstand q c_D gegen u (implizit). Was im Wasser liegt (`nass`), trägt
    // die Luft nicht. DAS LEITWERK: frei in der Luft (kein Kontakt im Schritt) dreht die Flosse am Schwanz den Körper in den Wind
    // — die Nase um α* (das beste Gleiten, `_flugPolare`) über der Anströmung, die Flügel waagrecht — mit der Zeitkonstante
    // FREI.flug.leitwerkS (die Drehung ω = Fehler-Winkel ÷ τ; die statische Stabilität des Flugzeugs: ein Anstellwinkel, zu dem
    // es von selbst zurückkehrt, Anderson §7.3); so fängt ein abgerissener Fall sich, wenn das Tempo wieder trägt.
    _freiFlug(X, x, K, nass, h) {
        const F = K.flug;
        const [wx, wz] = [X[x + 41], X[x + 42]];
        const [ux, uy, uz] = [X[x] - wx, X[x + 1], X[x + 2] - wz];
        const u2 = ux * ux + uy * uy + uz * uz;
        if (!(u2 > 1e-12)) return;
        const [ox, oy, oz] = [X[x + 17], X[x + 20], X[x + 23]];
        const uo = ux * ox + uy * oy + uz * oz;
        const [cL, cD] = this._flugBeiwerte(F, Math.atan2(-uo, ux * X[x + 16] + uy * X[x + 19] + uz * X[x + 22]));
        const q = F.k * (1 - nass) * h;
        const s = uo / u2;
        const [lx, ly, lz] = [ox - s * ux, oy - s * uy, oz - s * uz];
        const ll = Math.sqrt(lx * lx + ly * ly + lz * lz);
        const k = ll > 1e-9 ? (q * cL * u2) / ll : 0;
        const d = 1 / (1 + q * cD * Math.sqrt(u2));
        X[x] = wx + (ux + k * lx) * d;
        X[x + 1] = (uy + k * ly) * d;
        X[x + 2] = wz + (uz + k * lz) * d;
        if (X[x + 26]) return;
        // das Leitwerk: das Ziel der Lage aus der Anströmung (û, die Senkrechte zu ihr in der Lotebene ĥ), der Fehler je Achse
        const u = Math.sqrt(u2);
        const [ax, ay, az] = [ux / u, uy / u, uz / u];
        const [hx, hy, hz] = [-ay * ax, 1 - ay * ay, -ay * az];
        const hl = Math.sqrt(hx * hx + hy * hy + hz * hz);
        if (!(hl > 1e-3)) return;
        // DER FLIEGER HÄLT DIE LAGE (Lilienthal steuerte mit dem Leib; Etkin & Reid 1996, §6: das Halten der Längslage dämpft
        // das Phugoid): die Nase bleibt um α* − γ* über der Waagrechten — sinkt er steiler als γ* (Fahrt holt er), wächst α um
        // den Unterschied, steigt er, sinkt α —, im Rahmen ± (abrissRad − α*) um α*: nie in den Abriss
        const rand = AnazhRealm.FREI.flug.abrissRad - F.alpha;
        const al = F.alpha + Math.max(-rand, Math.min(rand, Math.asin(Math.max(-1, Math.min(1, -ay))) - F.gamma));
        const [c, sn] = [Math.cos(al), Math.sin(al)];
        const f = [c * ax + (sn * hx) / hl, c * ay + (sn * hy) / hl, c * az + (sn * hz) / hl];
        const o = [-sn * ax + (c * hx) / hl, -sn * ay + (c * hy) / hl, -sn * az + (c * hz) / hl];
        const z = [f[1] * o[2] - f[2] * o[1], f[2] * o[0] - f[0] * o[2], f[0] * o[1] - f[1] * o[0]];
        const tau = 2 * AnazhRealm.FREI.flug.leitwerkS;
        for (let i = 0; i < 3; i++) {
            const [a1, a2] = [(i + 1) % 3, (i + 2) % 3];
            // ½ Σ_Achse (ist × soll): die Achsen x, y, z des Körpers sind die Spalten der Dreh-Matrix (16 + 3 Zeile + Spalte)
            let e = 0;
            for (let j = 0; j < 3; j++) {
                const t = j === 0 ? f : j === 1 ? o : z;
                e += X[x + 16 + 3 * a1 + j] * t[a2] - X[x + 16 + 3 * a2 + j] * t[a1];
            }
            X[x + 3 + i] = e / tau;
        }
    }

    // DIE LEINE (mensch.fahrzeug.form#3): ein Werk, das an einem Pfahl liegt (`K.leine`: x, z, Länge — das Floß am Steg, der
    // Gleiter an seinem Pflock), trägt sie straff nur auf Zug: steht sein Schwerpunkt quer weiter als ihre Länge vom Pfahl, holt
    // sie ihn auf den Kreis zurück und nimmt das Tempo nach außen (die Leine dehnt sich nicht); lose wirkt sie nicht.
    _freiLeine(K) {
        const L = K.leine;
        const [dx, dz] = [K.p[0] - L.x, K.p[2] - L.z];
        const r = Math.hypot(dx, dz);
        if (!(r > L.l)) return;
        const [nx, nz] = [dx / r, dz / r];
        K.p[0] = L.x + nx * L.l;
        K.p[2] = L.z + nz * L.l;
        const vr = K.v[0] * nx + K.v[2] * nz;
        if (vr > 0) {
            K.v[0] -= vr * nx;
            K.v[2] -= vr * nz;
        }
    }

    // DAS RIGG EINES SEGLERS (mensch.fahrzeug.medium#3): das Gesetz liest den Plan (`segel`: das Tuch, der Mast, das Schwert;
    // `huelle`: die Stämme) — die Polare des Tuchs wie die des Flügels (`_flugPolare`: der Anstieg nach Helmbold 1942 aus der
    // Streckung, α₀ = −2 f/c der Wölbung, der Oswald-Faktor nach Raymer, c_d des einlagigen Tuchs FREI.flug.cdProfil, dazu
    // die Walze des Masts quer FREI.luft.cwWalzeQuer je Fläche des Tuchs), die des Schwerts (dieselben Gesetze, symmetrisch,
    // c_d FREI.segel.cdSchwert) und der Rumpf im Wasser: längs die Stirn B · T, quer die Seite L · T, je c_w der Fläche aus
    // ihrer Tiefe durch ihre Breite (`_freiLuftZahl`, Hoerner), T der Tiefgang nach Archimedes. Die Hebel im Rahmen des
    // Schwerpunkts (die Mitte der Hülle). Gemerkt je Plan. Leser: `_freiSegeln`, `_segelRumpf`, `_freiSegler`, `_segelZeigen`.
    _segelRigg(bp) {
        const M = this._segelRiggMerk || (this._segelRiggMerk = new WeakMap());
        if (M.has(bp)) return M.get(bp);
        const [g, H, F] = [bp.segel, bp.huelle, AnazhRealm.FREI];
        const rhoL = AnazhRealm._fahrSchrittGesetz().vc.FAHR.luft.rho;
        const rhoW = this._stoff("wasser").rho;
        const helm = (A) => (2 * Math.PI * A) / (2 + Math.sqrt(A * A + 4));
        const oswald = (A) => 1.78 * (1 - 0.045 * Math.pow(A, 0.68)) - 0.64;
        const cy = H.position.y;
        const [L, B] = [H.size.x, H.size.z];
        const T = H.masse / (rhoW * H.wasserlinie);
        const mastA = g.mast.d * (g.mast.kopf - g.mast.fuss);
        const R = {
            tuch: { S: g.flaeche, AR: g.streckung, a: helm(g.streckung), e: oswald(g.streckung), a0: -2 * g.woelbung, cd0: F.flug.cdProfil + (F.luft.cwWalzeQuer * mastA) / g.flaeche }, // prettier-ignore
            schwert: { S: g.schwert.flaeche, AR: g.schwert.streckung, a: helm(g.schwert.streckung), e: oswald(g.schwert.streckung), a0: 0, cd0: F.segel.cdSchwert }, // prettier-ignore
            rhoL,
            rhoW,
            mastX: g.mast.x,
            baum: g.baum,
            hals: g.mast.hals,
            kopf: g.mast.kopf,
            druckY: g.druck.y - cy,
            schwertX: g.schwert.x,
            schwertY: -g.schwert.tiefe - cy,
            schwertTief: 2 * g.schwert.tiefe, // das Schwert unter dem Boden der Stämme
            L,
            B,
            T,
            // ½ ρ_W c_w A des Rumpfs längs (die Stirn B · T) und quer (die Seite L · T)
            rumpfL: 0.5 * rhoW * this._freiLuftZahl(L, Math.sqrt(B * T)) * B * T,
            rumpfQ: 0.5 * rhoW * this._freiLuftZahl(B, Math.sqrt(L * T)) * L * T,
            bug: [L / 2, H.size.y, 0],
            farbe: g.farbe,
            woelbung: g.woelbung,
        };
        // DER KURS-SATZ (Lanchester 1907; Marchaj, Sailing Theory and Practice 1964): der kleinste Winkel des scheinbaren Winds
        // am Bug, unter dem ein Segler Fahrt hält, ist β_min = ε_A + ε_H — der Gleitwinkel des Tuchs (c_D ÷ c_L an der Schot,
        // trimRad) und der des Wassers (Widerstand des Rumpfs und des Schwerts ÷ Auftrieb des Schwerts, das Kleinste über die
        // Abdrift λ bis zum Abriss). Der Segler hält voll und bei um FREI.segel.zugabeRad darüber (`_freiSegler`).
        const C = [0, 0];
        this._segelBeiwerte(R.tuch, F.segel.trimRad, C);
        let epsH = Math.PI / 2;
        for (let l = 0.5; l <= 15; l += 0.5) {
            this._segelBeiwerte(R.schwert, (l * Math.PI) / 180, C);
            const q = 0.5 * rhoW * R.schwert.S;
            epsH = Math.min(epsH, Math.atan2(R.rumpfL + q * C[1], q * C[0]));
        }
        this._segelBeiwerte(R.tuch, F.segel.trimRad, C);
        R.epsA = Math.atan2(C[1], C[0]);
        R.epsH = epsH;
        R.betaMin = R.epsA + epsH;
        M.set(bp, R);
        return R;
    }

    // DIE BEIWERTE VON TUCH UND SCHWERT beim Anstellwinkel α (rad, `_segelRigg`): bis zum Abriss (FREI.flug.abrissRad) die
    // gerade c_L = a (|α| − α₀) mit dem Vorzeichen von α — das Tuch wölbt sich nach Lee, auf welcher Seite der Wind auch
    // einfällt —, unter dem Wölbungswinkel −α₀ killt es (die Wölbung trägt erst, wenn der Wind das Tuch füllt: c_L fällt
    // gerade auf 0), dazu c_D0 + c_L² ÷ (π e Λ); darüber die abgerissene Platte (Hoerner 1965, 3-16, wie `_flugBeiwerte`).
    // Rückgabe in `aus` [c_L, c_D].
    _segelBeiwerte(P, al, aus) {
        const b = Math.abs(al);
        if (b <= AnazhRealm.FREI.flug.abrissRad) {
            const voll = P.a0 < 0 ? Math.min(1, b / -P.a0) : 1;
            const cL = Math.sign(al) * P.a * (b - P.a0) * voll;
            aus[0] = cL;
            aus[1] = P.cd0 + (cL * cL) / (Math.PI * P.e * P.AR);
            return aus;
        }
        const cN = AnazhRealm.FREI.luft.cwPlatte * Math.sin(al);
        aus[0] = cN * Math.abs(Math.cos(al));
        aus[1] = P.cd0 + cN * Math.sin(al);
        return aus;
    }

    // DIE KRAFT AN EINER FLÄCHE (Tuch oder Schwert, im Teil-Schritt): u das Tempo des Körpers durch das Medium an ihr (in der
    // Ebene quer zu ihrer Spanne, der Achse o), s ihre Sehne (nach vorn), n ihre Normale in der Ebene; der Anstellwinkel
    // α = atan2(−u·n, u·s) wie am Flügel (`_freiFlug`), der Auftrieb q c_L quer zu u längs der Normalen, der Widerstand q c_D
    // gegen u; k = ½ ρ S ÷ m. Die Kraft je Masse wirkt am Hebel r (Welt) auf v und — durch die Welt-Trägheit — auf ω.
    _segelFlaeche(X, x, K, P, k, ux, uy, uz, sx, sy, sz, nx, ny, nz, rx, ry, rz, h) {
        const u2 = ux * ux + uy * uy + uz * uz;
        if (!(u2 > 1e-10)) return 0;
        const un = ux * nx + uy * ny + uz * nz;
        const al = Math.atan2(-un, ux * sx + uy * sy + uz * sz);
        const C = this._segelBeiwerte(P, al, this._segelAus || (this._segelAus = [0, 0]));
        const t = un / u2;
        const [lx, ly, lz] = [nx - t * ux, ny - t * uy, nz - t * uz];
        const ll = Math.sqrt(lx * lx + ly * ly + lz * lz);
        const u = Math.sqrt(u2);
        const kl = ll > 1e-9 ? (k * C[0] * u2) / ll : 0;
        const kd = k * C[1] * u;
        const fx = (kl * lx - kd * ux) * h;
        const fy = (kl * ly - kd * uy) * h;
        const fz = (kl * lz - kd * uz) * h;
        X[x] += fx;
        X[x + 1] += fy;
        X[x + 2] += fz;
        // das Moment r × F (je Masse · m) durch die Welt-Trägheit
        const [mx, my, mz] = [(ry * fz - rz * fy) * K.m, (rz * fx - rx * fz) * K.m, (rx * fy - ry * fx) * K.m];
        X[x + 3] += X[x + 28] * mx + X[x + 29] * my + X[x + 30] * mz;
        X[x + 4] += X[x + 31] * mx + X[x + 32] * my + X[x + 33] * mz;
        X[x + 5] += X[x + 34] * mx + X[x + 35] * my + X[x + 36] * mz;
        return al;
    }

    // DAS SEGEL IM TEIL-SCHRITT (medium#3, `_freiZiehen` statt des Widerstands der Quer-Fläche): das Tuch steht am Mast (die
    // Hoch-Achse o des Körpers), seine Sehne s = cos δ · Bug + sin δ · Seite um den Mast geschwenkt (δ: der Baum nach Lee).
    // DIE SCHOT des Seglers (`K.segler`): der Einfall des scheinbaren Winds β (aus u = v − Wind, quer zum Mast) minus den
    // Anstellwinkel der Schot FREI.segel.trimRad, im Rahmen der Schot [schotMinRad, schotMaxRad] — hart am Wind liegt der Baum
    // an seiner engsten Schot, das Tuch killt, wenn β kleiner wird; ohne Segler (am Pflock) weht das Tuch frei aus wie ein Wimpel
    // (δ = β, nur sein Widerstand). Die Kraft greift am Druckpunkt (der Schwerpunkt des Dreiecks, mit dem Baum geschwenkt) —
    // hoch über dem Schwerpunkt: sie krängt das Floß, Archimedes richtet es auf (`_freiAuftrieb`). DAS SCHWERT unter dem Boden
    // (Sehne längs des Bugs, Normale die Seite) trägt gegen die Abdrift — an der Strömung des Wassers am Schwert (v + ω × r −
    // Strömung), in die Tiefe sein Gegen-Moment. DER STEUER-RIEMEN: der Segler dreht das Floß um den Mast mit der Rate
    // `segler.gier` (`_freiSegler`); der Rest der Drehung (Krängen, Stampfen) bleibt der Kraft.
    _freiSegeln(X, x, K, nass, h) {
        const G = K.segel;
        const S = AnazhRealm.FREI.segel;
        const Z = K.segler;
        const [bx, by, bz] = [X[x + 16], X[x + 19], X[x + 22]];
        const [ox, oy, oz] = [X[x + 17], X[x + 20], X[x + 23]];
        const [lx, ly, lz] = [X[x + 18], X[x + 21], X[x + 24]];
        // die Luft: das Tempo durch sie, quer zum Mast; β der Einfall des scheinbaren Winds (von wo er kommt) zum Bug
        let [ux, uy, uz] = [X[x] - X[x + 41], X[x + 1], X[x + 2] - X[x + 42]];
        const uo = ux * ox + uy * oy + uz * oz;
        [ux, uy, uz] = [ux - uo * ox, uy - uo * oy, uz - uo * oz];
        const beta = Math.atan2(ux * lx + uy * ly + uz * lz, ux * bx + uy * by + uz * bz);
        const fahrt = Z && Z.segelt;
        const b = Math.abs(beta);
        const d = fahrt
            ? Math.sign(beta) * Math.min(S.schotMaxRad, Math.max(S.schotMinRad, b - S.trimRad))
            : Math.sign(beta) * Math.min(S.schotMaxRad, b);
        K.delta = d;
        const [c, s] = [Math.cos(d), Math.sin(d)];
        const [sx, sy, sz] = [c * bx + s * lx, c * by + s * ly, c * bz + s * lz];
        const [nx, ny, nz] = [-s * bx + c * lx, -s * by + c * ly, -s * bz + c * lz];
        // der Druckpunkt: ein Drittel des Baums hinter dem Mast, mit ihm geschwenkt; die Höhe der Schwerpunkt des Dreiecks
        const [px, pz] = [G.mastX - (G.baum / 3) * c, -(G.baum / 3) * s];
        const [rx, ry, rz] = [px * bx + G.druckY * ox + pz * lx, px * by + G.druckY * oy + pz * ly, px * bz + G.druckY * oz + pz * lz]; // prettier-ignore
        const kT = (0.5 * G.rhoL * G.tuch.S) / K.m;
        K.alphaTuch = this._segelFlaeche(X, x, K, G.tuch, kT, ux, uy, uz, sx, sy, sz, nx, ny, nz, rx, ry, rz, h);
        K.beta = beta;
        // das Schwert im Wasser: das Tempo am Schwert (v + ω × r) gegen die Strömung, quer zur Spanne
        if (nass > 0) {
            const [qx, qy, qz] = [G.schwertX * bx + G.schwertY * ox, G.schwertX * by + G.schwertY * oy, G.schwertX * bz + G.schwertY * oz]; // prettier-ignore
            const [wx, wy, wz] = [X[x + 3], X[x + 4], X[x + 5]];
            let [vx, vy, vz] = [X[x] + wy * qz - wz * qy - X[x + 47], X[x + 1] + wz * qx - wx * qz, X[x + 2] + wx * qy - wy * qx - X[x + 48]]; // prettier-ignore
            const vo = vx * ox + vy * oy + vz * oz;
            [vx, vy, vz] = [vx - vo * ox, vy - vo * oy, vz - vo * oz];
            // das Schwert steckt so tief, wie das Wasser unter dem Floß es lässt (`segler.schwert`, `_freiSegler`)
            const kS = (0.5 * G.rhoW * G.schwert.S * (fahrt ? Z.schwert : 1)) / K.m;
            K.abdrift = this._segelFlaeche(X, x, K, G.schwert, kS, vx, vy, vz, bx, by, bz, lx, ly, lz, qx, qy, qz, h);
        }
        // der Steuer-Riemen: die Drehung um den Mast auf die Rate des Seglers
        if (fahrt && Number.isFinite(Z.gier)) {
            const wo = X[x + 3] * ox + X[x + 4] * oy + X[x + 5] * oz;
            X[x + 3] += (Z.gier - wo) * ox;
            X[x + 4] += (Z.gier - wo) * oy;
            X[x + 5] += (Z.gier - wo) * oz;
        }
    }

    // DER RUMPF IM WASSER (medium#3, `_freiAuftrieb` für den Segler): der Widerstand gegen das Tempo durch das Wasser je Achse
    // des Körpers — längs die Stirn, quer die Seite (`_segelRigg`: ½ ρ c_w A), hoch die Fläche des Bodens wie jeder Körper (46,
    // mit dem eingetauchten Anteil f) — implizit je Achse mit dem Betrag |u|. Ein Floß gleitet längs, quer hält es sich.
    _segelRumpf(X, x, K, f, h) {
        const G = K.segel;
        const [ux, uy, uz] = [X[x] - X[x + 47], X[x + 1], X[x + 2] - X[x + 48]];
        const u = Math.sqrt(ux * ux + uy * uy + uz * uz);
        if (u > 1e-9) {
            const [bx, by, bz] = [X[x + 16], X[x + 19], X[x + 22]];
            const [ox, oy, oz] = [X[x + 17], X[x + 20], X[x + 23]];
            const [lx, ly, lz] = [X[x + 18], X[x + 21], X[x + 24]];
            const ul = (ux * bx + uy * by + uz * bz) / (1 + (G.rumpfL / K.m) * u * h);
            const uq = (ux * lx + uy * ly + uz * lz) / (1 + (G.rumpfQ / K.m) * u * h);
            const uh = (ux * ox + uy * oy + uz * oz) / (1 + f * X[x + 46] * u * h);
            X[x] = X[x + 47] + ul * bx + uh * ox + uq * lx;
            X[x + 1] = ul * by + uh * oy + uq * ly;
            X[x + 2] = X[x + 48] + ul * bz + uh * oz + uq * lz;
        }
        const wm = Math.sqrt(X[x + 3] * X[x + 3] + X[x + 4] * X[x + 4] + X[x + 5] * X[x + 5]);
        if (wm > 1e-9) {
            const d = 1 / (1 + f * X[x + 49] * wm * h);
            X[x + 3] *= d;
            X[x + 4] *= d;
            X[x + 5] *= d;
        }
    }

    // DER SEGLER (mensch.fahrzeug.medium#3) je Schritt: er fährt vom Pflock (`segler.pflock`) gegen den Wind hinaus zum Ziel
    // FREI.segel.ausM in Luv und kehrt nach ausS zurück. Liegt das Ziel weiter als seine Höhe am Wind θ vom Wind (`hoeheRad`;
    // gemessen: die halbe Wende), steuert er es direkt an; sonst KREUZT er: er hält den scheinbaren Wind am Bug auf
    // β* = β_min des Kurs-Satzes (`_segelRigg`) + zugabeRad, mindestens schotMinRad + trimRad („voll und bei“), auf dem Bug σ, und WENDET, wenn das Ziel
    // auf der Anlieger-Linie des anderen Bugs liegt, nach schlagS, oder wenn vor ihm (fluchtL Längen) das Wasser das Floß nicht
    // trägt. Die Drehung des Riemens ω = Fehler ÷ steuerS, höchstens die Fahrt ÷ (wendeKreisL · L), stehend skullRads.
    // DIE MASSE AUS DER KRAFT (die EINE Zeile der Sprosse, `_seglerSprosse`): DIE WENDE — je Schlag ab einS nach der Wende, solange
    // er voll und bei liegt, die mittlere Fahrt durch das Wasser (v − Strömung) gegen den wahren Wind; die Wende ist θ̄₊ + θ̄₋,
    // die Winkel am Wind beider Bugs aus je ≥ 2 Schlägen (je ≥ messS gemessen, `_seglerSchlag`). DIE HÖHE AM WIND — der Weg durch das Wasser gegen den wahren Wind
    // (∫ (v − Strömung) · ŵ dt) über alle Kreuz-Schläge hinaus. DIE ROLLPERIODE — die Krängung φ (die Seiten-Achse gegen die
    // Waagrechte) um ihr gleitendes Mittel, die Zeit zwischen den Aufwärts-Nulldurchgängen (Ausschlag ≥ rollMinRad), gegen die
    // Formel T = 2π k ÷ √(g · GM): k = √(I_Roll ÷ m) der Hülle, GM = KB + BM − KG (T/2 + B²/12T − hy, die Kiste der Stämme),
    // g die Schwere der Welt.
    _freiSegler(K, dt) {
        const Z = K.segler;
        const S = AnazhRealm.FREI.segel;
        this._seglerRolle(K, dt);
        if (!Z || !Z.segelt) return;
        const uhr = this.state.spielZeit;
        const w = K.wind || [0, 0, 0, 0, 0];
        const wm = Math.hypot(w[3], w[4]);
        if (!(wm > 1e-3)) return;
        const [fx, fz] = [-w[3] / wm, -w[4] / wm]; // woher der wahre Wind kommt
        const R = K.R;
        const [bx, bz] = [R[0], R[6]];
        const bl = Math.hypot(bx, bz) || 1;
        const ang = (ax, az, cx, cz) => Math.atan2(az * cx - ax * cz, ax * cx + az * cz);
        const heim = uhr - Z.los > S.ausS || wm > S.windMaxMs; // Starkwind: zurück an den Pflock
        const ziel = heim ? Z.pflock : Z.luv;
        const [tx, tz] = [ziel.x - K.p[0], ziel.z - K.p[2]];
        const td = Math.hypot(tx, tz);
        // angekommen: am Pflock die Leine fest, das Segel weht aus (`_freiSegeln` ohne Fahrt); am Ziel in Luv kehrt er um
        if (heim && td < Z.pflock.l + S.anlegM) {
            K.leine = { x: Z.pflock.x, z: Z.pflock.z, y: Z.pflock.y, l: Math.max(Z.pflock.l, td) };
            Z.segelt = false;
            Z.seit = uhr;
            this._seglerSchlag(K, Z, null);
            return;
        }
        if (!heim && td < S.anlegM * 4) Z.los = uhr - S.ausS - 1;
        // DAS SCHWERT IM FLACHEN: die Bolina der Jangada ist in der Höhe verstellbar — der Segler zieht sie so weit, dass unter
        // ihr luftM bleiben (der Anteil der Fläche, `_freiSegeln`); das Floß selbst braucht den Tiefgang und luftM
        const tief = (x, z) => {
            const g = this._terrainMacroSurfaceY(x, z);
            return this._koerperWasser(x, z, g) - g;
        };
        Z.schwert = Math.max(0, Math.min(1, (tief(K.p[0], K.p[2]) - K.segel.T - S.luftM) / K.segel.schwertTief));
        const [uwx, uwz] = [K.v[0] - (K.wasser ? K.wasser[4] : 0), K.v[2] - (K.wasser ? K.wasser[5] : 0)];
        const fahrt = Math.hypot(uwx, uwz);
        const ht = ang(fx, fz, tx, tz);
        const theta = Z.hoehe || S.hoeheRad;
        const betaS = Math.max(S.schotMinRad + S.trimRad, K.segel.betaMin + S.zugabeRad);
        let fehler;
        const kreuz = Math.abs(ht) < theta + (Z.kreuzt ? S.huelseRad : 0);
        Z.kreuzt = kreuz;
        if (kreuz) {
            // das Wasser vor dem Bug: trägt es das Floß nicht, wendet er
            const vor = S.fluchtL * K.segel.L;
            const [qx, qz] = [K.p[0] + (bx / bl) * vor, K.p[2] + (bz / bl) * vor];
            const flach = !(tief(qx, qz) > K.segel.T + S.luftM);
            const schlag = uhr - Z.schlag.t0;
            if (!Z.sigma) Z.sigma = ht >= 0 ? 1 : -1;
            else if (
                schlag > S.schlagS[0] &&
                (Z.sigma * ht <= -(theta - S.huelseRad) || schlag > S.schlagS[1] || flach)
            )
                this._seglerSchlag(K, Z, -Z.sigma);
            fehler = -(K.beta - Z.sigma * betaS);
            if (Math.abs(fehler) > Math.PI) fehler -= Math.sign(fehler) * 2 * Math.PI;
            // die Fahrt des Schlags: voll und bei, ab einS nach der Wende, im Wind, in dem er ablegt (windMinMs) — dazu der
            // wahre Wind (woher, wie stark) über dieselbe Zeit, gegen den die Bahn des Schlags steht
            if (schlag > S.einS && Math.abs(fehler) < S.ruhigRad && wm >= S.windMinMs) {
                const A = Z.schlag;
                A.x += uwx * dt;
                A.z += uwz * dt;
                A.wx += fx * dt;
                A.wz += fz * dt;
                A.wm += wm * dt;
                A.n += dt;
            }
            if (!heim) Z.luvM = (Z.luvM || 0) + (uwx * fx + uwz * fz) * dt;
        } else fehler = ang(bx / bl, bz / bl, tx / td, tz / td);
        const max = Math.max(S.skullRads, fahrt / (S.wendeKreisL * K.segel.L));
        Z.gier = Math.max(-max, Math.min(max, fehler / S.steuerS));
        Z.fahrtMs = fahrt;
        if (uhr - (Z.gemeldet || -Infinity) >= 1) this._seglerSprosse(K);
    }

    // DIE WENDE (`_freiSegler`): der Schlag, der endet, gibt seine Bahn (die mittlere Fahrt durch das Wasser, ab messS gemessen)
    // gegen den mittleren wahren Wind derselben Zeit — den Winkel θ am Wind auf seinem Bug σ. Das Floß sammelt sie SELBST, wann
    // immer es segelt (`_seglerSchlaege`, je Anleger und Bug die laufenden Summen von θ, θ² und Wind: ein Schlag kostet drei
    // Zahlen, nie eine Liste); die Wende ist θ̄₊ + θ̄₋ — der Winkel, um den der Bug zwischen den Bahnen beider Bugs dreht (ein
    // Wind, der während der Fahrt dreht, verschiebt beide Bahnen, nie die Wende). Dann der neue Bug σ.
    _seglerSchlag(K, Z, sigma) {
        const S = AnazhRealm.FREI.segel;
        const A = Z.schlag;
        if (A && A.n >= S.messS && Z.sigma && Z.schluessel) {
            const b = Math.hypot(A.x, A.z);
            const w = Math.hypot(A.wx, A.wz);
            if (b > 1e-9 && w > 1e-9) {
                const th = Math.acos(Math.max(-1, Math.min(1, (A.x * A.wx + A.z * A.wz) / (b * w))));
                const SB = this._wirtSammler("_seglerSchlaege", () => new Map()); // der Nerv überlebt den Ort-Wechsel
                const B = SB.get(Z.schluessel) || { 1: { n: 0, s: 0, q: 0, w: 0 }, "-1": { n: 0, s: 0, q: 0, w: 0 } };
                SB.set(Z.schluessel, B);
                const T = B[Z.sigma];
                T.n++;
                T.s += th;
                T.q += th * th;
                T.w += A.wm / A.n;
                if (B[1].n && B[-1].n) Z.hoehe = (B[1].s / B[1].n + B[-1].s / B[-1].n) / 2;
                this._seglerSprosse(K);
            }
        }
        Z.sigma = sigma;
        Z.schlag = { t0: this.state.spielZeit, x: 0, z: 0, wx: 0, wz: 0, wm: 0, n: 0 };
    }

    // DIE ROLLPERIODE (`_freiSegler`): die Krängung φ = asin(Seiten-Achse · ŷ) um ihr gleitendes Mittel (über rollMittelT
    // Perioden der Formel), je Aufwärts-Nulldurchgang mit Ausschlag ≥ rollMinRad seit dem letzten die Zeit dazwischen; die
    // Periode ist das Mittel der letzten rollZyklen — gemessen nur rollFenster Perioden nach dem Stoß des Rollversuchs am
    // Pflock (`_seglerLos`); unter Segel krängen Böe und Ruder das Floß erzwungen, das ist keine Eigenperiode.
    _seglerRolle(K, dt) {
        const Z = K.segler;
        if (!Z) return;
        const S = AnazhRealm.FREI.segel;
        const G = K.segel;
        if (!Z.formel) {
            const g = Math.abs(this.state.gravity);
            const T = K.m / (G.rhoW * (G.L * G.B));
            const GM = T / 2 + (G.B * G.B) / (12 * T) - K.hy;
            const k = Math.sqrt(1 / (K.invI[0] * K.m));
            Z.formel = { T: (2 * Math.PI * k) / Math.sqrt(g * GM), GM, k, tiefgang: T };
        }
        const phi = Math.asin(Math.max(-1, Math.min(1, K.R[5])));
        const R = Z.rolle || (Z.rolle = { mittel: phi, vor: 0, t: 0, hub: 0, ab: null, zyklen: [], hube: [] });
        // der Rollversuch misst die FREIE Schwingung nach dem Stoß (`_seglerLos`): rollFenster Perioden der Formel lang, danach
        // krängen Böe und Ruder das Floß langsam (Sekunden) und ihre Nulldurchgänge sind keine Rollperiode
        if (R.t > S.rollFenster * Z.formel.T) return;
        R.t += dt;
        R.mittel += ((phi - R.mittel) * dt) / (S.rollMittelT * Z.formel.T);
        const d = phi - R.mittel;
        R.hub = Math.max(R.hub, Math.abs(d));
        if (R.vor < 0 && d >= 0) {
            if (R.ab !== null && R.hub >= S.rollMinRad) {
                R.zyklen.push(R.t - R.ab);
                R.hube.push(R.hub);
                if (R.zyklen.length > S.rollZyklen) (R.zyklen.shift(), R.hube.shift());
                if (R.zyklen.length === S.rollZyklen) {
                    // DER ABKLINGVERSUCH (ITTC 7.5-02-07-04.5, Roll Decay): die Schwingung klingt je Zyklus um das logarithmische
                    // Dekrement δ = ln(Aₖ/Aₖ₊₁) ab, ζ = δ/√(4π² + δ²); die gemessene Periode ist die GEDÄMPFTE (Segel und Wasser
                    // dämpfen), die Eigenperiode der Formel ist T_d·√(1 − ζ²)
                    let dl = 0;
                    for (let i = 1; i < R.hube.length; i++) dl += Math.log(R.hube[i - 1] / R.hube[i]);
                    const delta = Math.max(0, dl / (R.hube.length - 1));
                    const Td = R.zyklen.reduce((a, b) => a + b, 0) / S.rollZyklen;
                    Z.rollZeta = delta / Math.sqrt(4 * Math.PI * Math.PI + delta * delta);
                    Z.rollTd = Td;
                    Z.rollT = Td * Math.sqrt(1 - Z.rollZeta * Z.rollZeta);
                }
            }
            R.ab = R.t;
            R.hub = 0;
        }
        R.vor = d;
    }

    // DIE EINE ZEILE DER SPROSSE (mensch.fahrzeug.medium#3: „Wende 80–100°, Höhe gegen den Wind > 0; Rollperiode ± 15 %“): der
    // Segler nennt seine Maße aus der Kraft (`_freiSegler`) mit den Wörtern des Buchs (punkte.cjs worte): die Wende im Band
    // FREI.segel.wende, die Höhe am Wind (m gegen den wahren Wind) > 0 (streng), die Abweichung der Rollperiode von der Formel in % ≤
    // rollTol. Die Zeile SCHWEIGT, bis auf beiden Bugen zwei Schläge liegen (`_seglerSchlag`: zwei, die kleinste Zahl, deren
    // Mittel eine Streuung hat) — vorher gibt es keine Wende zu nennen, nur keine.
    _seglerSprosse(K) {
        const Z = K.segler;
        const S = AnazhRealm.FREI.segel;
        Z.gemeldet = this.state.spielZeit;
        const B = this._seglerSchlaege && this._seglerSchlaege.get(Z.schluessel);
        if (!B || B[1].n < 2 || B[-1].n < 2) return;
        const grad = (T) => (180 / Math.PI) * (T.s / T.n);
        const streu = (T) => (180 / Math.PI) * Math.sqrt(Math.max(0, T.q / T.n - (T.s / T.n) ** 2));
        const W = grad(B[1]) + grad(B[-1]);
        const abw = Z.rollT && Z.formel ? 100 * Math.abs(Z.rollT / Z.formel.T - 1) : NaN;
        const bug = (T) => ({ schlaege: T.n, theta_grad: +grad(T).toFixed(1), streu_grad: +streu(T).toFixed(1), wind_ms: +(T.w / T.n).toFixed(2) }); // prettier-ignore
        this._sprosse("mensch.fahrzeug.medium", 3, [
            { wort: "wende_min_grad", wert: W, richtung: "≥", soll: S.wende[0], einheit: "°" },
            { wort: "wende_max_grad", wert: W, richtung: "≤", soll: S.wende[1], einheit: "°" },
            { wort: "hoehe_wind", wert: Number.isFinite(Z.luvM) ? Z.luvM : NaN, richtung: ">", soll: 0, einheit: "zahl" },
            { wort: "rollperiode_abw_pct", wert: abw, richtung: "≤", soll: 100 * S.rollTol, einheit: "%" },
        ], Z.schluessel, { werk: K.e.type, roll_s: Z.rollT ? +Z.rollT.toFixed(3) : null, roll_gedaempft_s: Z.rollTd ? +Z.rollTd.toFixed(3) : null, roll_zeta: Z.rollZeta != null ? +Z.rollZeta.toFixed(3) : null, formel_s: Z.formel ? +Z.formel.T.toFixed(3) : null, GM_m: Z.formel ? +Z.formel.GM.toFixed(2) : null, k_m: Z.formel ? +Z.formel.k.toFixed(3) : null, fahrt_ms: +(Z.fahrtMs || 0).toFixed(2), wind_ms: K.wind ? +Math.hypot(K.wind[3], K.wind[4]).toFixed(2) : null, bug_plus: bug(B[1]), bug_minus: bug(B[-1]), x: Math.round(K.p[0]), z: Math.round(K.p[2]) }); // prettier-ignore
    }

    // DER SEGLER LEGT AB (`_anlegerTakt`, nach FREI.segel.rastS am Pflock, wenn der Wind weht). ZUERST SPRINGT ER AN BORD:
    // seglerKg mit sprungMs abwärts an der Kante des Floßes (die halbe Breite neben der Mitte) — der Stoß krängt das Floß, es
    // rollt an der Leine mit killendem Segel frei aus: der Rollversuch der Schiffbauer (IMO IS Code 2008, Teil B, Anlage 1: das
    // Schiff liegt still vertäut, wird zum Rollen gebracht, die Periode der freien Schwingung gemessen, `_seglerRolle`). Nach
    // rollFenster Perioden der Formel die Leine los, das Ziel FREI.segel.ausM gegen den wahren Wind vom Pflock, der Bug σ zum Ziel.
    _seglerLos(K) {
        const Z = K && K.segler;
        if (!Z || Z.segelt) return false;
        const S = AnazhRealm.FREI.segel;
        const w = this._windAt(K.p[0], K.p[2], this.state._simZeit, this._freiWindAus || (this._freiWindAus = {}));
        if (!(w.ms >= S.windMinMs) || w.ms > S.windMaxMs) {
            Z.seit = this.state.spielZeit - S.rastS + 10; // in 10 s fragt er den Wind wieder
            return false;
        }
        if (Z.rollversuch == null) {
            Z.rollversuch = this.state.spielZeit;
            Z.rolle = null;
            this._freiWecken(K);
            // der Stoß J = m v (abwärts, −ŷ) am Hebel r = ½ B längs der Seiten-Achse: Δv = J ÷ m, Δω = I_w⁻¹ (r × J)
            const J = S.seglerKg * S.sprungMs;
            const r = K.segel.B / 2;
            const [rx, ry, rz] = [K.R[2] * r, K.R[5] * r, K.R[8] * r];
            const [mx, my, mz] = [ry * 0 - rz * -J, rz * 0 - rx * 0, rx * -J - ry * 0];
            K.v[1] -= J * K.invM;
            for (let i = 0; i < 3; i++) K.w[i] += K.Iw[3 * i] * mx + K.Iw[3 * i + 1] * my + K.Iw[3 * i + 2] * mz;
            return false;
        }
        if (!Z.formel || this.state.spielZeit - Z.rollversuch < S.rollFenster * Z.formel.T) return false;
        Z.luv = { x: Z.pflock.x - w.x * S.ausM, z: Z.pflock.z - w.z * S.ausM };
        Z.segelt = true;
        Z.los = this.state.spielZeit;
        Z.sigma = 0;
        Z.kreuzt = false;
        Z.schlag = { t0: Z.los, x: 0, z: 0, wx: 0, wz: 0, wm: 0, n: 0 };
        Z.schwert = 1;
        K.leine = null;
        this._freiWecken(K);
        return true;
    }

    // DAS RIGG IM BILD (`_freiZeigen` daneben): das Tuch (ein Dreieck Hals–Kopf–Schothorn mit dem Bauch der Wölbung nach Lee) und
    // der Baum, um den Mast um δ geschwenkt (`K.delta`, die Schot von `_freiSegeln`), in der Welt-Matrix des Werks; am Pflock die
    // Leine vom Pfahl zum Bug. DAS TUCH DES FLÜGELS (`K.tuch`, form#3): das gewölbte Netz des Plans, fest in der Lage des Werks;
    // die Leine vom Pflock zum Gestell (`tuch.bug`). Je Werk EIN Netz in der Szene (`_segelNetze`), es geht mit dem Werk
    // (`_segelAufraeumen`).
    _segelZeigen(K) {
        const sc = this.state.scene;
        if (!sc) return;
        const G = K.segel || K.tuch;
        const N = this._segelNetze || (this._segelNetze = new Map());
        let n = N.get(K.e);
        if (!n) {
            const tuch = new THREE.MeshStandardNodeMaterial({ roughness: 0.92, metalness: 0, side: THREE.DoubleSide });
            tuch.color.setHex(G.farbe);
            tuch.name = "segel-tuch";
            this._leuchtStoff(tuch, null);
            const holz = new THREE.MeshStandardNodeMaterial({ roughness: 0.85, metalness: 0 });
            holz.name = "segel-holz";
            holz.color.setHex(0x6e5236);
            this._leuchtStoff(holz, null);
            const geo = new THREE.BufferGeometry();
            const rigg = new THREE.Group();
            if (K.segel) {
                // DER BAUCH IM WIND: je Höhe y die Sehne vom Mast zum Achterliek (Kopf → Schothorn), das Tuch auf ihr der Bogen
                // der Wölbung des Riggs (`woelbung`, dieselbe Zahl wie die Polare des Tuchs: f/c 1/10, Marchaj 1979) mit dem
                // Bauch 40 % der Sehne hinter dem Mast (Practical Sailor, „Draft Stripes“: Wölbung 1 : 10, Bauch bei 40 %) — die
                // Skelettlinie der NACA-Profile aus zwei Parabeln (Jacobs 1933), nach Lee (−z; die Schot spiegelt ihn mit dem Bug)
                const [y0, y1, b] = [G.hals, G.kopf, G.baum];
                const [J, I, p] = [8, 8, 0.4];
                const bogen = (x) =>
                    x < p ? (2 * p * x - x * x) / (p * p) : (1 - 2 * p + 2 * p * x - x * x) / ((1 - p) * (1 - p));
                const P = [];
                const ix = [];
                for (let j = 0; j <= J; j++) {
                    const y = y0 + ((y1 - y0) * j) / J;
                    const c = (b * (y1 - y)) / (y1 - y0);
                    for (let i = 0; i <= I; i++) P.push((-c * i) / I, y, -G.woelbung * c * bogen(i / I));
                }
                for (let j = 0; j < J; j++)
                    for (let i = 0; i < I; i++) {
                        const a = j * (I + 1) + i;
                        ix.push(a, a + 1, a + I + 1, a + 1, a + I + 2, a + I + 1);
                    }
                geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
                geo.setIndex(ix);
                const baum = new THREE.Mesh(new THREE.BoxGeometry(b, 0.08, 0.08), holz);
                baum.position.set(-b / 2, y0, 0);
                baum.castShadow = true;
                rigg.add(baum);
            } else {
                geo.setAttribute("position", new THREE.Float32BufferAttribute(G.pos, 3));
                geo.setIndex(G.idx);
            }
            geo.computeVertexNormals();
            const segel = new THREE.Mesh(geo, tuch);
            rigg.add(segel);
            rigg.matrixAutoUpdate = false;
            segel.castShadow = true;
            const leine = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 5), holz);
            leine.matrixAutoUpdate = false;
            rigg.name = "segel-rigg";
            leine.name = "segel-leine";
            sc.add(rigg, leine);
            n = { rigg, leine, geo, tuch, holz };
            N.set(K.e, n);
        }
        const W = this._werkWeltMatrix(K.e);
        const d = K.delta || 0;
        const T = (this._segelTmp || (this._segelTmp = new THREE.Matrix4())).makeRotationY(-d);
        T.setPosition(K.segel ? G.mastX : 0, 0, 0);
        if (d < 0) T.multiply(this._segelSpiegel || (this._segelSpiegel = new THREE.Matrix4().makeScale(1, 1, -1)));
        n.rigg.matrix.multiplyMatrices(W, T);
        n.rigg.matrixWorldNeedsUpdate = true;
        const L = K.leine;
        n.leine.visible = !!(L && Number.isFinite(L.y));
        if (n.leine.visible) {
            const a = (this._segelA || (this._segelA = new THREE.Vector3())).set(...G.bug).applyMatrix4(W);
            const p = (this._segelB || (this._segelB = new THREE.Vector3())).set(L.x, L.y, L.z);
            const r = a.clone().sub(p);
            const l = r.length();
            const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), r.divideScalar(l || 1));
            n.leine.matrix.compose(a.add(p).multiplyScalar(0.5), q, new THREE.Vector3(1, l, 1));
            n.leine.matrixWorldNeedsUpdate = true;
        }
    }
    // das Rigg eines Werks, das den Takt verließ (`removeArchitecture`): aus der Szene, seine Geometrie und Stoffe frei
    _segelAufraeumen(B) {
        for (const [e, n] of this._segelNetze) {
            if (B.has(e)) continue;
            if (this.state.scene) this.state.scene.remove(n.rigg, n.leine);
            n.geo.dispose();
            n.tuch.dispose();
            n.holz.dispose();
            this._segelNetze.delete(e);
        }
    }

    // DER FALL KOMMT ZUR RUHE (same.physik.koerper S1, das Soll der Station k2-same.js: Ruhe ≤ 2 s, Zittern ≤ 1 cm, Spalt zum
    // Boden im Bild ≤ 5 cm): ein Körper, der flog und auf dem Grund des Gesetzes einschläft, nennt seine Sprosse (`_sprosse`, der
    // EINE Melder) — mit den Zahlen, die der Löser in diesem Augenblick kennt: die Sekunden vom ersten Aufsetzen bis zum Schlaf
    // (`liegt`), der Radius der Ruhe-Kugel seiner Mitte (Jolt `Sphere::EncapsulatePoint`, `_freiRuhig`: das Zittern der Ruhe,
    // binnen der er schlief; Jolt PhysicsSettings: mTimeBeforeSleep 0,5 s × mPointVelocitySleepThreshold 0,03 m/s / 2 = 0,75 cm) und der Spalt seines tiefsten Punkts zum GEZEICHNETEN Boden (`_bodenSichtAt`, schwebt + / steckt −:
    // der Betrag; der Grund des Gesetzes und das Bild sind zwei Bücher — einmal je Schlaf gelesen). Liegt er auf einem Bau oder
    // einem Körper (sein tiefster Punkt > 10 cm über der Ebene des Grunds), ist es nicht der Fall der Sprosse: er schweigt. Ebenso,
    // wo unter keinem seiner Punkte ein Boden gezeichnet ist (fern vom Bild: der Gleiter am Hang 600 m vom Ort setzt sich nach
    // seiner Geburt) — das Bild, gegen das der Spalt misst, steht dort nicht (bis form#3 riss die Sprosse an „spalt_cm ohne Zahl").
    // Ein Flügel (`K.flug`) fällt nicht: am Grund hält ihn der Wind an seiner Fläche (13,6 m² gegen 20 kg), er ruht erst, wenn die
    // Böe ruht — seine Landung misst sein eigenes Gesetz (`_freiFliegt`, form#3); die Station fällt ein Fass aus 4 m (k2-same S1).
    _freiSprosse(K) {
        if (K.flug) return;
        const pw = K.pw;
        const eb = K.ebene;
        let grund = Infinity;
        let spalt = Infinity;
        for (let i = 0, j = 0; i < pw.length; i += 3, j += 4) {
            if (eb[j] === eb[j]) grund = Math.min(grund, pw[i + 1] - eb[j]);
            const b = typeof this._bodenSichtAt === "function" ? this._bodenSichtAt(pw[i], pw[i + 2]) : NaN;
            if (Number.isFinite(b)) spalt = Math.min(spalt, pw[i + 1] - b);
        }
        if (!(grund <= 0.1) || !(spalt < Infinity)) return;
        // der Ort der Zeile ist die Bestands-Kachel, in der der Körper liegt (bis hier ohne Ort: die Ort-Zeile sah nie drei Orte)
        this._sprosse(
            "same.physik.koerper",
            1,
            [
                { wort: "ruhe_s", wert: K.liegt, richtung: "≤", soll: 2 },
                { wort: "zittern_cm", wert: 100 * K.kugel[3], richtung: "≤", soll: 1 },
                { wort: "spalt_cm", wert: 100 * Math.abs(spalt), richtung: "≤", soll: 5 },
            ],
            this._bestandKey(pw[0], pw[2])
        );
    }

    // EIN KONTAKT in den Puffer (`_freiG`, je Kontakt FREI_KONTAKT Zahlen, er wächst und lebt weiter): Körper a (wach, sein Platz im
    // Körper-Puffer), Gegner b (null: Welt; ein schlafender Gegner und die Box eines Baus halten still wie die Welt), Punkt, Normale
    // (aus b heraus zu a hin), Tiefe, μ, Schlüssel des Warmstarts.
    _freiKontakt(n, a, b, x, y, z, nx, ny, nz, tiefe, mu, key) {
        const CS = AnazhRealm.FREI_KONTAKT;
        this._freiPlatz(n + 1);
        const G = this._freiG;
        const c = n * CS;
        const bw = !!b && !b.schlaf;
        G[c] = nx;
        G[c + 1] = ny;
        G[c + 2] = nz;
        G[c + 55] = mu;
        G[c + 58] = a.slot;
        G[c + 59] = bw ? b.slot : -1;
        G[c + 65] = x - a.p[0];
        G[c + 66] = y - a.p[1];
        G[c + 67] = z - a.p[2];
        G[c + 71] = b ? x - b.p[0] : 0;
        G[c + 72] = b ? y - b.p[1] : 0;
        G[c + 73] = b ? z - b.p[2] : 0;
        G[c + 74] = key;
        G[c + 75] = tiefe;
        G[c + 76] = this._freiStossJetzt[0];
        G[c + 77] = this._freiStossJetzt[1];
        if (!b || b.statisch) a.welt = true;
        return n + 1;
    }

    // DER KONTAKT BEREIT (einmal je Schritt, im Puffer ab c): Tangenten zur Normalen, je Richtung d die Jacobi-Zeile (d, r_a×d,
    // I_a⁻¹(r_a×d), r_b×d, I_b⁻¹(r_b×d)) und ihre wirksame Masse, die Anker im Rahmen ihres Körpers (sie drehen mit ihm), die
    // Trennung am Beginn (−Tiefe), das Tempo längs der Normalen vor jedem Stoß (der Prall liest es), die Feder (`_freiWeich`: der
    // starre Gegner mit doppelter Hertz), die inversen Massen und der Warmstart des vorigen Schritts (`alt`, nach Schlüssel).
    _freiKontaktBereit(c, X, weich, alt) {
        const G = this._freiG;
        const a = G[c + 58] | 0;
        const b = G[c + 59] | 0;
        const n0 = G[c];
        const n1 = G[c + 1];
        const n2 = G[c + 2];
        const quer = Math.abs(n0) > 0.57;
        const tl = Math.sqrt(quer ? n0 * n0 + n1 * n1 : n1 * n1 + n2 * n2);
        const t0 = quer ? n1 / tl : 0;
        const t1 = quer ? -n0 / tl : n2 / tl;
        const t2 = quer ? 0 : -n1 / tl;
        G[c + 15] = t0;
        G[c + 16] = t1;
        G[c + 17] = t2;
        G[c + 30] = n1 * t2 - n2 * t1;
        G[c + 31] = n2 * t0 - n0 * t2;
        G[c + 32] = n0 * t1 - n1 * t0;
        for (let d = 0, o = c; d < 3; d++, o += 15) {
            let k = 0;
            for (let seite = 0; seite < 2; seite++) {
                const K = seite ? b : a;
                const q = o + 3 + seite * 6;
                if (K < 0) {
                    G[q] = G[q + 1] = G[q + 2] = G[q + 3] = G[q + 4] = G[q + 5] = 0;
                    continue;
                }
                const r = c + (seite ? 71 : 65);
                const x = G[r + 1] * G[o + 2] - G[r + 2] * G[o + 1];
                const y = G[r + 2] * G[o] - G[r] * G[o + 2];
                const z = G[r] * G[o + 1] - G[r + 1] * G[o];
                const I = K + 28;
                G[q] = x;
                G[q + 1] = y;
                G[q + 2] = z;
                G[q + 3] = X[I] * x + X[I + 1] * y + X[I + 2] * z;
                G[q + 4] = X[I + 3] * x + X[I + 4] * y + X[I + 5] * z;
                G[q + 5] = X[I + 6] * x + X[I + 7] * y + X[I + 8] * z;
                k += X[K + 27] + x * G[q + 3] + y * G[q + 4] + z * G[q + 5];
            }
            G[c + 45 + d] = 1 / k;
        }
        // die Anker im Rahmen: Rᵀ · r
        for (let seite = 0; seite < 2; seite++) {
            const K = seite ? b : a;
            if (K < 0) continue;
            const r = c + (seite ? 71 : 65);
            const L = c + (seite ? 68 : 62);
            const R = K + 16;
            G[L] = X[R] * G[r] + X[R + 3] * G[r + 1] + X[R + 6] * G[r + 2];
            G[L + 1] = X[R + 1] * G[r] + X[R + 4] * G[r + 1] + X[R + 7] * G[r + 2];
            G[L + 2] = X[R + 2] * G[r] + X[R + 5] * G[r + 1] + X[R + 8] * G[r + 2];
        }
        // DIE KUGEL ROLLT UNTER IHREM ANKER WEG: ihr Kontakt liegt je Teil-Schritt bei der Mitte minus r längs der Normalen,
        // nie am mitgedrehten Punkt ihrer Fläche (der Ball rollt 10 m/s: 1,5 rad je Schritt, der mitgedrehte Fuss stiege
        // 10 cm) — die Trennung folgt der Mitte allein (die Anker 0; die Jacobi-Zeilen oben tragen den Hebel des Beginns)
        for (let seite = 0; seite < 2; seite++) {
            const K = seite ? b : a;
            if (K < 0 || !X[K + 37]) continue;
            const q = c + (seite ? 68 : 62);
            G[q] = G[q + 1] = G[q + 2] = G[q + 3] = G[q + 4] = G[q + 5] = 0;
        }
        G[c + 51] = -G[c + 75];
        let vn =
            X[a] * n0 + X[a + 1] * n1 + X[a + 2] * n2 + X[a + 3] * G[c + 3] + X[a + 4] * G[c + 4] + X[a + 5] * G[c + 5];
        if (b >= 0)
            vn -=
                X[b] * n0 +
                X[b + 1] * n1 +
                X[b + 2] * n2 +
                X[b + 3] * G[c + 9] +
                X[b + 4] * G[c + 10] +
                X[b + 5] * G[c + 11];
        G[c + 57] = vn;
        const w = b >= 0 ? 0 : 3;
        G[c + 52] = weich[w];
        G[c + 53] = weich[w + 1];
        G[c + 54] = weich[w + 2];
        G[c + 56] = 0;
        G[c + 60] = X[a + 27];
        G[c + 61] = b >= 0 ? X[b + 27] : 0;
        const l = alt.get(G[c + 74]);
        G[c + 48] = l ? l[0] : 0;
        G[c + 49] = l ? l[1] : 0;
        G[c + 50] = l ? l[2] : 0;
    }

    // DIE PACKUNG der wachen Körper (EIN Puffer, kein Objekt je Körper im Gang): je Körper FREI_KOERPER Zahlen — v, ω, Lage, Lage
    // am Beginn, Quaternion, Dreh-Matrix (0–24), der Rollwiderstand je Drehung und ob er die Welt berührt (25, 26), die inverse
    // Masse und die Welt-Trägheit⁻¹ (27–36), ob er eine Kugel ist (37: ihre Anker drehen nicht mit, `_freiKontaktBereit`), die
    // Luft je Fläche, der Magnus-Kraft und der Wind (38–42, `_freiLuftPacken`), der Zerfall des Dralls (43), das Wasser
    // (44–49, `_freiWasserPacken`), ob er einen Flügel trägt (50, `_freiFlug`), ob ein Segel (51, `_freiSegeln`); sein
    // Platz (`slot`) steht in jedem seiner Kontakte. Je Kontakt FREI_KONTAKT Zahlen
    // (`_freiKontakt`, `_freiKontaktBereit`): die Jacobi-Zeilen der Normalen und der zwei Tangenten (je 15), die wirksamen Massen
    // (45), die Impulse (48), Trennung, Feder, μ, der größte Normal-Impuls und das Tempo vor dem Stoß (51–57), die Plätze seiner
    // Körper (58, 59; −1: Welt), ihre inversen Massen (60, 61), die Anker (62–73: r_a im Rahmen und in der Welt, dasselbe für b),
    // der Schlüssel des Warmstarts (74), die Tiefe (75) und die Stoßzahl seiner Stoffe (76: e_η, 77: V_Y, `_freiPrallZahl`).
    _freiKoerperPacken(W, schwere) {
        const KS = AnazhRealm.FREI_KOERPER;
        if (!this._freiX || this._freiX.length < W.length * KS) this._freiX = new Float64Array(W.length * KS * 2);
        const X = this._freiX;
        // der Rollwiderstand je Drehung (rad/s²): das Moment C_rr · m|g| · r um den Fuß durch die Trägheit um ihn (I + m r²) —
        // r der Roll-Radius (das Fass sein Rand, die Kiste ihre kleinste Halb-Kante), I die kleinste Haupt-Trägheit
        const rho = AnazhRealm._fahrSchrittGesetz().vc.FAHR.luft.rho;
        const rhoW = this._stoff("wasser").rho;
        for (let i = 0, x = 0; i < W.length; i++, x += KS) {
            const K = W[i];
            K.slot = x;
            X.set(K.v, x);
            X.set(K.w, x + 3);
            X.set(K.p, x + 6);
            X.set(K.p, x + 9);
            X.set(K.q, x + 12);
            X.set(K.R, x + 16);
            const rr = K.kiste ? Math.min(K.hx, K.hy, K.hz) : K.r;
            // die Walze walkt nur, soweit ihr Fuss läuft: der Anteil des Laufs an ihrer Drehung (≤ 1; kippt sie um einen festen
            // Punkt ihres Rands, 0 — vorher hielt die volle Bremse jede Drehung: das Fass stand 0,9° vor dem Kipp-Punkt still)
            const wm = Math.hypot(K.w[0], K.w[1], K.w[2]);
            const lauf = K.kiste || K.ball ? 1 : wm > 1e-9 ? Math.min(1, (K.fussLauf || 0) / wm) : 0;
            const crr = K.grund ? K.grund.roll : 0;
            X[x + 25] =
                (lauf * crr * schwere * K.m * rr) / (1 / Math.max(K.invI[0], K.invI[1], K.invI[2]) + K.m * rr * rr);
            X[x + 26] = 0;
            X[x + 27] = K.invM;
            X[x + 37] = K.ball ? 1 : 0;
            X.set(K.Iw, x + 28);
            this._freiLuftPacken(K, X, x, rho);
            this._freiWasserPacken(K, X, x, rhoW, rho);
        }
        return X;
    }

    // DAS WASSER AM KÖRPER in den Puffer (same.physik.flug#3): der Spiegel über ihm (44; −Infinity: er reicht im Schritt nicht
    // hinein), ρ_Wasser / m des Auftriebs (45), ½ ρ_Wasser c_w A / m des Widerstands im Wasser (46: dieselbe Quer-Fläche
    // wie in der Luft, 38 mal ρ_Wasser / ρ_Luft), die Strömung (47, 48: m/s in Welt-x/z) und der Widerstand seiner Drehung
    // (49). Spiegel und Strömung sind die der EINEN Wasser-Wahrheit (`_koerperWasser` über seinem Grund, das gezeichnete
    // Wasser; `_waterFlowAt`), ρ die Zeile wasser der Stoff-Tafel (`_eintauchAnteil` liest dieselbe). Vorher kannte der Löser
    // kein Wasser: der Holz-Würfel (ρ 720) sank am See der Welt auf den Grund, 3,42 m tief statt 0,22 m (1 485 %).
    // DAS WASSER KOSTET, WAS ES ÄNDERT (Gebot 7): der Körper liest Spiegel und Strömung neu, wenn er FREI.wasser.leseM quer
    // weiter steht oder die Uhr FREI.wasser.leseS weiter ist (`K.wasser`: x, z, Uhr, Spiegel, Strömung x, z); wer über dem
    // Spiegel bleibt, zahlt im Teil-Schritt einen Vergleich.
    _freiWasserPacken(K, X, x, rhoW, rhoL) {
        const L = AnazhRealm.FREI.wasser;
        const t = this.state._simZeit;
        const M = K.wasser || (K.wasser = Float64Array.of(NaN, NaN, NaN, -Infinity, 0, 0));
        if (!(Math.abs(K.p[0] - M[0]) < L.leseM && Math.abs(K.p[2] - M[1]) < L.leseM && Math.abs(t - M[2]) < L.leseS)) {
            const s = this._koerperWasser(K.p[0], K.p[2], K.grund ? K.grund.a : -Infinity);
            const f = s > -Infinity ? this._waterFlowAt(K.p[0], K.p[2]) : null;
            [M[0], M[1], M[2], M[3], M[4], M[5]] = [K.p[0], K.p[2], t, s, f ? f.x : 0, f ? f.z : 0];
        }
        K.nassRest = 0;
        X[x + 44] = K.p[1] - K.rad - K.weg < M[3] ? M[3] : -Infinity;
        if (!(X[x + 44] > -Infinity)) return;
        if (!K.zellen) this._freiZellen(K);
        X[x + 45] = rhoW / K.m;
        X[x + 46] = (X[x + 38] * rhoW) / rhoL;
        X[x + 47] = M[4];
        X[x + 48] = M[5];
        X[x + 49] = rhoW * K.drehWasser;
    }

    // DIE ZELLEN DES VOLUMENS (der Auftrieb, `_freiAuftrieb`): die Hülle des Körpers in FREI.wasser.zellen³ Zellen seines
    // Rahmens, je Zelle der Schwerpunkt ihres Inneren, ihr Volumen und ihre halben Kanten (`K.zellen`, je 7 Zahlen) — Walze und
    // Kugel aus je zellen³ Proben je Zelle, die Volumen auf das der Gestalt geeicht (die Kiste 8abc, die Walze 2π r² h, die
    // Kugel ⁴⁄₃ π r³; die hohle verdrängt mit ihrer Außenhaut). Dazu der Widerstand der Drehung je ρ (`K.drehWasser`): die
    // Fläche dreht mit ω s quer durchs Wasser, je Fläche der Kiste ∫ ½ ρ c_w (ω s)² |s| · 2a ds über s ∈ [−a, a] — die vier
    // Flächen um eine Achse M = 2 ρ c_w a⁵ ω², a die mittlere Halb-Kante, durch die mittlere Trägheit.
    _freiZellen(K) {
        const n = AnazhRealm.FREI.wasser.zellen;
        const a = K.kiste ? K.hx : K.r;
        const b = K.ball ? K.r : K.hy;
        const c = K.kiste ? K.hz : K.r;
        const innen = K.kiste
            ? () => true
            : K.ball
              ? (x, y, z) => x * x + y * y + z * z <= K.r * K.r
              : (x, y, z) => x * x + z * z <= K.r * K.r;
        const Z = [];
        let summe = 0;
        const [dx, dy, dz] = [(2 * a) / n, (2 * b) / n, (2 * c) / n];
        for (let i = 0; i < n; i++)
            for (let j = 0; j < n; j++)
                for (let k = 0; k < n; k++) {
                    let [m, sx, sy, sz] = [0, 0, 0, 0];
                    for (let u = 0; u < n; u++)
                        for (let v = 0; v < n; v++)
                            for (let w = 0; w < n; w++) {
                                const x = -a + (i + (u + 0.5) / n) * dx;
                                const y = -b + (j + (v + 0.5) / n) * dy;
                                const z = -c + (k + (w + 0.5) / n) * dz;
                                if (!innen(x, y, z)) continue;
                                [m, sx, sy, sz] = [m + 1, sx + x, sy + y, sz + z];
                            }
                    if (!m) continue;
                    Z.push(sx / m, sy / m, sz / m, m, dx / 2, dy / 2, dz / 2);
                    summe += m;
                }
        K.volumen = K.kiste ? 8 * a * b * c : K.ball ? (4 / 3) * Math.PI * a * a * a : 2 * Math.PI * a * a * b;
        for (let i = 3; i < Z.length; i += 7) Z[i] *= K.volumen / summe;
        K.zellen = Float64Array.from(Z);
        const s = Math.cbrt(a * b * c);
        K.drehWasser = 2 * AnazhRealm.FREI.luft.cwWuerfel * s ** 5 * ((K.invI[0] + K.invI[1] + K.invI[2]) / 3);
    }

    // DER AUFTRIEB UND DER WIDERSTAND IM WASSER (same.physik.flug#3, der Teil-Schritt vor dem Gang): Archimedes je Zelle —
    // ihr Anteil unter dem Spiegel `S` (ihre Höhe in der Welt ± ihre halbe Spanne längs y) trägt ρ_Wasser g V nach oben, am
    // Schwerpunkt der Zelle: die Summe hebt, ihr Moment um den Schwerpunkt richtet auf (das Metazentrum entsteht, nie gesetzt).
    // Liegt der Körper ganz unter dem Spiegel, trägt sein Volumen ohne Moment. Dann der Widerstand gegen das Tempo durch das
    // Wasser (gegen die Strömung) und gegen die Drehung, je mit dem eingetauchten Anteil — implizit wie die Luft.
    // Rückgabe: der eingetauchte Anteil (die Luft trägt den Rest, `_freiZiehen`).
    _freiAuftrieb(X, x, K, schwere, h, S) {
        let V = 0;
        let tx = 0;
        let tz = 0;
        const py = X[x + 7];
        if (py + K.rad <= S) V = K.volumen;
        else {
            const Z = K.zellen;
            const [r10, r11, r12] = [X[x + 19], X[x + 20], X[x + 21]];
            const [a10, a11, a12] = [Math.abs(r10), Math.abs(r11), Math.abs(r12)];
            for (let i = 0; i < Z.length; i += 7) {
                const [cx, cy, cz] = [Z[i], Z[i + 1], Z[i + 2]];
                const oy = r10 * cx + r11 * cy + r12 * cz;
                const e = a10 * Z[i + 4] + a11 * Z[i + 5] + a12 * Z[i + 6];
                const anteil = (S - (py + oy - e)) / (2 * e);
                if (!(anteil > 0)) continue;
                const v = Z[i + 3] * Math.min(1, anteil);
                V += v;
                tx -= (X[x + 22] * cx + X[x + 23] * cy + X[x + 24] * cz) * v;
                tz += (X[x + 16] * cx + X[x + 17] * cy + X[x + 18] * cz) * v;
            }
        }
        // der Rest der Schwere, den das Wasser nicht trägt (die Ruhe liest ihn, `_freiSchritt`)
        K.nassRest = Math.abs(X[x + 45] * V - 1) * schwere;
        if (!(V > 0)) return 0;
        // Δv = ρ_W g V / m · h; das Moment ρ_W g (r × ŷ V) · h durch die Welt-Trägheit
        const k = X[x + 45] * schwere * h;
        X[x + 1] += k * V;
        const [mx, mz] = [k * K.m * tx, k * K.m * tz];
        X[x + 3] += X[x + 28] * mx + X[x + 30] * mz;
        X[x + 4] += X[x + 31] * mx + X[x + 33] * mz;
        X[x + 5] += X[x + 34] * mx + X[x + 36] * mz;
        const f = V / K.volumen;
        if (K.segel) {
            this._segelRumpf(X, x, K, f, h);
            return f;
        }
        const ux = X[x] - X[x + 47];
        const uy = X[x + 1];
        const uz = X[x + 2] - X[x + 48];
        const u = Math.sqrt(ux * ux + uy * uy + uz * uz);
        if (u > 1e-9) {
            const d = 1 / (1 + f * X[x + 46] * u * h);
            X[x] = X[x + 47] + ux * d;
            X[x + 1] = uy * d;
            X[x + 2] = X[x + 48] + uz * d;
        }
        const wm = Math.sqrt(X[x + 3] * X[x + 3] + X[x + 4] * X[x + 4] + X[x + 5] * X[x + 5]);
        if (wm > 1e-9) {
            const d = 1 / (1 + f * X[x + 49] * wm * h);
            X[x + 3] *= d;
            X[x + 4] *= d;
            X[x + 5] *= d;
        }
        return f;
    }

    // DIE LUFT DES KÖRPERS in den Puffer (same.physik.flug#1): ½ ρ c_w A / m seiner Quer-Fläche (38) — die Fläche der Hülle
    // mit dem größten c_w·A (die Kiste je Flächen-Paar, die Walze quer oder längs ihrer Achse): ein fallender Körper stellt
    // sie der Strömung entgegen (die Platte, das Blatt fällt quer: der Druckpunkt liegt vor der Mitte, Hoerner 1965 Kap. 3),
    // und der EINE Wind an seinem Ort (41, 42: m/s in Welt-x/z, `_windAt` zur Uhr des Sim-Schritts). Der Widerstand im
    // Teil-Schritt (`_freiZiehen`) liest sie gegen das Tempo durch die Luft. Vorher kannte der Löser keine Luft: die Feder
    // (1,9 g) flog wie der Stein, 2 260 % weiter als die Rechnung.
    _freiLuftPacken(K, X, x, rho) {
        const L = AnazhRealm.FREI.luft;
        const [a, b, c] = [K.hx, K.hy, K.hz];
        X[x + 39] = 0;
        X[x + 43] = 0;
        if (K.ball) {
            // DIE KUGEL (same.physik.flug#2): c_w nach ihrer Reynolds-Zahl Re = |u| · 2r / ν (ν der Luft, STOFF_GESETZ.DRUCK.nyLuft)
            // — unter der Krise L.cwKugel, über ihr L.cwKugelUeber, dazwischen gerade; dazu ½ ρ A / m und r der Magnus-Kraft
            // (39, 40; `_freiZiehen`) und der Zerfall ihres Dralls je Meter Weg durch die Luft (43: drallZerfall · ½ ρ A r² / I)
            const ux = K.v[0] - (K.wind ? K.wind[3] : 0);
            const uz = K.v[2] - (K.wind ? K.wind[4] : 0);
            const re = (Math.hypot(ux, K.v[1], uz) * 2 * K.r) / globalThis.__schmiedeCore.STOFF_GESETZ.DRUCK.nyLuft;
            const t = Math.min(1, Math.max(0, (re - L.reKrise[0]) / (L.reKrise[1] - L.reKrise[0])));
            const A = Math.PI * K.r * K.r;
            X[x + 38] = (0.5 * rho * (L.cwKugel + (L.cwKugelUeber - L.cwKugel) * t) * A) / K.m;
            X[x + 39] = (0.5 * rho * A) / K.m;
            X[x + 40] = K.r;
            X[x + 43] = L.drallZerfall * 0.5 * rho * A * K.r * K.r * K.invI[0];
        }
        const cwA = K.ball
            ? 0
            : K.kiste
              ? Math.max(
                    this._freiLuftZahl(2 * a, 2 * Math.sqrt(b * c)) * 4 * b * c,
                    this._freiLuftZahl(2 * b, 2 * Math.sqrt(a * c)) * 4 * a * c,
                    this._freiLuftZahl(2 * c, 2 * Math.sqrt(a * b)) * 4 * a * b
                )
              : Math.max(L.cwWalzeQuer * 4 * K.r * b, this._freiLuftZahl(2 * b, 2 * K.r) * Math.PI * K.r * K.r);
        if (!K.ball) X[x + 38] = (0.5 * rho * cwA) / K.m;
        // DER WIND KOSTET, WAS IHN ÄNDERT (Gebot 7): der Körper liest den EINEN Wind neu, wenn er FREI.luft.windM quer weiter
        // steht oder die Uhr des Sim-Schritts FREI.luft.windS weiter ist — dazwischen trägt er seinen (`K.wind`: x, z, Uhr, Wind
        // x, z). Vorher fragte jeder wache Körper je Schritt `_windAt` (5,6 µs: das Wetter-Feld 3,8, die Böe 2,5): 200 fallende
        // Kisten 1,84 → 0,61 ms je Schritt (ohne Luft 0,46) — der Fall selbst ändert den Wind nicht (`_windAt` liest nur x, z).
        const t = this.state._simZeit;
        const M = K.wind || (K.wind = Float64Array.of(NaN, NaN, NaN, 0, 0));
        if (!(Math.abs(K.p[0] - M[0]) < L.windM && Math.abs(K.p[2] - M[1]) < L.windM && Math.abs(t - M[2]) < L.windS)) {
            const w = this._windAt(K.p[0], K.p[2], t, this._freiWindAus || (this._freiWindAus = {}));
            [M[0], M[1], M[2], M[3], M[4]] = [K.p[0], K.p[2], t, w.x * w.ms, w.z * w.ms];
        }
        X[x + 41] = M[3];
        X[x + 42] = M[4];
        X[x + 50] = K.flug ? 1 : 0; // der Flügel (`_freiFlug`)
        X[x + 51] = K.segel ? 1 : 0; // das Segel (`_freiSegeln`)
    }
    // c_w einer Fläche aus ihrer Tiefe durch ihre Breite: die Platte (0) bis der Würfel (≥ 1), dazwischen gerade
    _freiLuftZahl(tiefe, breite) {
        const L = AnazhRealm.FREI.luft;
        return L.cwPlatte + (L.cwWuerfel - L.cwPlatte) * Math.min(1, tiefe / breite);
    }

    // DER GANG über alle Kontakte im Puffer: je Kontakt die Normale (λ ≥ 0, akkumuliert) — die Trennung jetzt aus dem Weg
    // beider Anker seit dem Beginn des Schritts; ein Spalt darf sich in diesem Teil-Schritt schließen, eine Durchdringung drückt
    // die Feder heraus (`mitFeder`, mit höchstens `schub`; die Entspannung ohne sie) —, dann die Reibung der zwei Tangenten im
    // Kegel |λt| ≤ μ λn. `warm`: statt zu lösen gibt der Gang die gesammelten Impulse noch einmal (der Warmstart jedes
    // Teil-Schritts). `prall` (e): der Stoß des Aufpralls nach den Teil-Schritten. Die Bewegung beider Körper lebt je Kontakt in
    // Variablen (einmal gelesen, einmal geschrieben): vorher las und schrieb jede der drei Richtungen sie neu, 109 ns je Kontakt.
    _freiGang(G, n, X, invH, mitFeder, schub, warm, prall) {
        const CS = AnazhRealm.FREI_KONTAKT;
        for (let k = 0, c = 0; k < n; k++, c += CS) {
            const a = G[c + 58] | 0; // die Lage im Körper-Puffer als ganze Zahl (ein Index aus Float64 kostet je Zugriff)
            const b = G[c + 59] | 0;
            const mb = b >= 0;
            let ziel = 0;
            let ms = 1;
            let is = 0;
            if (prall !== undefined) {
                if (G[c + 57] > -prall.ab || !(G[c + 56] > 0)) continue;
                const vy = G[c + 77];
                const fliesst =
                    -G[c + 57] > vy ? Math.min(1, prall.thornton * Math.sqrt(Math.sqrt(-vy / G[c + 57]))) : 1;
                ziel = G[c + 76] * fliesst * G[c + 57];
            } else if (!warm) {
                const r0 = G[c + 62];
                const r1 = G[c + 63];
                const r2 = G[c + 64];
                let s =
                    G[c + 51] +
                    (X[a + 6] - X[a + 9] + X[a + 16] * r0 + X[a + 17] * r1 + X[a + 18] * r2 - G[c + 65]) * G[c] +
                    (X[a + 7] - X[a + 10] + X[a + 19] * r0 + X[a + 20] * r1 + X[a + 21] * r2 - G[c + 66]) * G[c + 1] +
                    (X[a + 8] - X[a + 11] + X[a + 22] * r0 + X[a + 23] * r1 + X[a + 24] * r2 - G[c + 67]) * G[c + 2];
                if (mb) {
                    const q0 = G[c + 68];
                    const q1 = G[c + 69];
                    const q2 = G[c + 70];
                    s -=
                        (X[b + 6] - X[b + 9] + X[b + 16] * q0 + X[b + 17] * q1 + X[b + 18] * q2 - G[c + 71]) * G[c] +
                        (X[b + 7] - X[b + 10] + X[b + 19] * q0 + X[b + 20] * q1 + X[b + 21] * q2 - G[c + 72]) *
                            G[c + 1] +
                        (X[b + 8] - X[b + 11] + X[b + 22] * q0 + X[b + 23] * q1 + X[b + 24] * q2 - G[c + 73]) *
                            G[c + 2];
                }
                if (s > 0) ziel = s * invH;
                else if (mitFeder) {
                    ziel = Math.max(G[c + 52] * s, -schub);
                    ms = G[c + 53];
                    is = G[c + 54];
                }
            }
            const ia = G[c + 60];
            const ib = G[c + 61];
            let v0 = X[a];
            let v1 = X[a + 1];
            let v2 = X[a + 2];
            let w0 = X[a + 3];
            let w1 = X[a + 4];
            let w2 = X[a + 5];
            let u0 = 0;
            let u1 = 0;
            let u2 = 0;
            let x0 = 0;
            let x1 = 0;
            let x2 = 0;
            if (mb) {
                u0 = X[b];
                u1 = X[b + 1];
                u2 = X[b + 2];
                x0 = X[b + 3];
                x1 = X[b + 4];
                x2 = X[b + 5];
            }
            const dMax = prall !== undefined ? 1 : 3;
            for (let d = 0, o = c; d < dMax; d++, o += 15) {
                const li = c + 48 + d;
                let dl = G[li];
                if (!warm) {
                    const vel =
                        (v0 - u0) * G[o] +
                        (v1 - u1) * G[o + 1] +
                        (v2 - u2) * G[o + 2] +
                        w0 * G[o + 3] +
                        w1 * G[o + 4] +
                        w2 * G[o + 5] -
                        x0 * G[o + 9] -
                        x1 * G[o + 10] -
                        x2 * G[o + 11];
                    let neu;
                    if (d === 0) {
                        neu = Math.max(0, G[li] - G[c + 45] * ms * (vel + ziel) - is * G[li]);
                        if (neu > G[c + 56]) G[c + 56] = neu;
                    } else {
                        const max = G[c + 55] * G[c + 48];
                        neu = Math.max(-max, Math.min(max, G[li] - vel * G[c + 45 + d]));
                    }
                    dl = neu - G[li];
                    G[li] = neu;
                }
                if (dl === 0) continue;
                const pa = dl * ia;
                v0 += G[o] * pa;
                v1 += G[o + 1] * pa;
                v2 += G[o + 2] * pa;
                w0 += G[o + 6] * dl;
                w1 += G[o + 7] * dl;
                w2 += G[o + 8] * dl;
                const pb = dl * ib;
                u0 -= G[o] * pb;
                u1 -= G[o + 1] * pb;
                u2 -= G[o + 2] * pb;
                x0 -= G[o + 12] * dl;
                x1 -= G[o + 13] * dl;
                x2 -= G[o + 14] * dl;
            }
            X[a] = v0;
            X[a + 1] = v1;
            X[a + 2] = v2;
            X[a + 3] = w0;
            X[a + 4] = w1;
            X[a + 5] = w2;
            if (mb) {
                X[b] = u0;
                X[b + 1] = u1;
                X[b + 2] = u2;
                X[b + 3] = x0;
                X[b + 4] = x1;
                X[b + 5] = x2;
            }
        }
    }

    // DIE LAGE im Puffer (jeder Teil-Schritt): x += v·h, die Drehung q += ½ ω ⊗ q · h (normiert, die Dreh-Matrix neu), der
    // Rollwiderstand der Stoffe am Boden (die Walze, soweit ihr Fuss läuft); `g` die Schwere davor (`vor`) — die Geschwindigkeit des Teil-Schritts.
    _freiZiehen(X, m, h, g, vor) {
        const KS = AnazhRealm.FREI_KOERPER;
        const W = this._freiWach;
        for (let x = 0; x < m * KS; x += KS) {
            if (vor) {
                X[x + 1] += g * h;
                // DAS WASSER (`_freiWasserPacken`, `_freiAuftrieb`): wer in den Spiegel reicht, trägt seinen Auftrieb und den
                // Widerstand im Wasser; die Luft trägt den Teil über dem Spiegel
                const nass = X[x + 44] > -Infinity ? this._freiAuftrieb(X, x, W[x / KS], -g, h, X[x + 44]) : 0;
                // DER FLÜGEL (`_freiFlug`, form#3): ein Werk mit Flügel trägt Auftrieb und Widerstand seiner Polare statt der Quer-Fläche
                if (X[x + 50]) {
                    this._freiFlug(X, x, W[x / KS], nass, h);
                    continue;
                }
                // DAS SEGEL (`_freiSegeln`, medium#3): Tuch und Schwert tragen ihre Polaren statt der Quer-Fläche
                if (X[x + 51]) {
                    this._freiSegeln(X, x, W[x / KS], nass, h);
                    continue;
                }
                // DER WIDERSTAND DER LUFT (`_freiLuftPacken`): Δv = −c · |u| u · h, u das Tempo durch die Luft (gegen den Wind),
                // c = ½ ρ c_w A / m der Quer-Fläche — implizit, stabil bei jedem h
                const ux = X[x] - X[x + 41];
                const uy = X[x + 1];
                const uz = X[x + 2] - X[x + 42];
                const u = Math.sqrt(ux * ux + uy * uy + uz * uz);
                if (u > 1e-9) {
                    const f = 1 / (1 + X[x + 38] * (1 - nass) * u * h);
                    X[x] = X[x + 41] + ux * f;
                    X[x + 1] = uy * f;
                    X[x + 2] = X[x + 42] + uz * f;
                    // DIE MAGNUS-KRAFT (same.physik.flug#2) der drehenden Kugel: F = ½ ρ A C_L |u| (ω̂ × u), C_L aus dem Drall-Maß
                    // S = r |ω| / |u| (Sawicki, Hubbard & Stronge 2003, Am. J. Phys. 71, 1152: 1,5 S unter S 0,1, sonst 0,09 + 0,6 S;
                    // Goff & Carré 2009, Am. J. Phys. 77, 1020, maßen am Fußball C_L ≈ 0,25 bei S 0,2–0,3). Wer nicht dreht
                    // oder keine Kugel ist, zahlt nichts (39: 0)
                    const km = X[x + 39];
                    const wx = X[x + 3];
                    const wy = X[x + 4];
                    const wz = X[x + 5];
                    const wm = km > 0 ? Math.sqrt(wx * wx + wy * wy + wz * wz) : 0;
                    if (wm > 1e-6) {
                        const M = AnazhRealm.FREI.luft.magnus;
                        const S = (X[x + 40] * wm) / u;
                        const k = (km * (S < M.knick ? M.steil * S : M.sockel + M.anstieg * S) * u * h) / wm;
                        X[x] += k * (wy * uz - wz * uy);
                        X[x + 1] += k * (wz * ux - wx * uz);
                        X[x + 2] += k * (wx * uy - wy * ux);
                        // DER DRALL ZERFÄLLT (FREI.luft.drallZerfall): dω = −(43) · |u| ω · h, implizit
                        const z = 1 / (1 + X[x + 43] * u * h);
                        X[x + 3] = wx * z;
                        X[x + 4] = wy * z;
                        X[x + 5] = wz * z;
                    }
                }
                continue;
            }
            X[x + 6] += X[x] * h;
            X[x + 7] += X[x + 1] * h;
            X[x + 8] += X[x + 2] * h;
            const wx = X[x + 3];
            const wy = X[x + 4];
            const wz = X[x + 5];
            const qw = X[x + 12];
            const qx = X[x + 13];
            const qy = X[x + 14];
            const qz = X[x + 15];
            let w = qw + 0.5 * h * (-wx * qx - wy * qy - wz * qz);
            let a = qx + 0.5 * h * (wx * qw + wy * qz - wz * qy);
            let b = qy + 0.5 * h * (wy * qw + wz * qx - wx * qz);
            let c = qz + 0.5 * h * (wz * qw + wx * qy - wy * qx);
            const ql = 1 / Math.sqrt(w * w + a * a + b * b + c * c);
            w *= ql;
            a *= ql;
            b *= ql;
            c *= ql;
            X[x + 12] = w;
            X[x + 13] = a;
            X[x + 14] = b;
            X[x + 15] = c;
            X[x + 16] = 1 - 2 * (b * b + c * c);
            X[x + 17] = 2 * (a * b - w * c);
            X[x + 18] = 2 * (a * c + w * b);
            X[x + 19] = 2 * (a * b + w * c);
            X[x + 20] = 1 - 2 * (a * a + c * c);
            X[x + 21] = 2 * (b * c - w * a);
            X[x + 22] = 2 * (a * c - w * b);
            X[x + 23] = 2 * (b * c + w * a);
            X[x + 24] = 1 - 2 * (a * a + b * b);
            const wm = Math.sqrt(wx * wx + wy * wy + wz * wz);
            if (X[x + 26] && wm > 0) {
                const f = Math.max(0, wm - X[x + 25] * h) / wm;
                X[x + 3] *= f;
                X[x + 4] *= f;
                X[x + 5] *= f;
            }
        }
    }

    // DAS BILD UND DIE HÜLLE: der Eintrag steht, wo der Löser den Körper hält (Schwerpunkt minus Plan-Lage), die Pose des Werks
    // trägt die Drehung (`_werkPoseZeigen`); seine Blocker-Box ist die Hülle der Punkte in der Welt (Kapsel, Tier und Strahl
    // lösen gegen sie), neu gestempelt, sobald er seine überstrichene Hülle verlässt oder einschläft.
    // DER GETRAGENE KÖRPER (`getragen`, der Gang des Fliegers zurück, `_fliegerHeim`): der Löser rechnet ihn nicht (er schläft), doch
    // er wandert — er stempelt wie ein wacher nach seiner überstrichenen Hülle, erst das Absetzen (`_fliegerSteht`) stempelt ihn
    // ruhend. Bis hier stempelte der Gang den Gleiter von Daetert je Bild neu, jeder Stempel ein Wechsel der Wache der Wege.
    _freiZeigen(K, getragen = false) {
        const e = K.e;
        const ruht = K.schlaf && !getragen;
        // still seit dem letzten Bild (unter 0,1 mm und 0,01°): nichts zu zeigen, nichts zu stempeln
        const z = K.gezeigt || (K.gezeigt = new Float64Array(7).fill(NaN));
        const ruhig =
            Math.abs(K.p[0] - z[0]) + Math.abs(K.p[1] - z[1]) + Math.abs(K.p[2] - z[2]) < 1e-4 &&
            Math.abs(K.q[0] * z[3] + K.q[1] * z[4] + K.q[2] * z[5] + K.q[3] * z[6]) > 1 - 1e-8;
        if (ruhig && !ruht && K.stempel) return;
        z.set(K.p);
        z.set(K.q, 3);
        const um = e._gesetz.pose.um;
        e.position.x = K.p[0] - um.x * K.s;
        e.position.y = K.p[1] + 0.5 - um.y * K.s;
        e.position.z = K.p[2] - um.z * K.s;
        e._gesetz.pose.q.set(K.q[1], K.q[2], K.q[3], K.q[0]);
        this._werkPoseZeigen(e);
        // die Hülle der Punkte; die stehende Kiste ist eine gedrehte Box (`obb`, die Form der Haus-Hülle): Kapsel, Tier und Wagen
        // lösen in ihrem Rahmen
        const k = K.kasten;
        const R = K.R;
        const auf = !K.kiste
            ? -1
            : Math.abs(R[3]) > 0.9998
              ? 0
              : Math.abs(R[4]) > 0.9998
                ? 1
                : Math.abs(R[5]) > 0.9998
                  ? 2
                  : -1;
        const box = { minX: k[0], maxX: k[3], minZ: k[2], maxZ: k[5], topY: k[4], botY: k[1] };
        if (auf >= 0) {
            const [a, b] = [(auf + 1) % 3, (auf + 2) % 3];
            box.obb = { cx: K.p[0], cz: K.p[2], c: R[a], s: -R[6 + a], hx: K.halb[a], hz: K.halb[b] };
        }
        box.stoff = K.stoff;
        box.stempelfrei = true; // er wandert: er staut kein Wasser
        e.blockerAABBs = [box];
        // DER STEMPEL WANDERT MIT: das Netz trägt den Körper in der überstrichenen Hülle (`_streichHuelle`, FREI.huelleM um seine
        // Box beim Stempel) — bis er sie verlässt oder einschläft, folgt nur die Box (Kapsel, Tier und Strahl lesen sie), das Netz
        // bleibt; vorher stempelte er je 2 cm neu: im fallenden Trümmerfeld je Schritt jeden Körper (100 Kisten: 1,1 → 0,8 ms je
        // Schritt, Null-Renderer)
        const H = AnazhRealm.FREI.huelleM;
        const sp = K.stempel;
        if (sp && !ruht && Math.abs(sp[0] - K.p[0]) < H && Math.abs(sp[2] - K.p[2]) < H) return;
        e._streichHuelle = ruht ? null : [k[0] - H, k[3] + H, k[2] - H, k[5] + H];
        K.stempel = K.p.slice();
        this._blockerBewegt(e);
        this._blockerStampReach(e);
    }

    // DIE HÖHE DES STOSSES: die Mitte des Bands [unten, oben] (die Hülle des Wagens, die Kapsel des Spielers), soweit es die Box
    // des Körpers überlappt — dort greift der nächste Stoß (`_freiStoss`).
    _freiStossHoehe(e, unten, oben) {
        const b = e.blockerAABBs && e.blockerAABBs[0];
        e._freiStossY = b ? (Math.max(unten, b.botY) + Math.min(oben, b.topY)) / 2 : NaN;
    }

    // DER TREFFER als Teilnehmer des Impuls-Gesetzes (`_stossKoerper`): die wirksame Masse des Körpers am Punkt in der Höhe des
    // Stoßes (`_freiStossHoehe`) quer zur Lotrechten, 1 / (1/m + h²·(I⁻¹ₓₓ + I⁻¹zz)/2), und das Tempo dieses Punkts (v + ω × h·ŷ) —
    // so stößt das Gesetz den Punkt, den es trifft, genau einmal: maß es den Schwerpunkt, der über ihm getroffen langsamer geht,
    // stieß die Hülle Schritt um Schritt nach (ein Fass flog mit 14,9 m/s vor einem Wagen mit 6 m/s).
    _freiTreffer(e, o) {
        const K = e._frei;
        const h = (Number.isFinite(e._freiStossY) ? e._freiStossY : K.p[1]) - K.p[1];
        this._freiLage(K);
        o.m = 1 / (K.invM + (h * h * (K.Iw[0] + K.Iw[8])) / 2);
        o.vx = K.v[0] - K.w[2] * h;
        o.vz = K.v[2] + K.w[0] * h;
        return o;
    }

    // DER STOSS DES IMPULS-GESETZES am freien Körper (`_stossAuf`, Art „frei"): das Gesetz gibt dem Punkt, an dem die Hülle des
    // Wagens den Körper berührt, die Geschwindigkeit dv längs (nx, nz) — die Mitte des Bands, in dem Hülle und Körper sich
    // überlappen (`e._freiStossY`, `_fahrHuelleKontakt`; ohne Hülle seine Mitte), auf der dem Wagen zugewandten Seite. Der Impuls trägt Masse UND Trägheit des Körpers
    // (j = dv / (1/m + (r×n)·I⁻¹(r×n))): über dem Schwerpunkt getroffen, kippt er. `mitte` (same.physik.reaktion#2): der Stoß
    // greift im Schwerpunkt (die Druckwelle umfließt den Körper, `_druckStoss`) — kein Hebel, er dreht nicht.
    _freiStoss(e, nx, nz, dv, mitte = false) {
        const K = e._frei;
        if (!K || !(dv > 0)) return;
        this._freiWecken(K);
        if (mitte) {
            K.v[0] += nx * dv;
            K.v[2] += nz * dv;
            return;
        }
        this._freiLage(K);
        let best = -Infinity;
        let px = K.p[0];
        let pz = K.p[2];
        for (let i = 0; i < K.pw.length; i += 3) {
            const d = -(K.pw[i] - K.p[0]) * nx - (K.pw[i + 2] - K.p[2]) * nz;
            if (d > best) [best, px, pz] = [d, K.pw[i], K.pw[i + 2]];
        }
        const y = Number.isFinite(e._freiStossY) ? e._freiStossY : K.p[1];
        e._freiStossY = NaN;
        // der Hebel r und r × n, die wirksame Masse 1 / (1/m + (r×n)·I⁻¹(r×n)), der Impuls j = dv · sie: v += n j/m, ω += I⁻¹(r×n) j
        const [r0, r1, r2] = [px - K.p[0], y - K.p[1], pz - K.p[2]];
        const [c0, c1, c2] = [r1 * nz, r2 * nx - r0 * nz, -r1 * nx];
        const I = K.Iw;
        const i0 = I[0] * c0 + I[1] * c1 + I[2] * c2;
        const i1 = I[3] * c0 + I[4] * c1 + I[5] * c2;
        const i2 = I[6] * c0 + I[7] * c1 + I[8] * c2;
        const j = dv / (K.invM + c0 * i0 + c1 * i1 + c2 * i2);
        K.v[0] += nx * j * K.invM;
        K.v[2] += nz * j * K.invM;
        K.w[0] += i0 * j;
        K.w[1] += i1 * j;
        K.w[2] += i2 * j;
    }

    // DER STARTPLATZ DES GLEITERS (mensch.fahrzeug.form#3): am Ort bei (x0, z0) die Kante, von der ein Gleiter in den Wind
    // abfliegt — eine FUNKTION der Welt (Same, Gelände-Gesetz, Grundrichtung des Winds) und des Werks (seine Hülle und die Polare
    // seiner Teile, `_flugPolare`). Je Richtung (STARTPLATZ.richtungen) alle schrittM bis sucheM vom Ort die Höhe des Gesetzes;
    // ein Platz auf Land, vor dem der Grund gegen den Wind (−d, phyto-core `windGrund`: Lilienthal lief in den Wind) binnen
    // kanteM um mehr als kanteTiefM fällt und unter dessen Hülle beim Anlauf (der Flieger trägt die Stange an der Hüfte, ihr
    // Boden hueftM über dem Grund) der Grund am Schwanz (die halbe Sehne im Rücken) und an beiden Spitzen (die halbe Spannweite)
    // tiefer liegt — der Hang im Rücken darf steigen, solange die Hülle ihn nicht streift —, fliegt zur Probe (`_gleitBahn`):
    // der Flug des Gesetzes ohne Wind aus dem Anlauf, die Bahn ist der Weg, bis er den Grund berührt. Der Platz mit der längsten
    // Bahn gewinnt, ab bahnMinM. Rückgabe { x, z, y, phi, bahn } oder null.
    _startplatzOrt(x0, z0, bp) {
        const P = AnazhRealm.STARTPLATZ;
        const F = this._flugPolare(bp);
        const d = globalThis.__phytoCore.windGrund(AnazhRealm._saatJe(this));
        const H = (x, z) => this._terrainMacroSurfaceY(x, z);
        const [hx, hu, hz] = [bp.huelle.size.x / 2, bp.huelle.size.y / 2, bp.huelle.size.z / 2];
        let best = null;
        for (let k = 0; k < P.richtungen; k++) {
            const [cx, cz] = [Math.cos((2 * Math.PI * k) / P.richtungen), Math.sin((2 * Math.PI * k) / P.richtungen)];
            for (let r = P.schrittM; r <= P.sucheM; r += P.schrittM) {
                const [x, z] = [x0 + cx * r, z0 + cz * r];
                const y = H(x, z);
                if (!(H(x - d.x * P.kanteM, z - d.z * P.kanteM) < y - P.kanteTiefM)) continue;
                const huelle = Math.max(
                    H(x + d.x * hx, z + d.z * hx),
                    H(x + d.z * hz, z - d.x * hz),
                    H(x - d.z * hz, z + d.x * hz)
                );
                if (!(huelle < y + P.hueftM)) continue;
                const s = this._gleitBahn(x, z, -d.x, -d.z, F, H, [hx, hu, hz]);
                if (s < P.bahnMinM || (best && s <= best.bahn) || !this._landAt(x, z, 0.2)) continue;
                best = { x, z, y, phi: Math.atan2(d.z, -d.x), bahn: s };
            }
        }
        return best;
    }

    // DER FLUG ZUR PROBE (`_startplatzOrt`): ZUERST DER ANLAUF in ruhiger Luft (`_laufSchritt`, derselbe wie im Spiel) vom
    // Platz bergab längs (ex, ez) bis zum Abheben — hebt er nicht ab, ist die Bahn 0; dann der Gleiter als Punkt in der Lotebene —
    // seine Mitte die halbe Höhe der Hülle hu über ihrem Boden, der Boden an der Hüfte des Fliegers (STARTPLATZ.hueftM über dem
    // Grund) — mit dem Tempo des Abhebens längs des Hangs, der Auftrieb und Widerstand seiner Polare beim Anstellwinkel des besten Gleitens (c_L*, c_D = 2 c_D0: das Leitwerk
    // hält ihn, `_freiFlug`), die Schwere der Welt; je probeDtS Schritt bis probeS. Rückgabe der Weg (m), bis der Boden seiner
    // Hülle (die halben Maße [hx, hu, hz], längs der Anströmung geneigt) an der Nase, am Schwanz oder an einer Spitze den Grund des Gesetzes berührt (oder der Weg am Ende der Probe).
    _gleitBahn(x, z, ex, ez, F, H, [hx, hu, hz]) {
        const P = AnazhRealm.STARTPLATZ;
        const [g, dt] = [Math.abs(this.state.gravity), P.probeDtS];
        const [kL, kD] = [F.k * F.cLs, F.k * 2 * F.cd0];
        // DER ANLAUF IN RUHIGER LUFT (`_laufSchritt`, derselbe wie im Spiel): hebt er nicht ab, fliegt hier keiner
        let [a, V, t] = [0, 0, 0];
        for (; t < P.probeS; t += dt) {
            const [ax, az] = [x + ex * a, z + ez * a];
            const tan = H(ax, az) - H(ax + ex, az + ez);
            const L = this._laufSchritt(F, V, tan, 0, dt);
            if (L.halt) return 0;
            if (L.ab) break;
            V = L.V;
            a += (V * dt) / Math.sqrt(1 + tan * tan);
        }
        if (!(t < P.probeS)) return 0;
        const tan0 = H(x + ex * a, z + ez * a) - H(x + ex * (a + 1), z + ez * (a + 1));
        const c0 = 1 / Math.sqrt(1 + tan0 * tan0);
        [x, z] = [x + ex * a, z + ez * a];
        let [s, h, vs, vh] = [0, H(x, z) + P.hueftM + hu, V * c0, -V * tan0 * c0];
        for (; t < P.probeS; t += dt) {
            const u = Math.hypot(vs, vh);
            [vs, vh] = [vs + (-kD * u * vs - kL * u * vh) * dt, vh + (-kD * u * vh + kL * u * vs - g) * dt];
            [s, h] = [s + vs * dt, h + vh * dt];
            // die Hülle folgt der Anströmung (das Leitwerk): im Sinken um γ geneigt senkt sich ihre Nase um hx sin γ
            const [ax, az, cg, sg] = [
                x + ex * s,
                z + ez * s,
                vs / Math.hypot(vs, vh),
                Math.max(0, -vh) / Math.hypot(vs, vh),
            ];
            const boden = h - hu * cg;
            if (boden - hx * sg < H(ax + ex * hx * cg, az + ez * hx * cg)) return s;
            if (boden < H(ax - ex * hx, az - ez * hx)) return s; // der Schwanz: das Leitwerk dreht ihn erst in τ, er hängt noch
            if (boden < Math.max(H(ax + ez * hz, az - ex * hz), H(ax - ez * hz, az + ex * hz))) return s;
        }
        return s;
    }

    // DER GLEITER STEHT AM STARTPLATZ (mensch.fahrzeug.form#3): an der Kante des Orts (`_startplatzOrt`) das Werk `STARTPLATZ.werk` als
    // freier Körper auf dem Grund, die Nase gegen den Wind, an einem Pflock (`_freiLeine`, leineM Lose) — die Luft hebt ihn, wenn
    // sie ihn trägt (`_freiFlug`), die Leine hält ihn, bis der Flieger anläuft (`_gleiterStart`). Je Schlüssel einmal je Sitzung.
    // Leser: der Ort (`_anlegerLegen`, sein Erlebnis), die Linse. Rückgabe der Eintrag oder null.
    _startplatzLegen(x, z, schluessel) {
        const M = this._startplatz || (this._startplatz = new Map());
        if (M.has(schluessel)) return M.get(schluessel);
        const P = AnazhRealm.STARTPLATZ;
        const bp = (this.state.blueprints || {})[P.werk];
        M.set(schluessel, null);
        if (!bp) return null;
        const o = this._startplatzOrt(x, z, bp);
        if (!o) return null;
        // EIN Hang, EIN Gleiter: fand der Startplatz eines Nachbar-Orts dieselbe Kante (näher als die Spannweite), fliegt dort
        // schon einer (am Bild 4.12.: dorf:d:7 und dorf:2,-1 standen 3,6 m auseinander, ihre Flügel ineinander)
        for (const s of M.values()) if (s && Math.hypot(s.ort.x - o.x, s.ort.z - o.z) < bp.huelle.size.z) return null;
        const same = this._rollGenome(schluessel, "startplatz");
        const e = this.spawnArchitecture(
            P.werk,
            { x: o.x, y: this._terrainMacroSurfaceY(o.x, o.z) + 0.55, z: o.z },
            {
                seed: Math.floor(same.axis("gleiter") * 4294967296) >>> 0,
                rotationY: o.phi,
                silent: true,
                precise: true,
                ausGesetz: true,
            }
        );
        if (e && e._frei) e._frei.leine = { x: o.x, z: o.z, l: P.leineM };
        const s = e ? { e, ort: o } : null;
        M.set(schluessel, s);
        return s;
    }

    // DER FLIEGER LÄUFT AN (mensch.fahrzeug.form#3, `_fliegerTakt` nach STARTPLATZ.rastS am Pflock): weht der Wind höher als
    // windMaxMs oder mehr als rueckenMs von hinten, wartet er (Lilienthal lief nie mit dem Wind). Sonst gibt der Pflock den Gleiter
    // frei, der Flieger stellt ihn auf den Anstellwinkel des besten Gleitens über den Hang (`_flugPolare`), hebt ihn an die Hüfte
    // (STARTPLATZ.hueftM) und läuft bergab los (`_freiFlieger`, der Anlauf). Rückgabe: läuft er.
    _gleiterStart(e) {
        const K = e && e._frei;
        const Z = K && K.flieger;
        if (!K || !K.flug || !Z) return false;
        const P = AnazhRealm.STARTPLATZ;
        const uhr = this.state.spielZeit;
        const [tx, tz] = [Math.cos(Z.ort.phi), -Math.sin(Z.ort.phi)];
        const w = this._windAt(K.p[0], K.p[2], this.state._simZeit, this._freiWindAus || (this._freiWindAus = {}));
        if (w.ms > P.windMaxMs || w.ms * (w.x * tx + w.z * tz) > P.rueckenMs) {
            Z.seit = uhr - P.rastS + P.fragS; // in fragS fragt er den Wind wieder
            return false;
        }
        Z.phase = "lauf";
        Z.V = 0;
        Z.lauf = [K.p[0], K.p[2], 0]; // der Anlauf: sein Anfang und der Weg über Grund (`_freiFlieger`)
        Z.seit = uhr;
        K.leine = null;
        K.flugS = 0;
        K.flugProben = null;
        this._freiWecken(K);
        this._gleiterLage(K, Z.ort.phi, K.flug.alpha, P.hueftM);
        return true;
    }

    // DIE LAGE DES GLEITERS (`_freiFlieger`, `_fliegerHeim`): die Gier φ der Nase (die Achse x des Körpers), die Nase um th über die
    // Waagrechte; die Mitte über (K.p[0], K.p[2]) mit dem Boden der Hülle `hoch` über dem Grund (getragen: an der Hüfte).
    _gleiterLage(K, phi, th, hoch) {
        const q = K.q;
        const [cy, sy, cp, sp] = [Math.cos(phi / 2), Math.sin(phi / 2), Math.cos(th / 2), Math.sin(th / 2)];
        [q[0], q[1], q[2], q[3]] = [cy * cp, sy * sp, sy * cp, cy * sp];
        K.p[1] = this._terrainMacroSurfaceY(K.p[0], K.p[2]) + hoch + K.halb[1];
        K.w[0] = K.w[1] = K.w[2] = 0;
        this._freiLage(K);
    }

    // DER FLIEGER STEHT (die Rast am Pflock, nach der Landung, nach dem abgebrochenen Anlauf): er hält den Gleiter waagrecht, die Nase
    // nach φ, auf seinen Füßen — der Boden der Hülle an seiner Hüfte (STARTPLATZ.hueftM, die Sohle des Plans auf dem Grund);
    // Lilienthal landete auf den Füßen und legte den Apparat nie auf den Hang. Er ruht (der Löser rechnet ihn nicht), bis der
    // Flieger anläuft (`_gleiterStart` weckt ihn).
    _fliegerSteht(K, phi) {
        this._gleiterLage(K, phi, 0, AnazhRealm.STARTPLATZ.hueftM);
        K.v[0] = K.v[1] = K.v[2] = 0;
        K.schlaf = true;
        this._freiZeigen(K);
        this._segelZeigen(K);
    }

    // DER ANLAUF NACH LILIENTHAL (`_freiFlieger` im Spiel, `_gleitBahn` zur Probe — EIN Gesetz): der Flieger trägt den Gleiter
    // auf dem Anstellwinkel des besten Gleitens (c_L*, c_D = 2 c_D0, `_flugPolare`) den Hang hinab, das Tempo V längs des Hangs
    // (Neigung tan σ, bergab positiv), u = V − Rückenwind durch die Luft. Längs des Hangs zieht die Schwere g sin σ, die Luft
    // bremst mit k c_D u², die Beine schieben bis laufMs (in laufS). ER HEBT AB, sobald der Auftrieb k c_L* u² das Gewicht quer
    // zum Hang g cos σ trägt; er BRICHT AB, wenn die Beine nicht mehr schieben (V ≥ laufMs) und der Hang die Luft nicht mehr
    // überwiegt (g sin σ ≤ k c_D u²). Am Abheben gilt k c_L* u² = g cos σ, also überwiegt der Hang genau, wenn tan σ > c_D ÷ c_L*
    // = 1 ÷ E*: ER FLIEGT NUR VON EINEM HANG, DER STEILER IST ALS SEIN GLEITWINKEL (Normalsegelapparat: Gleitzahl 3,6–4, DLR
    // 2016 → 14,0–15,5°). Rückgabe { V, ab, halt }.
    _laufSchritt(F, V, tan, ruecken, dt) {
        const P = AnazhRealm.STARTPLATZ;
        const g = Math.abs(this.state.gravity);
        const c = 1 / Math.sqrt(1 + tan * tan);
        const u = V - ruecken;
        const luft = F.k * 2 * F.cd0 * u * Math.abs(u);
        const hang = g * tan * c - luft;
        if (F.k * F.cLs * u * Math.abs(u) >= g * c) return { V, ab: true, halt: false };
        if (V >= P.laufMs && !(hang > 0)) return { V, ab: false, halt: true };
        const bein = V < P.laufMs ? (P.laufMs - V) / P.laufS : 0;
        return { V: Math.max(0, V + (hang + bein) * dt), ab: false, halt: false };
    }

    // DER FLIEGER IM SIM-SCHRITT (nach dem Löser, je wachem Gleiter mit Flieger): IM ANLAUF schreibt der Lauf (`_laufSchritt`)
    // Ort, Tempo und Lage — der Boden der Hülle an der Hüfte über dem Grund; hebt er ab, trägt ihn ab da nur die Luft (`_freiFlug`,
    // das Leitwerk hält α*) mit dem Tempo längs des Hangs. Bricht der Anlauf ab, liegt der Gleiter. IM FLUG endet der Flug mit dem
    // ersten Kontakt ab FREI.flug.messAbS nach dem Abheben (vorher streift der Schwanz den Hang, den er verlässt — gemessen am
    // Platz von d:7: Kontakt 0,1 s nach dem Abheben, danach 60 m Flug): ein Flug mehr (`fluege`), er liegt.
    _freiFlieger(K, dt) {
        const Z = K.flieger;
        const uhr = this.state.spielZeit;
        if (Z.phase === "flug" && K.welt && uhr - Z.ab >= AnazhRealm.FREI.flug.messAbS) {
            Z.phase = "liegt";
            Z.seit = uhr;
            Z.fluege++;
            this._fliegerSteht(K, Math.atan2(-K.v[2], K.v[0]));
            const H = this._huelleStand;
            if (H && H.gleiter) {
                H.gleiter.fluege = Z.fluege;
                H.gleiter.fluege_je_h = +((3600 * Z.fluege) / Math.max(1, uhr - Z.beginn)).toFixed(2);
                this._huelleSprosse();
            }
            return;
        }
        if (Z.phase !== "lauf") return;
        const P = AnazhRealm.STARTPLATZ;
        const Hg = (x, z) => this._terrainMacroSurfaceY(x, z);
        const [tx, tz] = [Math.cos(Z.ort.phi), -Math.sin(Z.ort.phi)];
        // DER ORT DES ANLAUFS ist sein Anfang plus sein Weg (`Z.lauf`), nie der Ort des Körpers: der Löser hat ihn in diesem Schritt
        // schon um v dt verschoben — bis hier schob der Lauf ein zweites Mal, der Gleiter lief doppelt so weit wie sein Tempo
        // erlaubte und hob 24 statt 9 m unter dem Pflock ab, wo der Hang flacher als sein Gleitpfad wird (dorf:3,-2: Bahn der
        // Probe 203 m, im Spiel 22 m bis zum Grund, keine Gleitzahl)
        const Lf = Z.lauf || (Z.lauf = [K.p[0], K.p[2], 0]);
        const [px, pz] = [Lf[0] + tx * Lf[2], Lf[1] + tz * Lf[2]];
        const tan = Hg(px, pz) - Hg(px + tx, pz + tz);
        const w = K.wind || [0, 0, 0, 0, 0];
        const L = this._laufSchritt(K.flug, Z.V, tan, w[3] * tx + w[4] * tz, dt);
        const c = 1 / Math.sqrt(1 + tan * tan);
        if (L.halt || !this._landAt(px + tx, pz + tz, 0.2)) {
            Z.phase = "liegt";
            Z.seit = uhr;
            Z.abbrueche = (Z.abbrueche || 0) + 1;
            this._fliegerSteht(K, Z.ort.phi);
            return;
        }
        Z.V = L.V;
        Lf[2] += Z.V * c * dt;
        K.p[0] = Lf[0] + tx * Lf[2];
        K.p[2] = Lf[1] + tz * Lf[2];
        this._gleiterLage(K, Z.ort.phi, K.flug.alpha - Math.atan(tan), P.hueftM);
        K.v[0] = tx * Z.V * c;
        K.v[1] = -tan * Z.V * c;
        K.v[2] = tz * Z.V * c;
        K.flugS = 0;
        K.flugProben = null;
        if (L.ab) {
            Z.phase = "flug";
            Z.ab = uhr;
            Z.abMs = +Z.V.toFixed(2);
            Z.anlaufM = Math.round(Math.hypot(K.p[0] - Z.ort.x, K.p[2] - Z.ort.z));
        }
    }

    // DER FLIEGER AM ORT (aus dem Takt des Anlegers, `_anlegerTakt`): am Pflock nach rastS läuft er an (`_gleiterStart`); liegt der
    // Gleiter (gelandet oder der Anlauf brach ab), hebt er ihn auf, sobald er ruht (oder nach liegtS), und TRÄGT IHN ZURÜCK an den
    // Startplatz (`_fliegerHeim`) — ein Gang seines Tages, kein Sprung.
    _fliegerTakt() {
        const M = this._startplatz;
        if (!M || !M.size) return;
        const P = AnazhRealm.STARTPLATZ;
        const uhr = this.state.spielZeit;
        for (const [k, s] of M) {
            const K = s && s.e && s.e._frei;
            if (!K || !K.flug) continue;
            // der Flieger gehört zum Platz: er beginnt mit der Rast am Pflock
            let Z = K.flieger;
            if (!Z) {
                Z = K.flieger = { schluessel: k, ort: s.ort, phase: "rast", seit: uhr, beginn: uhr, fluege: 0 };
                this._fliegerSteht(K, s.ort.phi);
            }
            const dt = Math.max(0, uhr - (Z.uhr === undefined ? uhr : Z.uhr));
            Z.uhr = uhr;
            if (Z.phase === "rast" && uhr - Z.seit >= P.rastS) this._gleiterStart(s.e);
            else if (Z.phase === "liegt" && (K.schlaf || uhr - Z.seit >= P.liegtS)) {
                Z.phase = "heim";
                Z.seit = uhr;
            } else if (Z.phase === "heim") this._fliegerHeim(K, Z, dt);
        }
    }

    // DER GANG ZURÜCK (`_fliegerTakt`): der Flieger trägt den Gleiter an der Hüfte geradewegs zum Startplatz, mit dem Tempo, das
    // die Neigung seines Wegs erlaubt (Tobler 1993: W = 6 e^(−3,5 |tan σ + 0,05|) km/h, σ bergauf positiv — 5 km/h in der Ebene,
    // bergauf 20 % 2,5 km/h; steiler als 1/k im Zickzack); der Gleiter folgt ihm ohne Kraft (er schläft, der Löser rechnet ihn nicht). Am Platz legt er ihn mit
    // der Nase gegen den Wind auf den Grund an den Pflock: die Rast beginnt.
    _fliegerHeim(K, Z, dt) {
        const P = AnazhRealm.STARTPLATZ;
        const Hg = (x, z) => this._terrainMacroSurfaceY(x, z);
        const o = Z.ort;
        const [dx, dz] = [o.x - K.p[0], o.z - K.p[2]];
        const r = Math.hypot(dx, dz);
        K.schlaf = true;
        K.v[0] = K.v[1] = K.v[2] = 0;
        if (r <= P.leineM) {
            K.leine = { x: o.x, z: o.z, l: P.leineM };
            Z.phase = "rast";
            Z.seit = this.state.spielZeit;
            Z.gaenge = (Z.gaenge || 0) + 1;
            this._fliegerSteht(K, o.phi);
            return;
        }
        const [ex, ez] = [dx / r, dz / r];
        const G = P.gehen;
        const tan = Hg(K.p[0] + ex, K.p[2] + ez) - Hg(K.p[0], K.p[2]);
        // DIE SERPENTINE: steiler als 1/k (28,6 %) geht er im Zickzack mit der Neigung s* = ±1/k — dort steigt (fällt) er nach
        // Tobler am schnellsten (d/ds [s · e^(−k s)] = 0); geradeaus kommt er dann um s* ÷ |tan σ| langsamer voran
        const sx = 1 / G.k;
        const steil = Math.abs(tan) > sx;
        const s = steil ? Math.sign(tan) * sx : tan;
        const v = (G.kmh / 3.6) * Math.exp(-G.k * Math.abs(s + G.s0)) * (steil ? sx / Math.abs(tan) : 1);
        const d = Math.min(r, v * dt);
        K.p[0] += ex * d;
        K.p[2] += ez * d;
        this._gleiterLage(K, Math.atan2(-ez, ex), 0, P.hueftM);
        Z.wegM = (Z.wegM || 0) + d;
        this._freiZeigen(K, true);
        this._segelZeigen(K);
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_koerper_frei]);

// ===== ATLAS · Koerper/frei — Außen-Konstanten =====
// DER LÖSER DER FREIEN KÖRPER (physik.K3, `_freiSchritt`, der weiche Schritt): Teil-Schritte je Sim-Schritt (240 Hz) und Gänge
// mit Feder je Teil-Schritt; die Feder des Kontakts (Hertz, Dämpfung ζ; der starre Gegner mit doppelter Hertz — Box2D v3: 30 Hz,
// ζ 10) und das höchste Tempo, mit dem sie eine Durchdringung herausdrückt (m/s); der Spalt (m), ab dem ein Punkt vor einer
// Fläche schon ein Kontakt ist (Boden und Bau; Körper an Körper enger — ein weiter Spalt hielt die Kiste über der Seite der
// unteren), dazu sein Weg im Schritt; ab prallMs Aufprall prallt der Körper mit der Stoßzahl seiner Stoffe (`_freiPrallZahl`); ruhig, solange seine
// drei Testpunkte binnen ½ ruheMs · ruheS (0,75 cm) bleiben (`_freiRuhig`, die Kugeln nach Jolt), nach ruheS schläft er; ein Fass trägt je Rand rundPunkte Punkte; die Hülle stempelt neu nach huelleM Weg (dazwischen folgt sie an Ort und Stelle); Grund und
// Bauten gelten umweltM (m) Weg (`_freiUmwelt`).
// DIE GÄNGE je Teil-Schritt (same.physik.koerper#1): 4 Teil-Schritte × 4 Gänge = 16 Gänge der Geschwindigkeit je Sim-Schritt, wie
// Jolt (PhysicsSettings mNumVelocitySteps 10) und Bullet (btContactSolverInfo m_numIterations 10) iterieren — mit EINEM Gang trug
// der erste Kontakt der Fläche den Aufschlag allein (Gauß-Seidel in Reihe): das flach landende Fass (2,5 m/s) drehte 3,5 rad/s um
// seinen Rand, mit vier 0,6 rad/s. Die Kosten mit 100 fallenden Fässern (Werkbank, Stadt) 0,78 → 0,99 ms je Schritt.
// Die Kosten je Schritt mit 100 wachen Kisten (Median; physik.K3#2, Null-Renderer an der Mess-Wiese): das Trümmerfeld (aus 2–4 m
// gefallen) main 4,8 → 0,7 ms, der Haufen 4 hoch main 8,8 → 1,2 ms; die Bank (Node, flacher Boden) 4,2 → 0,93 ms; der Schlaf
// kostet nichts (ruht jeder, rechnet der Löser nicht).
// Die Packung des Lösers (`_freiKoerperPacken`, `_freiKontakt`): Zahlen je wachem Körper und je Kontakt im Puffer.
AnazhRealm.FREI_KONTAKT = 78;
// die Marke eines Baus ohne freien Körper (die Stand-Tafel, `architectures`): vier leere Plätze der Drehung
AnazhRealm.FREI_OHNE_DREHUNG = Object.freeze([null, null, null, null]);
AnazhRealm.FREI_KOERPER = 52;
AnazhRealm.FREI = Object.freeze({
    teile: 4,
    gaenge: 4,
    hertz: 30,
    daempfung: 10,
    schubMs: 3,
    spalt: 0.02,
    spaltKoerper: 0.005,
    prallMs: 0.5,
    ruheMs: 0.05,
    ruheS: 0.3,
    rundPunkte: 16,
    // der Fuss je Rand trägt, sobald die Achse weiter als 45° von der Normale des Grunds steht (das Fass liegt eher, als es steht)
    fussLiegt: Math.SQRT1_2,
    huelleM: 0.5,
    umweltM: 0.3,
    // DIE LUFT AM KÖRPER (same.physik.flug#1): der Widerstand je Fläche der Hülle c_w nach Hoerner (Fluid-Dynamic Drag 1965,
    // 3-12/3-16): die dünne Platte quer 1,17, der Würfel 1,05 — dazwischen nach der Tiefe der Fläche durch ihre Breite
    // (`_freiLuftZahl`); die kurze Walze quer angeströmt 0,8 (L/D 1–2). Dichte und Wind sind die der EINEN Luft
    // (vehicle:FAHR.luft.rho, `_windAt`). Der Wind am Körper gilt windM quer und windS lang (`_freiLuftPacken`): die feinste
    // Gestalt des Winds ist die Böe (λ = 2π / WIND_BOE.k = 164 m; ihr Gang k · 0,9 · 24 m/s im Sturm: in 0,1 s ≤ 5 % des Winds,
    // auf 1 m 1,7 % der Böe) und die Gasse (Häuser-Schlucht, Meter); die Feder (Platte 25 × 5 cm, 1,9 g) sinkt nach Hoerner
    // √(2 m g / (ρ c_w A)) = 1,45 m/s, aus 2 m in 1,50 s gegen den Stein 0,65 s (Vakuum 0,64 s).
    // DIE KUGEL (same.physik.flug#2): c_w unter der Krise 0,47 (Hoerner 1965, 3-7: die Kugel unterkritisch), über ihr 0,25
    // (Goff & Carré 2009, der Fußball im Flug), die Krise des Fußballs bei Re 2,2–3,0 · 10⁵ (Asai, Seo, Kobayashi & Sakashita,
    // Sports Engineering 10, 101, 2007: die Nähte senken sie unter die der glatten Kugel, 3,5–4 · 10⁵); die Magnus-Kraft nach
    // Sawicki, Hubbard & Stronge 2003 (C_L = steil · S unter S knick, sonst sockel + anstieg · S). DER DRALL ZERFÄLLT im Flug
    // nach der Form von James & Haake 2008 (dω/dt ∝ ω · |u|): das Reib-Moment drallZerfall · ½ ρ A r² · ω |u| durch die
    // Trägheit — die Zahl aus dem Band der Messungen am Fußball: 4–8 % Drall-Verlust bis zum Scheitel (Hochgeschwindigkeits-
    // Kamera, „Trajectory analysis of a soccer ball“), ≈ 10 % über den Freistoß (Goff & Carré); 0,06 gibt dem Ball Gr. 5
    // (I ≈ ⅔ m r²) 0,46 % je Meter Weg durch die Luft: 25 m/s, Scheitel nach 14 m → 6,3 %, 22 m → 9,6 %.
    luft: Object.freeze({
        cwPlatte: 1.17,
        cwWuerfel: 1.05,
        cwWalzeQuer: 0.8,
        windM: 1,
        windS: 0.1,
        cwKugel: 0.47,
        cwKugelUeber: 0.25,
        reKrise: Object.freeze([2.2e5, 3.0e5]),
        magnus: Object.freeze({ knick: 0.1, steil: 1.5, sockel: 0.09, anstieg: 0.6 }),
        drallZerfall: 0.06,
    }),
    // DER PRALL (same.physik.flug#2, `_freiPrallZahl`): der weichere fließt, wo die Hertz-Pressung p₀ das fliessDruck-fache
    // seiner Streckgrenze σ_Y erreicht (Tabor; Johnson 1985, §6.2); darüber e_σ = thornton · (V_Y / V)^¼ (Thornton 1997).
    // Der Rück-Stoß löst die Fläche in gaenge Gängen, wie Bullet die Stoßzahl im Geschwindigkeits-Löser mit allen Kontakten
    // zugleich iteriert (btContactSolverInfo m_numIterations 10; Box2D v2 löste die Zwei-Punkt-Fläche im Block, Catto/Gregorius).
    prall: Object.freeze({ fliessDruck: 1.6, thornton: 1.185, gaenge: 10 }),
    // DAS WASSER AM KÖRPER (same.physik.flug#3, `_freiWasserPacken`, `_freiAuftrieb`): Spiegel und Strömung gelten leseM quer
    // und leseS lang (das Ufer ändert den Spiegel auf Metern, die Welle in Zehntel-Sekunden); der Auftrieb rechnet je Zelle
    // der Hülle, zellen je Achse (`_freiZellen`: die aufrechte Kiste trägt damit exakt, die gekippte und die Walze je Zelle
    // gerade geschnitten).
    wasser: Object.freeze({ leseM: 0.5, leseS: 0.1, zellen: 4 }),
    // DER FLÜGEL (mensch.fahrzeug.form#3, `_flugPolare`, `_freiFlug`): der Profil-Widerstand der einlagig bespannten, gewölbten
    // Fläche c_d 0,08 (ANNAHME: die offene Rippe mit Tuch, ohne Unterseite, bei c_L ≈ 1), der Abriss über |α| 15° (ANNAHME: die
    // dünne gewölbte Platte), das Leitwerk dreht den Körper mit τ 0,3 s in den Wind (ANNAHME), gemessen wird ab 3 s im Flug (das
    // Anlaufen klingt ab). Das Band der Gleitzahl: der Normalsegelapparat
    // Lilienthals, 6,7 m Spannweite, 13,6 m², 20 kg — DLR 2016 (der Nachbau im Windkanal DNW-LLF): Gleitzahl 3,6 bis knapp 4,
    // das Mittel 3,8 ± 15 % (die Toleranz der Station).
    flug: Object.freeze({
        cdProfil: 0.08,
        abrissRad: (15 * Math.PI) / 180,
        leitwerkS: 0.3,
        messAbS: 3,
        gleitzahl: Object.freeze({ soll: 3.8, tol: 0.15 }),
    }),
    // DER SEGLER (mensch.fahrzeug.medium#3, `_freiSegeln`, `_freiSegler`): das Band der Wende 80–100° (die Karte; „hart am
    // Wind“ ≈ 45° zum wahren Wind, je nach Rigg 35° bis über 80° — Wikibooks Sailing, Points of sail; die Bahn zwischen zwei
    // Schlägen das Doppelte), die Höhe am Wind > 0, die Rollperiode ± 15 % um T = 2π k ÷ √(g · GM) (IMO IS Code 2008, Teil A
    // 2.3.4: T = 2 C B ÷ √GM, C B = 2π k ÷ √g). Die Schot: der Anstellwinkel des Tuchs 0,8 des Abrisses (12°: c_L 1,35 an der
    // Wölbung 1/10, Marchaj 1979: c_L,max weicher Segel 1,3–1,5), der Baum hart am Wind 12° aus der Mitte (ANNAHME: die
    // Schot am Heck-Eck), höchstens 85° (die Wanten). Das Schwert: c_d 0,01 (das glatte Brett, Reibung beider Seiten, Hoerner
    // 1965, 2-5). Der Steuer-Riemen: τ 3 s, der kleinste Wende-Kreis eine
    // Floß-Länge, stehend wriggt er 0,1 rad/s (ANNAHME). Der Segler: β voll und bei 5° über β_min (ANNAHME), auf ± 10° (ruhigRad), gemessen ab 20 s
    // nach der Wende, je Schlag ≥ 20 s; Schläge 60–180 s, die Hülse der Anlieger-Linie 5°, das Wasser 3 Längen voraus muss das
    // Floß mit 0,3 m unter den Stämmen tragen (das Schwert zieht er im Flachen); hinaus 150 m in Luv, nach 900 s heim, angelegt binnen 3 m, am Pflock 120 s
    // Rast, er legt ab zwischen 0,8 m/s Wind und 10,8 m/s (Beaufort 6, Starkwind: das offene Boot bleibt am Pflock oder kehrt heim — WMO-Beaufort-Skala 10,8–13,8 m/s) und springt mit 80 kg und 1,5 m/s an Bord (ANNAHME: ein Schritt vom Steg, 0,1 m tief); seine Höhe am Wind vor der ersten Messung 50° (ANNAHME). Die Rolle: Ausschlag ≥ 0,1°,
    // das Mittel über 3 Perioden, die Periode aus 3 Zyklen binnen 12 Perioden nach dem Stoß.
    segel: Object.freeze({
        wende: Object.freeze([80, 100]),
        rollTol: 0.15,
        trimRad: (12 * Math.PI) / 180,
        schotMinRad: (12 * Math.PI) / 180,
        schotMaxRad: (85 * Math.PI) / 180,
        cdSchwert: 0.01,
        steuerS: 3,
        wendeKreisL: 1,
        skullRads: 0.1,
        ruhigRad: (10 * Math.PI) / 180,
        einS: 20,
        messS: 20,
        schlagS: Object.freeze([60, 180]),
        huelseRad: (5 * Math.PI) / 180,
        fluchtL: 3,
        luftM: 0.3,
        ausM: 150,
        ausS: 900,
        anlegM: 3,
        rastS: 120,
        windMinMs: 0.8,
        windMaxMs: 10.8,
        seglerKg: 80,
        sprungMs: 1.5,
        hoeheRad: (50 * Math.PI) / 180,
        zugabeRad: (5 * Math.PI) / 180,
        rollMinRad: (0.1 * Math.PI) / 180,
        rollMittelT: 3,
        rollZyklen: 3,
        rollFenster: 12,
    }),
});

// DER STARTPLATZ DES GLEITERS (mensch.fahrzeug.form#3, `_startplatzOrt`, `_gleitBahn`, `_startplatzLegen`, `_gleiterStart`):
// 16 Richtungen je 10 m bis 800 m vom Ort (ANNAHME); die Kante fällt binnen 5 m um mehr als 2 m (die Vorwahl, ehe die Probe
// fliegt); die Probe je 0,05 s bis 60 s; die Bahn mindestens 60 m (ANNAHME) — Lilienthal flog vom Gollenberg aus 70 m Höhe
// rund 250 m weit (DLR 2016); die Hüfte des Fliegers 0,93 m über dem Grund (Drillis & Contini 1966: Hüfthöhe 0,530 der
// Körperhöhe, bei 1,75 m), der Pflock lässt 0,5 m Lose. DER ANLAUF (`_laufSchritt`): die Beine schieben bis 5 m/s, in 1 s
// (ANNAHME: wenige Schritte bergab mit 20 kg an den Armen), den Rest gibt der Hang — das Abheben bei v* = √(g ÷ (k c_L*)):
// der Normalsegelapparat (13,6 m², 20 kg + Flieger) flog „bis 50 km/h“ (DLR 2016), das Gesetz trägt ihn mit 115 kg bei 10,5 m/s
// (38 km/h, 8,6 kg/m²). DER FLIEGER: nach 120 s Rast am Pflock (ANNAHME, wie der Segler) läuft er an, wenn der Wind höchstens
// 9,8 m/s weht (19 kn: so viel hielt der Nachbau im Windkanal, DLR 2016 / AOPA) und höchstens 1,5 m/s von hinten (Beaufort 1,
// „leiser Zug“, WMO: ruhige Luft zählt); sonst fragt er in 10 s wieder. Der gelandete Gleiter ruht oder liegt 10 s (ANNAHME),
// dann trägt er ihn zurück nach Tobler (1993, die Wander-Funktion: 6 km/h · e^(−3,5 |Steigung + 0,05|)).
AnazhRealm.STARTPLATZ = Object.freeze({
    werk: "gleiter",
    richtungen: 16,
    sucheM: 800,
    schrittM: 10,
    kanteM: 5,
    kanteTiefM: 2,
    probeDtS: 0.05,
    probeS: 60,
    bahnMinM: 60,
    hueftM: 0.93,
    leineM: 0.5,
    laufMs: 5,
    laufS: 1,
    rastS: 120,
    windMaxMs: 9.8,
    rueckenMs: 1.5,
    fragS: 10,
    liegtS: 10,
    gehen: Object.freeze({ kmh: 6, k: 3.5, s0: 0.05 }),
});
