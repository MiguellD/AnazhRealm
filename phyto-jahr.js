// AnazhRealm — phyto-jahr.js: DAS JAHR des Pflanzen-Kerns — eine Familie von phyto-core.js (dort der Namensraum
// `__phytoCore` und die Naht der Familien). Der Wind des Baums (f0, Schlankheit, Ausschlag, GLSL), Krone und Halm im Jahr,
// die Krone im Blick, Phänologie, Kätzchen, Herbst, Acker, Riff, das Laub-Licht, der Halm und die Boden-Stoffe.
(function (root) {
    // DIE NAHT DER FAMILIEN (phyto-core.js schließt sie): die Namen der anderen Familien, gebunden beim Laden und
    // noch einmal, wenn phyto-core.js als letzte Familie steht.
    const N = root.__phytoNaht || (root.__phytoNaht = { binde: [] });
    let BLATT_ATLAS_WEDEL, WIND_FELD, lageGlatt, saatFnv, LIN_AUS_SRGB8;
    const binde = () => {
        ({ BLATT_ATLAS_WEDEL, WIND_FELD, lageGlatt, saatFnv, LIN_AUS_SRGB8 } = N);
    };
    binde();
    N.binde.push(binde);

    // DAS WIND-GESETZ DES BAUMS (K19, 12.10.) — EIN Term für Labor und Welt, die Antwort des Baums auf den Wind des
    // EINEN Wetter-Gesetzes. Drei Glieder, jedes mit seiner Frequenz (SpeedTree: Stamm < Ast < Blatt):
    //   STAMM  die Biegelinie des Kragträgers (ζ², ζ = Höhe über der Wurzel / H) — die Neigung folgt der Böe quasi-statisch,
    //          das Pendel schwingt in der Eigenfrequenz f0 = kF · D / H² (Moore & Maguire 2004, Trees 18(2):195–203; kF
    //          geeicht an der Fichte: 0,4 Hz bei D 0,5 m und H 30 m, Plenter H/D 60, waldwissen.net).
    //   AST    der Hebel ρ (Abstand zur Stamm-Achse / H) schwingt mit ast.faktor · f0 und eigener Phase ψ.
    //   BLATT  das Laub flattert längs seiner Normale, immer schneller als sein Ast (max(blatt.f, ueberAst · f_Ast)).
    // Die Last folgt dem Wind U (die Wind-Zeile des Wetters: 0,06 ruhig · 0,35 Regen · 1 Sturm) mit dem Vogel-Exponenten
    // (Widerstand ∝ u^(2+B), B ≈ −0,6 für umformende Kronen: Vogel 1989, Vollsinger 2005) — der Sturm biegt, die Brise
    // regt nur das Laub (Flattern ∝ √U). Wie stark ein Glied in SEINER Frequenz schwingt, sagt das Böen-Spektrum: die
    // Turbulenz trägt bei f die Energie S ∝ f^(−5/3) (Kolmogorov, von Kármán), die Antwort ∝ √S — ein gedrungener Stamm
    // (f0 4 Hz) zittert nicht mit dem Hub der Fichte (0,4 Hz), er folgt der Böe. Die Böe selbst wandert mit dem Wind (λ ≈ 164 m,
    // `boeTempo`: im Sturm 15 m/s, Periode ≈ 11 s) — dieselben Zahlen lesen Gras, Streu und das Ohr der Welt (`AnazhRealm.WIND_BOE`).
    // Die Formel rechnet über einer Algebra A (TSL im Welt-Stoff, GLSL-Text im Labor, Zahlen in der Linse — wie
    // `_durchsichtGewicht`): EIN Term, drei Leser.
    var WIND_GESETZ = Object.freeze({
        kF: 720, // m/s — f0 = kF · D / H²
        vogel: 1.4, // Last ∝ U^vogel (2 + B, B = −0,6)
        stamm: Object.freeze({ neig: 0.035, pendel: 0.45 }), // Spitzen-Auslenkung / H bei Sturm · Pendel-Anteil um die Neigung
        ast: Object.freeze({ faktor: 2.4, hub: 0.06, heben: 0.03 }), // f_Ast = faktor · f0 · Hub je Hebel · Heben je Hebel
        blatt: Object.freeze({ f: 4.5, ueberAst: 1.5, hub: 0.035 }), // Hz · Abstand zum Ast · Hub (m) bei Sturm
        spektrum: Object.freeze({ fRef: 0.4, exp: 5 / 6 }), // Antwort = min(1, (fRef / f)^exp) — fRef die Fichte, exp = ½ · 5/3
        // g = sin(k·(s(t) − x·w))·amp + mitte — die Böe ist ein Muster, das MIT dem Wind wandert (`boeTempo`, s der Weg des Musters)
        boe: Object.freeze({ k: 0.0384, amp: 0.45, mitte: 0.7, taylor: 0.9 }),
        dbh: 1.3, // m — die Brusthöhe, in der D gemessen wird
    });
    // DAS TEMPO DER BÖE (wind-saison, Karte 2 leben.pflanzen.kraft#2): die Böe ist eingefrorene Turbulenz (Taylor 1938, Proc. R.
    // Soc. A 164: f(x − U_c·t)) — ihr Muster zieht mit der Konvektions-Geschwindigkeit U_c = taylor × dem mittleren Wind über dem
    // Ort (Böen und Wirbel der Grenzschicht ziehen mit 0,8–1,0 × dem mittleren Wind ihrer Höhe), nie mit einem eigenen ω/k. Der
    // mittlere Wind ist der Wind-Kanal U des Wetters (0,06 ruhig … 1 Sturm) × der mittleren Böe × WIND_FELD.sturmMS. Bis
    // wind-saison zog die Böe mit ω/k = 10,4 m/s in jedem Wetter: im Sturm (16 m/s am Ort) kam sie 100 m windab 9,5 s statt
    // 6,2 s nach (Laufzeit +53 %), in der Ruhe überholte sie den Wind 7-fach. → m/s. Leser: die Welt (`_boeWeg`: der Weg des
    // Musters, den Gras, Krone, Karte, Tuch, Rauch und Ohr über `_windAt` und `uBoePhase` lesen), das Labor (`baumWindGlsl`).
    function boeTempo(U) {
        if (!Number.isFinite(U)) throw new Error("boeTempo: der Wind-Kanal ist endlich (" + U + ")");
        var B = WIND_GESETZ.boe;
        return B.taylor * B.mitte * WIND_FELD.sturmMS * Math.max(0, U);
    }
    // DER FUSS-DURCHMESSER DER GELIEFERTEN GESTALT: der erste Rinden-Strang ist der Stamm, seine Ringe liegen je R1 Ecken
    // hintereinander (die Naht wiederholt die erste Ecke) und steigen; D ist der mittlere doppelte Abstand der Ring-Ecken
    // von ihrer Mitte im Ring nächst der Höhe yT (Vorlagen-Einheiten). null, wenn der Strang keinen Ring trägt.
    function stammDurchmesser(pos, yT) {
        if (!pos || pos.length < 9) return null;
        let R1 = 0;
        for (let i = 1; i < 400 && i * 3 < pos.length; i++)
            if (Math.hypot(pos[i * 3] - pos[0], pos[i * 3 + 1] - pos[1], pos[i * 3 + 2] - pos[2]) < 1e-3) {
                R1 = i + 1;
                break;
            }
        if (R1 < 4) return null;
        const n = R1 - 1;
        let best = -1,
            bestD = Infinity,
            yPrev = -Infinity;
        for (let r = 0; (r + 1) * R1 <= pos.length / 3; r++) {
            let y = 0;
            for (let j = 0; j < n; j++) y += pos[(r * R1 + j) * 3 + 1];
            y /= n;
            if (y < yPrev - 1e-4) break;
            yPrev = y;
            if (Math.abs(y - yT) < bestD) {
                bestD = Math.abs(y - yT);
                best = r;
            }
        }
        if (best < 0) return null;
        let cx = 0,
            cz = 0,
            rr = 0;
        for (let j = 0; j < n; j++) {
            cx += pos[(best * R1 + j) * 3];
            cz += pos[(best * R1 + j) * 3 + 2];
        }
        cx /= n;
        cz /= n;
        for (let j = 0; j < n; j++) rr += Math.hypot(pos[(best * R1 + j) * 3] - cx, pos[(best * R1 + j) * 3 + 2] - cz);
        return (2 * rr) / n;
    }
    // Die Schlankheit δ = D / H einer gelieferten Gestalt (skalenfrei): D in Brusthöhe (dbh Meter Welt → dbh / skala in der
    // Vorlage; der Kleinwuchs unter 4·dbh misst im ersten Viertel seiner Höhe — die Brusthöhe eines 1,6-m-Strauchs läge in
    // seiner Spitze), H = ht (die Vorlagen-Höhe der Gestalt). Welt, Karte und Labor rechnen f0 = kF · δ / H_Welt je Baum.
    function brustHoehe(ht, skala) {
        return Math.min(WIND_GESETZ.dbh, 0.25 * ht * skala) / skala;
    }
    function windSchlankheit(barkPos, ht, skala) {
        if (!(ht > 0) || !(skala > 0)) return null;
        const D = stammDurchmesser(barkPos, brustHoehe(ht, skala));
        return D > 0 ? D / ht : null;
    }
    // Dieselbe Schlankheit an der Stamm-ACHSE (K19, der Werkstatt-Baum trägt sein Skelett: Punkte { y, r } aufwärts, r der
    // Radius) — D = 2 r, linear zwischen den Achsen-Punkten um dieselbe Brusthöhe. null ohne Achse.
    function windSchlankheitAchse(punkte, ht, skala) {
        if (!Array.isArray(punkte) || punkte.length < 2 || !(ht > 0) || !(skala > 0)) return null;
        const yT = brustHoehe(ht, skala);
        let r = null;
        for (let i = 1; i < punkte.length; i++) {
            const a = punkte[i - 1],
                b = punkte[i];
            if (b.y >= yT || i === punkte.length - 1) {
                const t = b.y > a.y ? Math.max(0, Math.min(1, (yT - a.y) / (b.y - a.y))) : 0;
                r = a.r + (b.r - a.r) * t;
                break;
            }
        }
        return r > 0 ? (2 * r) / ht : null;
    }
    // DER EINE TERM: e = { t, U, g (Böe), f0, H (m), zeta, rho, phi (Orts-Phase), psi (Ast-Phase) }, blatt (bool, JS).
    // Rückgabe in Metern: quer (längs der Wind-Richtung), hoch (senkrecht), flattern (längs der Normale; 0 ohne Laub).
    function windAusschlag(A, e, blatt) {
        const W = WIND_GESETZ;
        const TAU = 6.283185307179586;
        const antwort = (f, fRef) =>
            A.min(
                A.k(1),
                A.mul(A.k(Math.pow(fRef, W.spektrum.exp)), A.pow(A.max(f, A.k(0.001)), A.k(-W.spektrum.exp)))
            );
        const last = A.mul(A.pow(A.max(e.U, A.k(0)), A.k(W.vogel)), e.g);
        const aStamm = antwort(e.f0, W.spektrum.fRef); // Ast: faktor · f0 gegen faktor · fRef — dieselbe Antwort
        const fAst = A.mul(e.f0, A.k(W.ast.faktor));
        const pendel = A.sin(A.add(A.mul(A.mul(A.k(TAU), e.f0), e.t), e.phi));
        const stamm = A.mul(
            A.mul(A.mul(e.H, A.mul(e.zeta, e.zeta)), A.mul(A.k(W.stamm.neig), last)),
            A.add(A.k(1), A.mul(A.mul(A.k(W.stamm.pendel), aStamm), pendel))
        );
        const sAst = A.sin(A.add(A.mul(A.mul(A.k(TAU), fAst), e.t), A.add(e.phi, e.psi)));
        const hebel = A.mul(A.mul(A.mul(e.H, e.rho), A.mul(last, sAst)), aStamm);
        const out = {
            quer: A.add(stamm, A.mul(A.mul(hebel, e.zeta), A.k(W.ast.hub))),
            hoch: A.mul(hebel, A.k(W.ast.heben)),
            flattern: A.k(0),
        };
        if (blatt) {
            const fBl = A.max(A.k(W.blatt.f), A.mul(fAst, A.k(W.blatt.ueberAst)));
            const sBl = A.sin(A.add(A.mul(A.mul(A.k(TAU), fBl), e.t), A.mul(e.psi, A.k(2.7))));
            out.flattern = A.mul(
                A.mul(A.mul(A.k(W.blatt.hub), A.sqrt(A.max(e.U, A.k(0)))), sBl),
                antwort(fBl, W.blatt.f)
            );
        }
        return out;
    }
    // Die Zahlen-Algebra des Terms (Linse, CPU).
    var WIND_ZAHLEN = Object.freeze({
        k: (n) => n,
        add: (a, b) => a + b,
        mul: (a, b) => a * b,
        min: (a, b) => Math.min(a, b),
        max: (a, b) => Math.max(a, b),
        pow: (a, b) => Math.pow(a, b),
        sin: (a) => Math.sin(a),
        sqrt: (a) => Math.sqrt(a),
    });
    // DIE KRONE IM JAHR (w21-laub-jahr-fern, additiv): das Kronendach der Ferne (Ring, Boden, Kamm, Panorama — jenseits der
    // Karte stehen keine Gestalten mehr) trägt das Jahr nach DEMSELBEN Gesetz wie die Gestalt: das Laub (aType 1) zieht sich um
    // die Präsenz auf seine Mitte (`_jahrLage`), die Nadel (2) und die Rinde stehen, nur Laub tönt. Gemessen an der Gestalt
    // (kronen-linse, 24 Ansichten, die Formel von `_jahrLage` auf die gebauten Puffer; Same 1, Hebung 0°): die Bild-Deckung des
    // Laubs folgt der Präsenz linear — L1 Eiche 0,72 → 0,737 · 0,55 → 0,579 · 0,30 → 0,315, Birke 0,747 · 0,588 · 0,332, Weide
    // 0,734 · 0,566 · 0,277, das Holz abgezogen —, und das Holz der kahlen Krone deckt `holz` ihrer Sommer-Krone (Eiche 0,061 ·
    // Birke 0,048 · Weide 0,047: die Karte backt die L1, das Gerüst). Je Einheit Kronen-Deckung: K das Kronendach (Laub aller
    // Arten), D sein Anteil der Laub werfenden Arten, delta deren Anteil an der Deckung, R deren Rinde × delta (alle wie das Dach
    // × Selbstbeschattung), p die Präsenz, S die Tönung des Laubs. Rückgabe: { farbe (vormultipliziert), deckung } — Sommer
    // (p 1, S 1) exakt { K, 1 }. Über einer Algebra wie `windAusschlag` (WIND_ZAHLEN: Faden und CPU; die TSL-Algebra: der Stoff).
    // Mit f = 1 − p (das gefallene Laub): farbe = K + D·(p·S − 1) + R·f·holz, deckung = 1 + delta·f·(holz − 1). p liegt nach
    // seinem Gesetz in [0, 1] (`_saisonPraesenz`: linear zwischen den Stützen `pr` des SAISON_GESETZ) — keine Klemme; f baut
    // jeder Leser frisch: im Stoff wird kein Knoten geteilt, das Boden-Programm trägt keine Variable des Jahrs mehr als nötig.
    // DER HERBST JE ART IN DER FERNE (jahreslauf#2): H das Laub der Laub werfenden Arten in der Tönung IHRES Herbsts (Σ D_i ⊙ T_i,
    // T_i = `herbstTon` der Art, `kroneJahrTeile`), w das Gewicht der Herbst-Stütze (`_herbstGewicht`), Sh die Tönung der Stütze
    // (`herbstStuetze`): jede Art tönt S + w·(T_i − Sh) wie nah (`herbstImJahr`) — linear, denn T_i liegt in der Klemme. Bis hier
    // tönte das Dach jede Art mit dem Bestand S (Eiche fern h 109,8° statt 72–90°). `teile` die Zahlen der Teile des Jahrs je Punkt.
    var KRONE_JAHR = Object.freeze({ holz: 0.05, teile: 10 });
    function kroneImJahr(A, p, S, K, D, delta, R, H, w, Sh) {
        const fiel = (x) => A.mul(A.add(A.k(1), A.mul(p, A.k(-1))), A.k(x));
        const herbst = A.mul(A.mul(p, w), A.add(H, A.mul(A.mul(D, Sh), A.k(-1))));
        return {
            farbe: A.add(
                A.add(A.add(K, A.mul(D, A.add(A.mul(p, S), A.k(-1)))), herbst),
                A.mul(R, fiel(KRONE_JAHR.holz))
            ),
            deckung: A.add(A.k(1), A.mul(delta, fiel(KRONE_JAHR.holz - 1))),
        };
    }
    // DIE TEILE DES JAHRS EINES PUNKTS (der Fern-Faden `fernFarbeTeile`, die Linse gate:season-meadow F10): aus den Gewichten `w`
    // der Arten, ihrer Laubfarbe `L` (linear) und ihrem Jahr `J` {wirft, rinde, herbst: `herbstTon` je Art} je Einheit
    // Kronen-Deckung × `schatten` (die Selbstbeschattung): [Laub der Laub werfenden Arten r, g, b · ihr Anteil · ihre Rinde r, g, b
    // · ihr Laub in der Tönung ihres Herbsts r, g, b] — die Zahlen, die `kroneImJahr` als D, delta, R, H liest.
    function kroneJahrTeile(w, L, J, schatten, out) {
        let summe = 0;
        for (let i = 0; i < w.length; i++) summe += w[i];
        const k = summe > 0 ? schatten / summe : 0;
        const d = [0, 0, 0, 0, 0, 0, 0, 0, 0];
        let dw = 0;
        for (let i = 0; i < w.length; i++) {
            if (!J.wirft[i]) continue;
            dw += w[i];
            for (let c = 0; c < 3; c++) {
                d[c] += w[i] * L[i][c];
                d[3 + c] += w[i] * J.rinde[i][c];
                d[6 + c] += w[i] * L[i][c] * J.herbst[i][c];
            }
        }
        for (let c = 0; c < 3; c++) {
            out[c] = d[c] * k;
            out[4 + c] = d[3 + c] * k;
            out[7 + c] = d[6 + c] * k;
        }
        out[3] = summe > 0 ? dw / summe : 0;
        return out;
    }
    // DIE KRONE IM BLICK (B4, das Dach der Ferne): die Deckung des Kronendachs (`forestKronenDeckung`, die Lücke von OBEN) ist die
    // Deckung eines Blicks senkrecht von oben. Ein schräger Blick läuft länger durch das Dach: die Lücke des Bestands fällt nach
    // Beer–Lambert mit dem Weg durch die Schicht, P(θ) = exp(−G·LAI / cos θ) (Chason, Baldocchi & Huston 1991, Agric. For.
    // Meteorol.: P0(θ) = exp[−G(θ)·L / cos θ]; G = 0,5 für die kugelige Blatt-Verteilung, gleich in jeder Richtung — Nadel-Triebe
    // und geschlossenes Laub, nach Walter 2003). Mit G(θ) = G(0) kürzt sich G·LAI heraus: P(θ) = P(0)^weg, die Deckung im Blick
    // 1 − (1 − deckung)^weg. DER WEG AM HANG: das Dach ist eine Schicht parallel zum Boden (Normale n, Hangneigung β, n_y = cos β);
    // ihre Blatt-Fläche je Boden-Fläche ist LAI · cos β, ihre Dicke H · cos β — der Blick v (Einheit, Auge → Punkt oder zurück)
    // durchläuft sie auf H · cos β / |v·n|, die optische Tiefe ist G·LAI · cos β / |v·n|: weg = n_y / |v·n|. Eben (n = +y) ist das
    // 1/cos θ; der Blick von UNTEN gegen den Hang (das Auge tiefer als der Wald) liest denselben Betrag |v·n| — er reißt nie. Die
    // Klemmen verlangt die Formel selbst: n_y < 0 (der Überhang) trägt keine Schicht (weg 0 → Deckung 0); läuft der Blick längs der
    // Schicht (|v·n| → 0), endet der Weg bei `wegMax` 1000 — jenseits ändert sich die Lücke für jede Deckung ≥ 1 % um weniger als
    // 10⁻⁴ (0,99^1000 = 4·10⁻⁵), die Zahl ist die Grenze der Rechnung, kein Regler. Gemessen an der Heimat (Pose 400 190 20 → 237 78
    // −135, Sektor ± 35°): der Ring malte 0,289 Dach im Band 2–4 km, das Gesetz im Blick sagt 0,979 (0,30–0,41 ab 300 m) — der
    // Wald jenseits der Karten stand als Boden mit grünem Schleier. Eingang: `deckung` von oben (0…1), `blickNormal` = v·n (jedes
    // Vorzeichen), `normalHoch` = n_y. Über einer Algebra wie `kroneImJahr` (WIND_ZAHLEN: Faden und CPU; die TSL-Algebra: der
    // Stoff). Senkrecht auf ebenem Boden (v·n = n_y = 1) exakt `deckung`.
    var KRONE_BLICK = Object.freeze({ wegMax: 1000 });
    function kroneImBlick(A, deckung, blickNormal, normalHoch) {
        const vn = A.max(A.sqrt(A.mul(blickNormal, blickNormal)), A.k(1e-6));
        const weg = A.min(A.mul(A.max(normalHoch, A.k(0)), A.pow(vn, A.k(-1))), A.k(KRONE_BLICK.wegMax));
        const luecke = A.max(A.add(A.k(1), A.mul(deckung, A.k(-1))), A.k(0));
        return A.add(A.k(1), A.mul(A.pow(luecke, weg), A.k(-1)));
    }
    // DIE GESTALT DES HALMS IM JAHR (w26-winter-fichte, vegetation.K5#2, additiv): SAISON_GESETZ `ha` ist der Anteil der
    // Sommer-LÄNGE, den der Halm im Jahr trägt — er kürzt sich längs seiner eigenen Achse um seinen Fuß (Höhe UND Neigung ×
    // ha), seine Breite bleibt: die Blatt-Fläche fällt genau linear mit ha, wie das Gesetz sagt. Bis hierher staute der Leser
    // nur y: die Neigung und der Fußabdruck jedes Halms blieben, die Fläche des Büschels fiel bei ha 0,35 nur auf 0,44 (L1) bzw.
    // 0,46 (L2) und die Krone der Wiese deckte von oben wie im Sommer (Fläche von oben × 1,00) — Radeon 87537d3f, Mess-Wiese Ego:
    // LAI 2–10 m Winter 0,567 × Sommer. Die Breite des Halms liegt waagrecht quer zu seiner Ebene (emitGrass: rt = dir × Y), die
    // Normale steht senkrecht auf ihr — ihr waagrechter Teil (nx, nz) nennt die Ebene, q = (nz, 0, −nx) die Breite. Eingang: der
    // Versatz (ox, oy, oz) der Ecke von ihrem Fuß AM BODEN (aCenter x/z, y 0), die Normale der Vorlage, `aehre` 1 an der Ähre (sie
    // kürzt als Ganzes um den Fuß ihres Stängels — ihr Anker, geboren in emitGrass), 0 am Halm; ein fast flach liegendes
    // Stück (|q| < quer) kürzt auch quer (ohne Ebene keine Breite). Rückgabe der Versatz im Jahr; Sommer (ha 1) exakt die Ecke. Über einer Algebra wie
    // `kroneImJahr` (WIND_ZAHLEN die Linse, die TSL-Algebra Welt-Stoff, Ferne und Schale, WIND_GLSL das Labor).
    var HALM_JAHR = Object.freeze({ quer: [0.02, 0.12] });
    function halmImJahr(A, ha, ox, oy, oz, nx, nz, aehre) {
        const Q = HALM_JAHR.quer;
        const q2 = A.add(A.mul(nx, nx), A.mul(nz, nz));
        const breit = A.mul(
            A.min(A.max(A.mul(A.add(A.sqrt(q2), A.k(-Q[0])), A.k(1 / (Q[1] - Q[0]))), A.k(0)), A.k(1)),
            A.add(A.k(1), A.mul(aehre, A.k(-1)))
        );
        // w · q ist der Teil des Versatzes längs der Breite: er kürzt nicht (× (1 − ha) zurück auf die volle Breite)
        const w = A.mul(
            A.mul(A.add(A.mul(ox, nz), A.mul(A.mul(oz, nx), A.k(-1))), A.pow(A.max(q2, A.k(1e-8)), A.k(-1))),
            A.mul(breit, A.add(A.k(1), A.mul(ha, A.k(-1))))
        );
        return {
            x: A.add(A.mul(ox, ha), A.mul(nz, w)),
            y: A.mul(oy, ha),
            z: A.add(A.mul(oz, ha), A.mul(A.mul(nx, w), A.k(-1))),
        };
    }
    // DIE PHÄNOLOGIE JE ART (Meisterkarte 2 leben.pflanzen.jahreslauf#2, additiv): jede Art erwacht im Frühling, wenn die WÄRME
    // ihres Orts ihre Schwelle erreicht — die Grünland-Temperatursumme (GTS, Ernst & Loeper 1976, die Agrarmeteorologie des DWD:
    // die positiven Tagesmittel ab dem 1. Januar, Januar × 0,5, Februar × 0,75, danach × 1; GTS 200 °C ≈ Vegetationsbeginn) aus der
    // EINEN Jahres-Welle der Luft des Orts (gelaende-core `temperaturFeld`: Mittel, Amplitude, Gipfel, Verspätung). Die Schwellen
    // sind die GTS der beobachteten Eintritts-Tage im Bezugs-Klima: das Phänologie-Netz des DWD (Jahresmelder, 1991–2020, Mittel
    // der Tage: Hasel Blüte 47,1 · Schwarz-Erle Blüte 66,1, Blattentfaltung 105,7 · Hänge-Birke Austrieb 95,8, Blattentfaltung
    // 105,3, Blüte 108,9 · Rotbuche Blattentfaltung 114,0 · Stiel-Eiche Blattentfaltung 119,9; Hasel Blüte-Ende 76,1, Sofortmelder)
    // über dem Gebietsmittel Deutschland 1991–2020 (DWD, regional_averages_tm: 9,30 °C, die erste Harmonische 8,85 K, der kälteste
    // Tag 17,6). Gesetz, keine Tabelle: in einem kälteren Ort steigt die Summe später, und jede Art erwacht später, in der Reihe
    // ihrer Schwellen (Hasel vor Erle vor Birke vor Buche vor Eiche). `laub` die GTS der Blattentfaltung (die Präsenz des Laubs geht
    // dort durch 0,5; `austriebKd` die Spanne von 0 bis 1 = 2 × Austrieb → Blattentfaltung der Birke), `bluete` die GTS der Blüte
    // (`bluehKd` die Dauer der Blüte: Beginn → Ende der Hasel; sie steigt und fällt über je die halbe Dauer). Eine Art ohne Zeile
    // des Laubs trägt das Laub des `bestand` (die Rotbuche: der Buchenwald ist die natürliche Waldgesellschaft Mitteleuropas,
    // Ellenberg 1996) — die Hasel meldet das Netz nur in der Blüte; eine Art ohne Zeile der Blüte die Blüte des SAISON_GESETZ.
    // Der Herbst ist das Licht, nicht die Wärme (der Laubfall folgt der Tageslänge, Delpierre et al. 2009): ihn trägt das
    // SAISON_GESETZ für jede Art; im Herbst steht die Summe auf ihrem Wert zur Mitte des Sommers.
    var PHAENO_GESETZ = Object.freeze({
        kaltTag: 17.6, // der kälteste Tag des Bezugs-Jahrs nach dem 1. Januar (der Anfang der Summe vor der Kälte)
        gewicht: Object.freeze([
            [31, 0.5],
            [59, 0.75],
        ]), // [bis Tag, Gewicht] — Januar, Februar; danach 1
        laub: Object.freeze({ baum_erle: 297, baum_birke: 294, baum_buche: 376, baum_eiche: 438 }),
        bluete: Object.freeze({ busch_hazel: 22, baum_erle: 61, baum_birke: 326 }),
        bestand: "baum_buche",
        austriebKd: 153,
        bluehKd: 79,
        bluehMax: 0.85, // die volle Blüte (SAISON_GESETZ bl des Frühlings)
        // DIE FOLGE DER WIESE (jahreslauf#3): jede Art ohne Zeile blüht als Ereignis der Wärme — die Instanz trägt ihre Art `u`
        // ∈ [0,1), ihre Schwelle ab + spanne · u² (die Folge drängt sich früh: Löwenzahn · Hahnenfuß · Margerite, dann Klee und
        // Flockenblume), ihre Dauer kd (≈ 4 Wochen). DWD 1991–2020: Vollfrühling (Apfelblüte) Tag 116 ≈ GTS 395 → der Beginn,
        // Frühsommer (Holunder) Tag 147 → der Gipfel; das Ende vor der Mitte des Sommers (GTS ≈ 1 700 im Bezugs-Klima)
        wiese: Object.freeze({ ab: 380, spanne: 1200, kd: 350 }),
    });
    // Die Schwellen einer Art: [GTS des Laubs, GTS der Blüte oder −1 (die Blüte des SAISON_GESETZ)]
    function phaenoArt(art) {
        const P = PHAENO_GESETZ;
        const l = P.laub[art];
        const b = P.bluete[art];
        return [Number.isFinite(l) ? l : P.laub[P.bestand], Number.isFinite(b) ? b : -1];
    }
    // Die GTS zur Welt-Phase `phase` an der Jahres-Welle `welle` { mittel, amp, gipfel, spaet } (gelaende-core `temperaturFeld`:
    // mittel und jahr) in einem Jahr von `jahrTage` Tagen. `sommer` die Phase der Mitte des Sommers, `winter` die des Winters (die
    // Phase des Frühlings liegt dazwischen): im Herbst steht die Summe auf ihrem Wert zur Mitte des Sommers. Tagesmittel = Mittel +
    // die Jahres-Welle (der Tagesgang mittelt sich weg); der 1. Januar liegt `kaltTag` Tage vor dem kältesten Tag der Welle.
    function gruenSumme(welle, phase, jahrTage, sommer, winter) {
        // das Jahr reicht der Rufer (gelaende-core `TEMPERATUR.jahrTage`, das Jahr des Planeten) — bis einheit5 fiel ein fehlendes Jahr
        // still auf 365 Tage
        if (!(jahrTage > 0)) throw new Error("[phyto] gruenSumme: das Jahr fehlt (jahrTage, das Jahr des Planeten)");
        const N = jahrTage;
        const ring = (v) => ((v % 1) + 1) % 1;
        const imFruehling = ring(phase - winter) <= ring(sommer - winter);
        const bis = imFruehling ? phase : sommer;
        const kalt = welle.gipfel + welle.spaet / (2 * Math.PI) + 0.5;
        const jan = kalt - PHAENO_GESETZ.kaltTag / N;
        const tage = ring(bis - jan) * N;
        const G = PHAENO_GESETZ.gewicht;
        let s = 0;
        for (let d = 0; d < tage; d++) {
            const dt = Math.min(1, tage - d);
            const p = jan + (d + 0.5 * dt) / N;
            const t = welle.mittel + welle.amp * Math.cos(2 * Math.PI * (p - welle.gipfel) - welle.spaet);
            if (t <= 0) continue;
            const g = d < G[0][0] ? G[0][1] : d < G[1][0] ? G[1][1] : 1;
            s += t * g * dt;
        }
        return s;
    }
    // Das Laub einer Art im Jahr über einer Algebra (WIND_ZAHLEN die CPU, die TSL-Algebra der Stoff): `G` die GTS, `F` die Schwelle
    // des Laubs, `herbst` das Laub des SAISON_GESETZ im Herbst (im Frühling 1), `w` die kahle Krone (SAISON_GESETZ pr des Winters).
    function laubImJahr(A, G, F, herbst, w) {
        const r = A.min(
            A.max(A.add(A.k(0.5), A.mul(A.add(G, A.mul(F, A.k(-1))), A.k(1 / PHAENO_GESETZ.austriebKd))), A.k(0)),
            A.k(1)
        );
        return A.min(A.add(A.k(w), A.mul(r, A.k(1 - w))), herbst);
    }
    // Die Blüte einer Art im Jahr (Schwelle `Fb` ≥ 0): steigt über die halbe Dauer ab der Schwelle, fällt nach der Dauer.
    // DIE WIESE (jahreslauf#3): reicht der Rufer `wiese` { u, herbst, aus } (eine Art ohne Blüte-Zeile, Fb −1), blüht die Instanz
    // in der Folge der Wiese — Schwelle `wiese.ab + wiese.spanne · u²`, Dauer `wiese.kd` (DWD 1991–2020: Vollfrühling Tag 116,
    // Frühsommer Tag 147) — und schließt mit dem Licht des Herbsts: die Hülle fällt mit dem Laub des Herbsts `herbst` von 1 (Mitte
    // des Sommers) auf 0 an `aus` (SAISON_GESETZ pr des Herbsts), denn im Herbst steht die Summe (Delpierre et al. 2009). Bis
    // jahreslauf#3 blühte jede Wiese am linearen `bl` der Stützen: halbe Blüte am Tag 63 im Schnee, 0,12 im Juli.
    function bluehImJahr(A, G, Fb, wiese) {
        const P = PHAENO_GESETZ;
        const W = P.wiese;
        const kd = wiese ? W.kd : P.bluehKd;
        const F = wiese ? A.add(A.k(W.ab), A.mul(A.mul(wiese.u, wiese.u), A.k(W.spanne))) : Fb;
        const h = 2 / kd;
        const d = A.add(G, A.mul(F, A.k(-1)));
        const auf = A.min(A.max(A.mul(d, A.k(h)), A.k(0)), A.k(1));
        const ab = A.min(A.max(A.mul(A.add(d, A.k(-kd)), A.k(h)), A.k(0)), A.k(1));
        const b = A.mul(A.mul(auf, A.add(A.k(1), A.mul(ab, A.k(-1)))), A.k(P.bluehMax));
        if (!wiese) return b;
        const s = 1 / (1 - wiese.aus);
        const e = A.min(A.max(A.mul(A.add(wiese.herbst, A.k(-wiese.aus)), A.k(s)), A.k(0)), A.k(1));
        return A.mul(b, e);
    }
    // DAS KÄTZCHEN (Meisterkarte 2 leben.pflanzen.jahreslauf#3, additiv): die Arten, deren Blüte das PHAENO_GESETZ trägt — Hasel,
    // Schwarz-Erle, Hänge-Birke, die Kätzchenblüher —, tragen ihre Blüte als Organ der Gestalt: das männliche Kätzchen hängt am
    // Trieb (Ecken vom Typ der Blüte, SAISON_GESETZ `typ.bluete`, ihre Mitte der Ansatz am Trieb), das Jahr zieht es über
    // `bluehImJahr` der Art aus dem Ansatz und wieder zurück (`_jahrLage`, Labor `injectWind`). Bis hier rechnete der Stoff die
    // Blüte dieser drei Arten je Art, aber keine Ecke ihrer Gestalt trug den Typ der Blüte: das Gesetz hatte 0 Leser-Ecken.
    // Die Maße zur Blüte (die Länge im Welt-Maß, m — die Gestalt teilt durch die Welt-Skala ihrer Art): Hasel 5–12 cm, blassgelb,
    // vor dem Laub (Corylus avellana, Wikipedia); Schwarz-Erle bis 6 cm (Woodland Trust 2018), 5–10 cm (Wikipedia), 5–13 cm
    // (USDA Silvics), zur Blüte gelb; Hänge-Birke 4–5 cm (Woodland Trust 2018), 3–6 cm, gelbbraun, je Trieb 2–4. `je` die Kätzchen
    // je Trieb der Nah-Stufe, `teil` der Anteil der Triebe, die Kätzchen tragen, je Stufe [Nah, Mittel] (derselbe Wurf aus der Lage
    // des Triebs: die Mittel-Stufe eine Teilmenge der Nah-Stufe). Beide hält die Zeile der Stufe (lod.budget tree/shrub): über 12
    // Samen gemessen bleibt jede Stufe in ihrer Zeile, ohne dass die Rinde neu geteilt wird — die Birke trägt darum 1 je Trieb an
    // 35 % der Triebe (das Band 2–4 je Trieb trüge tree[0] nicht: ihre dichteste Nah-Stufe hält 11 450 von 12 000 Dreiecken).
    // `neigung` das Hängen (unten + neigung × die Richtung des Triebs: das Kätzchen hängt schlaff, fast lotrecht), `streuung` der
    // Fächer der Kätzchen eines Triebs, `spitze` die Dicke der Spitze ÷ die des Ansatzes, `seiten` die Röhre (6 Dreiecke).
    var KAETZCHEN_GESETZ = Object.freeze({
        arten: Object.freeze({
            strauch: Object.freeze({
                art: "busch_hazel",
                laenge: 0.085,
                band: [0.05, 0.12],
                dicke: 0.009,
                je: 2,
                teil: [1, 0.15],
                farbe: 0xd2ad55,
            }),
            erle: Object.freeze({
                art: "baum_erle",
                laenge: 0.075,
                band: [0.05, 0.13],
                dicke: 0.008,
                je: 2,
                teil: [1, 0.15],
                farbe: 0xb08a48,
            }),
            birke: Object.freeze({
                art: "baum_birke",
                laenge: 0.045,
                band: [0.03, 0.06],
                dicke: 0.006,
                je: 1,
                teil: [0.35, 0.1],
                farbe: 0xb49a50,
            }),
        }),
        neigung: 0.15,
        streuung: 0.12,
        spitze: 0.75,
        seiten: 3,
    });
    // Die Zeile des Kätzchens einer Gestalt (der Name des Rezepts, `strauch` · `erle` · `birke`) oder null
    function kaetzchenArt(rezept) {
        const z = KAETZCHEN_GESETZ.arten[rezept];
        return z || null;
    }
    // DER LESER DES BLÜTE-GESETZES (die Linse J der Asset-Wand): jede Art mit einer Zeile der Blüte im PHAENO_GESETZ trägt genau
    // eine Zeile des Kätzchens, jede Zeile des Kätzchens eine Art mit Blüte → [Täter] (leer: gekoppelt)
    function kaetzchenKopplung(phaeno, kaetzchen) {
        const P = phaeno || PHAENO_GESETZ,
            K = (kaetzchen || KAETZCHEN_GESETZ).arten;
        const zu = Object.keys(K).map((r) => K[r].art);
        const v = [];
        for (const a of Object.keys(P.bluete))
            if (zu.filter((x) => x === a).length !== 1) v.push(`${a}: Blüte im PHAENO_GESETZ ohne genau ein Kätzchen`);
        for (const r of Object.keys(K))
            if (!Number.isFinite(P.bluete[K[r].art])) v.push(`${r}: Kätzchen ohne Blüte der Art ${K[r].art}`);
        return v;
    }
    // DER HERBST JE ART (Meisterkarte 2 leben.pflanzen.jahreslauf#2, additiv): jede Art des PHAENO_GESETZ färbt ihr Laub im Herbst
    // in IHREM Ton — bis hier trug jede Laub-Krone der Welt und des Labors den EINEN Ton der Herbst-Stütze des SAISON_GESETZ
    // (0xb0702a, CIELAB-Buntton h 67,7°: Birke, Hasel, Erle und Eiche glühten orange wie die Buche). Die Farbe des Herbsts ist die
    // Chemie des Blatts: der Abbau des Chlorophylls legt die Carotinoide frei (gelb, h ≈ 90°), Gerbstoffe bräunen (Buche
    // kupfer, Eiche gelbbraun), die Hänge-Birke bildet statt der roten Anthocyane farblose Flavonole und wird NIE rot („Degradation
    // of chlorophyll and synthesis of flavonols during autumn senescence — the story told by individual leaves“, PMC6007487, mit
    // Eberesche, Spitz-Ahorn, Traubenkirsche: „alle außer B. pendula werden rot“), die Schwarz-Erle wirft ihr Laub grün. Das Maß
    // des Vergilbens (Turk. J. Agric. Food Sci. Technol. 14(4):929–940, 2026, Minolta CR-300, CIE L*a*b*, drei Arten): das grüne
    // Blatt im September L* 32,5–34,7 · h 126–127°, das vergilbende im November L* 46,4–47,2
    // · b* 30–32 · h 114–122° — es wird HELLER (L* +12,5 bis +13,9) und gelber. `ton` der Ton der Art (sRGB, wie die Stützen
    // `ti`; er ersetzt für die Art die Herbst-Stütze), `band` sein CIELAB-Buntton h° (D65), `rezept` die Gestalt des Labors.
    // `gelbHell` das Band der Helligkeit der gelben Arten (h 80–100°) über IHREM Sommer-Laub: L* +10 … +25. Die Bänder gelten am
    // GEBACKENEN Blatt der Art (das Laub des Bäckers: Sommer-Tönung und `leafCol` der Art gemischt, linear), nie am Ton allein —
    // die Linse rechnet dieses Blatt aus dem Phänotyp der Art. Eine Art ohne Zeile trägt den Ton der Stütze. Leser: die Welt
    // (`_saisonMul` mit Art, der Stoff `_foundryTreeMaterial` über `herbstImJahr`, die Karte im Bake) und die Linse
    // (gate:season-meadow F9); das Labor (r128, ein Laub-Stoff für alle Arten) tönt den Bestand.
    var HERBST_GESETZ = Object.freeze({
        arten: Object.freeze({
            busch_hazel: Object.freeze({ rezept: "strauch", ton: 0xb08a30, band: Object.freeze([80, 100]) }),
            baum_erle: Object.freeze({ rezept: "erle", ton: 0x5a6e30, band: Object.freeze([110, 130]) }),
            baum_birke: Object.freeze({ rezept: "birke", ton: 0xa88c40, band: Object.freeze([80, 100]) }),
            baum_buche: Object.freeze({ rezept: "buche", ton: 0xa85c2c, band: Object.freeze([55, 72]) }),
            baum_eiche: Object.freeze({ rezept: "eiche", ton: 0x8a6a34, band: Object.freeze([72, 90]) }),
        }),
        gelbHell: Object.freeze([10, 25]),
    });
    // Die Art des Herbsts einer Gestalt des Labors (der Name des Rezepts) oder null
    function herbstArtVon(rezept) {
        const H = HERBST_GESETZ.arten;
        for (const a of Object.keys(H)) if (H[a].rezept === rezept) return a;
        return null;
    }
    // Der Versatz der Tönung einer Art an der Herbst-Stütze des SAISON_GESETZ `SG` (Index 2), je Kanal: die Tönung, die `bau` LINEAR
    // auf den Ton der Art hebt (lin(ton) ÷ lin(bau) — der Stoff multipliziert die linearisierte Ecke, vegFarbe), weniger die Tönung
    // der Stütze (ti ÷ bau roh ÷ 255, die Rechnung von `_saisonMul`); eine Art ohne Zeile [0, 0, 0]. Der Roh-Quotient traf am Blatt
    // nur seine Wurzel: Eiche h 113° statt gelbbraun, Buche 103° statt kupfer (gate:season-meadow F9 am gebackenen Blatt).
    // DIE TÖNUNG DER ART AN DER HERBST-STÜTZE (`herbstTon`, je Kanal): lin(ton) ÷ lin(bau), in der Klemme des SAISON_GESETZ
    // (`mulMin` · `mulMax`) wie jede Stütze — so bleibt die Tönung zwischen zwei Stützen linear und die Ferne (`kroneImJahr`, die
    // Summe über die Arten) trägt dieselbe Zahl wie die Nähe; ungeklemmt stand die Birke bei R 5,01 (der Stoff klemmte auf 4).
    // Eine Art ohne Zeile die Tönung der Stütze (`herbstStuetze`: ti ÷ bau roh ÷ 255, die Rechnung von `_saisonMul`).
    function herbstStuetze(SG) {
        const k = (hex, s) => ((hex >> s) & 255) / 255;
        return [16, 8, 0].map((s) =>
            Math.min(SG.mulMax, Math.max(SG.mulMin, k(SG.stuetzen[2].ti, s) / Math.max(k(SG.bau, s), 1e-3)))
        );
    }
    function herbstTon(art, SG) {
        const z = art ? HERBST_GESETZ.arten[art] : null;
        if (!z) return herbstStuetze(SG);
        const lin = (hex, s) => LIN_AUS_SRGB8[(hex >> s) & 255]; // die EINE Tafel sRGB-Byte → linear des Kerns
        return [16, 8, 0].map((s) =>
            Math.min(SG.mulMax, Math.max(SG.mulMin, lin(z.ton, s) / Math.max(lin(SG.bau, s), 1e-4)))
        );
    }
    function herbstVersatz(art, SG) {
        const t = herbstTon(art, SG);
        const h = herbstStuetze(SG);
        return t.map((q, i) => q - h[i]);
    }
    // Die Tönung einer Art im Jahr über einer Algebra (WIND_ZAHLEN je Kanal, die TSL- und GLSL-Algebra je vec3): `mul` die Tönung
    // des Bestands VOR ihrer Klemme, `gewicht` der Anteil der Herbst-Stütze an der Lage der Phase (0 außerhalb des Herbsts, 1 in
    // seiner Mitte), `versatz` der der Art (`herbstVersatz`). Die Tönung ist linear in den Stützen: dieselbe Zahl, als ersetzte der
    // Ton der Art die Stütze (die Linse prüft es). Die Klemme des SAISON_GESETZ (`mulMin` · `mulMax`) legt der Leser danach.
    function herbstImJahr(A, mul, gewicht, versatz) {
        return A.add(mul, A.mul(gewicht, versatz));
    }
    // DAS GEBACKENE BLATT DER ART (erleben.bild.ferne#1): der Bäcker (foundry-core `_blattTint`) mischt die Sommer-Stütze `ti` zum
    // Akzent `ac` um den Wurf des Blatts × `akzent` (samen-core `samenOrt.blatt`, gleichverteilt: im Mittel `akzent` ÷ 2) und dann
    // zum Laub der Art `leafCol` um `art` (der Strauch `strauch`), linear — `laubGebacken` ist das Mittel dieses Blatts, das Laub der
    // Ferne (Ring, Feld, Kamm-Krone). Bis hier trug die Ferne `leafCol` roh: die Erle stand im Sommer fern ΔE*ab 9,9 neben ihrem
    // Blatt nah (gate:season-meadow F10; Eiche 1,7, Birke 2,2; die Schwelle der Wahrnehmung 2,3, Mahy et al. 1994). Die Nadel der
    // Konifere trägt nie `leafCol`: der Bäcker färbt sie `nadel` zur Sommer-Stütze um `nadelTi` (Nadel und Wedel) — dieselbe Zahl fern.
    // `d` der Phänotyp der Art (artPhaenotyp: leafCol · kind · conifer), `SG` das SAISON_GESETZ.
    const LAUB_MISCHUNG = Object.freeze({ akzent: 0.5, art: 0.45, strauch: 0.72, nadel: 0x2e5526, nadelTi: 0.2 });
    function laubGebacken(d, SG) {
        const M = LAUB_MISCHUNG,
            S = SG.stuetzen[1];
        const lin = (hex, s) => LIN_AUS_SRGB8[(hex >> s) & 255];
        if (d.conifer) return [16, 8, 0].map((s) => lin(M.nadel, s) + (lin(S.ti, s) - lin(M.nadel, s)) * M.nadelTi);
        const w = d.kind === "shrub" ? M.strauch : M.art;
        return [16, 8, 0].map((s) => {
            const t = lin(S.ti, s) + ((lin(S.ac, s) - lin(S.ti, s)) * M.akzent) / 2;
            return t + (lin(d.leafCol, s) - t) * w;
        });
    }
    // DER ACKER UND SEINE FRUCHT (Meisterkarte 2 mensch.nahrung frucht S1 · hand S2, additiv): ein bestellter Acker trägt die Spur
    // der Arbeit und den Wuchs der Kulturpflanze als FUNKTION der Tage seit seiner Saat — kein Zustand, keine Liste. `furche`: die
    // Kämme des Pflugs quer zur Zugrichtung gereiht (Abstand der Furchen eines Beetpflugs 0,25–0,35 m, der frisch gewendete Kamm
    // 15–25 cm über der Sohle); `frucht`: die Kulturpflanze (Sommerweizen, Mitteleuropa) gedrillt in Reihen auf den Kämmen, ihr Wuchs über die
    // Stützen [Tag, Höhe m, Reife 0 grün … 1 gelb, Deckung der Reihe] nach dem BBCH-Gang (Auflaufen BBCH 10 nach ~12 Tagen,
    // Bestockung 21–29 bis ~45, Schossen 30–39 bis ~75, Ähre und Blüte 51–69 bis ~95, Milch- und Teigreife 71–87 bis ~125,
    // Vollreife 89 ~135), am `ernteTag` gemäht: dann steht die Stoppel bis zur nächsten Saat. `saatPhase` ist die Phase des Jahrs,
    // in der das Dorf sät (SAISON_GESETZ: 0 Frühling) — wer selbst bestellt, setzt die Saat seiner Stunde. Farben sRGB (der
    // Wirt linearisiert). Leser: der Wirt (`_ackerStand`, `_ackerKoerperTakt`) und gate:koerper-kern (die Kurve).
    var ACKER_GESETZ = Object.freeze({
        furche: Object.freeze({ abstandM: 0.3, hoeheM: 0.2, breiteM: 0.3 }),
        frucht: Object.freeze({
            art: "weizen",
            stuetzen: Object.freeze([
                Object.freeze([0, 0, 0, 0]),
                Object.freeze([12, 0.04, 0, 0.12]),
                Object.freeze([45, 0.18, 0, 0.45]),
                Object.freeze([75, 0.6, 0, 0.7]),
                Object.freeze([95, 0.9, 0.1, 0.8]),
                Object.freeze([125, 0.9, 0.6, 0.8]),
                Object.freeze([135, 0.85, 1, 0.8]),
            ]),
            ernteTag: 140,
            stoppel: Object.freeze({ hoeheM: 0.14, deckung: 0.35 }),
            gruen: 0x55732e,
            reif: 0xc9a456,
            stoppelFarbe: 0xb3a174,
        }),
        // DIE WINTERFRUCHT (flur S2, Dreifelderwirtschaft — die Zelge der Winterfrucht, fachwerk `flurZelge`): Winterweizen,
        // gesät zu Michaeli (29.9.), geerntet ab Jakobi (25.7., `ernteTag` 299 Tage nach der Saat; die Tage der Flur, fachwerk
        // FLUR_GESETZ.zelgenJahr) — die Stützen [Tag nach der Saat, Höhe m, Reife, Deckung der Reihe] nach dem BBCH-Gang des Winters:
        // Auflaufen BBCH 10 im Spätherbst (~24.10., DWD: das Auflaufen des Winterweizens zeigt den phänologischen Spätherbst),
        // Bestockung 21–25 vor dem Frost (~Ende November), die Winterruhe ohne Wuchs bis zum Vegetationsbeginn (~Mitte März),
        // Schossen 30–39 im Erstfrühling (~22.4., DWD: Winterweizen-Schossen zeigt den Erstfrühling), Ährenschieben 51 im
        // Frühsommer, ab der Ähre bis zur Ernte die Kornfüllung des Sommerweizens dieses Gesetzes (95 → 140: 45 Tage), Gelbreife
        // im Hochsommer. Farben wie die Sommerfrucht (dieselbe Art). Leser: der Wirt (`_zelgenTakt` über fachwerk `flurZelge`).
        winter: Object.freeze({
            art: "winterweizen",
            stuetzen: Object.freeze([
                Object.freeze([0, 0, 0, 0]),
                Object.freeze([25, 0.04, 0, 0.12]),
                Object.freeze([60, 0.12, 0, 0.35]),
                Object.freeze([170, 0.14, 0, 0.4]),
                Object.freeze([205, 0.3, 0, 0.6]),
                Object.freeze([254, 0.9, 0.1, 0.8]),
                Object.freeze([284, 0.9, 0.6, 0.8]),
                Object.freeze([294, 0.85, 1, 0.8]),
            ]),
            ernteTag: 299,
            stoppel: Object.freeze({ hoeheM: 0.14, deckung: 0.35 }),
            gruen: 0x55732e,
            reif: 0xc9a456,
            stoppelFarbe: 0xb3a174,
        }),
        // DER BESTAND (getreide-feld, frucht S1 „Bestand in Reihen“): die Halme je m² sind Saatstärke × Feldaufgang × Bestockung
        // (350 Körner/m² gedrillt, 80 % laufen auf, 2 ährentragende Halme je Pflanze → 560 Ähren/m²; Band 500–750 Ähren/m²:
        // WUR NJAS — 506 bei 50, 600 bei 100 Pflanzen/m²; Oklahoma State PSS-2149 60–70 Ähren/ft² ≈ 650–750/m²), die Drillreihe
        // `reiheM` (Drillsaat 12–15 cm), je Pflanze `blaetter` Blätter quer in die Zwischenreihe, die Breite von Halm und Blatt
        // in Metern. Leser: der Wirt (`_ackerHalme`, `_ackerKoerperTakt`) und gate:koerper-kern (C4).
        bestand: Object.freeze({
            saatM2: 350,
            feldaufgang: 0.8,
            bestockung: 2,
            reiheM: 0.125,
            blaetter: 2,
            halmBreiteM: 0.006,
            blattBreiteM: 0.014,
        }),
        saatPhase: 0,
    });
    // DER BESTAND DES ACKERS (rein): { pflanzenM2, halmeM2, reiheM, jeReiheM } — die Pflanzen und Halme je m² aus dem Gesetz
    // (`ACKER_GESETZ.bestand`), je Meter Drillreihe die Pflanzen (`jeReiheM`)
    function ackerBestand() {
        var B = ACKER_GESETZ.bestand;
        var pflanzen = B.saatM2 * B.feldaufgang;
        return {
            pflanzenM2: pflanzen,
            halmeM2: pflanzen * B.bestockung,
            reiheM: B.reiheM,
            jeReiheM: pflanzen * B.reiheM,
        };
    }
    // DER HANG, DEN EIN PFLUG TRÄGT, ist die Land-Klasse des Grunds (gelaende-core `ACKER_LAND` · `ackerHangTraegt`): der Plan, der den
    // Acker legt (fachwerk `ortPlan`), liest sie dort — bis getreide-feld 5 stand das Maß hier, wo der Plan es nicht sah
    // DER STAND DES ACKERS `tage` nach seiner Saat (rein): { tage, hoeheM, reife, deckung, stoppel, farbe (sRGB-Zahl) } — vor der
    // Saat (tage < 0) und nie bestellt: null (der Acker liegt brach, nur sein gemalter Grund). `frucht` (optional): die Zeile der
    // Frucht (`ACKER_GESETZ.winter`); ohne sie die Sommerfrucht `ACKER_GESETZ.frucht`
    function ackerStand(tage, frucht) {
        if (!(tage >= 0)) return null;
        var F = frucht || ACKER_GESETZ.frucht,
            S = F.stuetzen;
        var mische = function (a, b, t) {
            var r = 0,
                k;
            for (k = 0; k < 3; k++) {
                var s = 16 - 8 * k,
                    ca = (a >> s) & 255,
                    cb = (b >> s) & 255;
                r = r * 256 + Math.round(ca + (cb - ca) * t);
            }
            return r;
        };
        if (tage >= F.ernteTag)
            return {
                tage: tage,
                hoeheM: F.stoppel.hoeheM,
                reife: 1,
                deckung: F.stoppel.deckung,
                stoppel: true,
                farbe: F.stoppelFarbe,
            };
        var i = 0;
        while (i < S.length - 2 && tage >= S[i + 1][0]) i++;
        var a = S[i],
            b = S[i + 1],
            t = Math.max(0, Math.min(1, (tage - a[0]) / (b[0] - a[0])));
        var reife = a[2] + (b[2] - a[2]) * t;
        return {
            tage: tage,
            hoeheM: a[1] + (b[1] - a[1]) * t,
            reife: reife,
            deckung: a[3] + (b[3] - a[3]) * t,
            stoppel: false,
            farbe: mische(F.gruen, F.reif, reife),
        };
    }
    // DIE TAGE SEIT DER SAAT DES DORFS zur Phase des Jahrs `phase` (0–1, SAISON_GESETZ) in einem Jahr von `jahrTage` Tagen
    function ackerTage(phase, jahrTage) {
        var p = (((phase - ACKER_GESETZ.saatPhase) % 1) + 1) % 1;
        return p * jahrTage;
    }
    // DAS RIFF (karte2.leben.wasser.rhythmen#4, Wuchs): die Korallen-Deckung eines Riffs über die Jahre aus der Wärme der See.
    // Die Wärme kommt als HotSpot je Woche (K über dem wärmsten Monatsmittel MMM der See am Riff — die Quelle ist die Temperatur
    // der See des Planeten, nie ein Wert hier). DIE GRAD-WOCHEN (NOAA Coral Reef Watch, DHW): die Summe der HotSpots ≥ `hotspotK`
    // über die letzten `fensterWochen` Wochen, in °C-Wochen. DIE BLEICHE: ab `bleiche[0]` °C-Wochen bleicht das Riff, ab
    // `bleiche[1]` riffweit (glatt dazwischen) — der Anteil der gebleichten Kolonien des Jahrs. DER TOD: die Sterblichkeit des
    // Jahrs steigt linear von 0 bei `tod[0]` bis zum Riff ohne lebende Koralle bei `tod[1]` (NOAA CRW: 4 Bleiche, 8 Bleiche mit
    // Tod empfindlicher Arten, 12 Tod vieler Arten, ≥ 16 Tod von mehr als der Hälfte, 20 fast vollständig — die Gerade trägt
    // 8 → 25 %, 12 → 50 %, 16 → 75 %, 20 → 100 %). DIE ERHOLUNG: logistisch, je Jahr C += `wuchs` · C · (1 − C/`traegt`) aus den
    // Überlebenden plus `larven` · (1 − C/`traegt`) aus fremden Riffen (ohne sie bliebe ein ganz totes Riff tot). Band: Gilmour et
    // al. 2013 (Science 340:69), Scott Reef nach der Bleiche 1998: Deckung 9 → 44 % in 12 Jahren — `wuchs` ist daran geeicht
    // (0,279 bei `traegt` 0,5, `larven` 0,002); Gegenprobe AIMS LTMP 2022, nördliches Great Barrier Reef 27 → 36 % in einem Jahr
    // (das Gesetz trägt 27 → 30,5 %, Verhältnis 0,85). DER ORT: Riffe wachsen zwischen 30° N und 30° S (`breiteMaxGrad`;
    // Kleypas, McManus & Meñez 1999: die See des kältesten Monats ≥ 18 °C). DAS FELD: die Deckung lebender Hartkorallen im langen
    // Mittel des Great Barrier Reef 25,2 % (`feldDeckung`; AIMS LTMP 2024/25, Mittel der Regionen Nord 26,6 · Mitte 19,8 · Süd
    // 29,3 %). DIE ZWEI ANDEREN VERLUSTE (De'ath, Fabricius, Sweatman & Puotinen 2012, PNAS 109:17995, Tab. 1, 214 Riffe 1985–2012,
    // je bei 20 % Deckung): die Wirbelstürme nehmen 1,62 % Deckung je Jahr (48 % des Verlusts), die Dornenkronen 1,42 % (42 %), die
    // Bleiche 0,34 % (10 %). DER STURM (`sturm.todJahr`): ein Jahr mit dem Sturm-Anteil des Klimas der Welt nimmt 1,62/20 = 8,1 %
    // der Deckung, ein Jahr mit mehr Sturm-Zeit mehr (der Verlust folgt dem Anteil der Sturm-Worte des Jahrs gegen das Klima,
    // `wetterSturmKlima` — das Wetter ist die EINE Quelle). DIE DORNENKRONE (`dornen`): ein Ausbruch alle `periodeJahre` 15 Jahre
    // (De'ath 2012 nach Fabricius et al. 2010: heute ≈ 1 Ausbruch in 15 Jahren, vor dem Eintrag der Äcker 50–80), `todJahr` 27,4 % der
    // Deckung je Jahr im Ausbruch (5,48 % bei 20 % Deckung, 1 Stern je 200 m Schlepp), `dauerJahre` 4 (das Mittel 1,42 ÷ 5,48 ×
    // 15 a = 3,9 a im Ausbruch), die Phase je Riff aus seiner Saat. DIE ERHOLUNG (`wuchs`): netto 2,85 % je Jahr bei 20 % Deckung ohne
    // die drei Verluste (De'ath 2012) — `wuchs` · 0,2 · (1 − 0,2/`traegt`) + `larven` · (1 − 0,2/`traegt`) = 0,0285; Gegenprobe
    // Gilmour 2013 (Scott Reef, ein abgelegenes Riff: 9 → 44 % in 12 Jahren). Leser: `riffReihe` (die Welt: das Riff ihres
    // Planeten, stamm/vegetation-streu.js `_riffSprosse`).
    var RIFF_GESETZ = Object.freeze({
        hotspotK: 1,
        fensterWochen: 12,
        bleiche: Object.freeze([4, 8]),
        tod: Object.freeze([4, 20]),
        wuchs: 0.2275,
        traegt: 0.5,
        larven: 0.002,
        breiteMaxGrad: 30,
        feldDeckung: 0.252,
        sturm: Object.freeze({ todJahr: 0.081 }),
        dornen: Object.freeze({ periodeJahre: 15, dauerJahre: 4, todJahr: 0.274 }),
    });
    // die Grad-Wochen je Woche (Float64Array) aus den HotSpots je Woche (K über MMM): die Summe der HotSpots ≥ `hotspotK` im
    // Fenster der letzten `fensterWochen` Wochen (die Woche selbst eingeschlossen)
    function riffGradWochen(hotspots) {
        var R = RIFF_GESETZ,
            n = hotspots.length,
            dhw = new Float64Array(n),
            s = 0;
        for (var i = 0; i < n; i++) {
            var h = hotspots[i];
            if (!Number.isFinite(h)) throw new Error("riffGradWochen: der HotSpot der Woche " + i + " ist keine Zahl");
            s += h >= R.hotspotK ? h : 0;
            var alt = i - R.fensterWochen;
            if (alt >= 0 && hotspots[alt] >= R.hotspotK) s -= hotspots[alt];
            dhw[i] = s;
        }
        return dhw;
    }
    // EIN JAHR DES RIFFS: die Deckung `deckung` (0 … `traegt`) zu Beginn, `dhw` die höchsten Grad-Wochen des Jahrs, `verlust` der Anteil
    // der Deckung, den Sturm und Dornenkrone im Jahr nehmen (0 … 1, `riffReihe`) → { deckung (am Ende des Jahrs), bleiche (Anteil
    // der Kolonien, die im Jahr bleichten), tod (Anteil der Deckung, der an der Wärme starb) }
    function riffJahr(deckung, dhw, aus, verlust) {
        var R = RIFF_GESETZ;
        if (!(deckung >= 0 && deckung <= R.traegt))
            throw new Error("riffJahr: die Deckung " + deckung + " liegt nicht in 0 … " + R.traegt);
        if (!(dhw >= 0)) throw new Error("riffJahr: die Grad-Wochen " + dhw + " sind keine Zahl ≥ 0");
        if (!(verlust >= 0 && verlust <= 1))
            throw new Error("riffJahr: der Verlust " + verlust + " liegt nicht in 0 … 1");
        var o = aus || {},
            b = lageGlatt(R.bleiche[0], R.bleiche[1], dhw),
            tod = Math.min(1, Math.max(0, (dhw - R.tod[0]) / (R.tod[1] - R.tod[0]))),
            c = deckung * (1 - tod),
            frei = 1 - c / R.traegt;
        // die Wärme tötet als Ereignis (die Erholung wächst aus den Überlebenden); Sturm und Dornenkrone sind Raten des Jahrs an
        // derselben Deckung wie der Wuchs (De'ath 2012: Änderung = Wuchs − Verluste, beide bei der Deckung des Jahrs)
        o.deckung = Math.min(R.traegt, Math.max(0, c + R.wuchs * c * frei + R.larven * frei - verlust * c));
        o.bleiche = b;
        o.tod = tod;
        return o;
    }
    // DIE DECKUNG ÜBER DIE JAHRE: `jahre` Jahre des Riffs ab der Deckung `deckung`; `hotspotsVon(j)` → die HotSpots der 52 Wochen
    // des Jahrs j (planet-core `planetMeerWaerme(…).hotspotsK`) — die Grad-Wochen laufen über die Jahres-Grenze (das Fenster trägt die letzten
    // Wochen des Vorjahrs). `sturmVon(j)` → der Anteil der Sturm-Zeit des Jahrs j gegen den des Klimas (1 = ein Jahr wie das Klima;
    // der Wirt zählt die Sturm-Worte seines Wetters am Riff, `wetterSturmKlima` ist der Nenner); `saat` die Saat des Riffs (die Phase
    // der Dornenkrone). → { deckung: Float64Array (am Ende je Jahr), dhw: Float64Array (die höchsten Grad-Wochen je Jahr), verlust:
    // Float64Array (Sturm und Dornenkrone je Jahr), dornen: Uint8Array (1 im Ausbruch) }
    function riffReihe(hotspotsVon, jahre, deckung, sturmVon, saat) {
        if (typeof sturmVon !== "function") throw new Error("riffReihe: das Wetter des Riffs fehlt (sturmVon)");
        if (typeof saat !== "string" || !saat) throw new Error("riffReihe: die Saat des Riffs fehlt");
        var R = RIFF_GESETZ,
            D = R.dornen,
            fw = R.fensterWochen - 1,
            phase = saatFnv(saat + "-dornen") % D.periodeJahre,
            out = {
                deckung: new Float64Array(jahre),
                dhw: new Float64Array(jahre),
                verlust: new Float64Array(jahre),
                dornen: new Uint8Array(jahre),
            },
            o = {},
            vor = null,
            c = deckung;
        for (var j = 0; j < jahre; j++) {
            var sq = sturmVon(j);
            if (!(sq >= 0)) throw new Error("riffReihe: der Sturm des Jahrs " + j + " ist keine Zahl ≥ 0 (" + sq + ")");
            var dorn = (j + phase) % D.periodeJahre < D.dauerJahre ? 1 : 0,
                verlust = 1 - (1 - Math.min(1, R.sturm.todJahr * sq)) * (1 - dorn * D.todJahr);
            var h = hotspotsVon(j);
            if (!h || h.length !== 52) throw new Error("riffReihe: das Jahr " + j + " trägt keine 52 HotSpots");
            var reihe = new Float64Array(fw + 52);
            if (vor) reihe.set(vor.subarray(52 - fw), 0);
            reihe.set(h, fw);
            var g = riffGradWochen(reihe),
                m = 0;
            for (var w = fw; w < g.length; w++) if (g[w] > m) m = g[w];
            c = riffJahr(c, m, o, verlust).deckung;
            out.deckung[j] = c;
            out.dhw[j] = m;
            out.verlust[j] = verlust;
            out.dornen[j] = dorn;
            vor = h;
        }
        return out;
    }
    // Die GLSL-Algebra des Terms (Laub- und Rinden-Shader des Labors, r128): jeder Ausdruck ist Text.
    var WIND_GLSL = Object.freeze({
        k: (n) => "(" + (Number.isInteger(n) ? n.toFixed(1) : String(n)) + ")",
        add: (a, b) => "(" + a + "+" + b + ")",
        mul: (a, b) => "(" + a + "*" + b + ")",
        min: (a, b) => "min(" + a + "," + b + ")",
        max: (a, b) => "max(" + a + "," + b + ")",
        pow: (a, b) => "pow(" + a + "," + b + ")",
        sin: (a) => "sin(" + a + ")",
        sqrt: (a) => "sqrt(" + a + ")",
    });

    // DAS LAUB-LICHT (K19): das Blatt lässt durch, was es weder spiegelt noch schluckt — Laubholz Durchlass ≈ Reflexion,
    // Nadel Durchlass < Reflexion (PROSPECT-D: R(550 nm) ≈ 0,13, T beim dünnen Laubblatt ebenso). Die Rückseite eines
    // besonnten Blatts strahlt die Albedo × tau (= T/R) × max(−N·L, 0) — dieselbe Lambert-Normierung wie die Vorderseite —,
    // ein Anteil `g` des Durchlasses streut als Vorwärts-Keule um die Licht-Richtung: (n+1)/2 · max(V·(−L), 0)^n, über die
    // Halbkugel energietreu wie der Lambert-Teil (Integral 1). Licht-Farbe und Schatten bringt der Leser aus seiner
    // Licht-Kette (r184 `lightColor` trägt den Schatten der Kaskade, r128 `directLight.color` den der Schatten-Karte). Die
    // Nadel erkennt der Leser an ihrer Atlas-Zelle (BLATT_ATLAS_WEDEL: u ≥ nadelAbU). Gegenlicht-Laub leuchtet. tau ist Gesetz
    // (PROSPECT-D); die Keule (g, n) ist ein Modell-Regler, geeicht am Soll der Karte K19: Gegenlicht/Auflicht ≥ 1,3.
    var LAUB_LICHT = Object.freeze({
        tauLaub: 1.0,
        tauNadel: 0.5,
        // Linse (werkbank licht --laub, aus 8 m, die Sonne hinter der Kronen-Mitte, je Art das Exemplar am Messort Wiese):
        // Eiche 1,47 · Birke 1,38 (Nadel: Fichte 1,11)
        keule: Object.freeze({ g: 0.7, n: 8 }),
        nadelAbU: BLATT_ATLAS_WEDEL.zelle * 0.25,
    });
    // DER EINE TERM über einer Algebra (wie `windAusschlag`): nl = N·L (vorzeichenbehaftet, N die gesehene Seite), vl =
    // V·(−L), nadel 0…1. Rückgabe: der Faktor auf (Licht-Farbe × diffuse Lambert-Antwort des Stoffs).
    function laubDurchlass(A, nl, vl, nadel) {
        const L = LAUB_LICHT;
        const tau = A.add(A.k(L.tauLaub), A.mul(A.k(L.tauNadel - L.tauLaub), nadel));
        const hinten = A.max(A.mul(nl, A.k(-1)), A.k(0));
        const keule = A.add(
            A.k(1 - L.keule.g),
            A.mul(A.k((L.keule.g * (L.keule.n + 1)) / 2), A.pow(A.max(vl, A.k(0.0001)), A.k(L.keule.n)))
        );
        return A.mul(A.mul(tau, hinten), keule);
    }

    // DAS HALM-GESETZ (w4-wiese-nah): der Grashalm ist EIN Gesetz aus Querschnitt, Länge, Krümmung und Stoff. Die Gestalt baut
    // foundry-core `emitGrass` (Länge, Krümmung, die lineale Spitze, die Ähre, die Narbe über jeder Ecke), den Stoff lesen Welt-
    // Stoff, Labor-Shader und Linse über DIESELBEN Terme (Algebra wie `laubDurchlass`). Der Halm trägt seine Stoff-Koordinaten im
    // uv: x quer in ADERN (die Mittel-Rippe bei 0, die Ränder bei ± Breite / aderM), y die NARBE über der Ecke (Λ: Blatt-Fläche
    // der Narbe über ihrer Höhe je Boden-Fläche). Das Durchscheinen ist das Laub-Licht (tauLaub: PROSPECT-D, der dünne Halm
    // lässt durch, was er spiegelt — Jacquemoud & Baret 1990, Monokotyle N 1,2–1,5).
    //   kiel/rund  DER QUERSCHNITT gekielt: je Hälfte um `kiel` gegen die Blatt-Ebene (Knaulgras und Rispengras gekielt, der
    //              Glatthafer flach-rinnig — Conert 2000, Pareys Gräserbuch: 15–30°), der Kiel um `rund` Adern gerundet
    //   aderM      der Abstand der tragenden Rippen über den Leitbündeln (Pooideae, C3: Leitbündel 0,2–0,5 mm, die Rippen der
    //              Oberseite über jedem zweiten — Metcalfe 1960, Anatomy of the Monocotyledons I; Christin et al. 2013, PNAS
    //              110:1381); `ader` hellt die Albedo über der Ader (mittelfrei), `rippe` die Steigung der Rippe, `mitte` die
    //              hellere Mittel-Rippe über `mitteBreite` Adern
    //   spitze     die Breite 1 − f^spitze längs des Halms (lineal, spitz im letzten Fünftel)
    //   narbe      DAS LICHT IN DER NARBE (Monsi & Saeki 1953: I/I0 = exp(−K·Λ), Gras-Bestände K 0,3–0,5): die direkte Quelle
    //              nach dem Ellipsoid-Gesetz der Blatt-Winkel K(θ) = √(x² + tan²θ) / (x + 1,774 (x + 1,182)^−0,733) (Campbell 1986,
    //              Agric. For. Meteorol. 36:317), die aufrechte Narbe x 0,7 (K 0,39 senkrecht, 0,50 bei 30°); das Himmels-Licht
    //              mit kHimmel = dem Integral desselben Gesetzes über den bedeckten Himmel (0,70 bei Λ 2)
    //   rauheit    die Cuticula (GGX, α = rauheit²): die Glanz-Keule des Blatts σ 0,2–0,5 (Bousquet et al. 2005, Remote Sens.
    //              Environ. 98:201) → 0,45–0,71; die Umgebung trägt der Himmel ganz, die Tiefe der Narbe verdeckt ihn
    //   aehre      DIE ÄHRE: Ährchen wechselständig an der Spindel (zweizeilig, Lolium · Elymus), `aehrchen` die volle Zahl
    //              (die gelieferten Stufen lesen ihre Budget-Zeile), `winkel` gegen die Spindel, `laenge` je Abstand (sie decken
    //              sich), `breite` je Länge (lanzettlich 7–20 × 3–7 mm), `drehung` um die Spindel je zweitem Ährchen
    //   trieb      DER TRIEB (w28-halm-trieb): ein Fuß trägt keinen Einzel-Halm, er trägt einen TRIEB — schmale Blätter, die
    //              sich die Blatt-Fläche des Fußes teilen (`flaeche`: Labor-Breiten × Halm-Länge je Fuß bei Halm-Anteil 1 — die
    //              Fläche, die die L1 bis hier trug: 0,92 × 3,0 × 0,74 × 0,763, der Stängel 0,92 × 3,0 × 0,5 × 0,719; eine
    //              Stufe mit weniger Füßen trägt je Fuß entsprechend mehr, eine mit weniger Blättern je Blatt). Die MITTELLINIE
    //              jedes Blatts ist Gesetz in Halm-Koordinaten (`halmLinie`): die Neigung gegen das Lot θ(s) = θ0 + Θ · s² über
    //              dem Bogen-Anteil s — jede Stufe TASTET sie an ihren Stützen ab, keine integriert sie neu (bis hier fiel die
    //              Biegung je SCHRITT an: K 3 las 6,7°, K 10 17,2° Bogen am selben Halm). `blaetter`: je Blatt `laenge`
    //              [von, bis] der Halm-Länge, `bogen` [von, bis] Θ in Einheiten der Art-Biegung (droop), `neigung` × die
    //              Fuß-Neigung des Halms, `breit` relativ; das erste ist das lange Blatt im Bogen, die weiteren die jungen,
    //              geraden. `faecher` [Grund, Wurf] rad: wechselständig um die Richtung des Triebs; `fuss` der Abstand der
    //              Blatt-Füße (Labor-Einheiten). `staengel`: der Ähren-Stängel ist ein Trieb aus EINEM Blatt (seine Fläche,
    //              sein flacher Bogen), die Spindel der Ähre läuft auf DERSELBEN Linie über s = 1 hinaus.
    //   dach       DIE WIESE ALS DACH (licht.K1, w3v-licht): trägt der Pixel einen Halm oder mehr (Schirm-Meter je Pixel ab
    //              `px[1]`, die Halm-Breite der Natur 3–6 mm), lichtet die Narbe als Dach — die Normale zu `oben` nach oben, die
    //              Rauheit 1 (die Klingen streuen um sie, kein Spiegel einer Fläche); bis `px[0]` (drei Pixel je Halm: Armlänge,
    //              1080p und 75° bis 0,7 m) trägt der Halm seinen Querschnitt und seine Cuticula. Der Übergang folgt dem Pixel des
    //              Schirms, nie dem Abstand; ab 2,1 m (der nächste Boden des Ego-Bilds steht in 2,2 m) lichtet die Wiese als Dach.
    var HALM_GESETZ = Object.freeze({
        kiel: 0.35,
        rund: 0.6,
        aderM: 0.0007,
        ader: 0.08,
        rippe: 0.25,
        mitte: 0.15,
        mitteBreite: 0.6,
        spitze: 4,
        narbe: Object.freeze({ x: 0.7, kHimmel: 0.7 }),
        rauheit: 0.55,
        aehre: Object.freeze({ aehrchen: 16, winkel: 0.42, laenge: 1.7, breite: 0.38, drehung: 0.35 }),
        trieb: Object.freeze({
            flaeche: 1.559,
            faecher: Object.freeze([0.7, 1.1]),
            fuss: 0.015,
            neigungWurf: 0.25,
            bogenWurf: 1.5,
            blaetter: Object.freeze([
                Object.freeze({
                    laenge: Object.freeze([0.95, 1.25]),
                    bogen: Object.freeze([1.0, 3.9]),
                    neigung: 1.0,
                    breit: 1,
                }),
                Object.freeze({
                    laenge: Object.freeze([0.5, 0.85]),
                    bogen: Object.freeze([0.3, 1.0]),
                    neigung: 0.6,
                    breit: 0.8,
                }),
                Object.freeze({
                    laenge: Object.freeze([0.6, 1.0]),
                    bogen: Object.freeze([0.3, 1.0]),
                    neigung: 1.6,
                    breit: 0.8,
                }),
            ]),
            staengel: Object.freeze({ flaeche: 0.992, bogen: 0.18 }),
        }),
        dach: Object.freeze({ px: Object.freeze([0.001, 0.003]), oben: 0.9 }),
    });
    // DIE MITTELLINIE DES HALMS (w28-halm-trieb, HALM_GESETZ.trieb): Ort und Neigung bei Bogen-Anteil s der Linie θ(u) = th0 +
    // TH · u² — [quer, hoch, θ] in Blatt-Längen, quer in der Lot-Ebene der Blatt-Richtung. Simpson über 16 Teile bis s (der
    // Fehler unter 1e-6 Blatt-Längen bis Θ 4): EIN Wert je (th0, TH, s) für jede Stufe, die Ähre liest s > 1.
    function halmLinie(th0, TH, s) {
        const n = 16,
            h = s / n;
        let x = 0,
            y = 0;
        for (let i = 0; i <= n; i++) {
            const u = i * h,
                th = th0 + TH * u * u,
                w = i === 0 || i === n ? 1 : i % 2 ? 4 : 2;
            x += w * Math.sin(th);
            y += w * Math.cos(th);
        }
        return [(x * h) / 3, (y * h) / 3, th0 + TH * s * s];
    }
    // Der Pixel als Filter einer Welle mit ν Perioden je Ader: exp(−π² (ν·fw)² / 2) — die Gauss-Glättung des Pixels (fw: der
    // Pixel in Adern, `fwidth` des Lesers). Eine Welle unter zwei Pixeln trägt nichts mehr: kein Flimmern in der Ferne.
    function halmFilter(A, fw, nu) {
        const x = A.mul(fw, A.k(nu));
        return A.pow(A.k(Math.E), A.mul(A.mul(x, x), A.k((-Math.PI * Math.PI) / 2)));
    }
    // DER QUERSCHNITT über einer Algebra: die Steigung des Halms quer zur Mittel-Rippe bei u (Adern) — der Kiel (V, um `rund`
    // Adern gerundet, nie schärfer als der Pixel) und die Rippen der Adern (gefiltert). Der Leser kippt die Normale um sie gegen
    // die Breiten-Richtung t (u wächst längs t): n = normalize(n₀ − s · t).
    function halmQuer(A, u, fw) {
        const H = HALM_GESETZ;
        const r = A.max(A.k(H.rund), fw);
        const kiel = A.mul(A.mul(A.k(Math.tan(H.kiel)), u), A.pow(A.add(A.mul(u, u), A.mul(r, r)), A.k(-0.5)));
        const rippe = A.mul(A.mul(A.k(-H.rippe), A.sin(A.mul(u, A.k(2 * Math.PI)))), halmFilter(A, fw, 1));
        return A.add(kiel, rippe);
    }
    // DIE ADER im Stoff: der Faktor auf die Albedo bei u (Adern) — über der Ader heller, dazwischen dunkler (mittelfrei,
    // gefiltert), die Mittel-Rippe heller; ihre Linie wird mit dem Pixel breiter und blasser (flächentreu).
    function halmAder(A, u, fw) {
        const H = HALM_GESETZ;
        const ader = A.mul(
            A.mul(A.k(H.ader), A.sin(A.add(A.mul(u, A.k(2 * Math.PI)), A.k(Math.PI / 2)))),
            halmFilter(A, fw, 1)
        );
        const s = A.max(A.k(H.mitteBreite), fw);
        const ss = A.pow(A.mul(s, s), A.k(-1));
        const mitte = A.mul(
            A.mul(A.k(H.mitte * H.mitteBreite), A.pow(s, A.k(-1))),
            A.pow(A.k(Math.E), A.mul(A.mul(A.mul(u, u), ss), A.k(-0.5)))
        );
        return A.add(A.k(1), A.add(ader, mitte));
    }
    // DIE NARBE über einer Algebra: das Licht in der Tiefe λ der Narbe — `direkt` für eine Quelle unter cos θ zum Zenit, `himmel`
    // für das Himmels-Licht (Rückgabe die Faktoren auf das Licht; der Leser setzt direkt in seine Licht-Kette, himmel in die
    // Verdeckung des indirekten Lichts). Dieselbe Narbe liest der Boden unter der Nah-Wiese.
    function halmNarbe(A, lambda, cosT) {
        const N = HALM_GESETZ.narbe;
        const c = A.max(cosT, A.k(0.05));
        const tan2 = A.add(A.pow(A.mul(c, c), A.k(-1)), A.k(-1));
        const kb = A.mul(A.k(1 / (N.x + 1.774 * Math.pow(N.x + 1.182, -0.733))), A.sqrt(A.add(A.k(N.x * N.x), tan2)));
        return {
            direkt: A.pow(A.k(Math.E), A.mul(A.mul(kb, lambda), A.k(-1))),
            himmel: A.pow(A.k(Math.E), A.mul(lambda, A.k(-N.kHimmel))),
        };
    }
    // DIE STOFFE DES BODENS (Karte 2 leben.oeko.stoffe#2, additiv): Stickstoff N und Phosphor P getrennt je Zelle, beide im Maß
    // des EIGENEN GRUNDS — 1 ist das N-Angebot der ungedüngten Wiese ohne Fixierer, das ihren Wuchs begrenzt (terrestrische
    // Systeme der gemäßigten Zone sind N-limitiert: Vitousek & Howarth 1991, Biogeochemistry 13). Der Wuchs liest das MINIMUM
    // beider (Liebig). Die Einheit des N-Kanals `wieseKgN`: die N-Aufnahme der ungedüngten Wiese, 4 t TM/ha·a × 2 % N = 80 kg N.
    // DIE FIXIERER binden N aus der Luft: der WEISSKLEE (Trifolium repens) in der Grasnarbe nach der Regression der Feld-Studien
    // Nfix = 0,031 · TM + 24 kg N/ha·a (TM die Trockenmasse des Klees; Carlsson & Huss-Danell 2003, Plant and Soil 253: 353–372;
    // Spitzen bis 545 kg). Die Masse `dmKg` der Leguminose ist die der Jena-Wiese im 5. Jahr nach der Saat (Weisser & Weigelt 2015,
    // PANGAEA doi:10.1594/PANGAEA.846582, CC BY 3.0: ungedüngt, zweimal gemäht, mit Leguminosen 708 g/m²·a, ihr Anteil im Median
    // 61 % → 4,3 t TM/ha): sie bindet 158 kg N = 1,97 Einheiten — im Band der ¹⁵N-Messungen von Weißklee in Weidelgras
    // 147–176 kg (Rasmussen et al. 2010, Foulum, NJF 432, Tab. 1/2) und von Kleegras 60–160 kg (Oberson et al. 2013, Plant and
    // Soil, doi:10.1007/s11104-013-1666-4); die Wiese steht dann mit 2,97-mal so viel N wie ohne (Jena: 708 ↔ 236 g/m², 3,0);
    // im Ansaatjahr bindet er wenig, die Bindung baut sich mit `aufbauJahre` auf (1 − e^(−t/τ), Carlsson & Huss-Danell: die
    // Variation zwischen den Jahren). Die ERLE (Alnus glutinosa, Frankia) im Bestand 53 kg N/ha·a (Côté & Camiré nach USDA
    // Silvics, Funk 1990) im Band der Schwarz-Erle 40–85 kg (Dittert 1992 nach Eickenscheidt et al. 2014, Biogeosciences 11).
    // P kommt aus dem GESTEIN: P_gestein ist die Mischung der Bänke des Orts (die tonige Lage `ton`, die sandige Bank `sand`,
    // ppm P: Tonschiefer 700, Sandstein 170 — Turekian & Wedepohl 1961, GSA Bull. 72), gemischt nach dem Anteil der sandigen
    // Bänke des Fels-Gesetzes (gelaende-core `FELS.akzentAnteil`). DIE DECKE `decke`: der ungedüngte Grund der Heimat trägt die
    // Wiese bis zum 4,34-fachen der Wiese ohne Fixierer, ohne dass P begrenzt — die reichste Jena-Wiese im 5. Jahr (60 Arten mit
    // Leguminosen 1 025 g/m² gegen 236 ohne, derselbe Grund); ihr P ist der Vorrat des Bodens, nicht der Fluss der Verwitterung
    // (Paragneis 0,65–0,84 kg P/ha·a, Uhlig & von Blanckenburg 2019, Front. Earth Sci. 7: rund ein Zehntel der Aufnahme).
    // Jeder Nährstoff endet an der Decke. Mit dem Alter verarmt der Boden an P (Walker & Syers 1976, Geoderma 15) — heute trägt
    // der Ort kein Boden-Alter (offen).
    // DIE PULSE der Taten und Leichname (n0 − 1: Asche, Leichnam, Ernte, Fällen) tragen Biomasse — sie verschieben N UND P im
    // Verhältnis ihrer Masse: in der Einheit beider Kanäle (die Aufnahme der Wiese bei N:P `npWiese`) um denselben Betrag; der
    // Leichnam gibt dem P-begrenzten Boden am Ufer also P zurück. DIE STEHENDE NARBE (`Nstand`) wuchs aus dem dauernden Angebot
    // (eigener Grund + Fixierer), nie aus dem Puls einer Stunde: die Ernte eines Büschels nimmt den Nachbarn nicht die Masse.
    // `stufen`: die Bindung des Klees steigt in Achteln (nur dort ändert sich ein Leser, die Wiese baut dort neu).
    var BODEN_STOFF_GESETZ = Object.freeze({
        wieseKgN: 80,
        klee: Object.freeze({ dmKg: 4320, a: 0.031, b: 24, aufbauJahre: 1 }),
        erleKgN: 53,
        npWiese: 10,
        decke: 1025 / 236,
        gestein: Object.freeze({ ton: 700, sand: 170 }),
        stufen: 8,
    });
    // DIE BINDUNG DES KLEES `jahre` nach seiner Saat (rein) ∈ [0, 1] in Stufen: 0 vor der Saat und in ihrem Augenblick.
    function kleeStufe(jahre) {
        var B = BODEN_STOFF_GESETZ;
        if (!(jahre > 0)) return 0;
        return Math.ceil((1 - Math.exp(-jahre / B.klee.aufbauJahre)) * B.stufen) / B.stufen;
    }
    // DIE STOFFE AM ORT (rein): q = { n0 (das N der Taten und Leichname, 1 der eigene Grund), klee (Jahre seit der Saat, < 0 ohne),
    // erle (Anteil der Erle am Ort ∈ [0, 1]), sand (Anteil sandiger Bänke des Orts), sandHeimat (der der Heimat) } →
    // { N, P, kleeN, erleN, Nstand, Pstand } an der Decke (die stehende Narbe liest das Minimum von Nstand und Pstand).
    function bodenStoffe(q) {
        var B = BODEN_STOFF_GESETZ;
        var kleeN = (kleeStufe(q.klee) * (B.klee.a * B.klee.dmKg + B.klee.b)) / B.wieseKgN;
        var erleN = (Math.max(0, Math.min(1, q.erle || 0)) * B.erleKgN) / B.wieseKgN;
        var pg = function (s) {
            return (1 - s) * B.gestein.ton + s * B.gestein.sand;
        };
        var Pstand = (B.decke * pg(q.sand)) / pg(q.sandHeimat);
        var Nstand = 1 + kleeN + erleN;
        var puls = q.n0 - 1;
        var d = function (v) {
            return Math.max(0, Math.min(B.decke, v));
        };
        var Nd = d(Nstand);
        var Pd = d(Pstand);
        return { N: d(Nstand + puls), P: d(Pstand + puls), kleeN: kleeN, erleN: erleN, Nstand: Nd, Pstand: Pd };
    }

    // JAHRESLAUF-ANFANG — DAS GESETZBUCH DES JAHRESLAUFS EINER SUBALPINEN WIESE (einbauer4 13.12., Meisterkarte 2 leben.pflanzen.jahreslauf):
    // der KERN des freien Entwurfs artifacts/entwurf/jahreslauf/index.html WORTGLEICH (Klima, Schneedecke im Grad-Tag-Modell, Ausaperung
    // je Ort, Waldgesetz, Phänologie, Blüte, Baum-Allometrie, Gelände als Funktion des Orts, Sonne, Luft) — erzeugt von
    // artifacts/entwurf/jahreslauf/einbau.cjs, NIE von Hand ändern; der Beweis zahlengleich.cjs (Kern gegen Entwurf, Differenz 0).
    // Die Bühne liest es in worlds/terrain/tal.js; die Eingänge der Welt nimmt `jahreslaufParameter` (unten) beim Namen.
    // prettier-ignore
    var JAHRESLAUF = (function () {
// Das Gesetzbuch des Jahreslaufs einer subalpinen Wiese. Reine Funktionen: Zahlen hinein, Zahlen/Typed Arrays heraus.
// Kette: Klima (Sonne, Temperatur, Niederschlag) -> Schneedecke (Grad-Tag-Modell) -> Ausaperung je Ort ->
// Saisonlaenge -> Baumgrenze/Waldbild -> Phaenologie (Ergruenen, Bluete, Faerbung, Welke) -> Gestalt.
const PARAMETER = [
  { name: 'breite', einheit: '° N', bereich: [-60, 70], quelle: 'Paradise, Mount Rainier 46,786° N (USGS GNIS)', wert: 46.786 },
  { name: 'tag', einheit: 'Tag im Jahr', bereich: [1, 365], quelle: 'Kalender; Foto = NPS-Webcam im Hochsommer', wert: 222 },
  { name: 'stunde', einheit: 'h Sonnenzeit', bereich: [5, 20], quelle: 'frei', wert: 16.4 },
  { name: 'blickAz', einheit: '° von N', bereich: [0, 360], quelle: 'frei (Blick nach NNO über einen Nordhang: später Schnee = Wiese)', wert: 20 },
  { name: 'hoeheKamera', einheit: 'm', bereich: [200, 3000], quelle: 'Paradise 1 650 m (NPS)', wert: 1650 },
  { name: 'hoeheStation', einheit: 'm', bereich: [1654, 1654], quelle: 'Station Paradise USC00456898, 1 654 m (NOAA)', wert: 1654 },
  { name: 'tJahr', einheit: '°C', bereich: [-15, 28], quelle: 'NOAA-Normalen 1991–2020 Paradise: Jahresmittel ≈ 3,1 °C', wert: 3.3 },
  { name: 'tAmplitude', einheit: 'K', bereich: [2, 25], quelle: 'Paradise: Jan ≈ −3,3 °C, Aug ≈ 11,6 °C → ≈ 7,5 K', wert: 7.5 },
  { name: 'tSchmelzLast', einheit: 'K', bereich: [0, 3], quelle: 'Paradise: Mai/Jun und Nov ≈ 1,4 K kälter als die reine Sinuswelle (Schnee-Kühlung, 2. Harmonische)', wert: 1.2 },
  { name: 'tWaermsterTag', einheit: 'Tag', bereich: [190, 225], quelle: 'Paradise: Maximum Ende Juli/Anfang Aug', wert: 212 },
  { name: 'gradient', einheit: 'K/km', bereich: [3.5, 9.8], quelle: 'Minder, Mote & Lundquist 2010 (JGR 115): Cascades 4–6 K/km', wert: 5.0 },
  { name: 'tagesSpanne', einheit: 'K', bereich: [4, 18], quelle: 'Paradise Sommer Tmax−Tmin ≈ 9–11 K (NOAA)', wert: 10 },
  { name: 'niederschlag', einheit: 'mm/a', bereich: [100, 8000], quelle: 'Paradise ≈ 2 900 mm/a (NOAA-Normalen)', wert: 2900 },
  { name: 'nsSaison', einheit: '1', bereich: [0, 0.95], quelle: 'Dez ≈ 470 mm, Jul ≈ 40 mm → Amplitude ≈ 0,85', wert: 0.85 },
  { name: 'nsNassTag', einheit: 'Tag', bereich: [1, 365], quelle: 'nassester Monat Dezember', wert: 355 },
  { name: 'nsGradient', einheit: '1/km', bereich: [0, 1], quelle: 'orographische Zunahme ≈ 30–60 %/km (Cascades)', wert: 0.4 },
  { name: 'schneeSchwelle', einheit: '°C', bereich: [-1, 3], quelle: 'Jennings et al. 2018 (Nat. Comm. 9): Regen/Schnee-Grenze ≈ 1 °C', wert: 1.0 },
  { name: 'gradTagFaktor', einheit: 'mm/(K·d)', bereich: [2.5, 11], quelle: 'Hock 2003 (J. Hydrol. 282): Schnee 2,5–11', wert: 4.0 },
  { name: 'saisonMin', einheit: 'd', bereich: [40, 140], quelle: 'Baum-Ansiedlung braucht ≥ ≈ 80 schneefreie Tage (Franklin et al. 1971)', wert: 82 },
  { name: 'saisonVoll', einheit: 'd', bereich: [80, 250], quelle: 'geschlossener Wald ab ≈ 120 d (Franklin & Dyrness 1973)', wert: 122 },
  { name: 'baumDichte', einheit: 'Bäume/ha', bereich: [50, 1500], quelle: 'subalpiner Tannen-Hemlock-Wald 300–800/ha (Franklin & Dyrness 1973)', wert: 520 },
  { name: 'baumHoehe', einheit: 'm', bereich: [5, 45], quelle: 'A. lasiocarpa 15–25 m, T. mertensiana 15–30 m (Burns & Honkala 1990)', wert: 24 },
  { name: 'anteilHemlock', einheit: '1', bereich: [0, 1], quelle: 'Rainier Südseite: Hemlock-Tannen-Mischung', wert: 0.45 },
  { name: 'sichtweite', einheit: 'km', bereich: [10, 300], quelle: 'Koschmieder V = 3,912/β; Sommerdunst Cascades 40–90 km', wert: 85 },
  { name: 'aerosolHoehe', einheit: 'm', bereich: [500, 4000], quelle: 'Skalenhöhe Aerosol ≈ 1,2–2 km', wert: 1600 },
  { name: 'graserDichte', einheit: 'Halme/m²', bereich: [0, 2000], quelle: 'Seggen-Wiese; Bildanteil (gestreut)', wert: 240 },
  { name: 'saat', einheit: '', bereich: [1, 1e9], quelle: 'frei', wert: 11 },
];
// Blumen der Paradise-Wiesen: Spitze der Bluete in Tagen nach Ausaperung (MeadoWatch, Breckheimer et al. 2020: Bluete folgt der Schneeschmelze, Spitze ≈ 3–7 Wochen danach)
const BLUMEN = [
  { art: 'Erythronium montanum (Lawinenlilie)', nach: 8, breite: 7, dichte: 2.2, farbe: [0.82, 0.8, 0.72], hoehe: 0.2 },
  { art: 'Polygonum bistortoides (Knöterich)', nach: 26, breite: 10, dichte: 1.4, farbe: [0.86, 0.8, 0.76], hoehe: 0.42 },
  { art: 'Lupinus latifolius (Lupine)', nach: 33, breite: 11, dichte: 7, farbe: [0.2, 0.17, 0.7], hoehe: 0.5 },
  { art: 'Castilleja parviflora (Pinselkraut)', nach: 36, breite: 12, dichte: 1.0, farbe: [0.72, 0.05, 0.22], hoehe: 0.26 },
  { art: 'Erigeron peregrinus (Berufkraut)', nach: 48, breite: 12, dichte: 1.3, farbe: [0.46, 0.33, 0.7], hoehe: 0.34 },
];
const BAUMARTEN = {
  tanne: { art: 'Abies lasiocarpa', basis: 0.035, rMax: 0.115, form: 0.92, winkel: 6, haengen: 0.12, quirle: 34, aeste: 5, nicken: 0, farbe: [0.026, 0.05, 0.045] },
  hemlock: { art: 'Tsuga mertensiana', basis: 0.025, rMax: 0.16, form: 0.72, winkel: -16, haengen: 0.55, quirle: 28, aeste: 6, nicken: 0.05, farbe: [0.024, 0.047, 0.044] },
};

const RAD = Math.PI / 180, JAHR = 365;
const klemm = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const glatt = (a, b, x) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const tagNorm = (t) => ((t - 1) % JAHR + JAHR) % JAHR + 1;
function werte(ueber = {}) { const p = {}; for (const q of PARAMETER) p[q.name] = q.wert; return Object.assign(p, ueber); }

// ---------- Zufall und Rauschen (nur aus der Saat) ----------
function zufall(saat) { let s = saat >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash2(ix, iy, s) { let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
const _n = [0, 0, 0];
function wertRauschen(x, y, s) { // Wertrauschen mit Ableitung (Quintik), Ergebnis in _n: [w 0..1, dw/dx, dw/dy]
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10), uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const dux = 30 * fx * fx * (fx * (fx - 2) + 1), duy = 30 * fy * fy * (fy * (fy - 2) + 1);
  const a = hash2(ix, iy, s), b = hash2(ix + 1, iy, s), c = hash2(ix, iy + 1, s), d = hash2(ix + 1, iy + 1, s);
  const k1 = b - a, k2 = c - a, k4 = a - b - c + d;
  _n[0] = a + k1 * ux + k2 * uy + k4 * ux * uy; _n[1] = dux * (k1 + k4 * uy); _n[2] = duy * (k2 + k4 * ux);
  return _n[0];
}
function fbm(x, y, okt, s) { let a = 0, b = 0.5, f = 1, w = 0; for (let i = 0; i < okt; i++) { const g = Math.min(1, okt - i); a += g * b * (wertRauschen(x * f, y * f, s + i) * 2 - 1); w += b; b *= 0.5; f *= 2.03; } return a / Math.max(w, 1e-6) ; }
// Erosions-fbm (Ableitungs-Daempfung): steile Hänge tragen weniger Feinform (Quilez 2008, "terrain raymarching")
function fbmErosion(x, y, okt, s) { let a = 0, b = 0.5, dx = 0, dy = 0, px = x, py = y; for (let i = 0; i < okt; i++) { wertRauschen(px, py, s + i); const g = Math.min(1, okt - i); dx += _n[1] * 2; dy += _n[2] * 2; a += g * b * (_n[0] * 2 - 1) / (1 + dx * dx + dy * dy); b *= 0.5; const nx = 1.6 * px - 1.2 * py, ny = 1.2 * px + 1.6 * py; px = nx; py = ny; } return a; }
function grat(x, y, okt, s) { let a = 0, b = 0.55, w = 1, f = 1; for (let i = 0; i < okt; i++) { let n = 1 - Math.abs(wertRauschen(x * f, y * f, s + i) * 2 - 1); n *= n; const g = Math.min(1, okt - i); a += g * n * b * w; w = klemm(n * 1.8); b *= 0.5; f *= 2.1; } return a; }
const oktaven = (L, s, max) => klemm(Math.log2(L / Math.max(s, 1e-3)) - 0.5, 0, max); // Feinform nur bis zum Gitterabstand (Dreiecke folgen den Pixeln)

// ---------- Gesetz 1: Sonne ----------
function sonnenDeklination(tag) { return 23.44 * RAD * Math.sin((2 * Math.PI * (284 + tag)) / 365); } // Cooper 1969
function tagesLaenge(breite, tag) { const d = sonnenDeklination(tag), f = breite * RAD; const c = (Math.sin(-0.833 * RAD) - Math.sin(f) * Math.sin(d)) / (Math.cos(f) * Math.cos(d)); return c >= 1 ? 0 : c <= -1 ? 24 : (2 * Math.acos(c)) / RAD / 15; }
function sonnenStand(breite, tag, stunde) {
  const d = sonnenDeklination(tag), f = breite * RAD, w = (stunde - 12) * 15 * RAD;
  const el = Math.asin(Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(w));
  let az = Math.acos(klemm((Math.sin(d) - Math.sin(el) * Math.sin(f)) / (Math.cos(el) * Math.cos(f)), -1, 1));
  if (w > 0) az = 2 * Math.PI - az;
  return { el, az };
}
// Rayleigh+Aerosol-Extinktion des Sonnenlichts entlang der Luftmasse (Kasten & Young 1989), Ergebnis: Transmission RGB
const BETA_R = [5.8e-6, 13.5e-6, 33.1e-6]; // Bruneton & Neyret 2008, Meereshoehe
function sonnenFarbe(p, el) {
  const h = Math.max(el / RAD, -1), m = 1 / (Math.sin(Math.max(h, 0) * RAD) + 0.50572 * Math.pow(Math.max(h, 0) + 6.07995, -1.6364));
  const bM = Math.max(3.912 / (p.sichtweite * 1000) - BETA_R[1], 1e-6) * 1.11;
  return BETA_R.map((b) => Math.exp(-m * (b * 8000 * Math.exp(-p.hoeheKamera / 8000) + bM * p.aerosolHoehe * Math.exp(-p.hoeheKamera / p.aerosolHoehe) * 0.5)));
}
// ---------- Gesetz 2: Klima ----------
function temperatur(p, tag, z) { return p.tJahr + p.tAmplitude * Math.cos((2 * Math.PI * (tag - p.tWaermsterTag)) / JAHR) + p.tSchmelzLast * Math.cos((4 * Math.PI * (tag - 225)) / JAHR) - (p.gradient * (z - p.hoeheStation)) / 1000; }
function niederschlag(p, tag, z) { return (p.niederschlag / JAHR) * (1 + p.nsSaison * Math.cos((2 * Math.PI * (tag - p.nsNassTag)) / JAHR)) * Math.max(0.2, 1 + (p.nsGradient * (z - p.hoeheStation)) / 1000); }
// Wachstums-Index (Jolly, Nemani & Running 2005, GCB 11: GSI = iTmin · iPhoto · iVPD, 21-Tage-Mittel)
function gsi(p, tag, z) { const tmin = temperatur(p, tag, z) - p.tagesSpanne / 2; return klemm((tmin + 2) / 7) * klemm(tagesLaenge(p.breite, tagNorm(tag)) - 10); }
// ---------- Gesetz 3: Schneedecke (Grad-Tag-Modell, Hock 2003) ----------
function schneeJahr(p, z) {
  // Wasserjahr ab 1. Sept; Schneeanteil weich um die Schwelle (Wetter-Streuung ±1,5 K)
  let swe = 0, spitze = 0, spitzeTag = 0, aus = 0, ein = 0, swePro = new Float32Array(366);
  for (let k = 0; k < 2 * JAHR; k++) {
    const tag = tagNorm(244 + k), t = temperatur(p, tag, z), ns = niederschlag(p, tag, z);
    const anteil = klemm((p.schneeSchwelle + 1.5 - t) / 3);
    swe += ns * anteil; swe = Math.max(0, swe - p.gradTagFaktor * Math.max(t, 0));
    if (k >= JAHR) { swePro[tag] = swe; if (swe > spitze) { spitze = swe; spitzeTag = tag; } }
  }
  // Ausaperung: erster schneefreier Tag nach der Spitze; Einschneien: erster Tag mit dauernder Decke danach
  if (spitze < 5) return { spitze, aus: 1, ein: 366, swePro };
  aus = 366;
  for (let k = 0; k < JAHR; k++) { const tag = tagNorm(spitzeTag + k); if (swePro[tag] <= 0.5) { aus = spitzeTag + k; break; } }
  if (aus === 366) return { spitze, aus: 366, ein: 366, swePro }; // ewiger Schnee
  ein = aus + JAHR;
  for (let k = aus - spitzeTag; k < JAHR; k++) { const tag = tagNorm(spitzeTag + k); if (swePro[tag] > 25) { ein = spitzeTag + k; break; } }
  return { spitze, aus, ein, swePro };
}
// ---------- Gesetz 4: Phaenologie je Ort (aus Ausaperung, Wärmesumme, GSI) ----------
function waermeSumme(p, z, von, bis, d) { if (d) return d.gddAn(z, bis) - d.gddAn(z, von); let s = 0; for (let t = von; t < bis; t++) s += Math.max(0, temperatur(p, tagNorm(t), z)); return s; }
function gsi21(p, tag, z) { let s = 0; for (let k = 0; k < 21; k++) s += gsi(p, tag - k, z); return s / 21; }
function phaenologie(p, tag, ort, d) {
  // ort: { z, aus, ein } ; tag im selben Jahr wie aus. Ergebnis: Anteile 0..1
  const schnee = Math.max(glatt(2, -3, tag - ort.aus), glatt(-3, 2, tag - ort.ein));
  const seit = tag - ort.aus;
  const gdd = seit > 0 ? waermeSumme(p, ort.z, ort.aus, tag, d) : 0;
  const g21 = ort.g21 !== undefined ? ort.g21 : gsi21(p, tag, ort.z);
  const herbst = tag > p.tWaermsterTag ? 1 : 0;
  const gruen = glatt(0, 220, gdd) * (1 - schnee) * (herbst ? glatt(0.18, 0.55, g21) : 1);
  const reife = glatt(520, 1050, gdd); // Lebenszyklus der Wiesenkräuter (Wärmesumme bis zur Samenreife)
  const welk = klemm(Math.max(reife * 0.75, herbst ? glatt(0.75, 0.3, g21) : 0)) * (1 - schnee);
  const rot = herbst * glatt(0.9, 0.5, g21) * glatt(200, 500, gdd); // Anthocyan bei kalten Naechten + hellem Tag
  const fall = herbst * glatt(0.3, 0.1, g21);
  return { schnee, seit, gdd, gruen, welk, rot, fall, g21 };
}
function bluete(art, seit) { const x = (seit - art.nach) / art.breite; return { offen: Math.exp(-0.5 * x * x), stufe: klemm(x * 0.35 + 0.5) }; }
function blattFarbeBeere(ph, var1) { // Vaccinium membranaceum: Chlorophyll -> Anthocyan -> Braun
  const g = [0.05, 0.12, 0.028], r = [0.36, 0.028, 0.032], o = [0.42, 0.13, 0.03], b = [0.13, 0.07, 0.035];
  const rot = ph.rot, orange = rot * (1 - rot) * 1.6 * var1;
  return [0, 1, 2].map((i) => { let c = g[i] * (1 - rot) + r[i] * rot + o[i] * orange; return c * (1 - ph.fall * 0.6) + b[i] * ph.fall * 0.6; });
}
function halmFarbe(ph, v) { // Segge/Gras: Chlorophyll -> Stroh
  const jung = [0.06, 0.12, 0.03], alt = [0.36, 0.28, 0.14], tot = [0.2, 0.17, 0.12];
  const w = klemm(ph.welk + v * 0.2);
  return [0, 1, 2].map((i) => (jung[i] * (1 - w) + alt[i] * w) * (0.25 + 0.75 * Math.max(ph.gruen, w)) + tot[i] * (1 - Math.max(ph.gruen, w)) * 0.6);
}

// ---------- derive ----------
function derive(p) {
  const d = { p };
  d.schneeTab = []; // je 25 m: Ausaperung, Einschneien, Spitze
  for (let z = 0; z <= 4500; z += 25) { const s = schneeJahr(p, z); d.schneeTab.push([s.aus, s.ein, s.spitze]); }
  d.schneeAn = (z) => { const f = klemm(z / 25, 0, d.schneeTab.length - 1.001), i = Math.floor(f), t = f - i, a = d.schneeTab[i], b = d.schneeTab[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  // Wärmesumme (Grad-Tage > 0 °C) kumuliert über zwei Jahre, je 25 m: O(1) je Ort und Tag
  d.gddTab = []; for (let z = 0; z <= 4500; z += 25) { const c = new Float32Array(2 * JAHR + 2); for (let t = 1; t <= 2 * JAHR + 1; t++) c[t] = c[t - 1] + Math.max(0, temperatur(p, tagNorm(t), z)); d.gddTab.push(c); }
  d.gddAn = (z, t) => { const f = klemm(z / 25, 0, d.gddTab.length - 1.001), i = Math.floor(f), w = f - i, k = klemm(Math.round(t), 0, 2 * JAHR + 1); return d.gddTab[i][k] * (1 - w) + d.gddTab[i + 1][k] * w; };
  d.ausStation = schneeJahr(p, p.hoeheStation).aus;
  d.sonne = sonnenStand(p.breite, p.tag, p.stunde);
  d.sonneLokal = d.sonne.az - p.blickAz * RAD; // im Blick-Rahmen (vorn = −z)
  d.sonnenRichtung = [Math.cos(d.sonne.el) * Math.sin(d.sonneLokal), Math.sin(d.sonne.el), -Math.cos(d.sonne.el) * Math.cos(d.sonneLokal)];
  d.sonnenFarbe = sonnenFarbe(p, d.sonne.el);
  d.tagLaenge = tagesLaenge(p.breite, p.tag);
  d.betaMie = Math.max(3.912 / (p.sichtweite * 1000) - BETA_R[1], 1e-7);
  d.dichteM2 = p.baumDichte / 10000;
  d.gsiTab = []; for (let z = 0; z <= 4500; z += 100) d.gsiTab.push(gsi21(p, p.tag, z));
  d.g21An = (z) => { const f = klemm(z / 100, 0, d.gsiTab.length - 1.001), i = Math.floor(f); return d.gsiTab[i] + (d.gsiTab[i + 1] - d.gsiTab[i]) * (f - i); };
  // Gelände: eine Funktion des Orts (Blick-Rahmen: Kamera im Ursprung, vorn = −z, x = rechts)
  const S = p.saat;
  d.hoehe = (x, z, s) => {
    const u = -z, r = Math.sqrt(x * x + z * z);
    let h = p.hoeheKamera + 2;
    h -= 560 * glatt(40, 2600, u + 500 * fbm(x / 3000, z / 3000, 2, S + 1)); // Hang ins Tal
    const A = 950 * glatt(2300, 7500, u);
    h += A * (-0.12 + 1.15 * grat(x / 5600 + 3.1, z / 5600, oktaven(5600, s, 7), S + 2));
    // linkes Massiv (steil, Fels): Glazial-Kar-Wand
    const ml = Math.hypot((x + 1250) / 1.0, (u - 1250) / 1.25);
    h += Math.max(0, 1 - ml / 1450) ** 1.25 * (980 + 420 * grat(x / 900, z / 900, oktaven(900, s, 6), S + 7));
    // Pyramide in der Mitte (Tal-Vulkanrest)
    const mp = Math.hypot(x - 700, u - 8200);
    h += Math.max(0, 1 - mp / 2600) ** 1.4 * (820 + 260 * grat(x / 700, z / 700, oktaven(700, s, 5), S + 9));
    // rechter Grat mit Firnfeldern
    const ab = (x - 4600 - 0.22 * (u - 2500)) / 1700;
    h += Math.exp(-ab * ab) * glatt(1200, 4200, u) * (650 + 700 * grat(x / 1300, z / 1300, oktaven(1300, s, 6), S + 11));
    // Feinform
    h += 150 * glatt(200, 1800, r) * fbmErosion(x / 1100, z / 1100, oktaven(1100, s, 7), S + 3);
    h += 10 * fbmErosion(x / 80, z / 80, oktaven(80, s, 4), S + 4);
    h += 0.8 * fbm(x / 7, z / 7, oktaven(7, s, 3), S + 5);
    h += 8 * Math.exp(-((r / 30) ** 2)) - 150 * glatt(6, 380, u) * glatt(-40, 30, u); // Aussichts-Kanzel: steiler Abbruch vor der Kamera
    // Erdkruemmung mit Refraktion k = 0,13
    return h - ((r * r) / (2 * 6371000)) * (1 - 0.13);
  };
  // Ort -> Boden-Gesetze (Ausaperung, Saison, Wald, Fels) aus Höhe und Normale
  d.ortAus = (x, z, h, nx, ny, nz) => {
    const neig = Math.acos(klemm(ny, -1, 1)); // rad
    const expo = Math.atan2(nx, -nz) + p.blickAz * RAD; // Fall-Richtung, Welt-Azimut
    const sn = d.schneeAn(h);
    // Strahlung: Suedhang apert frueher (≈ 25 d je sin(Neigung)), Mulden/Waechten streuen ±10 d
    const drift = 10 * fbm(x / 60 + 7, z / 60, 3, S + 21) + 6 * fbm(x / 13, z / 13, 2, S + 22);
    const aus = sn[0] - 34 * Math.sin(neig) * Math.cos(expo - Math.PI) + drift;
    const ein = sn[1] + 10 * Math.sin(neig) * Math.cos(expo - Math.PI) - drift * 0.3;
    const saison = ein - aus;
    const fels = Math.max(glatt(33 * RAD, 46 * RAD, neig), glatt(2350, 2600, h) * glatt(18 * RAD, 30 * RAD, neig));
    const offen = 1 - glatt(p.saisonMin + 8, p.saisonVoll + 45, saison); // Parklandschaft: Baum-Inseln in Wiesen
    const flecken = fbm(x / 140 + 3, z / 140, 4, S + 23) * 0.5 + 0.5 + 0.18 * fbm(x / 22, z / 22, 2, S + 24);
    // Lawinenbahnen: Rinnen in der Falllinie auf 28–40° Hängen (Anrissgebiet 30–45°, McClung & Schaerer 2006), baumfrei, Erlen/Kraut
    const hl = Math.hypot(nx, nz) || 1, fx = nx / hl, fz = nz / hl, quer = x * fz - z * fx, laengs = x * fx + z * fz;
    const lawine = glatt(26 * RAD, 33 * RAD, neig) * glatt(0.1, 0.32, fbm(quer / 55 + 11, laengs / 700, 3, S + 25));
    // Nassgallen: flache Talböden und Mulden tragen Seggen-Sumpf statt Wald (Staunässe)
    const sumpf = glatt(5 * RAD, 1.5 * RAD, neig) * glatt(-0.05, 0.25, fbm(x / 420 + 5, z / 420, 3, S + 27));
    const wald = (1 - sumpf) * (1 - lawine) * (1 - fels) * glatt(p.saisonMin, p.saisonMin + 18, saison) * glatt(offen * 0.62 - 0.04, offen * 0.62 + 0.16, flecken) * (1 - glatt(36 * RAD, 44 * RAD, neig));
    return { aus, ein, saison, fels, wald, lawine, neig, expo, z: h };
  };
  d.ortInfo = (x, z, s) => {
    const h = d.hoehe(x, z, s), hx = d.hoehe(x + s, z, s), hz = d.hoehe(x, z + s, s);
    let nx = -(hx - h), ny = s, nz = -(hz - h); const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    return Object.assign(d.ortAus(x, z, h, nx, ny, nz), { h, nx, ny, nz });
  };
  return d;
}

// ---------- Gestalt: Baum (Quirle -> Aeste -> Nadelbueschel), drei Naehen ----------
function baum(artName, lod, saat) {
  const A = BAUMARTEN[artName], R = zufall(saat), P = [], N = [], AO = [], T = [], I = [];
  const add = (x, y, z, nx, ny, nz, ao, tr) => { P.push(x, y, z); const l = Math.hypot(nx, ny, nz) || 1; N.push(nx / l, ny / l, nz / l); AO.push(ao); T.push(tr); return P.length / 3 - 1; };
  const kronR = (y) => { const yr = klemm((y - A.basis) / (1 - A.basis)); return A.rMax * Math.pow(1 - yr, A.form) * (0.35 + 0.65 * Math.pow(Math.min(1, yr * 6 + 0.15), 0.5)); };
  const achse = (y) => (y > 0.9 ? A.nicken * ((y - 0.9) / 0.1) ** 2 : 0);
  if (lod === 0) {
    // Stamm: 7 Seiten, verjüngt (Rinde)
    const S = 7, Ringe = 10, r0 = 0.013;
    for (let i = 0; i <= Ringe; i++) { const y = (i / Ringe) * 0.97, r = r0 * (1 - y) ** 1.1 + 0.0008; for (let k = 0; k < S; k++) { const a = (k / S) * Math.PI * 2; add(achse(y) + Math.cos(a) * r, y, Math.sin(a) * r, Math.cos(a), 0, Math.sin(a), 0.25, -1); } }
    for (let i = 0; i < Ringe; i++) for (let k = 0; k < S; k++) { const a = i * S + k, b = i * S + ((k + 1) % S); I.push(a, a + S, b, b, a + S, b + S); }
    // Quirle und Äste mit Nadelbüscheln (verformte Oktaeder)
    for (let q = 0; q < A.quirle; q++) {
      const yq = A.basis + (1 - A.basis) * Math.pow((q + R() * 0.5) / A.quirle, 0.9), yr = (yq - A.basis) / (1 - A.basis);
      const Rq = kronR(yq);
      const nA = A.aeste + (R() < 0.5 ? 1 : 0) - (yr > 0.85 ? 2 : 0);
      for (let a = 0; a < nA; a++) {
        const phi = q * 2.4 + (a / nA) * Math.PI * 2 + (R() - 0.5) * 0.7;
        const L = Rq * (0.75 + 0.45 * R()), ca = Math.cos(phi), sa = Math.sin(phi);
        const wink = (A.winkel + (R() - 0.5) * 10) * RAD;
        const bus = 10 + (L > 0.06 ? 5 : 0);
        for (let b = 0; b < bus; b++) {
          const s = 0.18 + (0.82 * (b + 0.5)) / bus + (R() - 0.5) * 0.06;
          const seite = (b % 2 ? 1 : -1) * 0.18 * L * (1 - s) * R();
          const cx = achse(yq) + ca * L * s - sa * seite, cz = sa * L * s + ca * seite;
          const cy = yq + L * (Math.sin(wink) * s - A.haengen * s * s * 0.6) - (R() * 0.01);
          const g = (0.45 + 0.55 * (1 - s * 0.55)) * (0.009 + Rq * 0.14) * (0.75 + 0.5 * R());
          // Kronen-Normale (vom Stamm nach außen + oben) mischt mit der Büschel-Normale -> weiche Krone
          const tiefe = klemm(Math.hypot(cx, cz) / Math.max(Rq, 1e-3));
          const ao = (0.18 + 0.82 * Math.pow(tiefe, 0.85)) * (0.55 + 0.45 * Math.min(1, yr * 1.3 + 0.2));
          const cnx = ca, cny = 0.45 + yr * 0.4, cnz = sa;
          const ax = [ca * g * 1.25, 0, sa * g * 1.25], ay = [0, g * 0.42, 0], az = [-sa * g, 0, ca * g];
          const tr = s > 0.78 || yr > 0.9 ? 1 : 0;
          const ecke = (v, k) => { const j = 0.75 + 0.5 * R(); return [cx + v[0] * k * j, cy + v[1] * k * j, cz + v[2] * k * j]; };
          const pts = [ecke(ax, 1), ecke(ax, -1), ecke(ay, 1), ecke(ay, -1), ecke(az, 1), ecke(az, -1)];
          const idx = pts.map((v) => { const ox = v[0] - cx, oy = v[1] - cy, oz = v[2] - cz, lo = Math.hypot(ox, oy, oz) || 1; return add(v[0], v[1], v[2], 0.3 * ox / lo + 0.7 * cnx, 0.3 * oy / lo + 0.7 * cny, 0.3 * oz / lo + 0.7 * cnz, ao * (0.85 + 0.3 * R()), tr); });
          const [px, mx, py, my, pz, mz] = idx;
          I.push(px, py, pz, pz, py, mx, mx, py, mz, mz, py, px, px, pz, my, pz, mx, my, mx, mz, my, mz, px, my);
        }
      }
    }
  } else {
    // Ferne: gezackte Stern-Etagen (lod 1) oder Spitz-Etagen (lod 2): dieselbe Krone als Fläche
    const etagen = lod === 1 ? 7 : 2, zacken = lod === 1 ? 7 : 4;
    const fuss = add(0, 0, 0, 0, -1, 0, 0.2, 0);
    const stammTop = add(0, A.basis + 0.04, 0, 0, -1, 0, 0.2, 0);
    for (let e = 0; e < etagen; e++) {
      const y0 = A.basis + ((1 - A.basis) * e) / etagen, y1 = A.basis + ((1 - A.basis) * (e + (lod === 1 ? 1.55 : 1.45))) / etagen;
      const yr = e / etagen, Rb = kronR(y0 + 0.01) * (lod === 1 ? 1.05 : 0.95);
      const spitze = add(achse(Math.min(y1, 1)), Math.min(y1, 1), 0, 0, 1, 0, 0.9, e === etagen - 1 ? 1 : 0);
      const ring = [];
      for (let k = 0; k < zacken * 2; k++) {
        const a = (k / (zacken * 2)) * Math.PI * 2 + e * 1.3 + R() * 0.2, lang = k % 2 === 0;
        const r = Rb * (lang ? 0.9 + 0.25 * R() : 0.45 + 0.1 * R());
        const yy = y0 - (lang ? A.haengen * 0.04 + 0.01 : -0.012);
        ring.push(add(Math.cos(a) * r, yy, Math.sin(a) * r, Math.cos(a), 0.55 + yr * 0.3, Math.sin(a), lang ? 0.75 : 0.35, 0));
      }
      const unten = add(0, y0 + 0.015, 0, 0, -1, 0, 0.15, 0);
      for (let k = 0; k < ring.length; k++) { const a = ring[k], b = ring[(k + 1) % ring.length]; I.push(spitze, b, a); if (lod === 1) I.push(unten, a, b); }
    }
    I.push(fuss, stammTop, fuss);
  }
  return { pos: new Float32Array(P), nor: new Float32Array(N), ao: new Float32Array(AO), trieb: new Float32Array(T), idx: new Uint32Array(I) };
}
// Dürrling (abgestorbener Baum): silberner Stamm mit Aststummeln — Lawinen, Feuer 1890er (Franklin et al. 1971)
function duerrling(saat) {
  const R = zufall(saat), P = [], N = [], AO = [], T = [], I = [];
  const add = (x, y, z, nx, ny, nz) => { P.push(x, y, z); N.push(nx, ny, nz); AO.push(0.8); T.push(-1); return P.length / 3 - 1; };
  const prisma = (x0, y0, z0, x1, y1, z1, r0, r1) => { const S = 5, b = P.length / 3, dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, l = Math.hypot(dx, dy, dz); let ux = -dz, uy = 0, uz = dx; if (Math.hypot(ux, uz) < 1e-6) { ux = 1; uz = 0; } const lu = Math.hypot(ux, uy, uz); ux /= lu; uz /= lu; const vx = (dy * uz - dz * uy) / l, vy = (dz * ux - dx * uz) / l, vz = (dx * uy - dy * ux) / l; for (let e = 0; e < 2; e++) for (let k = 0; k < S; k++) { const a = (k / S) * 6.283, c = Math.cos(a), s = Math.sin(a), r = e ? r1 : r0; const nx = ux * c + vx * s, ny = uy * c + vy * s, nz = uz * c + vz * s; add((e ? x1 : x0) + nx * r, (e ? y1 : y0) + ny * r, (e ? z1 : z0) + nz * r, nx, ny, nz); } for (let k = 0; k < S; k++) { const a = b + k, c = b + ((k + 1) % S); I.push(a, a + S, c, c, a + S, c + S); } };
  prisma(0, 0, 0, 0.004, 0.97, 0.003, 0.014, 0.001);
  for (let k = 0; k < 26; k++) { const y = 0.15 + 0.8 * R(), a = R() * 6.283, l = (0.02 + 0.06 * R()) * (1 - y); prisma(0, y, 0, Math.cos(a) * l, y - l * 0.3, Math.sin(a) * l, 0.003 * (1 - y) + 0.0008, 0.0004); }
  return { pos: new Float32Array(P), nor: new Float32Array(N), ao: new Float32Array(AO), trieb: new Float32Array(T), idx: new Uint32Array(I) };
}
// Maitrieb der Nadelbäume: hellgrüne Spitzen ab ≈ 2 Wochen nach Ausaperung, dunkeln bis zum Herbst nach
function neuTrieb(tag, aus) { const s = tag - aus; return glatt(8, 24, s) * (1 - glatt(40, 95, s)); }
// ---------- Gestalt: Heidelbeer-Strauch (Vaccinium membranaceum), Blätter als echte Flächen ----------
function strauch(saat) {
  const R = zufall(saat), P = [], N = [], AO = [], Z = [], I = [];
  const add = (x, y, z, nx, ny, nz, ao, zf) => { P.push(x, y, z); const l = Math.hypot(nx, ny, nz) || 1; N.push(nx / l, ny / l, nz / l); AO.push(ao); Z.push(zf); return P.length / 3 - 1; };
  const triebe = 9;
  for (let t = 0; t < triebe; t++) {
    const a = (t / triebe) * Math.PI * 2 + R(), neig = 0.25 + R() * 0.55, len = 0.65 + R() * 0.45;
    const dx = Math.cos(a) * Math.sin(neig), dy = Math.cos(neig), dz = Math.sin(a) * Math.sin(neig);
    const blaetter = 16;
    for (let b = 0; b < blaetter; b++) {
      const s = 0.25 + (0.75 * b) / blaetter, px = dx * len * s, py = dy * len * s, pz = dz * len * s;
      const ba = a + (b % 2 ? 1.9 : -1.9) + (R() - 0.5), bl = 0.07 + 0.03 * R(), bw = bl * 0.42;
      const ux = Math.cos(ba), uz = Math.sin(ba), uy = 0.15 + R() * 0.25; // Blatt-Achse
      const tx = -uz, tz = ux; // quer
      const ny = 1, ao = 0.4 + 0.6 * s, zf = R();
      const nx = dx * 0.6, nz = dz * 0.6;
      const v0 = add(px, py, pz, nx, ny, nz, ao * 0.8, zf);
      const v1 = add(px + ux * bl * 0.5 + tx * bw, py + uy * bl * 0.5 + 0.01, pz + uz * bl * 0.5 + tz * bw, nx, ny, nz, ao, zf);
      const v2 = add(px + ux * bl, py + uy * bl - 0.012, pz + uz * bl, nx, ny, nz, ao, zf);
      const v3 = add(px + ux * bl * 0.5 - tx * bw, py + uy * bl * 0.5 + 0.01, pz + uz * bl * 0.5 - tz * bw, nx, ny, nz, ao, zf);
      I.push(v0, v1, v2, v0, v2, v3);
    }
  }
  return { pos: new Float32Array(P), nor: new Float32Array(N), ao: new Float32Array(AO), zuf: new Float32Array(Z), idx: new Uint32Array(I) };
}
// ---------- Gestalt: Fels-Block (verformtes Ikosaeder, Andesit) ----------
function block(saat, stufen = 2) {
  const R = zufall(saat), t = (1 + Math.sqrt(5)) / 2;
  let V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((v) => { const l = Math.hypot(...v); return v.map((c) => c / l); });
  let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let s = 0; s < stufen; s++) { const mid = new Map(), m = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (mid.has(k)) return mid.get(k); const v = V[a].map((c, i) => (c + V[b][i]) / 2), l = Math.hypot(...v); V.push(v.map((c) => c / l)); mid.set(k, V.length - 1); return V.length - 1; }; const G = []; for (const [a, b, c] of F) { const ab = m(a, b), bc = m(b, c), ca = m(c, a); G.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); } F = G; }
  const sx = 0.8 + R() * 0.6, sy = 0.45 + R() * 0.3, sz = 0.7 + R() * 0.6, sd = Math.floor(R() * 1e6);
  // Kluft-Flächen: einige Ebenen schneiden den Block (Zerfall entlang Klüften)
  const ebenen = []; for (let k = 0; k < 5; k++) { const a = R() * 6.28, b = (R() - 0.3) * 1.2; ebenen.push([Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b), 0.55 + R() * 0.3]); }
  const P = [];
  for (const v of V) {
    let r = 1 + 0.18 * fbm(v[0] * 2 + 5, v[2] * 2 + v[1] * 1.7, 4, sd);
    let x = v[0] * r * sx, y = v[1] * r * sy, z = v[2] * r * sz;
    for (const e of ebenen) { const d = x * e[0] + y * e[1] + z * e[2] - e[3]; if (d > 0) { x -= e[0] * d * 0.85; y -= e[1] * d * 0.85; z -= e[2] * d * 0.85; } }
    P.push(x, y, z);
  }
  const I = F.flat();
  return { pos: new Float32Array(P), idx: new Uint32Array(I) };
}

// ---------- build: die Gestalt der Szene in Schichten (Gerüst -> Haut) ----------
function build(p, naehe = 1) {
  const d = derive(p), R = zufall(p.saat * 7 + 1), out = { d, schichten: {} };
  // Schicht 1: Gelände — Polar-Gitter um die Kamera; Ringabstand wächst mit r (Dreiecke folgen den Pixeln)
  const keil = 64 * RAD, NT = Math.round(1150 * Math.sqrt(naehe)), NR = Math.round(860 * Math.sqrt(naehe)), r0 = 0.6, r1 = 70000;
  const nv = NT * NR, pos = new Float32Array(nv * 3), wald = new Float32Array(nv), fels = new Float32Array(nv), aus = new Float32Array(nv), ein = new Float32Array(nv), nor = new Float32Array(nv * 3);
  const dT = (2 * keil) / (NT - 1);
  for (let i = 0; i < NR; i++) {
    const r = r0 * Math.pow(r1 / r0, i / (NR - 1)), s = Math.max(r * dT, 0.02);
    for (let j = 0; j < NT; j++) { const th = -keil + j * dT, x = r * Math.sin(th), z = -r * Math.cos(th), k = i * NT + j; pos[k * 3] = x; pos[k * 3 + 1] = d.hoehe(x, z, s); pos[k * 3 + 2] = z; }
  }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NT; j++) {
    const k = i * NT + j, a = i * NT + Math.max(j - 1, 0), b = i * NT + Math.min(j + 1, NT - 1), c = Math.max(i - 1, 0) * NT + j, e = Math.min(i + 1, NR - 1) * NT + j;
    const ux = pos[b * 3] - pos[a * 3], uy = pos[b * 3 + 1] - pos[a * 3 + 1], uz = pos[b * 3 + 2] - pos[a * 3 + 2];
    const vx = pos[e * 3] - pos[c * 3], vy = pos[e * 3 + 1] - pos[c * 3 + 1], vz = pos[e * 3 + 2] - pos[c * 3 + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; } const l = Math.hypot(nx, ny, nz) || 1;
    nor[k * 3] = nx / l; nor[k * 3 + 1] = ny / l; nor[k * 3 + 2] = nz / l;
    const o = d.ortAus(pos[k * 3], pos[k * 3 + 2], pos[k * 3 + 1], nx / l, ny / l, nz / l);
    wald[k] = o.wald; fels[k] = o.fels; aus[k] = o.aus; ein[k] = o.ein;
  }
  const idx = new Uint32Array((NR - 1) * (NT - 1) * 6); let q = 0;
  for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NT - 1; j++) { const a = i * NT + j, b = a + 1, c = a + NT, e = c + 1; idx[q++] = a; idx[q++] = b; idx[q++] = c; idx[q++] = b; idx[q++] = e; idx[q++] = c; }
  out.schichten.gelaende = { pos, nor, wald, fels, aus, ein, idx, NT, NR };
  // Schicht 2: Bäume — eine Dichte je Fläche (Bäume/ha), Wahrscheinlichkeit = Waldgesetz am Ort; Nähe wählt die Gestalt
  const bereich = [[0, 115, 64], [115, 800, 40], [800, 3800, 35]];
  const baeume = { tanne: [[], [], []], hemlock: [[], [], []], snag: [] };
  const zelle = Math.sqrt(1 / d.dichteM2);
  for (let lod = 0; lod < 3; lod++) {
    const [ra, rb, kw] = bereich[lod], halb = kw * RAD;
    // Raster in Polar-Streifen, Zellgröße = mittlerer Baumabstand
    for (let r = ra + zelle * 0.5; r < rb; r += zelle) {
      const n = Math.ceil((2 * halb * r) / zelle);
      for (let k = 0; k < n; k++) {
        const th = -halb + ((k + R()) / n) * 2 * halb, rr = r + (R() - 0.5) * zelle;
        if (rr < 6) continue;
        const x = rr * Math.sin(th), z = -rr * Math.cos(th);
        const o = d.ortInfo(x, z, Math.max(1, rr * 0.004));
        if (R() > o.wald * (1 - glatt(0.85, 1.0, R()) * 0)) continue;
        const saisonF = glatt(p.saisonMin - 5, p.saisonVoll + 40, o.saison); // Wuchs schrumpft zur Baumgrenze
        const bestand = 0.6 + 0.55 * glatt(-0.35, 0.35, fbm(x / 380, z / 380, 3, p.saat + 61)); // Bestandesalter-Flecken (Feuer, Lawine, Sturm)
        const H = p.baumHoehe * bestand * (0.3 + 0.75 * Math.pow(R(), 0.6)) * (0.35 + 0.65 * saisonF);
        const hemP = klemm(p.anteilHemlock + (o.aus - d.ausStation) / 90); // Hemlock liebt späten Schnee, Tanne den trockeneren Hang
        const art = R() < hemP ? 'hemlock' : 'tanne';
        const breit = 0.85 + 0.35 * R(), rot = R() * 6.283, neig = (R() - 0.5) * 0.04;
        const ton = [0.85 + 0.3 * R(), 0.85 + 0.3 * R(), 0.85 + 0.35 * R()];
        const eintrag = [x, o.h - 0.15, z, H, breit, rot, neig, ton[0], ton[1], ton[2], o.aus];
        if (R() < 0.03 && lod < 2) baeume.snag.push([x, o.h - 0.1, z, H * 0.8, 1, rot, neig * 3, 1, 1, 1, o.aus, lod]);
        else baeume[art][lod].push(eintrag);
      }
    }
  }
  out.schichten.baeume = baeume;
  out.schichten.baumGestalt = {};
  for (const art of ['tanne', 'hemlock']) out.schichten.baumGestalt[art] = [0, 1, 2].map((lod) => baum(art, lod, p.saat * 31 + lod + (art === 'hemlock' ? 99 : 0)));
  // Schicht 3: Sträucher, Blöcke, Halme, Blumen — nur im nahen Keil (fern trägt sie die Boden-Haut)
  out.schichten.strauchGestalt = strauch(p.saat * 5 + 3);
  const straeucher = [], bloecke = [], RS = zufall(p.saat * 13 + 5);
  for (let r = 3; r < 220; r += 1.6) {
    const halb = (r < 60 ? 58 : 40) * RAD, n = Math.ceil((2 * halb * r) / 1.6);
    for (let k = 0; k < n; k++) {
      const th = -halb + ((k + RS()) / n) * 2 * halb, x = r * Math.sin(th), z = -r * Math.cos(th);
      const o = d.ortInfo(x, z, 0.5);
      const strauchP = (1 - o.fels) * glatt(0.05, 0.4, o.wald + 0.25 * fbm(x / 9, z / 9, 2, p.saat + 41)) * 0.55 * (1 - glatt(0.75, 1, o.wald));
      if (RS() < strauchP * naehe) straeucher.push([x, o.h - 0.05, z, 0.5 + RS() * 0.7, RS() * 6.28, o.aus, RS(), o.z, o.ein]);
      const blockP = (0.02 + 0.5 * o.fels) * glatt(0.2, 0.7, fbm(x / 25, z / 25, 3, p.saat + 43) + 0.5);
      if (RS() < blockP * 0.35) bloecke.push([x, o.h, z, 0.25 + 1.6 * Math.pow(RS(), 3), RS() * 6.28, Math.floor(RS() * 4)]);
    }
  }
  out.schichten.straeucher = straeucher; out.schichten.bloecke = bloecke;
  out.schichten.blockGestalt = [0, 1, 2, 3].map((i) => block(p.saat * 17 + i));
  out.schichten.wiese = wiese(p, d, naehe);
  return out;
}
// Wiese: Halme + Blumen nahe der Kamera (eine Geometrie je Schicht; Form hängt vom Tag ab: Knospe, Blüte, Frucht)
function wiese(p, d, naehe) {
  const R = zufall(p.saat * 19 + 7), halme = [], orte = [];
  const rMax = 42, halb = 40 * RAD;
  const dichte = p.graserDichte * naehe;
  // Halm-Orte: Wiese, wo kein Wald und kein Fels; Dichte fällt jenseits 18 m (dort trägt die Boden-Haut)
  for (let r = 0.8; r < rMax; r += 0.5) {
    const n = Math.ceil((2 * halb * r) / 0.5);
    for (let k = 0; k < n; k++) {
      const th = -halb + ((k + R()) / n) * 2 * halb, x0 = r * Math.sin(th), z0 = -r * Math.cos(th);
      const o = d.ortInfo(x0, z0, 0.25);
      const wiesenAnteil = (1 - o.fels) * (1 - glatt(0.3, 0.8, o.wald));
      const m = dichte * 0.25 * wiesenAnteil * (1 - glatt(18, rMax, r) * 0.7);
      let cnt = Math.floor(m) + (R() < m - Math.floor(m) ? 1 : 0);
      orte.push([x0, z0, o]);
      for (let c = 0; c < cnt; c++) { const x = x0 + (R() - 0.5) * 0.5, z = z0 + (R() - 0.5) * 0.5; halme.push([x, d.hoehe(x, z, 0.1), z, R(), o]); }
    }
  }
  return { halme, orte };
}
function halmGeometrie(p, d, halme, tag) {
  const n = halme.length, P = new Float32Array(n * 15), C = new Float32Array(n * 15), N = new Float32Array(n * 15), I = new Uint32Array(n * 9);
  const R = zufall(p.saat * 23);
  for (let b = 0; b < n; b++) {
    const [x, y, z, v, o] = halme[b];
    const ph = phaenologie(p, tag, { z: o.z, aus: o.aus, ein: o.ein, g21: d.g21An(o.z) }, d);
    const lang = (0.07 + 0.25 * Math.pow(R(), 1.4)) * (0.25 + 0.75 * Math.max(ph.gruen, ph.welk)) * (1 - ph.schnee * 0.9);
    const a = R() * 6.283, w = 0.003 + 0.003 * R(), lean = 0.15 + 0.45 * R() + ph.welk * 0.3, la = R() * 6.283;
    const tx = Math.cos(a) * w, tz = Math.sin(a) * w, bx = Math.cos(la) * lean * lang, bz = Math.sin(la) * lean * lang;
    const pts = [[x - tx, y, z - tz], [x + tx, y, z + tz], [x - tx * 0.7 + bx * 0.35, y + lang * 0.55, z - tz * 0.7 + bz * 0.35], [x + tx * 0.7 + bx * 0.35, y + lang * 0.55, z + tz * 0.7 + bz * 0.35], [x + bx, y + lang * (1 - lean * 0.35), z + bz]];
    const f = halmFarbe(ph, v);
    for (let k = 0; k < 5; k++) { const o3 = (b * 5 + k) * 3, hell = 0.55 + 0.45 * (k / 4); P.set(pts[k], o3); C[o3] = f[0] * hell; C[o3 + 1] = f[1] * hell; C[o3 + 2] = f[2] * hell; N[o3] = -Math.sin(a) * 0.4 + bx * 0.5; N[o3 + 1] = 0.85; N[o3 + 2] = Math.cos(a) * 0.4 + bz * 0.5; }
    const o5 = b * 5; I.set([o5, o5 + 1, o5 + 2, o5 + 2, o5 + 1, o5 + 3, o5 + 2, o5 + 3, o5 + 4], b * 9);
  }
  return { pos: P, farbe: C, nor: N, idx: I };
}
function blumenGeometrie(p, d, orte, tag) {
  const R = zufall(p.saat * 29 + 3), P = [], C = [], N = [], I = [];
  const add = (x, y, z, c, nx, ny, nz) => { P.push(x, y, z); C.push(c[0], c[1], c[2]); const l = Math.hypot(nx, ny, nz) || 1; N.push(nx / l, ny / l, nz / l); return P.length / 3 - 1; };
  const stiel = (x, y, z, h, c) => { const a = add(x - 0.002, y, z, c, 0, 1, 1), b = add(x + 0.002, y, z, c, 0, 1, 1), e = add(x, y + h, z, c, 0, 1, 1); I.push(a, b, e); };
  const knopf = (x, y, z, r, c, hell) => { // kleiner Doppelkegel (Blüte/Knospe)
    const t = add(x, y + r, z, c.map((v) => v * hell), 0, 1, 0), u = add(x, y - r * 0.8, z, c.map((v) => v * 0.6), 0, -1, 0), ring = [];
    for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283 + R(); ring.push(add(x + Math.cos(a) * r, y, z + Math.sin(a) * r, c, Math.cos(a), 0.3, Math.sin(a))); }
    for (let k = 0; k < 5; k++) I.push(t, ring[(k + 1) % 5], ring[k], u, ring[k], ring[(k + 1) % 5]);
  };
  const gruen = [0.05, 0.1, 0.03], frucht = [0.16, 0.12, 0.06];
  for (const [x0, z0, o] of orte) {
    const ph = phaenologie(p, tag, { z: o.z, aus: o.aus, ein: o.ein, g21: d.g21An(o.z) }, d);
    if (ph.schnee > 0.5 || o.fels > 0.5 || o.wald > 0.6) continue;
    for (let ai = 0; ai < BLUMEN.length; ai++) {
      const art = BLUMEN[ai], bl = bluete(art, ph.seit);
      const flecken = glatt(-0.1, 0.45, fbm(x0 / 6 + ai * 7, z0 / 6, 3, p.saat + 50 + ai)); // Blumen wachsen in Herden (klonal)
      const m = art.dichte * 0.25 * flecken * (bl.offen > 0.03 || bl.stufe > 0.5 ? 1 : 0) * (1 - ph.welk * 0.6);
      if (R() > m) continue;
      const x = x0 + (R() - 0.5) * 0.5, z = z0 + (R() - 0.5) * 0.5, y = d.hoehe(x, z, 0.1);
      const h = art.hoehe * (0.6 + 0.6 * R()) * (0.4 + 0.6 * glatt(0, 0.5, bl.stufe));
      stiel(x, y, z, h, gruen);
      const farbe = bl.stufe < 0.45 ? gruen.map((g, i) => g + (art.farbe[i] - g) * bl.offen * 0.6) : bl.stufe > 0.62 ? frucht.map((g, i) => g + (art.farbe[i] - g) * bl.offen) : art.farbe;
      const offen = 0.3 + 0.7 * bl.offen;
      if (ai === 2) for (let k = 0; k < 14; k++) knopf(x, y + h * (0.55 + 0.45 * (k / 14)), z, 0.016 * offen * (1 - k / 22), farbe.map((c) => c * (k > 10 ? 0.75 : 1)), 1.4); // Lupine: Traube
      else if (ai === 3) for (let k = 0; k < 7; k++) knopf(x + (R() - 0.5) * 0.02, y + h * (0.8 + 0.2 * (k / 7)), z + (R() - 0.5) * 0.02, 0.012 * offen, farbe, 1.2); // Pinselkraut: Hochblätter
      else if (ai === 1) for (let k = 0; k < 5; k++) knopf(x, y + h - k * 0.008, z, 0.011 * offen, farbe, 1.1); // Knöterich: Walze
      else { // Lilie/Berufkraut: Kranz aus Blütenblättern um gelbe Mitte
        const n = ai === 0 ? 6 : 14, rr = (ai === 0 ? 0.028 : 0.02) * offen, mitte = add(x, y + h, z, [0.6, 0.45, 0.04], 0, 1, 0);
        for (let k = 0; k < n; k++) { const a = (k / n) * 6.283, a2 = a + 3.14 / n; const s1 = add(x + Math.cos(a) * rr, y + h - (ai === 0 ? rr * 0.6 : 0.002), z + Math.sin(a) * rr, farbe, Math.cos(a), 1, Math.sin(a)); const s2 = add(x + Math.cos(a2) * rr * 0.5, y + h, z + Math.sin(a2) * rr * 0.5, farbe, 0, 1, 0); I.push(mitte, s2, s1); }
      }
    }
  }
  return { pos: new Float32Array(P), farbe: new Float32Array(C), nor: new Float32Array(N), idx: new Uint32Array(I) };
}
// Haut des Bodens je Tag: Schneedecke und Grün je Ecke (aus Ausaperung/Einschneien des Orts)
function bodenTag(p, d, g, tag) {
  const n = g.aus.length, schnee = new Float32Array(n), gruen = new Float32Array(n), welk = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    const z = g.pos[k * 3 + 1], ph = phaenologie(p, tag, { z, aus: g.aus[k], ein: g.ein[k], g21: d.g21An(z) }, d);
    schnee[k] = ph.schnee * (1 - g.fels[k] * 0.55); gruen[k] = ph.gruen; welk[k] = ph.welk;
  }
  return { schnee, gruen, welk };
}

// ---------- lehren: jedes Gesetz als Prüfung ----------
function lehren(p) {
  const d = derive(p), L = [];
  const pruef = (name, soll, toleranz, ist, quelle) => L.push({ name, soll, ist: Math.round(ist * 100) / 100, wahr: Math.abs(ist - soll) <= toleranz, quelle });
  const st = schneeJahr(p, p.hoeheStation);
  pruef('Spitzen-SWE Paradise [mm]', 1600, 500, st.spitze, 'NRCS SNOTEL 679 Paradise: Median ≈ 1,5–1,8 m');
  pruef('Ausaperung Paradise [Tag]', 190, 15, st.aus, 'SNOTEL 679: Ausaperung Anfang–Mitte Juli');
  pruef('Einschneien Paradise [Tag]', 305, 20, tagNorm(st.ein), 'Dauer-Schneedecke ab Ende Okt/Anfang Nov');
  pruef('Jan-Mittel Paradise [°C]', -3.5, 1.5, temperatur(p, 15, p.hoeheStation), 'NOAA-Normalen 1991–2020');
  pruef('Aug-Mittel Paradise [°C]', 11.6, 1.5, temperatur(p, 227, p.hoeheStation), 'NOAA-Normalen 1991–2020');
  pruef('Tageslänge 21. Juni [h]', 15.9, 0.15, tagesLaenge(p.breite, 172), 'Astronomie 46,8° N inkl. Refraktion ≈ 15 h 54 min');
  let baumgrenze = 0; for (let z = 1000; z < 3000; z += 10) { const s = d.schneeAn(z); if (s[1] - s[0] < p.saisonMin) { baumgrenze = z; break; } }
  pruef('Baumgrenze [m]', 2000, 120, baumgrenze, 'Franklin & Dyrness 1973: Parklandschaft Rainier bis ≈ 2 000 m');
  let spitzeLupine = 0, best = 0; const lu = BLUMEN[2];
  for (let t = 150; t < 300; t++) { const b = bluete(lu, t - st.aus).offen; if (b > best) { best = b; spitzeLupine = t; } }
  pruef('Lupinen-Spitze Paradise [Tag]', 222, 12, spitzeLupine, 'Paradise-Wildblumen: Spitze Ende Juli–Mitte Aug (NPS, MeadoWatch)');
  let rotTag = 0; for (let t = 220; t < 330; t++) { const ph = phaenologie(p, t, { z: p.hoeheStation, aus: st.aus, ein: st.ein }, d); if (ph.rot > 0.5) { rotTag = t; break; } }
  pruef('Heidelbeer-Rot (50 %) [Tag]', 268, 12, rotTag, 'NPS Rainier: Herbstfarbe Heidelbeere Mitte Sept–Anfang Okt');
  pruef('Erdkrümmung 40 km [m]', 109, 3, ((40000 * 40000) / (2 * 6371000)) * 0.87, 'Geodäsie: d²/2R·(1−k), k = 0,13');
  pruef('Sichtweite aus β [km]', p.sichtweite, 0.5, 3.912 / (d.betaMie + BETA_R[1]) / 1000, 'Koschmieder 1924: V = 3,912/β');
  const T = BAUMARTEN.tanne; pruef('Tanne Kronenbreite/Höhe', 0.22, 0.06, 2 * T.rMax * 0.95, 'A. lasiocarpa: schmale Spitzkrone, B/H ≈ 0,2–0,25');
  return L;
}
return { PARAMETER, BLUMEN, BAUMARTEN, RAD, klemm, glatt, tagNorm, werte, zufall, hash2, _n, wertRauschen, fbm, fbmErosion, grat, oktaven, sonnenDeklination, tagesLaenge, sonnenStand, BETA_R, sonnenFarbe, temperatur, niederschlag, gsi, schneeJahr, waermeSumme, gsi21, phaenologie, bluete, blattFarbeBeere, halmFarbe, derive, baum, duerrling, neuTrieb, strauch, block, build, wiese, halmGeometrie, blumenGeometrie, bodenTag, lehren };
    })();
    // JAHRESLAUF-ENDE
    // DIE SZENE DES JAHRESLAUFS ALS FUNKTION DER WELT (einbauer4 13.12.): die Parameter des Gesetzbuchs (JAHRESLAUF.werte) aus den
    // Eingängen der Welt beim NAMEN — fehlt einer, bricht es laut mit dem Namen (kein stiller Rückfall auf die Szene des Entwurfs).
    //   saat            die Saat der Welt (Zahl, oder Text: saatFnv) — mit dem Ort zur Saat des Orts gefaltet
    //   ort             { x, z } in m, der Ort des Auges auf der Karte der Welt (ganzzahlig gefaltet; { 0, 0 } lässt die Saat stehen)
    //   hoeheUeberMeer  m über Meer am Auge (der Boden der Szene trägt sie: hoeheKamera)
    //   exposition      ° von N, die Fall-Richtung des Hangs, über den der Blick geht (das Tal liegt in der Falllinie: blickAz)
    //   breite          ° N, die Breite des Orts auf dem Planeten (Tageslänge, Sonnenhöhe, GSI-Photoperiode)
    //   tagImJahr       1…365, die Welt-Uhr im Jahr (Schnee, Grün, Blüte, Rot, Laubfall)
    //   stunde          5…20 h Sonnenzeit, die Welt-Uhr am Tag (der Sonnenstand folgt aus breite · tagImJahr · stunde: sonnenStand)
    //   klima           { tJahr °C, tAmplitude K, niederschlag mm/a } am Ort — Schneedecke und Wärmesumme sind FUNKTIONEN daraus
    //                   (schneeJahr, gddTab), nie gehaltene Werte
    //   sichtweite      km, die Sichtweite der Luft (Koschmieder V = 3,912/β)
    // Jeder weitere Name aus JAHRESLAUF.PARAMETER darf mitkommen (er überschreibt den Wert der Szene beim Namen).
    function jahreslaufParameter(welt) {
        const J = JAHRESLAUF;
        if (!welt || typeof welt !== "object") throw new Error("[phyto] jahreslaufParameter: die Welt fehlt");
        const PFLICHT = ["saat", "ort", "hoeheUeberMeer", "exposition", "breite", "tagImJahr", "stunde", "klima", "sichtweite"];
        for (const n of PFLICHT) if (welt[n] == null) throw new Error("[phyto] jahreslaufParameter: der Eingang der Welt „" + n + "“ fehlt");
        for (const n of ["tJahr", "tAmplitude", "niederschlag"])
            if (!Number.isFinite(welt.klima[n])) throw new Error("[phyto] jahreslaufParameter: das Klima der Welt trägt kein „" + n + "“");
        if (!Number.isFinite(welt.ort.x) || !Number.isFinite(welt.ort.z)) throw new Error("[phyto] jahreslaufParameter: der Ort { x, z } fehlt");
        const s0 = typeof welt.saat === "number" ? welt.saat >>> 0 : saatFnv(String(welt.saat)) >>> 0;
        const ix = Math.round(welt.ort.x) | 0, iz = Math.round(welt.ort.z) | 0;
        const saat = ((s0 + Math.imul(ix, 374761393) + Math.imul(iz, 668265263)) >>> 0) || 1;
        const ueber = { saat, hoeheKamera: welt.hoeheUeberMeer, blickAz: welt.exposition, breite: welt.breite, tag: welt.tagImJahr, stunde: welt.stunde,
            tJahr: welt.klima.tJahr, tAmplitude: welt.klima.tAmplitude, niederschlag: welt.klima.niederschlag, sichtweite: welt.sichtweite }; // prettier-ignore
        for (const q of J.PARAMETER) if (welt[q.name] != null && !(q.name in ueber)) ueber[q.name] = welt[q.name];
        for (const q of J.PARAMETER) {
            const v = ueber[q.name];
            if (v != null && !(Number.isFinite(v) && v >= q.bereich[0] - 1e-9 && v <= q.bereich[1] + 1e-9) && q.name !== "saat" && q.name !== "hoeheStation")
                throw new Error("[phyto] jahreslaufParameter: „" + q.name + "“ = " + v + " liegt außerhalb " + q.bereich.join(" … ") + " " + q.einheit + " (" + q.quelle + ")"); // prettier-ignore
        }
        return J.werte(ueber);
    }
    // Die Eingänge der Welt, unter denen die Szene des Entwurfs steht (Paradise, Mount Rainier, 10. August 16:24) — der Rückweg
    // jahreslaufParameter(JAHRESLAUF_SZENE) ergibt Zahl für Zahl JAHRESLAUF.werte()
    var JAHRESLAUF_SZENE = Object.freeze({ saat: 11, ort: Object.freeze({ x: 0, z: 0 }), hoeheUeberMeer: 1650, exposition: 20, breite: 46.786, tagImJahr: 222, stunde: 16.4,
        klima: Object.freeze({ tJahr: 3.3, tAmplitude: 7.5, niederschlag: 2900 }), sichtweite: 85 }); // prettier-ignore

    Object.assign(N, {
        JAHRESLAUF,
        jahreslaufParameter,
        JAHRESLAUF_SZENE,
        WIND_GESETZ,
        boeTempo,
        stammDurchmesser,
        windSchlankheit,
        windSchlankheitAchse,
        windAusschlag,
        WIND_ZAHLEN,
        KRONE_JAHR,
        kroneImJahr,
        kroneJahrTeile,
        KRONE_BLICK,
        kroneImBlick,
        HALM_JAHR,
        halmImJahr,
        PHAENO_GESETZ,
        phaenoArt,
        gruenSumme,
        laubImJahr,
        bluehImJahr,
        KAETZCHEN_GESETZ,
        kaetzchenArt,
        kaetzchenKopplung,
        HERBST_GESETZ,
        herbstArtVon,
        herbstStuetze,
        herbstTon,
        herbstVersatz,
        herbstImJahr,
        LAUB_MISCHUNG,
        laubGebacken,
        ACKER_GESETZ,
        ackerBestand,
        ackerStand,
        ackerTage,
        RIFF_GESETZ,
        riffGradWochen,
        riffJahr,
        riffReihe,
        WIND_GLSL,
        LAUB_LICHT,
        laubDurchlass,
        HALM_GESETZ,
        halmLinie,
        halmQuer,
        halmAder,
        halmNarbe,
        BODEN_STOFF_GESETZ,
        kleeStufe,
        bodenStoffe,
    });
})(typeof self !== "undefined" ? self : typeof globalThis !== "undefined" ? globalThis : this);
