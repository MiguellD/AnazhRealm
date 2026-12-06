// klang-motor.worklet.js — DER MOTOR ALS KÖRPER (omen-klang-2, erleben.klang.ereignis S2): ein Verbrennungsmotor, Probe für Probe
// gerechnet, als AudioWorklet (Prozessor "omen-motor") und in node (globalThis.__klangMotor.MotorModell, dieselbe Rechnung).
// Bis hier klang der Motor aus EINER Fourier-Tafel je Gattung: saubere, stehende Harmonische — eine Orgel. Ein Motor ist ein
// Rohr-System, in das Zylinder Druckstöße werfen, und kein Stoß gleicht dem vorigen:
//   (1) DER STOSS je Zylinder beim Öffnen des Auslasses (Blowdown, ≈ 90° Kurbel): Anstieg und Abklingen, Stärke aus der Last,
//       je Arbeitsspiel um einige % anders in der Stärke (Zyklus-Schwankung: Heywood, „Internal Combustion Engine
//       Fundamentals“, Kap. 9: COV des indizierten Mitteldrucks ~1–3 % im Lauf, bis ~10 % im Leerlauf), dazu Verbrennungs-
//       Rauschen im Stoß. NIE in der Zeit: das Auslassventil öffnet die Nockenwelle bei festem Kurbelwinkel (Steuerzeit
//       „Auslass öffnet“, ≈ 50° vor UT) — die Verbrennung streut, wann ihr Druck gipfelt (einige ° Kurbel), aber der Stoß
//       beginnt mit dem Ventil; was sie streut, ist der Druck, den das Ventil vorfindet: die Stärke des Stoßes. Im Schub (kein Kraftstoff) nur der Pump-Stoß, selten ein Nachbrennen (Knall); am Begrenzer fallen
//       Zündungen aus (Kraftstoff-Abschaltung).
//   (2) DER KRÜMMER je Zylinder: ein Wellenleiter (Verzögerungsleitung) seiner Länge, am Ventil geschlossen (Reflexion +), am
//       Sammler offen auf den größeren Querschnitt (Reflexion −) — je Zylinder und Bank verschieden lang: daher das Grummeln.
//   (3) DER SAMMLER je Bank → das Rohr mit Schalldämpfer → das OFFENE ENDE: Reflexion mit Vorzeichen-Umkehr und Tiefpass (hohe
//       Frequenzen strahlen ab), abgestrahlt wird die Ableitung des Flusses (Kugelstrahler).
//   (4) DAS ANSAUGEN: der Sog jedes Ansaug-Hubs und das Rauschen des Stroms durch die Resonanz des Ansaugrohrs, mit der
//       Füllung (der Drossel) lauter.
//   (5) DIE MECHANIK: der Ventiltrieb klickt je Zylinder und Spiel; der Diesel nagelt (Verbrennungs-Stoß durch den Block).
// Nach: A. Yaghi, engine-sim (quelloffen; Abgas je Zylinder als Wellenleiter → Sammler → Schalldämpfer → offenes Ende);
// S. Baldan, H. Lachambre, S. Delle Monache, P. Boussard, „Physically informed car engine sound synthesis for virtual and
// augmented environments“, IEEE SIVE 2015; A. Farnell, „Designing Sound“ (MIT Press 2010), Kap. Engines.
// Parameter je Probe-Block (k-rate): upm (Kurbel-Drehzahl), last (−1 Schub … 0 … 1 Volllast), doppler (die Zeit der Quelle am
// Ohr: der ganze Körper läuft um diesen Faktor schneller — Takt und Rohr-Resonanzen gleich).
/* global registerProcessor, AudioWorkletProcessor, sampleRate */
(function (root) {
    "use strict";
    var C_ABGAS = 500; // m/s: Schall im heißen Abgas (c = 20,05·√T: ≈ 350 °C … 500 °C)
    var C_LUFT = 343;
    // DIE FÜLLUNG (omen-klang-4): die Last des Fahr-Gesetzes (Anteil am Volllast-Moment, `fahrtAntrieb`) bestimmt, wie viel
    // Ladung der Zylinder trägt, und damit den Druck, den das Auslassventil vorfindet — die Stärke des Stoßes.
    //   Der OTTO drosselt die Luft: Füllung φ = Saugrohrdruck / Umgebung, im Leerlauf ≈ 0,3 (Heywood, „Internal Combustion
    //     Engine Fundamentals“, Kap. 7: Saugrohrdruck im Leerlauf 0,2–0,35 bar), unter Volllast 1; der Kraftstoff folgt der Luft.
    //   Der DIESEL drosselt nicht (φ = 1): die Last ist die Einspritzmenge, im Leerlauf ≈ 10 % der vollen (GEWÄHLT).
    //   Der DRUCK beim Öffnen des Auslasses ∝ φ · (1 + (τ − 1) · Kraftstoff-Anteil): verbrannte Ladung steht dort etwa τ = 4-mal
    //     so hoch wie geschleppte (Heywood Kap. 1/9: gezündet 3–5 bar, geschleppt um 1 bar), bezogen auf Volllast. Im Schub
    //     ohne Kraftstoff pumpt der Otto also φ_leer / τ ≈ 0,08, der Diesel 1/τ = 0,25 (er saugt ungedrosselt).
    //   Das ANSAUGEN rauscht mit dem Fluss durch die Drossel: ∝ φ.
    //   DER FLUSS des Stoßes: die Ladung verlässt den Zylinder in der Zeit des Auslass-Hubs (∝ 1 / U/min) — dieselbe Masse in
    //     kürzerer Zeit, der Fluss steigt mit der Drehzahl (bezogen auf `bezugUpm`, wo die Eichung des Pegels gilt).
    var FUELLUNG = { leer: 0.3, dieselLeer: 0.1, tau: 4, bezugUpm: 3000 };
    // die Ecken je Probe-Rate (omen-klang-3: bis hier je Probe fest gerechnet — bei 48 kHz diese Ecken, in node bei 24 kHz die
    // Hälfte): das offene Ende strahlt die Höhen ab (Tiefpass der Reflexion), die Mündung trägt keinen Gleichfluss (Hochpass)
    var RAND_HZ = 3290,
        MUENDUNG_HZ = 40;
    // DER LADER (Koordinator 6.12.: „der Turbo kommt aus der Form, und man hört ihn“) — Zustand je Block aus dem Fahr-Schritt
    // (vehicle-core `laderTakt`: Wellen-Drehzahl, Ladedruck, abgeblasene Ladung):
    //   DIE TURBINE im Abgas nimmt dem Stoß, was der Verdichter dem Zylinder gibt (die Ladung ∝ p, die Entspannung über der Turbine
    //     ∝ 1/p), und sie dämpft ihn darüber als Zweitor (Tiikoja, Rämmal, Åbom, Bodén, „Investigations of Automotive Turbocharger
    //     Acoustics“, SAE 2011-01-1525: die Durchgangs-Dämpfung der Turbine, zu den Höhen steigend): 6 dB (GEWÄHLT, die Zahl der
    //     Messung ist hier nicht übertragbar) und breiter (der Stoß 220° statt 160°: die Schaufeln glätten ihn). Der Turbo klingt
    //     gedämpft gegenüber dem Sauger.
    //   DAS PFEIFEN des Verdichters: die Schaufeln passieren den Einlauf mit Schaufelzahl × Wellen-Drehzahl (die vollen Schaufeln
    //     des Einlaufs, GEWÄHLT 6 je Rad), dazu die erste Ordnung der Welle (die Rest-Unwucht des Läufers, 6 dB leiser, GEWÄHLT);
    //     laut mit dem Druckhub (der Verdichter arbeitet) und leise im Freilauf. Die Pegel GEWÄHLT: bei 1 bar Ladedruck ≈ 20 dB
    //     unter dem Abgas am Heck.
    //   DAS ABBLASEN: schließt die Drossel unter Ladedruck, lässt das Schubumluft-Ventil die Ladung zurück vor den Verdichter (ein
    //     offenes Abblas-Ventil ins Freie, `abblasen: "offen"`, ist 9 dB lauter, GEWÄHLT) — ein Rauschen im Band des Ventils
    //     (2,4 kHz, GEWÄHLT), die Stärke mit der Wurzel der abgelassenen Ladung (der Strom durch die Öffnung ∝ √Δp).
    var LADER = { turbine: 0.5, schaufeln: 6, pfeif: 0.02, unwucht: 0.5, frei: 0.08, abblasHz: 2400, abblasQ: 0.9, abblas: 0.25, umluft: 0.35 };
    function Zufall(saat) {
        var s = saat >>> 0 || 0x9e3779b9;
        this.z = function () {
            s ^= s << 13;
            s >>>= 0;
            s ^= s >>> 17;
            s ^= s << 5;
            s >>>= 0;
            return s / 4294967296;
        };
    }
    function Ring(n) {
        var m = 1;
        while (m < n) m <<= 1;
        this.b = new Float32Array(m);
        this.m = m - 1;
    }
    // lineare Lesung d Proben zurück (d gebrochen) vom Schreib-Index w
    function lies(r, w, d) {
        var x = w - d,
            i = Math.floor(x),
            f = x - i;
        return r.b[i & r.m] * (1 - f) + r.b[(i + 1) & r.m] * f;
    }
    // zweipoliger Resonator (Bandpass, Spitze 1) — Zustand im Objekt
    function Band(hz, q, sr) {
        this.setze = function (f) {
            var w = (2 * Math.PI * Math.min(f, 0.45 * sr)) / sr,
                al = Math.sin(w) / (2 * q),
                a0 = 1 + al;
            this.b0 = al / a0;
            this.a1 = (-2 * Math.cos(w)) / a0;
            this.a2 = (1 - al) / a0;
        };
        this.x1 = this.x2 = this.y1 = this.y2 = 0;
        this.setze(hz);
    }
    Band.prototype.tick = function (x) {
        var y = this.b0 * (x - this.x2) - this.a1 * this.y1 - this.a2 * this.y2;
        this.x2 = this.x1;
        this.x1 = x;
        this.y2 = this.y1;
        this.y1 = y;
        return y;
    };
    // bau: { zylinder, zuend: [{ grad, bank, kruemmerM }], baenke: [{ rohrM, daempferHz }], ansaugM, begrenzerUpm, leerlaufUpm,
    //        diesel, schwankung: { lauf, leer }, rauh, eich }
    function MotorModell(bau, sr, saat) {
        var B = bau || {};
        this.sr = sr;
        this.z = new Zufall(saat || 1).z;
        this.zuend = (B.zuend || [{ grad: 0, bank: 0, kruemmerM: 0.4 }]).map(function (c) {
            return { grad: c.grad, bank: c.bank | 0, L: c.kruemmerM || 0.4 };
        });
        this.baenke = (B.baenke || [{ rohrM: 0.9, daempferHz: 1600 }]).map(function (b) {
            return { L: b.rohrM || 0.9, dHz: b.daempferHz || 1600, pegel: b.pegel != null ? b.pegel : 1, weg: b.wegM || 0, lp: 0, mu: 0, mu2: 0, hp: 0, ab: 0 };
        });
        this.begrenzer = B.begrenzerUpm || 6500;
        this.leerlauf = B.leerlaufUpm || 800;
        this.diesel = !!B.diesel;
        var S = B.schwankung || {};
        this.sLauf = S.lauf != null ? S.lauf : 0.02; // σ der Stoß-Stärke unter Last (Heywood: COV_imep 1–3 %)
        this.sLeer = S.leer != null ? S.leer : 0.06; // … im Leerlauf (bis ~10 %)
        this.rauh = B.rauh != null ? B.rauh : this.diesel ? 0.4 : 0.12;
        this.eich = B.eich || 1;
        this.stossMass = B.stoss || 1; // Hubraum je Zylinder / 0,5 l
        this.turbo = !!B.turbo;
        var LB = B.lader || {};
        this.schaufeln = LB.schaufeln || LADER.schaufeln;
        this.abblasPegel = LADER.abblas * (LB.abblasen === "offen" ? 1 : LADER.umluft);
        this.phiW = 0;
        this.phiB = 0;
        this.abblasBand = new Band(LADER.abblasHz, LADER.abblasQ, sr);
        this.knall = !!B.knall; // ohne Schub-Abschaltung des Kraftstoffs kann im Schub Gemisch im heißen Rohr nachbrennen
        this.durch = B.durch != null ? B.durch : 0.056; // was der Topf über seiner Ecke höchstens durchlässt
        this.cAbgas = B.cAbgas || C_ABGAS;
        // EIN Teil allein (die Messung in node: "abgas" | "ansaug"); ohne Angabe klingen alle
        this.gAbgas = B.teil === "ansaug" ? 0 : 1;
        this.gAnsaug = B.teil === "abgas" ? 0 : 1;
        this.gMech = B.teil ? 0 : 1;
        // die zweite Mündung: ihr Weg in der Luft bis zum Ohr
        this.ringL = new Ring(Math.ceil((2 * sr) / C_LUFT) + 8);
        this.ringL2 = new Ring(Math.ceil((2 * sr) / C_LUFT) + 8);
        var maxL = 0,
            maxR = 0,
            i;
        for (i = 0; i < this.zuend.length; i++) maxL = Math.max(maxL, this.zuend[i].L);
        for (i = 0; i < this.baenke.length; i++) maxR = Math.max(maxR, this.baenke[i].L);
        var proM = sr / (B.cAbgas || C_ABGAS);
        this.ringK = this.zuend.map(function () {
            return new Ring(Math.ceil(2.4 * maxL * proM) + 8);
        });
        this.ringR = this.baenke.map(function () {
            return new Ring(Math.ceil(2.4 * maxR * proM) + 8);
        });
        this.w = 0;
        this.kurbel = 0; // die Kurbel in ° seit dem Start (ungefaltet: je Zylinder wartet das nächste Spiel, nie dasselbe zweimal)
        // je Zylinder: der Stoß (t s seit Beginn, dauer, amp, rauh) und der nächste Winkel „Auslass öffnet“
        this.stoss = this.zuend.map(function (c) {
            return { t: -1, dauer: 0.004, amp: 0, rauh: 0, ziel: c.grad, ans: -1e9, ansAmp: 0, klick: -1e9 };
        });
        this.ansaug = new Band(C_LUFT / (4 * (B.ansaugM || 0.35)), 3.5, sr);
        this.block = new Band(this.diesel ? 1700 : 1100, 1.2, sr);
        this.g1 = 0;
        this.hatG = false;
    }
    MotorModell.prototype.gauss = function () {
        if (this.hatG) {
            this.hatG = false;
            return this.g1;
        }
        var u = Math.max(1e-9, this.z()),
            v = this.z(),
            r = Math.sqrt(-2 * Math.log(u));
        this.g1 = r * Math.sin(2 * Math.PI * v);
        this.hatG = true;
        return r * Math.cos(2 * Math.PI * v);
    };
    // ein Stoß beginnt: Art aus Last, Begrenzer und Zufall
    MotorModell.prototype.zuende = function (k, upm, last) {
        var s = this.stoss[k],
            anteil = Math.max(0, Math.min(1, (upm - this.leerlauf) / Math.max(1, this.begrenzer - this.leerlauf)));
        // der Auslass-Hub: Vorauslass und Ausschieben, ≈ 160° Kurbel; die Turbine glättet den Stoß (sie nimmt ihm Energie: breiter,
        // schwächer)
        var blow = ((this.turbo ? 220 : 160) / Math.max(60, upm * 6)) * 1;
        s.t = 0;
        s.dauer = Math.max(0.0015, blow);
        var schwank = this.sLeer + (this.sLauf - this.sLeer) * Math.min(1, anteil * 3 + Math.max(0, last) * 0.5);
        // gezündet ab Last 0 (der Leerlauf-Regler hält den Motor), am Begrenzer fallen Zündungen aus; −1 ist der Schub ohne Kraftstoff
        var brennt = last >= 0 && !(upm >= 0.999 * this.begrenzer && this.z() < 0.6);
        var lz = Math.max(0, Math.min(1, last)), FU = FUELLUNG;
        var phi = this.diesel ? 1 : last >= 0 ? FU.leer + (1 - FU.leer) * lz : FU.leer;
        var kraftstoff = !brennt ? 0 : this.diesel ? FU.dieselLeer + (1 - FU.dieselLeer) * lz : 1;
        var druck = (this.stossMass * (this.turbo ? LADER.turbine : 1) * phi * (1 + (FU.tau - 1) * kraftstoff) * (upm / FU.bezugUpm)) / FU.tau;
        if (brennt) {
            s.amp = druck * Math.max(0.2, 1 + schwank * this.gauss());
            s.rauh = this.rauh * (0.5 + 0.5 * lz);
        } else if (this.knall && last <= -0.9 && anteil > 0.25 && this.z() < 0.004) {
            // Nachbrennen im Schub (nur ohne Schub-Abschaltung: der Vergaser gibt weiter Gemisch): ein kurzer, harter Knall
            s.amp = 1.6 * this.stossMass;
            s.rauh = 1.2;
            s.dauer *= 0.5;
        } else {
            s.amp = druck * (1 + 0.1 * this.gauss()); // Pump-Stoß ohne Verbrennung: die geschleppte Ladung
            s.rauh = 0.15;
        }
        // der Ansaug-Hub dieses Zylinders folgt 360° später (der Fluss durch die Drossel: φ), der Ventiltrieb klickt beim Schließen
        s.ans = -360;
        s.ansAmp = phi;
        s.klick = -180;
        // das nächste Öffnen dieses Auslasses: 720° später, auf den Grad (die Nockenwelle; omen-klang-3 — bis hier streute der
        // Zeitpunkt um σ 2°, und wo sich die Stöße im Sammler überlagern (Boxer-Sechs in EINEN Topf, die ungleichen Krümmer
        // des V8 mit Querebene) wechselte ihre Interferenz von Spiel zu Spiel: COV 13,2 % und 11,1 % statt 1–10 %)
        s.ziel += 720;
    };
    // n Proben in aus (Float32Array) ab dem Index 0
    // lader (nur der Turbo): { welleUpm, druck (bar Überdruck), abblasen (bar) } — ohne ihn schweigen Verdichter und Ventil
    MotorModell.prototype.rechne = function (aus, n, upm, last, doppler, lader) {
        var sr = this.sr,
            dop = doppler > 0 ? doppler : 1,
            dt = dop / sr,
            dg = ((upm > 0 ? upm : 0) * 6 * dop) / sr, // ° Kurbel je Probe
            Z = this.zuend.length,
            proM = sr / (this.cAbgas * dop),
            anteil = Math.max(0, Math.min(1, upm / this.begrenzer)),
            ansPegel = 0.012 + 0.025 * anteil, // Ansaugen und Mechanik 10–15 dB unter dem Abgas am Heck
            klickPegel = (this.diesel ? 0.012 : 0.006) * (0.3 + anteil),
            blockPegel = this.diesel ? 0.06 : 0.012,
            kRand = 1 - Math.exp((-2 * Math.PI * RAND_HZ * dop) / sr),
            kMund = Math.exp((-2 * Math.PI * MUENDUNG_HZ * dop) / sr);
        var k, b, i;
        // der Lader in diesem Block: die Wellen-Frequenz, die Pegel von Pfeifen und Abblasen (über 0,4 · sr blendet der Ton aus:
        // kein Spiegel unter Nyquist)
        var LD = this.turbo && lader ? lader : null,
            fW = LD ? ((LD.welleUpm > 0 ? LD.welleUpm : 0) / 60) * dop : 0,
            fB = fW * this.schaufeln,
            rand = function (f) {
                return Math.max(0, Math.min(1, (0.45 * sr - f) / (0.05 * sr)));
            },
            pfeif = LD ? LADER.pfeif * (Math.max(0, LD.druck || 0) + LADER.frei * Math.pow(fW / 1000, 2) / 6) : 0,
            aB = pfeif * rand(fB),
            aW = pfeif * LADER.unwucht * rand(fW),
            aAb = LD && LD.abblasen > 0 ? this.abblasPegel * Math.sqrt(LD.abblasen) : 0,
            dW = (2 * Math.PI * fW) / sr,
            dB = (2 * Math.PI * fB) / sr;
        for (i = 0; i < n; i++) {
            var neu = (this.kurbel += dg);
            var sammler0 = 0,
                sammler1 = 0,
                ansaug = 0,
                klick = 0,
                brand = 0;
            for (k = 0; k < Z; k++) {
                var s = this.stoss[k];
                if (neu >= s.ziel) this.zuende(k, upm, last);
                var x = 0;
                if (s.t >= 0) {
                    var ta = 0.22 * s.dauer,
                        u = s.t / ta;
                    var p = u * Math.exp(1 - u);
                    var r = this.z() * 2 - 1;
                    x = s.amp * p * (1 + s.rauh * r);
                    brand += s.rauh * s.amp * p * r;
                    s.t += dt;
                    if (s.t > 5 * s.dauer) s.t = -1;
                }
                // die Hübe danach: Ansaugen (Rauschen durch das Rohr) und Klick des Ventiltriebs, in ° gezählt
                if (s.ans > -1e8) {
                    s.ans += dg;
                    // der Sog des Kolbens (eine Halbwelle über den Hub: der Fluss folgt der Kolben-Geschwindigkeit) und das Rauschen des Stroms
                    // an der Drossel (die Hälfte des Sogs, GEWÄHLT) — der Sog trägt die Ordnungen des Ansaugens, das Rauschen die Breite
                    if (s.ans >= 0 && s.ans < 160)
                        ansaug += s.ansAmp * Math.sin((Math.PI * s.ans) / 160) * (1 + 0.5 * (this.z() * 2 - 1));
                    if (s.ans >= 160) s.ans = -1e9;
                }
                if (s.klick > -1e8) {
                    s.klick += dg;
                    if (s.klick >= 0) {
                        klick += Math.exp(-s.klick / (dg * sr * 0.0004 + 1e-9)) * (this.z() * 2 - 1);
                        if (s.klick > 60) s.klick = -1e9;
                    }
                }
                // der Krümmer: w = x + (r_Ventil · r_Sammler) · w[n − 2D]; in den Sammler (1 + r_Sammler) · w[n − D]
                var rk = this.ringK[k],
                    D = this.zuend[k].L * proM,
                    wv = x - 0.4 * lies(rk, this.w, 2 * D);
                rk.b[this.w & rk.m] = wv;
                var zuS = 0.55 * lies(rk, this.w, D);
                if (this.zuend[k].bank) sammler1 += zuS;
                else sammler0 += zuS;
            }
            var ton = 0;
            for (b = 0; b < this.baenke.length; b++) {
                var B = this.baenke[b],
                    rr = this.ringR[b],
                    Dp = B.L * proM,
                    rueck = lies(rr, this.w, 2 * Dp);
                // das offene Ende reflektiert mit Vorzeichen-Umkehr, die Höhen gehen hinaus (Tiefpass im Rückweg)
                B.lp += kRand * (rueck - B.lp);
                var uv = (b ? sammler1 : sammler0) - 0.42 * B.lp;
                rr.b[this.w & rr.m] = uv;
                var raus = lies(rr, this.w, Dp);
                // der Schalldämpfer (ein Tiefpass seiner Ecke: −6 dB/Oktave darüber, bis zur Durchgangs-Dämpfung) und die Mündung (Hochpass 40 Hz: kein
                // Gleichfluss); die Bank mit ihrem Pegel am Ohr (das ferne Rohr leiser)
                var a = 1 - Math.exp((-2 * Math.PI * B.dHz * dop) / sr);
                B.mu += a * (raus - B.mu);
                var topf = B.mu + this.durch * raus;
                B.hp = kMund * (B.hp + topf - B.ab);
                B.ab = topf;
                if (b === 0) ton += B.pegel * B.hp;
                else {
                    // die zweite Mündung: ihr Weg in der Luft (Proben bei c_Luft, die Quelle läuft mit dop)
                    var rl = this.ringL;
                    rl.b[this.w & rl.m] = B.hp;
                    ton += B.pegel * lies(rl, this.w, (B.weg * sr) / (C_LUFT * dop));
                }
            }
            var lad = 0;
            if (LD) {
                this.phiW = (this.phiW + dW) % (2 * Math.PI);
                this.phiB = (this.phiB + dB) % (2 * Math.PI);
                lad = aB * Math.sin(this.phiB) + aW * Math.sin(this.phiW) + (aAb > 0 ? aAb * this.abblasBand.tick(this.z() * 2 - 1) : 0);
            }
            aus[i] =
                this.eich *
                (lad +
                    this.gAbgas * ton * 6 +
                    this.gAnsaug * ansPegel * this.ansaug.tick(ansaug) +
                    this.gMech * (klickPegel * klick + blockPegel * this.block.tick(brand)));
            this.w++;
        }
    };
    var api = { MotorModell: MotorModell, C_ABGAS: C_ABGAS };
    root.__klangMotor = api;
    if (typeof registerProcessor === "function" && typeof AudioWorkletProcessor === "function") {
        class Prozessor extends AudioWorkletProcessor {
            static get parameterDescriptors() {
                return [
                    { name: "upm", defaultValue: 800, minValue: 0, maxValue: 20000, automationRate: "k-rate" },
                    { name: "last", defaultValue: 0.1, minValue: -1, maxValue: 1, automationRate: "k-rate" },
                    { name: "doppler", defaultValue: 1, minValue: 0.25, maxValue: 4, automationRate: "k-rate" },
                    { name: "welle", defaultValue: 0, minValue: 0, maxValue: 400000, automationRate: "k-rate" },
                    { name: "lade", defaultValue: 0, minValue: 0, maxValue: 4, automationRate: "k-rate" },
                    { name: "abblasen", defaultValue: 0, minValue: 0, maxValue: 4, automationRate: "k-rate" },
                ];
            }
            constructor(opt) {
                super();
                const o = (opt && opt.processorOptions) || {};
                this.modell = new MotorModell(o.bau, sampleRate, o.saat || 1);
                this.an = true;
                this.lader = { welleUpm: 0, druck: 0, abblasen: 0 };
                this.port.onmessage = (e) => {
                    const d = e.data || {};
                    if (d.aus) this.an = false;
                    if (d.bau) this.modell = new MotorModell(d.bau, sampleRate, o.saat || 1);
                };
            }
            process(eing, ausg, p) {
                const o = ausg[0] && ausg[0][0];
                if (o) {
                    const L = this.lader;
                    L.welleUpm = p.welle[0];
                    L.druck = p.lade[0];
                    L.abblasen = p.abblasen[0];
                    this.modell.rechne(o, o.length, p.upm[0], p.last[0], p.doppler[0], L.welleUpm > 0 || L.abblasen > 0 ? L : null);
                }
                return this.an;
            }
        }
        registerProcessor("omen-motor", Prozessor);
    }
})(typeof globalThis !== "undefined" ? globalThis : this);
