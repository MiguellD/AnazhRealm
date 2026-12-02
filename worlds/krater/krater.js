// worlds/krater — DIE PRÜFBÜHNE DES BUCHS DER KRATER (krater-core.js, Karte 2 planet.geologie.einschlag).
// Die Bühne fragt die HÖHE DER WELT (gelaende-core `hoehe`, in der das Buch seinen EINEN Anschluss hat) an den Kratern, die das
// Buch in 25 Welten nennt (die Heimat anazh-realm-seed und 24 Saaten, je ein Fenster ±6 km um den Ursprung), und vermisst sie
// wie ein Geologe im Gelände: der Boden im Zentrum, der Kamm des Randes je Azimut (das Maximum auf dem Strahl 0,5–1,5 R), das
// Profil auf ¼ · ½ · ¾ des Kamm-Radius. Sie urteilt mit ihren Lehren über Tiefe, Profil und Rand des Napfs, die Größen-Häufigkeit
// und den komplexen Krater; im Browser zeichnet sie das Relief des größten Napfs der Heimat und das Profil gegen das Soll.
// Dieselbe Funktion `kraterBuehne` läuft in node (scripts/diag-krater-buehne.cjs, der Richter mit Selbsttest) und im Bild.
(function (root) {
    const RICHTUNGEN = 16;
    const median = (a) => {
        const s = a.filter(Number.isFinite).sort((x, y) => x - y);
        if (!s.length) return NaN;
        return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
    };
    // DIE VERMESSUNG EINES KRATERS an der Höhe h(x, z): Boden, Kamm (Höhe und Radius je Azimut), Tiefe/Durchmesser, die
    // Abweichung des Profils von der Parabel und die Richtungen, in denen der Kamm über Boden und Umland (1,6 R) steht
    function vermessen(h, K) {
        const h0 = h(K.x, K.z);
        const kamm = [];
        for (let q = 0; q < RICHTUNGEN; q++) {
            const w = (2 * Math.PI * q) / RICHTUNGEN, c = Math.cos(w), s = Math.sin(w);
            let bh = -Infinity, br = K.R;
            for (let r = 0.5 * K.R; r <= 1.5 * K.R; r += K.R / 32) {
                const v = h(K.x + r * c, K.z + r * s);
                if (v > bh) {
                    bh = v;
                    br = r;
                }
            }
            kamm.push([bh, br, c, s]);
        }
        const kH = kamm.reduce((u, v) => u + v[0], 0) / RICHTUNGEN;
        const kR = kamm.reduce((u, v) => u + v[1], 0) / RICHTUNGEN;
        const d = kH - h0;
        let randRichtungen = 0;
        for (const [bh, , c, s] of kamm) if (bh > h0 && bh > h(K.x + 1.6 * kR * c, K.z + 1.6 * kR * s)) randRichtungen++;
        const profil = [0.25, 0.5, 0.75].map((f) => {
            let m = 0;
            for (const [, , c, s] of kamm) m += h(K.x + f * kR * c, K.z + f * kR * s);
            return Math.abs((m / RICHTUNGEN - h0) / d - f * f);
        });
        // der Zentralberg (komplex): das Zentrum über dem tiefsten Boden-Punkt zwischen 0,2 und 0,45 R
        let boden = Infinity;
        for (const [, , c, s] of kamm) for (const f of [0.2, 0.3, 0.45]) boden = Math.min(boden, h(K.x + f * kR * c, K.z + f * kR * s));
        return { K, h0, kH, kR, d, dD: d / (2 * kR), profilAbw: (100 * (profil[0] + profil[1] + profil[2])) / 3, randRichtungen, berg: (h0 - boden) / Math.max(1e-6, d) };
    }
    // DIE STEIGUNG kleinster Quadrate von y über x
    function steigungXY(xs, ys) {
        const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length;
        let sxy = 0, sxx = 0;
        for (let i = 0; i < xs.length; i++) {
            sxy += (xs[i] - mx) * (ys[i] - my);
            sxx += (xs[i] - mx) * (xs[i] - mx);
        }
        return sxy / sxx;
    }
    function lageDer(G, Rausch, saat) {
        const g = G.GRUND;
        return G.lageAus({ seed: saat, baseHeight: g.basis, waterLevel: g.basis - g.meerUnterBasis, ort: null, erbgut: { terme: G.erbgutNormal(undefined), wildnis: 1 }, regionSize: g.kachel }, Rausch);
    }
    // G: gelaende-core (die Höhe der Welt, deren Anschluss das Buch liest), KC: krater-core (die Liste der Krater je Fenster —
    // der Wirt hat dasselbe Buch als `__kraterCore` geladen), Rausch: der SimplexNoise-Konstruktor des Wirts
    // DIE RATE DER ERDE (das Band, unabhängig vom Kern): Einschläge, die Krater ≥ 20 km schlagen, 5,5·10⁻¹⁵ je km² und Jahr,
    // kumulativ ∝ D⁻² (Grieve & Shoemaker 1994) — je Oktave [D, 2D) also 0,75 · Φ₂₀ · (20 km / D)²
    const PHI20 = 5.5e-21; // je m² und Jahr
    const rateSoll = (D) => 0.75 * PHI20 * Math.pow(2e4 / D, 2);
    function kraterBuehne(G, KC, Rausch, opt) {
        // das Feld: ±48 km je Welt — die Erde behält je Oktave 1,7·10⁻⁴ Krater je km² (krater-core KRATER_DICHTE), die Heimat
        // trägt im alten ±6-km-Fenster im Mittel 0,15; erst 9 216 km² je Welt geben dem Geologen ~9 Krater
        const o = Object.assign({ welten: 25, fenster: 48000, heimat: "anazh-realm-seed" }, opt || {});
        const einfach = [], komplex = [], alleD = [];
        let flaeche = 0;
        const napfWelten = new Set();
        let heim = null;
        for (let s = 0; s < o.welten; s++) {
            const saat = s === 0 ? o.heimat : "w-krater-probe-" + s;
            const L = lageDer(G, Rausch, saat);
            const h = (x, z) => G.hoehe(L, x, z, true);
            const F = KC.kraterFeld(saat);
            const W = o.fenster;
            flaeche += 4 * W * W;
            for (const K of KC.kraterImFenster(F, -W, -W, W, W)) {
                if (Math.abs(K.x) > W || Math.abs(K.z) > W) continue;
                alleD.push(K.D); // die Größen-Häufigkeit: alle Zentren im Feld — die Zahl, keine Höhe
                if (K.D > KC.KRATER.uebergang) continue;
                const M = vermessen(h, K);
                M.saat = saat;
                M.L = L;
                einfach.push(M);
                if (M.randRichtungen >= 12 && M.dD >= 0.02) napfWelten.add(saat);
                if (s === 0 && (!heim || K.D > heim.K.D)) heim = M;
            }
            // der komplexe Krater: die Zellen der zwei größten Klassen um den Ursprung (ihre Zelle ist 41–82 km — das Fenster
            // trägt selten einen), je Welt bis zu zwei
            let n = 0;
            for (let k = KC.KRATER.klassen - 2; k < KC.KRATER.klassen && n < 2; k++)
                for (let ci = -2; ci < 2 && n < 2; ci++)
                    for (let cj = -2; cj < 2 && n < 2; cj++) {
                        const K = KC.kraterVon(F, k, ci, cj);
                        if (!K || K.D <= KC.KRATER.uebergang) continue; // nach dem Maß, nicht nach dem Schalter des Kerns
                        const M = vermessen(h, K);
                        M.saat = saat;
                        komplex.push(M);
                        n++;
                    }
        }
        const ok = einfach.filter((M) => M.d > 0);
        const dD = median(ok.map((M) => M.dD));
        const profil = median(ok.map((M) => M.profilAbw));
        const mitRand = ok.filter((M) => M.randRichtungen >= 12).length / Math.max(1, einfach.length);
        // die Produktion je Oktave: jeder Krater zählt mit 1 / seiner Lebensdauer (fenster · D²/κ, die Abtragszeit des Buchs) —
        // was die Zeit tilgt, wird so zurückgerechnet; die Steigung über log D ist die der Produktion, das Maß gegen die Rate der Erde
        const okt = Array.from({ length: KC.KRATER.klassen }, (_, j) => ({ u: KC.KRATER.d0 * Math.pow(2, j), D: KC.KRATER.d0 * Math.pow(2, j + 0.5), n: 0, r: 0 }));
        for (const D of alleD) {
            const j = Math.floor(Math.log2(D / KC.KRATER.d0));
            if (j < 0 || j >= okt.length) continue;
            okt[j].n++;
            okt[j].r += KC.KRATER.kappa / (KC.KRATER.fenster * D * D) / flaeche;
        }
        const mitZahl = okt.filter((q) => q.n > 0);
        const beta = steigungXY(mitZahl.map((q) => Math.log10(q.D)), mitZahl.map((q) => Math.log10(q.r)));
        const faktor = Math.pow(10, median(mitZahl.map((q) => Math.abs(Math.log10(q.r / rateSoll(q.u))))));
        const leer = okt.length - mitZahl.length;
        const kdD = median(komplex.map((M) => M.dD));
        const mitBerg = komplex.filter((M) => M.berg > 0.1).length / Math.max(1, komplex.length);
        const r1 = (x) => Math.round(x * 10) / 10, r3 = (x) => Math.round(x * 1000) / 1000;
        const lehren = [
            {
                name: "Der Napf — Tiefe/Durchmesser des einfachen Kraters, Kamm bis Boden (karte2.planet.geologie.einschlag#1; Pike 1977: 0,196)",
                soll: "Median 0,16–0,24",
                ist: r3(dD) + " (" + ok.length + " Näpfe in " + o.welten + " Welten)",
                gruen: dD >= 0.16 && dD <= 0.24,
            },
            {
                name: "Das Profil ist eine Parabel — Abweichung der Höhe auf ¼ · ½ · ¾ R von (r/R)² (Melosh 1989, Kap. 7)",
                soll: "Median ≤ 15 %",
                ist: r1(profil) + " %",
                gruen: profil <= 15,
            },
            {
                name: "Der Rand steht — der Kamm über Boden und Umland (1,6 R) in ≥ 12 von 16 Richtungen (Pike 1977: Rand 0,036 D)",
                soll: "≥ 80 % der Näpfe",
                ist: r1(100 * mitRand) + " % (Welten mit Napf: " + napfWelten.size + ")",
                gruen: mitRand >= 0.8,
            },
            {
                name: "Viele kleine, wenige große — Steigung der Produktion je Oktave über log D, 160 m–10 km, jeder Krater mal 1/Lebensdauer (Neukum & Ivanov 1994: N(>D) ∝ D⁻²)",
                soll: "−2 ± 0,3, jede Oktave belegt",
                ist: r3(beta) + " (" + alleD.length + " Krater, je Oktave " + okt.map((q) => q.n).join("/") + ")",
                gruen: Math.abs(beta + 2) <= 0.3 && leer === 0,
            },
            {
                name: "Die Rate der Erde — die Produktion je Oktave gegen Grieve & Shoemaker 1994 (5,5·10⁻¹⁵ je km² und Jahr ≥ 20 km)",
                soll: "Median-Faktor ≤ 2",
                ist: "Faktor " + (Math.round(faktor * 100) / 100) + " über " + Math.round(flaeche / 1e6) + " km²",
                gruen: faktor <= 2,
            },
            {
                name: "Ab 3,2 km komplex — Zentralberg über dem flachen Boden, flacher als der Napf (Pike 1980; Melosh 1989, Kap. 8)",
                soll: "≥ 80 % mit Berg, d/D < 0,16",
                ist: r1(100 * mitBerg) + " % mit Berg, d/D " + r3(kdD) + " (" + komplex.length + " Krater)",
                gruen: mitBerg >= 0.8 && kdD < 0.16,
            },
        ];
        return { einfach: ok, komplex, heim, heimL: heim ? heim.L : null, lehren, gruen: lehren.every((l) => l.gruen), werte: { dD, profil, mitRand, beta, faktor, okt, kdD, mitBerg, napfWelten: napfWelten.size } };
    }

    // DAS BILD: links das Relief um den größten Napf der Heimat (Schummerung von Nordwest, Höhenlinien je 5 m), rechts oben das
    // Profil (der Median der Näpfe, normiert auf Kamm und Boden) gegen das Soll — die Parabel innen, der Auswurf (r/R)^−3 außen —,
    // darunter die Lehren
    function zeichne(cv, G, R) {
        const g = cv.getContext("2d"), W = cv.width, Hh = cv.height;
        g.fillStyle = "#101216";
        g.fillRect(0, 0, W, Hh);
        if (!R.heim) throw new Error("worlds/krater: die Heimat trägt im Feld keinen Napf — das Bild hat nichts zu zeichnen");
        const M = R.heim, L = R.heimL, n = 200, x0 = 30, y0 = 60, plan = 800;
        const seite = 6 * M.K.R, st = seite / n;
        const H = new Float64Array((n + 1) * (n + 1));
        for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) H[j * (n + 1) + i] = G.hoehe(L, M.K.x - seite / 2 + i * st, M.K.z - seite / 2 + j * st, true);
        const px = plan / n;
        for (let j = 0; j < n; j++)
            for (let i = 0; i < n; i++) {
                const a = H[j * (n + 1) + i], b = H[j * (n + 1) + i + 1], c = H[(j + 1) * (n + 1) + i];
                const nx = (a - b) / st, nz = (a - c) / st;
                const licht = Math.max(0, Math.min(1, 0.55 + 0.9 * (-nx * 0.7 - nz * 0.7) / Math.sqrt(1 + nx * nx + nz * nz)));
                const t = Math.max(0, Math.min(1, (a - M.h0) / (M.d * 2.2)));
                g.fillStyle = "rgb(" + Math.round((120 + 90 * t) * licht) + "," + Math.round((110 + 70 * t) * licht) + "," + Math.round((90 + 50 * t) * licht) + ")";
                g.fillRect(x0 + i * px, y0 + j * px, px + 0.5, px + 0.5);
                if (Math.floor(a / 5) !== Math.floor(b / 5) || Math.floor(a / 5) !== Math.floor(c / 5)) {
                    g.fillStyle = "rgba(20,20,24,0.35)";
                    g.fillRect(x0 + i * px, y0 + j * px, px, px);
                }
            }
        g.strokeStyle = "#e8a33d";
        g.lineWidth = 2;
        g.beginPath();
        g.arc(x0 + plan / 2, y0 + plan / 2, (M.kR / seite) * plan, 0, 2 * Math.PI);
        g.stroke();
        g.font = "15px system-ui, sans-serif";
        g.fillStyle = "#e8e8e8";
        g.fillText(
            "Der größte Napf der Heimat (anazh-realm-seed) bei (" + Math.round(M.K.x) + ", " + Math.round(M.K.z) + "): D " + Math.round(M.K.D) + " m, gemessen d/D " + M.dD.toFixed(3) + " — Relief " + Math.round(seite) + " m, Höhenlinien je 5 m, Kamm orange",
            x0,
            34
        );
        // das Profil gegen das Soll
        const ax = x0 + plan + 50, ay = y0 + 20, aw = W - ax - 40, ah = 300;
        const X = (t) => ax + (t / 3) * aw, Y = (v) => ay + ah * (1 - (v + 1.1) / 1.6);
        g.strokeStyle = "#3a3f48";
        g.lineWidth = 1;
        g.strokeRect(ax, ay, aw, ah);
        g.strokeStyle = "#5fd38d";
        g.lineWidth = 2;
        g.beginPath();
        for (let i = 0; i <= 120; i++) {
            const t = (3 * i) / 120;
            const rr = 0.036 / 0.196;
            const v = t < 1 ? -1 + t * t : rr * ((Math.pow(t, -3) - 1 / 27) / (1 - 1 / 27));
            if (i) g.lineTo(X(t), Y(v));
            else g.moveTo(X(t), Y(v));
        }
        g.stroke();
        g.strokeStyle = "#e8a33d";
        g.beginPath();
        for (let i = 0; i <= 60; i++) {
            const t = (2.5 * i) / 60;
            const werte = R.einfach.filter((E) => E.L === R.heim.L).map((E) => {
                let m = 0;
                for (let q = 0; q < 16; q++) {
                    const w = (2 * Math.PI * q) / 16;
                    m += G.hoehe(E.L, E.K.x + t * E.kR * Math.cos(w), E.K.z + t * E.kR * Math.sin(w), true);
                }
                return (m / 16 - E.kH) / E.d;
            });
            const v = median(werte);
            if (i) g.lineTo(X(t), Y(v));
            else g.moveTo(X(t), Y(v));
        }
        g.stroke();
        g.fillStyle = "#c8c8c8";
        g.font = "13px system-ui, sans-serif";
        g.fillText("Profil (h − Kamm) / d über r / R — grün das Soll (Parabel, Auswurf (r/R)^−3), orange der Median der Näpfe der Heimat", ax, ay - 8);
        let y = ay + ah + 30;
        g.font = "14px system-ui, sans-serif";
        for (const l of R.lehren) {
            g.fillStyle = l.gruen ? "#5fd38d" : "#ff6b6b";
            const worte = ((l.gruen ? "GRÜN  " : "ROT  ") + l.name).split(" ");
            let zeile = "";
            for (const w of worte) {
                if (g.measureText(zeile + w).width > W - ax - 30) {
                    g.fillText(zeile, ax, (y += 18));
                    zeile = "";
                }
                zeile += w + " ";
            }
            g.fillText(zeile, ax, (y += 18));
            g.fillStyle = "#c8c8c8";
            g.fillText("Soll " + l.soll + " · Ist " + l.ist, ax + 20, (y += 20));
            y += 14;
        }
    }

    root.__kraterBuehne = { kraterBuehne, vermessen, zeichne };
    if (typeof document !== "undefined" && document.getElementById("buehne")) {
        const cv = document.getElementById("buehne");
        const G = root.__gelaendeCore, KC = root.__kraterCore;
        const R = kraterBuehne(G, KC, root.SimplexNoise, { welten: 6 });
        zeichne(cv, G, R);
        document.body.dataset.urteil = R.gruen ? "gruen" : "rot";
    }
})(typeof self !== "undefined" ? self : globalThis);
