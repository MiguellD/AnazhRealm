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

    Object.assign(N, {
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
