// AnazhRealm — krater-core.js: DAS BUCH DER KRATER (Karte 2 planet.geologie.einschlag; Gesetzbuch-Modus 1.12.).
//
// Der Einschlag ist ein Ereignis mit Größe und Alter, kein Rausch: je Größenklasse (Oktaven des Durchmessers) ein Gitter von
// Zellen, deren Kante mit dem Durchmesser wächst; die Wahrscheinlichkeit je Zelle ist die Dichte, die die Rate der Erde in der
// sichtbaren Zeit der Klasse legt (`JE`, unten). Je Zelle ein Hash der Saat:
// trägt sie einen Krater, liegt sein Zentrum frei in ihr (kein Gitter am Himmel) — die Höhe an (x, z) fragt je Klasse die höchstens
// 2 × 2 Zellen, deren Krater sie mit dem Auswurf erreichen kann, nie eine Liste aller Krater der Welt. Die Form: der einfache Krater ist ein Napf (Parabel) unter einem erhöhten Rand,
// draußen fällt der Auswurf mit der dritten Potenz des Abstands; ab dem Übergangs-Durchmesser wird er komplex (flacher Boden,
// Zentralberg, flacher als der Napf). Das Alter trägt ab: die Diffusion der Hänge senkt den Rand schneller, als sie den Boden füllt.
//
// GESETZ-KERN (studio-vertrag §9): STUDIO_VERTRAG = 1 und FUNKTION = 1 — keine Rezepte, keine Gestalt. REIN: kein Zustand außer
// dem Gedächtnis der Saat-Zahl, keine Uhr, kein Zufall außer dem Hash der Saat. Leser: die Höhe der Welt (gelaende-core
// `hoeheGrund`, in Main, Boden-Faden und Foundry-Faden dieselbe Funktion), die Prüfbühne worlds/krater.
//
//   kraterFeld(saat)                  → F           das Feld einer Welt (die Saat-Zahl; Gedächtnis je Saat)
//   kraterVon(F, k, ci, cj)           → Krater|null  der Krater der Zelle (ci, cj) der Klasse k: { x, z, D, R, d, rand, q, alter, komplex, reich }
//   kraterProfil(K, r, aus)           → dh          die Höhe des Kraters K im Abstand r vom Zentrum (über der Fläche, < 0 im Napf);
//                                                   `aus.tan` den Hang |dh/dr|
//   kraterAn(F, x, z, h, grund, memo, aus, bisK) → h  die Höhe an (x, z) nach allen Einschlägen der Klassen > bisK (je Klasse EINE
//                                                   Zelle): `h` die Höhe davor, `grund` dieselbe anderswo, `memo` die Bezüge je Lage;
//                                                   `aus.tan` den steilsten Hang, `aus.w` das Gewicht des Kraters
//   kraterStufe(fuss)                 → bisK        die Klassen, die ein Netz der Kante `fuss` nicht trägt (D_k < 2 fuss: Alias)
//   kraterImFenster(F, x0, z0, x1, z1) → Liste      die Krater, deren Reichweite das Fenster berührt (Bühne, Plan)
(function (root) {
    "use strict";

    // DAS GESETZ (Bänder mit Quelle und Zahl):
    // - Einfacher Krater: Tiefe (Rand bis Boden) / Durchmesser 0,196 und Randhöhe 0,036 D (Pike 1977, Mond: d = 0,196 D^1,010,
    //   h = 0,036 D^1,014; Erde gleich im einfachen Napf, Barringer d/D 0,17–0,2). Das Profil innen eine Parabel (Melosh 1989,
    //   Kap. 7: der Übergangs-Krater ist ein Paraboloid).
    // - Auswurf: Mächtigkeit ∝ (r/R)^−3 (McGetchin, Settle & Head 1973: T = 0,14 R^0,74 (r/R)^−3,0), am Rand stetig, bei 3 R null.
    // - Übergang einfach → komplex: Erde 3,2 km (Pike 1980; Grieve 1987: 2 km im Sediment, 4 km im Kristallin); komplex ist die Tiefe
    //   d = d_t (D/D_t)^0,301 (Pike 1977, Exponent der komplexen Mond-Krater), der Boden flach bis `boden` R, der Zentralberg `berg` d
    //   (gesetzt, ohne Band — offen).
    // - DIE RATE DER ERDE (einschlag#4): die Einschläge, die Krater ≥ 20 km schlagen, (5,5 ± 2,7)·10⁻¹⁵ je km² und Jahr (Grieve &
    //   Shoemaker 1994), darunter kumulativ N(> D) ∝ D^−2 (Neukum & Ivanov 1994: Steigung ≈ −2 im Bereich 0,1–10 km).
    // - Abtrag: Diffusion der Hänge, auf der Erde κ = 0,0036 m²/a (Fernandes & Dietrich 1997; der Mond 5,5 m²/Ma, Fassett &
    //   Thomson 2014); das Alter a in Einheiten der Abtragszeit τ = D²/κ gleichverteilt bis `fenster` (sichtbar bleibt, was jünger
    //   ist), die Tiefe × e^−a, der Rand × e^−2a (der Rand fällt zuerst).
    // - Abtrag der Fläche: der Kraton trägt 12 m je Ma ab (Portenga & Bierman 2011, ¹⁰Be an 1 599 Aufschlüssen: Mittel 12 m/Ma,
    //   Median 5,4 m/Ma) — er senkt Rand und Boden gleich und tilgt den GROSSEN Napf lange, bevor die Diffusion ihn füllt.
    // - DIE LEBENSDAUER (`lebensdauer`, die EINE Uhr — die Bühne rechnet mit ihr zurück): sichtbar bleibt der Krater, bis seine Tiefe
    //   auf e^−fenster gefallen ist — durch die Diffusion nach fenster · D²/κ, durch den Abtrag nach (1 − e^−fenster) d/E; es gilt die
    //   kürzere. Bis Kopf 10 galt die Diffusion allein: der Napf von 7 km lebte 2,7 Ga und lag 709 m tief im Fenster der Gelände-Linse
    //   (gate:gelaende-realismus w-sweepbeta: Senken-Fläche 0,0 → 3,6 %, Flint-R² 0,968 → 0,488); mit dem Abtrag lebt er 12 Ma.
    // - DIE DICHTE folgt aus beiden, nie gesetzt: je Klasse (Oktave D_k … 2 D_k) trägt die Fläche, was in ihrer Lebensdauer fiel —
    //   ∫ 2 Φ₂₀ L² D⁻³ · lebensdauer(D) dD je m² (L = 20 km; die Diffusion allein gäbe 2 ln 2 · Φ₂₀ L² · fenster/κ = 1,7·10⁻⁴ je km²
    //   in jeder Klasse, der Abtrag dünnt die großen aus); die Wahrscheinlichkeit je Zelle (`zelle` D_k)² ist diese Dichte × ihre
    //   Fläche (`JE`), der Durchmesser in der Oktave nach derselben Dichte D⁻³ · lebensdauer(D) (`ZIEHE`, die umgekehrte Verteilung).
    //   Bis Kopf 9 stand hier `je` 0,3 je Zelle und Klasse ohne Band — eine Dichte wie auf dem Mond (0,18 Näpfe je km² in der
    //   kleinsten Klasse), die das Entwässerungsnetz in Senken zerschlug (gate:gelaende-studio: Senken 0,31 → 1,13 je km², Flint-R²
    //   0,826 → 0,312 im Mittelgebirge).
    // Band: Pike 1977 d/D 0,196, Rand 0,036 D, Exponent 0,301; McGetchin 1973 Auswurf (r/R)^−3; Pike 1980 Übergang 3,2 km; Neukum & Ivanov 1994 Steigung −2;
    // Grieve & Shoemaker 1994 Φ₂₀ 5,5·10⁻¹⁵ km⁻² a⁻¹; Fernandes & Dietrich 1997 κ 0,0036 m²/a; Portenga & Bierman 2011 E 12 m/Ma.
    const KRATER = Object.freeze({
        d0: 160, // m: der kleinste Durchmesser der ersten Klasse (der Napf, den das 1,8-m-Gitter des Bodens noch trägt: 89 Zellen über ihn)
        klassen: 6, // 160 m … 10,2 km (die letzte Oktave 5,1–10,2 km)
        zelle: 8, // die Zelle der Klasse k ist 8 D_k; der Auswurf (3 R ≤ 3 D_k) reicht in höchstens die Nachbarn
        fluss20: 5.5e-21, // je m² und Jahr: Einschläge, die Krater ≥ 20 km schlagen (Grieve & Shoemaker 1994: 5,5·10⁻¹⁵ je km²)
        kappa: 0.0036, // m²/a: die Diffusion der Hänge auf der Erde (Fernandes & Dietrich 1997)
        abtrag: 1.2e-5, // m/a: der Abtrag der Aufschlüsse (Portenga & Bierman 2011: 12 m/Ma im Mittel)
        tiefe: 0.196,
        rand: 0.036,
        auswurf: 3,
        uebergang: 3200,
        komplexExp: 0.301,
        boden: 0.5,
        berg: 0.3,
        bergR: 0.18,
        fenster: 0.2,
    });
    const AUSWURF_NULL = Math.pow(KRATER.auswurf, -3);
    // je Klasse k: D_k, die Zelle, die größte Reichweite (3 R ≤ 3 D_k) und die Kante `fuss` der Bezugsfläche — D_k / 2, die Kante
    // des gröbsten Netzes, das den Napf noch trägt (`kraterStufe`, Nyquist): der Bezug ist für jeden Frager derselbe und baut nie ein
    // feineres Netz, als die Klasse trägt (ohne Kante baute ein Frager der Masche 600 m 922 Knoten der Ebene 2, gate:gelaende-realismus)
    const KACHEL = 4096; // m: die Kachel der leeren Fläche (`kraterAn`)
    const STUFE = Object.freeze(Array.from({ length: KRATER.klassen }, (_, k) => 2 ** k));
    const KLASSE = Object.freeze(
        Array.from({ length: KRATER.klassen }, (_, k) => {
            const Dk = KRATER.d0 * Math.pow(2, k);
            return Object.freeze({ Dk, C: KRATER.zelle * Dk, reich: KRATER.auswurf * Dk, fuss: Dk / 2 });
        })
    );
    // die Dichte je Klasse (je m²) und die Wahrscheinlichkeit je Zelle der Klasse k — eine Zelle, die mehr als einen Krater trüge, bricht laut
    // die frische Tiefe (Rand bis Boden): einfach d/D 0,196, komplex d_t (D/D_t)^0,301
    function tiefeFrisch(D) {
        return D > KRATER.uebergang ? KRATER.tiefe * KRATER.uebergang * Math.pow(D / KRATER.uebergang, KRATER.komplexExp) : KRATER.tiefe * D;
    }
    // DIE LEBENSDAUER (Jahre): die kürzere Uhr aus Diffusion und Abtrag (oben)
    function lebensdauer(D) {
        return Math.min((KRATER.fenster * D * D) / KRATER.kappa, ((1 - Math.exp(-KRATER.fenster)) * tiefeFrisch(D)) / KRATER.abtrag);
    }
    // je Klasse die Dichte (je m²) als Integral über die Oktave (Simpson, 64 Schritte in log D) und die umgekehrte Verteilung des
    // Durchmessers (`ZIEHE[k]`: 65 Stützen von D_k bis 2 D_k)
    const STUETZEN = 64;
    const DICHTE = [];
    const ZIEHE = [];
    for (let k = 0; k < KRATER.klassen; k++) {
        const Dk = KRATER.d0 * Math.pow(2, k);
        const dichteJeLogD = (D) => 2 * KRATER.fluss20 * 2e4 * 2e4 * Math.pow(D, -2) * lebensdauer(D); // n(D) · D
        const kum = [0];
        for (let i = 0; i < STUETZEN; i++) {
            const a = Dk * Math.pow(2, i / STUETZEN), b = Dk * Math.pow(2, (i + 1) / STUETZEN), m = Math.sqrt(a * b);
            kum.push(kum[i] + ((Math.log(b / a) / 6) * (dichteJeLogD(a) + 4 * dichteJeLogD(m) + dichteJeLogD(b))));
        }
        DICHTE.push(kum[STUETZEN]);
        ZIEHE.push(Object.freeze(kum.map((c) => c / kum[STUETZEN])));
    }
    const KRATER_DICHTE = Object.freeze(DICHTE);
    const JE = Object.freeze(
        Array.from({ length: KRATER.klassen }, (_, k) => {
            const C = KRATER.zelle * KRATER.d0 * Math.pow(2, k);
            const je = KRATER_DICHTE[k] * C * C;
            if (!(je > 0 && je < 1)) throw new Error("krater-core: die Zelle der Klasse " + k + " trüge " + je + " Krater (KRATER_DICHTE)");
            return je;
        })
    );
    // der Durchmesser der Klasse k zum Hash u ∈ [0, 1): die Stütze, deren Anteil u übersteigt, linear in log D dazwischen
    function zieheD(k, u) {
        const Z = ZIEHE[k];
        let lo = 0, hi = STUETZEN;
        while (hi - lo > 1) {
            const m = (lo + hi) >> 1;
            if (Z[m] <= u) lo = m;
            else hi = m;
        }
        const f = (u - Z[lo]) / (Z[hi] - Z[lo] || 1);
        return KRATER.d0 * Math.pow(2, k + (lo + f) / STUETZEN);
    }

    // DIE SPALTE ZAHLT NUR DEN HASH: die Mischer und das Abrunden als eigene Namen, die Größen je Klasse (D_k, Zelle, Reichweite)
    // EINMAL — je Spalte fragt die Höhe 6 Klassen × ≤ 4 Zellen; über den globalen Namen `Math` kostete das im Sandkasten der Linse
    // (vm) 9 µs je Spalte (gate:gelaende-realismus Spalte 24 → 114 noise2D gegen das Budget 52,9)
    const imul = Math.imul;
    const floor = Math.floor;
    // der Hash der Saat (wie hoehlen-core): FNV-1a über den Namen, je Ganzzahl-Tupel ein Mischer (murmur3-Finalizer) → [0, 1)
    function saatZahl(s) {
        let h = 0x811c9dc5;
        const t = String(s);
        for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193);
        return h >>> 0;
    }
    function hash(s, a, b, c, e) {
        let h = s ^ imul(a | 0, 0x9e3779b1) ^ imul(b | 0, 0x85ebca77) ^ imul(c | 0, 0xc2b2ae3d) ^ imul(e | 0, 0x27d4eb2f);
        h ^= h >>> 16;
        h = imul(h, 0x7feb352d);
        h ^= h >>> 15;
        h = imul(h, 0x846ca68b);
        h ^= h >>> 16;
        return (h >>> 0) / 4294967296;
    }

    const _felder = new Map();
    function kraterFeld(saat) {
        const key = String(saat);
        let F = _felder.get(key);
        if (F) return F;
        if (_felder.size > 32) _felder.clear();
        F = Object.freeze({ saat: key, s: saatZahl("krater:" + key), fenster: Array.from({ length: KRATER.klassen }, () => ({ xa: NaN, xb: NaN, za: NaN, zb: NaN, liste: [] })), leer: { xa: NaN, xb: NaN, za: NaN, zb: NaN }, kacheln: new Map() });
        _felder.set(key, F);
        return F;
    }

    // DER KRATER DER ZELLE: Lage, Durchmesser (`zieheD`), Alter (gleichverteilt über die Lebensdauer, in Jahren), Tiefe und Rand nach
    // dem Gesetz — die Diffusion senkt die Tiefe × e^−κt/D², der Rand × e^−2κt/D² (der Rand fällt zuerst), der Abtrag beide um E t
    function kraterVon(F, k, ci, cj) {
        if (hash(F.s, k, ci, cj, 1) >= JE[k]) return null;
        const Dk = KRATER.d0 * Math.pow(2, k);
        const C = KRATER.zelle * Dk;
        const D = zieheD(k, hash(F.s, k, ci, cj, 2));
        const R = D / 2;
        const x = (ci + hash(F.s, k, ci, cj, 3)) * C;
        const z = (cj + hash(F.s, k, ci, cj, 4)) * C;
        const alter = lebensdauer(D) * hash(F.s, k, ci, cj, 5);
        const komplex = D > KRATER.uebergang;
        const dFrisch = tiefeFrisch(D);
        const ab = (KRATER.abtrag * alter) / dFrisch;
        const q = Math.exp((-KRATER.kappa * alter) / (D * D)) - ab;
        const qRand = Math.exp((-2 * KRATER.kappa * alter) / (D * D)) - ab;
        return { k, key: k * 4294967296 + (ci + 32768) * 65536 + (cj + 32768), x, z, D, R, d: dFrisch * q, rand: KRATER.rand * D * Math.max(0, qRand), q, alter, komplex, reich: KRATER.auswurf * R };
    }

    // DAS PROFIL im Abstand r: innen die Parabel vom Boden (rand − d) zum Rand (komplex: flacher Boden bis `boden` R und der
    // Zentralberg), draußen der Auswurf (r/R)^−3, bei `auswurf` R auf null gezogen
    function kraterProfil(K, r, aus) {
        const t = r / K.R;
        let h, s;
        if (t >= KRATER.auswurf) {
            h = 0;
            s = 0;
        } else if (t >= 1) {
            const n = 1 / (1 - AUSWURF_NULL);
            h = K.rand * (Math.pow(t, -3) - AUSWURF_NULL) * n;
            s = (-3 * K.rand * Math.pow(t, -4) * n) / K.R;
        } else if (!K.komplex) {
            h = K.rand - K.d + K.d * t * t;
            s = (2 * K.d * t) / K.R;
        } else {
            const b = KRATER.boden;
            const u = t > b ? (t - b) / (1 - b) : 0;
            h = K.rand - K.d + K.d * u * u;
            s = (2 * K.d * u) / ((1 - b) * K.R);
            if (t < KRATER.bergR) {
                const c = Math.cos((Math.PI * t) / (2 * KRATER.bergR));
                h += KRATER.berg * K.d * c * c;
                s += Math.abs((KRATER.berg * K.d * Math.PI * Math.sin((Math.PI * t) / KRATER.bergR)) / (2 * KRATER.bergR * K.R));
            }
        }
        if (aus) aus.tan = Math.abs(s);
        return h;
    }

    // DER EINSCHLAG RÄUMT AUS (Melosh 1989, Kap. 5–7): im Napf ist das alte Relief fort — dort gilt die Bezugsfläche am Zentrum
    // (die Fläche vor dem Einschlag) plus das Profil; der Auswurf legt sich über das Relief und gleicht es bis `auswurf` R aus (das
    // Gewicht `w` fällt von 1 am Rand glatt auf 0). Die Klassen wirken von groß nach klein: der kleine Krater im großen nimmt die
    // Fläche NACH dem großen als Bezug. `h` die Höhe des Geländes an (x, z), `grund(x, z)` dieselbe Höhe anderswo (die Bezugsfläche
    // eines Zentrums), `memo` das Gedächtnis der Bezüge je Lage (eine Map des Wirts). `aus.tan` der Hang des Kraters, `aus.w` sein
    // Gewicht (0 außerhalb jeder Reichweite).
    const _p = { tan: 0 };
    const RICHTUNG = [0, 1, 2, 3, 4, 5, 6, 7].map((q) => [Math.cos((q * Math.PI) / 4), Math.sin((q * Math.PI) / 4)]);
    function gewicht(t) {
        if (t <= 1) return 1;
        const u = (t - 1) / (KRATER.auswurf - 1);
        return u >= 1 ? 0 : 1 - u * u * (3 - 2 * u);
    }
    function kraterAn(F, x, z, h, grund, memo, aus, bisK) {
        // DIE LEERE FLÄCHE (die meisten Spalten): die Kachel von `KACHEL` m um die Spalte, die kein Krater mit seinem Auswurf erreicht
        // (`kraterImFenster`, einmal je Kachel gemerkt) — `F.leer` hält die letzte freie; dort ist die Spalte eine Rechteck-Prüfung
        // (auch im Wirt: gelaende-core `hoeheGrund` prüft sie vor dem Ruf). Bis hier war sie die Schnittmenge der Klassen-Fenster
        // (160 m): die dünne Liste der Ebene in gate:gelaende-realismus wechselte das Fenster mit jedem zweiten Ruf (alpha 28,5 noise2D
        // gegen main 25,9, Decke 26,4)
        const ab = bisK === undefined ? 0 : bisK + 1;
        const E = F.leer;
        if (ab === 0) {
            if (x >= E.xa && x < E.xb && z >= E.za && z < E.zb) {
                if (aus) aus.tan = aus.w = 0;
                return h;
            }
            const ti = floor(x / KACHEL), tj = floor(z / KACHEL);
            const kk = ti * 1048576 + tj;
            let frei = F.kacheln.get(kk);
            if (frei === undefined) {
                frei = kraterImFenster(F, ti * KACHEL, tj * KACHEL, (ti + 1) * KACHEL, (tj + 1) * KACHEL).length === 0;
                if (F.kacheln.size > 4096) F.kacheln.clear();
                F.kacheln.set(kk, frei);
            }
            if (frei) {
                E.xa = ti * KACHEL;
                E.xb = E.xa + KACHEL;
                E.za = tj * KACHEL;
                E.zb = E.za + KACHEL;
                if (aus) aus.tan = aus.w = 0;
                return h;
            }
        }
        let tan = 0;
        let wMax = 0;
        for (let k = KRATER.klassen - 1; k >= ab; k--) {
            const { C, reich, fuss } = KLASSE[k];
            // die Krater der Zellen um die Spalte EINMAL je Fenster (`F.fenster[k]`): der Bau fragt Spalte um Spalte in derselben
            // Zelle — je Spalte prüfte sie 6 Klassen × ≤ 4 Zellen mit dem Hash und baute jeden Treffer neu (`kraterVon`); das Fenster
            // gilt, solange die Spalte in [xa, xb) × [za, zb) liegt (dort ändert sich keine der Zellen i0 … i1, j0 … j1)
            const W = F.fenster[k];
            if (!(x >= W.xa && x < W.xb && z >= W.za && z < W.zb)) {
                const i0 = floor((x - reich) / C), i1 = floor((x + reich) / C);
                const j0 = floor((z - reich) / C), j1 = floor((z + reich) / C);
                W.xa = Math.max(i0 * C + reich, i1 * C - reich);
                W.xb = Math.min((i0 + 1) * C + reich, (i1 + 1) * C - reich);
                W.za = Math.max(j0 * C + reich, j1 * C - reich);
                W.zb = Math.min((j0 + 1) * C + reich, (j1 + 1) * C - reich);
                W.liste = [];
                for (let ci = i0; ci <= i1; ci++) for (let cj = j0; cj <= j1; cj++) if (hash(F.s, k, ci, cj, 1) < JE[k]) W.liste.push(kraterVon(F, k, ci, cj));
            }
            const liste = W.liste;
            for (let n = 0; n < liste.length; n++) {
            const K = liste[n];
            const key = K.key;
            const dx = x - K.x;
            const dz = z - K.z;
            const r2 = dx * dx + dz * dz;
            if (r2 >= K.reich * K.reich) continue;
            let ref = memo.get(key);
            if (ref === undefined) {
                if (memo.size > 50000) memo.clear();
                // die Bezugsfläche: das Mittel der Fläche vor dem Einschlag über dem ausgeräumten Napf (das Zentrum und 8 Punkte auf
                // 0,7 R), jeweils mit den größeren Kratern darunter
                const bez = (px, pz) => kraterAn(F, px, pz, grund(px, pz, fuss), grund, memo, null, k);
                ref = bez(K.x, K.z);
                for (let q = 0; q < 8; q++) ref += bez(K.x + 0.7 * K.R * RICHTUNG[q][0], K.z + 0.7 * K.R * RICHTUNG[q][1]);
                ref /= 9;
                memo.set(key, ref);
            }
            const r = Math.sqrt(r2);
            const w = gewicht(r / K.R);
            h = (1 - w) * h + w * ref + kraterProfil(K, r, _p);
            if (_p.tan > tan) tan = _p.tan;
            if (w > wMax) wMax = w;
                }
        }
        if (aus) {
            aus.tan = tan;
            aus.w = wMax;
        }
        return h;
    }

    // DIE STUFE DES FRAGERS (wie gelaende-core `netzStufe`): ein Netz der Kante `fuss` trägt den Napf ab D_k ≥ 2 fuss (Nyquist);
    // was es nicht trägt, trägt die Fläche davor. Ohne `fuss` (jeder Frager am Ort) gelten alle Klassen.
    // die Stufe des Fußes: die größte Klasse k mit 2^k < 2 fuss / d0 (−1 ohne Fuß) — ohne `Math`: im Sandkasten der Linse ist jeder
    // Griff auf den globalen Namen teuer, und die Netz-Profile fragen sie je Spalte
    function kraterStufe(fuss) {
        if (!(fuss > 0)) return -1;
        const q = (2 * fuss) / KRATER.d0;
        let k = -1;
        while (k < KRATER.klassen - 1 && q > STUFE[k + 1]) k++;
        return k;
    }

    function kraterImFenster(F, x0, z0, x1, z1) {
        const liste = [];
        for (let k = 0; k < KRATER.klassen; k++) {
            // die Zellen, deren Krater das Fenster mit dem Auswurf erreichen kann (auch die Nachbarn außerhalb)
            const { C, reich } = KLASSE[k];
            for (let ci = Math.floor((x0 - reich) / C); ci <= Math.floor((x1 + reich) / C); ci++)
                for (let cj = Math.floor((z0 - reich) / C); cj <= Math.floor((z1 + reich) / C); cj++) {
                    const K = kraterVon(F, k, ci, cj);
                    if (K && K.x + K.reich > x0 && K.x - K.reich < x1 && K.z + K.reich > z0 && K.z - K.reich < z1) liste.push(K);
                }
        }
        return liste;
    }

    // DER NAPF UM (x, z): die Krater, in deren Rand (r < R) die Spalte liegt, von groß nach klein → [K] (leer: die meisten Spalten;
    // die leere Kachel des Buchs `F.leer`/`F.kacheln` ohne Hash). Leser: die Hydrosphäre (gelaende-core `imKraterNapf`) — ein Napf,
    // dessen niedrigster Kamm über dem Meer steht, ist ein geschlossenes Becken, nie Meer über den Rand einer Region.
    function kraterNapf(F, x, z) {
        const E = F.leer;
        if (x >= E.xa && x < E.xb && z >= E.za && z < E.zb) return [];
        const ti = floor(x / KACHEL), tj = floor(z / KACHEL);
        const kk = ti * 1048576 + tj;
        let frei = F.kacheln.get(kk);
        if (frei === undefined) {
            frei = kraterImFenster(F, ti * KACHEL, tj * KACHEL, (ti + 1) * KACHEL, (tj + 1) * KACHEL).length === 0;
            if (F.kacheln.size > 4096) F.kacheln.clear();
            F.kacheln.set(kk, frei);
        }
        if (frei) return [];
        const liste = [];
        for (let k = KRATER.klassen - 1; k >= 0; k--) {
            const C = KLASSE[k].C;
            const reich = KLASSE[k].reich;
            for (let ci = floor((x - reich) / C); ci <= floor((x + reich) / C); ci++)
                for (let cj = floor((z - reich) / C); cj <= floor((z + reich) / C); cj++) {
                    const K = kraterVon(F, k, ci, cj);
                    if (K && (x - K.x) * (x - K.x) + (z - K.z) * (z - K.z) < K.R * K.R) liste.push(K);
                }
        }
        return liste;
    }

    const api = Object.freeze({
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt
        KRATER: KRATER,
        KRATER_DICHTE: KRATER_DICHTE,
        JE: JE,
        lebensdauer: lebensdauer,
        kraterFeld: kraterFeld,
        kraterVon: kraterVon,
        kraterProfil: kraterProfil,
        kraterAn: kraterAn,
        kraterStufe: kraterStufe,
        kraterImFenster: kraterImFenster,
        kraterNapf: kraterNapf,
    });
    root.__kraterCore = api;
})(typeof self !== "undefined" ? self : globalThis);
