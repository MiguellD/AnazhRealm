// AnazhRealm — hoehlen-core.js: DAS BUCH DER HÖHLEN (Karte 2 planet.geologie.unterwelt; Gesetzbuch-Modus 1.12.).
//
// Die Höhle ist ein SYSTEM, kein Rausch: das Wasser sucht unter Tage seinen Weg zur Quelle und weitet ihn zum Gang. Je Zelle des
// Gitters `HOEHLE.zelle` ein Knoten im Höhlen-Niveau unter der Basis; das Potential des Wassers (`potential`, ein Rausch großer
// Wellenlänge) legt fest, wohin jeder Knoten entwässert — zum tiefsten Nachbarn, oder er ist die Quelle seines Systems. So
// wachsen Bäume aus Gängen (das Verästelungs-Höhlensystem, branchwork: Palmer 1991), die sich stromab sammeln, weiten und an den
// Kreuzungen zu Hallen brechen; ein kleiner Anteil zweiter Wege macht Schleifen (Labyrinth-Anteil). Der Gang ist eine Röhre mit
// Querschnitt nach dem Abfluss: stromauf eng, stromab weit.
//
// GESETZ-KERN (studio-vertrag §9): STUDIO_VERTRAG = 1 und FUNKTION = 1 — keine Rezepte, keine Gestalt. REIN: kein Zustand außer
// dem Gedächtnis je Zelle (eine reine Funktion der Saat), keine Uhr, kein Zufall außer dem Hash der Saat. Leser: die Dichte des
// Bodens (gelaende-core `dichteSpalte` → `dichteBasis`, in Main und Boden-Faden dieselbe Funktion), die Prüfbühne worlds/hoehlen.
//
//   netzVon(saat, basis, flaeche, lage)  → N          das Netz einer Welt (Gedächtnis je Saat, Basis und Lage); `flaeche(x, z)` die
//                                                     Höhe des Bodens (NaN unter Wasser) für die Ausgänge — ohne sie kein Ausgang
//   netzAusgang(N, K)                    → [x,y,z, kx,ky,kz] das Ende des Ausgangs der Quelle K am Tag und sein Knick (Rampe →
//                                                     waagrecht, das Portal-Niveau) — oder null
//   netzKnoten(N, i, j)                  → Knoten     { i, j, x, y, z, r, phi, ab, schleife, grad, quelle, halle }
//   netzZelle(N, x, z)                   → Liste      die Stücke (Gang, Halle), die die Zelle von (x, z) berühren (unveränderlich)
//   netzSpalte(liste, x, z, surf)        → Spalte     je Röhre über (x, z) [Achse y, Radius, Abstand²] — oder null
//   netzDichte(spalte, y)                → Abstand    der Abstand zur nächsten Höhlen-Wand (< 0 in der Höhle), +Infinity ohne Gang
//   netzSystem(N, i, j, maxKnoten)       → System     die Knoten und Gänge des Systems, das (i, j) trägt (Breitensuche)
(function (root) {
    "use strict";

    // DAS GESETZ (Bänder mit Quelle und Zahl):
    // - Zelle 160 m: der Abstand der Zuflüsse eines Verästelungs-Systems; das Potential trägt Becken von `becken` Zellen (≈ 2 km) —
    //   ein System sammelt so Gänge von 10–40 km (Palmer 1991, GSA Bull. 103: Verästelungs-Höhlen 57 % der Höhlen; die großen
    //   Systeme Mitteleuropas Hölloch ≈ 200 km, die Mehrzahl kartierter Systeme 1–50 km).
    // - Niveau `niveau` m unter der Basis ± `gefaelle`/2: der Gang folgt dem Vorfluter, sein Gefälle ≤ 1 % (phreatische Röhren
    //   liegen nahe dem Karstwasser-Spiegel, Ford & Williams 2007, Kap. 7).
    // - Querschnitt: Durchmesser 4,4–9 m stromauf → stromab (Palmer 1991: Gänge typischer Höhlen 1–10 m breit; 4,4 m ist die
    //   kleinste Röhre, die das 1,8-m-Gitter des Bodens als begehbare Röhre trägt), die Halle an der Kreuzung × `halle`.
    // - Schleifen `schleife` = 0,12 der Knoten (der Labyrinth-Anteil in Verästelungs-Höhlen klein, Palmer 1991).
    // - Decke: der Gang bleibt geschlossen, wo weniger als `decke` m Fels über ihm stehen (unter Fluss, See und Meer) — ein Gang,
    //   der das Grundwasser anschnitte, wäre eine Quelle, kein Gang.
    // Band: Palmer 1991 (GSA Bull. 103: 1–21) Gänge 1–10 m, Verästelung 57 %; Horton 1945/Strahler 1957 Verzweigungs-Verhältnis 3–5; Ford & Williams 2007 Gefälle ≤ 1 %.
    const HOEHLE = Object.freeze({
        zelle: 160,
        becken: 14,
        niveau: 18,
        gefaelle: 8,
        rMin: 2.2,
        rMax: 4.5,
        halle: 1.8,
        schleife: 0.12,
        decke: 6,
        streu: 0.32,
        // DER AUSGANG an der Quelle: die Röhre steigt mit `steigung` (26,6°), bis über ihr nur noch `decke` m Fels stehen, und läuft
        // von dort WAAGRECHT, bis ihre Sohle am fallenden Hang zu Tage tritt (+ `ueber` m hinaus) — die Richtung (8, je `schritt` m bis
        // `max` m) mit dem kürzesten Weg; unter Wasser und hangauf kein Ausgang. Ein Höhlen-Eingang am Hang ist ein Portal, in das man
        // hineingeht (Ford & Williams 2007, Kap. 7: der Eingang liegt im Niveau des Gangs, der Hang schneidet ihn an); bis
        // gelaende-kern-1 Kopf 10 stieg die Rampe bis über die Fläche: gegen den fallenden Hang (22°) traf sie ihn steil, die Mündung
        // bei (−238, −202) war ein Schacht in der Wiese, in den das Auge vom Hang nicht sah (GPU-Probe ef103198). Wo über ihm
        // weniger als `decke` m Fels stehen, ist sein Dach eingebrochen (`netzSpalte`): der Eingang ist eine offene Kluft bis zum
        // Portal unter `decke` m Fels — der Einsturz-Eingang (Ford & Williams 2007: Höhlen öffnen sich zum Tag, wo ihre Decke
        // einbricht). Vorher stand die Röhre bis zur Fläche geschlossen und schnitt den Hang als Schlüsselloch mit überhängenden
        // Wänden: an der Mündung bei (−238, −202) (Bär-Probe tagesbudget) ging ein Leib hinein und kam weder vor noch seitlich hinaus
        // DER EINSTURZ IST SCHUTT (`boeschung` 35°): bricht das Gewölbe der Röhre, liegt die Kluft im Schüttwinkel des gebrochenen
        // Fels — keine Wand steiler als er: die Halde läuft als Tangente an die Röhre hinab, wo deren Wand flacher wird als 35°,
        // und überschüttet die steile Flanke darunter; unter dem Berührpunkt bleibt die Sohle der Röhre (White & White 1969, NSS
        // Bull. 31: 83–96: der Verbruch löst sich aus dem Gewölbe und liegt auf der Sohle; Carson 1977, Earth Surf. Proc. 2:
        // 363–380: Talus und Schutt 34–37°). In Kopf 12 wich die Wand erst ab der Achse zurück, darunter stand die runde Flanke
        // mit 52° (41,5 → 44,1 m auf 2 m): der Bär der Probe tagesbudget ging die Halde hinab und kam 72 Spielstunden nicht
        // hinauf (ruhen 0,457 → 0,303, gate:nervensystem-fachwerk). Bis gelaende-kern-1 Kopf 12 stand der Einsturz senkrecht bis zur
        // Fläche: eine 6 m schmale, bis 12,04 m tiefe Kluft im Gras bei (−76, 194), die welt-orte `kante` als nächstes Kliff
        // der Welt fand — der GT fuhr mit 12 m/s hinein (gate:fahr-leben S2, CI 1,26 m Sprung, Luft 446/531).
        ausgang: Object.freeze({ steigung: 0.5, schritt: 6, max: 240, ueber: 4, r: 3, sohle: 1, boeschung: 35 }),
    });
    // Kotangente, Sinus und Kosinus des Schüttwinkels (netzSpalte, netzDichte) und die halbe Breite der Kluft an der Fläche,
    // höchstens: die Halde, die die Röhre berührt (in Achshöhe r / sin), + (`decke` + r) m über der Achse im Schüttwinkel
    const B_COT = 1 / Math.tan((HOEHLE.ausgang.boeschung * Math.PI) / 180);
    const B_SIN = Math.sin((HOEHLE.ausgang.boeschung * Math.PI) / 180);
    const B_COS = Math.cos((HOEHLE.ausgang.boeschung * Math.PI) / 180);
    const KLUFT_MAX = HOEHLE.ausgang.r / B_SIN + (HOEHLE.decke + HOEHLE.ausgang.r) * B_COT;
    const R_GRENZE = Math.max(HOEHLE.rMax * HOEHLE.halle, KLUFT_MAX) + 1;

    // der Hash der Saat: FNV-1a über den Namen, dann je Ganzzahl-Tupel ein Mischer (murmur3-Finalizer) → [0, 1)
    function saatZahl(s) {
        let h = 0x811c9dc5;
        const t = String(s);
        for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193);
        return h >>> 0;
    }
    function hash(s, a, b, c) {
        let h = s ^ Math.imul(a | 0, 0x9e3779b1) ^ Math.imul(b | 0, 0x85ebca77) ^ Math.imul(c | 0, 0xc2b2ae3d);
        h ^= h >>> 16;
        h = Math.imul(h, 0x7feb352d);
        h ^= h >>> 15;
        h = Math.imul(h, 0x846ca68b);
        h ^= h >>> 16;
        return (h >>> 0) / 4294967296;
    }
    const glatt = (t) => t * t * (3 - 2 * t);

    const _netze = new Map();
    function netzVon(saat, basis, flaeche, lage) {
        const key = String(saat) + "|" + basis + "|" + (flaeche ? String(lage) : "-");
        let N = _netze.get(key);
        if (N) return N;
        if (_netze.size > 16) _netze.clear();
        N = { saat: saatZahl("hoehle:" + saat), basis, flaeche: flaeche || null, phi: new Map(), knoten: new Map(), zellen: new Map(), ausgaenge: new Map() };
        _netze.set(key, N);
        return N;
    }
    // DAS POTENTIAL des Wassers an der Zelle (i, j): Wert-Rausch der Becken (Ecken je `becken` Zellen, glatt gemischt) und ein
    // kleiner Rest je Zelle, der Gleichstände bricht → [0, 1]
    function potential(N, i, j) {
        const k = i * 65536 + j;
        let p = N.phi.get(k);
        if (p !== undefined) return p;
        const B = HOEHLE.becken;
        const bi = Math.floor(i / B), bj = Math.floor(j / B);
        const u = glatt(i / B - bi), v = glatt(j / B - bj);
        const e = (a, b) => hash(N.saat, a, b, 1);
        const w = (e(bi, bj) * (1 - u) + e(bi + 1, bj) * u) * (1 - v) + (e(bi, bj + 1) * (1 - u) + e(bi + 1, bj + 1) * u) * v;
        p = 0.9 * w + 0.1 * hash(N.saat, i, j, 2);
        if (N.phi.size > 200000) N.phi.clear();
        N.phi.set(k, p);
        return p;
    }
    const NB = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
    ];
    // wohin (i, j) entwässert: der tiefste der vier Nachbarn, wenn er tiefer liegt — sonst null (die Quelle des Systems)
    function abVon(N, i, j) {
        const p = potential(N, i, j);
        let best = null, bp = p;
        for (const [di, dj] of NB) {
            const q = potential(N, i + di, j + dj);
            if (q < bp) {
                bp = q;
                best = [i + di, j + dj];
            }
        }
        return best;
    }
    // der zweite Weg (Schleife): je `schleife` der Knoten ein Gang zum Nachbarn +i oder +j, der nicht schon sein Abfluss ist
    function schleifeVon(N, i, j, ab) {
        if (hash(N.saat, i, j, 3) >= HOEHLE.schleife) return null;
        const z = hash(N.saat, i, j, 4) < 0.5 ? [i + 1, j] : [i, j + 1];
        if (ab && ab[0] === z[0] && ab[1] === z[1]) return null;
        const zab = abVon(N, z[0], z[1]);
        if (zab && zab[0] === i && zab[1] === j) return null;
        return z;
    }
    function netzKnoten(N, i, j) {
        const k = i * 65536 + j;
        let K = N.knoten.get(k);
        if (K) return K;
        const Z = HOEHLE.zelle, s = HOEHLE.streu;
        const phi = potential(N, i, j);
        const ab = abVon(N, i, j);
        const schleife = schleifeVon(N, i, j, ab);
        // der Grad: der eigene Abfluss, die Zuflüsse der Nachbarn, die Schleifen beider Richtungen
        let grad = (ab ? 1 : 0) + (schleife ? 1 : 0);
        for (const [di, dj] of NB) {
            const ni = i + di, nj = j + dj;
            const nab = abVon(N, ni, nj);
            if (nab && nab[0] === i && nab[1] === j) grad++;
            const ns = schleifeVon(N, ni, nj, nab);
            if (ns && ns[0] === i && ns[1] === j) grad++;
        }
        const r = HOEHLE.rMin + (HOEHLE.rMax - HOEHLE.rMin) * Math.pow(1 - phi, 1.5);
        K = Object.freeze({
            i,
            j,
            x: (i + 0.5 + s * (hash(N.saat, i, j, 5) - 0.5) * 2) * Z,
            z: (j + 0.5 + s * (hash(N.saat, i, j, 6) - 0.5) * 2) * Z,
            y: N.basis - HOEHLE.niveau - HOEHLE.gefaelle / 2 + HOEHLE.gefaelle * phi,
            r,
            phi,
            ab,
            schleife,
            grad,
            quelle: !ab,
            halle: grad >= 3,
        });
        if (N.knoten.size > 100000) N.knoten.clear();
        N.knoten.set(k, K);
        return K;
    }
    // DER AUSGANG der Quelle K: je Richtung die steigende Röhre bis zum Portal-Niveau (über dem Scheitel `decke` m Fels), dann
    // waagrecht, bis ihre Sohle die Fläche erreicht; die kürzeste Richtung gewinnt (Gleichstand: die erste). Ein Weg über Wasser
    // (Fläche NaN) oder länger als `max` zählt nicht. → [Ende x, y, z, Knick x, y, z] (das Ende zuerst: die Leser des Endes bleiben).
    const RICHTUNG = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [Math.cos((k * Math.PI) / 4), Math.sin((k * Math.PI) / 4)]);
    function netzAusgang(N, K) {
        if (!N.flaeche || !K.quelle) return null;
        const k = K.i * 65536 + K.j;
        if (N.ausgaenge.has(k)) return N.ausgaenge.get(k);
        const A = HOEHLE.ausgang;
        let best = null, bestS = Infinity;
        for (const [dx, dz] of RICHTUNG) {
            let knick = -1;
            let y = K.y;
            for (let s = A.schritt; s <= A.max && s < bestS; s += A.schritt) {
                const h = N.flaeche(K.x + dx * s, K.z + dz * s);
                if (!Number.isFinite(h)) break;
                if (knick < 0) {
                    y = K.y + A.steigung * s;
                    if (y + A.r + HOEHLE.decke < h) continue;
                    knick = s;
                }
                if (y - A.r + A.sohle < h) continue;
                const e = s + A.ueber;
                bestS = s;
                best = Object.freeze([K.x + dx * e, y, K.z + dz * e, K.x + dx * knick, y, K.z + dz * knick]);
                break;
            }
        }
        if (N.ausgaenge.size > 20000) N.ausgaenge.clear();
        N.ausgaenge.set(k, best);
        return best;
    }
    // DIE STÜCKE einer Zelle: jeder Gang (A → B) und jede Halle, deren Hülle (+ R_GRENZE) die Zelle berührt — eine unveränderliche
    // Liste (der Leser darf sie per Verweis merken). Gang: [0, ax, ay, az, bx, by, bz, ra, rb, frei]; Halle: [1, x, y, z, r]. `frei` 1
    // trägt der Ausgang: er bricht durch die Decke (die Regel der Decke gilt ihm nicht).
    function netzZelle(N, x, z) {
        const Z = HOEHLE.zelle;
        const ci = Math.floor(x / Z), cj = Math.floor(z / Z);
        const k = ci * 65536 + cj;
        let L = N.zellen.get(k);
        if (L) return L;
        const x0 = ci * Z - R_GRENZE, x1 = (ci + 1) * Z + R_GRENZE, z0 = cj * Z - R_GRENZE, z1 = (cj + 1) * Z + R_GRENZE;
        const liste = [];
        for (let i = ci - 2; i <= ci + 2; i++)
            for (let j = cj - 2; j <= cj + 2; j++) {
                const A = netzKnoten(N, i, j);
                if (A.halle) {
                    const rh = A.r * HOEHLE.halle;
                    if (A.x + rh > x0 && A.x - rh < x1 && A.z + rh > z0 && A.z - rh < z1) liste.push(Object.freeze([1, A.x, A.y, A.z, rh]));
                }
                for (const ziel of [A.ab, A.schleife]) {
                    if (!ziel) continue;
                    const B = netzKnoten(N, ziel[0], ziel[1]);
                    if (Math.max(A.x, B.x) < x0 || Math.min(A.x, B.x) > x1 || Math.max(A.z, B.z) < z0 || Math.min(A.z, B.z) > z1) continue;
                    liste.push(Object.freeze([0, A.x, A.y, A.z, B.x, B.y, B.z, A.r, Math.max(A.r, B.r), 0]));
                }
                // der Ausgang in zwei Stücken: die Rampe bis zum Knick (1: ihr Dach hält, über ihr stehen ≥ `decke` m Fels), der
                // waagrechte Gang vom Knick bis zum Tag (2: eingebrochen — `netzAusgang` setzt den Knick, wo nur noch `decke` m stehen)
                const E = netzAusgang(N, A);
                if (E)
                    for (const [p, q, art] of [[[A.x, A.y, A.z], [E[3], E[4], E[5]], 1], [[E[3], E[4], E[5]], [E[0], E[1], E[2]], 2]])
                        if (!(Math.max(p[0], q[0]) < x0 || Math.min(p[0], q[0]) > x1 || Math.max(p[2], q[2]) < z0 || Math.min(p[2], q[2]) > z1))
                            liste.push(Object.freeze([0, p[0], p[1], p[2], q[0], q[1], q[2], HOEHLE.ausgang.r, HOEHLE.ausgang.r, art]));
            }
        L = Object.freeze(liste);
        if (N.zellen.size > 20000) N.zellen.clear();
        N.zellen.set(k, L);
        return L;
    }
    // DIE SPALTE (x, z) über den Stücken der Zelle: je Stück, dessen Röhre die Spalte schneidet, ein Tripel [Achse y, Radius,
    // waagrechter Abstand²] — null, wenn keins (die meisten Spalten). `surf` die Fläche der Spalte: wo weniger als `decke` m Fels über
    // dem Gang stehen, schließt er sich (der Radius schwindet über `decke` m). Ein neues Feld je Spalte (der Leser merkt es per Verweis).
    function netzSpalte(liste, x, z, surf) {
        let aus = null;
        for (let n = 0; n < liste.length; n++) {
            const s = liste[n];
            let cy, r, dh2, u = 0;
            if (s[0] === 1) {
                const dx = x - s[1], dz = z - s[3];
                dh2 = dx * dx + dz * dz;
                cy = s[2];
                r = s[4];
            } else {
                const ex = s[4] - s[1], ez = s[6] - s[3];
                const l2 = ex * ex + ez * ez;
                u = l2 > 0 ? ((x - s[1]) * ex + (z - s[3]) * ez) / l2 : 0;
                // hinter dem Knick (u < 0) liegt die Rampe unter ihrem Dach: dort endet die Kluft an der Portal-Wand
                if (u < 0 && s[9] === 2) continue;
                u = u < 0 ? 0 : u > 1 ? 1 : u;
                const dx = x - s[1] - u * ex, dz = z - s[3] - u * ez;
                dh2 = dx * dx + dz * dz;
                cy = s[2] + u * (s[5] - s[2]);
                r = s[7] + u * (s[8] - s[7]);
            }
            const ausgang = s[0] === 0 && s[9] > 0;
            const deck = surf - (cy + r);
            // DER EINGANG BRICHT EIN: trägt über dem Ausgang weniger als `decke` m Fels, hält sein Dach nicht — einbrechen kann nur der
            // waagrechte Gang vom Knick zum Tag (`netzAusgang` setzt den Knick, wo nur noch `decke` m stehen; die Rampe dahinter
            // hält), und er bricht, wo die Fläche der Spalte (mit dem Erdbau, der auf ihr liegt) weniger als `decke` m über ihm
            // trägt: die Röhre steht offen zum Himmel; die Kluft liegt im Schüttwinkel, ihre Halde berührt die Röhre, an der Fläche
            // r / sin + (deck + r) · cot(boeschung) breit (der negative Radius trägt es zu `netzDichte`). Bis Kopf 13 brach auch die
            // Rampe hinter dem Knick, Spalte für Spalte (−237, −194: der waagrechte Gang mit Deck 5,7 m über der Rampe mit 8,7 m) —
            // zwischen beiden blieb eine 0,8 m dünne Platte, unter der der Bär der Probe tagesbudget 72 Spielstunden stand. Ein
            // Urteil des ganzen Stücks öffnete dagegen den 82 m langen Gang unter der Stadt (951,8, 423,9) → (1009,8, 365,9), deren
            // Erdbau ihn deckt: drei Wagen ohne Platz (gate:fahr-leben VK 21 → 18)
            const bricht = s[0] === 0 && s[9] === 2 && deck < HOEHLE.decke;
            const w = bricht ? r / B_SIN + Math.max(0, deck + r) * B_COT : r;
            if (dh2 >= w * w) continue;
            if (deck < 2 * HOEHLE.decke && !ausgang) r *= Math.max(0, (deck - HOEHLE.decke) / HOEHLE.decke);
            if (!bricht && dh2 >= r * r) continue;
            (aus || (aus = [])).push(cy, bricht ? -r : r, dh2);
        }
        return aus;
    }
    // DER ABSTAND ZUR HÖHLEN-WAND in der Höhe y über der Spalte `sp` (netzSpalte): < 0 in der Höhle, +Infinity ohne Gang. Ein
    // eingebrochener Eingang (Radius < 0) hat kein Dach: über dem Berührpunkt der Halde (r · cos(boeschung) unter der Achse) ist
    // die Wand die Halde im Schüttwinkel (der Abstand zur geneigten Ebene im Abstand r von der Achse), darunter die Sohle der Röhre.
    function netzDichte(sp, y) {
        let d = Infinity;
        for (let n = 0; n < sp.length; n += 3) {
            const dy = y - sp[n];
            const r = sp[n + 1];
            const a =
                r < 0 && dy > r * B_COS
                    ? Math.sqrt(sp[n + 2]) * B_SIN - dy * B_COS + r
                    : Math.sqrt(sp[n + 2] + dy * dy) - Math.abs(r);
            if (a < d) d = a;
        }
        return d;
    }
    // DAS SYSTEM, das (i, j) trägt: Breitensuche über Abfluss, Zufluss und Schleife bis `maxKnoten` → { knoten: [K], gaenge: [[A, B]],
    // laengeM, quellen, hallen, ausgaenge: [[Quelle, Ende]], voll } (voll: das System ist ganz umgangen, nicht am Deckel abgeschnitten)
    function netzSystem(N, i, j, maxKnoten) {
        const seen = new Set();
        const key = (a, b) => a * 65536 + b;
        const knoten = [], gaenge = [];
        const q = [[i, j]];
        seen.add(key(i, j));
        let laengeM = 0, quellen = 0, hallen = 0;
        const ausgaenge = [];
        while (q.length && knoten.length < maxKnoten) {
            const [a, b] = q.shift();
            const K = netzKnoten(N, a, b);
            knoten.push(K);
            if (K.quelle) {
                quellen++;
                const E = netzAusgang(N, K);
                if (E) ausgaenge.push([K, E]);
            }
            if (K.halle) hallen++;
            const nachbarn = [];
            if (K.ab) nachbarn.push([K.ab, true]);
            if (K.schleife) nachbarn.push([K.schleife, true]);
            for (const [di, dj] of NB) {
                const ni = a + di, nj = b + dj;
                const Kn = netzKnoten(N, ni, nj);
                if ((Kn.ab && Kn.ab[0] === a && Kn.ab[1] === b) || (Kn.schleife && Kn.schleife[0] === a && Kn.schleife[1] === b)) nachbarn.push([[ni, nj], false]);
            }
            for (const [z, eigen] of nachbarn) {
                const B = netzKnoten(N, z[0], z[1]);
                if (eigen) {
                    gaenge.push([K, B]);
                    laengeM += Math.hypot(B.x - K.x, B.y - K.y, B.z - K.z);
                }
                const kz = key(z[0], z[1]);
                if (seen.has(kz)) continue;
                seen.add(kz);
                q.push(z);
            }
        }
        return { knoten, gaenge, laengeM, quellen, hallen, ausgaenge, voll: q.length === 0 };
    }

    const api = Object.freeze({
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt
        HOEHLE: HOEHLE,
        netzVon: netzVon,
        netzKnoten: netzKnoten,
        netzAusgang: netzAusgang,
        netzZelle: netzZelle,
        netzSpalte: netzSpalte,
        netzDichte: netzDichte,
        netzSystem: netzSystem,
    });
    root.__hoehlenCore = api;
})(typeof self !== "undefined" ? self : globalThis);
