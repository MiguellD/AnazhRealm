// worlds/hoehlen — DIE PRÜFBÜHNE DES BUCHS DER HÖHLEN (hoehlen-core.js, Karte 2 planet.geologie.unterwelt).
// Die Bühne fragt das Netz von 30 Saaten (je Saat das längste System im Fenster ±10 Zellen um den Ursprung, wie der Spieler es
// betritt) und urteilt mit ihren Lehren über Länge, Verästelung, Gefälle und Querschnitt; im Browser zeichnet sie den Plan der
// Heimat (6,4 km × 6,4 km um den Ursprung: je System eine Farbe, die Röhre nach ihrem Durchmesser, Hallen und Quellen).
// Dieselbe Funktion `hoehlenBuehne` läuft in node (scripts/diag-hoehlen-buehne.cjs, der Richter mit Selbsttest) und im Bild.
(function (root) {
    // DIE ORDNUNG NACH STRAHLER (1957) im Baum des Abflusses: die Quelle-ferne Spitze 1, zwei gleiche Ordnungen geben die nächste;
    // gezählt wird je Ordnung die Zahl der Äste (ein Ast endet, wo sein Abfluss eine andere Ordnung trägt)
    function strahler(Sy) {
        const key = (i, j) => i * 65536 + j;
        const kinder = new Map();
        for (const K of Sy.knoten)
            if (K.ab) {
                const k = key(K.ab[0], K.ab[1]);
                if (!kinder.has(k)) kinder.set(k, []);
                kinder.get(k).push(K);
            }
        const ord = new Map();
        const o = (K) => {
            const k = key(K.i, K.j);
            if (ord.has(k)) return ord.get(k);
            const ch = kinder.get(k) || [];
            let v = 1;
            if (ch.length) {
                const os = ch.map(o), m = Math.max(...os);
                v = os.filter((x) => x === m).length >= 2 ? m + 1 : m;
            }
            ord.set(k, v);
            return v;
        };
        for (const K of Sy.knoten) o(K);
        const aeste = {};
        for (const K of Sy.knoten) {
            const k = ord.get(key(K.i, K.j));
            const d = K.ab ? ord.get(key(K.ab[0], K.ab[1])) : undefined;
            if (d !== k) aeste[k] = (aeste[k] || 0) + 1;
        }
        return aeste;
    }
    const quantil = (a, p) => {
        if (!a.length) return NaN;
        const s = [...a].sort((x, y) => x - y);
        return s[Math.floor(p * (s.length - 1))];
    };
    function hoehlenBuehne(H, opt) {
        const o = Object.assign({ saaten: 30, fenster: 10, maxKnoten: 3000, heimat: "anazh-realm-seed" }, opt || {});
        const systeme = [];
        const gefaelle = [], durchmesser = [], rbs = [];
        let schleifen = 0, gaenge = 0;
        const laengstes = (saat) => {
            const N = H.netzVon(saat, 0), seen = new Set();
            let best = null;
            for (let i = -o.fenster; i <= o.fenster; i += 2)
                for (let j = -o.fenster; j <= o.fenster; j += 2) {
                    if (seen.has(i * 65536 + j)) continue;
                    const Sy = H.netzSystem(N, i, j, o.maxKnoten);
                    for (const K of Sy.knoten) seen.add(K.i * 65536 + K.j);
                    if (!best || Sy.laengeM > best.laengeM) best = Sy;
                }
            return best;
        };
        for (let s = 1; s <= o.saaten; s++) {
            const Sy = laengstes("saat-" + s);
            for (const [A, B] of Sy.gaenge) {
                gefaelle.push((100 * Math.abs(B.y - A.y)) / Math.max(1e-6, Math.hypot(B.x - A.x, B.z - A.z)));
                durchmesser.push(2 * A.r);
                gaenge++;
            }
            schleifen += Sy.knoten.filter((K) => K.schleife).length;
            const n = strahler(Sy), ks = Object.keys(n).map(Number).sort((a, b) => a - b), rb = [];
            for (let k = 0; k < ks.length - 1; k++) if (n[ks[k + 1]]) rb.push(n[ks[k]] / n[ks[k + 1]]);
            if (rb.length) rbs.push(rb.reduce((a, b) => a + b) / rb.length);
            systeme.push({ saat: "saat-" + s, km: Sy.laengeM / 1000, knoten: Sy.knoten.length, quellen: Sy.quellen, hallen: Sy.hallen, aeste: n });
        }
        const heim = laengstes(o.heimat);
        const ab10 = systeme.filter((s) => s.km >= 10).length;
        const rbMedian = quantil(rbs, 0.5), g95 = quantil(gefaelle, 0.95), d50 = quantil(durchmesser, 0.5);
        const dImBand = durchmesser.filter((d) => d >= 1 && d <= 10).length / Math.max(1, durchmesser.length);
        const r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;
        const lehren = [
            {
                name: "Ein System, kein Rausch — das längste System einer Saat trägt ≥ 10 km Gang (karte2.planet.geologie.unterwelt#3; Palmer 1991)",
                soll: "≥ 80 % der Saaten",
                ist: r1((100 * ab10) / o.saaten) + " % (" + ab10 + " von " + o.saaten + "; Heimat " + r1(heim.laengeM / 1000) + " km)",
                gruen: ab10 >= 0.8 * o.saaten,
            },
            {
                name: "Verästelung nach Horton — Verzweigungs-Verhältnis der Äste je Strahler-Ordnung (Horton 1945; Strahler 1957)",
                soll: "Median 3–5",
                ist: Number.isFinite(rbMedian) ? r2(rbMedian) + " (" + rbs.length + " Systeme)" : "keine Verzweigung",
                gruen: rbMedian >= 3 && rbMedian <= 5,
            },
            {
                name: "Der Gang folgt dem Vorfluter — Gefälle der Röhren (Ford & Williams 2007)",
                soll: "95 % ≤ 1 %",
                ist: r2(g95) + " % (" + gaenge + " Gänge)",
                gruen: g95 <= 1,
            },
            {
                name: "Querschnitt typischer Gänge — Durchmesser stromauf eng, stromab weit (Palmer 1991)",
                soll: "Median 1–10 m, ≥ 90 % im Band",
                ist: r1(d50) + " m, " + r1(100 * dImBand) + " % im Band",
                gruen: d50 >= 1 && d50 <= 10 && dImBand >= 0.9,
            },
            {
                name: "Verästelungs-Höhle, kein Labyrinth — Anteil der Schleifen an den Knoten (Palmer 1991)",
                soll: "≤ 20 %",
                ist: r1((100 * schleifen) / Math.max(1, gaenge)) + " %",
                gruen: schleifen / Math.max(1, gaenge) <= 0.2,
            },
        ];
        return { systeme, heim, lehren, gruen: lehren.every((l) => l.gruen), werte: { ab10, rbMedian, g95, d50, dImBand, schleifen, gaenge } };
    }

    // DAS BILD: der Plan der Heimat (je System eine Farbe, die Röhre nach dem Durchmesser, Hallen als Kreise, Quellen blau) und die Lehren
    function zeichne(cv, H, R) {
        const g = cv.getContext("2d"), W = cv.width, Hh = cv.height;
        g.fillStyle = "#101216";
        g.fillRect(0, 0, W, Hh);
        const N = H.netzVon("anazh-realm-seed", 0), Z = H.HOEHLE.zelle, n = 20;
        const plan = 820, x0 = 30, y0 = 50, s = plan / (2 * n * Z);
        const px = (x) => x0 + (x + n * Z) * s, pz = (z) => y0 + (z + n * Z) * s;
        g.strokeStyle = "#2a2e36";
        g.strokeRect(x0, y0, plan, plan);
        const farben = ["#e8a33d", "#5fd38d", "#6aa9ff", "#ff6b9a", "#c49bff", "#f2e35b", "#4fd1c5", "#ff8a5b"];
        const welche = new Map();
        let farbe = 0;
        for (let i = -n; i < n; i++)
            for (let j = -n; j < n; j++) {
                const k = i * 65536 + j;
                if (welche.has(k)) continue;
                const Sy = H.netzSystem(N, i, j, 4000);
                const c = Sy.laengeM >= 10000 ? farben[farbe++ % farben.length] : "#59606b";
                for (const K of Sy.knoten) welche.set(K.i * 65536 + K.j, c);
                g.strokeStyle = c;
                g.lineCap = "round";
                for (const [A, B] of Sy.gaenge) {
                    if (Math.abs(A.i) > n || Math.abs(A.j) > n) continue;
                    g.lineWidth = Math.max(1, 2 * A.r * s * 6);
                    g.beginPath();
                    g.moveTo(px(A.x), pz(A.z));
                    g.lineTo(px(B.x), pz(B.z));
                    g.stroke();
                }
                for (const K of Sy.knoten) {
                    if (Math.abs(K.i) > n || Math.abs(K.j) > n) continue;
                    if (K.halle) {
                        g.fillStyle = c;
                        g.beginPath();
                        g.arc(px(K.x), pz(K.z), Math.max(2.5, K.r * H.HOEHLE.halle * s * 6), 0, 2 * Math.PI);
                        g.fill();
                    }
                    if (K.quelle) {
                        g.fillStyle = "#2f80ff";
                        g.beginPath();
                        g.arc(px(K.x), pz(K.z), 4, 0, 2 * Math.PI);
                        g.fill();
                    }
                }
            }
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.arc(px(0), pz(0), 5, 0, 2 * Math.PI);
        g.fill();
        g.font = "15px system-ui, sans-serif";
        g.fillStyle = "#e8e8e8";
        g.fillText(
            "Das Höhlen-Netz der Heimat (anazh-realm-seed) — Plan 6,4 km × 6,4 km um den Ursprung (weiß); Systeme ≥ 10 km farbig, die Röhre × 6 nach dem Durchmesser, Hallen als Kreise, Quellen blau",
            x0,
            30
        );
        let y = y0 + 10;
        const tx = x0 + plan + 30;
        g.font = "14px system-ui, sans-serif";
        for (const l of R.lehren) {
            g.fillStyle = l.gruen ? "#5fd38d" : "#ff6b6b";
            const worte = ((l.gruen ? "GRÜN  " : "ROT  ") + l.name).split(" ");
            let zeile = "";
            for (const w of worte) {
                if (g.measureText(zeile + w).width > W - tx - 20) {
                    g.fillText(zeile, tx, (y += 18));
                    zeile = "";
                }
                zeile += w + " ";
            }
            g.fillText(zeile, tx, (y += 18));
            g.fillStyle = "#c8c8c8";
            g.fillText("Soll " + l.soll + " · Ist " + l.ist, tx + 20, (y += 20));
            y += 22;
        }
        g.fillStyle = "#c8c8c8";
        g.fillText("Das längste System je Saat (km):", tx, (y += 20));
        for (let k = 0; k < R.systeme.length; k += 15) g.fillText(R.systeme.slice(k, k + 15).map((q) => Math.round(q.km)).join(" · "), tx + 20, (y += 20));
    }

    root.__hoehlenBuehne = { hoehlenBuehne, zeichne, strahler };
    if (typeof document !== "undefined" && document.getElementById("buehne")) {
        const cv = document.getElementById("buehne");
        const H = root.__hoehlenCore;
        const R = hoehlenBuehne(H);
        zeichne(cv, H, R);
        document.body.dataset.urteil = R.gruen ? "gruen" : "rot";
    }
})(typeof self !== "undefined" ? self : globalThis);
