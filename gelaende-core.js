// AnazhRealm — gelaende-core.js: DAS GESETZBUCH DES GELÄNDES (K09a, 11.10.2026).
//
// Die EINE Quelle der 2D-Höhe der Welt: der Term-Auswerter des Erbguts (`worldMeta.erbgut` in seiner Normalform —
// Wildnis, Insel, Rampe, Bucht) und der Wildnis-Term = die LANDFORM (K16: Großform-Splines T1, Flussnetz T2 mit seinen
// Senken als den benannten Seen, hang-begrenztes Detail T3, Schicht-Gesetz T5, Tiefsee). Geladen vom Main-Thread
// (index.html, vor dem Stamm), vom voxel-worker (importScripts mit ?v=) und vom Foundry-Worker (cores.manifest.json) —
// es gibt keinen Spiegel: jeder Leser rechnet hier.
//
// REIN: jede Funktion ist f(L, x, z, …). `L` ist die GELÄNDE-LAGE, die der Wirt reicht — der voxel-worker seinen
// `state`, der Stamm die lebende Sicht `_gelaende()` auf seinen Zustand. Gelesen werden genau diese Namen:
//   seed · noise (SimplexNoise des Stroms seed + ":voxel") · baseHeight · waterLevel · erbgut ({ terme, wildnis, hash }
//   — die Normalform) · regionSize (die Kachel-Kante der Hydro-Regionen) · erdbau (die Normalform `erdbauNormal` der Orte
//   oder null, K10).
// Kein this, kein Zustand außer den Rausch-Strömen je Saat (aus der Saat abgeleitet, nie Math.random), keine Uhr (Saison
// und Uhr der Temperatur reicht der Wirt als Argumente).
//
// GESETZ-KERN (studio-vertrag §9): STUDIO_VERTRAG = 1 und FUNKTION = 1 — keine Rezepte, keine Gestalt.
(function (root) {
    "use strict";

    const VERSION = 1;

    // Der Schlüssel der Hydro-Kachel an (x, z): Regionen der Kante `regionSize` um den Ursprung. Leser: die Hydro-
    // Auflösung des Wirts (`_hydroFor`, Worker `hydroFor`).
    function kachelSchluessel(L, x, z) {
        const size = L.regionSize + 0;
        if (!(size > 0)) throw new Error("gelaende-core: die Lage trägt keine regionSize");
        const half = size / 2;
        return Math.floor((x + half) / size) + "," + Math.floor((z + half) / size);
    }

    // Ein Term des Erbguts an (x, z) auf die Höhe `h` darunter (Bühnen-Terme sind analytisch, kein Rauschen). Höhen
    // sind relativ zur Basis (der Meeresspiegel liegt bei Basis − 3). Die Winkel-Größen (Sinus, Tangens) rechnet die
    // Normalform (`erbgutNormal`) EINMAL.
    function termY(t, h, x, z, L) {
        const base = L.baseHeight || 0;
        if (t.art === "bahn") return bahnY(t, h, x, z, base);
        if (t.art === "insel") {
            // Plateau mit Kuppel (steigt zur Mitte, entwässert), dann der Schelf (smoothstep) bis zum Grund.
            const r = Math.hypot(x - t.x, z - t.z);
            if (r <= t.r) return base + t.plateau + t.kuppel * (t.r - r);
            const u = (r - t.r) / t.schelf;
            if (u >= 1) return base + t.grund;
            return base + t.plateau + (t.grund - t.plateau) * (u * u * (3 - 2 * u));
        }
        if (t.art === "rampe") {
            // Der Damm: längs der Falllinie (u) die Krone, beidseits der Lauf mit dem Winkel; quer (v) die Breite,
            // dahinter die Böschung. Addiert (≥ 0).
            const dx = x - t.x;
            const dz = z - t.z;
            const u = Math.abs(dx * t.ux + dz * t.uz) - t.krone * 0.5;
            let p = u > 0 ? t.hoehe - u * t.tanW : t.hoehe;
            if (p <= 0) return h;
            const w = Math.abs(dz * t.ux - dx * t.uz) - t.breite * 0.5;
            if (w > 0) p -= w * t.tanB;
            return p > 0 ? h + p : h;
        }
        // "bucht": die Rinne A → B (offene Mündung ins Meer), Sohle eben, quer die Ufer mit ihrem Winkel; längs eine
        // Furt-Schwelle (Krone über ihre Breite, Flanken mit tanF) und ein Kolk (Kosinus-Mulde). Schneidet (Minimum).
        // "rinne": die Klamm A → B — dieselbe Rinne, die Sohle fällt von `quelle` nach `muendung` (das Gefälle des Bachs, der in
        // ihr läuft: `flussLaeufe`), ohne Furt und Kolk. Schneidet (Minimum).
        let q = ((x - t.x0) * t.ex + (z - t.z0) * t.ez) / t.len2;
        if (q < 0) q = 0;
        else if (q > 1) q = 1;
        const d = Math.hypot(x - (t.x0 + t.ex * q), z - (t.z0 + t.ez * q));
        if (t.art === "rinne") {
            const s = base + t.quelle + (t.muendung - t.quelle) * q;
            const wr = d - t.sohle * 0.5;
            const br = wr > 0 ? s + wr * t.tanU : s;
            return br < h ? br : h;
        }
        let g = base + t.grund;
        const f = Math.abs(q * t.len - t.furtLage) - t.furtBreite * 0.5;
        const furt = base + t.furtKrone - (f > 0 ? f * t.tanF : 0);
        if (furt > g) g = furt;
        const kd = Math.hypot(x - t.kolkX, z - t.kolkZ);
        if (kd < t.kolkR) g -= t.kolkTiefe * 0.5 * (1 + Math.cos((Math.PI * kd) / t.kolkR));
        const w = d - t.sohle * 0.5;
        const b = w > 0 ? g + w * t.tanU : g;
        return b < h ? b : h;
    }

    // DIE NORMALFORM DES ERBGUTS (`worldMeta.erbgut` roh → die Terme, die `hoehe` liest): die Zahlen geklemmt, die
    // Winkel-Größen EINMAL gerechnet (Sinus, Tangens, Kolk-Ort), oder ein Wurf mit dem Grund (fail-closed, nie still
    // Wildnis). Fehlt das Erbgut, ist die Welt [wildnis]. Leser: das Erwachen des Wirts (`_erbgut`), seine Eingangs-
    // Wände (`_erbgutEinlass`, `_erbgutTeilbar`) und das Studio (G2) — EINE Grammatik der Terme.
    function erbgutNormal(roh) {
        if (roh == null) return [{ art: "wildnis" }];
        const nein = (grund) => {
            throw new Error(`Erbgut abgelehnt: ${grund}`);
        };
        if (typeof roh !== "object" || !Array.isArray(roh.terme)) nein("keine Liste `terme`");
        if (roh.terme.length < 1 || roh.terme.length > 32) nein(`${roh.terme.length} Terme (1–32)`);
        const zahl = (t, k, lo, hi) => {
            const v = t[k];
            if (typeof v !== "number" || !Number.isFinite(v)) nein(`${t.art}.${k} ist keine Zahl`);
            return Math.min(hi, Math.max(lo, v));
        };
        const RAD = Math.PI / 180;
        return roh.terme.map((t, i) => {
            if (!t || typeof t !== "object") nein(`Term ${i} ist kein Objekt`);
            if (!["wildnis", "insel", "rampe", "bucht", "rinne", "bahn"].includes(t.art)) nein(`unbekannte Term-Art „${t.art}"`);
            const basis = t.art === "wildnis" || t.art === "insel";
            if (basis !== (i === 0)) nein(`Term ${i} (${t.art}): nur der erste Term setzt den Grund`);
            if (t.art === "wildnis") {
                // Die Regler des Gelände-Studios (LANDFORM_REGLER) reisen im Wildnis-Term — fehlt einer, gilt sein def.
                const w = { art: "wildnis" };
                for (const r of LANDFORM_REGLER) if (t[r.id] !== undefined) w[r.id] = zahl(t, r.id, r.min, r.max);
                for (const r of ORT_GEOLOGIE) if (t[r.id] !== undefined) w[r.id] = zahl(t, r.id, r.min, r.max);
                if (t.gross !== undefined) w.gross = grossNormal(t.gross, nein);
                return w;
            }
            if (t.art === "insel")
                return {
                    art: "insel",
                    x: zahl(t, "x", -1e5, 1e5),
                    z: zahl(t, "z", -1e5, 1e5),
                    r: zahl(t, "r", 10, 5000),
                    plateau: zahl(t, "plateau", -100, 200),
                    kuppel: zahl(t, "kuppel", 0, 0.05),
                    schelf: zahl(t, "schelf", 1, 1000),
                    grund: zahl(t, "grund", -120, 0),
                };
            if (t.art === "rampe") {
                const w = zahl(t, "winkel", 1, 60) * RAD;
                const a = zahl(t, "richtung", -360, 360) * RAD;
                const lauf = zahl(t, "lauf", 1, 500);
                return {
                    art: "rampe",
                    x: zahl(t, "x", -1e5, 1e5),
                    z: zahl(t, "z", -1e5, 1e5),
                    ux: Math.sin(a),
                    uz: Math.cos(a),
                    breite: zahl(t, "breite", 1, 500),
                    krone: zahl(t, "krone", 0, 500),
                    hoehe: lauf * Math.tan(w),
                    tanW: Math.tan(w),
                    tanB: Math.tan(zahl(t, "boeschung", 10, 80) * RAD),
                };
            }
            if (t.art === "bucht") {
                const x0 = zahl(t, "x0", -1e5, 1e5);
                const z0 = zahl(t, "z0", -1e5, 1e5);
                const ex = zahl(t, "x1", -1e5, 1e5) - x0;
                const ez = zahl(t, "z1", -1e5, 1e5) - z0;
                const len = Math.hypot(ex, ez);
                if (!(len >= 1)) nein("bucht: A und B fallen zusammen");
                const kolk = Math.min(len, zahl(t, "kolkLage", 0, 1e5)) / len;
                return {
                    art: "bucht",
                    x0,
                    z0,
                    ex,
                    ez,
                    len,
                    len2: ex * ex + ez * ez,
                    sohle: zahl(t, "sohle", 4, 500),
                    grund: zahl(t, "grund", -100, 50),
                    tanU: Math.tan(zahl(t, "ufer", 5, 60) * RAD),
                    furtLage: Math.min(len, zahl(t, "furtLage", 0, 1e5)),
                    furtBreite: zahl(t, "furtBreite", 0, 100),
                    furtKrone: zahl(t, "furtKrone", -50, 50),
                    tanF: Math.tan(zahl(t, "furtFlanke", 5, 60) * RAD),
                    kolkX: x0 + ex * kolk,
                    kolkZ: z0 + ez * kolk,
                    kolkR: zahl(t, "kolkR", 1, 100),
                    kolkTiefe: zahl(t, "kolkTiefe", 0, 30),
                };
            }
            if (t.art === "rinne") {
                // DIE KLAMM (werk-ufer): ein Bach mit Gefälle zwischen steilen Wänden — der Ort, an dem ein Damm staut (die
                // Aue der Wildnis ist flach, ein Damm wird dort umflossen). `einzug` (km²) gibt dem Bach seine Breite (`flussBreite`).
                const x0 = zahl(t, "x0", -1e5, 1e5);
                const z0 = zahl(t, "z0", -1e5, 1e5);
                const ex = zahl(t, "x1", -1e5, 1e5) - x0;
                const ez = zahl(t, "z1", -1e5, 1e5) - z0;
                const len = Math.hypot(ex, ez);
                if (!(len >= 1)) nein("rinne: A und B fallen zusammen");
                const quelle = zahl(t, "quelle", -100, 200);
                const muendung = zahl(t, "muendung", -100, 200);
                if (!(muendung < quelle)) nein("rinne: die Sohle fällt nicht von der Quelle zur Mündung");
                return {
                    art: "rinne",
                    x0,
                    z0,
                    ex,
                    ez,
                    len,
                    len2: ex * ex + ez * ez,
                    sohle: zahl(t, "sohle", 2, 200),
                    tanU: Math.tan(zahl(t, "ufer", 5, 80) * RAD),
                    quelle,
                    muendung,
                    einzug: zahl(t, "einzug", 0.01, 1000),
                };
            }
            if (t.art === "bahn") return bahnNormal(t, zahl, nein, RAD);
            return nein(`unbekannte Term-Art „${t.art}"`);
        });
    }

    // ══ DIE BAHN (w11-fahrzeug, 04.11.) — die Rennstrecke als Term des Erbguts: die Prüfbühne der Fahrphysik (Kurven verschiedener
    // Radien, Überhöhung, Kuppe, Sprung mit Landung) aus DEMSELBEN Gesetz, das jede Welt trägt (kein Sonder-Gelände; der
    // Prüfplatz hängt sie in sein Ort-Gesetz). Roh: { art: "bahn", x, z, richtung (°, die Fahrt beim Start), breite, boeschung (°),
    // hoehe (m über der Basis), uebergang (m: die Überhöhung läuft über diese Länge ein und aus), stuecke: [{ gerade: m } |
    // { bogen: R, winkel: ° (+ links), ueberhoehung: ° }], profil: [{ art: "kuppe", s, laenge, hoehe } | { art: "sprung", s, anlauf,
    // winkel, luecke, tisch, landeWinkel, tempo }] }. Die Fahrt läuft wie der Bug eines Wagens (cos φ, −sin φ), links (−sin φ,
    // −cos φ); die Überhöhung kippt die Fahrbahn um die Linie. Die Normalform rechnet die Mittellinie EINMAL
    // (je `ds` ein Punkt: X, Z, PHI, KAPPA, BANK, Y, VZIEL — das Tempo, das die Bühne am Kicker verlangt) und ein Gitter der Punkte;
    // die Linie ist zugleich der Vertrag des Fahrers (vehicle-core `fahrerLinie`, `pruefFahrt`). Eine geschlossene Bahn schließt
    // (≤ 2 m, ≤ 2°), sonst fällt sie laut.
    function bahnNormal(t, zahl, nein, RAD) {
        const ds = 1;
        const breite = zahl(t, "breite", 4, 40),
            hoehe = zahl(t, "hoehe", -100, 200),
            tanB = Math.tan(zahl(t, "boeschung", 10, 60) * RAD),
            uebergang = zahl(t, "uebergang", 0, 100);
        if (!Array.isArray(t.stuecke) || t.stuecke.length < 1 || t.stuecke.length > 64) nein("bahn: 1–64 Stücke");
        const X = [],
            Z = [],
            PHI = [],
            KAPPA = [],
            ZIEL_BANK = [],
            stuecke = [];
        let x = zahl(t, "x", -1e5, 1e5),
            z = zahl(t, "z", -1e5, 1e5),
            phi = zahl(t, "richtung", -360, 360) * RAD;
        const x0 = x,
            z0 = z,
            phi0 = phi;
        for (const st of t.stuecke) {
            const bogen = st && st.bogen != null;
            const R = bogen ? zahl(st, "bogen", 5, 2000) : Infinity,
                w = bogen ? zahl(st, "winkel", -360, 360) * RAD : 0,
                len = bogen ? R * Math.abs(w) : zahl(st, "gerade", 1, 5000),
                kappa = bogen ? Math.sign(w) / R : 0,
                bank = bogen && st.ueberhoehung != null ? Math.sign(w) * zahl(st, "ueberhoehung", 0, 30) * RAD : 0,
                n = Math.max(1, Math.round(len / ds)),
                d = len / n;
            stuecke.push({ i0: X.length, i1: X.length + n, R, bank });
            for (let i = 0; i < n; i++) {
                X.push(x);
                Z.push(z);
                PHI.push(phi);
                KAPPA.push(kappa);
                ZIEL_BANK.push(bank);
                const pm = phi + (kappa * d) / 2;
                x += Math.cos(pm) * d;
                z -= Math.sin(pm) * d;
                phi += kappa * d;
            }
        }
        const N = X.length,
            geschlossen = t.geschlossen !== false;
        if (geschlossen) {
            const dw = Math.abs(((phi - phi0) / (2 * Math.PI)) % 1);
            if (Math.hypot(x - x0, z - z0) > 2 || Math.min(dw, 1 - dw) * 360 > 2)
                nein(`bahn: sie schließt nicht (${Math.hypot(x - x0, z - z0).toFixed(1)} m vom Start)`);
        }
        // die Überhöhung läuft über `uebergang` ein und aus: zweimal das gleitende Mittel über die halbe Länge (auf der
        // geschlossenen Bahn rundum) — die Kipp-Rate ist stetig, die Kante steigt ohne Knick
        const hw = Math.max(0, Math.round(uebergang / ds / 4));
        const mittel = (A) => {
            const B = new Float64Array(N);
            for (let i = 0; i < N; i++) {
                let sum = 0;
                for (let j = i - hw; j <= i + hw; j++) sum += A[geschlossen ? ((j % N) + N) % N : Math.max(0, Math.min(N - 1, j))];
                B[i] = sum / (2 * hw + 1);
            }
            return B;
        };
        const BANK = mittel(mittel(ZIEL_BANK));
        // das Profil längs der Linie (über der Basis): die Kuppe (Kosinus-Welle) und der Sprung (Kicker · Lücke · Tisch · Landung)
        const Y = new Float64Array(N).fill(hoehe),
            VZIEL = new Float64Array(N).fill(Infinity);
        for (const e of Array.isArray(t.profil) ? t.profil : []) {
            const s0 = zahl(e, "s", 0, N * ds);
            if (e.art === "kuppe") {
                const l = zahl(e, "laenge", 2, 500),
                    hk = zahl(e, "hoehe", -20, 20);
                for (let i = 0; i < N; i++) {
                    const u = (i * ds - s0) / l;
                    if (Math.abs(u) < 0.5) Y[i] += hk * 0.5 * (1 + Math.cos(2 * Math.PI * u));
                }
            } else if (e.art === "sprung") {
                const anlauf = zahl(e, "anlauf", 1, 100),
                    tanW = Math.tan(zahl(e, "winkel", 1, 45) * RAD),
                    luecke = zahl(e, "luecke", 0, 100),
                    tisch = zahl(e, "tisch", 0, 200),
                    tanL = Math.tan(zahl(e, "landeWinkel", 2, 45) * RAD),
                    tempo = zahl(e, "tempo", 1, 100),
                    hk = anlauf * tanW,
                    s1 = s0 + anlauf, // die Kante des Kickers
                    s2 = s1 + luecke, // der Fuß der Tisch-Front (35°)
                    s3 = s2 + hk / Math.tan(35 * RAD) + tisch; // das Ende des Tischs
                for (let i = 0; i < N; i++) {
                    const s = i * ds;
                    let y = 0;
                    if (s >= s0 && s <= s1) y = (s - s0) * tanW;
                    else if (s >= s2 && s <= s3) y = Math.min(hk, (s - s2) * Math.tan(35 * RAD));
                    else if (s > s3) {
                        // die Landung rundet den Knick des Tischs mit dem Vertikal-Radius 80 m aus (v²/R < g bis 28 m/s)
                        const d = s - s3,
                            dT = tanL * 80;
                        y = Math.max(0, d <= dT ? hk - (d * d) / 160 : hk - (dT * dT) / 160 - (d - dT) * tanL);
                    }
                    Y[i] += y;
                    if (s >= s0 - 40 && s <= s1) VZIEL[i] = tempo; // die Anfahrt hält das Tempo der Bühne
                }
            } else nein(`bahn: unbekanntes Profil „${e.art}"`);
        }
        // das Gitter: je Zelle die Punkte, deren Einfluss (Bahn + Böschung bis zur größten Höhe) sie berührt
        let relief = 0;
        for (let i = 0; i < N; i++) relief = Math.max(relief, Math.abs(Y[i]) + breite * Math.abs(Math.tan(BANK[i])) + 1);
        const reich = breite / 2 + relief / tanB + 1,
            zelle = 16,
            gitter = new Map();
        for (let i = 0; i < N; i++)
            for (let gx = Math.floor((X[i] - reich) / zelle); gx <= Math.floor((X[i] + reich) / zelle); gx++)
                for (let gz = Math.floor((Z[i] - reich) / zelle); gz <= Math.floor((Z[i] + reich) / zelle); gz++) {
                    const k = gx * 131071 + gz;
                    (gitter.get(k) || gitter.set(k, []).get(k)).push(i);
                }
        return { art: "bahn", ds, N, X: Float64Array.from(X), Z: Float64Array.from(Z), PHI: Float64Array.from(PHI), KAPPA: Float64Array.from(KAPPA), BANK, Y, VZIEL, stuecke, geschlossen, breite, halb: breite / 2, tanB, reich, zelle, gitter };
    }
    // Der Ort auf der Bahn: der nächste Punkt der Linie `i` (−1: außer Reichweite), der Abstand quer `q` (links +) und die Höhe
    // der Fahrbahn an (x, z) über der Basis `y` (die Überhöhung kippt die Fahrbahn um die Linie: die Außenkante hebt sich, die
    // Innenkante senkt sich). Leser: `bahnY`, der Fahrer, die Garage.
    function bahnAm(t, x, z, ab) {
        let best = -1,
            d2 = t.reich * t.reich;
        const pruef = (i) => {
            const dx = x - t.X[i],
                dz = z - t.Z[i],
                e = dx * dx + dz * dz;
            if (e < d2) (d2 = e), (best = i);
        };
        if (ab >= 0) for (let k = -8; k <= 40; k++) pruef((((ab + k) % t.N) + t.N) % t.N);
        else for (const i of t.gitter.get(Math.floor(x / t.zelle) * 131071 + Math.floor(z / t.zelle)) || []) pruef(i);
        if (best < 0) return null;
        const c = Math.cos(t.PHI[best]),
            sn = Math.sin(t.PHI[best]),
            dx = x - t.X[best],
            dz = z - t.Z[best],
            a = dx * c - dz * sn, // längs
            q = -dx * sn - dz * c, // quer, links +
            j = a >= 0 ? (best + 1) % t.N : (best - 1 + t.N) % t.N,
            yc = t.Y[best] + (t.Y[j] - t.Y[best]) * Math.min(1, Math.abs(a) / t.ds);
        return { i: best, q, a, y: yc - Math.max(-t.halb, Math.min(t.halb, q)) * Math.tan(t.BANK[best]) };
    }
    function bahnY(t, h, x, z, base) {
        const b = bahnAm(t, x, z, -1);
        if (!b) return h;
        const ye = base + b.y,
            d = Math.abs(b.q) - t.halb;
        if (d <= 0) return ye;
        const lim = d * t.tanB;
        return ye + Math.max(-lim, Math.min(lim, h - ye));
    }

    // ══ DER GROSS-TERM (Entscheid 28.11., Karte 2 planet.geologie.platten#1 + gebirge#1) — die Planeten-Höhe in der lokalen Welt ══
    // Ein Ort trägt das Feld der Planeten-Höhe um seine Mitte (planet-core `planetGrossFeld`: Gitter n × n zu `schrittM`, die Mitte in
    // der Mitte, Spiel-Meter der Stauchung, gegen die Mitte), einmal bei der Geburt geschrieben, im Wildnis-Term (`gross`). Die Großform
    // legt es auf die Grundhöhe K (der Lauf der Ebene 0 und ihre Senken folgen ihm) und die Sohle der Ebene 0 steigt mindestens, was der
    // Planet steigt (`knotenSohle`) — der Gürtel hebt das Land, die Flüsse schneiden es, sein Gefälle bleibt.
    // DAS FENSTER (die Naht des lokalen Rahmens, kein Rückfall): innerhalb `innenM` ist der Term exakt 0, über `rampeM` wächst er C¹
    // (glatt) auf den vollen Term. Der Rahmen eines Orts ist seine Ankunft: innen 0, die Rampe 20 km — die Ankunft und die Posen der
    // Stationen (±500 m: das Gewicht 0,2 %) stehen auf dem Gelände des Orts, die Region trägt den Planeten. Die Heimat trägt das Feld
    // heute nicht (offen: der Planet-Faden an ihrer Ankunft); ihr Fenster ist gemessen — die Messorte liegen bis 10,8 km um die Mitte
    // (spec/profiband: stadt-voll −215,7/10 555,3), das Fluss-Netz trägt eine Änderung gut 20 km nach innen (ein Term ab 20 km ändert die
    // Höhe der Heimat ±9 km, ab 30 km nicht: SHA fc654324, ±13 km 880de67c bei ±500 m Amplitude gleich) — innen 30 km.
    // DER RAND DES FELDS: das Gitter reicht ±(n−1)/2·schrittM (±128 km); dahinter liest das Feld seine Randzeile — die Reise ist der Weg
    // über die Kugel, nicht das Laufen über den Rand der Lage.
    const GROSS_FENSTER = Object.freeze({ innenM: 0, rampeM: 20000 });
    function grossNormal(g, nein) {
        if (!g || typeof g !== "object") nein("wildnis.gross ist kein Objekt");
        const n = g.n;
        if (!Number.isInteger(n) || n < 5 || n > 257 || n % 2 !== 1) nein(`wildnis.gross.n ${n} (ungerade, 5–257)`);
        if (!(g.schrittM >= 100 && g.schrittM <= 100000)) nein(`wildnis.gross.schrittM ${g.schrittM} (100–100 000 m)`);
        if (!Array.isArray(g.h) || g.h.length !== n * n) nein(`wildnis.gross.h trägt ${g.h && g.h.length} Werte, nicht ${n * n}`);
        let id = 2166136261;
        for (const v of g.h) {
            if (typeof v !== "number" || !Number.isFinite(v) || Math.abs(v) > 5000) nein(`wildnis.gross.h ${v} (|h| ≤ 5 000 m)`);
            const q = Math.round(v * 100);
            id = Math.imul(id ^ (q & 0xffff), 16777619) >>> 0;
            id = Math.imul(id ^ ((q >>> 16) & 0xffff), 16777619) >>> 0;
        }
        return Object.freeze({ n, schrittM: g.schrittM, h: Float64Array.from(g.h), id: n + ":" + g.schrittM + ":" + id.toString(36) });
    }
    // Der Term an (x, z): das Fenster mal Catmull-Rom über das Gitter (C¹ längs jeder Achse) — Leser: `grossform`.
    function grossTerm(G, x, z) {
        const r = Math.sqrt(x * x + z * z);
        if (r <= GROSS_FENSTER.innenM) return 0;   // die Ankunft selbst (r = 0): das Gewicht ist 0
        const w = glatt(GROSS_FENSTER.innenM, GROSS_FENSTER.innenM + GROSS_FENSTER.rampeM, r);
        const n = G.n;
        const m = (n - 1) / 2;
        const u = Math.min(n - 1, Math.max(0, x / G.schrittM + m));
        const v = Math.min(n - 1, Math.max(0, z / G.schrittM + m));
        const i = Math.min(n - 2, Math.floor(u));
        const j = Math.min(n - 2, Math.floor(v));
        const fu = u - i;
        const fv = v - j;
        const H = G.h;
        const i0 = i > 0 ? i - 1 : 0, i3 = i + 2 < n ? i + 2 : n - 1;   // die Ränder geklemmt
        const r0 = (j > 0 ? j - 1 : 0) * n, r1 = j * n, r2 = (j + 1) * n, r3 = (j + 2 < n ? j + 2 : n - 1) * n;
        return w * grossCr(
            grossCr(H[r0 + i0], H[r0 + i], H[r0 + i + 1], H[r0 + i3], fu),
            grossCr(H[r1 + i0], H[r1 + i], H[r1 + i + 1], H[r1 + i3], fu),
            grossCr(H[r2 + i0], H[r2 + i], H[r2 + i + 1], H[r2 + i3], fu),
            grossCr(H[r3 + i0], H[r3 + i], H[r3 + i + 1], H[r3 + i3], fu),
            fv,
        );
    }
    function grossCr(a, b, c, d, t) {
        return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
    }

    // ══ DIE LANDFORM (K16) — der Wildnis-Term als Gesetz: Großform als Daten, das Flussnetz zuerst, das Schicht-Gesetz ══
    //
    // T1 GROSSFORM (Minecraft-1.18-Prinzip): drei glatte Felder — Kontinentalität C (λ ≈ 9 km), Erosion E (λ ≈ 3 km),
    //    Stil (λ ≈ 5 km) — laufen durch monotone Splines zu OFFSET (die Grundhöhe) und RELIEF (die Höhe der Hüllfläche
    //    über dem Talgrund). Die Hülle `E` ist glatt: Grate und Gipfel entstehen, wo sich die Talflanken treffen.
    // T2 FLUSSNETZ ZUERST (Dendry-/Génevaux-Prinzip, je Knoten memoisiert): drei Ebenen (1600 · 400 · 100 m). Ein Knoten
    //    der Ebene 0 fließt zum tiefsten Nachbarn der Grundhöhe K oder ist eine Senke (Meer oder benannter See); ein Knoten
    //    der Ebene k fließt zum tiefsten Nachbarn auf der Fläche der Ebene k−1 oder mündet ins Netz darüber. Die Sohle
    //    fällt monoton und folgt dem Stream-Power-Gesetz S = ks·A^−θ (A = Einzugsgebiet aus der Zahl der Oberlieger),
    //    das Querprofil ist z = Sohle + (Hülle − Sohle)·(1 − (1 − u^b)²) mit ebener Aue (b fluvial 1,3 … Trog 2).
    //    Die Fläche der Ebene k ist das Minimum der Talprofile über der Fläche k−1: ein Minimum erfindet keine Senke,
    //    die Sohlen fallen bis ins Meer oder in einen benannten See — die Welt entwässert.
    // T3 RINNEN UND GRATE: die Ebene 2 (100 m) ist das Rinnen-Netz; das Detail ist hang-begrenzt (Amplitude < halber
    //    Hang × λ/2π) und null in Rinne und Aue — es kehrt nie ein Gefälle um. (Der Erosions-Filter nach runevision
    //    fiel in der Wahl: seine Rinnen enden am Hang, ohne Abfluss-Garantie.)
    // T5 SCHICHT-GESETZ (Tafelland, Stil-Feld): das Talprofil wird die Treppe Pediment (0,5–7°) → Schutthang (Ruhewinkel
    //    33–37°) → Kliff (≥ 60°) → Bank, Schicht um Schicht bis zur Hülle — der Tafelberg ist ein Tal durch Schichten.
    //
    // Die Regler des Gelände-Studios sind genau die Parameter unten (`LANDFORM_REGLER`); die Welt trägt sie im Erbgut
    // (`{ art: "wildnis", …Regler }`, geklemmt in `erbgutNormal`) — EIN Gesetz für Studio und Welt.
    const LANDFORM_REGLER = Object.freeze([
        // KONTINENT
        { id: "land", gruppe: "kontinent", einheit: "1", min: -0.6, max: 0.9, step: 0.05, def: 0.35, law: "C-Versatz: Land-Anteil" },
        { id: "kontinentLambda", gruppe: "kontinent", einheit: "m", min: 3000, max: 24000, step: 500, def: 9000, law: "Wellenlänge der Kontinentalität" },
        { id: "hoehe", gruppe: "kontinent", einheit: "1", min: 0.2, max: 1.6, step: 0.05, def: 1, law: "Relief-Skala der Hülle" },
        { id: "rauhLambda", gruppe: "kontinent", einheit: "m", min: 1200, max: 9000, step: 100, def: 3200, law: "Wellenlänge des Erosions-Felds (Gebirge ↔ Ebene)" },
        // DAS STREICHEN (Karte 2 planet.geologie.platten#1): der Tensor der Streckung längs des Gebirgs-Streichens, m·(cos 2θ, sin 2θ),
        // θ gegen +x (Ost) nach +z (Süd) — axial, darum der doppelte Winkel; als Paar addiert sich das Δ des Orts linear und reist
        // ohne Sprung bei 0°/180°. 0 = isotrop (die Heimat). Die Großform liest ihn (`grossform`), planetOrt setzt ihn.
        { id: "streichC", gruppe: "kontinent", einheit: "1", min: -3, max: 3, step: 0.05, def: 0, law: "Streichen: Streckung m × cos 2θ" },
        { id: "streichS", gruppe: "kontinent", einheit: "1", min: -3, max: 3, step: 0.05, def: 0, law: "Streichen: Streckung m × sin 2θ" },
        // TÄLER
        { id: "netzDichte", gruppe: "taeler", einheit: "1", min: 0.6, max: 1.8, step: 0.05, def: 1, law: "Knotendichte des Flussnetzes (Ebene 0: 1600 m / Dichte)" },
        { id: "talForm", gruppe: "taeler", einheit: "1", min: 1, max: 2.2, step: 0.05, def: 1.3, law: "Querprofil-Exponent b (V 1 … Trog 2)" },
        { id: "trog", gruppe: "taeler", einheit: "1", min: 0, max: 1, step: 0.05, def: 0.7, law: "Trog-Anteil im Hochgebirge (b → 2)" },
        { id: "aue", gruppe: "taeler", einheit: "1", min: 0, max: 3, step: 0.05, def: 1, law: "Auen-Breite (∝ A^0,4)" },
        { id: "ks", gruppe: "taeler", einheit: "m^0,9", min: 1, max: 20, step: 0.5, def: 6, law: "Steilheits-Index ks (S = ks·A^−θ)" },
        { id: "theta", gruppe: "taeler", einheit: "1", min: 0.3, max: 0.7, step: 0.01, def: 0.45, law: "Flint-Konkavität θ" },
        // KLIFFS
        { id: "tafel", gruppe: "kliffs", einheit: "1", min: 0, max: 1, step: 0.05, def: 0.5, law: "Tafelland-Anteil (Stil-Feld)" },
        { id: "kliffWinkel", gruppe: "kliffs", einheit: "°", min: 60, max: 85, step: 1, def: 74, law: "Kliff der harten Schicht" },
        { id: "schuttWinkel", gruppe: "kliffs", einheit: "°", min: 30, max: 38, step: 0.5, def: 35, law: "Ruhewinkel des Schutthangs" },
        { id: "pedimentWinkel", gruppe: "kliffs", einheit: "°", min: 0.5, max: 7, step: 0.5, def: 2.5, law: "Neigung des Pediments" },
        { id: "schichtDicke", gruppe: "kliffs", einheit: "m", min: 8, max: 60, step: 1, def: 26, law: "Mächtigkeit einer Schicht" },
        { id: "hartAnteil", gruppe: "kliffs", einheit: "1", min: 0.3, max: 0.7, step: 0.05, def: 0.55, law: "Anteil der harten (kliffbildenden) Lage" },
        // RAUHEIT
        { id: "rinnen", gruppe: "rauheit", einheit: "1", min: 0, max: 1.5, step: 0.05, def: 1, law: "Rinnen-Netz (Ebene 2) — Einschnitt" },
        { id: "detail", gruppe: "rauheit", einheit: "1", min: 0, max: 1, step: 0.05, def: 0.6, law: "hang-begrenztes Detail" },
    ]);
    // DIE GEOLOGIE DES ORTS im Wildnis-Term (Karte 2 planet.geologie.gebirge#1) — Felder, die der Fels-Stoff liest und keine Landform:
    // die Faltung der Bänke (0 = flach lagernd wie die Heimat und das Kraton, 1 = die Schenkel fallen bis `FALTUNG.grad`). Kein Regler
    // des Gelände-Studios: sie ändert keine Höhe, und ihre Farbe trägt nur ein Fuß ≤ 4 m (am Fuß 1 m |Δ| 0,018 je Kanal, ab 4 m 0) —
    // die Karte des Studios (30 m) sähe sie nie (gate:gelaende-studio „TOT“). planetOrt setzt sie aus der Gebirgs-Stärke, `ortErbgut`
    // trägt sie, `erbgutNormal` klemmt sie, `felsGeologie` liest sie.
    const ORT_GEOLOGIE = Object.freeze([
        { id: "faltung", min: 0, max: 1, def: 0, law: "Faltung der Bänke (Schenkel bis 60°)" },
        // der Fels der Lagerstätte (C26): 0 keine · 1 Eisenhut über Sulfid · 2 Glimmerschiefer mit Quarz-Boudins · 3 gebänderte Eisen-Lage · 4 Chromitit-Schliere (`felsLagerStoff`)
        { id: "lager", min: 0, max: 7, def: 0, law: "Fels der Lagerstätte aus der Genese des Orts (planet-core planetLagerstaette)" },
    ]);
    // Die Spline-Stützpunkte der Großform (monoton, Fritsch–Carlson): C → OFFSET m über der Basis (der Meeresspiegel liegt
    // bei Basis − 3), E → RELIEF m (E tief = Gebirge).
    const OFFSET_KNOTEN = Object.freeze([
        [-1, -48],
        [-0.55, -26],
        [-0.32, -8],
        [-0.2, 0],
        [0, 5],
        [0.3, 14],
        [0.6, 34],
        [1, 62],
    ]);
    const RELIEF_KNOTEN = Object.freeze([
        [-1, 175],
        [-0.55, 140],
        [-0.25, 82],
        [0, 40],
        [0.25, 16],
        [0.55, 5],
        [1, 2],
    ]);
    const NETZ_KANTE = Object.freeze([1600, 400, 100]);
    const AUE_QUER = 0.006;

    function splineTafel(knoten) {
        const n = knoten.length;
        const xs = knoten.map((k) => k[0]);
        const ys = knoten.map((k) => k[1]);
        const d = [];
        for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
        const m = new Array(n);
        m[0] = d[0];
        m[n - 1] = d[n - 2];
        for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
        for (let i = 0; i < n - 1; i++) {
            if (d[i] === 0) {
                m[i] = 0;
                m[i + 1] = 0;
                continue;
            }
            const a = m[i] / d[i];
            const b = m[i + 1] / d[i];
            const s = a * a + b * b;
            if (s > 9) {
                const t = 3 / Math.sqrt(s);
                m[i] = t * a * d[i];
                m[i + 1] = t * b * d[i];
            }
        }
        return { xs, ys, m };
    }
    function spline(T, x) {
        const xs = T.xs;
        const n = xs.length;
        if (x <= xs[0]) return T.ys[0];
        if (x >= xs[n - 1]) return T.ys[n - 1];
        let i = 0;
        while (x > xs[i + 1]) i++;
        const h = xs[i + 1] - xs[i];
        const t = (x - xs[i]) / h;
        const t2 = t * t;
        const t3 = t2 * t;
        return (
            (2 * t3 - 3 * t2 + 1) * T.ys[i] +
            (t3 - 2 * t2 + t) * h * T.m[i] +
            (-2 * t3 + 3 * t2) * T.ys[i + 1] +
            (t3 - t2) * h * T.m[i + 1]
        );
    }
    const OFFSET_SPLINE = splineTafel(OFFSET_KNOTEN);
    const RELIEF_SPLINE = splineTafel(RELIEF_KNOTEN);

    // DER ZUFALL AM ORT liegt im Samen-Kern (E1): der Text-Hash ist `samenHash` (FNV-1a, bis hier byte-gleich als `saatHash` hier),
    // der Gitter-Zufall die Art `samenOrt.gitter` — gelesen je Ruf am globalen Namen; fehlt der Kern, bricht der Ruf beim Namen.
    function samenKern() {
        const S = root.__samenCore;
        if (!S || !S.samenOrt) throw new Error("gelaende-core: der Samen-Kern fehlt (samen-core.js lädt vor gelaende-core.js)");
        return S;
    }
    function saatHash(s) {
        return samenKern().samenHash(s);
    }
    function zufall(sh, i, j, k) {
        return samenKern().samenOrt.gitter(sh, i, j, k);
    }
    const glatt = (a, b, v) => {
        let t = (v - a) / (b - a);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        return t * t * (3 - 2 * t);
    };

    // Die Regler der Welt: die Normalform des Wildnis-Terms trägt sie (fehlt einer: sein def).
    function landformRegler(L) {
        const t0 = L.erbgut && L.erbgut.terme && L.erbgut.terme[0];
        const P = {};
        for (const r of LANDFORM_REGLER) P[r.id] = t0 && typeof t0[r.id] === "number" ? t0[r.id] : r.def;
        return P;
    }

    // DAS NETZ einer Welt (je Saat, Regler, Basis und Wasserspiegel): die memoisierten Knoten und Zellen-Listen. Reine
    // Ableitung — jeder Wert ist eine Funktion von (Saat, Regler, Ebene, Zelle), nie von der Reihenfolge der Fragen.
    const NETZE = new Map();
    // DAS GEDÄCHTNIS DES VERLASSENEN ORTS FÄLLT MIT DEM SPRUNG (B21; DENKWEISE Satz 8, Tarr 2016 hashlru: ein Gedächtnis hält ≤ 2 × max):
    // die Knoten, Zellen, Talgründe und Wege jedes Netzes sind ein GEDÄCHTNIS der reinen Funktion (Saat, Regler, Ebene, Zelle) — sie
    // fallen GANZ (der Fluss vergleicht Knoten an ihrer Identität: nie ein halbes Gedächtnis), wenn der Spieler springt (`netzLassen`,
    // an der Grenze der Reihe jedes Fadens) oder ein Ort mehr als `NETZ_DECKEL` Knoten hält (`netzDecke`). Bis hier hielt jeder Faden
    // die Knoten jedes besuchten Orts: nach drei Reisen fern 3,4 ×, feld 3,5 ×, die Bildzeit daheim 35,4 → 54,4 ms.
    const NETZ_DECKEL = 300000;
    let netzZahl = 0; // die Knoten seit dem letzten Fallen (O(1) je Bau)
    let netzAlter = 0; // wie oft das Gedächtnis fiel (der Schlüssel der Mündungen trägt es)
    function netzLassen() {
        const vor = netzZahl;
        for (const N of NETZE.values()) {
            N.knoten = [new Map(), new Map(), new Map()];
            N.profilBau = [0, 0, 0];
            N.zellen = [new Map(), new Map(), new Map()];
            N.zLetzt = [{ ci: NaN, cj: NaN, z: null }, { ci: NaN, cj: NaN, z: null }, { ci: NaN, cj: NaN, z: null }];
            N.tal = { M: new Map(), ci: NaN, cj: NaN, a: null };
            N.talWege = null;
            N.erneuert = (N.erneuert || 0) + 1;
        }
        netzZahl = 0;
        netzAlter++;
        return vor;
    }
    // DER NERV DER DECKE (die Ratsche): ein Ort, der allein mehr Knoten hält als die Decke, schneidet sein eigenes Gedächtnis —
    // die Decke fiele mitten im Besuch, das Netz baute neu. → null still, sonst der Satz mit Wert und Schwelle.
    function netzDeckeHaelt(zahl, decke = NETZ_DECKEL) {
        return zahl > decke ? "gelaende-core netzDecke: ein Ort hielt " + zahl + " Knoten > Decke " + decke + " (NETZ_DECKEL) — das Gedächtnis fiel ohne Sprung" : null; // prettier-ignore
    }
    // An der Grenze der Reihe (kein Knoten in der Hand): über der Decke fällt das Gedächtnis → der Satz des Nervs oder null.
    function netzDecke() {
        if (netzZahl <= NETZ_DECKEL) return null;
        return netzDeckeHaelt(netzLassen());
    }
    // Der Heiß-Pfad (jede Spalte): die Lage merkt ihr Netz an der Identität ihrer Eingaben (Rausch-Strom, Erbgut-Normalform,
    // Basis, Wasser) — der Schlüssel-Text entsteht nur beim Wechsel.
    // Die zuletzt gefragte Lage steht vor der WeakMap (eine Welt fragt Spalte um Spalte dieselbe).
    const LAGE_NETZ = new WeakMap();
    let lageLetzt = null;
    function netzFuer(L) {
        const noise = L.noise;
        const erbgut = L.erbgut;
        let m = lageLetzt;
        // dieselbe Lage mit denselben rohen Feldern: dasselbe Netz, ohne Basis und Wasser neu zu rechnen
        if (m && m.L === L && m.noise === noise && m.erbgut === erbgut && m.bh === L.baseHeight && m.wh === L.waterLevel)
            return m.N;
        const base = L.baseHeight || 0;
        const wl = Number.isFinite(L.waterLevel) ? L.waterLevel : base + 4;
        m = LAGE_NETZ.get(L);
        if (!(m && m.noise === noise && m.erbgut === erbgut && m.base === base && m.wl === wl)) {
            m = { L, noise, erbgut, base, wl, bh: L.baseHeight, wh: L.waterLevel, N: netzNeu(L, base, wl) };
            LAGE_NETZ.set(L, m);
        }
        m.bh = L.baseHeight;
        m.wh = L.waterLevel;
        lageLetzt = m;
        return m.N;
    }
    function netzNeu(L, base, wl) {
        const P = landformRegler(L);
        let schl = L.seed + "|" + base + "|" + wl;
        for (const r of LANDFORM_REGLER) schl += "|" + P[r.id];
        const t0 = L.erbgut && L.erbgut.terme && L.erbgut.terme[0];
        const GR = t0 && t0.gross ? t0.gross : null;
        if (GR) schl += "|g" + GR.id;
        const da = NETZE.get(schl);
        if (da && da.noise === L.noise) return da;
        if (NETZE.size >= 6) NETZE.delete(NETZE.keys().next().value);
        const N = {
            P,
            noise: L.noise,
            sh: saatHash(String(L.seed) + ":netz"),
            base,
            wl,
            S: NETZ_KANTE.map((s) => s / P.netzDichte),
            ebenen: P.rinnen > 0 ? 3 : 2,
            knoten: [new Map(), new Map(), new Map()],
            profilBau: [0, 0, 0], // gebaute Talprofile je Ebene (`segment`: eins je Knoten)
            zellen: [new Map(), new Map(), new Map()],
            // die zuletzt gefragte Zelle je Ebene (der Bau tastet Spalte um Spalte durch dieselbe Zelle) und der Talgrund je
            // Zelle der Ebene 0 (`talZelle`)
            zLetzt: [{ ci: NaN, cj: NaN, z: null }, { ci: NaN, cj: NaN, z: null }, { ci: NaN, cj: NaN, z: null }],
            tal: { M: new Map(), ci: NaN, cj: NaN, a: null },
            tp: Math.tan((P.pedimentWinkel * Math.PI) / 180),
            ts: Math.tan((P.schuttWinkel * Math.PI) / 180),
            tc: Math.tan((P.kliffWinkel * Math.PI) / 180),
            schicht: null, // die Schicht-Periode (`schichtMass`), einmal je Netz
            gross: GR, // der Groß-Term des Orts (`grossTerm`), null in der Heimat
        };
        NETZE.set(schl, N);
        return N;
    }

    // Die Großform einer Lage (der Namensraum-Leser `grossform(L, x, z)`).
    const grossformAus = (L, x, z) => grossform(netzFuer(L), x, z);
    // T1 — die Großform an (x, z): Grundhöhe K (sie lenkt das Netz der Ebene 0 und setzt Meer und Seen), Relief (die Hülle
    // über dem Talgrund), Hebung U (der Steilheits-Index der Flüsse: ks = ks₀·U), Stil (Tafelland), Trog-Gewicht.
    function grossform(N, x, z) {
        const n = N.noise;
        const P = N.P;
        const wx = x + warpX(n, x, z);
        const wz = z + warpZ(n, x, z);
        const lc = 1 / P.kontinentLambda;
        const c =
            (n.noise2D(wx * lc + 7.2, wz * lc + 3.8) + 0.45 * n.noise2D(wx * lc * 2.7 + 1.7, wz * lc * 2.7 - 6.1)) / 1.45 +
            P.land;
        const le = 1 / P.rauhLambda;
        // DAS STREICHEN (platten#1): das Relief-Feld wird längs der Richtung t um 1 + m gestreckt — p' = p − (1 − 1/(1+m))·(p·t)·t,
        // t·tᵀ aus dem Tensor (m + C, S; S, m − C)/2m, ohne Winkel-Funktion. Die Kämme liegen im Streichen des Gürtels (reale
        // Faltengürtel 100 × 100 km, Strukturtensor des Hochpass-Reliefs, Terrarium-Kacheln: Appalachen 2,5 · Jura 1,77 · Zagros
        // 1,5–1,72; Kristallin-Kerne isotrop: Alpen 1,05 · Himalaya 1,02 · Tian Shan 1,09). m = 0 rechnet nichts: dieselben Bytes.
        let ex = wx;
        let ez = wz;
        const sm = Math.hypot(P.streichC, P.streichS);
        if (sm > 0) {
            const q = (1 - 1 / (1 + sm)) / (2 * sm);
            ex = wx - q * ((sm + P.streichC) * wx + P.streichS * wz);
            ez = wz - q * (P.streichS * wx + (sm - P.streichC) * wz);
        }
        const e = (n.noise2D(ex * le + 33.1, ez * le + 71.7) + 0.4 * n.noise2D(ex * le * 2.3 - 5.3, ez * le * 2.3 + 9.9)) / 1.4;
        const off = spline(OFFSET_SPLINE, c);
        const kueste = glatt(-0.28, 0.12, c);
        const rel = spline(RELIEF_SPLINE, e) * P.hoehe * (0.15 + 0.85 * kueste);
        // Das Tafelland ist ein Ort, kein Schleier: scharfe Grenze (0,05 im Stil-Feld), volle Kraft ab 45 m Relief. Unter 18 m
        // und über 195 m Relief ist es null — dort fragt die Spalte das Stil-Feld nie (die Ebene zahlt kein Rauschen, das sie
        // nicht trägt; dieselbe Höhe bis aufs Bit, `gate:worker-dichte`).
        const reliefStil = glatt(18, 45, rel);
        const reliefDecke = 1 - glatt(160, 195, rel);
        const stil =
            reliefStil === 0 || reliefDecke === 0
                ? 0
                : glatt(
                      1 - P.tafel * 0.62,
                      1.05 - P.tafel * 0.62,
                      n.noise2D(wx * 0.000192 + 91.3, wz * 0.000192 + 5.9) * 0.5 + 0.5
                  ) *
                  reliefStil *
                  reliefDecke;
        // DER GROSS-TERM (oben): auf die Grundhöhe — der Lauf und die Senken der Ebene 0 folgen dem Planeten; ohne Feld dieselben Bytes
        const g = N.gross ? grossTerm(N.gross, x, z) : 0;
        return {
            off,
            rel,
            g,
            K: g === 0 ? N.base + off + 0.3 * rel : N.base + off + 0.3 * rel + g,
            U: 0.55 + rel / 240 + Math.max(0, off) / 160,
            stil,
            trog: glatt(95, 175, rel) * P.trog,
        };
    }

    function knoten(N, k, i, j) {
        const M = N.knoten[k];
        const key = i * 67108864 + j;
        let kn = M.get(key);
        if (kn) return kn;
        const S = N.S[k];
        kn = {
            k,
            i,
            j,
            x: (i + 0.15 + 0.7 * zufall(N.sh, i, j, 2 * k)) * S,
            z: (j + 0.15 + 0.7 * zufall(N.sh, i, j, 2 * k + 1)) * S,
            gf: null,
            hp: NaN,
            fluss: undefined, // der Unterlieger-Knoten, null = Mündung/Senke
            aus: null, // die Mündung ins Netz darüber { x, z, bed }
            senke: 0, // Ebene 0: 1 benannter See, 2 Meer
            A: 0,
            bed: NaN,
            seg: undefined, // das Talprofil des Knotens (`segment`), null = keins
        };
        M.set(key, kn);
        netzZahl++;
        return kn;
    }
    function knotenGf(N, kn) {
        if (!kn.gf) kn.gf = grossform(N, kn.x, kn.z);
        return kn.gf;
    }
    // Die Höhe, auf der ein Knoten seinen Unterlieger sucht: Ebene 0 die Grundhöhe K, Ebene k die Fläche der Ebene k−1.
    function knotenHp(N, kn) {
        if (kn.hp === kn.hp) return kn.hp;
        const gf = knotenGf(N, kn);
        if (kn.k === 0) kn.hp = gf.K;
        else {
            const mess = { steil: 0, nah: 1, hang: 0, aue: false };
            kn.hp = flaeche(N, kn.k - 1, kn.x, kn.z, gf, mess);
            kn.inAue = mess.aue;
        }
        return kn.hp;
    }
    function knotenFluss(N, kn) {
        if (kn.fluss !== undefined) return kn.fluss;
        const h = knotenHp(N, kn);
        // DIE AUE NIMMT IHR WASSER (K16, Mäander): ein Knoten der Ebene k ≥ 1 in der Aue der Ebene darunter mündet sofort in
        // ihren Fluss — sonst liefe er als zweiter Strom neben ihm durch dieselbe Aue (am geraden Netz deckungsgleich und
        // unsichtbar, mit Mäander zwei verflochtene Bahnen).
        if (kn.k > 0 && kn.inAue) {
            kn.fluss = null;
            kn.aus = muendung(N, kn.k - 1, kn.x, kn.z);
            return null;
        }
        let best = null;
        // DAS STEILSTE GEFÄLLE (D8, O'Callaghan & Mark 1984): das Wasser nimmt den Nachbarn mit dem größten Fall je Meter, nie
        // den bloß tiefsten — der tiefste zieht es auf die Diagonale (√2 weiter, mehr Fall), Ketten laufen parallel zum
        // Hauptlauf und münden einzeln seitlich: 20 Saaten R_b 5,55 → 4,88, N1/N2 ≈ 6,0 → 5,2 (Peckham 1995: R_B ≈ 4,6).
        let bs = 0;
        for (let dj = -1; dj <= 1; dj++)
            for (let di = -1; di <= 1; di++) {
                if (!di && !dj) continue;
                const m = knoten(N, kn.k, kn.i + di, kn.j + dj);
                const s = (knotenHp(N, m) - h) / Math.hypot(m.x - kn.x, m.z - kn.z);
                if (s < bs) {
                    bs = s;
                    best = m;
                }
            }
        kn.fluss = best;
        if (!best) {
            if (kn.k === 0) kn.senke = h < N.wl ? 2 : 1;
            else kn.aus = muendung(N, kn.k - 1, kn.x, kn.z);
        }
        return best;
    }
    // Die Oberlieger-Zahl (Einzugsgebiet in Knoten-Zellen): 1 + die Summe der Nachbarn, die hierher fließen.
    function knotenA(N, kn) {
        if (kn.A) return kn.A;
        kn.A = 1; // Zyklus-Wache (Fluss ist streng fallend — greift nie)
        let a = 1;
        for (let dj = -1; dj <= 1; dj++)
            for (let di = -1; di <= 1; di++) {
                if (!di && !dj) continue;
                const m = knoten(N, kn.k, kn.i + di, kn.j + dj);
                if (knotenFluss(N, m) === kn) a += knotenA(N, m);
            }
        kn.A = a;
        return a;
    }
    // Die Kennung eines Knotens (Ebene k, Zelle i, j) — eine Zahl, die das Kanal-Segment seines Glieds trägt (`KANAL_FELDER`).
    function knotenId(kn) {
        return (kn.i * 67108864 + kn.j) * 3 + kn.k;
    }
    // DER BRAND IM EINZUGSGEBIET (same.kopplung.stoerung#3): die verbrannten Flächen `flaechen` ([x, z, m²] — die Taten „brand“ des
    // Wirts, gewogen mit ihrer Asche) fließen über das Netz stromab: jede in den Knoten der Ebene 2, in dessen Zelle sie liegt,
    // dann den Unterliegern nach (`knotenFluss`), an der Mündung ins Glied der Ebene darüber (`aus.von`), bis zur Senke. Jeder
    // Knoten der Ebenen 0 und 1 (sie tragen die Flüsse, `flussLaeufe`) sammelt die Fläche über ihm; b = Fläche / Einzugsgebiet
    // (`knotenA`), höchstens 1 → Map(knotenId → b), null ohne Brand im Netz. Gerechnet je Änderung der Taten, nie je Bild. Der
    // Lauf mischt mit b die Faltung der Wiese mit der der Brandfläche (`ABFLUSS_CN`: die Kurvenzahl 95 der Brandfläche hoher
    // Schwere, USDA BAER, Washington Dam Safety 2015 — ihr Anfangsverlust 2,7 mm gegen 36,8 mm der Wiese: der gewöhnliche Regen,
    // den die Wiese hält, fließt von der Brandfläche ab). Die Erholung (die Asche der Sukzession, die Uhr des Wirts) liegt nach
    // Moody & Martin 2001 (Buffalo Creek, Colorado) bei etwa 3 Jahren, nach Morris & Moses 1987 bei 3–5 Jahren.
    function pegelBrand(L, flaechen) {
        const T = L.erbgut && L.erbgut.terme;
        if (!T || !T.length || T[0].art !== "wildnis" || !flaechen || !flaechen.length) return null;
        const N = netzFuer(L);
        const S2 = N.S[2];
        const je = new Map();
        for (const [x, z, a] of flaechen) {
            if (!(a > 0 && Number.isFinite(x + z))) continue;
            const kn = knoten(N, 2, Math.floor(x / S2), Math.floor(z / S2));
            je.set(kn, (je.get(kn) || 0) + a);
        }
        const A = new Map();
        for (const [kn0, a] of je) {
            let c = kn0;
            for (let g = 0; g < 4096 && c; g++) {
                if (c.k <= 1) A.set(c, (A.get(c) || 0) + a);
                const f = knotenFluss(N, c);
                if (f) c = f;
                else c = c.k > 0 && c.aus && c.aus.von ? c.aus.von : null;
            }
        }
        const aus = new Map();
        for (const [kn, a] of A) aus.set(knotenId(kn), Math.min(1, a / (knotenA(N, kn) * N.S[kn.k] * N.S[kn.k])));
        return aus.size ? aus : null;
    }
    // Die Sohle eines Knotens: dem Gelände folgen (Ebene k ≥ 1 mit Mindest-Einschnitt), aber nie steiler als das Stream-
    // Power-Gesetz erlaubt und nie flacher als 0,04 % über dem Unterlieger — monoton fallend bis zur Senke.
    function knotenSohle(N, kn) {
        if (kn.bed === kn.bed) return kn.bed;
        const pfad = [];
        let c = kn;
        while (c.bed !== c.bed) {
            pfad.push(c);
            const f = knotenFluss(N, c);
            if (!f) break;
            c = f;
        }
        for (let p = pfad.length - 1; p >= 0; p--) {
            const q = pfad[p];
            const hp = knotenHp(N, q);
            const f = q.fluss;
            if (q.k === 0 && (!f || hp < N.wl)) {
                // Senke (benannter See: ihre Grundhöhe) oder Meer (die Bathymetrie der Grundhöhe, kein Fluss-Gesetz)
                q.bed = hp < N.wl ? Math.min(hp, N.wl - 2) : hp;
                continue;
            }
            const tx = f ? f.x : q.aus.x;
            const tz = f ? f.z : q.aus.z;
            const tb = f ? f.bed : q.aus.bed;
            const len = Math.hypot(tx - q.x, tz - q.z) || 1;
            const gf = knotenGf(N, q);
            const ks = N.P.ks * gf.U;
            const S = N.S[q.k];
            const lo = tb + 0.0004 * len;
            // Der Hang längs der Verbindung (Oberfläche zu Oberfläche; die Mündung: zur Sohle darüber).
            const hang = Math.max(0, (hp - (f ? knotenHp(N, f) : tb)) / len);
            let b;
            if (q.k === 0) {
                // EBENE 0 — die Höhe ENTSTEHT: die Sohle steigt von der Mündung (Meeresspiegel) oder dem See stromauf mit
                // S = ks·U·A^−θ (konkav: das Gefälle fällt mit dem Einzugsgebiet) — die Großform setzt Hebung und Senken.
                const sMax = ks * Math.pow(knotenA(N, q) * S * S, -N.P.theta);
                b = Math.max(tb, N.wl - 0.5) + Math.max(0.0004, sMax) * len;
                // der Groß-Term: die Sohle steigt mindestens, was der Planet zwischen Unterlieger und Knoten steigt
                if (gf.g !== 0 || knotenGf(N, f).g !== 0) b = Math.max(b, tb + gf.g - knotenGf(N, f).g);
            } else if (q.k === 2) {
                // Ebene 2 ist Hang-Domäne (A < 0,1 km²): die Rinne folgt dem Hang, ihr Einschnitt wächst mit ihm (≤ 0,22 ×
                // Hang × Knoten-Kante — nie tiefer, als der Hang je Raster-Schritt fällt: keine Rinne wird zur Grube).
                b = hp - N.P.rinnen * Math.min(1 + 0.03 * gf.rel, 0.15 * hang * S) * (1 - gf.stil);
            } else {
                const sMax = ks * Math.pow(knotenA(N, q) * S * S, -N.P.theta);
                b = hp - (q.k === 1 ? Math.min(2 + 0.05 * gf.rel, 0.25 * hang * S) * (1 - gf.stil) : 0);
                if (b > tb + sMax * len) b = tb + sMax * len;
                // Die Kerbe der Ebene 1 bleibt ein Tal (Tiefe ≤ 0,8 Flanken-Breite), nie ein Schlitz.
                if (q.k === 1 && b < hp - 0.18 * S) b = hp - 0.18 * S;
            }
            // Im Tafelland schneiden die Ebenen 1 und 2 nicht ein (die Treppe der Ebene 0 bleibt Kliff, eine Rinne schliffe es).
            if (q.k > 0 && gf.stil > 0) b += (hp - b) * gf.stil;
            if (b < lo) b = lo;
            q.bed = b;
        }
        return kn.bed;
    }

    // DIE BREITE eines Flusses aus seinem Einzugsgebiet A (m²): die Bankvoll-Breite der hydraulischen Geometrie (Dunne &
    // Leopold 1978, W ∝ A^0,37: 0,16 km² ≈ 4,4 m, 25 km² ≈ 17 m). Leser: der Mäander (Wellenlänge und Raum in der Aue) und die
    // Hydrosphäre des Wirts (`_hydroNetzFluesse`) — EIN Gesetz der Breite.
    const FLUSS_BREITE = Object.freeze({ min: 2, k: 4.7, exp: 0.37 });
    function flussBreite(A) {
        return FLUSS_BREITE.min + FLUSS_BREITE.k * Math.pow(Math.max(0, A) / 1e6, FLUSS_BREITE.exp);
    }

    // DAS KORN DES BODENS (karte2.planet.relief.boden#2) — EIN Feld, die Korngröße D (mm, Median) an (x, z) aus ihrer HERKUNFT,
    // eine reine Funktion der Lage über dem, was das Netz schon rechnet (die Fläche `flaeche` nennt ihr Profil, sein Knoten das
    // Einzugsgebiet A, die Lauf-Länge nach Hack): kein gebackener Sack, je Frage EINE Fläche.
    //   BETT (die Bahn ± halbe Bankvoll-Breite): Sternberg 1875 D = D₀·e^(−α·L), L = die Lauf-Länge nach Hack 1957 (`hackLaenge`
    //     des Einzugsgebiets an der Stelle, längs des Glieds gemischt — stromab wächst A, also L, also fällt D); α 0,15 km⁻¹ im
    //     Band zwischen dem Abrieb allein (Alpenrhein 0,005–0,018 km⁻¹ Gewicht, Mikoš 1994: ≈ 0,003 km⁻¹ im Durchmesser) und der
    //     selektiven Sortierung kleiner Kies-Bäche (Allt Dubhaig, Ferguson et al. 1996: D50 −80 % auf 3,2 km ≈ 0,5 km⁻¹).
    //     Der Kies-Sand-Übergang ist abrupt (Sambrook Smith & Ferguson 1995: D50 fällt von ≈ 10–20 mm auf < 1 mm): unter
    //     `kiesSand` mm springt das Bett in den Sand `sandMm`.
    //   AUE (die Bank, eine Bett-Breite, dann der Auenlehm): das Hochwasser legt die Schwebfracht ab, Schluff `auelehmMm`.
    //   HANG: der Hangschutt nach der Steile (der Ruhewinkel des Schutts 34–37°, das Kolluvium flach), der Schutthang des
    //     Schicht-Gesetzes (`aus.schutt`) als Blockschutt `schuttMm`.
    //   WIND: auf der flachen Fläche fern der Rinne der Löss `loessMm` (Pye 1995: Median 20–40 µm).
    // Die Klassen nach Wentworth 1922 (`KORN_KLASSEN`, obere Grenzen in mm): Ton · Schluff · Sand · Kies · Steine · Blöcke.
    // `aus` (optional) trägt die Herkunft { herkunft, lauf (m), einzug (m²), hang (tan), nah } — der Leser der Horizonte
    // (Sprosse #3: Bodenproduktion − Abtrag) liest Hang und Herkunft daraus. Die Lage ohne Wildnis (Insel, Rampe, Bucht) trägt kein
    // Netz: dort spricht nur Hang und Wind (kein Bett, keine Aue).
    // Leser: der Stoff des Bodens am Ort (`_terrainMaterialAt` mit `aus`: Korn und Herkunft) und die Farbe der Sohle und Bank
    // (`sedimentFarbe` in `_bodenFarbeAt` und voxel-worker `bodenFarbe`: Kies grau, Sand hell, Schluff dunkel).
    const KORN = Object.freeze({
        quelleMm: 120,
        alphaJeKm: 0.15,
        kiesSand: [16, 6],
        sandMm: 0.4,
        bankBreiten: 1,
        auelehmMm: 0.02,
        lehmMm: 0.06,
        hangGrobMm: 45,
        hangTan: [Math.tan((12 * Math.PI) / 180), Math.tan((35 * Math.PI) / 180)],
        schuttMm: 160,
        loessMm: 0.03,
        windTan: [0.02, 0.06],
        windNah: [0.5, 1],
        windAnteil: 0.8,
    });
    const KORN_KLASSEN = Object.freeze([
        Object.freeze(["ton", 1 / 256]),
        Object.freeze(["schluff", 1 / 16]),
        Object.freeze(["sand", 2]),
        Object.freeze(["kies", 64]),
        Object.freeze(["steine", 256]),
        Object.freeze(["bloecke", Infinity]),
    ]);
    function kornKlasse(mm) {
        for (let i = 0; i < KORN_KLASSEN.length; i++) if (mm < KORN_KLASSEN[i][1]) return i;
        return KORN_KLASSEN.length - 1;
    }
    const lnMisch = (a, b, t) => (t <= 0 ? a : t >= 1 ? b : Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * t));
    // das Korn der Sohle eines Laufs mit dem Einzugsgebiet A (m²): Sternberg über der Lauf-Länge nach Hack, der Kies-Sand-Übergang
    function kornBett(A) {
        const L = hackLaenge(A);
        const D = KORN.quelleMm * Math.exp((-KORN.alphaJeKm * L) / 1000);
        return lnMisch(D, KORN.sandMm, glatt(KORN.kiesSand[0], KORN.kiesSand[1], D));
    }
    // das Bett eines Segments sg an der Stelle sT längs der Sehne, quer m von seiner Bahn → { A, t }: das Einzugsgebiet (längs
    // zwischen den Knoten) und die Lage im Bett [0 Sohle … 1 jenseits der Bank, `bankBreiten` Bett-Breiten]
    function bettIm(N, sg, sT, sQ) {
        const kn = sg.von;
        const S2 = N.S[kn.k] * N.S[kn.k];
        const Aob = knotenA(N, kn) * S2;
        const Aun = kn.fluss ? knotenA(N, kn.fluss) * S2 : Aob;
        const A = Aob + (Aun - Aob) * sT;
        const b = flussBreite(A) / 2;
        return { A, t: glatt(b, b * (1 + 2 * KORN.bankBreiten), sQ) };
    }
    // DER NÄCHSTE LAUF an (x, z) → { A, t } oder null: über den Segmenten der Ebenen 0 und 1 (die Läufe, `flussLaeufe` — die
    // Bahn, auf die die Hydrosphäre den Kanal legt) das Bett, in dem der Ort am tiefsten liegt; quer der Abstand zur BAHN des
    // Mäanders (der Versatz quer zur Sehne, `bahnVersatz`), an den Knoten zur Sehne.
    function laufBahn(N, x, z) {
        let best = null;
        for (let k = 0; k <= 1; k++) {
            const S = N.S[k];
            const segs = zelle(N, k, Math.floor(x / S), Math.floor(z / S)).nah;
            for (let q = 0; q < segs.length; q++) {
                const s = segs[q];
                const dx = x - s.ax;
                const dz = z - s.az;
                let t = (dx * s.ex + dz * s.ez) / s.len2;
                t = t < 0 ? 0 : t > 1 ? 1 : t;
                const quer =
                    s.mo && t > 0 && t < 1
                        ? Math.abs((dz * s.ex - dx * s.ez) / Math.sqrt(s.len2) - bahnVersatz(s, t))
                        : Math.hypot(dx - s.ex * t, dz - s.ez * t);
                const w = bettIm(N, s, t, quer);
                if (!best || w.t < best.t) best = w;
                if (best.t === 0) return best;
            }
        }
        return best;
    }
    function korn(L, x, z, aus) {
        const T = L.erbgut && L.erbgut.terme;
        if (!T || !T.length) throw new Error("gelaende-core korn: der Lage fehlt ihr Erbgut");
        let hang, schutt, nah;
        let seg = null,
            segT = 0,
            quer = 0,
            N = null;
        if (T[0].art === "wildnis") {
            N = netzFuer(L);
            const m = {};
            flaeche(N, N.ebenen - 1, x, z, grossform(N, x, z), m);
            hang = m.hang;
            schutt = m.schutt;
            nah = m.nah;
            // die Aue des gröbsten Netzes (die Hang-Rinne der Ebene 2 zählt ihr Einzugsgebiet erst hier, je Knoten einmal)
            seg = m.aueSeg;
            segT = m.aueT;
            quer = m.aueQuer;
        } else {
            const m = {};
            hoehe(L, x, z, false, m);
            hang = m.hang;
            schutt = m.schutt;
            nah = 1;
        }
        let D;
        let herkunft;
        let A = 0;
        // die Aue trägt ihr Netz, auch wo eine feinere Rinne sie nachher schneidet (die Rinne in der Aue liegt im Schotter der Aue);
        // ein LAUF (`laufBahn`: die Bahn, auf die die Hydrosphäre den Kanal legt) trägt sein eigenes Bett: wo der Ort näher an
        // seiner Sohle liegt (in Bett-Breiten) als an der der Aue, ist das Korn das des Laufs. Bis hier las die Sohle eines
        // Zuflusses quer durch die Aue seines Hauptlaufs dessen Auelehm (an (2517, −5120): 5 km², 10,5 m breit, „aue“ 0,3 mm), und
        // wo die Bahn eines kleinen Laufs über seine schmale Aue schwingt, las sie den Hang (an (−547, −567): 0,16 km², „hang“).
        const hangKorn = () => {
            let d = lnMisch(KORN.lehmMm, KORN.hangGrobMm, glatt(KORN.hangTan[0], KORN.hangTan[1], hang));
            let her = "hang";
            if (schutt > 0) {
                d = lnMisch(d, KORN.schuttMm, schutt);
                if (schutt >= 0.5) her = "schutt";
            }
            const w = KORN.windAnteil * (1 - glatt(KORN.windTan[0], KORN.windTan[1], hang)) * glatt(KORN.windNah[0], KORN.windNah[1], nah);
            if (w > 0) {
                d = lnMisch(d, KORN.loessMm, w);
                if (w >= 0.5) her = "wind";
            }
            return [d, her];
        };
        let w = seg ? bettIm(N, seg, segT, quer) : null;
        const lb = N ? laufBahn(N, x, z) : null;
        if (lb && (!w || lb.t < w.t)) w = lb;
        if (w && (seg || w.t < 1)) {
            A = w.A;
            const rand = seg ? [KORN.auelehmMm, "aue"] : hangKorn();
            D = lnMisch(kornBett(A), rand[0], w.t);
            herkunft = w.t < 0.5 ? "bett" : rand[1];
        } else [D, herkunft] = hangKorn();
        if (aus) {
            aus.herkunft = herkunft;
            aus.einzug = A;
            aus.lauf = A > 0 ? hackLaenge(A) : 0;
            aus.hang = hang;
            aus.nah = nah;
        }
        return D;
    }
    // DER HANG UNTER DEM REGEN (karte2.leben.kopplung.leben-formt-planet#2, „Wurzeln halten den Hang") — EIN Gesetz der flachen
    // Rutschung: der Regen füllt den Hangboden, der Bewuchs hält ihn. Je Ort drei Größen: der Boden aus seinem Korn (`korn`: der
    // Reibungswinkel φ', die Kohäsion c' und die Durchlässigkeit K_s, log-stetig zwischen den Stützen der Wentworth-Klassen —
    // Ton φ' 22°, Schluff 30°, Sand 34°, Kies 38° (Das 2010, Principles of Geotechnical Engineering, Tafel 11.1: 20–40°); K_s
    // Ton 0,5 mm/h … Kies 3 000 mm/h (Freeze & Cherry 1979, Tafel 2.2: 10⁻⁹ … 10⁻² m/s)); der Regen in den Boden (die Krone hält
    // `interzeption` des Starkregens, Gash 1979: 10–30 %; einsickert höchstens K_s) und das Wasser im Boden W (mm, die
    // drainierbaren Poren `porenFrei` der Mächtigkeit `bodenM`: Sättigung m = W/W_max) als linearer Speicher, der hangab über
    // `laengeM` entwässert (τ = L·n_d/(K_s·sin β), exakt je Schritt bei stetigem Regen); die Standsicherheit der unendlichen
    // Böschung (Skempton & DeLory 1957) FS = (c' + c_W + (γ − m·γ_w)·z·cos²β·tan φ') / (γ·z·sin β·cos β) mit der Kohäsion der
    // Wurzeln c_W aus der Deckung des Bewuchses (Schmidt et al. 2001, Oregon Coast Range: Wald 6,8–23,2 kPa; die Grasnarbe
    // 0–5 kPa) — gerodet ↔ bewaldet ist EIN Regler, die Bestandsdichte am Ort (`deckungSd`). FS < 1 ist die Rutschung: der Boden
    // geht ab (der Wirt legt Abriss und Ablagerung in die EINE Edit-Karte, `_hangRutscht`). Die Probe der Profis: 10 mm/h (der
    // Regen der Stärke 1, `ABFLUSS_CN.mm`) überschreitet die Schwelle nach Caine 1980 (I = 14,82·D^−0,39 mm/h) ab D ≈ 10 h —
    // der offene Sandhang von 25° sättigt hier nach 11 h und geht ab (FS 0,95), der Wald daneben steht (FS 2,0). Die Lasten sind
    // Dichte × die Schwere DER WELT (γ = ρ·g, der Wirt reicht `state.gravity`: auf der Erde γ 19 kN/m³, γ_w 9,81 — eine Welt
    // geringerer Schwere trägt steilere Hänge, die Kohäsion wiegt dort mehr).
    const HANG = Object.freeze({
        bodenM: 1,
        felsTan: Object.freeze([Math.tan((35 * Math.PI) / 180), Math.tan((45 * Math.PI) / 180)]),
        porenFrei: 0.1,
        laengeM: 30,
        dichteT: 1.94,
        wasserT: 1,
        wurzelKPa: Object.freeze([1, 15]),
        deckungSd: Object.freeze([0.35, 0.8]),
        interzeption: 0.2,
        // [D mm, φ' °, c' kPa, K_s mm/h]
        boden: Object.freeze([
            Object.freeze([0.002, 22, 8, 0.5]),
            Object.freeze([0.06, 30, 3, 5]),
            Object.freeze([2, 34, 0.5, 100]),
            Object.freeze([64, 38, 0, 3000]),
        ]),
        zelleM: 8,
        reichM: 400,
        takt: 256,
        neuTakt: 128,
        rutschSchritt: 3,
        rutschR: 2.6,
    });
    // der Boden aus seinem Korn D (mm) → { phi (rad), c (kPa), ks (mm/h) }: log-stetig zwischen den Stützen, außen gehalten
    function hangBoden(D) {
        const B = HANG.boden;
        const l = Math.log(Math.max(1e-6, D));
        let i = 0;
        while (i < B.length - 2 && l > Math.log(B[i + 1][0])) i++;
        const [a, b] = [B[i], B[i + 1]];
        const t = Math.min(1, Math.max(0, (l - Math.log(a[0])) / (Math.log(b[0]) - Math.log(a[0]))));
        const lin = (k) => a[k] + (b[k] - a[k]) * t;
        return Object.freeze({
            phi: (lin(1) * Math.PI) / 180,
            c: lin(2),
            ks: Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * t),
        });
    }
    // die Mächtigkeit des Hangbodens (m) am Hang tan β: steiler als `felsTan` trägt der Hang keinen Boden mehr, der Fels tritt
    // aus (Heimsath et al. 1997, Nature 388: der Boden dünnt mit der Krümmung und Steile; Catani et al. 2010: über ≈ 40° Fels) —
    // wo kein Boden liegt, rutscht keiner
    function hangTiefe(tan) {
        return HANG.bodenM * (1 - felsFrei(1 - 1 / Math.sqrt(1 + tan * tan)));
    }
    // DIE FREILEGUNG DES FELSES (B19, GLIED D1/Boden): EIN Gesetz für jeden Leser — der Stoff je Ecke und am Punkt
    // (`felsStoff`, `felsStoffPunkt`), das Fragment und der Schnee (`FELS_FREI_ST` im Knoten), die Platzierung
    // (`_rockExposureAt`) und der Hangboden (`hangTiefe`). Über der Steile st = 1 − ny glatt von 0 bei 35° auf 1 bei 45°
    // (`HANG.felsTan`). Quelle: Catani et al. 2010, ESPL 35: über ≈ 40° Fels; DiBiase et al. 2012, ESPL 37: entblößt ab 30°, Modus 37°.
    const FELS_FREI_ST = Object.freeze(HANG.felsTan.map((t) => 1 - 1 / Math.sqrt(1 + t * t)));
    function felsFrei(st) {
        return glatt(FELS_FREI_ST[0], FELS_FREI_ST[1], st);
    }
    // DER NERV DER FREILEGUNG (die Ratsche in `felsStoff`): von den Ecken unter dem Himmel steiler als 45° (die Quelle, nicht
    // `HANG.felsTan` — stellt jemand das Gesetz flacher oder steiler, reißt er) trägt jede den vollen Fels? → null still, sonst
    // { wert, schwelle }
    const FELS_FREI_BAND = Object.freeze({ st: 1 - Math.cos(Math.PI / 4), traegt: 0.99 });
    function felsFreiHaelt(steil, traegt) {
        if (!(steil > 0)) return null;
        const q = traegt / steil;
        return q >= FELS_FREI_BAND.traegt ? null : { wert: q, schwelle: FELS_FREI_BAND.traegt };
    }
    // DER SELBSTTEST: 34° ohne Fels, 40° die Hälfte (0,5 ± 0,1), 46° voller Fels; die halbe Wand feuert, die volle und
    // keine Wand bleiben still. → [] oder die Verstöße
    function felsFreiHaeltSelbsttest() {
        const v = [];
        const w = (g) => felsFrei(1 - Math.cos((g * Math.PI) / 180));
        if (w(34) !== 0) v.push(`34° trägt Fels ${w(34).toFixed(3)} statt 0`);
        if (!(Math.abs(w(40) - 0.5) <= 0.1)) v.push(`40° trägt ${w(40).toFixed(3)} statt 0,5 ± 0,1 (Catani 2010)`);
        if (w(46) !== 1) v.push(`46° trägt ${w(46).toFixed(3)} statt 1`);
        if (!felsFreiHaelt(10, 5)) v.push("die halbe Wand feuert nicht");
        if (felsFreiHaelt(10, 10)) v.push("die volle Wand feuert");
        if (felsFreiHaelt(0, 0)) v.push("ohne Wand feuert");
        return v;
    }
    // DIE BILANZ VON ABTRAG UND ABLAGE (planet.relief.wandel#1, C56) — Exner 1925: was die Sohle verliert, trägt der Fuß,
    // (1 − λ)·∂η/∂t = −∇·q_s; kein Korn entsteht, keins verschwindet. EIN Gitter (`schrittM`) über den Kreisen ALLER Edits samt
    // ihrer Kehle (`EDIT_FORM.rundM`), gemessen auf der GEMEINSAMEN Fläche (Abriss und Füllung zusammen, `editHoehe`): Abtrag
    // A = Σ max(0, h − h'), Ablage D = Σ max(0, h' − h); die Krone der Füllungen halbiert, bis D = A. Steinritz et al. 2024
    // (Ahrtal, LiDAR-DoD, Gebiet 3): Abtrag 61 824 m³ ↔ Ablage 57 009 m³ (0,92) — DIE SCHWEBFRACHT: A = D + S, der Anteil
    // φ = 1 − 57 009 / 61 824 = 0,078 verläßt das Gebiet als Schwebe-/Spülfracht (`BILANZ.schwebe`), der Fächer legt D = (1 − φ)·A;
    // Soll D/A = 0,92 ± 10 % (bis Zug 2 von C56 legte die Halbierung D = A, D/A 1,00 gegen die Quelle). Bis C56 maß die Rutschung
    // je Ort ein eigenes Gitter (Abriss ± 5,6 m, Fuß ± 5,4 m): die Füllungen ragten ± 6 m quer hinaus, die Gitter deckten sich
    // hangab doppelt. Die Ablage ist EIN Schwemmfächer: ein KEGEL ab dem Scheitel `apex` {x, z, dx, dz} (die Mündung,
    // Einheitsvektor hangab; Blair & McPherson 1994: der Fächer ist ein Kegel ab EINEM Scheitel an der Mündung, Neigung 1,5–25°).
    // Der Edit-Modus „kegel“ legt eine DECKE im SEKTOR ±45° um seine Achse hangab (`kegelDicke`; die Achse je Kegel aus
    // `apex.achse(x, z)`, sonst apex.dx/dz — bis Zug 65 lag eine Scheibe rund um den Scheitel), Dicke t(ρ) = s·(R − ρ), s = tan 1,93° (`EDIT_FORM.kegelS`, das
    // flache Ende des Bands; Nant-yr-Wydd) — die Höhe fällt stetig aus dem Radius, am Scheitel deckt sie das Ende des Grabens
    // ohne Kante, am Saum läuft sie auf 0 aus. R halbiert, bis D = (1 − φ)·A (Kegel V = π·s·R³/3); reicht R ≤ `kegelMaxR` (der Radius
    // des Edit-Speichers) nicht, legen sich k Kegel hangab im Abstand kegelMaxR. Bis C56 lagen drei Säulen je r quer am Fuß
    // (ein Klotz), im Zug 52 zwölf Kreise am Scheitel, danach vier Ringe flacher Säulen (vier Stufen, eine Kante zum Graben).
    // → { edits (Abriss + Kegel), A, D, S (m³, S = A − D die Schwebfracht), R (m), m (m, Dicke am Scheitel) }; `flaeche(x, z)` die Höhe vor dem Abgang.
    // Steinritz et al. 2024 (Env Sci Eur 36:75, Gebiet 3): Ablage 57 009 / Abtrag 61 824 m³ → Schwebfracht φ = 0,078, Soll D/A 0,922
    const BILANZ = Object.freeze({ schrittM: 1, band: 0.1, kegelMaxR: 12, schwebe: 1 - 57009 / 61824, soll: 57009 / 61824 });
    function kegelEdits(flaeche, apex, R, k) {
        const out = [];
        for (let i = 0; i < k; i++) {
            const [x, z] = [apex.x + apex.dx * BILANZ.kegelMaxR * i, apex.z + apex.dz * BILANZ.kegelMaxR * i];
            const a = apex.achse ? apex.achse(x, z) : { dx: apex.dx, dz: apex.dz };
            out.push({ x, y: flaeche(x, z), z, r: R, mode: "kegel", dx: a.dx, dz: a.dz });
        }
        return out;
    }
    // das EINE Gitter (`schrittM`) über den Kreisen der Edits samt Kehle → mass(E) = [Abtrag, Ablage] in m³
    function bilanzGitter(flaeche, kreise) {
        const [s, rand] = [BILANZ.schrittM, EDIT_FORM.rundM + 1];
        let [x0, x1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity];
        for (const e of kreise) {
            x0 = Math.min(x0, e.x - e.r - rand);
            x1 = Math.max(x1, e.x + e.r + rand);
            z0 = Math.min(z0, e.z - e.r - rand);
            z1 = Math.max(z1, e.z + e.r + rand);
        }
        const gitter = [];
        for (let x = Math.ceil(x0 / s) * s; x <= x1; x += s)
            for (let z = Math.ceil(z0 / s) * s; z <= z1; z += s) {
                const h = flaeche(x, z);
                if (Number.isFinite(h)) gitter.push([x, z, h]);
            }
        return (E) => {
            let [a, d] = [0, 0];
            for (const [x, z, h] of gitter) {
                const dh = editHoehe(h, x, z, E) - h;
                if (dh < 0) a -= dh * s * s;
                else d += dh * s * s;
            }
            return [a, d];
        };
    }
    function bilanzEdits(flaeche, abriss, apex) {
        const [A0] = bilanzGitter(flaeche, abriss)(abriss);
        if (!(A0 > 0) || !apex || !Number.isFinite(flaeche(apex.x, apex.z))) return { edits: abriss.slice(), A: A0, D: 0, S: 0 };
        const [s, Rm, q] = [EDIT_FORM.kegelS, BILANZ.kegelMaxR, BILANZ.soll];
        // der Sektor faßt den Anteil 2·faecherHalb / 2π der Scheibe (90°: ein Viertel); er trägt nur, was nicht in Schwebe geht
        const k = Math.max(1, Math.ceil((q * A0) / (0.8 * ((EDIT_FORM.faecherHalb / Math.PI) * ((Math.PI * s * Rm ** 3) / 3)))));
        const mass = bilanzGitter(flaeche, abriss.concat(kegelEdits(flaeche, apex, Rm + 1, k)));
        let [lo, hi] = [0.5, Rm];
        for (let it = 0; it < 24; it++) {
            const R = (lo + hi) / 2;
            const [a, d] = mass(abriss.concat(kegelEdits(flaeche, apex, R, k)));
            if (d < q * a) lo = R;
            else hi = R;
        }
        const R = (lo + hi) / 2;
        const edits = abriss.concat(kegelEdits(flaeche, apex, R, k));
        const [A, D] = mass(edits);
        return { edits, A, D, S: Math.max(0, A - D), R, m: s * R };
    }
    // DIE STUFE: der größte Sprung einer Dicke f(x, 0) zwischen 0,25 m-Nachbarn auf x ∈ [a, b] (m) — 0 heißt glatt
    function kegelStufe(f, a, b) {
        let [st, vor] = [0, f(a, 0)];
        for (let x = a + 0.25; x <= b; x += 0.25) {
            const h = f(x, 0);
            st = Math.max(st, Math.abs(h - vor));
            vor = h;
        }
        return st;
    }
    // DAS MASS DES FÄCHERS eines Kegel-Edits: der Winkel (°), in dem die Decke bei 0,6 R dicker als 1 cm liegt, und wie weit (m)
    // sie hinter dem Scheitel gegen die Achse reicht — eine Scheibe trägt 360° und R, der Sektor ≈ 90° + Saum und ≈ 2 m
    function faecherMass(e) {
        if (!e || !(e.r > 0)) return { grad: 0, hinterM: 0 };
        const [ax, az] = Number(e.dx) || Number(e.dz) ? [Number(e.dx) || 0, Number(e.dz) || 0] : [1, 0];
        const rho = 0.6 * e.r;
        let grad = 0;
        for (let w = -180; w < 180; w++) {
            const [c, s] = [Math.cos((w * Math.PI) / 180), Math.sin((w * Math.PI) / 180)];
            if (kegelDicke(e, rho * (ax * c - az * s), rho * (az * c + ax * s)) > 0.01) grad++;
        }
        let hinterM = 0;
        while (hinterM < e.r && kegelDicke(e, -ax * (hinterM + 0.1), -az * (hinterM + 0.1)) > 0.01) hinterM += 0.1;
        return { grad, hinterM: Math.round(hinterM * 10) / 10 };
    }
    // DER NERV DER BILANZ: hält D/A im Band um das Soll der Quelle? → null still, sonst { wert, schwelle } (Steinritz 2024:
    // 0,922 im Gebiet 3, Band ± 10 % relativ, also 0,830–1,014)
    function bilanzHaelt(A, D) {
        if (!(A > 0)) return null;
        const q = D / A;
        return Math.abs(q / BILANZ.soll - 1) <= BILANZ.band ? null : { wert: q, schwelle: BILANZ.band };
    }
    // DER SELBSTTEST: das Ahrtal-Tal gesamt (0,63), doppelte Ablage und eine Ablage ohne Fächer feuern; Gebiet 3 (0,92), die
    // gelegte Bilanz einer Grube am Hang und kein Abtrag bleiben still; die Grube schickt φ·A in Schwebe. → [] oder die Verstöße
    function bilanzHaeltSelbsttest() {
        const v = [];
        if (!bilanzHaelt(1, 0.63)) v.push("Ablage 0,63 feuert nicht");
        if (!bilanzHaelt(1, 2)) v.push("doppelte Ablage feuert nicht");
        if (!bilanzHaelt(1, 0.5)) v.push("halbe Ablage feuert nicht");
        if (bilanzHaelt(61824, 57009)) v.push("Gebiet 3 (0,92) feuert");
        if (bilanzHaelt(0, 5)) v.push("ohne Abtrag feuert");
        const grube = { x: 0, y: -2.5, z: 0, r: 3.5, mode: "carve" };
        const hang = (x, z) => editHoehe(-0.1 * x, x, z, [grube]);
        const B = bilanzEdits(hang, [{ ...grube, y: grube.y - 0.05 }], { x: 4.5, z: 0, dx: 1, dz: 0 });
        if (bilanzHaelt(B.A, B.D)) v.push(`die Grube am Hang feuert: ${(B.D / B.A).toFixed(3)}`);
        if (!(Math.abs(B.D / B.A - BILANZ.soll) <= 0.01)) v.push(`die Grube legt D/A ${(B.D / B.A).toFixed(3)} statt ${BILANZ.soll.toFixed(3)}`);
        if (!(Math.abs(B.A - B.D - B.S) <= 1e-9 && B.S > 0)) v.push(`die Grube schickt keine Schwebfracht: S ${B.S}`);
        // der Fächer ist ein Kegel ab dem Scheitel (Blair & McPherson 1994, Neigung 1,5–25°; Nant-yr-Wydd 1,93 ± 0,3°) und
        // STETIG: längs der Achse springt die Decke zwischen 0,25 m-Nachbarn um höchstens 0,05 m (die Ringe sprangen 4-mal)
        const F = B.edits.filter((e) => e.mode === "kegel");
        const neig = (Math.atan2(B.m, B.R) * 180) / Math.PI;
        if (!F.length || !(Math.abs(neig - 1.93) <= 0.3)) v.push(`der Fächer liegt nicht bei 1,93 ± 0,3°: ${neig.toFixed(2)}°`);
        const stufe = kegelStufe((x, z) => editHoehe(hang(x, z), x, z, F) - hang(x, z), 4.5 - B.R, 4.5 + B.R + 2);
        if (stufe > 0.05) v.push(`der Fächer stuft sich: ${stufe.toFixed(3)} m`);
        // ein SEKTOR hangab, keine Scheibe: Fächerwinkel bei 0,6 R im Band 90 ± 20°, hinter dem Scheitel ≤ 2,5 m Ablage
        const f = faecherMass(F[0]);
        if (!(Math.abs(f.grad - 90) <= 20)) v.push(`der Fächer ist kein Sektor von 90 ± 20°: ${f.grad}°`);
        if (!(f.hinterM <= 2.5)) v.push(`der Fächer reicht ${f.hinterM} m hinter den Scheitel`);
        // die Uhr des Grabens (C56): die Stufen fallen in steigender Zeit, die Tiefe bei der Stufe ist ihr d, trockene Sohle hat keine
        const U = spuelStufen(grabenSpuelung(0.5, 0.01, SPUEL.kornMm, 15));
        const falsch = U.stufen.filter((s, i) => (i && s.dtS <= U.stufen[i - 1].dtS) || Math.abs(spuelTiefeBei(s.dtS, U.tauS) - s.d) > 1e-6);
        if (!U.stufen.length || falsch.length) v.push(`die Uhr des Grabens bricht an Stufe ${falsch.map((s) => s.n)}`);
        if (spuelStufen(grabenSpuelung(0.01, 0.0001, SPUEL.kornMm, 15)).stufen.length) v.push("ein stilles Rinnsal spült");
        return v;
    }
    // DAS WASSER IM GRABEN GRÄBT (planet.relief.wandel#1): die Schubspannung der Sohle τ = ρ_w·g·h·S, ihr Shields-Maß
    // τ* = τ / ((ρ_s − ρ_w)·g·D), der Geschiebe-Trieb nach Meyer-Peter & Müller 1948 q* = 8·(τ* − 0,047)^1,5, q_s = q*·√((s−1)·g·D³)
    // (m²/s je Breite). Der Graben der Länge L liefert alles, was er verliert, an seinen Auslauf (Exner): die Sohle sinkt um
    // Δη = q_s·T / ((1 − λ)·L), λ = 0,4 (Porosität gelagerten Sands, Wu & Wang 2006: 0,3–0,5), höchstens `maxM`. → { tau, tauStern,
    // qs, tiefeM (Δη nach `dauerS`), minuten (bis `sichtbarM`) }; Korn D in mm, Schwere g der Welt.
    const SPUEL = Object.freeze({ tauKrit: 0.047, mpm: 8, s: 2.65, lambda: 0.4, dauerS: 600, sichtbarM: 0.05, maxM: 0.5, kornMm: 0.5 });
    function grabenSpuelung(h, S, Dmm, L, g = 9.81, dauerS = SPUEL.dauerS) {
        const D = Math.max(1e-5, Dmm / 1000);
        const tau = 1000 * g * Math.max(0, h) * Math.max(0, S);
        const tauStern = tau / ((SPUEL.s - 1) * 1000 * g * D);
        const qStern = SPUEL.mpm * Math.pow(Math.max(0, tauStern - SPUEL.tauKrit), 1.5);
        const qs = qStern * Math.sqrt((SPUEL.s - 1) * g * D * D * D);
        const rate = qs / ((1 - SPUEL.lambda) * Math.max(0.5, L));
        return Object.freeze({
            tau,
            tauStern,
            qs,
            tiefeM: Math.min(SPUEL.maxM, rate * dauerS),
            minuten: rate > 0 ? SPUEL.sichtbarM / rate / 60 : Infinity,
        });
    }
    // DIE SPÜLUNG IST EINE FUNKTION DER UHR (C56): der Graben ist eine GESCHICHTE (t0, Ort), danach sinkt die Sohle nach
    // Sumer, Fredsøe & Christiansen 1992 (Kolk) d(t) = d∞·(1 − e^(−(t−t0)/τ)), d∞ = `SPUEL.maxM`, τ = d∞ / Rate (die Rate des
    // Anfangs nach Meyer-Peter & Müller, `grabenSpuelung`). Bis C56 lag die ganze Spülung im Moment des Grabens (0 min bis sichtbar).
    // → d (m) nach dtS Sekunden; die STUFEN: je `sichtbarM` die Zeit, zu der d sie erreicht (die Feld-Akte des Grabens)
    function spuelTiefeBei(dtS, tauS) {
        return dtS > 0 && tauS > 0 ? SPUEL.maxM * (1 - Math.exp(-dtS / tauS)) : 0;
    }
    function spuelStufen(sp) {
        const rate = sp && sp.minuten > 0 && Number.isFinite(sp.minuten) ? SPUEL.sichtbarM / (sp.minuten * 60) : 0;
        if (!(rate > 0)) return { tauS: Infinity, stufen: [] };
        const tauS = SPUEL.maxM / rate;
        const stufen = [];
        for (let n = 1; n * SPUEL.sichtbarM < SPUEL.maxM - 1e-9 && n <= 9; n++)
            stufen.push({ n, d: n * SPUEL.sichtbarM, dtS: -tauS * Math.log(1 - (n * SPUEL.sichtbarM) / SPUEL.maxM) });
        return { tauS, stufen };
    }
    // die Deckung des Bewuchses [0, 1] aus der Bestandsdichte sd (phyto-core forestStandDensity) — der EINE Regler
    function hangDeckung(sd) {
        return glatt(HANG.deckungSd[0], HANG.deckungSd[1], sd);
    }
    // die Kohäsion der Wurzeln (kPa) einer Deckung f
    function hangWurzel(f) {
        return HANG.wurzelKPa[0] + (HANG.wurzelKPa[1] - HANG.wurzelKPa[0]) * f;
    }
    // das Wasser im Hangboden nach dtH Stunden Regen der Stärke iMmH (mm/h) über dem Boden `b` (hangBoden) am Hang tan β unter
    // der Deckung f: der lineare Speicher W' = W_eq + (W − W_eq)·e^(−dt/τ), W_eq = i_ein·τ, gekappt an W_max (der Rest fließt ab)
    function hangWasser(W, iMmH, dtH, b, tan, f) {
        const Wmax = HANG.porenFrei * hangTiefe(tan) * 1000;
        const sin = tan / Math.sqrt(1 + tan * tan);
        const tau = (HANG.laengeM * HANG.porenFrei) / (Math.max(1e-6, (b.ks / 1000) * Math.max(0.05, sin)));
        const ein = Math.min(b.ks, Math.max(0, iMmH) * (1 - HANG.interzeption * f));
        const eq = ein * tau;
        const w = eq + ((Number.isFinite(W) ? W : 0) - eq) * Math.exp(-Math.max(0, dtH) / tau);
        return w < 0 ? 0 : w > Wmax ? Wmax : w;
    }
    // die Sättigung m eines Wassers W am Hang tan β
    function hangSattheit(W, tan) {
        const Wmax = HANG.porenFrei * hangTiefe(tan) * 1000;
        return Wmax > 0 ? Math.min(1, Math.max(0, W / Wmax)) : 0;
    }
    // die Standsicherheit FS der unendlichen Böschung am Hang tan β, Boden b, Sättigung m, Wurzel-Kohäsion cW (kPa), unter der
    // Schwere g der Welt (m/s², das Vorzeichen zählt nicht)
    function hangHalt(tan, b, m, cW, g) {
        const cos2 = 1 / (1 + tan * tan);
        const sincos = tan * cos2;
        const z = hangTiefe(tan);
        if (!(z > 0)) return Infinity;
        const gN = Math.abs(g);
        const halt = b.c + cW + (HANG.dichteT - m * HANG.wasserT) * gN * z * cos2 * Math.tan(b.phi);
        const zug = HANG.dichteT * gN * z * sincos;
        return zug > 0 ? halt / zug : Infinity;
    }
    // der Hang hält auch gesättigt und ohne jede Wurzel (FS ≥ 1 bei m = 1, c_W = 0): dort rutscht nie etwas — der Wirt fragt ihn nie
    function hangFest(tan, b, g) {
        return hangHalt(tan, b, 1, 0, g) >= 1;
    }

    // DIE FARBE DES SEDIMENTS nach seinem Korn (Leser: Sohle und Bank in `_bodenFarbeAt` und voxel-worker `bodenFarbe`): aus der
    // Boden-Palette, kein eigener Ton — Schluff der Schlick (`sediment`), Sand der Strand (`sand`), Kies zwischen Sand und Fels
    // (`rock`), Steine und Blöcke der Fels; zwischen den Klassen log-stetig im Korn.
    const SEDIMENT_STUETZ = Object.freeze([
        [Math.log(0.02), "sediment", 0],
        [Math.log(0.25), "sand", 0],
        [Math.log(4), "sand", 0.55],
        [Math.log(64), "sand", 1],
    ]);
    function sedimentFarbe(P, mm, out) {
        const l = Math.log(mm);
        const S = SEDIMENT_STUETZ;
        const farbe = (s, k) => {
            const a = P[s[1]][k];
            return a + (P.rock[k] - a) * s[2];
        };
        let i = 0;
        while (i < S.length - 2 && l > S[i + 1][0]) i++;
        let t = (l - S[i][0]) / (S[i + 1][0] - S[i][0]);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        for (let k = 0; k < 3; k++) {
            const a = farbe(S[i], k);
            out[k] = a + (farbe(S[i + 1], k) - a) * t;
        }
        return out;
    }
    // DIE SOHLE DES FLIESSENDEN WASSERS (karte2.planet.relief.boden#2) → [0, 1]: der Anteil des Sediments am Grund in der Höhe
    // `ueber` (m, negativ unter dem Fluss-Spiegel) — voll unter der Mittelwasser-Linie (`linieM`). Das strömende Wasser hält die Sohle offen:
    // unter der Mittelwasser-Linie wurzelt keine Landpflanze (Ellenberg & Leuschner 2010, die Zonierung des Ufers: die Linie des
    // mittleren Wasserstands ist die untere Grenze der Landvegetation), die Sohle ist ihr Korn. Bis hier trug der Fluss die
    // Rampe des stehenden Wassers (voll ab 4 m): unter dem Bach des Messorts `ufer` (0,6 m tief) lag zu 99,8 % Wiese. Leser:
    // Schlick und Korn der Sohle in `_bodenFarbeAt` und voxel-worker `bodenFarbe` (je Fluss-Bezug, die Ferne je Segment).
    // DIE SOHLE SCHLÄGT AN DER LINIE UM (omen-b 4.12., der Bach ist Gras): die Quelle oben setzt die Grenze der Landvegetation AUF die
    // Mittelwasser-Linie — kein Band darunter. Bis hier lief die Rampe bis 0,3 m unter den Spiegel: am Bach der Mühle (Fresnid, Messung des Koordinators) lagen 27 von 65
    // Bett-Punkten flacher, ihr Grund mischte die Wiese, das Bett las im Bild als Gras.
    const SOHLE = Object.freeze({ linieM: 0 });
    function flussSohle(ueber) {
        return ueber < SOHLE.linieM ? 1 : 0;
    }

    // DIE ART EINES GEWÄSSERS (w13-bach-klar) — die EINE Quelle: stehendes Wasser (See, Teich, Meer, die Flut des Automaten)
    // ist „see", ein Lauf je nach seiner Größe „bach" oder „fluss". Die Grenze ist die Größenklasse der Fließgewässer-Typologie
    // (LAWA; Pottgiesser & Sommerhäuser 2008, UBA-Steckbriefe: Bach < 100 km² Einzugsgebiet, kleiner Fluss 100–1 000 km²),
    // in die Breite gelegt durch das EINE Gesetz der Breite (`flussBreite`, 100 km² ≈ 27,8 m). `breiteM` ist die Bankvoll-Breite
    // des Laufs an der Stelle (`flussAm(...).breite`, im Studio die Breite seines Bachs), 0 oder null für stehendes Wasser.
    // Die Art wählt die Optik des Wassers (`gewaesserOptik`: Trübung je Art; bis unter-wasser foundry-core `WASSER_GESETZ.koerper[art]`).
    // Leser: das Gewässer der Hydrosphäre (`gewaesserAm` → der Stamm, `_wasserArtAt`, `_wasserMedium`) und das Terrain-Studio (`waterArtAt`). Bis w13-bach-klar entschied jeder Leser
    // selbst („im Kanal → fluss"): der Bach der Mess-Wiese (4,4 m, ~0,2 km²) trug die Trübung eines Tieflandflusses, Sicht 1,1 m.
    const GEWAESSER_ART = Object.freeze({ bachBisKm2: 100 });
    function gewaesserArt(breiteM) {
        if (!(breiteM > 0)) return "see";
        return breiteM < flussBreite(GEWAESSER_ART.bachBisKm2 * 1e6) ? "bach" : "fluss";
    }

    // DAS GEWÄSSER AN (x, z) (unter-wasser) → { art, abfluss } aus der Hydrosphäre: ein Lauf an der Stelle (`flussAm`) trägt
    // seine Art nach der Breite (`gewaesserArt`) und seinen Abfluss Q/Q̄ (Manning umgekehrt aus dem Pegel: (1 + Hub/T)^(1/0,6),
    // `pegelBett`); sonst die Zelle des Wasser-Felds — Ozean (`waterKind` 1) „meer", See (2) „see" (die Mitte, sonst ihre 3 × 3
    // gegen den quantisierten Rand, wie `wasserSpiegel`). KEINE STILLE VORGABE: wo die Zelle keinen Körper trägt, fragt die
    // Funktion den Spiegel der Körper (`atlasSpiegel`) über dem Grund `boden` (ohne ihn die EINE Höhe `hoehe`) — Wasser
    // darüber ist Meer, wo das Meer ihn trägt, sonst Stillwasser „see" (Rand-See, Watt-Flut, Stau); trocken ist Land:
    // { art: null, abfluss: 0 }. Fern des Gitters und vor der Hydrosphäre (`gewaesserFern`) dasselbe ohne Zellen: unter dem
    // Spiegel des Meers samt Gezeit (wie `wasserSpiegel`) der Ozean jenseits der Regionen (`spiegelTeile`), über dem Grund ein
    // Stau (`stauSpiegel`) Stillwasser, sonst Land. Bis hier antwortete fern des Gitters jede Stelle „meer" (GTX, 60 × 60 km um
    // die Heimat: 14 340 von 14 641 Proben trockenes Land mit Etikett „meer"), vor der Hydrosphäre und an jeder trockenen Zelle
    // im Gitter „see". Bis unter-wasser war jedes stehende Wasser „see" — der Körper des Sees zeichnete das Meer. Leser: der
    // Wirt (`_wasserArtAt`, `_wasserMedium` — die Kamera unter Wasser reicht ihren Grund), der Schwarm (`_fischNetzAt`), die
    // Mühle (`abfluss`, nur im Lauf), die Wasser-Linse.
    function gewaesserFern(L, x, z, boden) {
        const y = Number.isFinite(boden) ? boden : hoehe(L, x, z);
        if (y < (typeof L.waterLevel === "number" ? L.waterLevel : 0) + gezeitHub(L)) return { art: "meer", abfluss: 1 };
        return stauSpiegel(L, x, z, y) > y ? { art: "see", abfluss: 1 } : { art: null, abfluss: 0 };
    }
    const GEWAESSER_AUS = { meer: 0, koerper: 0 };
    // DER ABFLUSS DES LAUFS (Q/Q̄) an seiner Stelle `rv` (`flussAm`): Manning umgekehrt aus dem Pegel, (1 + Hub/T)^(1/0,6)
    // (`pegelBett`) — eine Größe des Laufs, nicht der Stelle: das Rad am trockenen Ufer liest ihn wie das im Strom (`_muehleTrieb`)
    function laufAbfluss(L, rv) {
        return rv.hub ? Math.pow(Math.max(0, 1 + rv.hub / pegelBett(L)[0]), 1 / 0.6) : 1;
    }
    // DER LAUF TRÄGT, WO SEIN SPIEGEL ÜBER DEM BETT STEHT (w28-ufer-trocken): die Krone des Laufs (`flussAm`) reicht bis zur
    // Bankvoll-Breite samt Bank — dort, wo der Spiegel unter dem Bett liegt (`boden`, ohne ihn der Kanal des Gesetzes
    // `flussKanal` unter `hoehe`), ist das Ufer trocken, und die Frage geht weiter wie an jeder Stelle ohne Lauf. Bis hier hieß
    // jede Stelle der Krone „bach“: über die Saat (−600…600 m, 3 m) 200 von 3 015 nassen Punkten mit dem Spiegel unter dem Bett,
    // das Bild trocken über ihnen (am Floß dorf:2,−1 45 von 346).
    function gewaesserAm(L, x, z, boden) {
        const rv = flussAm(L, x, z);
        if (rv) {
            const k = Number.isFinite(boden) ? null : flussKanal(L, x, z);
            const bett = Number.isFinite(boden) ? boden : Math.min(hoehe(L, x, z), k ? k.P : Infinity);
            if (rv.surfaceY > bett) return { art: gewaesserArt(rv.breite), abfluss: laufAbfluss(L, rv) };
        }
        const h = hydroRegion(L, x, z);
        if (!(h && h.ready && h.water && h.water.waterKind)) return gewaesserFern(L, x, z, boden);
        const ci = Math.floor((x - h.originX) / h.cell);
        const cj = Math.floor((z - h.originZ) / h.cell);
        if (ci < 0 || cj < 0 || ci >= h.dim || cj >= h.dim) return gewaesserFern(L, x, z, boden);
        const W = h.water.waterKind;
        let kind = W[ci + cj * h.dim];
        for (let j = cj - 1; !kind && j <= cj + 1; j++)
            for (let i = ci - 1; !kind && i <= ci + 1; i++)
                if (i >= 0 && j >= 0 && i < h.dim && j < h.dim) kind = W[i + j * h.dim];
        if (kind) return { art: kind === 1 ? "meer" : "see", abfluss: 1 };
        const y = Number.isFinite(boden) ? boden : hoehe(L, x, z);
        GEWAESSER_AUS.meer = 0;
        if (!(atlasSpiegel(L, x, z, y, GEWAESSER_AUS) > y)) return { art: null, abfluss: 0 };
        return { art: GEWAESSER_AUS.meer ? "meer" : "see", abfluss: 1 };
    }

    // DIE OPTIK DER GEWÄSSER (unter-wasser) — EIN Gesetz je Typ für den Blick unter und über dem Spiegel: je Kanal die Absorption
    // a = a_w + a_g, die Streuung b = b_w + b_p, die Strahl-Schwächung c = a + b (die Sicht: −ln C/c, Koschmieder), die
    // Rückstreuung b_b = ½ b_w + B_p · b_p (sie trägt den Körper von oben, R∞ nach Gordon 1975 im Wirt: `_wasserKoerper`) und
    // der Abfall des Lichts mit der Tiefe K_d (Kirk 1984). Die reine Phase (a_w, b_w) ist die Stoff-Zeile des Wassers (schmiede `STOFF_GESETZ.medium`, der Aufrufer
    // reicht sie: `stoff(salz)`), der gelöste Stoff CDOM a_g(λ) = a_g(440) · e^(−S(λ − 440)) und der Schwebstoff
    // b_p(λ) = b_p* · SS · (555/λ)^n die Trübung des Typs. DIE KLARHEIT DES TYPS ist, was die Literatur an ihm misst — die Mitte
    // (geometrisch) seines Bands bei 550 nm: die Secchi-Tiefe z = 6/c (Gordon & Wouters 1978; c·SD ≈ 6, Aarup 2002) senkrecht; die
    // schwarze Scheibe y = Ψ/c (Ψ = 4,8: Davies-Colley 1988, Zaneveld & Pegau 2003) ist die WAAGRECHTE Sicht selbst, gelesen an
    // der Schwelle des Auges (C ≈ 0,8 %) — die Sicht der Welt liest dieselbe Größe an ihrer Schwelle (`kontrast`, Koschmieder
    // −ln C/c): der Anker liegt in der Mitte beider Schwellen, √(Ψ · −ln C), und das Band gilt in beiden Lesarten. Der Schwebstoff SS₀
    // ist, was nach reiner Phase und CDOM fehlt. Der Strom trägt ihn: im Lauf SS = SS₀ · (Q/Q̄)^β (die Abfluss-Kurve C = a·Q^b,
    // Syvitski 2000: b 0,2–2,0; gemäßigt-humid 1,4–2,5, Reid & Frostick 1987 — β die untere Grenze, in beiden Bändern) — der Regen
    // trübt den Bach, die Dürre klärt ihn. Die Absorption der Partikel fällt (keine belegte Zahl je Masse; mineralischer
    // Schwebstoff: c ≈ b, Davies-Colley 2024 c* ≈ 0,5 m²/g, Babin 2003 b_p* 0,5).
    const GEWAESSER_OPTIK = Object.freeze({
        psiScheibe: 4.8,
        psiSecchi: 6,
        arten: Object.freeze({
            // klare Bäche: schwarze Scheibe 5–20 m (Davies-Colley & Smith 2001)
            bach: Object.freeze({ band: Object.freeze([5, 20]), mass: "scheibe", fliesst: true, salz: false }),
            // oligo- bis mesotrophe Seen: TSI 20–50 (Carlson 1977, TSI = 60 − 14,41 · ln SD) → Secchi 16–2 m
            see: Object.freeze({ band: Object.freeze([2, 16]), mass: "secchi", fliesst: false, salz: false }),
            // Tieflandfluss: schwarze Scheibe 1–1,5 m (Davies-Colley & Smith 2001)
            fluss: Object.freeze({ band: Object.freeze([1, 1.5]), mass: "scheibe", fliesst: true, salz: false }),
            // DAS MEER IST CASE 1 (Morel & Prieur 1977): seine Optik ist sein Phytoplankton — kein Band, kein Schwebstoff-Rest; das
            // Chlorophyll trägt Absorption und Streuung (`phyto`), die Trophie der offene Ozean des Plankton-Gesetzes (`planktonTyp`).
            // Bis meer-klar stand hier die zentrale Ostsee im Sommer (Secchi 4–5 m, HELCOM 2009 — ein Case-2-Meer), über den
            // Trophie-Index der SEEN (Carlson 1977) Chl 2,22 für jedes Meer der Welt: c(550) 1,3–1,9 /m, Sicht unter Wasser 2–3 m.
            // Das Band der Probe: die Secchi-Tiefe des Case-1-Wassers je Chl (Morel et al. 2007, RSE 111:69, Gl. 17, Γ = 5,5 —
            // gegen 30 531 NODC-Sichttiefen geprüft): Z_sd = 8,50 − 12,6 X + 7,36 X² − 1,43 X³, X = log₁₀ Chl (0,03–20 mg/m³)
            meer: Object.freeze({
                fall1: true,
                mass: "secchi",
                fliesst: false,
                salz: true,
                secchiChl: Object.freeze([8.5, -12.6, 7.36, -1.43]),
                gamma: 5.5,
            }),
        }),
        // CDOM [a_g(440) 1/m, S 1/nm]: das klarste Binnenwasser 0,42 dekadisch (Kirk 1976) × ln 10, S 0,0176 (Babin 2003);
        // das Meer im Mittel 0,06, S 0,015 (Davies-Colley 1992)
        cdom: Object.freeze({ suess: Object.freeze([0.967, 0.0176]), salz: Object.freeze([0.06, 0.015]) }),
        bpSpez: 0.5, // m²/g bei 555 nm, mineralisch (Babin 2003, Case 2)
        bpExp: 0, // große Partikel streuen grau (Morel & Prieur 1977 rechnen n = 0; Mobley 2013: n 0–1)
        bpRueck: 0.0183, // B_p, das Petzold-Mittel (Mobley 2002; gemessen 0,005–0,035, Boss 2004)
        rating: 1.4,
        kirk: Object.freeze({ mu0: 0.856, G: 0.162 }), // K_d(av) im diffusen Licht (Kirk 1984)
        // das Phytoplankton (Plankton-Gesetz): a_ph(440) = 0,0654 · Chl^0,728 (Bricaud 1998), â(λ)/â(440) (Prieur &
        // Sathyendranath 1981), b_p(550) = 0,416 · Chl^0,766 (Loisel & Morel 1998)
        phyto: Object.freeze({
            a440: 0.0654,
            aExp: 0.728,
            formNm: Object.freeze([400, 440, 460, 500, 550, 600, 650, 675, 700]),
            form: Object.freeze([0.69, 1, 0.92, 0.71, 0.29, 0.2, 0.27, 0.51, 0.08]),
            b550: 0.416,
            bExp: 0.766,
        }),
    });
    // → { a, b, bb, c, kd, ss } je Kanal (1/m; ss g/m³) des Typs `art`; `stoff(salz)` die reine Phase je Kanal ({ a, b, bb }),
    // `kanalNm` die Kanäle (nm), `abfluss` Q/Q̄ des Laufs (`gewaesserAm`; stehendes Wasser trägt keinen Strom), `kontrast` die
    // Schwelle der Sicht der Welt (foundry-core `ATMO_GESETZ.luft.kontrast`); `chl` das Chlorophyll des Plankton-Gesetzes
    // (`planktonTyp`, mg/m³): der Typ hält sein Band bei chlRef, das Plankton darüber und darunter trägt seine Absorption
    // a_ph(λ) = 0,0654 · Chl^0,728 · â(λ) (Bricaud et al. 1998 bei 440 nm, die Form â nach Prieur & Sathyendranath 1981) und
    // seine Streuung b_p(550) = 0,416 · Chl^0,766 · (550/λ) (Loisel & Morel 1998) als Unterschied zu chlRef.
    function gewaesserOptik(art, stoff, kanalNm, abfluss, kontrast, chl) {
        const G = GEWAESSER_OPTIK;
        const A = G.arten[art];
        if (!A) throw new Error("gelaende-core gewaesserOptik: kein Gewässer-Typ " + art);
        if (!(kontrast > 0 && kontrast < 1)) throw new Error("gelaende-core gewaesserOptik: keine Schwelle der Sicht (kontrast)");
        const w = stoff(A.salz);
        const [ag, S] = A.salz ? G.cdom.salz : G.cdom.suess;
        const aG = kanalNm.map((l, k) => w.a[k] + ag * Math.exp(-S * (l - 440)));
        // der Anker bei 550 nm (der grüne Kanal): c des Bands, der Schwebstoff ist der Rest
        const g = kanalNm.reduce((m, l, k) => (Math.abs(l - 550) < Math.abs(kanalNm[m] - 550) ? k : m), 0);
        if (A.fall1) return optikFall1(G, w, aG, kanalNm, chl == null ? planktonAnker(art) : chl, art);
        const psi = A.mass === "scheibe" ? Math.sqrt(G.psiScheibe * -Math.log(kontrast)) : G.psiSecchi;
        const cAnker = psi / Math.sqrt(A.band[0] * A.band[1]);
        const bpEins = (l) => G.bpSpez * Math.pow(555 / l, G.bpExp);
        const ss0 = (cAnker - aG[g] - w.b[g]) / bpEins(kanalNm[g]);
        if (!(ss0 >= 0)) throw new Error("gelaende-core gewaesserOptik: " + art + " ist klarer als reines Wasser mit CDOM");
        const ss = A.fliesst && abfluss > 0 ? ss0 * Math.pow(abfluss, G.rating) : ss0;
        const b = kanalNm.map((l, k) => w.b[k] + ss * bpEins(l));
        const bb = kanalNm.map((l, k) => w.bb[k] + G.bpRueck * ss * bpEins(l));
        const ref = chl == null ? null : planktonRef(art);
        if (chl != null) {
            if (!(ref && chl >= 0)) throw new Error("gelaende-core gewaesserOptik: " + art + " trägt kein Plankton (chl)");
            const F = G.phyto;
            const form = (l) => {
                let i = 1;
                while (i < F.formNm.length - 1 && F.formNm[i] < l) i++;
                const t = (l - F.formNm[i - 1]) / (F.formNm[i] - F.formNm[i - 1]);
                return F.form[i - 1] + (F.form[i] - F.form[i - 1]) * Math.max(0, Math.min(1, t));
            };
            const dA = F.a440 * (Math.pow(chl, F.aExp) - Math.pow(ref, F.aExp));
            const dB = F.b550 * (Math.pow(chl, F.bExp) - Math.pow(ref, F.bExp));
            kanalNm.forEach((l, k) => {
                aG[k] += dA * form(l);
                b[k] += dB * (550 / l);
                bb[k] += G.bpRueck * dB * (550 / l);
            });
        }
        const c = aG.map((a, k) => a + b[k]);
        const kd = aG.map((a, k) => Math.sqrt(a * a + G.kirk.G * a * b[k]) / G.kirk.mu0);
        return { a: aG, b, bb, c, kd, ss };
    }
    // die Form des Phytoplanktons â(λ)/â(440) (Prieur & Sathyendranath 1981), linear zwischen den Stützstellen
    function phytoForm(F, l) {
        let i = 1;
        while (i < F.formNm.length - 1 && F.formNm[i] < l) i++;
        const t = (l - F.formNm[i - 1]) / (F.formNm[i] - F.formNm[i - 1]);
        return F.form[i - 1] + (F.form[i] - F.form[i - 1]) * Math.max(0, Math.min(1, t));
    }
    // DAS CASE-1-WASSER (das Meer): reine Phase + CDOM (`aG`) + das Phytoplankton bei `chl` selbst — a_ph(λ) = 0,0654 · Chl^0,728 · â(λ)
    // (Bricaud 1998), b_p(λ) = 0,416 · Chl^0,766 · 550/λ (Loisel & Morel 1998), B_p das Petzold-Mittel; kein mineralischer Schwebstoff
    function optikFall1(G, w, aG, kanalNm, chl, art) {
        if (!(chl > 0)) throw new Error("gelaende-core gewaesserOptik: " + art + " ist Case 1 und trägt sein Chlorophyll (chl > 0)");
        const F = G.phyto;
        const ap = F.a440 * Math.pow(chl, F.aExp);
        const bp = F.b550 * Math.pow(chl, F.bExp);
        const a = aG.map((x, k) => x + ap * phytoForm(F, kanalNm[k]));
        const b = kanalNm.map((l, k) => w.b[k] + bp * (550 / l));
        const bb = kanalNm.map((l, k) => w.bb[k] + G.bpRueck * bp * (550 / l));
        const c = a.map((x, k) => x + b[k]);
        const kd = a.map((x, k) => Math.sqrt(x * x + G.kirk.G * x * b[k]) / G.kirk.mu0);
        return { a, b, bb, c, kd, ss: 0 };
    }
    // DIE SECCHI-TIEFE DES CASE-1-WASSERS (m) bei `chl` (mg/m³): das gedruckte Band (Morel et al. 2007, Gl. 17) — der Leser ist die
    // Probe der Optik (die Sicht des Gesetzes Γ/(c + K_d) bei 550 nm gegen dieses Band); null, wo der Typ kein Case 1 ist
    function secchiFall1(art, chl) {
        const A = GEWAESSER_OPTIK.arten[art];
        if (!A || !A.fall1 || !(chl > 0)) return null;
        const X = Math.log10(chl);
        return A.secchiChl.reduce((s, k, i) => s + k * Math.pow(X, i), 0);
    }

    // DAS PLANKTON (karte2.leben.wasser.netz#2, rhythmen#2) — EIN Gesetz als FUNKTION von Ort und Zeit, nie ein gespeichertes Feld:
    // das Phytoplankton der durchmischten Schicht über ein Jahr und die Streuschicht des Zooplanktons im Tag. Die Säule (Breite φ,
    // Tiefe der Wassersäule, Zufuhr aus Auftrieb und Mündung) läuft je Tag des Jahrs: das Licht der Sonne am Boden (die Tages-Summe
    // der Einstrahlung über φ und Deklination, der Durchlass der Atmosphäre am Boden, PAR 43 % zu µmol nach McCree 1972) treibt
    // Erwärmung und Wachstum. DIE DURCHMISCHUNG ist die Bilanz der Wärme Q (die Einstrahlung des Tags gegen ihr Jahresmittel, das
    // die Abstrahlung trägt): kühlt das Wasser (Q < 0), vertieft die Konvektion die Schicht (h² wächst mit 2·B·t/N², B = g·α·Q/ρc_p,
    // Turner 1973), wärmt es, flacht sie auf die Monin-Obukhov-Tiefe L = u*³/(κ·B) (Kraus & Turner 1967), nie tiefer als die Säule.
    // DAS WACHSTUM: μ = μmax · Ī/(Ī + I_k) · N/(N + k_N), Ī das Licht im Mittel der Schicht (Riley 1957: I₀(1 − e^(−K·h))/(K·h),
    // K_d aus dem Chlorophyll, Morel & Maritorena 2001); die Verluste m = 2·m_c · Ī/(Ī + I_c) mit m_c = μmax · I_c/(I_c + I_k) setzen
    // die KRITISCHE Einstrahlung I_c = 1,3 mol m⁻² d⁻¹ (Siegel, Doney & Yoder 2002, Science 296:730 — Sverdrup 1953: die Blüte
    // beginnt, wenn Ī über I_c steigt; im Dunkel ruht die Zelle, ihre Verluste fallen mit dem Licht), dazu der Fraß, der mit der
    // Beute wächst (m₂ · P, die quadratische Schließung, Steele & Henderson 1992); was stirbt, kehrt bis auf den Export (e 0,3,
    // Laws 2000: 0,1–0,5) als Nährstoff zurück — reicht die Schicht bis zum Grund, kehrt alles zurück (das Sediment). Der Export
    // bleibt in der Säule: er sinkt unter die Schicht und auf den Grund, wird dort zu Nitrat (die Remineralisierung, Martin et al. 1987;
    // das Sediment des Schelfs gibt 20–80 % des Bedarfs zurück, Rowe et al. 1975 · Nixon 1981) und kehrt mit der nächsten
    // Einmischung zurück, im Anteil der Lage an der Säule unter ihr (`R`) — bis hier verließ er die Welt: die Säule von 13,6 m
    // zehrte ihr Nitrat in vier Jahren auf Chl 0,002, die von 30 m auf 0,000, der Schelf trug weniger als der offene Ozean. Vertieft sich
    // die Schicht, mischt sie Wasser von unten ein
    // (Nitrat N(z) = N_tief · (1 − e^(−z/z_N))) und verdünnt das Plankton; Auftrieb und Mündung (`zufuhr`, 1/d) ziehen N zu N_tief.
    // Das Jahr ist periodisch eingeschwungen (vier Jahre, gelesen das letzte). Die Bänder: die Blüte des Nordatlantiks bei 50° N im
    // Mai, des Südozeans bei 50° S im Dezember (Dandonneau et al. 2004, Deep-Sea Res. II 51:303, SeaWiFS) — das Gesetz trifft bei
    // 50,5° den Monat 2,4 nach dem Frühlings-Äquinoktium (Mai ≈ 1,8, Dezember ≈ 2,8); die Subtropen (Maximum im Winter, 20°: Juli
    // bzw. Januar) trifft es nicht (es blüht dort im Frühjahr: N² und Nitraklin sind ein Band, keine Funktion der Breite).
    // DIE STREUSCHICHT folgt einer Isolume: das Zooplankton steht, wo das Licht E_iso = 10⁻⁷ µmol m⁻² s⁻¹ beträgt (Aksnes et al.
    // 2017, Sci. Adv. 3:e1602468: der Median der Tagestiefe, K 0,033–0,064 m⁻¹, Tiefe 200–1 000 m; Klevjer et al. 2016: 350–590 m),
    // unter der Schicht klares Wasser K_w, in ihr K_d des Chlorophylls; nachts steigt es mit dem Dämmer- und Sternlicht. Die
    // Säule begrenzt sie (am Grund steht die Schicht still). Leser: das Medium des Wassers (`gewaesserOptik` mit `chl`, über den
    // Wirt `_wasserMedium`: Trübe und Farbe des Sees, des Meers, der Ferne) und der Planet-Faden (die Antwort des Orts, `delta.plankton`).
    const PLANKTON_GESETZ = Object.freeze({
        // die Einstrahlung: der Stern oben ist der des Planeten (planet-core `ortQuelle`: s0 · sternFluss, Kopp & Lean 2011), am Boden
        // 185 von 340 W/m² im globalen Mittel (Wild et al. 2013, Clim. Dyn. 40:3107 → 0,54), PAR 43 % des Kurzwelligen, 4,57 µmol/J
        // (McCree 1972) → mol je Tag 0,395 je W/m²
        durchlass: 0.54,
        par: 0.43,
        umolJeJ: 4.57,
        // die Durchmischung: α 2·10⁻⁴ 1/K (Meerwasser 10–15 °C), ρc_p 4,09 MJ m⁻³ K⁻¹, u* 0,0087 m/s (Wind 7 m/s, C_D 1,3·10⁻³),
        // κ 0,4 (von Kármán), N² 10⁻⁵ s⁻² (die Hauptsprungschicht), die flachste Schicht 10 m (der Wind hält sie offen)
        alpha: 2e-4,
        rhoCp: 1025 * 3990,
        uStern: 0.0087,
        kappa: 0.4,
        n2: 1e-5,
        hMin: 10,
        // das Wachstum: μmax 0,76 1/d (Eppley 1972 bei 4 °C, dem Wasser der Frühjahrs-Blüte: 0,851·1,066^T Verdopplungen),
        // I_k 4 mol m⁻² d⁻¹ (100 µmol m⁻² s⁻¹ über 12 h, Sakshaug et al. 1997: 50–150), k_N 0,5 mmol N/m³ (Eppley 1969: 0,1–1)
        muMax: 0.76,
        ic: 1.3,
        ik: 4,
        kN: 0.5,
        // der Fraß wächst mit der Beute: g/K_g = 1 d⁻¹/(1 mmol N m⁻³) (Fasham, Ducklow & McKelvie 1990) × Z:P 0,3 (gesetzt)
        m2: 0.3,
        export: 0.3,
        // das Nitrat unter der Schicht: 15 mmol/m³ (World Ocean Atlas, mittlere und hohe Breiten 10–20), die Nitraklin-Skala 100 m;
        // Chlorophyll je Stickstoff 1,58 mg/mmol (C:N 6,6 Redfield, C:Chl 50)
        nTief: 15,
        zN: 100,
        chlJeN: 1.58,
        cJeN: 6.625,
        // K_d(490) = 0,0166 + 0,0773 · Chl^0,6715 (Morel & Maritorena 2001); unter der Schicht klares Wasser K 0,033 (Aksnes 2017)
        kdW: 0.0166,
        kdChl: Object.freeze([0.0773, 0.6715]),
        kTief: 0.033,
        // die Säule des Typs, wenn der Leser keinen Ort reicht: das Meer der offene Ozean, im Mittel 3 682 m (Charette & Smith 2010,
        // Oceanography 23:112), der See im Mittel 3,9 m (Messager et al. 2016, Nat. Commun. 7:13603, HydroLAKES)
        saeule: Object.freeze({ meer: 3682, see: 3.9 }),
        // der Ort des Typs, wenn der Leser keinen reicht (ein Studio ohne Welt, `gewaesserOptik` ohne chl): die Breite der Bühne
        // (welt-licht BUEHNE_BAHN, atan(0,4 · √½) = 15,8°) am Körper der Heimat (planet-core `PLANET_ERDE`: Schiefe 23,44° und Schwere —
        // die Bühne trägt Schiefe 0, ein Jahr ohne Jahreszeit mischt nie: Chl 0,000). Bis E5 hielt die Zeile Schiefe und Norm-Schwere
        // 9,80665 m/s² selbst (−0,0045 m/s² neben der Schwere des Ankers, GRS80)
        ohneOrt: Object.freeze({ breite: Math.atan(0.4 * Math.SQRT1_2) }),
        // die Streuschicht: E_iso 10⁻⁷ µmol m⁻² s⁻¹ (Aksnes 2017); das Licht am Spiegel: die Sonne (1 361 · sin h · 0,54 · 0,43 ·
        // 4,57 µmol), im Horizont 7,6 µmol (400 lx, 53 lx je µmol), die Dämmerung fällt 0,4 Dekaden je Grad (Rozenberg 1966), das
        // Sternlicht 2·10⁻⁵ µmol (10⁻³ lx)
        eIso: 1e-7,
        eHorizont: 7.6,
        daemmerDekJeGrad: 0.4,
        eStern: 2e-5,
        get tage() {
            return TEMPERATUR.jahrTage; // die Tage des Jahrs der Säule: das Jahr des Planeten (einheit5; bis hier 365 als eigene Zahl)
        },
        jahre: 4,
        schritte: 8,
    });
    const _planktonMemo = new Map();
    // DER PLANET IST DIE QUELLE DES ORTS (E5): Sonne, Stern und Schwere liest das Plankton beim Planeten (planet-core `ortQuelle`:
    // der Lauf der Sonne auf der Kepler-Ellipse, Meeus Kap. 25/28, die Tages-Einstrahlung oben nach Berger 1978) — am Körper der
    // Welt (Schiefe `neigung`, Schwere `g`), sonst der Heimat (`PLANET_ERDE`). KERN-PFLICHT: ohne planet-core bricht der Ruf beim
    // Namen (cores.manifest.json `liest`). Bis E5 rechnete das Plankton die Deklination auf dem Kreis (δ = asin(sin ε·sin 2πp): bis
    // 1,49° neben Meeus, kein Abstand der Ellipse, keine Zeitgleichung) und hielt die Solarkonstante selbst.
    function _planet() {
        const Q = globalThis.__planetCore;
        if (!Q || typeof Q.ortQuelle !== "function")
            throw new Error("gelaende-core: der Planet fehlt (planet-core.js `ortQuelle`) — Sonne, Stern und Schwere des Orts liest das Plankton dort");
        return Q;
    }
    function _planktonOrt(breite, phase, neigung, g) {
        const Q = _planet();
        return Q.ortQuelle(breite, phase, Object.assign({}, Q.PLANET_ERDE, { neigungRad: neigung, g }));
    }
    function _planktonEinstrahlung(phi, p, neigung) {
        return _planktonOrt(phi, p, neigung, 0).tagQ * PLANKTON_GESETZ.durchlass;
    }
    // DAS JAHR DER SÄULE → { chl, h } je Tag (Float64Array, Tag 0 = das lokale Frühlings-Äquinoktium, `seasonPhase` 0), `mittel`
    // das Jahresmittel des Chlorophylls. Die Breite φ (die Phase ist lokal: beide Halbkugeln blühen in ihrem Frühjahr; der Süden hat
    // seinen Sommer am Perihel: der Abstand zur Sonne trägt die Einstrahlung oben ±3,4 %), `neigung` die
    // Schiefe des Planeten (rad), `tiefeM` die Säule, `zufuhr` Auftrieb + Mündung (1/d), `g` die Schwere der Welt (m/s², der Auftrieb
    // der Konvektion B = g·α·Q/ρc_p — je Welt ihr Gesetz). Der Speicher hält die FUNKTION je Klasse
    // (½°, 5 % Tiefe, 0,005/d), nie ein Feld der Welt. DIE PRIMÄRPRODUKTION (karte2.leben.wasser.netz#3): im selben Lauf die
    // Aufnahme μ·P über die Schicht h im letzten Jahr, `pp` in gC m⁻² a⁻¹ (Redfield C:N 6,625 · 12 mg C je mmol) — die Größe,
    // der der Fisch folgt (Ryther 1969: offener Ozean 50, Küste 100, Auftrieb 300 gC m⁻² a⁻¹); Leser: tetrapoda `fischNetz`.
    function planktonJahr(breite, neigung, tiefeM, zufuhr, g) {
        const P = PLANKTON_GESETZ;
        if (!(tiefeM > 0)) throw new Error("gelaende-core planktonJahr: keine Säule (tiefeM)");
        // die Schwere ist ein Wert der Welt (die DSL `gravity` setzt 0 … 30): g = 0 ist ein Gesetz (kein Auftrieb, B = 0 — die
        // Säule mischt nicht konvektiv, die Schicht bleibt stehen), nur eine FEHLENDE Schwere wirft
        if (!(Number.isFinite(g) && g >= 0)) throw new Error("gelaende-core planktonJahr: keine Schwere der Welt (g)");
        const bQ = Math.round((breite * 180) / Math.PI / 0.5) * 0.5; // mit dem Vorzeichen: der Sommer des Südens steht am Perihel
        const tQ = Math.exp(Math.round(Math.log(tiefeM) / 0.05) * 0.05);
        const zQ = Math.round((zufuhr || 0) / 0.005) * 0.005;
        const nQ = Math.round(neigung * 1e4) / 1e4;
        const key = bQ + ":" + tQ.toFixed(3) + ":" + zQ + ":" + nQ + ":" + g;
        let J = _planktonMemo.get(key);
        if (J) return J;
        const phi = (bQ * Math.PI) / 180;
        const T = P.tage;
        const Qs = new Float64Array(T);
        let Qm = 0;
        for (let t = 0; t < T; t++) Qm += Qs[t] = _planktonEinstrahlung(phi, (t + 0.5) / T, nQ);
        Qm /= T;
        const nAt = (z) => P.nTief * (1 - Math.exp(-z / P.zN));
        const mVerlust = (P.muMax * P.ic) / (P.ic + P.ik);
        const molJeW = (P.par * P.umolJeJ * 86400) / 1e6;
        const dt = 1 / P.schritte;
        let h = Math.min(tQ, P.hMin),
            N = nAt(h),
            Ph = 0.1,
            R = 0;
        const chl = new Float64Array(T);
        const hs = new Float64Array(T);
        let pp = 0;
        for (let j = 0; j < P.jahre; j++)
            for (let t = 0; t < T; t++) {
                const Q = Qs[t] - Qm;
                const B = (g * P.alpha * Math.abs(Q)) / P.rhoCp;
                let h2 = h;
                if (Q < 0) h2 = Math.sqrt(h * h + (2 * B * 86400) / P.n2);
                else if (B > 0) {
                    const L = (P.uStern * P.uStern * P.uStern) / (P.kappa * B);
                    if (L < h) h2 = Math.max(L, P.hMin);
                }
                h2 = Math.min(h2, tQ);
                if (h2 > h) {
                    // die Einmischung: das Nitrat der Lage h … h2 (das Integral von N(z)), das Plankton verdünnt
                    const nE = (P.nTief * (h2 - h) - P.nTief * P.zN * (Math.exp(-h / P.zN) - Math.exp(-h2 / P.zN))) / (h2 - h);
                    // dazu der Export, der unter der Schicht liegt (`R`), im Anteil der eingemischten Lage
                    const r = (R * (h2 - h)) / (tQ - h);
                    R -= r;
                    N = (N * h + nE * (h2 - h) + r) / h2;
                    Ph = (Ph * h) / h2;
                }
                h = h2;
                const I0 = Qs[t] * molJeW;
                for (let s = 0; s < P.schritte; s++) {
                    const kd = P.kdW + P.kdChl[0] * Math.pow(Math.max(Ph * P.chlJeN, 1e-4), P.kdChl[1]);
                    const I = (I0 * (1 - Math.exp(-kd * h))) / (kd * h);
                    const mu = P.muMax * (I / (I + P.ik)) * (N / (N + P.kN));
                    const m = (2 * mVerlust * I) / (I + P.ic) + P.m2 * Ph;
                    const dP = (mu - m) * Ph * dt;
                    if (j === P.jahre - 1) pp += mu * Ph * dt * h;
                    const e = h < tQ ? P.export : 0;
                    N = Math.max(0, N + (-mu * Ph + (1 - e) * m * Ph) * dt + zQ * (P.nTief - N) * dt);
                    R += e * m * Ph * dt * h;
                    Ph = Math.max(1e-4, Ph + dP);
                }
                if (j === P.jahre - 1) {
                    chl[t] = Ph * P.chlJeN;
                    hs[t] = h;
                }
            }
        // der Bestand der Säule: das Phytoplankton der Mischschicht im Jahresmittel (Chl × h, C:Chl = cJeN·12/chlJeN ≈ 50) als
        // `phytoC` gC m⁻² — der Anker des Größenspektrums (tetrapoda `fischSpektrum`), unabhängig von der Kette der Verzehrer
        let mittel = 0;
        let bestand = 0;
        for (let t = 0; t < T; t++) (mittel += chl[t]), (bestand += chl[t] * hs[t]);
        J = Object.freeze({ chl, h: hs, mittel: mittel / T, tiefeM: tQ, pp: (pp * P.cJeN * 12) / 1000, phytoC: (((bestand / T) / P.chlJeN) * P.cJeN * 12) / 1000 });
        if (_planktonMemo.size > 256) _planktonMemo.clear();
        _planktonMemo.set(key, J);
        return J;
    }
    // DAS PLANKTON AM ORT JETZT → { chl (mg/m³), mld (m) }: die Säule am Tag der Phase (linear zwischen den Tagen)
    function plankton(breite, neigung, phase, tiefeM, zufuhr, g) {
        const J = planktonJahr(breite, neigung, tiefeM, zufuhr, g);
        const T = PLANKTON_GESETZ.tage;
        const f = (((phase % 1) + 1) % 1) * T - 0.5;
        const i0 = (Math.floor(f) + T) % T;
        const i1 = (i0 + 1) % T;
        const w = f - Math.floor(f);
        return { chl: J.chl[i0] * (1 - w) + J.chl[i1] * w, mld: J.h[i0] * (1 - w) + J.h[i1] * w, mittel: J.mittel };
    }
    // DAS PLANKTON DES GEWÄSSER-TYPS: die KLARHEIT des Typs ist sein Band (`GEWAESSER_OPTIK`, im Jahresmittel), das Gesetz trägt
    // den Gang des Jahrs — chl = chlRef · chl(t)/chl̄; chlRef der Trophie-Index des Bands (Carlson 1977: TSI = 10 · (6 − ln SD/ln 2)
    // = 10 · (6 − (2,04 − 0,68 · ln Chl)/ln 2)). Fließendes Wasser trägt kein Plankton (die Verweilzeit, Reynolds 1994): null.
    function planktonTyp(art, breite, neigung, phase, tiefeM, g) {
        const r = planktonAnker(art, breite, neigung, g);
        if (!r) return null;
        const t = tiefeM > 0 ? tiefeM : PLANKTON_GESETZ.saeule[art];
        const o = plankton(breite, neigung, phase, t, 0, g);
        return (r * o.chl) / o.mittel;
    }
    // DIE PRODUKTION DES GEWÄSSER-TYPS (gC m⁻² a⁻¹): dieselbe Säule wie `planktonTyp`, gehalten am Band des Typs (pp · chlRef/chl̄ —
    // der Typ trägt seine Trophie, das Gesetz die Säule); fließendes Wasser: null. Leser: der Schwarm im stehenden Wasser (stamm
    // `_fischZelle` → tetrapoda `fischNetz`).
    function produktionTyp(art, breite, neigung, tiefeM, g) {
        const r = planktonAnker(art, breite, neigung, g);
        if (!r) return null;
        const J = planktonJahr(breite, neigung, tiefeM > 0 ? tiefeM : PLANKTON_GESETZ.saeule[art], 0, g);
        return (J.pp * r) / J.mittel;
    }
    // trägt der Typ Plankton (stehendes Wasser: See und Meer)? Der Leser des Wirts vor `planktonTyp`
    function planktonTraeger(art) {
        const A = GEWAESSER_OPTIK.arten[art];
        return !!A && !A.fliesst;
    }
    // DIE TROPHIE DES TYPS (mg/m³ im Jahresmittel): das Meer der OFFENE OZEAN des Gesetzes an der Breite der Welt (die Säule
    // saeule.meer, ohne Zufuhr; ohne Ort `ohneOrt`) — Case 1, kein Band; der See sein Band (`planktonRef`)
    function planktonAnker(art, breite, neigung, g) {
        const A = GEWAESSER_OPTIK.arten[art];
        const O = PLANKTON_GESETZ.ohneOrt;
        const E = breite == null && A && A.fall1 ? _planet().PLANET_ERDE : null;
        if (A && A.fall1)
            return E
                ? planktonJahr(O.breite, E.neigungRad, PLANKTON_GESETZ.saeule[art], 0, E.g).mittel
                : planktonJahr(breite, neigung, PLANKTON_GESETZ.saeule[art], 0, g).mittel;
        return planktonRef(art);
    }
    function planktonRef(art) {
        const A = GEWAESSER_OPTIK.arten[art];
        if (!A || A.fliesst || A.fall1) return null;
        const sd = Math.sqrt(A.band[0] * A.band[1]);
        const tsi = 10 * (6 - Math.log(sd) / Math.LN2);
        return Math.exp((2.04 - (6 - tsi / 10) * Math.LN2) / 0.68);
    }
    // DIE STREUSCHICHT AM ORT JETZT → { tiefeM, lichtUmol }: die Tiefe der Isolume E_iso unter dem Licht am Spiegel (`tag` 0..1,
    // 0,5 der Mittag) über K_d der Schicht (mld, chl) und K_w darunter, begrenzt von der Säule
    function streuSchicht(breite, neigung, phase, tag, tiefeM, zufuhr, g) {
        const P = PLANKTON_GESETZ;
        const o = plankton(breite, neigung, phase, tiefeM, zufuhr, g);
        // die Sonne des Orts zur Uhr `tag`: Deklination und Zeitgleichung aus dem Lauf des Planeten (der Stundenwinkel der wahren
        // Sonne wie welt-licht `sonnenStunde`: H = 2π(tag − ½) + E)
        const Q = _planktonOrt(breite, phase, neigung, g);
        const d = Q.lauf.dekl;
        const H = 2 * Math.PI * (tag - 0.5) + Q.lauf.zeit;
        const sh = Math.sin(breite) * Math.sin(d) + Math.cos(breite) * Math.cos(d) * Math.cos(H);
        const hGrad = (Math.asin(Math.max(-1, Math.min(1, sh))) * 180) / Math.PI;
        const sonne = Q.s0 * Math.max(0, sh) * P.durchlass * P.par * P.umolJeJ;
        const E = sonne + P.eHorizont * Math.pow(10, P.daemmerDekJeGrad * Math.min(0, hGrad)) + P.eStern;
        const tau = Math.log(E / P.eIso);
        const kd = P.kdW + P.kdChl[0] * Math.pow(Math.max(o.chl, 1e-4), P.kdChl[1]);
        const z = tau <= kd * o.mld ? tau / kd : o.mld + (tau - kd * o.mld) / P.kTief;
        return { tiefeM: Math.min(z, tiefeM), lichtUmol: E, chl: o.chl, mld: o.mld };
    }

    // DER MÄANDER (K16, Prüfung Runde 2: „ein linealgerader Fluss — der Kern hat keinen Mäander-Term"): die Bahn eines Fluss-
    // Glieds der Ebenen 0 und 1 ist die sinus-erzeugte Kurve (Langbein & Leopold 1966) — die Richtung schwingt mit der
    // Bogenlänge, θ(s) = ω·cos(2π·s/M), die Kurve kleinster Krümmungs-Varianz. Die Wellenlänge auf der Sehne λ ≈ 11 Breiten
    // (Leopold & Wolman 1960, ±15 % je Glied), ω = 1,2 rad: Sinuosität M/λ = 1/J0(ω) ≈ 1,49, kleinster Krümmungs-Radius
    // Rc = M/(2π·ω) ≈ 2,2 Breiten (Soll 2–3). Ein Glied trägt n = round(Sehne/λ) ganze Wellen: die Bahn verlässt und erreicht
    // ihre Knoten auf der Sehne und unter demselben Winkel — die Knicke sind die des Netzes, keiner mehr. Sie bleibt in der
    // Aue (halbe Amplitude ≤ Aue F − Breite, sonst ein kleineres ω) und streckt sich mit dem Gefälle (voll bis 0,4 %, gerade
    // ab 1,5 %: der Gebirgsbach mäandriert nicht). Leser: die Fläche (die Aue fällt quer zur BAHN), die Mündung der Zuflüsse
    // (auf der Bahn) und das Wasser (`flussLaeufe` trägt je Glied die Bahn, die Hydrosphäre legt Kanal und Spiegel darauf).
    const MAEANDER = Object.freeze({
        lambdaBreiten: 11,
        streuung: 0.3,
        omega: 1.2,
        gefaelleVoll: 0.004,
        gefaelleNull: 0.015,
        gestreckt: 0.25,
        stufen: 12,
        tafel: 128,
        knick: 0.6,
    });
    // Die Kurve je ω-Stufe, EINMAL beim Laden: über eine Welle (φ = 2π·s/M) X(φ) und Y(φ) in Wellenlängen der Sehne
    // (X(2π) = 1), dazu Y über X gleichmäßig (die Fläche fragt am Ort auf der Sehne; X steigt streng, ω < π/2), die größte
    // |Y| (der Raum in der Aue) und der Bogen je Wellenlänge M/λ.
    const MAEANDER_KURVE = (() => {
        const n = MAEANDER.tafel;
        const fein = 16 * n;
        const d = (2 * Math.PI) / fein;
        const stufen = [];
        for (let o = 0; o <= MAEANDER.stufen; o++) {
            const om = (MAEANDER.omega * o) / MAEANDER.stufen;
            const xs = new Float64Array(fein + 1);
            const ys = new Float64Array(fein + 1);
            for (let k = 0; k < fein; k++) {
                const th = om * Math.cos((k + 0.5) * d);
                xs[k + 1] = xs[k] + Math.cos(th) * d;
                ys[k + 1] = ys[k] + Math.sin(th) * d;
            }
            const L = xs[fein];
            const phiX = new Float64Array(n + 1);
            const phiY = new Float64Array(n + 1);
            for (let k = 0; k <= n; k++) {
                phiX[k] = xs[k * 16] / L;
                phiY[k] = ys[k * 16] / L;
            }
            const yX = new Float64Array(n + 1);
            let q = 0;
            for (let j = 0; j <= n; j++) {
                const X = (j / n) * L;
                while (q < fein - 1 && xs[q + 1] < X) q++;
                const f = xs[q + 1] > xs[q] ? Math.min(1, Math.max(0, (X - xs[q]) / (xs[q + 1] - xs[q]))) : 0;
                yX[j] = (ys[q] + (ys[q + 1] - ys[q]) * f) / L;
            }
            let ymax = 0;
            for (let k = 0; k <= fein; k++) ymax = Math.max(ymax, Math.abs(ys[k]) / L);
            // DIE KNICKE DER WELLE (die Abtastung folgt der Krümmung): die Orte φ/2π, an denen die Richtung θ = ω·cos φ um je
            // höchstens `knick` springt — dicht im Scheitel (dort die Krümmung), weit an der Querung (dort keine). Je halbe
            // Welle ⌈2ω/knick⌉ Stücke, mindestens zwei: bei ω 1,2 acht je Welle (bis 13.10. zwölf gleich verteilte, die
            // 2,3- bis 2,5-fache Punktzahl der Sehne bei demselben größten Sprung), bei kleinem ω vier.
            const halb = Math.max(2, Math.ceil((2 * om) / MAEANDER.knick));
            const knicke = [];
            for (let k = 0; k <= halb; k++) knicke.push(Math.acos(1 - (2 * k) / halb) / (2 * Math.PI));
            for (let k = halb - 1; k >= 0; k--) knicke.push(1 - Math.acos(1 - (2 * k) / halb) / (2 * Math.PI));
            stufen.push({ omega: om, bogen: (2 * Math.PI) / L, phiX, phiY, yX, ymax, knicke });
        }
        return stufen;
    })();
    // Der Versatz der Bahn quer zur Sehne an t ∈ [0, 1] (m, links positiv; 0 an beiden Knoten).
    function bahnVersatz(s, t) {
        const yX = MAEANDER_KURVE[s.mo].yX;
        let X = t * s.mn;
        X -= Math.floor(X);
        const f = X * MAEANDER.tafel;
        const j = f | 0;
        const y = j >= MAEANDER.tafel ? yX[MAEANDER.tafel] : yX[j] + (yX[j + 1] - yX[j]) * (f - j);
        return s.mv * s.ml * y;
    }
    // Die Bahn eines Segments als Punkte (Abstand ≤ `schritt` m auf dem Bogen, zwischen zwei Punkten springt die Richtung um
    // höchstens `knick` — die Knicke der Welle, `MAEANDER_KURVE`): je Punkt der Ort auf der Sehne t, die Lage (x, z), die
    // Bogenlänge s ab dem Knoten und die Richtung (fx, fz). Ohne Mäander die Sehne.
    function bahnPunkte(s, schritt) {
        const len = Math.sqrt(s.len2);
        const ux = s.ex / len;
        const uz = s.ez / len;
        const P = [];
        if (!s.mo) {
            const m = Math.max(1, Math.ceil(len / schritt));
            for (let q = 0; q <= m; q++) {
                const t = q / m;
                P.push({ t, x: s.ax + s.ex * t, z: s.az + s.ez * t, s: len * t, fx: ux, fz: uz });
            }
            return P;
        }
        const K = MAEANDER_KURVE[s.mo];
        const M = K.bogen * s.ml;
        const n = MAEANDER.tafel;
        const kn = K.knicke;
        // der Punkt am Anteil ph ∈ [0, 1] der Welle w
        const punkt = (w, ph) => {
            const f = ph * n;
            const j = Math.min(n - 1, f | 0);
            const r = f - j;
            const X = K.phiX[j] + (K.phiX[j + 1] - K.phiX[j]) * r;
            const Y = K.phiY[j] + (K.phiY[j + 1] - K.phiY[j]) * r;
            const t = (w + X) / s.mn;
            const y = s.mv * s.ml * Y;
            const th = s.mv * K.omega * Math.cos(2 * Math.PI * ph);
            const c = Math.cos(th);
            const sn = Math.sin(th);
            P.push({
                t,
                x: s.ax + s.ex * t - uz * y,
                z: s.az + s.ez * t + ux * y,
                s: (w + ph) * M,
                fx: ux * c - uz * sn,
                fz: uz * c + ux * sn,
            });
        };
        for (let w = 0; w < s.mn; w++)
            for (let k = 0; k + 1 < kn.length; k++) {
                const a = kn[k];
                const b = kn[k + 1];
                const teile = Math.max(1, Math.ceil((M * (b - a)) / schritt));
                for (let u = 0; u < teile; u++) punkt(w, a + ((b - a) * u) / teile);
            }
        punkt(s.mn - 1, 1);
        return P;
    }

    // Das Talprofil eines Segments (Ebene, Auen-Breite F, Flanken-Breite W, Form b, Stil) — die Segmente einer Knoten-Zelle
    // sind die, deren Reichweite (F + W, im Tafelland die Schicht-Treppe) die Zelle berührt. Die Ebenen 0 und 1 tragen ihren
    // Mäander (Stufe mo, Wellen mn, Wellenlänge ml, Seite mv; mo 0: die Sehne).
    // DAS PROFIL STEHT AM KNOTEN (w28-ankunft-faden): es ist eine Funktion des Knotens allein (Unterlieger, Sohle, Großform,
    // Einzugsgebiet — jedes davon steht schon an ihm), gebaut EINMAL (`profilBau` zählt je Ebene, der Leser ist die Gelände-Linse
    // `netzZaehler`). Bis hier baute jede neue Zelle die Profile ihrer 25 bzw. 49 Knoten neu, dichte Raster jedes bis zu 49-mal.
    // Das Einzugsgebiet liest nur das Profil der Ebenen 0 und 1 (Aue F, Mäander) — die Ebene 2 fragt es nicht: bis hier zählte
    // jeder Rinnen-Knoten seine Oberlieger rekursiv stromauf für eine Zahl ohne Leser. Dieselbe Höhe bis aufs Bit
    // (GTX 1050, 3 936 Punkte des Feld-Panoramas 8–40 km: 2,84 → 1,69 s; Ring 13 056 Punkte 0,30 → 0,18 s).
    // DIE AUEN-BREITE F (m, von der Mittellinie zur Kante der Aue) eines Laufs der Ebene k mit dem Einzugsgebiet Am2 (m²), `aue`
    // der Regler der Landform — EIN Gesetz: das Talprofil (`segmentNeu`) und die Aue des Pegels (`pegelBett`) lesen es.
    function auenBreite(k, Am2, aue) {
        return k === 0 ? aue * 30 * Math.pow(Am2 / 1e6, 0.4) : k === 1 ? aue * 16 * Math.pow(Am2 / 1e5, 0.45) : 3;
    }
    function segment(N, kn) {
        if (kn.seg !== undefined) return kn.seg;
        N.profilBau[kn.k]++;
        return (kn.seg = segmentNeu(N, kn));
    }
    function segmentNeu(N, kn) {
        knotenFluss(N, kn);
        const bed = knotenSohle(N, kn);
        if (kn.k === 0 && !kn.fluss) return null;
        const t = kn.fluss || kn.aus;
        const gf = knotenGf(N, kn);
        const P = N.P;
        const S = N.S[kn.k];
        const Am2 = kn.k <= 1 ? knotenA(N, kn) * S * S : 0;
        const ex = t.x - kn.x;
        const ez = t.z - kn.z;
        const F = auenBreite(kn.k, Am2, P.aue);
        const W = (kn.k === 0 ? 0.36 : kn.k === 1 ? 0.3 : 0.34) * S * (0.85 + 0.3 * zufall(N.sh, kn.i, kn.j, 40 + kn.k));
        const b = kn.k === 0 ? P.talForm + (2 - P.talForm) * gf.trog : kn.k === 1 ? P.talForm + 0.3 : 1.2;
        const stil = kn.k === 0 ? gf.stil : 0;
        let reach = F + W;
        if (stil > 0.001) {
            const M = schichtMass(N);
            reach = Math.max(reach, F + 140 + Math.ceil((gf.rel + 40) / M.T) * M.per);
        }
        let mo = 0;
        let mn = 0;
        let ml = 0;
        let mv = 1;
        if (kn.k <= 1) {
            const len = Math.hypot(ex, ez) || 1;
            const w = flussBreite(Am2);
            const lam0 =
                MAEANDER.lambdaBreiten *
                w *
                (1 + MAEANDER.streuung * (zufall(N.sh, kn.i, kn.j, 50 + kn.k) - 0.5));
            const n = Math.round(len / lam0);
            if (n >= 1) {
                const lam = len / n;
                const gefaelle = (bed - t.bed) / len;
                // gestreckt heißt nie lineal-gerade: der steile Lauf behält ein Viertel des ω (Sinuosität ≈ 1,02)
                const voll = 1 - glatt(MAEANDER.gefaelleVoll, MAEANDER.gefaelleNull, gefaelle);
                let o = Math.floor(MAEANDER.stufen * (MAEANDER.gestreckt + (1 - MAEANDER.gestreckt) * voll) + 1e-9);
                while (o > 0 && MAEANDER_KURVE[o].ymax * lam > F - w) o--;
                if (o > 0) {
                    mo = o;
                    mn = n;
                    ml = lam;
                    mv = zufall(N.sh, kn.i, kn.j, 52 + kn.k) < 0.5 ? -1 : 1;
                }
            }
        }
        return {
            ax: kn.x,
            az: kn.z,
            ex,
            ez,
            len2: ex * ex + ez * ez || 1,
            ba: bed,
            bb: t.bed,
            F,
            W,
            b,
            stil,
            reach,
            reach2: reach * reach,
            mo,
            mn,
            ml,
            mv,
            von: kn, // der Knoten des Segments (eine Mündung darauf ist ein Zufluss, keine Senke: `flussLaeufe`)
        };
    }
    // Die Zelle trägt zwei Listen: `alle` (die Box der Rinne samt Reichweite trifft die Zelle — die Mündung sucht darin den
    // tiefsten Punkt) und `nah` (die Rinne selbst kommt der Zelle näher als ihre Reichweite: nur sie kann eine Spalte der
    // Zelle formen — die Fläche fragt keine Rinne, deren Profil dort nie greift; dieselbe Höhe bis aufs Bit).
    function zelle(N, k, ci, cj) {
        const Z = N.zLetzt[k];
        if (Z.ci === ci && Z.cj === cj) return Z.z;
        const M = N.zellen[k];
        const key = ci * 67108864 + cj;
        let z = M.get(key);
        if (!z) z = zelleNeu(N, k, ci, cj, M, key);
        Z.ci = ci;
        Z.cj = cj;
        Z.z = z;
        return z;
    }
    function zelleNeu(N, k, ci, cj, M, key) {
        const S = N.S[k];
        const x0 = ci * S;
        const z0 = cj * S;
        const r = k === 0 ? 2 : 3;
        const z = [];
        for (let j = cj - r; j <= cj + r; j++)
            for (let i = ci - r; i <= ci + r; i++) {
                const s = segment(N, knoten(N, k, i, j));
                if (!s) continue;
                // Abstand Segment ↔ Zellen-Rechteck (konservativ: Abstand der Segment-Box)
                const mnx = Math.min(s.ax, s.ax + s.ex) - s.reach;
                const mxx = Math.max(s.ax, s.ax + s.ex) + s.reach;
                const mnz = Math.min(s.az, s.az + s.ez) - s.reach;
                const mxz = Math.max(s.az, s.az + s.ez) + s.reach;
                if (mxx < x0 || mnx > x0 + S || mxz < z0 || mnz > z0 + S) continue;
                z.push(s);
            }
        const e = { alle: z, nah: z.filter((s) => streckeTrifft(s, x0, z0, S, s.reach + 0.001)) };
        if (M.size > 300000) M.clear();
        M.set(key, e);
        return e;
    }
    // Trifft die Strecke A → A + e das Rechteck [x0, x0 + S] × [z0, z0 + S], um r erweitert? (Liang-Barsky; die Ecken des
    // erweiterten Rechtecks sind eckig — die Probe hält jede Rinne, die näher als r kommt, und ein Millimeter Rand die Rundung.)
    function streckeTrifft(s, x0, z0, S, r) {
        const p = [-s.ex, s.ex, -s.ez, s.ez];
        const q = [s.ax - (x0 - r), x0 + S + r - s.ax, s.az - (z0 - r), z0 + S + r - s.az];
        let t0 = 0;
        let t1 = 1;
        for (let i = 0; i < 4; i++) {
            if (p[i] === 0) {
                if (q[i] < 0) return false;
                continue;
            }
            const v = q[i] / p[i];
            if (p[i] < 0) {
                if (v > t1) return false;
                if (v > t0) t0 = v;
            } else {
                if (v < t0) return false;
                if (v < t1) t1 = v;
            }
        }
        return true;
    }
    // DIE SCHICHT-PERIODE (T5) — EINE Quelle für Treppe, Reichweite und Schicht-Ort: eine Schicht der Mächtigkeit T ist die
    // weiche Lage (Schutthang am Ruhewinkel), die harte Lage (`hartAnteil` · T am Kliff-Winkel) und die Bank (T/2). Monument
    // Valley: das Kliff des de-Chelly-Sandsteins über dem Schutthang des Organ-Rock-Schiefers, je etwa die Hälfte.
    function schichtMass(N) {
        if (N.schicht) return N.schicht;
        const T = N.P.schichtDicke;
        const hc = N.P.hartAnteil * T;
        const hs = T - hc;
        const wS = hs / N.ts;
        const wC = hc / N.tc;
        const wB = 0.5 * T;
        N.schicht = { T, hs, hc, wS, wC, wB, per: wS + wC + wB };
        return N.schicht;
    }
    // Der Anstieg der Schicht-Treppe über die Distanz u jenseits der Aue: Pediment, dann je Schicht Schutthang, Kliff und
    // eine Bank (`schichtMass`).
    function treppe(N, u) {
        const ped = 140;
        if (u <= ped) return u * N.tp;
        let r = u - ped;
        const M = schichtMass(N);
        const tb = N.tp * 0.5;
        const L = Math.floor(r / M.per);
        r -= L * M.per;
        let h = ped * N.tp + L * (M.T + M.wB * tb);
        if (r < M.wS) return h + r * N.ts;
        h += M.hs;
        r -= M.wS;
        if (r < M.wC) return h + r * N.tc;
        return h + M.hc + (r - M.wC) * tb;
    }
    // Die Neigung der Schicht-Treppe an u (dieselben Abschnitte wie `treppe`): Pediment, Schutthang, Kliff, Bank.
    function treppeHang(N, u) {
        if (u <= 140) return N.tp;
        const M = schichtMass(N);
        let r = (u - 140) % M.per;
        if (r < M.wS) return N.ts;
        r -= M.wS;
        return r < M.wC ? N.tc : N.tp * 0.5;
    }
    // DER SCHUTT DER TREPPE an u (K17): der Abschnitt Schutthang (dieselben Abschnitte wie `treppe`) trägt den Schutt seines
    // Kliffs — 1, bis die Wand beginnt (weich über 1 m in sie hinein), am Fuß über 2 m aus dem Pediment bzw. der Bank. Das
    // Pediment, das Kliff und die Bank tragen keinen (das Kliff ist Fels, die Steile des Netzes legt ihn).
    function treppeSchutt(N, u) {
        if (u <= 140) return 0;
        const M = schichtMass(N);
        const r = (u - 140) % M.per;
        return glatt(0, 2, r) * (1 - glatt(M.wS, M.wS + 1, r));
    }
    // DER TALGRUND an (x, z): die Sohlen der Ebene-0-Knoten, stetig gemittelt (Gewicht (1 − d²/R²)², R = 1,6 Kanten) — die
    // Basis der Hülle (Talgrund + Relief): die Gipfel stehen über IHREM Tal, nie über einer erfundenen Ebene.
    // Je Zelle der Ebene 0 stehen die Knoten, die eine Spalte darin erreichen können (Abstand zum Zellen-Rechteck < R, mit
    // Rand), als [x, z, Sohle] in der Reihenfolge der Summe — die Spalte fragt keine 25 Knoten mehr und keine, deren Gewicht
    // dort null ist (dieselbe Summe in derselben Reihenfolge: dieselbe Höhe bis aufs Bit).
    function talZelle(N, ci, cj) {
        const T = N.tal;
        if (T.ci === ci && T.cj === cj) return T.a;
        const key = ci * 67108864 + cj;
        let a = T.M.get(key);
        if (!a) {
            const S = N.S[0];
            const R2 = 1.6 * S * 1.6 * S * 1.0001;
            const x0 = ci * S;
            const z0 = cj * S;
            const w = [];
            for (let j = cj - 2; j <= cj + 2; j++)
                for (let i = ci - 2; i <= ci + 2; i++) {
                    const kn = knoten(N, 0, i, j);
                    const dx = kn.x < x0 ? x0 - kn.x : kn.x > x0 + S ? kn.x - x0 - S : 0;
                    const dz = kn.z < z0 ? z0 - kn.z : kn.z > z0 + S ? kn.z - z0 - S : 0;
                    if (dx * dx + dz * dz >= R2) continue;
                    w.push(kn.x, kn.z, knotenSohle(N, kn));
                }
            a = Float64Array.from(w);
            if (T.M.size > 300000) T.M.clear();
            T.M.set(key, a);
        }
        T.ci = ci;
        T.cj = cj;
        T.a = a;
        return a;
    }
    function talgrund(N, x, z) {
        const S = N.S[0];
        const R = 1.6 * S;
        const R2 = R * R;
        const a = talZelle(N, Math.floor(x / S), Math.floor(z / S));
        let sw = 0;
        let sb = 0;
        for (let p = 0; p < a.length; p += 3) {
            const dx = x - a[p];
            const dz = z - a[p + 1];
            const q = 1 - (dx * dx + dz * dz) / R2;
            if (q <= 0) continue;
            const w = q * q;
            sw += w;
            sb += w * a[p + 2];
        }
        return sw > 0 ? sb / sw : N.base + grossform(N, x, z).K;
    }

    // DIE FLÄCHE der Ebenen 0..kmax an (x, z): ausgehend von der Hülle das Minimum der Talprofile je Ebene. `aus` (optional)
    // sammelt den Hang-Schätzer (die steilste gewählte Flanke) und die Tal-Nähe für das Detail.
    function flaeche(N, kmax, x, z, gf, aus) {
        let H = talgrund(N, x, z) + gf.rel;
        let steil = 0;
        let nah = 1;
        let hang = 0;
        let schutt = 0;
        let aue = false;
        // DIE HERKUNFT DER FLÄCHE (Leser: das Korn `korn`): das Profil der Aue (das gröbste Netz, dessen Aue die Fläche wählte),
        // die Lage längs seiner Sehne und quer zur Bahn
        let seg = null;
        let segT = 0;
        let segQuer = 0;
        for (let k = 0; k <= kmax; k++) {
            const S = N.S[k];
            const segs = zelle(N, k, Math.floor(x / S), Math.floor(z / S)).nah;
            let Hk = H;
            let kSteil = 0;
            let kNah = 1;
            let kAue = false;
            let kHang = 0;
            let kSchutt = 0;
            let kSeg = null;
            let kT = 0;
            let kQuer = 0;
            for (let q = 0; q < segs.length; q++) {
                const s = segs[q];
                const dx = x - s.ax;
                const dz = z - s.az;
                let t = (dx * s.ex + dz * s.ez) / s.len2;
                t = t < 0 ? 0 : t > 1 ? 1 : t;
                const px = dx - s.ex * t;
                const pz = dz - s.ez * t;
                const d2 = px * px + pz * pz;
                if (d2 >= s.reach2) continue;
                const bed = s.ba + (s.bb - s.ba) * t;
                if (bed >= Hk) continue;
                const d = Math.sqrt(d2);
                const u = d - s.F;
                let v;
                let g = 0;
                let w = 0;
                // die Neigung des Profils quer zur Rinne (mit der Treppe gemischt) — der Hang der gewählten Fläche
                let gh = 0;
                let sch = 0;
                let quer = d;
                // Die Aue fällt quer 0,6 % zur Rinne (das Wasser sammelt sich im Bett, nie in der Fläche) — zur BAHN des
                // Mäanders: der Abstand quer zur Sehne, so gestaucht, dass die Bahn 0 und die Auen-Kante F bleibt (stetig an
                // der Kante und an den Knoten, wo die Bahn auf der Sehne liegt).
                if (u <= 0) {
                    let dq = d;
                    if (s.mo && t > 0 && t < 1) {
                        const lat = (dz * s.ex - dx * s.ez) / Math.sqrt(s.len2);
                        const y = bahnVersatz(s, t);
                        dq = lat >= y ? ((lat - y) * s.F) / (s.F - y) : ((y - lat) * s.F) / (s.F + y);
                    }
                    v = bed + AUE_QUER * dq;
                    quer = dq;
                } else {
                    const sohle = bed + AUE_QUER * s.F;
                    w = u / s.W;
                    if (w >= 1) v = H;
                    else {
                        const p = Math.pow(w, s.b);
                        v = sohle + (H - sohle) * (1 - (1 - p) * (1 - p));
                        g = ((H - sohle) * 2 * (1 - p) * s.b * (p / w)) / s.W;
                    }
                    gh = g;
                    if (s.stil > 0.001) {
                        const tr = treppe(N, u);
                        const vs = sohle + (tr < H - sohle ? tr : H - sohle);
                        v += (vs - v) * s.stil;
                        gh = g * (1 - s.stil) + (tr < H - sohle ? treppeHang(N, u) : 0) * s.stil;
                        sch = tr < H - sohle ? treppeSchutt(N, u) * s.stil : 0;
                    }
                }
                if (v < Hk) {
                    Hk = v;
                    kSteil = g;
                    kNah = w < 1 ? w : 1;
                    kAue = u <= 0;
                    kHang = gh;
                    kSchutt = sch;
                    kSeg = s;
                    kT = t;
                    kQuer = quer;
                }
            }
            if (Hk < H) {
                if (kSteil > steil) steil = kSteil;
                if (kNah < nah) nah = kNah;
                aue = kAue;
                hang = kHang;
                schutt = kSchutt;
                // die Aue gehört dem gröbsten Netz, das sie trägt (eine Mündung der Ebene k+1 in ihr bleibt ihr Fluss)
                if (kAue && !seg) {
                    seg = kSeg;
                    segT = kT;
                    segQuer = kQuer;
                }
            }
            H = Hk;
        }
        if (aus) {
            aus.steil = steil;
            aus.nah = nah;
            aus.hang = hang;
            aus.schutt = schutt;
            aus.aue = aue;
            aus.aueSeg = seg;
            aus.aueT = segT;
            aus.aueQuer = segQuer;
        }
        return H;
    }
    // Die Mündung eines Knotens der Ebene k+1 ins Netz der Ebene k: der Segment-Punkt, der die Fläche an (x, z) am tiefsten
    // trägt (Sohle + Profil), mit seiner Sohle.
    function muendung(N, k, x, z) {
        const S = N.S[k];
        const segs = zelle(N, k, Math.floor(x / S), Math.floor(z / S)).alle;
        let best = null;
        let bv = Infinity;
        for (let q = 0; q < segs.length; q++) {
            const s = segs[q];
            const dx = x - s.ax;
            const dz = z - s.az;
            let t = (dx * s.ex + dz * s.ez) / s.len2;
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const d = Math.hypot(dx - s.ex * t, dz - s.ez * t);
            const bed = s.ba + (s.bb - s.ba) * t;
            const v = bed + d * 0.05;
            if (v < bv) {
                bv = v;
                // der Zufluss mündet auf der BAHN des Hauptlaufs (nie neben dem Wasser in der Aue)
                const y = s.mo && t > 0 && t < 1 ? bahnVersatz(s, t) : 0;
                const len = Math.sqrt(s.len2);
                best = { x: s.ax + s.ex * t - (s.ez / len) * y, z: s.az + s.ez * t + (s.ex / len) * y, bed, von: s.von };
            }
        }
        if (best) return best;
        // Keine Ebene-k-Rinne in Reichweite (nur Ebene 0 an einer Senke): die Senke selbst.
        const kn = knoten(N, k, Math.floor(x / S), Math.floor(z / S));
        return { x: kn.x, z: kn.z, bed: knotenSohle(N, kn) };
    }

    // (a) Der Domain-Warp der Großform — verschobene Sample-Koordinaten (λ ≈ 3900 m, ±70 m Versatz).
    function warpX(n, x, z) {
        return n.noise2D(x * 0.00026 + 11.3, z * 0.00026 + 4.1) * 70;
    }
    function warpZ(n, x, z) {
        return n.noise2D(x * 0.00026 + 41.7, z * 0.00026 + 23.9) * 70;
    }
    // DIE SCHNEEGRENZE (K16): Schnee liegt nach der Höhe über dem Meer (die Temperatur fällt mit der Höhe), nie nach
    // einer Prominenz über einer erfundenen Basis — die Prominenz über dem OFFSET weißte jeden 85-m-Hügel (12–22 % des
    // Landes über 50 m Prominenz). Die Landform trägt Gipfel bis ~200 m über dem Meer; die Grenze 140 → 185 m legt
    // Schnee auf die obersten 1–3 % des Landes. Leser: die Boden-Farbe (Stamm `_bodenFarbeAt`, Worker
    // `attachFieldColors`) — der Anteil 0…1 an der Höhe y.
    // WEICH (K16, Prüfung Runde 2: „harte Schnee-Kappen" im Makro-Bild): die Grenze ist keine Höhenlinie — zwei Oktaven des
    // Gelände-Rauschens verschieben sie je Ort (`zungen`: λ ≈ 330 m um ±18 m, λ ≈ 45 m um ±7 m), die Kappe franst in Zungen
    // und Flecken aus, wie Schnee in Mulden länger liegt als auf Rücken. Das Mittel bleibt die Grenze (Rauschen ohne Mittel).
    // Die Leser geben den Ort (x, z); fehlt er, bricht die Funktion laut (nie die alte Höhenlinie als Ersatz).
    // DIE GRENZE LIEST DEN PEGEL (stoffe.K3-2): `versatz` (m) ist der Weg der Linie des Schnee-Pegels seit der Sommer-Mitte
    // (`schneeVersatz`) — das Band K16 ist die Form der Grenze zur Sommer-Mitte, der Pegel trägt sie über das Jahr; ohne ihn
    // (0) die Grenze der Sommer-Mitte, bit-gleich zu vorher.
    const SCHNEE = Object.freeze({
        start: 140,
        voll: 185,
        zungen: [
            { f: 0.003, a: 18, ox: 17.3, oz: -41.9 },
            { f: 0.022, a: 7, ox: -5.1, oz: 8.3 },
        ],
    });
    function schnee(L, y, x, z, versatz) {
        // die Linie des Orts (Reise): das Band steht um `schneeBandM` über dem der Heimat (in der Heimat 0)
        const band = ortDer(L).schneeBandM;
        return glatt(SCHNEE.start, SCHNEE.voll, schneeHoehe(L, y, x, z) - (versatz || 0) - band);
    }
    // Die Höhe über dem Meer, die die Schneegrenze am Ort liest: das Meer der Lage und die Zungen der Linie (Mulden, Rücken).
    function schneeHoehe(L, y, x, z) {
        const wl = Number.isFinite(L.waterLevel) ? L.waterLevel : (L.baseHeight || 0) - GRUND.meerUnterBasis;
        return y - wl + schneeZunge(L, x, z);
    }
    // DIE ZUNGE DER GRENZE AM ORT (schnee2): der Teil der Schneehöhe, der sich nie mit der Zeit ändert — die zwei Oktaven der
    // Mulden und Rücken (m, ±25). Der Boden-Stoff trägt sie je Ecke (`aZunge`, voxel-worker `schneeZungen`), das Band der Grenze
    // in Welt-Höhe ist EIN Uniform (Stamm `_eisSchneeBand`): Schnee = glatt(Band, y + Zunge) — ein Sprung der Jahreszeit schreibt
    // das Band, kein Netz baut neu (Epic 2024, Material Parameter Collection: ein Schreiben, jeder Stoff folgt ohne Neubau).
    // DAS BAND DER GRENZE IN WELT-HÖHE (schnee3): Beginn und volle Decke, an denen `schnee` den Ort ohne Zunge liest — das Meer
    // der Lage (mit derselben Ersatz-Höhe wie `schneeHoehe`), das Band des Orts und der Versatz des Pegels. Schnee am Ort =
    // glatt(Band, y + Zunge). Leser: der Uniform `eisSchnee` des Boden- und Eis-Stoffs (Stamm `_eisSchneeBand`).
    function schneeBand(L, versatz) {
        const wl = Number.isFinite(L.waterLevel) ? L.waterLevel : (L.baseHeight || 0) - GRUND.meerUnterBasis;
        const y0 = wl + ortDer(L).schneeBandM + (versatz || 0);
        return [y0 + SCHNEE.start, y0 + SCHNEE.voll];
    }
    function schneeZunge(L, x, z) {
        if (!Number.isFinite(x) || !Number.isFinite(z)) throw new Error("gelaende-core schnee: der Ort (x, z) fehlt");
        let zunge = 0;
        for (const o of SCHNEE.zungen) zunge += L.noise.noise2D(x * o.f + o.ox, z * o.f + o.oz) * o.a;
        return zunge;
    }
    // DIE HÖHENSTUFE DES WALDS (biome-hoehenstufen, karte2.leben.pflanzen.biome#2): die Höhe am Ort im Maß der EINEN Waldgrenze
    // der Welt — 0 am Meer, 1 dort, wo der Schnee des Sommers beginnt (`SCHNEE.start` über der Linie des Orts, mit ihren Zungen
    // und ihrem Band): dieselbe Linie, an der der Wald endet (phyto-core `forestWaldgrenze` über `schnee`). Die Stufen der Arten
    // liest phyto-core `forestStufe` an dieser Zahl, so folgen sie der Waldgrenze in jede Mulde und auf jeden Rücken.
    function waldStufe(L, y, x, z) {
        return (schneeHoehe(L, y, x, z) - ortDer(L).schneeBandM) / SCHNEE.start;
    }

    // DIE TEMPERATUR (stoffe.K3, Wetter H4): die Luft an der Höhe y in °C — EINE reine Funktion aus der Höhe über dem Meer,
    // der Saison (`saison`, die Phase der Welt: 0 die Gleiche des Frühlings, der Gipfel der Luft `sommerPhase` 0,329) und der Uhr
    // (`uhr`, Mittag 0,5).
    // Das Klima ist gemäßigt-kontinental: im Tagesmittel am Meer 18 °C im Sommer, −4 °C im Winter, der Tagesgang ±5 °C, am
    // wärmsten um 15 Uhr. Die Höhe kühlt mit dem Gradienten, der die Null-Grad-Linie des Sommer-Mittels auf die Mitte der
    // SCHNEEGRENZE legt: wo der Schnee liegt, ist es kalt (die Welt staucht die Höhe — ihre 160 m tragen, was in den Alpen
    // 3 km tragen; 0,11 K/m).
    // DIE TRÄGHEIT (`traegTage`): ein Stoff mit Wärme-Gedächtnis (das Wasser) sieht die Luft durch einen Tiefpass erster
    // Ordnung mit der Zeitkonstante τ in Tagen — jede Schwingung gedämpft um 1/√(1 + (ωτ)²) und verspätet um atan(ωτ),
    // geschlossen gerechnet (die Welt bleibt eine Funktion). Die Trägheit gehört dem Körper, der die Luft sieht (das Eis:
    // `eisDicke` aus der Säule des Wassers; ρ und c rechnet der Wirt aus seiner Stoff-Tafel, stoffe.K1).
    // DAS FELD IN WELLEN (`temperaturFeld`): an der Höhe y das Mittel, die Kühlung der Höhe und je Welle (Jahr, Tag) die
    // Amplitude, der Gipfel und die Verspätung nach dem Tiefpass — `temperaturAus` wertet es zu Saison und Uhr aus
    // (`temperatur` = beides, bit-gleich zur Formel vor stoffe.K3-2), das Eis integriert seine Jahres-Welle geschlossen.
    // DER GIPFEL DES JAHRS (`sommerPhase`): das Land folgt der Sonne mit einer Verspätung — Stine, Huybers & Fung 2009 (Nature
    // 457, 435): die Jahres-Welle der Luft über Land liegt im Mittel 29 Tage (σ 6) hinter der Einstrahlung, über dem Meer 56. Die
    // Phase 0 ist die Gleiche des Frühlings (20. März), die Sonnwende 0,25 (welt-licht `sonnenLauf`): der Gipfel steht am 20. Juli,
    // der Tiefpunkt am 18. Januar. Bis schnee1 stand er auf der Mitte der Saison-Worte (0,375, der 5. August: 46 Tage, zwischen Land
    // und Meer) — der Frühsommer lag um 16 Tage zu kalt, die Schneelinie des 7. Juni 20 m zu tief, die Wiese der Herde weiß.
    const TEMPERATUR = Object.freeze({
        sommer: 18,
        winter: -4,
        get sommerPhase() {
            return 0.25 + 29 / this.jahrTage;
        },
        tagAmp: 5,
        tagGipfel: 0.625,
        // DAS JAHR liest der Planet (E5, einheit5: planet-core `PLANET_ERDE.jahrTage`, das Gemeinjahr 365 d; Band das tropische Jahr
        // 365,2422 d) — bis einheit5 hielt die Tafel 365 selbst, R5 prüfte die Gleichheit; KERN-PFLICHT beim Lesen, nie beim Laden
        // (der Faden lädt die Kerne in Manifest-Folge)
        get jahrTage() {
            return _planet().PLANET_ERDE.jahrTage;
        },
    });
    function temperaturFeld(L, y, traegTage) {
        if (!Number.isFinite(y)) throw new Error("gelaende-core temperaturFeld: die Höhe fehlt");
        // das Klima des Orts (Reise, `ortGesetz`): in der Heimat die Konstanten `TEMPERATUR`, am Ziel Heimat + Δ; die Kühlung je
        // Meter ist die EINE Konstante der Tafel (die Null-Grad-Linie des Sommer-Mittels der Heimat auf der Mitte des Bands)
        const O = ortDer(L);
        const T = O.klimaHeute;
        const wl = Number.isFinite(L.waterLevel) ? L.waterLevel : (L.baseHeight || 0) - GRUND.meerUnterBasis;
        const welle = (amp, gipfel, perioden) => {
            const wt = 2 * Math.PI * (traegTage > 0 ? traegTage : 0) * perioden;
            return { amp: amp / Math.sqrt(1 + wt * wt), gipfel, spaet: Math.atan(wt) };
        };
        return {
            mittel: (T.sommer + T.winter) / 2,
            kuehlung: O.kuehlungKJeM * (y - wl),
            jahr: welle((T.sommer - T.winter) / 2, T.sommerPhase, 1 / T.jahrTage),
            tag: welle(T.tagAmp, T.tagGipfel, 1),
        };
    }
    // DAS WETTER (wetter.K4, `wetter` = das Feld der Welt {sun, rain}, optional): die Wolke dämpft den Tagesgang — am Tag hält sie
    // die Sonne, in der Nacht die Ausstrahlung zurück (bedeckt schrumpft die Tagesspanne um 25–50 %, Dai 1999): die Welle des Tags
    // trägt 1 − `daempft`·(1 − sun); der Regen kühlt (Verdunstung, die kalte Luft der Front) um `regen` K je Regen 1. Ohne Wetter
    // und unter klarem Himmel (sun 1, rain 0) bit-gleich zur Formel davor.
    // DIE WÄRME DER LUFTMASSE (planet.wetter.extreme#2, `waerme` in K, optional): die Luft unter dem Block der Lage (phyto-core
    // `lageWaerme`) steht um sie über dem Wetter des Worts; der Wirt reicht sie an Ort und Uhr (`_temperaturAt`, `_bewohnerTracht`).
    // Ein Körper mit Trägheit folgt ihr nur zum Teil: `waerme` gilt für die Luft, die Welle des Körpers (`traegTage`) reicht der Wirt
    // gedämpft. Ohne `waerme` bit-gleich zur Formel davor.
    // DAS VORZEICHEN DER JAHRESZEIT (Hitze- UND Kältewelle): der Block hält den Himmel klar — im Sommer wärmen Sonne und Absinken die
    // Luft, im Winter strahlt sie aus und kühlt (Pfahl & Wernli 2012, GRL 39 L12807: Blockierung trägt die warmen Extreme des Sommers
    // und die kalten des Winters über Europa; die Kältewelle Februar 2012 unter dem Block über Russland). `waerme` ist der Betrag; die
    // Anomalie folgt der Form der Jahres-Welle des Körpers (+1 im Hochsommer, −1 im Hochwinter, ~0 im Übergang).
    const WOLKE = Object.freeze({ daempft: 0.5, regen: 3 });
    function temperaturAus(F, saison, uhr, wetter, waerme) {
        if (!Number.isFinite(saison) || !Number.isFinite(uhr)) throw new Error("gelaende-core temperaturAus: Saison oder Uhr fehlt");
        if (waerme !== undefined && !Number.isFinite(waerme)) throw new Error("gelaende-core temperaturAus: die Wärme der Luftmasse ist keine Zahl");
        const welle = (W, phase) => W.amp * Math.cos(2 * Math.PI * (phase - W.gipfel) - W.spaet);
        const luft = waerme === undefined ? 0 : waerme * Math.cos(2 * Math.PI * (saison - F.jahr.gipfel) - F.jahr.spaet);
        if (!wetter) return F.mittel + welle(F.jahr, saison) + welle(F.tag, uhr) - F.kuehlung + luft;
        if (!Number.isFinite(wetter.sun) || !Number.isFinite(wetter.rain))
            throw new Error("gelaende-core temperaturAus: das Wetter trägt sun oder rain nicht");
        const tag = welle(F.tag, uhr) * (1 - WOLKE.daempft * (1 - wetter.sun));
        return F.mittel + welle(F.jahr, saison) + tag - F.kuehlung - WOLKE.regen * wetter.rain + luft;
    }
    function temperatur(L, y, saison, uhr, traegTage, wetter) {
        return temperaturAus(temperaturFeld(L, y, traegTage), saison, uhr, wetter);
    }

    // DAS EIS (stoffe.K3): die feste Phase des Wassers als DICKE in Metern — eine Funktion des Wasserkörpers, des Felds und
    // der Saison.
    // DER KÖRPER: sein Gefrierpunkt aus dem Salz (T_f = −0,054 K·kg/g × S: das Meer mit 35 g/kg friert bei −1,9 °C, Süßwasser
    // bei 0 °C), seine Trägheit aus der Masse je Fläche (τ = ρc·h / α: die Wärme der Säule h gegen die Kopplung α der
    // Oberfläche an die Luft, fühlbar + latent + langwellig): ein Teich von 1 m folgt der Luft mit 1,9 Tagen, der See der
    // Mess-Wiese (3,4 m) mit 6,6, das Meer mit seiner Durchmischungs-Schicht von 50 m mit 97 — seine Jahres-Welle dämpft auf
    // 53 %, sein Winter bleibt über −1,9 °C. Das Meer ist das Wasser auf Meereshöhe; im Brack (`brack` über dem Meer) gehen
    // Salz und Schicht stetig in das Süßwasser und seine Säule über.
    // DER GANG: das Eis setzt ein, wenn das träge Wasser den Gefrierpunkt erreicht, und wächst nach STEFAN mit den Frost-Graden
    // der Luft (h²/2k + h/H = ∫(T_f − T_Luft) dt / ρL: Leitung durch das Eis, Übergang an die Luft — ASHTON 1989, „Thin ice
    // growth“, Water Resources Research 25(3), 564–566: der Übergang Eis → Luft lässt dünnes Eis linear wachsen, erst dickes
    // in √t; H_ia 10–30 W/(m²·K)). H = 13 ist an der Feldregel geeicht (ist die erste Decke da, wächst das Eis 1 Zoll je
    // 15 °F·d = 2,54 cm je 8,33 K·d; die tragenden 5 cm stehen damit nach 16,4, Gold 4,8 cm nach 15,7 K·d): mit k = 2,2,
    // ρ = 917, L = 334 kJ/kg trägt das Eis nach 15,65 K·d ab dem ersten Eis (H = 12 gäbe 16,78, H = 20 gab 10,88 — und das
    // einfache Stefan ohne Übergang, α√FDD, ist nur die obere Schranke für dickes Eis); ist die Luft wärmer,
    // schmilzt es an der Oberfläche (dh/dt = −H·(T_Luft − T_f) / ρL). Ein Wasser, das nie über den Gefrierpunkt kommt, trägt
    // sein Eis durchs Jahr (der Kreis, in dem Wachsen und Schmelzen sich die Waage halten); friert die Luft immer, friert die
    // Säule durch. Gerechnet geschlossen auf der Jahres-Welle des Tagesmittels: das Eis integriert den Tag (sein Gang trägt
    // höchstens A_Tag/ω_Tag ≈ 0,8 K·d), kein Flackern am Tagesgang; ein See wächst in ~9 Tagen vom ersten Eis zum tragenden.
    // `feld(traegTage)` ist das Temperatur-Feld an der Höhe (die Naht des Wirts; ohne sie das Feld des Kerns).
    // DER STOFF (stoffe.K1): `stoff` trägt die Zeilen `wasser` und `eis` der Stoff-Tafel des Wirts in SI — ρ·c der Säule (ρ kg/m³,
    // c J/(kg·K)), der Gefrierpunkt des Süßwassers (T_schmelz in K), ρ des Eises, seine Schmelzwärme L (J/kg) und seine
    // Wärmeleitung k (W/(m·K)); der Kern hält keine Zahl eines Stoffs, nur die des Vorgangs: den Übergang H des Eises an die
    // Luft, Kopplung, Salz und Säule. Ohne Stoff bricht er laut. `traegt`: die Dicke, die den Menschen trägt (GOLD: P = A·h², A = 3,5 kg/cm² — 80 kg auf 4,8 cm).
    const EIS = Object.freeze({
        salzMeer: 35,
        gefrierJeSalz: -0.054,
        brack: [0.8, 2.8],
        kopplung: 25,
        saeule: [0.1, 30],
        meerSchicht: 50,
        uebergang: 13,
        traegt: 0.05,
    });
    // Der Wasserkörper mit dem Spiegel y über der Säule `tiefe`: sein Meer-Anteil, sein Gefrierpunkt (°C) und seine Trägheit
    // (Tage) aus dem Stoff des Wirts — Leser: `eisDicke` und die Linse, die das Wasser des Körpers misst.
    function wasserKoerper(L, y, tiefe, stoff) {
        if (!Number.isFinite(y) || !Number.isFinite(tiefe)) throw new Error("gelaende-core wasserKoerper: Höhe oder Tiefe fehlt");
        const W = stoff && stoff.wasser;
        const I = stoff && stoff.eis;
        if (!(W && W.rho * W.c > 0 && W.tSchmelz > 0 && I && I.rho * I.L > 0 && I.k > 0))
            throw new Error("gelaende-core wasserKoerper: der Stoff fehlt (die Zeilen wasser und eis der Stoff-Tafel)");
        const E = EIS;
        const wl = Number.isFinite(L.waterLevel) ? L.waterLevel : (L.baseHeight || 0) - GRUND.meerUnterBasis;
        const meer = 1 - glatt(E.brack[0], E.brack[1], y - wl);
        const saeule = Math.min(E.saeule[1], Math.max(E.saeule[0], tiefe));
        return {
            meer,
            gefrier: W.tSchmelz - 273.15 + E.gefrierJeSalz * E.salzMeer * meer,
            traegTage: ((saeule + (E.meerSchicht - saeule) * meer) * (W.rho * W.c)) / E.kopplung / 86400,
        };
    }
    // DAS EIS DES KÖRPERS (B18): am Meer-Anteil das Meereis des Planeten (planet-core `meereisDicke`, C83: Stefan + Grad-Tag oben,
    // Mischschicht und Ozean-Grund unten; Perovich 2003 SHEBA: 1,9 m Ende Winter, 1,26 m Sommer-Schmelze), am Süßwasser Ashton —
    // das Brack mischt nach dem Meer-Anteil. EINE Quelle je Wasser: bis B18 fror das Meer hier als 50-m-Schicht nach Ashton zu.
    function eisDicke(L, y, saison, tiefe, feld, stoff) {
        if (!Number.isFinite(saison)) throw new Error("gelaende-core eisDicke: die Saison fehlt");
        const meer = wasserKoerper(L, y, tiefe, stoff).meer;
        const see = meer < 1 ? seeEisDicke(L, y, saison, tiefe, feld, stoff) : 0;
        return meer > 0 ? (1 - meer) * see + meer * Math.min(tiefe, meerEis(L, y, saison, feld).h) : see;
    }
    // Das Meereis am Spiegel y (m) aus dem Gang der Luft T(ψ) = m − a·cos ψ, ψ = 0 im Mittwinter: {h, tW, tS} — der Nerv
    // `meereisHaelt` liest dieselben drei (der Wirt meldet ihn am Setzer, `_eisLinien`).
    function meerEis(L, y, saison, feld) {
        const luft = (feld || ((tr) => temperaturFeld(L, y, tr)))(0);
        const m = luft.mittel - luft.kuehlung;
        const a = luft.jahr.amp;
        const psi = 2 * Math.PI * (saison - luft.jahr.gipfel) - luft.jahr.spaet + Math.PI;
        const h = _planet().meereisDicke(m - a, m + a, psi, TEMPERATUR.jahrTage);
        return { h, tW: m - a, tS: m + a };
    }
    function seeEisDicke(L, y, saison, tiefe, feld, stoff) {
        const E = EIS;
        const K = wasserKoerper(L, y, tiefe, stoff);
        const k = stoff.eis.k;
        const schmelzJeM3 = stoff.eis.rho * stoff.eis.L;
        const F = feld || ((tr) => temperaturFeld(L, y, tr));
        const luft = F(0);
        const wasser = F(K.traegTage);
        const tf = K.gefrier;
        const zuB = (W) => tf - W.mittel + W.kuehlung;
        const A = luft.jahr.amp;
        const ca = zuB(luft) / A;
        const cw = zuB(wasser) / wasser.jahr.amp;
        if (ca <= -1 || cw <= -1) return 0;
        if (ca >= 1) return tiefe;
        const tage = TEMPERATUR.jahrTage / (2 * Math.PI);
        const frost = (a, b) =>
            (tage * 86400 * (zuB(luft) * (b - a) - A * (Math.sin(b - luft.jahr.spaet) - Math.sin(a - luft.jahr.spaet)))) /
            schmelzJeM3;
        const kH = k / E.uebergang;
        const g = (h) => (h * h) / (2 * k) + h / E.uebergang;
        const stefan = (q) => Math.sqrt(kH * kH + 2 * k * Math.max(0, q)) - kH;
        const psiA = luft.jahr.spaet + Math.acos(ca);
        const psiB = luft.jahr.spaet + 2 * Math.PI - Math.acos(ca);
        let psiAn = wasser.jahr.spaet + Math.acos(cw);
        let h0 = 0;
        if (cw >= 1) {
            const M = -E.uebergang * frost(psiB, psiA + 2 * Math.PI);
            psiAn = psiA;
            h0 = Math.max(0, ((frost(psiA, psiB) - M / E.uebergang - (M * M) / (2 * k)) * k) / M);
        }
        if (!(psiAn < psiB)) return 0;
        const psi = 2 * Math.PI * (saison - luft.jahr.gipfel);
        const p = psiAn + (((psi - psiAn) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
        if (p <= psiB) return Math.min(tiefe, stefan(g(h0) + frost(psiAn, p)));
        const hB = stefan(g(h0) + frost(psiAn, psiB));
        return Math.min(tiefe, Math.max(0, hB + E.uebergang * frost(psiB, p)));
    }

    // DER SCHNEE-PEGEL (stoffe.K3-2): das Wasser des Schnees an der Höhe y in Metern (Schnee-Wasser-Äquivalent) — eine Funktion
    // der Höhe und der Saison auf dem Temperatur-Feld (`feld(traegTage)`, die Naht des Wirts; ohne sie das Feld des Kerns).
    // DER GANG (Grad-Tag, Braithwaite 1995): liegt das Tagesmittel der Luft unter 0 °C, fällt Schnee mit `fall` Wasser je Tag;
    // darüber schmilzt er mit `gradTag` je Kelvin und Tag, bis der Pegel leer ist. Gerechnet geschlossen auf der Jahres-Welle
    // des Tagesmittels (wie das Eis): der Frost beginnt, wo die Welle die Null-Linie fällt, der Pegel wächst linear bis zu ihrem
    // Steigen, dann zehrt die Wärme das Integral der Grad-Tage. Zehrt der Sommer nicht alles, bleibt der Schnee übers Jahr: der
    // Firn (`firn` + die Welle des Jahres darüber). Die Sonne trägt die Welle (Jahr und Höhe im Feld).
    // DIE LINIE (`schneeLinie`): die tiefste Höhe, an der der Pegel `deckt` trägt — der Pegel wächst mit der Höhe (kälter:
    // länger Frost, kürzer Schmelze), also ist sie EINE Höhe je Saison (Halbierung auf 1 cm zwischen 250 m unter und 1 km über
    // dem Meer). DER VERSATZ (`schneeVersatz`): ihr Weg seit der Sommer-Mitte (`TEMPERATUR.sommerPhase`) in Stufen von `stufe`
    // m — der Leser der Schneegrenze (`schnee`); zur Sommer-Mitte genau 0. Die Zahlen (Hock 2003): der Grad-Tag-Faktor des
    // Schnees 3–6 mm/(K·d), Schneefall 1,5 mm Wasser je Frosttag; der Schnee deckt ab 5 cm Wasser. Mit ihnen liegt die Linie zur
    // Sommer-Mitte auf 140,6 m über dem Meer, am Beginn des Bands K16 (`SCHNEE.start`): das Band beginnt an der Linie des Pegels,
    // im Winter am Meer (−31 m).
    const SCHMELZE = Object.freeze({
        fall: 0.0015,
        gradTag: 0.006,
        deckt: 0.05,
        firn: 2,
        stufe: 2,
    });
    // DER NIEDERSCHLAG DES ORTS (kultur-aus-klima, Karte 2 mensch.kopplung.kultur#2): der Schneefall eines Frosttags ist der
    // Niederschlag eines Tags — die Heimat trägt `heimatMm` = fall × 1000 × jahrTage = 547,5 mm im Jahr (der Abfluss `spendeMm`
    // 328,5 mm davon, 60 %). Am Ziel der Reise trägt der Ort die Regen-Quote des Planeten: planet-core `ortRoh` setzt
    // regenQuote = N / (N + `quoteMm`); die Heimat steht auf ihrer Quote N_H / (N_H + 900), der Ort auf ihr + Δ regenQuote, und der
    // Niederschlag ist die Umkehrung N = 900 q / (1 − q). Leser: der Schneefall des Pegels (`schneeFall`: fall × N / N_H, in der
    // Heimat × 1, bit-gleich), die Tafel `ortKlima` (das Klima des Plans) und über sie das Dach (fachwerk `ortNeigung`).
    const NIEDERSCHLAG = Object.freeze({
        get heimatMm() {
            return SCHMELZE.fall * 1000 * TEMPERATUR.jahrTage; // das Jahr des Planeten (beim Lesen, `TEMPERATUR.jahrTage`)
        },
        quoteMm: 900,
        quoteMax: 0.99,
    });
    function niederschlagAmOrt(dQuote) {
        const N = NIEDERSCHLAG;
        const q = Math.min(N.quoteMax, Math.max(0, N.heimatMm / (N.heimatMm + N.quoteMm) + dQuote));
        return (N.quoteMm * q) / (1 - q);
    }
    // DER WINTER DES PEGELS (`schneeFall`, die EINE Rechnung des Schneefalls): auf dem Feld F die Phase, in der das Tagesmittel unter
    // 0 °C liegt (der Frost: ±a um die Winter-Mitte), der Fall je Frosttag am Ort (fall × N / N_H) und das Wasser des ganzen Winters
    // (`voll`, m). null, wo es nie friert. Leser: der Pegel (`schneePegel`) und das Klima des Plans (`ortKlima`).
    function schneeFall(L, F) {
        const S = SCHMELZE;
        const A = F.jahr.amp;
        const basis = F.mittel - F.kuehlung;
        const c = -basis / A;
        if (c <= -1) return null;
        const tage = TEMPERATUR.jahrTage / (2 * Math.PI);
        const a = Math.acos(Math.min(1, c)); // friert die Luft immer, beginnt die (leere) Schmelze am wärmsten Tag
        const fall = S.fall * (ortDer(L).klimaHeute.niederschlagMm / NIEDERSCHLAG.heimatMm);
        return { A, basis, tage, a, fall, voll: fall * tage * (2 * Math.PI - 2 * a), frostTage: tage * (2 * Math.PI - 2 * a) };
    }
    // `aus` (optional, wetter.K4) bekommt `aus.alt`: das Wasser des Alten im Pegel — der Firn und der Rest des Vorjahrs, den der
    // Sommer nicht zehrte (gepresst, er trägt); der Pegel ohne ihn ist der Schnee DIESES Winters (`schneeTiefe`).
    function schneePegel(L, y, saison, feld, aus) {
        if (!Number.isFinite(y) || !Number.isFinite(saison))
            throw new Error("gelaende-core schneePegel: Höhe oder Saison fehlt");
        const S = SCHMELZE;
        const F = feld ? feld(0) : temperaturFeld(L, y, 0);
        if (aus) aus.alt = 0;
        const W = schneeFall(L, F);
        if (!W) return 0;
        const { A, basis, tage, a, voll } = W;
        const psi = 2 * Math.PI * (saison - F.jahr.gipfel) - F.jahr.spaet;
        const u = (((psi + a) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - a;
        const zehrt = (v) => S.gradTag * tage * (basis * (v + a) + A * (Math.sin(v) + Math.sin(a)));
        // der Rest, den der Sommer nicht zehrt: über dem Firn bleibt er bis zur nächsten Schmelze (der Überschuss des Jahres
        // fließt als Eis ab — der Gang springt um ihn, wo die Schmelze beginnt)
        const rest = Math.max(0, voll - zehrt(a));
        const firn = rest > 0 ? S.firn : 0;
        if (aus) aus.alt = firn + rest;
        if (u >= a) return firn + rest + W.fall * tage * (u - a);
        return firn + Math.max(0, voll - zehrt(u));
    }
    function schneeLinie(L, saison, feldAt) {
        const wl = Number.isFinite(L.waterLevel) ? L.waterLevel : (L.baseHeight || 0) - GRUND.meerUnterBasis;
        const F = feldAt || ((y, tr) => temperaturFeld(L, y, tr));
        const traegt = (y) => schneePegel(L, y, saison, (tr) => F(y, tr)) >= SCHMELZE.deckt;
        let [lo, hi] = [wl - 250, wl + 1000];
        if (traegt(lo)) return lo;
        if (!traegt(hi)) return hi;
        while (hi - lo > 0.01) {
            const m = (lo + hi) / 2;
            if (traegt(m)) hi = m;
            else lo = m;
        }
        return hi;
    }
    function schneeVersatz(L, saison, feldAt) {
        const weg = schneeLinie(L, saison, feldAt) - schneeLinie(L, ortDer(L).klimaHeute.sommerPhase, feldAt);
        return Math.round(weg / SCHMELZE.stufe) * SCHMELZE.stufe;
    }
    // DIE LINIE ÜBER DAS JAHR (`schneeJahr`, schnee1): je Saison-Phase die Schneelinie in m über dem Meer — dieselbe `schneeLinie`,
    // keine zweite Rechnung. Leser: der Jahreszeiten-Vertrag (scripts/diag-planet.cjs `ort.jahreszeit`) und das Studio des Geländes.
    function schneeJahr(L, phasen, feldAt) {
        const wl = Number.isFinite(L.waterLevel) ? L.waterLevel : (L.baseHeight || 0) - GRUND.meerUnterBasis;
        return phasen.map((p) => schneeLinie(L, p, feldAt) - wl);
    }

    // DIE SCHNEE-DECKE MIT TIEFE (wetter.K4): der Pegel als Schicht — die Höhe der weichen Decke über ihrem Grund in Metern, eine
    // Funktion der Höhe und der Saison auf dem Temperatur-Feld (`feld(traegTage)`, die Naht des Wirts) wie der Pegel selbst: sie
    // wächst, solange das Tagesmittel unter 0 °C liegt, und schmilzt nach Grad-Tagen darüber (der Gang von `schneePegel`).
    // WEICH ist der Schnee dieses Winters (der Pegel ohne das Alte, `aus.alt`: Firn trägt); seine Tiefe ist sein Wasser über die
    // Dichte der gesetzten Decke (`dichte` kg/m³; die saisonale Decke 220–350, Sturm 2010) — ρ des Wassers aus der Zeile der
    // Stoff-Tafel des Wirts (`stoff.wasser`, ohne sie bricht der Kern laut). An der Mess-Wiese im Winter (Tag 40, 0,12 m Wasser)
    // liegt sie ~0,5 m hoch.
    // DER TRITT (`schneeTritt`): ein Fuß, ein Huf, ein Rad presst die Decke unter sich auf `tritt` (kg/m³, getretener Schnee) und
    // sinkt um die Tiefe × (1 − dichte/tritt) — höchstens bis `knie`: die gepresste Säule unter ihm trägt (die Kapsel des Leibs
    // steigt 0,6 m, darunter bleibt jeder Tritt ein Stand). DIE TAFEL (`schneeTafel`): der Tritt je `dy` m von `unter` unter dem
    // Meer bis `ueber` darüber zur Saison; null, wo nirgends weicher Schnee liegt (der Sommer unter dem Firn). DER TRITT AM ORT
    // (`schneeTrittAm`): die Tafel an der Höhe y, gedeckt nach dem Weiß der Schneegrenze (`schnee` mit dem Versatz, den die Welt
    // trägt) — wo das Bild Schnee zeigt, sinkt der Körper, wo es Grund zeigt, nie. Leser: der Grund jedes Körpers und der Stand
    // der Sicht (Stamm `_schneeTrittInDecke`: der Klang des Grunds, die Kufe am Platz).
    // DER STAND GEGEN DIE GEZEICHNETE DECKE (A12, platz3; Auge des Schöpfers 9.12.: „der Schnee hebt den Boden, Menschen versinken,
    // der Schnee weicht nicht“): ein Körper sinkt von der OBERFLÄCHE der Decke um seinen Tritt — er steht auf der gepressten Säule,
    // tiefe − tritt über dem Grund, nie unter ihm (Richmond et al. 2018, Terrain coefficients for walking over snow: Einsinken
    // z = h·(1 − ρ0/ρc) ab der Schnee-Oberfläche). Das Bild zeichnet die Decke `bild` m dick (stoff-material `_schneeUeberBelag`,
    // schnee7: ein GEWICHT über dem Belag, 0 m — der Grund selbst trägt das Weiß); die Fläche, die das Auge sieht, liegt min(bild,
    // tiefe) über dem Grund. Der Stand (`schneeStand`) ist, wie tief die Unterkante unter DIESER Fläche liegt: max(0, min(bild, tiefe)
    // − (tiefe − tritt)) — ohne gezeichnete Dicke 0, mit voller Dicke der Tritt. EINE Fläche für jeden, der etwas setzt (Fuß, Leib,
    // Huf, Rad; Stamm `_schneeTrittAt`). Bis hier zog jeder Setzer den Tritt vom GRUND ab: am Markt der Meister-Welt (134 m, Winter)
    // standen Leute und Sitzende 0,45 m (`knie`) unter der weißen Fläche, die Bänke frei darauf.
    const DECKE = Object.freeze({ dichte: 250, tritt: 500, knie: 0.45, unter: 40, ueber: 300, dy: 1, bild: 0, standM: 0.02 });
    function schneeTiefe(L, y, saison, feld, stoff) {
        const W = stoff && stoff.wasser;
        if (!(W && W.rho > 0)) throw new Error("gelaende-core schneeTiefe: der Stoff fehlt (die Zeile wasser der Stoff-Tafel)");
        const aus = { alt: 0 };
        const p = schneePegel(L, y, saison, feld, aus);
        return (Math.max(0, p - aus.alt) * W.rho) / DECKE.dichte;
    }
    function schneeTritt(tiefe) {
        return tiefe > 0 ? Math.min(DECKE.knie, tiefe * (1 - DECKE.dichte / DECKE.tritt)) : 0;
    }
    function schneeTafel(L, saison, feldAt, stoff) {
        const D = DECKE;
        const wl = Number.isFinite(L.waterLevel) ? L.waterLevel : (L.baseHeight || 0) - GRUND.meerUnterBasis;
        const F = feldAt || ((y, tr) => temperaturFeld(L, y, tr));
        const y0 = Math.floor(wl - D.unter);
        const tritt = new Float32Array(Math.round((D.unter + D.ueber) / D.dy) + 1);
        const tiefe = new Float32Array(tritt.length);
        let liegt = false;
        for (let i = 0; i < tritt.length; i++) {
            const y = y0 + i * D.dy;
            tiefe[i] = schneeTiefe(L, y, saison, (tr) => F(y, tr), stoff);
            tritt[i] = schneeTritt(tiefe[i]);
            if (tritt[i] > 0) liegt = true;
        }
        return liegt ? { y0, dy: D.dy, tritt, tiefe } : null;
    }
    // (rein) der Stand: wie tief die Unterkante eines Körpers unter der gezeichneten Fläche liegt — `tiefe` und `tritt` der Decke
    // am Ort (m), `bild` die Dicke, die das Netz zeichnet (m) → m ≥ 0
    function schneeStand(tiefe, tritt, bild) {
        if (!(tiefe > 0) || !(tritt > 0)) return 0;
        return Math.max(0, Math.min(bild > 0 ? bild : 0, tiefe) - (tiefe - Math.min(tritt, tiefe)));
    }
    // DER STAND AM ORT: die Tafel an der Höhe y (Tiefe und Tritt), gedeckt nach dem Weiß der Schneegrenze wie der Tritt — ohne
    // gezeichnete Dicke kostet er einen Vergleich (Lehre 25). Leser: der Grund jedes Körpers (Stamm `_schneeTrittAt`).
    // `offen` (optional, (x, y, z) → 0…1): die Überdachung am Ort (`schneeOffen`) — gefragt nur, wo Schnee läge
    function schneeStandAm(L, T, x, y, z, versatz, bild, offen) {
        const b = bild === undefined ? DECKE.bild : bild;
        if (!T || !(b > 0) || !Number.isFinite(y)) return 0;
        const n = T.tritt.length;
        const u = Math.min(n - 1, Math.max(0, (y - T.y0) / T.dy));
        const i = Math.min(n - 2, Math.floor(u));
        const f = u - i;
        const t = T.tritt[i] + (T.tritt[i + 1] - T.tritt[i]) * f;
        if (!(t > 0)) return 0;
        const w = schneeOffen(L, y, x, z, versatz, offen);
        return schneeStand((T.tiefe[i] + (T.tiefe[i + 1] - T.tiefe[i]) * f) * w, t * w, b * w);
    }
    // DIE ÜBERDACHUNG (A12, zweite Hälfte; Auge des Schöpfers 9.12.: „der Schnee weicht nicht“ — Weiß unter den Dächern der Stände
    // und in den Grundrissen der Häuser): die Decke des Schnees ist EINE Funktion des Orts aus Wetter und Überdachung — der Schnee
    // fällt auf die Decke, der Grund darunter trägt keinen (EN 1991-1-3 (2003) Tab. 5.2: die Last des Schnees liegt mit μ1 = 0,8
    // bei 0–30° Neigung AUF dem Dach; der Grund unter ihm trägt 0). Eine Decke ist [x, z, cos, sin] (`Lg`: Mitte, Gier) und
    // [halbe Kante x, halbe Kante z, Oberkante] (`M`), wie der Dach-Pool sie trägt (Stamm `_deckenVon`). DAS GESETZ über einer
    // Algebra (k · sub · mul · max · step(a, b) = b ≥ a), EINE Formel für die CPU (Zahlen) und den Stoff (TSL-Knoten): 1, wenn
    // (px, py, pz) im Grundriss der Decke und nicht über ihrer Oberkante liegt, sonst 0.
    function unterDeckeGesetz(A, px, py, pz, Lg, M) {
        const dx = A.sub(px, Lg[0]);
        const dz = A.sub(pz, Lg[1]);
        const ax = A.sub(A.mul(dx, Lg[2]), A.mul(dz, Lg[3]));
        const az = A.sub(A.mul(dx, Lg[3]), A.mul(dz, A.mul(Lg[2], A.k(-1))));
        const lx = A.max(ax, A.mul(ax, A.k(-1)));
        const lz = A.max(az, A.mul(az, A.k(-1)));
        return A.mul(A.mul(A.step(lx, M[0]), A.step(lz, M[1])), A.step(py, M[2]));
    }
    const UEBERDACHUNG_ZAHLEN = Object.freeze({
        k: (v) => v,
        sub: (a, b) => a - b,
        mul: (a, b) => a * b,
        max: Math.max,
        step: (a, b) => (b >= a ? 1 : 0),
    });
    // (rein) die Überdachung am Ort über einer Liste von Decken ({ L, M }) → 1 unter offenem Himmel, 0 unter einer Decke
    function offenUnter(decken, x, y, z) {
        for (let i = 0; i < decken.length; i++)
            if (unterDeckeGesetz(UEBERDACHUNG_ZAHLEN, x, y, z, decken[i].L, decken[i].M)) return 0;
        return 1;
    }
    // DIE DECKE DES SCHNEES AM ORT: das Weiß des Kerns (`schnee`) × die Überdachung `offen` ((x, y, z) → 0…1, gefragt nur, wo Weiß
    // läge — Lehre 25). Leser: der Boden-Leser des Mains (`_bodenFarbeAt`), der Tritt und der Stand jedes Körpers (`schneeTrittAm`,
    // `schneeStandAm`); der Stoff rechnet dieselbe Zahl je Fragment (Stamm `_bodenStufenKnoten`: glatt(Band, y + Zunge) × offen).
    function schneeOffen(L, y, x, z, versatz, offen) {
        const w = schnee(L, y, x, z, versatz);
        return w > 0 && typeof offen === "function" ? w * offen(x, y, z) : w;
    }
    // DAS RELIEF UNTER DER DECKE (B13 platz3; Auge des Koordinators 9.12.: „flaches Weiß mit Moiré-Ringen“ — am Markt stand unter der
    // weißen Decke das Segmentbogen-Pflaster in Schuppen, viele Mittelpunkte je Reihe: der Schnee deckte die FARBE des Belags, seine
    // Kanten, die Furchen des Ackers und die Klumpen der Erde kippten die Normale ungedeckt). Jedes Relief des Grunds liegt unter
    // der Decke, wenn ihre Tiefe seine übersteigt; die Tiefe folgt aus der Deckung, die das Bild ohnehin trägt — Niu & Yang 2007
    // (JGR 112, D21101): f = tanh(h / (2,5 · z0g · (ρ/ρneu)^m)), z0g 0,01 m, ρneu 100 kg/m³, m 1 — mit ρ = `DECKE.dichte` (250) ist
    // h = 6,25 cm · atanh f (f 0,5 → 3,4 cm). Ein Relief der Tiefe `tiefeM` trägt unter h den Rest max(0, 1 − h / tiefeM) (der
    // Schnee füllt die Fuge vor dem Kopf), und nur auf dem Teil f der Fläche, den die Decke trägt — der Rest (1 − f) ist offener
    // Grund mit ganzem Relief, wie die Farbe (`_schneeUeberBelag`: mix(Belag, Schnee, f)). Gewicht = 1 − f · (1 − Rest).
    // Über der Algebra (k · sub · mul · max · min · log): EINE Formel für eine Zahl und einen TSL-Knoten; `h` (optional) die Tiefe,
    // wenn der Leser sie für mehrere Reliefs schon rechnete (`deckeTiefe`). → das Gewicht des Reliefs 0…1
    const RELIEF_UNTER_SCHNEE = Object.freeze({ z0g: 0.01, rhoNeu: 100, m: 1, fMax: 0.999 });
    const DECKE_TIEFE_C = 2.5 * RELIEF_UNTER_SCHNEE.z0g * Math.pow(DECKE.dichte / RELIEF_UNTER_SCHNEE.rhoNeu, RELIEF_UNTER_SCHNEE.m);
    // (rein) die Tiefe der Decke (m) aus ihrer Deckung f — atanh f = ½ ln((1 + f) / (1 − f)), f gekappt bei `fMax` (h 0,24 m)
    function deckeTiefe(A, f) {
        const fc = A.min(A.max(f, A.k(0)), A.k(RELIEF_UNTER_SCHNEE.fMax));
        return A.mul(A.k(0.5 * DECKE_TIEFE_C), A.log(A.div(A.add(A.k(1), fc), A.sub(A.k(1), fc))));
    }
    function reliefUnterDecke(A, f, tiefeM, h) {
        if (!(tiefeM > 0)) throw new Error("gelaende-core reliefUnterDecke: die Tiefe des Reliefs fehlt (m)");
        const rest = A.max(A.k(0), A.sub(A.k(1), A.mul(h || deckeTiefe(A, f), A.k(1 / tiefeM))));
        return A.sub(A.k(1), A.mul(f, A.sub(A.k(1), rest)));
    }
    // DAS KORN UNTER DER DECKE (B13 platz8): das Korn der Albedo (`_mikroStoff`, 1 + korn · h) ist ein Relief OHNE Tiefe — der Grenzwert
    // von `reliefUnterDecke` für tiefeM → 0: jede Decke begräbt es auf ihrem Teil f, offen bleibt (1 − f), dieselbe Maske wie die Farbe.
    // Warren 1982 (Rev. Geophys. 20, 67): die sichtbare Albedo reinen Schnees hängt nicht an seiner Korngröße, ab ≈ 10 cm scheint der
    // Grund nicht mehr durch — das Korn der Erde trägt unter dem Weiß nichts. → das Gewicht des Korns 0…1
    function kornUnterDecke(A, f) {
        return A.sub(A.k(1), A.min(A.max(f, A.k(0)), A.k(1)));
    }
    const RELIEF_ZAHLEN = Object.freeze({
        k: (v) => v,
        add: (a, b) => a + b,
        sub: (a, b) => a - b,
        mul: (a, b) => a * b,
        div: (a, b) => a / b,
        max: Math.max,
        min: Math.min,
        log: Math.log,
    });
    // DER NERV DES BEGRABENEN RELIEFS: jeder Kipp, den der Stoff in die Normale des Grunds legt (`gekippt`), läuft durch die Decke
    // (`begraben`) — fehlt einer, steht sein Relief unter dem Schnee (die Schuppen am Markt); und das Gewicht eines Reliefs der Tiefe
    // `tiefeM` unter voller Decke (`gewicht`, f = 1) ist 0, wo die Decke (h(fMax) 0,24 m) tiefer liegt als das Relief. O(1) auf den Zahlen, die der Bau des
    // Stoffs ohnehin zählt. Schwelle aus der Quelle (Niu & Yang 2007: h(fMax) 0,24 m begräbt jedes Relief des Belags flacher als sie).
    // → null (hält) oder der Grund
    function reliefUnterDeckeHaelt(gekippt, begraben, gewicht, tiefeM) {
        if (!Number.isFinite(gekippt) || !Number.isFinite(begraben) || !Number.isFinite(gewicht)) return "Relief unter der Decke ohne endliche Zahl (" + gekippt + " Kipps, " + begraben + " begraben, Gewicht " + gewicht + ")"; // prettier-ignore
        if (begraben < gekippt) return (gekippt - begraben) + " von " + gekippt + " Kipps der Normale ohne Decke — ihr Relief steht unter dem Schnee"; // prettier-ignore
        const hMax = DECKE_TIEFE_C * Math.atanh(RELIEF_UNTER_SCHNEE.fMax);
        const soll = tiefeM < hMax ? 0 : 1;
        if (gewicht > soll + 1e-6) return "ein Relief von " + (tiefeM * 1000).toFixed(1) + " mm trägt unter voller Decke (" + (hMax * 100).toFixed(1) + " cm) das Gewicht " + gewicht.toFixed(3) + " statt höchstens " + soll.toFixed(3); // prettier-ignore
        return null;
    }
    // DER NERV DER ÜBERDACHUNG: der Stoff trägt `plaetze` Decken (die Reihe des Dach-Pools); stehen im Umkreis mehr, läge unter den
    // übrigen das Weiß (und fiele Regen) — `imUmkreis` die Zahl der Decken im Umkreis, `plaetze` die der Reihe. O(1) auf den Zahlen,
    // die der Schreiber der Reihe ohnehin zählt. Schwelle aus der Quelle: unter einer Decke 0 (EN 1991-1-3), keine ohne Platz.
    // → null (hält) oder der Grund
    function ueberdachungHaelt(imUmkreis, plaetze) {
        if (!Number.isFinite(imUmkreis) || !Number.isFinite(plaetze)) return "Überdachung ohne endliche Zahl (" + imUmkreis + " Decken, " + plaetze + " Plätze)"; // prettier-ignore
        if (imUmkreis > plaetze) return (imUmkreis - plaetze) + " von " + imUmkreis + " Decken im Umkreis ohne Platz in der Reihe (" + plaetze + ") — unter ihnen liegt das Weiß"; // prettier-ignore
        return null;
    }
    // (rein) der Selbsttest der Überdachung → [] oder die Fehler beim Namen: der Grundriss einer gedrehten Decke deckt, die Kante
    // hält, darüber und daneben ist offen; eine volle Reihe feuert den Nerv beim Namen, eine tragende hält still
    function ueberdachungSelbsttest() {
        const f = [];
        const g = (30 * Math.PI) / 180;
        const D = { L: [10, -4, Math.cos(g), Math.sin(g)], M: [2, 1, 3] };
        // ein Ort 1,5 m längs der lokalen x-Achse der Decke (lx = dx·cos − dz·sin), 0,5 m quer: darunter
        const [lx, lz] = [1.5, 0.5];
        const [x, z] = [10 + lx * Math.cos(g) + lz * Math.sin(g), -4 - lx * Math.sin(g) + lz * Math.cos(g)];
        if (offenUnter([D], x, 0, z) !== 0) f.push("ein Ort im Grundriss der gedrehten Decke liegt offen");
        if (offenUnter([D], x, 3.5, z) !== 1) f.push("ein Ort über der Oberkante liegt unter der Decke");
        if (offenUnter([D], 10 + 2.5 * Math.cos(g), 0, -4 - 2.5 * Math.sin(g)) !== 1) f.push("ein Ort neben dem Grundriss liegt unter der Decke"); // prettier-ignore
        if (offenUnter([], x, 0, z) !== 1) f.push("ohne Decke liegt ein Ort unter einer");
        if (!/2 von 34 Decken/.test(ueberdachungHaelt(34, 32) || "")) f.push("eine volle Reihe (34 Decken, 32 Plätze) feuert den Nerv nicht beim Namen"); // prettier-ignore
        if (ueberdachungHaelt(21, 32)) f.push("eine tragende Reihe feuert: " + ueberdachungHaelt(21, 32));
        // das begrabene Relief (B13): f 0,5 trägt 3,4 cm (Niu & Yang 2007); unter voller Decke trägt der Kopf des Pflasters (8,4 mm)
        // nur den offenen Rest, offen das ganze Relief; die Furche des Ackers (0,2 m) bleibt unter dünnem Schnee sichtbar; ein Kipp
        // ohne Decke und das alte Gewicht 1 unter voller Decke feuern den Nerv beim Namen, das Gesetz selbst hält still
        const Z = RELIEF_ZAHLEN;
        const h5 = deckeTiefe(Z, 0.5);
        if (Math.abs(h5 - 0.0343) > 0.0005) f.push("die Decke f 0,5 ist " + h5.toFixed(4) + " m tief statt 0,034 (Niu & Yang 2007)");
        const stein = reliefUnterDecke(Z, 1, 0.0084);
        if (Math.abs(stein) > 1e-9) f.push("unter voller Decke trägt das Pflaster " + stein + " statt 0");
        if (reliefUnterDecke(Z, 0, 0.0084) !== 1) f.push("ohne Decke trägt das Relief nicht ganz");
        if (!(reliefUnterDecke(Z, 0.5, 0.2) > reliefUnterDecke(Z, 0.5, 0.0084) + 0.3)) f.push("die Furche trägt unter dünnem Schnee nicht mehr als die Fuge"); // prettier-ignore
        if (!/1 von 3 Kipps/.test(reliefUnterDeckeHaelt(3, 2, 0, 0.0084) || "")) f.push("ein Kipp ohne Decke feuert den Nerv nicht beim Namen"); // prettier-ignore
        if (!/Gewicht 1\.000/.test(reliefUnterDeckeHaelt(3, 3, 1, 0.0084) || "")) f.push("das Pflaster unter voller Decke mit Gewicht 1 feuert den Nerv nicht"); // prettier-ignore
        if (reliefUnterDeckeHaelt(3, 3, stein, 0.0084)) f.push("das Gesetz selbst feuert den Nerv: " + reliefUnterDeckeHaelt(3, 3, stein, 0.0084)); // prettier-ignore
        // das Korn (B13 platz8): unter voller Decke 0, offen 1, bei f 0,5 die Hälfte — der Grenzwert eines Reliefs ohne Tiefe
        if (kornUnterDecke(Z, 1) !== 0 || kornUnterDecke(Z, 0) !== 1) f.push("das Korn der Erde trägt unter voller Decke " + kornUnterDecke(Z, 1) + " statt 0 oder offen " + kornUnterDecke(Z, 0) + " statt 1"); // prettier-ignore
        if (Math.abs(kornUnterDecke(Z, 0.5) - reliefUnterDecke(Z, 0.5, 1e-6)) > 1e-6) f.push("das Korn ist nicht der Grenzwert des Reliefs ohne Tiefe: " + kornUnterDecke(Z, 0.5) + " gegen " + reliefUnterDecke(Z, 0.5, 1e-6)); // prettier-ignore
        return f;
    }
    // DAS WASSER EINES KASTENS (B1d; Cesium 2019 „Faster 3D Tiles“: nur die Kacheln des Ziels laden, 3D-Bauten 5,5× schneller): die
    // Hydro-Kacheln (Schlüssel „rx,rz“, Kante `size`, die Mitte 0,0 trägt die Heimat) im Kasten um x/z mit Umkreis r — der EINE Raster
    // jedes Lesers, der auf Wasser wartet; `hat(key)` sagt, ob die Kachel liegt. → die fehlenden Schlüssel (rein)
    function hydroKastenLuecke(hat, size, x, z, r) {
        const half = size / 2;
        const [r0x, r1x] = [Math.floor((x - r + half) / size), Math.floor((x + r + half) / size)];
        const [r0z, r1z] = [Math.floor((z - r + half) / size), Math.floor((z + r + half) / size)];
        const aus = [];
        for (let rx = r0x; rx <= r1x; rx++)
            for (let rz = r0z; rz <= r1z; rz++) if ((rx || rz) && !hat(rx + "," + rz)) aus.push(rx + "," + rz);
        return aus;
    }
    // DER NERV DES KASTENS: kam das Versprechen der `bestellt` Kacheln eines Kastens, fehlt dort keine mehr (`fehlt`, gezählt mit
    // `hydroKastenLuecke`). O(Kacheln des Kastens) auf den Schlüsseln, die der Leser ohnehin fragt. Schwelle 0 (Cesium 2019: das Ziel
    // steht, wenn SEINE Kacheln stehen). → null (hält) oder der Grund
    function hydroKastenHaelt(fehlt, bestellt) {
        if (!Number.isFinite(fehlt) || !Number.isFinite(bestellt)) return "Wasser-Kasten ohne endliche Zahl (" + fehlt + " fehlen, " + bestellt + " bestellt)"; // prettier-ignore
        if (fehlt > 0) return fehlt + " von " + bestellt + " bestellten Kacheln des Kastens fehlen, nachdem ihr Versprechen kam";
        return null;
    }
    // (rein) der Selbsttest des Kastens → [] oder die Fehler beim Namen: der Kasten um die Heimat zählt die Heimat nie, ein Kasten
    // 1 577 m fern (das Dorf -778 | 1 365) nennt nur seine eigenen Kacheln, nie die der Welt; ein Kasten mit fehlenden Kacheln feuert
    // den Nerv beim Namen, ein gekachelter hält still
    function hydroKastenSelbsttest() {
        const f = [];
        const S = new Set(["1,0", "-1,0"]);
        const hat = (k) => S.has(k);
        const heim = hydroKastenLuecke(hat, 512, 0, 0, 300);
        if (heim.length !== 6 || heim.includes("0,0") || heim.includes("1,0")) f.push("der Kasten um die Heimat nennt " + heim.join(" ") + " statt der 6 fehlenden ohne 0,0"); // prettier-ignore
        const fern = hydroKastenLuecke(hat, 512, -778, 1365, 100);
        if (fern.join(" ") !== "-2,2 -2,3 -1,2 -1,3") f.push("der ferne Kasten nennt " + fern.join(" ") + " statt -2,2 -2,3 -1,2 -1,3");
        if (!/2 von 3 bestellten/.test(hydroKastenHaelt(2, 3) || "")) f.push("ein Kasten mit fehlenden Kacheln feuert den Nerv nicht beim Namen"); // prettier-ignore
        if (hydroKastenHaelt(0, 3)) f.push("ein gekachelter Kasten feuert: " + hydroKastenHaelt(0, 3));
        if (!/Welt 8 .*Stand 7/.test(hydroWeltReiheHaelt(7, 8) || "")) f.push("eine Bestellung vor ihrem Stand feuert den Nerv nicht beim Namen"); // prettier-ignore
        if (hydroWeltReiheHaelt(8, 8) || hydroWeltReiheHaelt(9, 8) || hydroWeltReiheHaelt(null, 3)) f.push("eine Bestellung hinter ihrem Stand feuert"); // prettier-ignore
        return f;
    }
    // DER NERV DER REIHE (B26): eine Bestellung des Wassers (`bestellt`, die Welt der Regionen beim Bestellen) reist an denselben Port
    // wie der Stand (`gesandt`, die Welt im zuletzt gesandten Stand) — HTML Web Messaging: die Nachrichten eines Ports laufen in
    // Reihe; eine Bestellung einer Welt, die noch kein Stand trug, rechnet der Faden unter der alten, und wer auf sie wartet, wartet
    // für immer (OMEN :4851: der Faden ort 218 s hinter 1 Auftrag). Eine ältere Welt ist harmlos, ihre Antwort fällt. O(1), Schwelle 0.
    // → null (hält) oder der Grund
    function hydroWeltReiheHaelt(gesandt, bestellt) {
        if (gesandt === null || gesandt === undefined) return null; // noch kein Stand: die Bestellung wartet auf den Faden
        if (bestellt > gesandt) return "die Bestellung trägt die Welt " + bestellt + ", der Stand im Faden erst Welt " + gesandt + " — der Stand muss vor der Bestellung reisen"; // prettier-ignore
        return null;
    }
    // DER NERV DES STANDS (A12): wo ein Körper auf die Decke gesetzt wird, liegt seine Unterkante höchstens `standM` (2 cm) unter
    // der Fläche, die das Bild zeichnet — `sinkt` (m unter der gezeichneten Fläche), `bild` (die gezeichnete Dicke dort, m). O(1)
    // auf dem Wert, den der Setzer ohnehin rechnet. → null (hält) oder der Grund
    function schneeStandHaelt(sinkt, bild, F) {
        F = F || DECKE;
        if (!Number.isFinite(sinkt)) return "Stand ohne endliche Zahl (" + sinkt + ")";
        const erlaubt = Math.max(0, bild > 0 ? bild : 0) + F.standM;
        if (sinkt > erlaubt + 1e-9) return "Unterkante " + (sinkt * 100).toFixed(1) + " cm unter der gezeichneten Fläche (erlaubt " + (erlaubt * 100).toFixed(1) + " cm, gezeichnete Dicke " + ((bild > 0 ? bild : 0) * 100).toFixed(1) + " cm)"; // prettier-ignore
        return null;
    }
    // (rein) der Selbsttest des Stands → [] oder die Fehler beim Namen: der alte Abzug (der Tritt unter dem Grund) MUSS den Nerv
    // feuern, der Stand gegen die gezeichnete Fläche hält still, eine voll gezeichnete Decke gibt den Tritt zurück
    function schneeStandSelbsttest() {
        const f = [];
        const tiefe = 0.9;
        const tritt = schneeTritt(tiefe);
        if (!schneeStandHaelt(tritt, DECKE.bild)) f.push("der Tritt unter dem Grund (" + tritt + " m) feuert den Nerv nicht");
        const s = schneeStand(tiefe, tritt, DECKE.bild);
        if (schneeStandHaelt(s, DECKE.bild)) f.push("der Stand gegen die gezeichnete Fläche feuert: " + schneeStandHaelt(s, DECKE.bild));
        if (Math.abs(schneeStand(tiefe, tritt, tiefe) - tritt) > 1e-9) f.push("eine voll gezeichnete Decke gibt den Tritt nicht zurück");
        if (schneeStand(tiefe, tritt, 0) !== 0) f.push("ohne gezeichnete Dicke sinkt der Körper unter den Grund");
        if (schneeStand(0.1, 0.05, 1) !== 0.05) f.push("eine dünne Decke unter dicker Zeichnung gibt den Tritt nicht");
        return f;
    }
    function schneeTrittAm(L, T, x, y, z, versatz, offen) {
        if (!T || !Number.isFinite(y)) return 0;
        const n = T.tritt.length;
        const u = Math.min(n - 1, Math.max(0, (y - T.y0) / T.dy));
        const i = Math.min(n - 2, Math.floor(u));
        const t = T.tritt[i] + (T.tritt[i + 1] - T.tritt[i]) * (u - i);
        return t > 0 ? t * schneeOffen(L, y, x, z, versatz, offen) : 0;
    }

    // DAS MITTEL DER MASCHE AUF EINEM GETEILTEN GITTER (ankunft2 10.12., B1b — das Glied Ankunft/Bild): die Farbe einer Masche des
    // Fern-Rings ist das Mittel eines Kastens (Halbbreite 1,5 × die längere Seite) über das Feld; bis hier zog jeder Punkt 3 × 3
    // eigene Proben, 92 % der Zeit des Rings. Jetzt trägt ein Welt-Gitter der Weite L = 2^round(log2 h) die Proben, jeder Punkt
    // wägt die Knoten, die sein Kasten über ihrem Zelt (bilinear) exakt deckt — je Achse getrennt, Σ = 1, stetig im Ort: kein Sprung.
    // Ein Knoten ist eine Funktion von (ix, iz, Stufe) — das Gedächtnis des Fadens teilt ihn zwischen den Nachbarn.
    // Crow 1984 (SIGGRAPH 18(3) S. 207–212, Summed-Area Tables): ein Kasten jeder Größe kostet 4 Zugriffe, nie seine Fläche.
    // GLIED Ankunft/Bild
    const FERN_GITTER_KNOTEN = 8; // je Achse höchstens 2h/L + 3 = 2·√2 + 3 < 8 Knoten
    function fernGitterZelt(s) {
        if (s <= -1) return 0;
        if (s <= 0) return 0.5 * (s + 1) * (s + 1);
        if (s < 1) return 1 - 0.5 * (1 - s) * (1 - s);
        return 1;
    }
    function fernGitterAchse(m, h, L, w) {
        const i0 = Math.floor((m - h) / L);
        const i1 = Math.ceil((m + h) / L);
        const n = Math.min(FERN_GITTER_KNOTEN, i1 - i0 + 1);
        for (let k = 0; k < n; k++) {
            const i = i0 + k;
            w[k] = (L * (fernGitterZelt((m + h - i * L) / L) - fernGitterZelt((m - h - i * L) / L))) / (2 * h);
        }
        return { i0, n };
    }
    // DIE WEITE DES GITTERS IST DIE ABTASTWEITE DES GESETZES (ankunft2 10.12., B1b): ht/hr sind die HALBEN Seiten der Masche (1,06 m
    // bei 2,1 m Reihen-Abstand); das alte Gesetz tastete 3 × 3 im Abstand h = 1,5 Seite mit Fuß 2 Seiten. Folgte L der halben
    // Seite, lag das Gitter doppelt so fein wie die Proben und zog 3,57 Knoten je Punkt (OMEN, Ring 13 056 Punkte, 37 004 Knoten).
    function fernMaschenGitter(x, z, ht, hr, out) {
        const seite = Math.max(1, ht, hr);
        const h = 1.5 * seite;
        const stufe = Math.round(Math.log2(h));
        const L = Math.pow(2, stufe);
        const o = out || { stufe: 0, L: 0, ix0: 0, iz0: 0, nx: 0, nz: 0, wx: new Float64Array(FERN_GITTER_KNOTEN), wz: new Float64Array(FERN_GITTER_KNOTEN) }; // prettier-ignore
        const ax = fernGitterAchse(x, h, L, o.wx);
        const az = fernGitterAchse(z, h, L, o.wz);
        o.stufe = stufe;
        o.L = L;
        o.ix0 = ax.i0;
        o.nx = ax.n;
        o.iz0 = az.i0;
        o.nz = az.n;
        return o;
    }
    // DIE BAHNEN DES FERN-RINGS (ankunft2 10.12., B1b): so viele Fäden, wie das Gerät Kerne trägt — die Hälfte, nie unter 3 (Haupt,
    // Teilung, Chunks behalten ihre), nie über 8 (der Speicher je Faden). Eine Zahl von Fäden ist eine Funktion des Geräts.
    function fernRingBahnenVon(kerne) {
        return Math.max(3, Math.min(8, Math.floor((kerne | 0) / 2)));
    }
    // DER NERV „DIE MASCHE IST ZU TEUER“ (die Ratsche des Gitters): nach Crow 1984 kostet ein Kasten 4 Zugriffe — zieht ein Ring
    // mehr neue Proben je gefärbten Punkt als das Band (Werte, die die Uhr der Scheibe ohnehin zählt), teilt das Gitter nicht (eine Stufe
    // springt, das Gedächtnis leert sich je Scheibe). O(1), still unter 256 Punkten (der Rand eines kleinen Auftrags).
    // Das Band ist 2 (ankunft2 10.12., B1b): liegt das Gitter auf der Abtastweite des Gesetzes, zieht der Ring 1,32-1,64 Proben je
    // Punkt (OMEN, 6 Bahnen); das Gitter der halben Seite zog 3,57 und lag unter dem alten Band 4 still.
    const FERN_MASCHE_ZUGRIFFE = 2;
    function fernMascheZuTeuer(proben, punkte) {
        if (!(punkte >= 256) || !(proben >= 0)) return null;
        const je = proben / punkte;
        if (je <= FERN_MASCHE_ZUGRIFFE) return null;
        return `MASCHE ZU TEUER: ${je.toFixed(2)} Proben je Punkt des Fern-Rings über ${FERN_MASCHE_ZUGRIFFE} (das Gitter auf der Abtastweite des Gesetzes zieht 1,3-1,6), ${proben} Proben für ${punkte} Punkte (Täter: voxel-worker.js fernFarbeMasche)`; // prettier-ignore
    }
    function fernMaschenSelbsttest() {
        const f = [];
        for (const [x, z, ht, hr] of [[0.3, -7.1, 3, 2], [1003.7, 55.2, 40, 9], [-88, 12.5, 6, 6], [5, 5, 0.4, 0.2]]) {
            const g = fernMaschenGitter(x, z, ht, hr);
            let sx = 0;
            let sz = 0;
            let mx = 0;
            for (let k = 0; k < g.nx; k++) (sx += g.wx[k]), (mx += g.wx[k] * (g.ix0 + k) * g.L);
            for (let k = 0; k < g.nz; k++) sz += g.wz[k];
            if (Math.abs(sx - 1) > 1e-9 || Math.abs(sz - 1) > 1e-9) f.push(`die Gewichte der Masche (${x}, ${z}) summieren nicht zu 1`);
            if (Math.abs(mx - x) > 1e-6) f.push(`der Schwerpunkt der Masche (${x}) wandert nach ${mx}`); // ein lineares Feld bleibt exakt
            const h = 1.5 * Math.max(1, ht, hr); // die Abtastweite des Gesetzes
            if (g.L > h * Math.SQRT2 + 1e-9 || g.L < h / Math.SQRT2 - 1e-9) f.push(`die Stufe ${g.L} passt nicht zur Abtastweite ${h}`); // prettier-ignore
        }
        // stetig im Ort: ein Schritt von 1 mm ändert kein Gewicht um mehr als 1e-3
        const a = fernMaschenGitter(10, 0, 8, 8);
        const wa = Array.from(a.wx.subarray(0, a.nx));
        const b = fernMaschenGitter(10.001, 0, 8, 8);
        if (b.ix0 === a.ix0) for (let k = 0; k < a.nx; k++) if (Math.abs(b.wx[k] - wa[k]) > 1e-3) f.push("das Gewicht springt im Ort");
        if (fernRingBahnenVon(16) !== 8 || fernRingBahnenVon(8) !== 4 || fernRingBahnenVon(2) !== 3 || fernRingBahnenVon(NaN) !== 3)
            f.push("die Bahnen folgen den Kernen nicht (16 → 8, 8 → 4, 2 → 3)");
        if (!fernMascheZuTeuer(9 * 1000, 1000)) f.push("der Nerv schweigt bei 9 Proben je Punkt");
        if (!fernMascheZuTeuer(37004, 10356)) f.push("der Nerv schweigt beim Gitter der halben Seite (3,57 Proben je Punkt)");
        if (fernMascheZuTeuer(1400, 1000)) f.push("der Nerv feuert bei 1,4 Proben je Punkt");
        if (fernMascheZuTeuer(900, 100)) f.push("der Nerv feuert am Rand eines kleinen Auftrags");
        return f;
    }

    // DER PEGEL (stoffe.K3-2 — die Schmelze speist ihn; wetter.K3: der Regen der Welt-Uhr, `pegelLauf`): der Hub des Spiegels
    // der Binnen-Gewässer (See und Fluss, nie das Meer) über ihren Ruhe-Spiegel — eine Funktion der Höhe y ihres Spiegels und der
    // Saison auf dem Temperatur-Feld (`feld(traegTage)`, die Naht des Wirts), dazu je LAUF (seine Lag-Klasse j) des Regens, der
    // über die Welt-Uhr fiel, und der Dürre davor.
    // DER ABFLUSS (`abfluss`, m Wasser je Tag): was die Fläche an der Höhe y ihrem Wasser gibt — die Schmelze des Schnee-Pegels
    // (Grad-Tag: `SCHMELZE.gradTag` je Kelvin des Tagesmittels über 0 °C, solange der Pegel Wasser trägt; der Firn des Gebirges
    // schmilzt den Sommer hindurch). Die Fläche um den Spiegel steht für sein Einzugsgebiet (stromauf liegt es höher und schmilzt
    // später — nicht gerechnet).
    // DER HUB: der Ruhe-Spiegel führt den mittleren Abfluss des Klimas (`spende`, 330 mm im Jahr, gemäßigt-kontinental), das Bett
    // formte der bordvolle (Leopold & Wolman 1957): seine Krone liegt Freibord · Tiefe über dem Ruhe-Spiegel (`spiegelFreibord` ·
    // `kanalTiefe` der Hydrosphäre, die Damm-Krone mindestens `dammFreibord`). Im breiten Bett wächst die Tiefe mit dem Abfluss
    // hoch 3/5 (Manning): Hub = (1 − f)·T·((1 + q/spende)^(3/5) − 1), q der Abfluss über dem Mittel, nach unten am leeren Bett
    // (q = −spende: Hub −(1 − f)·T). ÜBER DER KRONE trägt die Aue (planet.wetter.extreme#1, der gegliederte Querschnitt, Chow 1959
    // §6-8): Q/spende = (1 + h/tf)^(5/3) − 1 + R·((h − Krone)/tf)^(5/3) — das Bett und die Aue je nach Manning, R das Verhältnis
    // ihrer Leitfähigkeit je Meter Tiefe (`AUE`, `pegelBett`); der Spiegel steigt über der Krone flacher, nie gedeckelt. Jede
    // Schmelze über 0,6 mm am Tag füllt das Bett bis zur Krone (0,2 m): das Frühjahr hebt See und Fluss bordvoll, solange der
    // Schnee an ihrer Höhe Wasser trägt.
    // DER REGEN UND DIE DÜRRE (wetter.K3, `pegelLauf`): q_j(t) = spende·(B(t) − 1) + `regen`·F_j(t) — eine FUNKTION der Welt-Uhr t
    // und der Stempel des Regens (`stempel`: die Knoten [t, rain] des Wetter-Felds, die der Wirt auf seiner Welt-Uhr setzt, linear
    // zwischen ihnen — der Übergang des Worts ist eine Rampe, ein Wort ohne Übergang eine Stufe), kein Speicher, der integriert.
    //   F_j der schnelle Abfluss: die Faltung des Regens mit der Einheits-Ganglinie des Laufs, die Nash-Kaskade aus `LAUF.nash`
    //       gleichen Speichern der Konstante k_j (Gamma, u(s) = s/k²·e^(−s/k), Gipfel bei k nach dem Regen), geschlossen je
    //       linearem Stück (die Summen-Kurve S und ihr Integral R) — ihr Integral ist 1: was als Abfluss fällt (der Regen der
    //       Stärke 1 mit 10 mm je Stunde, `regen` m je Tag, davon der Anteil der Kurvenzahl am Regen der Strecke, `ABFLUSS_CN`),
    //       fließt GANZ durch den Pegel, nur später (die Volumen-Bilanz ist das Gesetz der Faltung). Vor dem ersten Stempel
    //       regnete es nicht.
    //   B der Grund (das Grundwasser, ein linearer Speicher der Rückgangs-Konstante `LAUF.trocken`, Maillet): der Regen der
    //       letzten `LAUF.fenster` Tage gegen das Mittel des Klimas (`mittel`, der Regen der Front im Mittel), davor das Klima
    //       selbst — B = 1, solange die Welt regnet wie ihr Klima; 14 Tage ohne Regen senken ihn auf e^(−14/20) (der Spiegel
    //       fällt 0,15 m), länger als das Fenster nie unter e^(−30/20).
    // DIE LAG-ZEIT DES LAUFS (`laufKlasse`): der Gipfel der Ganglinie nach Snyder (1938), t_p = `snyder` · (L · L_c)^0,3 Stunden
    // (L, L_c in km): L die Lauflänge bis zum Pegel (die Bahn seines Laufs aus `flussLaeufe` und davor, über den Rand der Region
    // und den Hang bis zur Wasserscheide, die Länge nach Hack 1957 aus dem Einzugsgebiet am Anfang des Laufs: 1,27 km ·
    // (A/km²)^0,6), L_c die Strecke zum Schwerpunkt des Einzugsgebiets A (½ √A) — der Lag wächst mit Lauflänge und Fläche. Die
    // Klasse quantisiert k = t_p auf `LAUF.n` Stufen ab `k0` Stunden, je `rho` (die Viertel-Oktave); der Kanal trägt sie je Segment
    // (`KANAL_FELDER`), das Wasser-Feld je See-Zelle (`waterLauf`, der See trägt den Lag seiner Zuflüsse und seiner Fläche).
    // DIE TAFEL (`pegelTafel` über `pegelSchmelze`): der Abfluss der Schmelze `a` je `dy` m Höhe von `unter` unter dem Meer bis `ueber` darüber zum
    // Tagesmittel der Saison und je Lag-Klasse der Abfluss des Laufs `q` — auf die Stufe des Hubs (`stufe`) quantisiert (der Abfluss,
    // der allein den Hub k · `stufe` trägt): die Tafel wechselt nur, wenn ein Hub wechselt; null, wo kein Wasser steigt oder fällt.
    // Die Lage trägt sie (`L.pegel`: der Wirt zieht sie je Tag der Welt und je Stufe des Laufs nach, der Faden bekommt sie im
    // Stand). `pegelHub(L, y, j)` liest sie (die Reihe der Klasse j, einmal je Faden gebaut), linear zwischen den Metern: der
    // Spiegel jedes Sees (`koerperY`) und jedes Flusses (`flussAm`, `spiegelQuer`, `flussRand`) — nie das Bett (`flussKanal`). Der
    // Hub hängt am Spiegel und am Lauf: ein ebener Abschnitt hebt sich eben, und stromab steigt kein Spiegel durch die Schmelze —
    // der Hub fällt mit der Höhe höchstens 0,2 m je Meter (die Linie der Schmelze rampt über 0,09 K, 0,8 m Höhe). Ohne Stempel
    // (`pegelLauf` null) ist die Tafel die der Schmelze allein, Hub für Hub.
    const PEGEL = Object.freeze({ spende: 0.0009, unter: 40, ueber: 300, dy: 1, stufe: 0.01, regen: 0.24, bfi: 0.75 });
    // DIE KURVENZAHL DES ABFLUSSES (die Eichung, planet.wetter.extreme#1; USDA SCS NEH-4 Kap. 10, TR-55 1986): vom Regen P (mm)
    // einer Strecke fließt Q = (P − Ia)²/(P − Ia + S) ab, S = 25 400/CN − 254 mm, der Anfangsverlust Ia = `ia`·S; der Anteil des
    // Regens, der JETZT abfließt, ist dQ/dP = 1 − (S/(P − Ia + S))² (0 bis Ia). Die Wiese CN 58 (TR-55 Tafel 2-2c, Meadow,
    // Boden B: Ia 36,8 mm — die gewöhnliche Strecke der Front bleibt im Boden, das Bett formt das Hochwasser, das nach Leopold,
    // Wolman & Miller 1964 je 1–2 Jahre wiederkehrt), die Brandfläche hoher Schwere CN 95 (BAER: Ia 2,7 mm, `pegelBrand`). Die
    // Strecke ist die nasse Folge der Züge, wie das Wetter sie misst: sie endet mit dem ersten trockenen Stück (mehr als
    // `trockenH` Stunden ohne Regen; der Zug der Front trägt 0,8 Stunden der Welt-Uhr — eine Pause von Stunden kennt sein Takt
    // nicht) — und nach `tagH` Stunden: die Kurvenzahl ist auf den Regen EINES Tags geeicht (NEH-4 Kap. 10, „rainfall … for
    // one day"; Hawkins et al. 2009, Curve Number Hydrology), ein gehaltenes Wort ist je Tag ein neues Ereignis (der gehaltene
    // Wolken-Regen 0,12 = 28,8 mm je Tag bleibt unter Ia im Boden, statt über 7,8 Tage zu 225 mm EINER Strecke zu wachsen; der
    // Sturm von 100 mm in 10 Stunden fließt ab wie zuvor); `mm` der Regen der Stärke 1 je Stunde; `schritt` mm je Stück der
    // Faltung (ein lineares Stück zwischen zwei Knoten wird geteilt, bis der Anteil an seinen Enden dem Regen folgt).
    const ABFLUSS_CN = Object.freeze({ wiese: 58, brand: 95, ia: 0.2, mm: 10, trockenH: 0, tagH: 24, schritt: 1 });
    // DIE AUE DES PEGELS: die Rauheit des Betts und der Aue (Chow 1959, Tafel 5-6: Hauptgerinne gerade, rein 0,030; Aue,
    // Weide mit hohem Gras 0,035) und das Einzugsgebiet `A` (m²) der Ebene `k`, an dem der Kern das Verhältnis R abliest — die
    // Auen-Breite (`auenBreite`, halb) und die Bett-Breite (`flussBreite`) wachsen fast gleich mit A (A^0,45 · A^0,4 gegen A^0,37):
    // R = (2F − B)/B · n_Bett/n_Aue ≈ 10,6 (Ebene 1, 1 km²) … 10,8 (Ebene 0, 100 km²). `stufe` (m): über der Krone steht der Hub
    // in den Stufen der Überflutungs-Karten — ein Fuß ab bankvoll (USGS Flood Inundation Mapping: die Bibliothek je Pegel trägt eine
    // Karte je 1 ft Stand, z. B. Schoharie Creek 14 … 26 ft): die Flut von 3 m läuft in 10 Stufen ab, nie in 300 (je Stufe baut
    // die Welt die Chunks ihres Laufs neu, `_pegelTakt`); im Bett bleibt die Stufe des Pegels (`PEGEL.stufe`).
    const AUE = Object.freeze({ nBett: 0.03, nAue: 0.035, A: 1e6, k: 1, stufe: 0.3048 });
    const LAUF = Object.freeze({
        snyder: 1.125,
        hack: 1.27,
        k0: 0.25,
        rho: Math.pow(2, 0.25),
        n: 24,
        nash: 2,
        trocken: 20,
        fenster: 30,
        zustand: 1e5,
    });
    function abfluss(L, y, saison, feld) {
        if (!Number.isFinite(y) || !Number.isFinite(saison)) throw new Error("gelaende-core abfluss: Höhe oder Saison fehlt");
        if (!(schneePegel(L, y, saison, feld) > 0)) return 0;
        const F = feld ? feld(0) : temperaturFeld(L, y, 0);
        const t = F.mittel - F.kuehlung + F.jahr.amp * Math.cos(2 * Math.PI * (saison - F.jahr.gipfel) - F.jahr.spaet);
        return SCHMELZE.gradTag * Math.max(0, t);
    }
    // Das Bett der Hydrosphäre: [die Wassertiefe (1 − f)·T über der Sohle im Mittel, die Krone, das Verhältnis R der Aue, die
    // Auen-Breite F (m von der Mittellinie)] (`pegelTafel`, `pegelLauf`; F und R aus dem Regler `aue` der Landform, `AUE`) — das
    // Bild der Flut (`flussAm` jenseits der Krone) liest dasselbe F, mit dem der Abfluss über der Krone rechnet.
    function pegelBett(L) {
        const H = L.hydroGesetz;
        if (!(H && H.kanalTiefe > 0 && H.spiegelFreibord > 0 && H.dammFreibord > 0))
            throw new Error("gelaende-core pegelTafel: das Gesetz der Hydrosphäre fehlt (kanalTiefe, Freibord)");
        const B = flussBreite(AUE.A);
        const F = auenBreite(AUE.k, AUE.A, landformRegler(L).aue);
        const R = (Math.max(0, 2 * F - B) / B) * (AUE.nBett / AUE.nAue);
        return [(1 - H.spiegelFreibord) * H.kanalTiefe, Math.min(H.spiegelFreibord * H.kanalTiefe, H.dammFreibord), R, F];
    }
    // Der Hub des Abflusses q über dem Mittel (Manning, `PEGEL`) im Bett [tf, krone] mit der Aue R darüber, auf die Stufe gerundet
    // (über der Krone die Stufe der Aue, `AUE.stufe`, ab der Krone gezählt).
    function pegelHubVon(q, tf, krone, R) {
        const P = PEGEL;
        const h = tf * (Math.pow(Math.max(0, 1 + q / P.spende), 0.6) - 1);
        if (!(h > krone)) return Math.round(Math.max(-tf, h) / P.stufe) * P.stufe;
        // über der Krone: die Wurzel von Q(h) = q zwischen der Krone und dem Hub des Betts allein (Q wächst mit h)
        const Q = q / P.spende;
        let [lo, hi] = [krone, h];
        for (let i = 0; i < 48; i++) {
            const m = 0.5 * (lo + hi);
            if (Math.pow(1 + m / tf, 1 / 0.6) - 1 + R * Math.pow((m - krone) / tf, 1 / 0.6) > Q) hi = m;
            else lo = m;
        }
        return Math.round((krone + Math.round((lo - krone) / AUE.stufe) * AUE.stufe) / P.stufe) * P.stufe;
    }
    // Der Abfluss über dem Mittel (m je Tag), der den Hub h trägt — Manning umgekehrt, über der Krone mit der Aue; bis zum leeren
    // Bett (h = −tf: −spende).
    function pegelAbfluss(L, h) {
        const [tf, krone, R] = pegelBett(L);
        const q = PEGEL.spende * (Math.pow(Math.max(0, 1 + h / tf), 1 / 0.6) - 1);
        return h > krone ? q + PEGEL.spende * R * Math.pow((h - krone) / tf, 1 / 0.6) : q;
    }
    // DIE LÄNGE NACH HACK (m) des Einzugsgebiets A (m²) und DIE LAG-KLASSE eines Laufs am Pegel (A in m², strecke in m).
    function hackLaenge(A) {
        return 1000 * LAUF.hack * Math.pow(Math.max(0, A) / 1e6, 0.6);
    }
    function laufKlasse(A, strecke) {
        if (!(A > 0 && strecke >= 0)) throw new Error("gelaende-core laufKlasse: Einzugsgebiet oder Lauflänge fehlt");
        const tp = LAUF.snyder * Math.pow(Math.max(strecke, 1) / 1000 * ((0.5 * Math.sqrt(A)) / 1000), 0.3);
        const j = Math.round(Math.log(tp / LAUF.k0) / Math.log(LAUF.rho));
        return Math.max(0, Math.min(LAUF.n - 1, j));
    }
    // die Lag-Konstante k (Tage) der Klasse j
    function laufK(j) {
        return (LAUF.k0 * Math.pow(LAUF.rho, j)) / 24;
    }
    // DER LAUF ZUR WELT-UHR: `stempel` die Knoten [t0, r0, t1, r1, …] (s der Welt-Uhr, aufsteigend), `jetzt` die Welt-Uhr (s),
    // `tagS` die Sekunden eines Spieltags, `mittel` der Regen des Klimas → { q (Float64Array je Klasse, quantisiert), grund (B),
    // schnell (F je Klasse) } oder null ohne Stempel und ohne Zustand.
    // DER ZUSTAND (`zustand`, speicher.K3, aus `pegelZustand`): was vor dem ersten Stempel fiel, gefaltet in die Speicher des Gesetzes
    // zur Welt-Uhr `zustand.t` — der Grund B und je Klasse j die zwei Speicher der Kaskade (`zustand.s`: [a_0, b_0, a_1, b_1, …] in
    // 1/`LAUF.zustand` des Regens; b = F_j, a = der obere Speicher S1/k) laufen frei ab (S1·e^(−τ/k), (S2 + S1·τ/k)·e^(−τ/k)), die
    // Stempel beginnen nie vor ihm; liegt er hinter dem Fenster, steht der Grund auf dem Klima wie jeder Stempel dort. Ohne ihn
    // regnete es vor dem ersten Stempel nicht (byte-gleich).
    // DAS KLIMA DES ABFLUSSES (`L.abflussMittel`, der Wirt `_abflussMittel` aus den Zügen des Klimas, `pegelKlima`): das Mittel F̄
    // des abfließenden Regens — der Fluss führt im Mittel s + r·F̄ (Spende und der mittlere schnelle Abfluss), der Hub liest den
    // Abfluss über DIESEM Mittel (`laufQ`). Ohne es bricht der Lauf laut.
    function pegelLauf(L, stempel, jetzt, tagS, mittel, zustand) {
        const klima = L && L.abflussMittel;
        if (!(Number.isFinite(klima) && klima >= 0))
            throw new Error("gelaende-core pegelLauf: die Lage trägt das Klima des Abflusses nicht (abflussMittel)");
        const f = laufFalte(stempel, jetzt, tagS, mittel, zustand, false, ABFLUSS_CN.wiese);
        if (!f) return null;
        // die Faltung der Brandfläche (`pegelBrand` mischt sie je Knoten): derselbe Regen mit ihrer Kurvenzahl, ohne den Zustand
        // (der Stand trägt die Speicher der Wiese; was vor ihm fiel, trägt die Brandfläche nicht)
        const fb = stempel && stempel.length >= 2 ? laufFalte(stempel, jetzt, tagS, mittel, null, false, ABFLUSS_CN.brand) : null;
        const bett = pegelBett(L);
        const q = new Float64Array(LAUF.n);
        for (let j = 0; j < LAUF.n; j++) q[j] = laufQ(L, bett, f.grund, f.schnell[j], klima);
        return { q, grund: f.grund, schnell: f.schnell, brand: fb ? fb.schnell : null, klima };
    }
    // Der Abfluss q über dem Grund, der den gerundeten Hub trägt: der Grund B und der schnelle Abfluss F (der abfließende Regen
    // der Fläche — die Wiese, oder mit `pegelBrand` gemischt die Brandfläche) im Bett `bett` (`pegelBett`), bezogen auf den
    // BASISABFLUSS g des Flusses: Q/Q_g = B + r·F/g, q = s·(Q/Q_g − 1) — der trockene Fluss (B = 1, F = 0) steht im geschnitzten
    // Bett (Hub 0), der Regen hebt ihn. g trägt im Klima seiner Welt den Anteil `bfi` des Mittels (der Base-Flow-Index, das
    // Mittel des Grunds durch das Mittel des Flusses; Beck et al. 2013 über 3 394 Einzugsgebiete), 0,75: das Mittel 1/bfi = 1,33
    // bleibt unter bordvoll (1 + Krone/tf)^(5/3) = 1,62 mit Raum für die Lage — bordvoll steht ein Fluss 0,4–24 Tage im Jahr
    // (Segura & Pitlick 2010: 0,1–6,6 % der Zeit), Wiederkehr 1,5 a (Leopold et al. 1964); mit 0,7 stand am Block der Lage (F̄ 0,042
    // → 0,035) der Median auf der Krone, 23,3 % der Zeit darüber: g = max(s, r·F̄·bfi/(1 − bfi))
    // — derselbe Regen, der schnell abfließt, speist den Grund; die Erd-Spende s allein trüge im Klima der Welt 8 % des Mittels,
    // und der Fluss stünde dauernd an der Krone. Ohne schnellen Abfluss im Klima (F̄ = 0) byte-gleich s·(B − 1) + r·F. Die Krone
    // trägt bankvoll das (1 + Krone/tf)^(5/3)-Fache des Grunds.
    function laufQ(L, bett, grund, F, klima) {
        const P = PEGEL;
        const g = Math.max(P.spende, (P.regen * klima * P.bfi) / (1 - P.bfi));
        const q = (g * (grund - 1) + P.regen * Math.max(0, F)) * (P.spende / g);
        const k1 = Math.round(pegelHubVon(q, bett[0], bett[1], bett[2]) / P.stufe);
        return k1 ? pegelAbfluss(L, k1 * P.stufe) : 0;
    }
    // DAS MITTEL DES ABFLIESSENDEN REGENS über die Knoten `stempel` des Klimas (die Züge der Front, s der Welt-Uhr): das
    // Zeit-Mittel der Knoten der Kurvenzahl der Wiese (`cnStempel`) — die Kaskade erhält die Masse, F̄ ist je Klasse dasselbe.
    function pegelKlima(stempel, tagS) {
        if (!stempel || stempel.length < 4 || !(tagS > 0)) throw new Error("gelaende-core pegelKlima: Stempel oder Spieltag fehlt");
        const W = cnStempel(stempel, tagS, ABFLUSS_CN.wiese);
        let I = 0;
        for (let i = 2; i + 1 < W.length; i += 2) I += ((W[i + 1] + W[i - 1]) / 2) * (W[i] - W[i - 2]);
        const T = W[W.length - 2] - W[0];
        return T > 0 ? I / T : 0;
    }
    // DER ZUSTAND DES LAUFS zur Welt-Uhr `jetzt` (speicher.K3): Stempel und Zustand gefaltet in { t, grund, s } — 2 + 2 · LAUF.n
    // Zahlen, nie mehr, wie lange es auch regnete (Gebot 7: der Stand trägt die Speicher, nie die Uhr des Regens). Der Grund auf
    // 1e-6, die Speicher auf 1/`LAUF.zustand` des Regens (ein F von 3,5e-4 trägt eine Stufe des Hubs: der Rest ist ein
    // Fünfunddreißigstel davon und läuft mit den Speichern ab). null ohne Stempel und ohne Zustand.
    function pegelZustand(stempel, jetzt, tagS, mittel, zustand) {
        const f = laufFalte(stempel, jetzt, tagS, mittel, zustand, true, ABFLUSS_CN.wiese);
        if (!f) return null;
        const E = LAUF.zustand;
        const s = new Array(2 * LAUF.n);
        for (let j = 0; j < LAUF.n; j++) {
            s[2 * j] = Math.round(Math.max(0, f.oben[j]) * E);
            s[2 * j + 1] = Math.round(Math.max(0, f.schnell[j]) * E);
        }
        return { t: Math.round(jetzt * 1000) / 1000, grund: Math.round(f.grund * 1e6) / 1e6, s };
    }
    // DIE STEMPEL DES ABFLIESSENDEN REGENS (`ABFLUSS_CN`): je Knoten die Stärke × der Anteil dQ/dP am Regen der Strecke bis zu
    // ihm, jedes Stück auf höchstens `schritt` mm geteilt; nach dem ersten trockenen Stück beginnt die Strecke neu.
    function cnStempel(stempel, tagS, cn) {
        const C = ABFLUSS_CN;
        const S = 25400 / cn - 254;
        const Ia = C.ia * S;
        const anteil = (P) => (P > Ia ? 1 - (S / (P - Ia + S)) * (S / (P - Ia + S)) : 0);
        const stS = tagS / 24;
        const aus = [stempel[0], 0];
        let P = 0;
        let trocken = 0;
        let dauer = 0;
        for (let i = 2; i + 1 < stempel.length; i += 2) {
            const [ta, ra, tb, rb] = [stempel[i - 2], stempel[i - 1], stempel[i], stempel[i + 1]];
            const h = (tb - ta) / stS;
            if (!(((ra + rb) / 2) * C.mm * h > 0)) {
                if (h > 0 && (trocken += h) > C.trockenH) [P, dauer] = [0, 0];
                aus.push(tb, rb * anteil(P));
                continue;
            }
            trocken = 0;
            // das nasse Stück bis an das Ende des Tags der Strecke (`tagH`), dort beginnt sie neu
            const R = (t) => ra + ((rb - ra) * (t - ta)) / (tb - ta);
            for (let a = ta; a < tb; ) {
                const b = Math.min(tb, a + (C.tagH - dauer) * stS);
                const [qa, qb, hh] = [R(a), R(b), (b - a) / stS];
                const n = Math.max(1, Math.min(64, Math.ceil((((qa + qb) / 2) * C.mm * hh) / C.schritt)));
                let r0 = qa;
                for (let k = 1; k <= n; k++) {
                    const r1 = qa + ((qb - qa) * k) / n;
                    P += ((r0 + r1) / 2) * C.mm * (hh / n);
                    aus.push(a + ((b - a) * k) / n, r1 * anteil(P));
                    r0 = r1;
                }
                if ((dauer += hh) >= C.tagH - 1e-9) [P, dauer] = [0, 0];
                a = b;
            }
        }
        return aus;
    }
    // DIE FALTUNG (`pegelLauf`, `pegelZustand`): der Grund B (aus dem Regen selbst) und je Klasse F (der Ausfluss der Kaskade,
    // aus dem abfließenden Regen der Kurvenzahl `cn`, `cnStempel`), mit `oben` auch der obere Speicher (die Faltung mit
    // e^(−s/k)/k) — oder null ohne Stempel und ohne Zustand.
    function laufFalte(stempel0, jetzt, tagS, mittel, zustand, oben, cn) {
        const Z = zustand && Number.isFinite(zustand.t) && Array.isArray(zustand.s) ? zustand : null;
        if (!Z && (!stempel0 || stempel0.length < 2)) return null;
        if (!(Number.isFinite(jetzt) && tagS > 0)) throw new Error("gelaende-core pegelLauf: Welt-Uhr oder Spieltag fehlt");
        // ohne Stempel regnet es seit dem Zustand nicht
        const stempel = stempel0 && stempel0.length >= 2 ? stempel0 : [Z.t, 0];
        const t = jetzt / tagS;
        const n = stempel.length >> 1;
        const T = (i) => stempel[2 * i] / tagS;
        const R0 = (i) => stempel[2 * i + 1];
        const z0 = Z ? Z.t / tagS : 0;
        // der Grund: das Klima vor dem Fenster (oder vor dem ersten Stempel, mit Zustand dessen Grund), dann die Stücke des
        // Regens im Fenster
        const kb = LAUF.trocken;
        const ab = Math.min(t, Math.max(t - LAUF.fenster, Z ? z0 : T(0)));
        let grund = 1;
        if (mittel > 0) {
            const E = (s) => Math.exp(-(t - s) / kb);
            let I = 0;
            const stueck = (a, ra, b, rb) => {
                if (b <= ab || a >= t) return;
                if (a < ab) [ra, a] = [ra + ((rb - ra) * (ab - a)) / (b - a), ab];
                if (b > t) [rb, b] = [ra + ((rb - ra) * (t - a)) / (b - a), t];
                if (!(b > a)) return;
                const m = (rb - ra) / (b - a);
                I += ra * (E(b) - E(a)) + m * ((b - a) * E(b) - kb * (E(b) - E(a)));
            };
            for (let i = 0; i + 1 < n; i++) stueck(T(i), R0(i), T(i + 1), R0(i + 1));
            if (t > T(n - 1)) stueck(Math.max(T(n - 1), ab), R0(n - 1), t, R0(n - 1));
            grund = (Z && ab <= z0 ? Z.grund : 1) * Math.exp(-(t - ab) / kb) + I / mittel;
        }
        const E = LAUF.zustand;
        // der schnelle Abfluss faltet den abfließenden Regen (die Knoten der Kurvenzahl), der Grund oben den Regen selbst. Das
        // gehaltene Wort regnet über den letzten Knoten hinaus bis jetzt: die Strecke der Kurvenzahl zählt es (ein Knoten auf
        // jetzt mit dem Regen des letzten) — ohne ihn blieb P am letzten Knoten stehen, und ein gehaltener Sturm floss nie ab
        // (gate:wasser-leben P4: 20 min Sturm, Hub 0,01 m); trocken ist das Stück null, der Lauf byte-gleich
        const tn = stempel[2 * (n - 1)];
        const W = cnStempel(jetzt > tn ? [...stempel, jetzt, R0(n - 1)] : stempel, tagS, cn);
        const nW = W.length >> 1;
        const TW = (i) => W[2 * i] / tagS;
        const RW = (i) => W[2 * i + 1];
        const schnell = new Float64Array(LAUF.n);
        const hoch = oben ? new Float64Array(LAUF.n) : null;
        for (let j = 0; j < LAUF.n; j++) {
            const k = laufK(j);
            const S = (s) => (s > 0 ? 1 - Math.exp(-s / k) * (1 + s / k) : 0);
            const Rk = (s) => (s > 0 ? s - 2 * k + Math.exp(-s / k) * (2 * k + s) : 0);
            const alt = t - 12 * k;
            let F = t > TW(nW - 1) ? RW(nW - 1) * S(t - TW(nW - 1)) : 0;
            for (let i = nW - 2; i >= 0; i--) {
                const [a, b] = [TW(i), TW(i + 1)];
                if (b < alt) break;
                if (!(b > a) || a >= t) continue;
                const [ra, rb] = [RW(i), RW(i + 1)];
                const m = (rb - ra) / (b - a);
                F += ra * S(t - a) + m * Rk(t - a) - rb * S(t - b) - m * Rk(t - b);
            }
            // die Speicher des Zustands laufen frei ab (nach 12 k sind sie fort wie jeder Stempel dort); vor seiner Uhr (die volle
            // Sekunde des Wirts, `_pegelTafel`) gilt er, wie er ist
            const tau = Math.max(0, t - z0);
            const frei = Z && tau <= 12 * k;
            const e = frei ? Math.exp(-tau / k) : 0;
            if (frei) F += ((Z.s[2 * j + 1] || 0) / E + (((Z.s[2 * j] || 0) / E) * tau) / k) * e;
            schnell[j] = F;
            if (!hoch) continue;
            // der obere Speicher (S1/k): die Faltung mit e^(−s/k)/k — Sprung H, Rampe HH
            const H = (s) => (s > 0 ? 1 - Math.exp(-s / k) : 0);
            const HH = (s) => (s > 0 ? s - k * (1 - Math.exp(-s / k)) : 0);
            let A = t > TW(nW - 1) ? RW(nW - 1) * H(t - TW(nW - 1)) : 0;
            for (let i = nW - 2; i >= 0; i--) {
                const [a, b] = [TW(i), TW(i + 1)];
                if (b < alt) break;
                if (!(b > a) || a >= t) continue;
                const [ra, rb] = [RW(i), RW(i + 1)];
                const m = (rb - ra) / (b - a);
                A += ra * H(t - a) + m * HH(t - a) - rb * H(t - b) - m * HH(t - b);
            }
            if (frei) A += ((Z.s[2 * j] || 0) / E) * e;
            hoch[j] = A;
        }
        return { grund, schnell, oben: hoch };
    }
    // die Schmelze der Tafel: { y0, a } — der Abfluss der Schmelze je Meter Höhe zum Tag der Saison (der Wirt rechnet sie je Tag)
    function pegelSchmelze(L, saison, feldAt) {
        const P = PEGEL;
        const wl = Number.isFinite(L.waterLevel) ? L.waterLevel : (L.baseHeight || 0) - GRUND.meerUnterBasis;
        const F = feldAt || ((y, tr) => temperaturFeld(L, y, tr));
        const y0 = Math.floor(wl - P.unter);
        const a = new Float64Array(Math.round((P.unter + P.ueber) / P.dy) + 1);
        for (let i = 0; i < a.length; i++) {
            const y = y0 + i * P.dy;
            a[i] = abfluss(L, y, saison, (tr) => F(y, tr));
        }
        return { y0, a };
    }
    function pegelTafel(L, schmelze, lauf, brand) {
        const bett = pegelBett(L);
        const [tf, krone, aue, aueF] = bett;
        const q = lauf && lauf.q && lauf.q.some((v) => v !== 0) ? Float64Array.from(lauf.q) : new Float64Array(LAUF.n);
        // die Spende des Orts (Reise, `ortGesetz`): der Abfluss am Ort ist Verhältnis × (Spende + q) − Spende, gerechnet als
        // (a + q)·v + Spende·(v − 1) — in der Heimat (v = 1) genau a + q; die Wüste (v = 0) trägt −Spende: das Bett leer
        const T = { y0: schmelze.y0, dy: PEGEL.dy, a: schmelze.a, q, tf, krone, aue, aueF, verh: ortDer(L).spendeVerh };
        // DER BRAND IM EINZUGSGEBIET (`pegelBrand`: je Knoten des Netzes der verbrannte Anteil b): je verbranntem Knoten die
        // Reihe seines Abflusses je Klasse, wo sie vom Lauf der Wiese abweicht — der schnelle Abfluss mischt die Faltung der
        // Wiese (1 − b) mit der der Brandfläche (b, `lauf.brand`); der Grund bleibt. Ohne Brand trägt die Tafel kein Feld `brand`.
        if (brand && brand.size && lauf && lauf.brand)
            for (const [kn, b] of brand) {
                const r = new Float64Array(LAUF.n);
                for (let j = 0; j < LAUF.n; j++) r[j] = laufQ(L, bett, lauf.grund, (1 - b) * lauf.schnell[j] + b * lauf.brand[j], lauf.klima);
                if (r.some((v, j) => v !== q[j])) (T.brand || (T.brand = new Map())).set(kn, r);
            }
        // DIE FLUT: das Band der Höhen [unten, oben] (m), in dem ein Hub der Tafel über der Krone steht (die Schmelze ist eine
        // Funktion der Höhe, der Abfluss eine der Klasse und des Brands; der Hub wächst in beiden) — dort tritt das Wasser auf die
        // Aue (`flussAm` jenseits der Krone, nur an Segmenten, deren Spiegel das Band schneidet); sonst trägt die Tafel kein `flut`
        let qMax = -Infinity;
        for (const v of q) if (v > qMax) qMax = v;
        if (T.brand) for (const r of T.brand.values()) for (const v of r) if (v > qMax) qMax = v;
        const v = T.verh;
        for (let i = 0; i < T.a.length; i++)
            if (pegelHubVon((T.a[i] + qMax) * v + PEGEL.spende * (v - 1), tf, krone, aue) > krone) {
                const y = T.y0 + i * T.dy;
                if (!T.flut) T.flut = [i ? y - T.dy : -Infinity, y];
                T.flut[1] = i === T.a.length - 1 ? Infinity : y + T.dy;
            }
        return T.brand || q.some((v) => v !== 0) || pegelReihe(T, 0).some((h) => h !== 0) ? T : null;
    }
    // Die Reihe der Klasse j einer Tafel (je Schmelze und Abfluss q einmal je Faden gebaut — gleiche Klassen teilen sie).
    const PEGEL_REIHEN = new WeakMap();
    function pegelReihe(T, j, kn) {
        const b = T.brand && T.brand.get(kn);
        const q = b ? b[j] : T.q[j];
        if (q === undefined) throw new Error("gelaende-core pegelHub: die Lag-Klasse des Laufs fehlt (" + j + ")");
        let je = PEGEL_REIHEN.get(T.a);
        if (!je) PEGEL_REIHEN.set(T.a, (je = new Map()));
        let hub = je.get(q);
        if (hub) return hub;
        hub = new Float32Array(T.a.length);
        const v = T.verh;
        for (let i = 0; i < hub.length; i++) hub[i] = pegelHubVon((T.a[i] + q) * v + PEGEL.spende * (v - 1), T.tf, T.krone, T.aue);
        je.set(q, hub);
        return hub;
    }
    // `kn` (optional): der Knoten des Netzes, dessen Glied das Segment trägt (`KANAL_FELDER` Feld 11) — sein Brand (`T.brand`)
    function pegelHub(L, y, j, kn) {
        const P = L.pegel;
        if (!P || !Number.isFinite(y)) return 0;
        const hub = pegelReihe(P, j, kn);
        const n = hub.length;
        const u = (y - P.y0) / P.dy;
        if (u <= 0) return hub[0];
        if (u >= n - 1) return hub[n - 1];
        const i = Math.floor(u);
        return hub[i] + (hub[i + 1] - hub[i]) * (u - i);
    }

    // DIE LAVA (stoffe.K3-2): geschmolzener Stein, der über die glut-Achse zu Stein erstarrt — ihr Zustand nach `alterS`
    // Sekunden Welt-Zeit. DER STOFF ist die Zeile `stein` der Stoff-Tafel des Wirts (ρ, c, T_schmelz in K); der Kern hält nur die
    // Zahlen des Vorgangs: die Überhitzung beim Ausbruch über T_schmelz, die Dicke der Decke, den Übergang α an die Luft
    // (Strahlung + Konvektion der glühenden Kruste, ~150 W/(m²·K)) und an das Wasser (Filmsieden, ~1 000), den Draper-Punkt, ab
    // dem Stein sichtbar glüht (798 K), und das Sieden des Wassers. DER GANG (Newton): T = T_Luft + (T₀ − T_Luft)·e^(−t/τ),
    // τ = ρ·c·d / α — am Wasser zehnmal schneller und unter DAMPF, solange die Decke über dem Sieden liegt. Unter T_schmelz ist
    // sie ERSTARRT (Stein); die GLUT (0…1) ist ihre Strahlung über dem Draper-Punkt (∝ T⁴), die die glut-Achse der Welt trägt.
    // Die Erstarrungs-Wärme trägt der Gang nicht (sie verzögerte die Erstarrung um ~ L/(c·ΔT)).
    // DER GANG UND DIE GLUT sind EIN Gesetz jedes heißen Körpers der Welt (`waermeGang`, `glutAus`: die Lava, der Stahl der Esse).
    // DIE HAUT (vulkan#1, C8): was das Auge sieht, ist nicht die Decke, sondern ihre Oberfläche über einer KRUSTE, die mit √t
    // wächst — Hon, Kauahikaua, Denlinger, Mackay 1994 (GSA Bull. 106:351, Kilauea): C = 0,0779 m·√(t/h), T_Haut = 303 − 140·log10(t/h) °C.
    // Die Haut steht im Gleichgewicht: Leitung durch die Kruste k·(T_schmelz − T)/C = ε·σ·(T⁴ − T_Luft⁴) + h·(T − T_Luft)
    // (Keszthelyi & Denlinger 1996: Basalt ε 0,95, k ≈ 1 W/(m·K), freie Konvektion ~ 20 W/(m²·K); am Wasser Filmsieden ~ 1 000).
    // Bis hier lief die ganze Decke als EIN Newton-Körper (τ = ρ·c·d/α ≈ 3,9 h): die Haut glühte 3,8 h statt 93 s.
    // DIE KRUSTE IST EIN DATUM: Hons C ist die Tiefe der 1070-°C-Isotherme, die Leitung durch sie endet dort, nie am Schmelzpunkt
    // des Stoffs; ihr oberster Zentimeter ist die blasige Haut (Keszthelyi & Denlinger 1996: mm- bis cm-Haut, poröse Flächen kühlen
    // schneller; Thordarson & Self 1998: Oberkruste 20–35 Vol.-% Blasen), die nach Maxwell-Eucken (1873/1932) mit
    // k·(1 − φ)/(1 + φ/2) leitet und in Reihe vor der dichten Kruste liegt. Ohne beides glühte die Haut 294 s statt 93 s.
    const LAVA = Object.freeze({
        ueberhitzung: 150,
        dicke: 1,
        kruste: 0.0779 / 60,
        krusteBasis: 1070 + 273.15,
        haut: 0.01,
        poren: 0.2,
        leitung: 1,
        emission: 0.95,
        luft: 20,
        wasser: 1000,
        glueht: 798,
        sieden: 373.15,
    });
    const STEFAN_BOLTZMANN = 5.670374419e-8;
    // DIE HAUT (K) über der Kruste `C` (m) auf der Schmelze `TiK` an der Luft `TuK` mit dem Übergang `h`: die Wurzel der Bilanz,
    // Newton von oben (die Bilanz ist konvex und steigt, der Schritt bleibt in [TuK, TiK]). C = 0 → die Schmelze selbst.
    function lavaHaut(TiK, TuK, C, h) {
        if (!(C > 0) || !(TiK > TuK)) return TiK;
        const V = LAVA;
        const es = V.emission * STEFAN_BOLTZMANN;
        const g = 1 / lavaKrusteWiderstand(C);
        let T = TiK;
        for (let i = 0; i < 12; i++) {
            const f = es * (T ** 4 - TuK ** 4) + h * (T - TuK) - g * (TiK - T);
            const d = f / (4 * es * T ** 3 + h + g);
            T -= d;
            if (Math.abs(d) < 0.01) break;
        }
        return Math.min(TiK, Math.max(TuK, T));
    }
    // DER WIDERSTAND der Kruste `C` (m²·K/W): die blasige Haut (`LAVA.haut`, Maxwell-Eucken) in Reihe vor der dichten Kruste.
    function lavaKrusteWiderstand(C) {
        const V = LAVA;
        const kHaut = (V.leitung * (1 - V.poren)) / (1 + V.poren / 2);
        return C <= V.haut ? C / kHaut : V.haut / kHaut + (C - V.haut) / V.leitung;
    }
    // DER NERV DER HAUT: die Haut liegt zwischen Luft und Schmelze, die Kruste wächst nie rückwärts — still bis zum Bruch.
    // → null oder der Riss als Text; `z` = { haut, luftK, inneresK (K), kruste (m) }.
    function lavaHautHaelt(z) {
        if (Number.isFinite(z.haut) && z.haut >= z.luftK - 0.01 && z.haut <= z.inneresK + 0.01 && z.kruste >= 0) return null;
        return "die Haut der Lava trägt " + (+z.haut).toFixed(1) + " K außerhalb [Luft " + z.luftK.toFixed(1) + ", Schmelze " + z.inneresK.toFixed(1) + "] (Hon 1994: Haut zwischen Luft und Schmelze)";
    }
    // DER NERV DES GRUNDS (B13a, O(1), still bis zum Bruch): eine Haut über 0 °C (`haut` K) trägt im Byte der Decke (`byte`, A der
    // Kronen-Karte) die Wärme ≥ 1 — sonst läge Schnee auf ihr (Edwards et al. 2015, Nat. Commun. 5:5666: unter frischer Lava schmilzt
    // die Decke binnen 24 h, sie liegt nur auf Grund ≤ 273,15 K). null, solange das gilt, sonst der Satz des Bruchs.
    function lavaGrundHaelt(z) {
        if (!(z.haut > 273.15) || z.byte >= 1) return null;
        return "die Haut der Lava trägt " + (z.haut - 273.15).toFixed(1) + " °C, ihr Byte " + z.byte + " < 1 — Schnee läge auf warmer Lava (Edwards 2015: Decke nur ≤ 0 °C)";
    }
    // DER SCHMELZSAUM (B13a): neben der Decke schmilzt der Schnee mit dem Abstand zur Wärme, nie an einer Kante. Die Front der Lava
    // (Höhe h) strahlt ε·σ·(T⁴ − T_Luft⁴) auf den Grund im Abstand x mit dem Sichtfaktor einer Wand F = (1 − x/√(x² + h²))/2
    // (Stefan-Boltzmann; Howell, A Catalog of Radiation Heat Transfer Configuration Factors, B-11); die Decke ist frei, wo F·E ihre
    // Schmelzwärme ρ·d·L_f deckt (0,3 m · 300 kg/m³ · 334 kJ/kg ≈ 30 MJ/m²). Edwards et al. 2015 (Nat. Commun. 5:5666, Tolbachik):
    // unter der Lava schmelzen 1–4 m Schnee binnen 12–24 h — am Rand ergibt das Gesetz bei 1 m Front nach 24 h einen Saum ≈ 2–3 m.
    const SCHMELZ_SAUM = Object.freeze({ rho: 300, lf: 334e3, schnee: 0.3, schritte: 16 });
    // E (J/m²): die Strahlung der Haut seit dem Guss, ∫ ε·σ·(T⁴ − T_Luft⁴) dt über die Haut des Kerns (`lava`, Hon 1994) auf
    // geometrisch gestaffelten Zeiten (1 s … alterS, Trapez) — dieselbe Haut, die das Byte der Decke trägt, kein zweites Abkühlen.
    function lavaStrahlung(alterS, amWasser, luftC, stoff, dicke) {
        const [n, TuK, es] = [SCHMELZ_SAUM.schritte, luftC + 273.15, LAVA.emission * STEFAN_BOLTZMANN];
        const q = (t) => Math.max(0, es * ((lava(t, amWasser, luftC, stoff, dicke).temperatur + 273.15) ** 4 - TuK ** 4));
        if (!(alterS > 0)) return 0;
        let [E, t0, q0] = [0, 0, q(0)];
        for (let i = 1; i <= n; i++) {
            const t = alterS <= 1 ? (alterS * i) / n : alterS ** (i / n);
            const q1 = q(t);
            E += ((q0 + q1) / 2) * (t - t0);
            [t0, q0] = [t, q1];
        }
        return E;
    }
    // → der Anteil der Decke, der im Abstand `abstandM` von der Front (`hoeheM`) unter der Strahlung `waerme` (J/m², `lavaStrahlung`)
    // geschmolzen ist, [0, 1]; `schneeM` die Decke (m, sonst 0,3).
    function lavaSchmelzFrei(z) {
        const h = Math.max(1e-3, z.hoeheM);
        const x = Math.max(0, z.abstandM);
        const M = SCHMELZ_SAUM.rho * (z.schneeM > 0 ? z.schneeM : SCHMELZ_SAUM.schnee) * SCHMELZ_SAUM.lf;
        return Math.min(1, Math.max(0, (((1 - x / Math.hypot(x, h)) / 2) * z.waerme) / M));
    }
    // → die Breite W (m), bis zu der die Decke ganz frei ist (geschlossen aus F(W) = M/E): W = h·(1 − 2f)/√(1 − (1 − 2f)²).
    function lavaSchmelzSaum(z) {
        const M = SCHMELZ_SAUM.rho * (z.schneeM > 0 ? z.schneeM : SCHMELZ_SAUM.schnee) * SCHMELZ_SAUM.lf;
        const f = M / Math.max(1e-9, z.waerme);
        if (f >= 0.5) return 0;
        const u = 1 - 2 * f;
        return (Math.max(1e-3, z.hoeheM) * u) / Math.sqrt(1 - u * u);
    }
    // DER NERV DES SAUMS (O(1), still bis zum Bruch): der gemalte Anteil `frei` am Abstand `abstandM` liegt in [0, 1], ist ganz frei
    // nur innerhalb der geschlossenen Breite (`lavaSchmelzSaum`) und unter ihr nie schneebedeckt — zwei Formen desselben Gesetzes.
    function lavaSaumHaelt(z) {
        const W = lavaSchmelzSaum(z);
        const tol = 0.02 + 1 / 255;
        const ok = z.frei >= 0 && z.frei <= 1 && !(z.frei >= 1 && z.abstandM > W + tol) && !(z.abstandM < W - tol && z.frei < 1 - tol);
        if (ok) return null;
        return "der Saum trägt frei " + (+z.frei).toFixed(3) + " bei " + (+z.abstandM).toFixed(2) + " m, die Breite des Gesetzes ist " + W.toFixed(2) + " m (Stefan-Boltzmann x Sichtfaktor / Schmelzwärme)";
    }
    // DER WÄRME-GANG (Newton): die Temperatur (K) eines Körpers, der von `vonK` nach `s` Sekunden gegen `zielK` strebt (τ s) —
    // geschlossen, darum auch der exakte Schritt eines Takts gegen ein Ziel, das über den Schritt steht.
    function waermeGang(zielK, vonK, s, tau) {
        return zielK + (vonK - zielK) * Math.exp(-Math.max(0, s) / tau);
    }
    // DIE GLUT (0…1) eines Körpers der Temperatur `TK`: seine Strahlung über dem Draper-Punkt (`LAVA.glueht`, ∝ T⁴), 1 bei `vollK`.
    function glutAus(TK, vollK) {
        const g4 = LAVA.glueht ** 4;
        return Math.min(1, Math.max(0, (TK ** 4 - g4) / (vollK ** 4 - g4)));
    }
    // DIE LAVA (`alterS` s nach dem Guss, Decke `dicke` m): die Kruste wächst mit √t, bis sie die halbe Decke erreicht (`fest`);
    // danach kühlt die feste Platte als Ganzes (Carslaw & Jaeger 1959: erste Mode τ = d²·ρ·c/(π²·k)). `temperatur` ist die HAUT,
    // die das Auge sieht, `innen` die Schmelze unter ihr (der Riss zeigt sie), `glut` die Strahlung der Haut über dem Draper-Punkt.
    function lava(alterS, amWasser, luftC, stoff, dicke) {
        if (!Number.isFinite(alterS) || !Number.isFinite(luftC)) throw new Error("gelaende-core lava: Alter oder Luft fehlt");
        const S = stoff && stoff.stein;
        if (!(S && S.rho * S.c > 0 && S.tSchmelz > 0))
            throw new Error("gelaende-core lava: der Stoff fehlt (die Zeile stein der Stoff-Tafel)");
        const V = LAVA;
        const d = dicke > 0 ? dicke : V.dicke;
        const t = Math.max(0, alterS);
        const tu = luftC + 273.15;
        const t0 = S.tSchmelz + V.ueberhitzung;
        const halb = d / 2;
        const fest = (halb / V.kruste) ** 2;
        const kruste = Math.min(halb, V.kruste * Math.sqrt(t));
        const tauPlatte = (d * d * S.rho * S.c) / (Math.PI * Math.PI * V.leitung);
        const innen = t < fest ? t0 : waermeGang(tu, Math.min(t0, S.tSchmelz), t - fest, tauPlatte);
        const haut = lavaHaut(kruste > 0 ? Math.min(innen, S.tSchmelz, V.krusteBasis) : innen, tu, kruste, amWasser ? V.wasser : V.luft);
        // DER RISS: der Spalt der Kruste zeigt ihre Basis — die 1070-°C-Isotherme (Hon 1994), solange darunter Schmelze liegt;
        // danach die Platte selbst. Nie kälter als die Haut.
        const riss = Math.max(haut, t < fest ? Math.min(t0, V.krusteBasis) : innen);
        return {
            temperatur: haut - 273.15,
            innen: innen - 273.15,
            riss: riss - 273.15,
            rissGlut: glutAus(riss, t0),
            glut: glutAus(haut, t0),
            kruste,
            erstarrt: t >= fest,
            dampf: !!amWasser && haut > V.sieden,
        };
    }
    // DER KÖRPER DES ZEHS (C8, platz2): ein Pahoehoe-Lobus steht so hoch, wie die Fließgrenze der Kruste ihn trägt —
    // Hulme 1974 (GJRAS 39:361): h = sqrt(2·τ·d/(ρ·g)), τ 1700 Pa, ρ 2000 kg/m³ → 0,25 m bei d 0,37 m (Crown & Baloga 1999: Zeh 101×74×19 cm).
    const LOBUS = Object.freeze({ tau: 1700, rho: 2000, g: 9.81, p: 6 });
    function hulmeHoehe(d, q = LOBUS) {
        return Math.sqrt((2 * q.tau * Math.max(d, 0)) / (q.rho * q.g));
    }
    // Höhe (m) im Zeh an (x, z) relativ zur Mitte, Ellipse mit Halbachsen a (Fluss) × b; d = Abstand zum Rand (ellipsennah), die Kuppe
    // ist das weiche Minimum aus Hulme(d) und Hulme(b): steile Stirn am Rand, flacher Rücken innen. → { h, nx, ny, nz } (Normale aus dem Gradienten)
    function lavaLobus(x, z, a, b, q = LOBUS) {
        const H = hulmeHoehe(b, q);
        const hAn = (u, v) => {
            const r = Math.hypot(u / a, v / b);
            const d = Math.max(0, (1 - r) * Math.min(a, b));
            const hs = hulmeHoehe(d, q);
            return hs > 0 ? (hs * H) / Math.pow(hs ** q.p + H ** q.p, 1 / q.p) : 0;
        };
        const e = 0.004, h = hAn(x, z);
        const gx = (hAn(x + e, z) - hAn(x - e, z)) / (2 * e), gz = (hAn(x, z + e) - hAn(x, z - e)) / (2 * e);
        const n = Math.hypot(gx, 1, gz);
        return { h, nx: -gx / n, ny: 1 / n, nz: -gz / n };
    }
    // DER NERV DES LOBUS (O(1), still bis zum Bruch): der Zeh steht nie höher als die Fließgrenze trägt (h ≤ Hulme(b)) und nie unter dem Boden.
    function lavaLobusHaelt(h, b, q = LOBUS) {
        const H = hulmeHoehe(b, q);
        if (Number.isFinite(h) && h >= 0 && h <= H * 1.001) return null;
        return "der Zeh steht " + (+h).toFixed(3) + " m außerhalb [0, " + H.toFixed(3) + " m] (Hulme 1974: h ≤ sqrt(2τd/ρg))";
    }
    // DAS ALTER DER HAUT JE ORT (C8, GLIED D7/Quelle): ein Pahoehoe-Strom wächst an seiner Front Zeh um Zeh (Hon et al. 1994,
    // GSA Bull 106:351: Zehen knospen alle 30–60 s, ≈ 1 m je Zeh → die Haut an der Front ist s/vHaut alt, s der Weg hinter der
    // Front); solange die Front lebt (`aktivS`, Hon 1994: Loben wachsen Stunden), glüht ihr Saum, das Innere trägt das Alter des
    // Gusses. Danach erstarrt auch die Front: ihre Haut altert ab dem Ende. → Alter der Haut in s, nie über dem Alter des Gusses.
    const LAVA_ZEH = Object.freeze({ vHaut: 0.02, aktivS: 7200 });
    function lavaHautAlter(alterS, sM, q = LAVA_ZEH) {
        const t = Math.max(0, alterS);
        if (!(sM >= 0) || !Number.isFinite(sM)) return t;
        return Math.min(t, Math.max(0, t - q.aktivS) + sM / q.vHaut);
    }
    // DER NERV DER HAUT JE ORT (still bis zum Bruch): 0 ≤ Haut ≤ Guss — eine Haut älter als ihr Guss oder negativ ist der Bruch
    function lavaHautAlterHaelt(haut, alterS) {
        if (Number.isFinite(haut) && haut >= 0 && haut <= Math.max(0, alterS) + 1e-6) return null;
        return "die Haut ist " + (+haut).toFixed(1) + " s alt, der Guss " + (+alterS).toFixed(1) + " s (Hon 1994: Haut ≤ Guss)";
    }
    function lavaSelbsttest() {
        const f = [];
        if (Math.abs(lavaHautAlter(1500, 0.5) - 25) > 1e-6) f.push("die Haut 0,5 m hinter der Front trägt " + lavaHautAlter(1500, 0.5) + " s statt 25"); // prettier-ignore
        if (lavaHautAlter(1500, 40) !== 1500 || lavaHautAlter(1500, Infinity) !== 1500) f.push("das Innere trägt nicht das Alter des Gusses"); // prettier-ignore
        if (Math.abs(lavaHautAlter(9000, 0) - 1800) > 1e-6) f.push("die erstarrte Front altert nicht ab ihrem Ende");
        if (lavaHautAlterHaelt(lavaHautAlter(1500, 0.5), 1500) !== null) f.push("der Haut-Nerv feuert ohne Bruch");
        if (!lavaHautAlterHaelt(1600, 1500)) f.push("der Haut-Nerv schweigt bei einer Haut älter als ihr Guss");
        const lb = lavaLobus(0, 0, 0.505, 0.37), lr = lavaLobus(0.5, 0, 0.505, 0.37), ls = lavaLobus(0.45, 0, 0.505, 0.37);
        if (Math.abs(hulmeHoehe(0.37) - 0.253) > 0.005) f.push("Hulme bei 0,37 m trägt " + hulmeHoehe(0.37).toFixed(3) + " statt 0,253 m");
        if (lb.h < 0.19 || lb.h > 0.29) f.push("die Kuppe trägt " + lb.h.toFixed(3) + " m statt 0,19–0,29 (Crown & Baloga 1999)");
        if (lr.h > 0.08) f.push("der Rand steht " + lr.h.toFixed(3) + " m statt flach");
        if (ls.nx < 0.3) f.push("die Stirn kippt nicht (nx " + ls.nx.toFixed(2) + ")");
        if (lavaLobusHaelt(lb.h, 0.37) !== null) f.push("der Lobus-Nerv feuert ohne Bruch");
        if (!lavaLobusHaelt(0.4, 0.37)) f.push("der Lobus-Nerv schweigt bei 0,4 m");
        const z = { haut: 900, luftK: 300, inneresK: 1500, kruste: 0.1 };
        if (lavaHautHaelt(z) !== null) f.push("still ohne Riss");
        if (!lavaHautHaelt({ ...z, haut: 1600 })) f.push("feuert, wenn die Haut über der Schmelze steht");
        if (!lavaHautHaelt({ ...z, haut: 250 })) f.push("feuert, wenn die Haut unter der Luft steht");
        const st = { stein: { rho: 2650, c: 790, tSchmelz: 1500 } };
        if (Math.abs(lava(0, false, 20, st).temperatur - 1376.85) > 0.01) f.push("t = 0 ist die Schmelze");
        // Hon 1994: 1 h → 303 °C ±30 % über der Luft; die Glut der Haut endet nach Minuten, nie nach Stunden
        const h1 = lava(3600, false, 20, st).temperatur;
        if (Math.abs(h1 - 20 - 283) > 0.3 * 283) f.push("1 h trägt " + h1.toFixed(0) + " °C statt 303 ±30 %");
        if (lava(3600, true, 20, st).temperatur >= h1) f.push("am Wasser kälter");
        // der Riss nach 10 min glüht an der Kruste-Basis (1070 °C), die Haut nicht mehr
        const r10 = lava(600, false, 20, st);
        if (Math.abs(r10.riss - 1070) > 0.01 || !(r10.rissGlut > 0) || r10.glut > 0) f.push("der Riss nach 10 min zeigt nicht die Schmelze");
        const g = lavaGegenHon(st);
        if (g.abwPct > 30) f.push("die Kurve weicht " + g.abwPct.toFixed(1) + " % von Hon 1994 ab (Soll ≤ 30 %)");
        if (Math.abs(g.glutEndeS - 93) > 0.3 * 93) f.push("Glut-Ende " + g.glutEndeS.toFixed(0) + " s statt 93 ±30 %");
        return f;
    }
    // DIE HAUT GEGEN HON 1994 (der Kennwert der Zeile C8): die größte Abweichung (%) der Haut über der Luft (20 °C) von
    // 303 − 140·log10(t/h) °C an 36 s · 6 min · 1 h · 6 h · 24 h, und das Glut-Ende (s) — Hon trifft den Draper-Punkt (525 °C) nach 93 s.
    function lavaGegenHon(stoff) {
        let abwPct = 0;
        for (const t of [36, 360, 3600, 21600, 86400]) {
            const soll = 303 - 140 * Math.log10(t / 3600) - 20;
            const ist = lava(t, false, 20, stoff).temperatur - 20;
            abwPct = Math.max(abwPct, (100 * Math.abs(ist - soll)) / soll);
        }
        return { abwPct, glutEndeS: lavaGlutEnde(20, stoff) };
    }
    // DAS GLUT-ENDE (s): wann die Haut der Lava an der Luft `luftC` unter den Draper-Punkt fällt — die Glut verlischt im Bild.
    function lavaGlutEnde(luftC, stoff, dicke) {
        let a = 0;
        let b = 86400;
        if (lava(b, false, luftC, stoff, dicke).glut > 0) return Infinity;
        for (let i = 0; i < 40; i++) {
            const m = (a + b) / 2;
            if (lava(m, false, luftC, stoff, dicke).glut > 0) a = m;
            else b = m;
        }
        return b;
    }

    // DIE STUFE DES FRAGERS (w28-feld-fuss): ein Frager nennt die Weite seiner Masche `fuss` (m, die Wurzel ihrer Fläche) und
    // liest die Ebenen des Netzes, die sie tragen kann — eine Ebene der Kante S_k formt Rinnen im Abstand S_k, und eine Masche
    // trägt sie bis fuss ≤ NETZ_TRAGT · S_k; darüber liest sie Alias, kein Tal (das Feld der Ferne, Maschen 418–934 m, las die
    // 100-m-Ebene: 463 636 Knoten und 3,1 s je Bild für Rinnen, die keine seiner Maschen zeigt). Die Ebene 0 (die Höhe
    // ENTSTEHT dort) trägt jeder. Ohne `fuss` (jeder Frager am Ort: Dichte, Ring, Gitter, Linsen) gilt das ganze Netz, bit-gleich.
    const NETZ_TRAGT = 2.5;
    function netzStufe(N, fuss) {
        let k = N.ebenen - 1;
        if (fuss > 0) while (k > 0 && N.S[k] * NETZ_TRAGT < fuss) k--;
        return k;
    }
    function wildnisY(L, x, z, mitDetail, aus, fuss) {
        const N = netzFuer(L);
        const n = L.noise;
        const base = N.base;
        const gf = grossform(N, x, z);
        const mess = { steil: 0, nah: 1, hang: 0, schutt: 0 };
        let h = flaeche(N, netzStufe(N, fuss), x, z, gf, mess);
        if (aus) {
            aus.hang = mess.hang;
            aus.schutt = mess.schutt;
        }
        // T3 — das hang-begrenzte Detail (λ 38 m und 17 m): Amplitude < ½ Hang × λ/2π, null in Rinne und Aue.
        if (mitDetail && N.P.detail > 0 && mess.steil > 0.02) {
            const amp = N.P.detail * Math.min(3, mess.steil) * glatt(0.05, 0.45, mess.nah);
            if (amp > 0.001)
                h += amp * (n.noise2D(x * 0.0263 + 3.1, z * 0.0263 - 7.7) * 2.6 + n.noise2D(x * 0.059 - 1.3, z * 0.059 + 5.2) * 1.0);
        }
        // Der Sicherheits-Deckel bei 255 (tanh-Asymptote < Voxel-Decke 282,6).
        if (h > 255) h = 255 + 12 * Math.tanh((h - 255) / 12);
        // Ozean-Tiefe in Schichten (Schelf unberührt, Kontinentalhang, Variation nach Tiefe) — keine Phantom-Inseln.
        const waterRefSub = N.wl;
        const depthBelow = waterRefSub - h;
        if (depthBelow > 1.5) {
            const subMask = Math.min(1, Math.max(0, (depthBelow - 3) / 6));
            const slope = Math.max(0, depthBelow - 4);
            const slopeDrop = -slope * 0.6;
            const subA = n.noise2D(x * 0.019, z * 0.019 + 31) * (3 + slope * 0.3);
            const rBN = n.noise2D(x * 0.026 + 17, z * 0.026 + 9);
            const subRidge = ((1 - Math.abs(rBN)) * (1 - Math.abs(rBN)) - 0.3) * (3 + slope * 0.25);
            const subC = n.noise2D(x * 0.062 - 17, z * 0.062 + 8) * 1.0;
            h += slopeDrop + (subA + subRidge + subC) * subMask;
        }
        // Sanfter Tiefsee-Clamp (Asymptote base−120) über dem Chunk-Boden (−135).
        const abyssClamp = base - 112;
        if (h < abyssClamp) h = abyssClamp - 8 * Math.tanh((abyssClamp - h) / 8);
        return h;
    }

    // DIE ARBEIT DES NETZES einer Lage (w28-ankunft-faden; Leser: die Gelände-Linse `--realismus`, „netz"): je Ebene die Knoten,
    // die Knoten mit Profil und die gebauten Profile (`segment`: eins je Knoten), dazu die Knoten der Ebene 2 mit gezähltem
    // Einzugsgebiet (dort liest es niemand: 0).
    // DAS GEDÄCHTNIS DER NETZE dieses Fadens (fluss 54, Leser: die Tür, `heapLesen` je Isolat → `/akt` speicher.faeden[].knoten und
    // die Zeile jeder Reise): je Ebene die Knoten über alle Netze des Fadens, die Zellen-Listen und die Talgründe, die Zahl der Netze —
    // die Zahl, an der die Obergrenze des Netzes (`NETZ_DECKEL`) gemessen wird. Reine Lesung, ohne Lage.
    function netzGedaechtnis() {
        const aus = { netze: 0, knoten: [0, 0, 0], zellen: 0, tal: 0, erneuert: 0 };
        for (const N of NETZE.values()) {
            aus.netze++;
            for (let k = 0; k < 3; k++) aus.knoten[k] += N.knoten[k].size;
            for (const M of N.zellen) aus.zellen += M.size;
            aus.tal += N.tal.M.size;
            aus.erneuert += N.erneuert || 0;
        }
        return aus;
    }
    function netzZaehler(L) {
        const N = netzFuer(L);
        const aus = { knoten: [], profile: [], profilBau: N.profilBau.slice(), einzugOhneLeser: 0 };
        for (let k = 0; k < N.knoten.length; k++) {
            let p = 0;
            for (const kn of N.knoten[k].values()) {
                if (kn.seg !== undefined) p++;
                if (k >= 2 && kn.A) aus.einzugOhneLeser++;
            }
            aus.knoten.push(N.knoten[k].size);
            aus.profile.push(p);
        }
        return aus;
    }
    // Die benannten Seen eines Rasters (Zellen-Indizes): die Senken-Knoten der Ebene 0 auf Land. Leser: die
    // Gelände-Linse (eine Senke, die einen benannten See trägt, zählt nicht).
    function benannteSeen(L, x0, z0, step, n) {
        const N = netzFuer(L);
        const S = N.S[0];
        const out = [];
        const idx = (x, z) => {
            const i = Math.round((x - x0) / step);
            const j = Math.round((z - z0) / step);
            return i >= 0 && j >= 0 && i < n && j < n ? i + j * n : -1;
        };
        const x1 = x0 + (n - 1) * step;
        const z1 = z0 + (n - 1) * step;
        for (let j = Math.floor(z0 / S) - 1; j <= Math.floor(z1 / S) + 1; j++)
            for (let i = Math.floor(x0 / S) - 1; i <= Math.floor(x1 / S) + 1; i++) {
                const kn = knoten(N, 0, i, j);
                knotenFluss(N, kn);
                if (kn.senke === 1) {
                    const k = idx(kn.x, kn.z);
                    if (k >= 0) out.push(k);
                }
            }
        return out;
    }
    // DER WEG DES WASSERS EINES ORTS (Karte 2 mensch.kultur.sprache#4, das Dialekt-Kontinuum): der Knoten der Ebene 0, dem (x, z)
    // am nächsten liegt (die Zellen 3 × 3 um den Ort), als Glied der Kette seiner Unterlieger bis zur Senke — dasselbe Netz, das
    // die Täler schneidet (`knotenFluss`: jeder Knoten fließt zu seinem tiefsten Nachbarn). Zwei Orte, deren Wasser sich erst
    // weit unten trifft (oder nie: zwei Senken), trennt eine Wasserscheide. → { i, j, x, z, unter (das Glied des Unterliegers,
    // null an der Senke), tiefe (Glieder bis zur Senke), senke (1 benannter See, 2 Meer), weg (m bis zur Senke) }, eingefroren,
    // gemerkt je Knoten am Netz (die Kosten folgen den gefragten Orten, nie der Welt). Leser: fachwerk `mundartVon` über den
    // Wirt (`_mundartAm`), die Station der Sprache.
    function talWeg(L, x, z) {
        const N = netzFuer(L);
        const S = N.S[0];
        const ci = Math.floor(x / S);
        const cj = Math.floor(z / S);
        let kn = null;
        let bd = Infinity;
        for (let dj = -1; dj <= 1; dj++)
            for (let di = -1; di <= 1; di++) {
                const m = knoten(N, 0, ci + di, cj + dj);
                const d = (m.x - x) ** 2 + (m.z - z) ** 2;
                if (d < bd) [bd, kn] = [d, m];
            }
        const W = N.talWege || (N.talWege = new Map());
        const kette = [];
        let c = kn;
        while (c && !W.has(c)) {
            kette.push(c);
            if (kette.length > 100000) throw new Error("gelaende-core talWeg: die Kette der Unterlieger endet nicht (" + kn.i + "," + kn.j + ")");
            c = knotenFluss(N, c);
        }
        let unter = c ? W.get(c) : null;
        const senke = unter ? unter.senke : kette[kette.length - 1].senke;
        for (let k = kette.length - 1; k >= 0; k--) {
            const g = kette[k];
            const glied = Object.freeze({
                i: g.i,
                j: g.j,
                x: g.x,
                z: g.z,
                unter,
                tiefe: unter ? unter.tiefe + 1 : 0,
                senke,
                weg: unter ? unter.weg + Math.hypot(unter.x - g.x, unter.z - g.z) : 0,
            });
            W.set(g, glied);
            unter = glied;
        }
        return W.get(kn);
    }
    // DAS WASSER LIEST DAS NETZ (K16): die Fluss-Läufe der Ebenen 0 und 1, die das Rechteck [x0, x1) × [z0, z1) berühren —
    // dasselbe Netz, das die Täler schneidet; die Hydrosphäre rechnet kein zweites. Ein Lauf beginnt an einer Quelle (ein
    // Knoten ohne Oberlieger seiner Ebene: `quelle`) oder, liegen alle Oberlieger jenseits der Reichweite, an ihrem Rand,
    // und folgt dem Unterlieger bis zur Mündung ins Netz der Ebene 0 (`ende` "muendung": ein Zufluss endet auf der Rinne des
    // Hauptlaufs, jedes Glied gehört EINEM Lauf), zur Senke ("see" ein benannter See, "meer") oder jenseits der Reichweite
    // ("rand"). Je Glied die Enden, die Sohlen (`knotenSohle`, stromab streng fallend), das Einzugsgebiet A in m² und die
    // BAHN (`bahnPunkte`: der Mäander, Punkte im Abstand ≤ `schritt` m — der Wirt legt Kanal und Spiegel darauf). Ohne
    // Wildnis-Term (eine Bühne): der Bach jeder Klamm (`rinne`), die das Fenster berührt — EIN Glied auf ihrer Achse, Quelle
    // in A, die Sohle der Klamm, Ende im Meer (`term` "rinne": der Lauf gehört der Bühne, kein Wurf des Feldes).
    function flussLaeufe(L, x0, z0, x1, z1, schritt) {
        if (!(schritt > 0)) throw new Error("gelaende-core flussLaeufe: der Abtast-Schritt der Bahn fehlt");
        const T = L.erbgut && L.erbgut.terme;
        if (!T || !T.length) return [];
        if (T[0].art !== "wildnis") {
            const base = L.baseHeight || 0;
            const aus = [];
            for (const t of T) {
                if (t.art !== "rinne") continue;
                const xb = t.x0 + t.ex;
                const zb = t.z0 + t.ez;
                if (Math.max(t.x0, xb) < x0 || Math.min(t.x0, xb) >= x1 || Math.max(t.z0, zb) < z0 || Math.min(t.z0, zb) >= z1)
                    continue;
                const ux = t.ex / t.len;
                const uz = t.ez / t.len;
                const m = Math.max(1, Math.ceil(t.len / schritt));
                const bahn = [];
                for (let q = 0; q <= m; q++) {
                    const u = q / m;
                    bahn.push({ t: u, x: t.x0 + t.ex * u, z: t.z0 + t.ez * u, s: t.len * u, fx: ux, fz: uz });
                }
                aus.push({
                    k: 0,
                    quelle: true,
                    term: "rinne",
                    ende: "meer",
                    glieder: [
                        {
                            ax: t.x0,
                            az: t.z0,
                            bx: xb,
                            bz: zb,
                            ba: base + t.quelle,
                            bb: base + t.muendung,
                            A: t.einzug * 1e6,
                            bahn,
                        },
                    ],
                });
            }
            return aus;
        }
        const N = netzFuer(L);
        const drin = (kn) => {
            const S = 2 * N.S[kn.k];
            return kn.x >= x0 - S && kn.x < x1 + S && kn.z >= z0 - S && kn.z < z1 + S;
        };
        const glied = (kn) => {
            const f = knotenFluss(N, kn);
            const t = f || kn.aus;
            return {
                ax: kn.x,
                az: kn.z,
                bx: t.x,
                bz: t.z,
                ba: knotenSohle(N, kn),
                bb: f ? knotenSohle(N, f) : t.bed,
                A: knotenA(N, kn) * N.S[kn.k] * N.S[kn.k],
                bahn: bahnPunkte(segment(N, kn), schritt),
                kn: knotenId(kn),
            };
        };
        const laeufe = [];
        for (let k = 0; k <= 1; k++) {
            const S = N.S[k];
            for (let j = Math.floor((z0 - 2 * S) / S) - 1; j <= Math.floor((z1 + 2 * S) / S) + 1; j++)
                for (let i = Math.floor((x0 - 2 * S) / S) - 1; i <= Math.floor((x1 + 2 * S) / S) + 1; i++) {
                    const kn = knoten(N, k, i, j);
                    if (!drin(kn)) continue;
                    let oben = 0;
                    let obenDrin = 0;
                    for (let dj = -1; dj <= 1; dj++)
                        for (let di = -1; di <= 1; di++) {
                            if (!di && !dj) continue;
                            const m = knoten(N, k, i + di, j + dj);
                            if (knotenFluss(N, m) !== kn) continue;
                            oben++;
                            if (drin(m)) obenDrin++;
                        }
                    if (obenDrin) continue;
                    const glieder = [];
                    let ende = "rand";
                    let c = kn;
                    for (let g = 0; g < 256; g++) {
                        const f = knotenFluss(N, c);
                        if (!f && c.k === 0) {
                            ende = c.senke === 2 ? "meer" : "see";
                            break;
                        }
                        glieder.push(glied(c));
                        if (!f) {
                            // die Mündung des Zuflusses auf der Rinne der Ebene 0 — oder die Senke selbst (keine Rinne in Reichweite)
                            ende = c.aus.von ? "muendung" : "see";
                            break;
                        }
                        if (!drin(f)) break;
                        c = f;
                    }
                    if (glieder.length) laeufe.push({ k, quelle: oben === 0, glieder, ende });
                }
        }
        return laeufe;
    }
    // DIE KENNZAHLEN DES SICHTBAREN NETZES (planet.relief.grossform#2): Hack 1957 L ∝ A^h, Band h 0,5–0,6 (Gray 1961: 0,568;
    // Rigon et al. 1996, WRR 32:3367: 0,57–0,6); Horton 1945 / Strahler 1957 Bifurkation R_b 3–5. Das Netz ist das der Welt
    // (`flussLaeufe`, Ebenen 0 und 1: je Knoten über dem Meer ein Glied, das zum Unterlieger oder auf die Rinne darunter
    // mündet, `aus.von`). Je Glied die Fläche A an seinem Ende (Knoten-Zellen · S²) und die längste Bahn L von der Quelle bis
    // dorthin (Knoten-Abstand, der Zufluss bis zu seinem Mündungspunkt); die Strahler-Ordnung je Glied. Gemessen wird nur an
    // VOLLEN Gliedern (kein Oberlieger jenseits des Fensters, das ±`netzRand` m um das Quadrat [x0, x0+seite)² liegt) mit dem
    // Ende im Quadrat: h die Steigung von ln L über ln A, R_b das Mittel (N_ω − B_ω)/N_(ω+1) je Becken (N_ω die Läufe, B_ω die Becken der Ordnung ω).
    const NETZ_MASS = Object.freeze({ hack: [0.5, 0.6], rb: [3, 5], rand: 3200, ordnungen: 3 });
    function netzKennzahlen(L, x0, z0, seite) {
        if (!(seite > 0)) throw new Error("gelaende-core netzKennzahlen: die Seite des Quadrats fehlt");
        const T = L.erbgut && L.erbgut.terme;
        if (!T || !T.length || T[0].art !== "wildnis") return null;
        const N = netzFuer(L);
        const R = NETZ_MASS.rand;
        const [px0, pz0, px1, pz1] = [x0 - R, z0 - R, x0 + seite + R, z0 + seite + R];
        const alle = [];
        const nr = new Map();
        for (let k = 0; k <= 1; k++) {
            const S = N.S[k];
            for (let j = Math.floor(pz0 / S) - 1; j <= Math.floor(pz1 / S) + 1; j++)
                for (let i = Math.floor(px0 / S) - 1; i <= Math.floor(px1 / S) + 1; i++) {
                    const kn = knoten(N, k, i, j);
                    if (kn.x < px0 || kn.x >= px1 || kn.z < pz0 || kn.z >= pz1 || knotenHp(N, kn) < N.wl) continue;
                    const f = knotenFluss(N, kn);
                    if (!f && (k === 0 || !(kn.aus && kn.aus.von))) continue; // die Senke ist kein Glied
                    nr.set(kn, alle.length);
                    alle.push(kn);
                }
        }
        // je Glied: das Ende (der Unterlieger oder der Mündungspunkt auf der Rinne), das Glied, das es nimmt, die Fläche
        const n = alle.length;
        const [ex, ez, unter, A, ord, Lo, voll, kinder] = [new Float64Array(n), new Float64Array(n), new Int32Array(n), new Float64Array(n), new Int32Array(n), new Float64Array(n), new Uint8Array(n), new Int32Array(n)]; // prettier-ignore
        const zu = Array.from({ length: n }, () => []);
        for (let q = 0; q < n; q++) {
            const kn = alle[q];
            const f = knotenFluss(N, kn);
            const t = f || kn.aus;
            ex[q] = t.x;
            ez[q] = t.z;
            const u = nr.get(f || kn.aus.von);
            unter[q] = u === undefined ? -1 : u;
            A[q] = knotenA(N, kn) * N.S[kn.k] * N.S[kn.k];
            // Hack 1957 misst L von der Wasserscheide: der Hang über dem Knoten, eine halbe Zelle, gehört zur Bahn
            Lo[q] = N.S[kn.k] / 2;
            const m = N.S[kn.k] + 2 * N.S[1];
            voll[q] = Math.min(kn.x - px0, px1 - kn.x, kn.z - pz0, pz1 - kn.z, ex[q] - px0, px1 - ex[q], ez[q] - pz0, pz1 - ez[q]) > m ? 1 : 0; // prettier-ignore
            if (unter[q] >= 0) (kinder[unter[q]]++, zu[unter[q]].push(q));
        }
        // ein Lauf der Ordnung ω endet (Strahler 1957) an der Mündung in eine Rinne gleicher oder höherer Ordnung oder am
        // Ausgang des Netzes; das Ereignis merkt sich das Glied, an dem es fällt (gezählt wird unten, je Becken)
        const probe = (q) => voll[q] && ex[q] >= x0 && ex[q] < x0 + seite && ez[q] >= z0 && ez[q] < z0 + seite;
        const ereig = [];
        // von den Quellen stromab (Kahn): Ordnung, längste Bahn, Vollständigkeit
        const offen = Int32Array.from(kinder);
        const zug = [];
        for (let q = 0; q < n; q++) if (!offen[q]) zug.push(q);
        for (let z = 0; z < zug.length; z++) {
            const q = zug[z];
            const zaehl = (w) => ereig.push(w, q);
            // die Ordnung wächst Mündung für Mündung: erst der Knoten am Kopf des Glieds, dann die Zuflüsse auf der Rinne in
            // der Folge ihres Wegs vom Kopf — nie alle Zuflüsse eines Glieds auf einmal
            const [kopf, rinne] = [[], []];
            for (const p of zu[q]) (alle[q] === knotenFluss(N, alle[p]) ? kopf : rinne).push(p);
            let o = 1;
            if (kopf.length) {
                const mx = Math.max(...kopf.map((p) => ord[p]));
                const c = kopf.filter((p) => ord[p] === mx).length;
                o = c >= 2 ? mx + 1 : mx;
                for (const p of kopf) if (c >= 2 || ord[p] < mx) zaehl(ord[p]);
            }
            const weg = (p) => Math.hypot(ex[p] - alle[q].x, ez[p] - alle[q].z);
            rinne.sort((a, b) => weg(a) - weg(b));
            for (const p of rinne) {
                const t = ord[p];
                if (t >= o) zaehl(o);
                if (t <= o) zaehl(t);
                o = t > o ? t : t === o ? o + 1 : o;
            }
            ord[q] = o;
            if (unter[q] < 0) zaehl(o);
            Lo[q] += Math.hypot(ex[q] - alle[q].x, ez[q] - alle[q].z);
            const u = unter[q];
            if (u < 0) continue;
            // der Zufluss auf die Rinne mündet mitten im Glied darunter: seine Bahn läuft von dort bis zu dessen Ende
            const amStart = alle[u] === knotenFluss(N, alle[q]);
            const weiter = amStart ? Lo[q] : Lo[q] + Math.hypot(ex[u] - ex[q], ez[u] - ez[q]) - Math.hypot(ex[u] - alle[u].x, ez[u] - alle[u].z); // prettier-ignore
            if (weiter > Lo[u]) Lo[u] = weiter;
            if (!voll[q]) voll[u] = 0;
            if (!--offen[u]) zug.push(u);
        }
        // N_ω nur in VOLLSTÄNDIGEN Becken (Horton 1945 / Strahler 1957 zählen je ganzem Becken; Peckham 1995, WRR 31:1023:
        // R_B ≈ 4,6): ein Becken ist der volle Baum über seinem Ausgang, gezählt, wenn der Ausgang im Quadrat liegt. Das Fenster
        // schneidet sonst den Stamm halber Becken ab und lässt ihre ganzen Zuflüsse stehen — die Zensur hebt R_b über 5.
        const wurzel = new Int32Array(n).fill(-1);
        for (let z = zug.length - 1; z >= 0; z--) {
            const q = zug[z];
            const u = unter[q];
            if (voll[q]) wurzel[q] = u >= 0 && voll[u] ? wurzel[u] : q;
        }
        const laeufe = [];
        const zu1 = (w) => (laeufe[w] = (laeufe[w] || 0) + 1);
        for (let e = 0; e < ereig.length; e += 2) if (wurzel[ereig[e + 1]] >= 0 && probe(wurzel[ereig[e + 1]])) zu1(ereig[e]); // prettier-ignore
        // der Ausgang eines Beckens, das in ein angeschnittenes Glied mündet: sein letzter Lauf endet dort
        for (let q = 0; q < n; q++) if (wurzel[q] === q && unter[q] >= 0 && probe(q)) zu1(ord[q]);
        const becken = [];
        for (let q = 0; q < n; q++) if (wurzel[q] === q && probe(q)) becken[ord[q]] = (becken[ord[q]] || 0) + 1;
        // die Stichprobe: volle Glieder mit dem Ende im Quadrat
        let [sx, sy, sxx, sxy, m] = [0, 0, 0, 0, 0];
        for (let q = 0; q < n; q++) {
            if (!probe(q)) continue;
            const [a, l] = [Math.log(A[q]), Math.log(Lo[q])];
            [sx, sy, sxx, sxy, m] = [sx + a, sy + l, sxx + a * a, sxy + a * l, m + 1];
        }
        const h = m > 2 ? (m * sxy - sx * sy) / (m * sxx - sx * sx) : NaN;
        // R_b je Becken (Strahler 1957): die Läufe der Ordnung ω, die ein Lauf ω+1 aufnimmt, sind N_ω − B_ω — der Stamm eines
        // Beckens der Ordnung ω mündet in die Küste oder den Rand, nie in einen Elter. Gemittelt nach Schumm 1956: jedes Paar
        // gewichtet mit der Zahl seiner Läufe (die gepoolte Horton-Regression zählte die Stämme mit: R_b 6,05 an saat-17).
        let [rs, rw, paare] = [0, 0, 0];
        for (let w = 1; w + 1 < laeufe.length; w++) {
            const [a, b] = [(laeufe[w] || 0) - (becken[w] || 0), laeufe[w + 1] || 0];
            if (!(b > 0)) continue;
            [rs, rw, paare] = [rs + (a / b) * (a + b), rw + a + b, paare + 1];
        }
        const rb = paare >= NETZ_MASS.ordnungen - 1 ? rs / rw : NaN;
        const im = (v, [a, b]) => v >= a && v <= b;
        return { h, rb, glieder: m, laeufe: laeufe.slice(1).map((v) => v || 0), becken: Array.from({ length: Math.max(0, laeufe.length - 1) }, (_, i) => becken[i + 1] || 0), traegt: im(h, NETZ_MASS.hack) && im(rb, NETZ_MASS.rb) }; // prettier-ignore
    }
    // Der Kennwert der Sprosse über `saaten` (je eine Lage aus `lageGrund`, das Quadrat um die Heimat): der Anteil der Saaten,
    // deren sichtbares Netz beide Kennzahlen trägt (Soll ≥ 80 % von 20).
    function netzSaaten(saaten, Noise, seite) {
        const je = saaten.map((s) => Object.assign({ saat: s }, netzKennzahlen(lageGrund(s, Noise), -seite / 2, -seite / 2, seite)));
        return { pct: (100 * je.filter((r) => r.traegt).length) / Math.max(1, je.length), je };
    }
    // DER NERV DER ZÄHLUNG (C40): in vollständigen Becken beginnt jeder Lauf der Ordnung ω+1 am Zusammenfluss zweier Läufe der
    // Ordnung ω, die nicht Stamm ihres Beckens sind (Strahler 1957) — also N_ω − B_ω ≥ 2·N_(ω+1). Reißt das, zählt die Ordnung
    // einen Lauf ohne seine zwei Quellen. `k` aus `netzKennzahlen`; → null oder der Riss. O(Ordnungen), auf Werten der Zählung.
    function netzHaelt(k) {
        const [N, B] = [k && k.laeufe, (k && k.becken) || []];
        if (!N) return null;
        for (let w = 1; w < N.length; w++) if (N[w - 1] - (B[w - 1] || 0) < 2 * N[w]) return `Ordnung ${w} → ${w + 1}: N − B ${N[w - 1]} − ${B[w - 1] || 0} < 2 · ${N[w]} (ein Lauf ohne seine zwei Quellen)`; // prettier-ignore
        return null;
    }
    // DER NERV DES ABFLUSSES (C40): ein Lauf des steilsten Gefälles sammelt stromab — das Einzugsgebiet jedes Glieds ist größer
    // als das seines Oberliegers (Strahler 1957: der Baum ist zyklenfrei, die Fläche wächst bis zur Mündung). Nimmt die Fläche
    // ab, lief das Wasser bergauf oder im Kreis. `lauf` aus `flussLaeufe`; → null oder der Riss mit Glied und Flächen.
    function abflussHaelt(lauf) {
        const G = lauf && lauf.glieder;
        if (!G || lauf.term) return null;
        for (let i = 1; i < G.length; i++)
            if (!(G[i].A > G[i - 1].A)) return `Glied ${i} bei ${G[i].ax.toFixed(0)},${G[i].az.toFixed(0)}: Einzug ${G[i - 1].A.toFixed(0)} → ${G[i].A.toFixed(0)} m² fällt stromab`; // prettier-ignore
        return null;
    }
    // DER LAUF BIS ZUR SENKE (same.kopplung.kohaerenz S1, „Wasser folgt dem Relief: Wasserläufe bergab in Senke oder Meer“): ein
    // Lauf aus `flussLaeufe` über den Rand seines Fensters und über seine Mündung (der Lauf der Ebene darunter, dessen Bahn ihn
    // trägt) verfolgt bis zur Senke — „see“ oder „meer“ —, höchstens `max` Übergänge (sonst „verloren“: kein Lauf nimmt ihn
    // auf). `bergab`: jede Sohle fällt stromab — je Glied ba > bb, von Glied zu Glied stetig, am Rand beginnt der Lauf dahinter
    // nicht über dem Ende davor, und die Mündung liegt nicht unter der Sohle des Hauptlaufs am Fußpunkt auf seiner Bahn — mit dem
    // Gesetz der Hydrosphäre `H` um höchstens die Bett-Tiefe des Zuflusses (`flussTiefe`): sein Spiegel steht dann über dem Bett
    // des Hauptlaufs, das Wasser fällt in ihn (ein Kolk an der Mündung, kein Lauf bergauf). Die Erde
    // als Band: das Wasser jedes Laufs fließt bergab ins Meer oder in eine abflusslose Senke (endorheische Becken ≈ 20 % der
    // Landfläche, Wang et al. 2018 Nature Geoscience 11:926 — der Rest erreicht das Meer). Leser: der Nerv der Welt (`_kohaerenzSprosse`) und die
    // Wasser-Linse (wasser-linse `wasserLaeufe`). → { ende, x, z, bergab, uebergaenge, glieder }
    function flussSenke(L, lauf, schritt, max, H) {
        let [gl, ende, k] = [lauf.glieder, lauf.ende, lauf.k];
        let { bx: x, bz: z } = gl[gl.length - 1];
        // im Meer (die Sohle unter dem Spiegel der Welt: die Bathymetrie, kein Lauf mehr) urteilt das Gefälle nicht
        const meer = (s) => s < L.waterLevel;
        const faellt = (G) => G.every((g, i) => meer(g.ba) || (g.ba > g.bb && (i === 0 || g.ba <= G[i - 1].bb)));
        let [bergab, n, glieder] = [faellt(gl), 0, gl.length];
        for (; n < (max || 400) && ende !== "see" && ende !== "meer"; n++) {
            const [e, vor, A] = [ende, gl[gl.length - 1].bb, gl[gl.length - 1].A];
            let [weiter, sohle, gleich] = [null, -Infinity, false];
            for (const l of flussLaeufe(L, x - 1, z - 1, x + 1, z + 1, schritt)) {
                if (l.k !== (e === "muendung" ? k - 1 : k)) continue;
                let i = -1;
                for (let q = 0; q < l.glieder.length && i < 0; q++) {
                    const g = l.glieder[q];
                    if (e !== "muendung") {
                        if (g.ax === x && g.az === z) [i, sohle] = [q, g.ba];
                        continue;
                    }
                    if (!g.bahn.some((b) => Math.hypot(b.x - x, b.z - z) < schritt)) continue;
                    // die Sohle des Hauptlaufs am Fußpunkt der Mündung auf seiner Bahn (linear in t, wie der Fluss sie trägt)
                    let [d, u] = [Infinity, 0];
                    for (let m = 1; m < g.bahn.length; m++) {
                        const [p, o] = [g.bahn[m - 1], g.bahn[m]];
                        const [vx, vz] = [o.x - p.x, o.z - p.z];
                        const l2 = vx * vx + vz * vz;
                        const s = l2 > 0 ? Math.max(0, Math.min(1, ((x - p.x) * vx + (z - p.z) * vz) / l2)) : 0;
                        const h = Math.hypot(p.x + vx * s - x, p.z + vz * s - z);
                        if (h < d) [d, u] = [h, p.t + (o.t - p.t) * s];
                    }
                    [i, sohle] = [q, g.ba + (g.bb - g.ba) * u];
                }
                const f = l.glieder[l.glieder.length - 1];
                if (i >= 0) weiter = [l.glieder.slice(i), l.ende, l.k];
                else if (e === "rand" && f.bx === x && f.bz === z && l.ende !== "rand")
                    [weiter, gleich] = [[[f], l.ende, l.k], true]; // derselbe Knoten: der Lauf, der ihn trägt, nennt sein Ende
                if (weiter) break;
            }
            if (!weiter) {
                ende = "verloren";
                break;
            }
            [gl, ende, k] = weiter;
            if (!gleich && !meer(vor)) bergab = bergab && sohle <= vor + (e === "muendung" && H ? flussTiefe(H, { width: flussBreite(A), quelle: 1 }) : 0) && faellt(gl);
            glieder += gleich ? 0 : gl.length;
            ({ bx: x, bz: z } = gl[gl.length - 1]);
        }
        return { ende, x, z, bergab, uebergaenge: n, glieder };
    }
    // Der Schicht-Ort eines Feldes: die Mitte der Treppe am stärksten Tafelland-Tal (ein Ebene-0-Segment mit Stil, von
    // seiner Rinne quer um Aue + Pediment + drei Schichten versetzt) — Leser: die Gelände-Linse (Schicht-Gesetz) und das
    // Studio (der Blick auf die Tafelberge). Ohne Tafelland-Tal: null.
    function schichtOrt(L, x0, z0, x1, z1) {
        const N = netzFuer(L);
        const S = N.S[0];
        const per = schichtMass(N).per;
        let best = null;
        let bw = 0;
        for (let j = Math.floor(z0 / S); j <= Math.floor(z1 / S); j++)
            for (let i = Math.floor(x0 / S); i <= Math.floor(x1 / S); i++) {
                const sg = segment(N, knoten(N, 0, i, j));
                if (!sg || sg.stil < 0.8) continue;
                const len = Math.sqrt(sg.len2);
                const off = sg.F + 140 + 3 * per;
                for (const seite of [1, -1]) {
                    const x = sg.ax + sg.ex * 0.5 - (seite * sg.ez * off) / len;
                    const z = sg.az + sg.ez * 0.5 + (seite * sg.ex * off) / len;
                    if (x < x0 || x > x1 || z < z0 || z > z1) continue;
                    const gf = grossform(N, x, z);
                    const w = sg.stil * gf.stil * Math.min(gf.rel, 120);
                    if (w > bw) {
                        bw = w;
                        best = { x: Math.round(x), z: Math.round(z), stil: Math.round(gf.stil * 1000) / 1000 };
                    }
                }
            }
        return best;
    }

    // DER ERDBAU (K10, der Ort auf dem Gelände): die Splats eines Siedlungs-Plans v2 (fachwerk `ortPlan` — `platte` {cx, cz,
    // phi, ex, ez, y} und `trasse` {x0, z0, y0, x1, z1, y1, w}, absolut) legen sich als letzter Term auf die Höhe: innen die
    // Höhe des Plans, außen die Böschung (`boeschung` = tan, Abtrag wie Auftrag) bis zur Reichweite — h' = clamp(h, y − d·b,
    // y + d·b), d der Abstand zur Fläche des Splats, in der Reihenfolge des Plans. AUF einer Fläche (d = 0) gilt ihre Höhe
    // allein (die letzte gewinnt, wo sie sich decken): keine Böschung eines Nachbarn schneidet in einen Grundriss.
    // Der Rahmen einer Platte ist der des Hauses (welt = mitte + (lx·c + lz·s, −lx·s + lz·c)). Ohne Erdbau kostet der Term
    // eine Feld-Probe (`L.erdbau`), die Welt bleibt byte-gleich. Leser: `hoehe` (Stamm, voxel-worker, Foundry-Worker).
    // `wandM` (K66): das Band der Wand — ein Punkt binnen wandM / 2 über einer Fläche liegt auf ihr (das Netz trägt die Feinform
    // ±0,2 m, Lehre 22), die Natur mehr als 2 · wandM (entlang der Normale) innen im Kegel der Böschung bleibt Natur (`erdbauWand`)
    // DIE BÖSCHUNG LÄUFT IN DIE NATUR (erdbau-boeschung): der Kegel `boeschung` 0,6 (31°, im Band des Schüttwinkels loser Böden
    // 25–40° und bei der Regelböschung 1 : 1,5 = 33,7°) endet, wo er das gewachsene Gelände trifft (das „Daylight“ des
    // Erdbaus) — seine Reichweite folgt dem Höhenunterschied, d = |h − y| / boeschung. Trifft er es nicht (der Hang steiler
    // als der Kegel, die Fläche tiefer im Hang als der Kegel trägt), hält die STEILE Böschung `steil` 1,0 (45°, die Grenze
    // für ungestützte Böschungen nichtbindiger Böden, DIN 4124) den Unterschied zur Natur: höchstens steil · (R − d), an der
    // Reichweite R = `reichweiteM` 0 — der Erdbau endet stetig, nie in einer Stufe. Bis erdbau-boeschung endete der Kegel hart bei
    // 16 m: 12 von 26 Orten trugen dort eine Stufe bis 23,7 m (die Stadt 16,2 m an 937/83,5).
    const ERDBAU = Object.freeze({ boeschung: 0.6, steil: 1.0, reichweiteM: 48, zelleM: 16, wandM: 0.5, flaecheM: 4 });
    const ERDBAU_ZAHL = ["cx", "cz", "phi", "ex", "ez", "y"];
    const TRASSE_ZAHL = ["x0", "z0", "y0", "x1", "z1", "y1", "w"];
    // FREI {cx, cz, phi, ex, ez} (das Brücken-Etikett des Plans v2): in seinem Rechteck gilt der Grund allein — keine Fläche,
    // keine Böschung (der Weg über das Welt-Wasser staut es nicht).
    const FREI_ZAHL = ["cx", "cz", "phi", "ex", "ez"];
    // GRUND {cx, cz, phi, ex, ez, saum, y, boxen, keller} (S4, der Grund eines Hauses aus seinem Körper-Satz, fachwerk `grundVon`
    // über `ortPlan`): der Rahmen des Hauses (welt = mitte + (lx·c + lz·s, −lx·s + lz·c)), seine Höhe y, je Box
    // [x0, x1, z0, z1, boden] haus-lokal — jede wird eine Platte mit `saum`; boden 1: das Haus zeichnet dort seinen Boden, der
    // gezeichnete Boden fällt in ihr (`erdbauSchnitt`); keller [x0, x1, z0, z1, y0, y1] (y über y) ist hohl (`erdbauHohl`);
    // ex/ez = die Reichweite des Grunds um die Mitte (der Wirt räumt danach seine Caches).
    const GRUND_ZAHL = ["cx", "cz", "phi", "ex", "ez", "saum", "y"];
    // DIE FOLGE DER ORTE IM ERDBAU (mp-folge 3): wo zwei Flächen sich decken, gilt die spätere (`erdbauY`: der letzte Splat mit
    // d = 0) — die Folge der Orte ist darum Gesetz, nie Ankunft: zuerst die Orte des Gesetzes (der Genesis-Ort `genesis:`, die
    // Orte des Ort-Gesetzes `ort:`), danach jeder Akt (das gesetzte Haus `haus:`, der Boden-Umzug `alt:`, jede Probe) — der Akt
    // liegt auf der Funktion —, je Rang nach dem Schlüssel; in einem Ort bleibt die Folge seines Plans. Bis mp-folge 3 galt die
    // Folge des Legens (`Object.keys` der Orte): der Stand trägt das Haus, das Ort-Gesetz legt seine Orte nach dem Laden neu —
    // auf B lag nach dem Reload das Haus VOR dem Ort, auf A dahinter. Leser: der Wirt (`_erdbauReihe`: die Reihe der Splats für
    // diese Normalform, die Stellen jedes Falls und jedes neuen Orts im Faden).
    // DIE TRASSE LIEGT UNTER DEM ORT (w28-trasse-boden): der Boden einer Trasse der Welt (`trasse:`, der Wirt `_trassenBauen`) liegt
    // nach dem Genesis-Ort und VOR den Orten — wo ein Ort sie trägt, gilt seine Fläche (sein Plan führt sie als Weg, `dorfLayout`
    // `plan.trassen`, und profiliert sie), draußen ihre eigene.
    const ERDBAU_RANG = new Map([
        ["genesis", 0],
        ["trasse", 0.5],
        ["ort", 1],
    ]);
    function erdbauRang(key) {
        const i = key.indexOf(":");
        const r = ERDBAU_RANG.get(i < 0 ? key : key.slice(0, i));
        return r === undefined ? 2 : r;
    }
    function erdbauFolge(a, b) {
        return erdbauRang(a) - erdbauRang(b) || (a < b ? -1 : a > b ? 1 : 0);
    }
    // DER STAND DES ERDBAUS IST EIN GANZES (relief10): `je` (Schlüssel → Splats des Orts, `worldMeta.erdbau`) → { roh, teile } — die
    // Liste in der Folge des Gesetzes (`erdbauFolge`) und je Schlüssel die Zahl seiner Splats, abgeleitet aus DEMSELBEN `je`: Liste und
    // Teile können nie aus zwei Ständen stammen. Leser: der Wirt (`_erdbauRoh`, `_erdbauTeile`) und jeder Faden (voxel-worker
    // `erdbauGanz`). Bis relief10 reiste die Liste als Zuwachs (neue Splats an ihrer Stelle, die Stellen gefallener) und die Teile
    // daneben als Zahl des Wirts — ein Zuwachs, der einen Faden nicht erreichte, ließ ihn für immer halb: OMEN 6.12., Markt Daetert,
    // „die Teile zählen 10706 Splats, die Liste 10704“, danach 3 794 Würfe in fünf Minuten, Siedlungen 19 → 2.
    function erdbauStand(je) {
        const roh = [];
        const teile = [];
        if (!je || typeof je !== "object") return { roh, teile };
        for (const k of Object.keys(je)
            .filter((k) => Array.isArray(je[k]))
            .sort(erdbauFolge)) {
            for (const p of je[k]) roh.push(p);
            teile.push(je[k].length);
        }
        return { roh, teile };
    }
    // DIE ÄNDERUNG JE SCHLÜSSEL (relief10; Band: Quake 3, Carmack 1999 — jedes geänderte Feld reist mit seinem GANZEN Wert gegen die
    // Basis, die der Empfänger hält, der Server hält 32 Stände je Spieler, eine verlorene Änderung reist in der nächsten mit; nie ein
    // Zuwachs, der eine Vorgeschichte voraussetzt): `aenderung` trägt je geänderten Schlüssel seine ganze Liste oder null (er fiel) →
    // ein NEUES `je` (das alte bleibt unberührt). Zweimal dieselbe Änderung ist derselbe Stand.
    function erdbauJeMit(je, aenderung) {
        const neu = Object.assign({}, je || {});
        for (const k of Object.keys(aenderung || {})) {
            const v = aenderung[k];
            if (v === null) delete neu[k];
            else if (Array.isArray(v)) neu[k] = v;
            else throw new Error("gelaende-core: die Änderung des Erdbaus trägt für " + k + " weder Liste noch null");
        }
        return neu;
    }
    // Die NORMALFORM des Erdbaus: roh = die Splat-Liste (der Wirt reiht die Pläne seiner Orte nach `erdbauFolge`) →
    // { n, splats, zellen } mit einem Raster der Kante `zelleM` (je Zelle die Splats, deren Reichweite sie berührt). Fail-
    // closed: eine fremde Art oder eine fehlende Zahl wirft. Leer → null (der Term ruht).
    // `teile` (optional, relief2): die Zahl der Splats je HERR in der Reihe (der Wirt: je Schlüssel seiner Reihe `_erdbauTeile`, die
    // Summe ist roh.length) — wo zwei Trassen VERSCHIEDENER Herren sich kreuzen, legt die Normalform den KNOTEN (`erdbauKnotenLegen`);
    // ohne `teile` ist die Liste EIN Herr (ein Plan, ein Ort) und die Normalform byte-dieselbe wie bis hier.
    function erdbauNormal(roh, teile) {
        if (roh == null) return null;
        if (!Array.isArray(roh)) throw new Error("gelaende-core: der Erdbau ist keine Liste");
        if (!roh.length) return null;
        const herr = erdbauHerren(roh.length, teile);
        const hs = herr ? [] : null; // der Herr je Splat (nur bei mehr als einem)
        let herrJetzt = 0;
        const Z = ERDBAU.zelleM;
        const splats = [];
        // je Eintrag einer Zelle die GRENZE [lo, hi] (`grenzen`, parallel zu `zellen`): jeder Punkt der Zelle liegt mindestens
        // dl von der Fläche (der Abstand der Zell-Mitte minus die halbe Diagonale), also hält der Kegel dort jede Höhe in
        // [yMax − dl · boeschung, yMin + dl · boeschung] — `erdbauY` und `erdbauWand` überspringen den Splat, dessen Kegel die
        // Höhe hält (exakt: er ließe sie gleich). Eine Zelle außer Reichweite (dl ≥ R) trägt den Splat nicht. So kostet die Frage
        // die Splats, deren Kegel an ihr wirkt, nie die Fläche der Reichweite. `freiZellen`: die Brücken je Zelle (der Grund gilt).
        // `zellen` und `grenzen` sind EINE Tafel (`ErdbauTafel`, fluss 54): die Listen liegen flach in typisierten Feldern.
        const freiZellen = new Map();
        const kasten = []; // je Splat der Kasten seiner Fläche [x0, x1, z0, z1] — gerastert nach dem Lesen (`reichen` unten)
        const reichen = (x0, x1, z0, z1) => kasten.push(x0, x1, z0, z1);
        // DER GRUND DER HÄUSER (S4, `grund`): je Haus sein Körper-Satz und Keller im Rahmen des Hauses, mit einem eigenen Raster
        // (`grundZellen`: die Zellen, die seine Boxen berühren) — die Leser des Grunds (`erdbauGrund`, `erdbauHohl`,
        // `erdbauSchnitt`) fragen nur ihre Zelle; die Keller tragen ein eigenes (`kellerZellen`: nur der Kasten des Raums) — der
        // Heiß-Pfad des Felds (`erdbauHohl`, je Dichte-Probe) fragt im Dorf nicht jedes Haus
        const gruende = [];
        const grundZellen = new Map();
        const kellerZellen = new Map();
        let hohl = 0;
        let schnitt = 0;
        const rastern = (karte, x0, x1, z0, z1, i) => {
            for (let a = Math.floor(x0 / Z); a <= Math.floor(x1 / Z); a++)
                for (let b = Math.floor(z0 / Z); b <= Math.floor(z1 / Z); b++) {
                    const key = (a + 32768) * 65536 + (b + 32768);
                    const liste = karte.get(key);
                    if (liste) liste.push(i);
                    else karte.set(key, [i]);
                }
        };
        const platte = (cx, cz, c, sn, ex, ez, y, frei, b, acker) => {
            const p = { platte: !frei, frei, cx, cz, c, s: sn, ex, ez, y: frei ? NaN : y, b: b > 0 ? b : ERDBAU.boeschung };
            if (acker) p.acker = true; // die Bank der Terrasse ist Acker, kein Bau-Grund des Orts (der Wirt `_ortFrei`)
            splats.push(p);
            if (hs) hs.push(herrJetzt);
            const hx = Math.abs(ex * c) + Math.abs(ez * sn);
            const hz = Math.abs(ex * sn) + Math.abs(ez * c);
            reichen(cx - hx, cx + hx, cz - hz, cz + hz);
        };
        for (let i = 0; i < roh.length; i++) {
            const p = roh[i];
            const art = p && p.art;
            if (herr) herrJetzt = herr[i];
            const namen =
                art === "platte"
                    ? ERDBAU_ZAHL
                    : art === "trasse"
                      ? TRASSE_ZAHL
                      : art === "frei"
                        ? FREI_ZAHL
                        : art === "grund"
                          ? GRUND_ZAHL
                          : null;
            if (!namen) throw new Error("gelaende-core: Erdbau-Splat " + i + " trägt die fremde Art " + art);
            for (const k of namen)
                if (!Number.isFinite(p[k])) throw new Error("gelaende-core: Erdbau-Splat " + i + " ohne Zahl " + k);
            if (art === "grund") {
                // je Box eine Platte mit Saum (die Höhe des Hauses, im Rahmen des Hauses), der Grund selbst ins eigene Raster
                const ok = (z, n) => Array.isArray(z) && z.length === n && z.every((v) => Number.isFinite(v));
                if (!Array.isArray(p.boxen) || !p.boxen.length || !p.boxen.every((b) => ok(b, 5) && b[1] > b[0] && b[3] > b[2]))
                    throw new Error("gelaende-core: Erdbau-Splat " + i + " (grund) ohne Boxen [x0, x1, z0, z1, boden]");
                if (p.keller != null && !(ok(p.keller, 6) && p.keller[1] > p.keller[0] && p.keller[3] > p.keller[2] && p.keller[5] > p.keller[4]))
                    throw new Error("gelaende-core: Erdbau-Splat " + i + " (grund) mit Keller ohne [x0, x1, z0, z1, y0, y1]");
                const c = Math.cos(p.phi);
                const sn = Math.sin(p.phi);
                const g = { cx: p.cx, cz: p.cz, c, s: sn, y: p.y, boxen: p.boxen, keller: p.keller || null, schnitt: 0 };
                for (const b of p.boxen) {
                    const lx = (b[0] + b[1]) / 2;
                    const lz = (b[2] + b[3]) / 2;
                    const hx = (b[1] - b[0]) / 2 + p.saum;
                    const hz = (b[3] - b[2]) / 2 + p.saum;
                    platte(p.cx + lx * c + lz * sn, p.cz - lx * sn + lz * c, c, sn, hx, hz, p.y, false);
                    if (b[4]) g.schnitt++;
                }
                if (g.keller) {
                    hohl++;
                    const K = g.keller;
                    const [mx, mz] = [(K[0] + K[1]) / 2, (K[2] + K[3]) / 2];
                    const kx = Math.abs(((K[1] - K[0]) / 2) * c) + Math.abs(((K[3] - K[2]) / 2) * sn);
                    const kz = Math.abs(((K[1] - K[0]) / 2) * sn) + Math.abs(((K[3] - K[2]) / 2) * c);
                    const [wx, wz] = [p.cx + mx * c + mz * sn, p.cz - mx * sn + mz * c];
                    rastern(kellerZellen, wx - kx, wx + kx, wz - kz, wz + kz, gruende.length);
                }
                schnitt += g.schnitt;
                gruende.push(g);
                const hx = Math.abs(p.ex * c) + Math.abs(p.ez * sn);
                const hz = Math.abs(p.ex * sn) + Math.abs(p.ez * c);
                rastern(grundZellen, p.cx - hx, p.cx + hx, p.cz - hz, p.cz + hz, gruende.length - 1);
            } else if (art === "platte" || art === "frei") {
                // DIE EIGENE BÖSCHUNG (flur erdbau S3): eine Platte darf die Neigung ihres Kegels tragen (`boeschung`, tan) — die Bank
                // der Terrasse ihre Böschung aus Erde 0,75 : 1 (FAO); ohne sie gilt die des Geländes (ERDBAU.boeschung)
                if (p.boeschung != null && !(p.boeschung > 0)) throw new Error("gelaende-core: Erdbau-Splat " + i + " mit Böschung ohne Zahl");
                platte(p.cx, p.cz, Math.cos(p.phi), Math.sin(p.phi), p.ex, p.ez, p.y, art === "frei", p.boeschung, p.acker === true);
            } else {
                const dx = p.x1 - p.x0;
                const dz = p.z1 - p.z0;
                const len2 = dx * dx + dz * dz;
                if (p.weg != null && !Number.isFinite(p.weg))
                    throw new Error("gelaende-core: Erdbau-Splat " + i + " trägt keinen Weg als Zahl");
                // die Weg-Zahl gilt je Herr (der Plan zählt seine Wege von 0): die Wege des zweiten Herrn liegen über jedem des ersten —
                // bis relief2 trug weg 2 von Nami unter der nächsten Mitte auch die weg 2 jedes Nachbarn
                const weg = p.weg == null ? -1 : p.weg + herrJetzt * ERDBAU_KNOTEN.herrWeg;
                const t = { platte: false, x0: p.x0, z0: p.z0, dx, dz, len2, y0: p.y0, dy: p.y1 - p.y0, hw: p.w / 2, weg };
                splats.push(t);
                if (hs) hs.push(herrJetzt);
                const m = p.w / 2;
                reichen(Math.min(p.x0, p.x1) - m, Math.max(p.x0, p.x1) + m, Math.min(p.z0, p.z1) - m, Math.max(p.z0, p.z1) + m);
            }
        }
        // DER KNOTEN (relief2): kreuzen sich Trassen zweier Herren auf verschiedener Höhe, rechnet `erdbauKnotenLegen` sie auf EINE
        // Höhe — die Liste der Splats wird neu (die Strecken der Rampen geteilt), ihr Kasten mit ihr
        let knoten = null;
        if (hs) {
            // EIN Gang (ein zweiter über die geteilten Strecken kostet in der Meister-Welt mit Plänen > 60 s — gemessen relief2)
            const K = erdbauKnotenLegen(splats, hs);
            if (K) {
                knoten = K.knoten;
                splats.length = 0;
                hs.length = 0;
                kasten.length = 0;
                for (let k = 0; k < K.splats.length; k++) {
                    const p = K.splats[k];
                    splats.push(p);
                    hs.push(K.herr[k]);
                    if (p.platte || p.frei) {
                        const hx = Math.abs(p.ex * p.c) + Math.abs(p.ez * p.s);
                        const hz = Math.abs(p.ex * p.s) + Math.abs(p.ez * p.c);
                        reichen(p.cx - hx, p.cx + hx, p.cz - hz, p.cz + hz);
                    } else {
                        const [xa, za, xb, zb] = [p.x0, p.z0, p.x0 + p.dx, p.z0 + p.dz];
                        reichen(Math.min(xa, xb) - p.hw, Math.max(xa, xb) + p.hw, Math.min(za, zb) - p.hw, Math.max(za, zb) + p.hw);
                    }
                }
            }
        }
        // DAS RASTER DER REICHWEITE: je Splat die Zellen seines Kastens samt R (eine Brücke ohne), je Zelle dl (der Abstand der
        // Zell-Mitte zur Fläche minus die halbe Diagonale, 1e-9 m sicher gegen das Runden) — aufgebaut unter einem kleinen
        // ganzzahligen Schlüssel im Kasten aller Splats (der Schlüssel der Welt liegt über 2³¹ und kostet je Eintrag ein Zahl-Objekt:
        // bis hier 0,5 µs je Eintrag), danach EINMAL je Zelle unter den Schlüssel der Welt gelegt
        const { zellen, grenzen } = erdbauRaster(splats, kasten, freiZellen);
        const flaechen = erdbauFlaechenRaster(splats, kasten);
        const E = { n: splats.length, splats, zellen, grenzen, freiZellen, flaechen, gruende, grundZellen, kellerZellen, hohl, schnitt }; // prettier-ignore
        if (hs) [E.herr, E.knoten] = [hs, knoten || []];
        return E;
    }
    // DIE HERREN DER REIHE (relief2): `teile` (die Zahl der Splats je Herr, in der Reihe) → der Herr je Stelle, oder null, wo die
    // Liste EIN Herr ist (ohne `teile`, oder nur ein Teil trägt Splats). Fail-closed: Teile, deren Summe nicht die Liste ist, werfen.
    function erdbauHerren(n, teile) {
        if (teile == null) return null;
        if (!Array.isArray(teile) || !teile.every((t) => Number.isInteger(t) && t >= 0))
            throw new Error("gelaende-core: die Teile des Erdbaus sind keine Liste ganzer Zahlen");
        let summe = 0;
        let voll = 0;
        for (const t of teile) [summe, voll] = [summe + t, voll + (t > 0 ? 1 : 0)];
        if (summe !== n) throw new Error("gelaende-core: die Teile des Erdbaus zählen " + summe + " Splats, die Liste " + n);
        if (voll < 2) return null;
        const herr = new Int32Array(n);
        let i = 0;
        for (let k = 0; k < teile.length; k++) for (let j = 0; j < teile[k]; j++) herr[i++] = k;
        return herr;
    }
    // DIE TEILE NACH EINER AUSWAHL (relief2): `teile` und die Stellen, die bleiben (`bleibt(i)`) → die Teile der kürzeren Liste.
    // Leser: der Faden, der eine Teil-Liste rechnet (voxel-worker: ohne den eigenen Ort, ohne die Bänke).
    function erdbauTeileOhne(teile, bleibt) {
        if (teile == null) return null;
        const aus = [];
        let i = 0;
        for (const t of teile) {
            let n = 0;
            for (let j = 0; j < t; j++, i++) if (bleibt(i)) n++;
            aus.push(n);
        }
        return aus;
    }

    // DER KNOTEN FREMDER TRASSEN (relief2, das Gesetz „der Boden hat EINE Wahrheit“): wo die Trassen zweier Herren (zweier Orte, eines
    // Orts und einer Trasse der Welt) einander überdecken, treffen sie sich auf EINER Höhe — nie gewinnt die spätere. Bis hier lag in
    // der Überdeckung die Fläche des letzten Splats (`erdbauY`): bei Nami (−3714/−922) schnitt der Weg des Nachbarn Bänschon auf 53,36
    // einen Graben von 6,2 m quer durch Namis Gasse auf 59,55, und kein Wagen fand dort eine fahrbare Wende. DAS GESETZ (TxDOT Roadway
    // Design Manual 4.8.5, „vertical alignment at intersections“: bevorzugt „table-topping“ — beide Profile auf EINE Ebene —, sonst
    // folgt die untergeordnete Straße der übergeordneten; die Zufahrt im Knoten höchstens 3 %, wo das nicht geht, nie über 6 %):
    // DIE HÖHE Y des Knotens ist die des Herrn, dessen Ort dort liegt (mehr Platten binnen `reichweiteM` — die Straße, an der seine
    // Häuser stehen, bleibt, die ankommende fügt sich), bei Gleichstand die Mitte (table-top). DIE RAMPE: der Herr, dessen Trasse
    // sich fügt, hebt oder senkt sein Netz (die Trassen dieses Herrn, verbunden an ihren Enden — Saum und Kern derselben Strecke
    // tragen dieselbe Rampe) um Δ = Y − y: voll auf dem Plateau `a` (die Breite der Überdeckung, (hw + hw') / sin θ), dann linear
    // zurück über L = |Δ| / (rampe − g), g das Gefälle seiner Strecke am Knoten (mindestens rampe / 2) — das Gefälle der Rampe bleibt
    // im Band 6 %. Wo zwei Knoten eines Netzes einander erreichen, gilt der größere Hub. `tolM`: darunter ist eine Kreuzung eben.
    const ERDBAU_KNOTEN = Object.freeze({ rampe: 0.06, tolM: 0.02, zelleM: 32, herrWeg: 2097152 });
    // Die Überdeckungen der Trassen verschiedener Herren mit Stufe (relief2): je Paar von Strecken (i, j), deren Korridore sich
    // überdecken (der Abstand der Mittellinien unter hw + hw'), die nächsten Punkte (s auf i, u auf j) und ihre Höhen — wo
    // |y_i − y_j| > tol. Leser: der Knoten (`erdbauKnotenLegen`) und das Maß der Stufen (`erdbauStufen`).
    function erdbauKreuzungen(splats, hs, tol) {
        const C = ERDBAU_KNOTEN.zelleM;
        const raster = new Map();
        const T = [];
        for (let i = 0; i < splats.length; i++) {
            const p = splats[i];
            if (p.platte || p.frei) continue;
            T.push(i);
            const [xa, xb] = p.dx < 0 ? [p.x0 + p.dx, p.x0] : [p.x0, p.x0 + p.dx];
            const [za, zb] = p.dz < 0 ? [p.z0 + p.dz, p.z0] : [p.z0, p.z0 + p.dz];
            for (let a = Math.floor((xa - p.hw) / C); a <= Math.floor((xb + p.hw) / C); a++)
                for (let b = Math.floor((za - p.hw) / C); b <= Math.floor((zb + p.hw) / C); b++) {
                    const k = a * 1048576 + b;
                    const l = raster.get(k);
                    if (l) l.push(i);
                    else raster.set(k, [i]);
                }
        }
        const aus = [];
        const gesehen = new Set();
        const n = splats.length;
        for (const l of raster.values())
            for (let m = 0; m < l.length; m++)
                for (let q = m + 1; q < l.length; q++) {
                    const [i, j] = l[m] < l[q] ? [l[m], l[q]] : [l[q], l[m]];
                    if (hs[i] === hs[j]) continue;
                    const key = i * n + j;
                    if (gesehen.has(key)) continue;
                    gesehen.add(key);
                    const A = splats[i];
                    const B = splats[j];
                    // die nächsten Punkte zweier Strecken (Ericson 2005, 5.1.9)
                    const rx = A.x0 - B.x0;
                    const rz = A.z0 - B.z0;
                    const a = A.len2;
                    const e = B.len2;
                    const f = B.dx * rx + B.dz * rz;
                    let s = 0;
                    let u = 0;
                    if (a <= 1e-12) u = e <= 1e-12 ? 0 : Math.min(1, Math.max(0, f / e));
                    else {
                        const c = A.dx * rx + A.dz * rz;
                        if (e <= 1e-12) s = Math.min(1, Math.max(0, -c / a));
                        else {
                            const bb = A.dx * B.dx + A.dz * B.dz;
                            const den = a * e - bb * bb;
                            s = den > 1e-12 ? Math.min(1, Math.max(0, (bb * f - c * e) / den)) : 0;
                            u = (bb * s + f) / e;
                            if (u < 0) [u, s] = [0, Math.min(1, Math.max(0, -c / a))];
                            else if (u > 1) [u, s] = [1, Math.min(1, Math.max(0, (bb - c) / a))];
                        }
                    }
                    const [ax, az, bx, bz] = [A.x0 + A.dx * s, A.z0 + A.dz * s, B.x0 + B.dx * u, B.z0 + B.dz * u];
                    if (Math.hypot(ax - bx, az - bz) >= A.hw + B.hw) continue;
                    const yi = A.y0 + A.dy * s;
                    const yj = B.y0 + B.dy * u;
                    if (Math.abs(yi - yj) <= tol) continue;
                    aus.push({ i, j, s, u, x: (ax + bx) / 2, z: (az + bz) / 2, yi, yj });
                }
        return aus;
    }
    // DER KNOTEN WIRD GELEGT (relief2, das Gesetz oben): splats, hs (der Herr je Splat) → { splats, herr, knoten } mit den Strecken
    // der Rampen geteilt und gehoben, oder null ohne Stufe. `knoten` je Kreuzung { x, z, y, vorher (y_i − y_j), herren, kasten
    // [x0, x1, z0, z1] (was er bewegt) } — der Wirt räumt die Gedächtnisse in diesem Kasten (`_erdbauWirkt`).
    function erdbauKnotenLegen(splats, hs) {
        const KN = ERDBAU_KNOTEN;
        const paare = erdbauKreuzungen(splats, hs, KN.tolM);
        if (!paare.length) return null;
        const R = ERDBAU.reichweiteM;
        // die Platten je Herr im Raster der Reichweite (wessen Ort liegt am Knoten?)
        const platten = new Map();
        for (let i = 0; i < splats.length; i++) {
            const p = splats[i];
            if (!p.platte) continue;
            const k = Math.floor(p.cx / R) * 1048576 + Math.floor(p.cz / R);
            const l = platten.get(k);
            if (l) l.push(i);
            else platten.set(k, [i]);
        }
        const ortZahl = (x, z, h) => {
            let n = 0;
            for (let a = Math.floor(x / R) - 1; a <= Math.floor(x / R) + 1; a++)
                for (let b = Math.floor(z / R) - 1; b <= Math.floor(z / R) + 1; b++)
                    for (const i of platten.get(a * 1048576 + b) || [])
                        if (hs[i] === h && Math.hypot(splats[i].cx - x, splats[i].cz - z) <= R) n++;
            return n;
        };
        // DAS NETZ JE HERR: die Kanten (eine je Paar von Enden — Saum und Kern einer Strecke teilen sie) und ihre Knoten
        const rund = (v) => Math.round(v * 1000);
        const ende = (h, x, z) => h + ":" + rund(x) + ":" + rund(z);
        const kanteVon = new Int32Array(splats.length).fill(-1);
        const kanten = [];
        const kanteSchl = new Map();
        const nachbarn = new Map();
        for (let i = 0; i < splats.length; i++) {
            const p = splats[i];
            if (p.platte || p.frei) continue;
            const [n0, n1] = [ende(hs[i], p.x0, p.z0), ende(hs[i], p.x0 + p.dx, p.z0 + p.dz)];
            const ks = n0 + "|" + n1;
            let k = kanteSchl.get(ks);
            if (k === undefined) {
                k = kanten.length;
                kanteSchl.set(ks, k);
                const len = Math.sqrt(p.len2);
                kanten.push({ n0, n1, len, knoten: [] });
                for (const [x, y] of [
                    [n0, n1],
                    [n1, n0],
                ]) {
                    const l = nachbarn.get(x);
                    if (l) l.push([y, len]);
                    else nachbarn.set(x, [[y, len]]);
                }
            }
            kanteVon[i] = k;
        }
        // je Kreuzung die Höhe Y und je Seite, die sich fügt, ihr Hub (Δ, Plateau a, Rampe L) an ihrer Kante
        // wer sich fügt, entscheidet das Paar der Herren EINMAL (die Summe seiner Platten an allen Überdeckungen) — sonst kippt die
        // Wahl zwischen Saum und Kern derselben Kreuzung, und beide Seiten heben sich gegeneinander
        const wahl = new Map();
        for (const q of paare) {
            const [a, b] = [hs[q.i], hs[q.j]];
            const k = Math.min(a, b) * 1048576 + Math.max(a, b);
            wahl.set(k, (wahl.get(k) || 0) + Math.sign(ortZahl(q.x, q.z, Math.min(a, b)) - ortZahl(q.x, q.z, Math.max(a, b))));
        }
        const knoten = [];
        const hube = [];
        for (const q of paare) {
            const [A, B] = [splats[q.i], splats[q.j]];
            const [ha, hb] = [hs[q.i], hs[q.j]];
            const w = Math.sign(wahl.get(Math.min(ha, hb) * 1048576 + Math.max(ha, hb))) * (ha < hb ? 1 : -1);
            const Y = w > 0 ? q.yi : w < 0 ? q.yj : (q.yi + q.yj) / 2;
            const sin = Math.abs(A.dx * B.dz - A.dz * B.dx) / Math.sqrt(A.len2 * B.len2 || 1);
            const a = Math.min((A.hw + B.hw) / Math.max(sin, 1e-6), 2 * (A.hw + B.hw));
            let weit = a;
            for (const [p, i, t, y] of [
                [A, q.i, q.s, q.yi],
                [B, q.j, q.u, q.yj],
            ]) {
                const d = Y - y;
                if (Math.abs(d) <= KN.tolM) continue;
                const g = p.len2 > 0 ? Math.abs(p.dy) / Math.sqrt(p.len2) : 0;
                const L = Math.abs(d) / Math.max(KN.rampe - g, KN.rampe / 2);
                hube.push({ k: kanteVon[i], t, d, a, L, D: null });
                weit = Math.max(weit, a + L);
            }
            const r = weit + Math.max(A.hw, B.hw);
            knoten.push({ x: q.x, z: q.z, y: Y, vorher: q.yi - q.yj, herren: [hs[q.i], hs[q.j]], kasten: [q.x - r, q.x + r, q.z - r, q.z + r] }); // prettier-ignore
        }
        // je Hub die Weite über sein Netz (Dijkstra von den Enden seiner Kante, bis a + L)
        for (const H of hube) {
            const K = kanten[H.k];
            H.D = new Map();
            const offen = [
                [K.n0, H.t * K.len],
                [K.n1, (1 - H.t) * K.len],
            ];
            const grenze = H.a + H.L;
            while (offen.length) {
                let m = 0;
                for (let i = 1; i < offen.length; i++) if (offen[i][1] < offen[m][1]) m = i;
                const [n, d] = offen[m];
                offen[m] = offen[offen.length - 1];
                offen.pop();
                if (d >= grenze || (H.D.has(n) && H.D.get(n) <= d)) continue;
                H.D.set(n, d);
                for (const [y, len] of nachbarn.get(n) || []) if (!(H.D.has(y) && H.D.get(y) <= d + len)) offen.push([y, d + len]);
            }
            K.knoten.push(H);
        }
        // der Hub an der Stelle t einer Kante: je Hub sein Gewicht über die Weite (auf seiner Kante direkt, sonst über ein Ende), der größte
        const hubAn = (K, liste, t) => {
            let best = 0;
            for (const H of liste) {
                let d;
                if (H.k === K.id) d = Math.abs(t - H.t) * K.len;
                else {
                    const d0 = H.D.get(K.n0);
                    const d1 = H.D.get(K.n1);
                    d = Math.min(d0 === undefined ? Infinity : d0 + t * K.len, d1 === undefined ? Infinity : d1 + (1 - t) * K.len);
                }
                const w = d <= H.a ? 1 : d >= H.a + H.L ? 0 : 1 - (d - H.a) / H.L;
                if (Math.abs(H.d * w) > Math.abs(best)) best = H.d * w;
            }
            return best;
        };
        // je Kante die Hübe, die sie erreichen, und ihre Knicke (wo ein Gewicht seine Gerade wechselt)
        const neu = [];
        const herr = [];
        for (let k = 0; k < kanten.length; k++) kanten[k].id = k;
        const kantenAn = new Map();
        for (const K of kanten)
            for (const n of [K.n0, K.n1]) {
                const l = kantenAn.get(n);
                if (l) l.push(K.id);
                else kantenAn.set(n, [K.id]);
            }
        const jeKante = new Map();
        for (const H of hube) {
            const ks = new Set([H.k]);
            for (const n of H.D.keys()) for (const k of kantenAn.get(n) || []) ks.add(k);
            for (const k of ks) {
                const l = jeKante.get(k);
                if (l) l.push(H);
                else jeKante.set(k, [H]);
            }
        }
        const knicke = (K, liste) => {
            const ts = [0, 1];
            const len = K.len || 1;
            for (const H of liste) {
                if (H.k === K.id) for (const v of [0, -H.a, H.a, -H.a - H.L, H.a + H.L]) ts.push(H.t + v / len);
                else {
                    const d0 = H.D.get(K.n0);
                    const d1 = H.D.get(K.n1);
                    for (const v of [H.a, H.a + H.L]) {
                        if (d0 !== undefined) ts.push((v - d0) / len);
                        if (d1 !== undefined) ts.push(1 - (v - d1) / len);
                    }
                    if (d0 !== undefined && d1 !== undefined) ts.push((d1 + len - d0) / (2 * len));
                }
            }
            const t = ts.filter((v) => v >= 0 && v <= 1).sort((x, y) => x - y);
            const aus = [t[0]];
            for (let i = 1; i < t.length; i++) if ((t[i] - aus[aus.length - 1]) * len > 1e-3) aus.push(t[i]);
            if (aus[aus.length - 1] !== 1) aus[aus.length - 1] = 1;
            return aus;
        };
        const geteilt = new Map();
        for (let i = 0; i < splats.length; i++) {
            const p = splats[i];
            const k = kanteVon[i];
            const liste = k >= 0 ? jeKante.get(k) : null;
            if (!liste) {
                neu.push(p);
                herr.push(hs[i]);
                continue;
            }
            const K = kanten[k];
            let ts = geteilt.get(k);
            if (!ts) geteilt.set(k, (ts = knicke(K, liste).map((t) => [t, hubAn(K, liste, t)])));
            for (let m = 1; m < ts.length; m++) {
                const [ta, ha] = ts[m - 1];
                const [tb, hb] = ts[m];
                const [dx, dz] = [p.dx * (tb - ta), p.dz * (tb - ta)];
                const y0 = p.y0 + p.dy * ta + ha;
                neu.push({ platte: false, x0: p.x0 + p.dx * ta, z0: p.z0 + p.dz * ta, dx, dz, len2: dx * dx + dz * dz, y0, dy: p.y0 + p.dy * tb + hb - y0, hw: p.hw, weg: p.weg }); // prettier-ignore
                herr.push(hs[i]);
            }
        }
        return { splats: neu, herr, knoten };
    }
    // DIE STUFEN FREMDER TRASSEN in der Normalform E (relief2): je Überdeckung der Trassen zweier Herren, die nach dem Knoten noch
    // über `tolM` auseinander liegen, { x, z, stufe } — leer, wo jeder Knoten liegt. Das Maß der Klasse (die reine Funktion über die
    // wachen Orte; der Wirt `_erdbauLage`, die Probe in node).
    function erdbauStufen(E) {
        if (!E || !E.herr) return [];
        return erdbauKreuzungen(E.splats, E.herr, ERDBAU_KNOTEN.tolM).map((q) => ({ x: q.x, z: q.z, stufe: q.yi - q.yj }));
    }
    // Das Raster der Reichweite (die Normalform, `erdbauNormal`) — eine eigene Funktion, damit die Maschine sie als Ganzes
    // übersetzt (in der Normalform lief sie als Schleife eines einmal gerufenen Rumpfs, 0,6 µs je Eintrag).
    // → { zellen, grenzen }: EINE Tafel (`ErdbauTafel`), die Splats je Zelle und je Eintrag seine Grenze [lo, hi].
    function erdbauRaster(splats, kasten, freiZellen) {
        const R = ERDBAU.reichweiteM;
        const Z = ERDBAU.zelleM;
        const B = ERDBAU.boeschung;
        const T = erdbauTafelBauer(true, 64 * splats.length);
        const halbDiag = Z * Math.SQRT1_2 + 1e-9;
        for (let i = 0; i < splats.length; i++) {
            const p = splats[i];
            const r = p.frei ? 0 : R;
            const yMin = p.platte ? p.y : Math.min(p.y0, p.y0 + p.dy);
            const yMax = p.platte ? p.y : Math.max(p.y0, p.y0 + p.dy);
            const a1 = Math.floor((kasten[4 * i + 1] + r) / Z);
            const b0 = Math.floor((kasten[4 * i + 2] - r) / Z);
            const b1 = Math.floor((kasten[4 * i + 3] + r) / Z);
            for (let a = Math.floor((kasten[4 * i] - r) / Z); a <= a1; a++)
                for (let b = b0; b <= b1; b++) {
                    let lo = Infinity;
                    let hi = -Infinity;
                    if (!p.frei) {
                        const x = (a + 0.5) * Z;
                        const z = (b + 0.5) * Z;
                        let dc;
                        if (p.platte) {
                            const dx = x - p.cx;
                            const dz = z - p.cz;
                            const u = Math.max(0, Math.abs(dx * p.c - dz * p.s) - p.ex);
                            const v = Math.max(0, Math.abs(dx * p.s + dz * p.c) - p.ez);
                            dc = Math.sqrt(u * u + v * v);
                        } else {
                            let q = p.len2 > 0 ? ((x - p.x0) * p.dx + (z - p.z0) * p.dz) / p.len2 : 0;
                            q = q < 0 ? 0 : q > 1 ? 1 : q;
                            const ux = x - (p.x0 + p.dx * q);
                            const uz = z - (p.z0 + p.dz * q);
                            dc = Math.sqrt(ux * ux + uz * uz) - p.hw;
                        }
                        const dl = dc - halbDiag;
                        if (dl >= R) continue;
                        if (dl > 0) {
                            lo = yMax - dl * (p.b || B);
                            hi = yMin + dl * (p.b || B);
                        }
                    }
                    const key = (a + 32768) * 65536 + (b + 32768);
                    erdbauTafelLeg(T, key, i, lo, hi);
                    if (p.frei) {
                        const f = freiZellen.get(key);
                        if (f) f.push(i);
                        else freiZellen.set(key, [i]);
                    }
                }
        }
        const zellen = erdbauTafelZu(T);
        return { zellen, grenzen: zellen.mit(T.grenzen, 2) };
    }
    // DIE TAFEL DER ZELLEN (fluss 54, Gebot 7 „die Welt ist eine FUNKTION, kein Sack“): die Raster der Normalform (`zellen`,
    // `grenzen`, `flaechen`) liegen flach in typisierten Feldern — je Zelle ihr Schlüssel (`schl`), ihr Anfang in der Liste aller
    // Einträge (`von`, n + 1), die Einträge selbst (`werte`, je Eintrag `breite` Zahlen) und ein offenes Fach (`fach`, lineares
    // Sondieren, Last ≤ ½, die Zelle + 1, 0 leer). Bis hier trug jede Zelle eine Liste, ein Float64Array und einen Map-Eintrag, je
    // 4-m-Zelle der Fläche ein Int32Array — am Markt Daetert ≈ 10⁵ Objekte je Faden, in JEDEM Faden, der die Normalform baut, und
    // alle Isolate der Seite teilen EINEN Käfig: die Seite starb am 7.12. 05:50 an „young object promotion failed“. Band: V8 Pointer
    // Compression (v8.dev/blog/oilpan-pointer-compression, 2022) — EIN 4-GB-Käfig für alle Isolate eines Prozesses, der Speicher
    // eines ArrayBuffer liegt außerhalb (die Sandbox, 1 TB). Die Tafel spricht wie die Map, die sie ersetzt (get · has · keys · size;
    // `get` gibt die Sicht auf die Liste) — die Heiß-Pfade des Kerns (`erdbauY`, `erdbauWand`) lesen `zelle`, `von` und `werte` direkt.
    const ERDBAU_HASH = 0x9e3779b1;
    class ErdbauTafel {
        constructor(fach, schub, schl, von, werte, breite) {
            this.fach = fach;
            this.schub = schub;
            this.schl = schl;
            this.von = von;
            this.werte = werte;
            this.breite = breite;
        }
        get size() {
            return this.schl.length;
        }
        // die Nummer der Zelle des Schlüssels oder −1
        zelle(key) {
            const F = this.fach;
            const S = this.schl;
            const m = F.length - 1;
            let h = Math.imul(key | 0, ERDBAU_HASH) >>> this.schub;
            for (;;) {
                const c = F[h];
                if (c === 0) return -1;
                if (S[c - 1] === key) return c - 1;
                h = (h + 1) & m;
            }
        }
        has(key) {
            return this.zelle(key) >= 0;
        }
        get(key) {
            const c = this.zelle(key);
            if (c < 0) return undefined;
            const b = this.breite;
            return this.werte.subarray(this.von[c] * b, this.von[c + 1] * b);
        }
        *keys() {
            for (let c = 0; c < this.schl.length; c++) yield this.schl[c];
        }
        // dieselben Zellen mit anderen Werten (die Grenzen neben den Splats)
        mit(werte, breite) {
            return new ErdbauTafel(this.fach, this.schub, this.schl, this.von, werte, breite);
        }
    }
    // Der Bau einer Tafel: Einträge (Schlüssel, Splat[, lo, hi]) in der Folge der Splats; die Zellen in der Folge ihres ersten
    // Eintrags (die Folge der Map bis hier), je Zelle die Splats aufsteigend (die Folge der Reihe, `erdbauY`: die spätere gewinnt).
    function erdbauTafelBauer(mitGrenze, platz) {
        const n = Math.max(1024, platz | 0);
        return { n: 0, zn: 0, ez: new Int32Array(n), ei: new Int32Array(n), eg: mitGrenze ? new Float64Array(2 * n) : null, fach: new Int32Array(64), schub: 26, schl: new Uint32Array(32), grenzen: null }; // prettier-ignore
    }
    function erdbauTafelLeg(T, key, i, lo, hi) {
        if (!(key >= 0 && key < 4294967296)) throw new Error("gelaende-core: eine Zelle des Erdbaus liegt außerhalb der Tafel (" + key + ")");
        let F = T.fach;
        let h = Math.imul(key | 0, ERDBAU_HASH) >>> T.schub;
        let c;
        for (;;) {
            c = F[h];
            if (c === 0) {
                c = ++T.zn;
                if (c > T.schl.length) {
                    const s = new Uint32Array(2 * T.schl.length);
                    s.set(T.schl);
                    T.schl = s;
                }
                T.schl[c - 1] = key;
                F[h] = c;
                if (2 * c > F.length) {
                    // das Fach wächst (Last ≤ ½): neu sondiert
                    T.schub--;
                    F = T.fach = new Int32Array(2 * F.length);
                    const m = F.length - 1;
                    for (let z = 0; z < c; z++) {
                        let q = Math.imul(T.schl[z] | 0, ERDBAU_HASH) >>> T.schub;
                        while (F[q] !== 0) q = (q + 1) & m;
                        F[q] = z + 1;
                    }
                }
                break;
            }
            if (T.schl[c - 1] === key) break;
            h = (h + 1) & (F.length - 1);
        }
        const k = T.n++;
        if (k >= T.ez.length) {
            const [ez, ei] = [new Int32Array(2 * T.ez.length), new Int32Array(2 * T.ez.length)];
            ez.set(T.ez);
            ei.set(T.ei);
            [T.ez, T.ei] = [ez, ei];
            if (T.eg) {
                const eg = new Float64Array(2 * T.eg.length);
                eg.set(T.eg);
                T.eg = eg;
            }
        }
        T.ez[k] = c - 1;
        T.ei[k] = i;
        if (T.eg) {
            T.eg[2 * k] = lo;
            T.eg[2 * k + 1] = hi;
        }
    }
    // → die Tafel (Splats je Zelle); mit Grenzen liegen sie danach in `T.grenzen` (je Eintrag [lo, hi], parallel)
    function erdbauTafelZu(T) {
        const [n, zn] = [T.n, T.zn];
        const von = new Uint32Array(zn + 1);
        for (let k = 0; k < n; k++) von[T.ez[k] + 1]++;
        for (let c = 0; c < zn; c++) von[c + 1] += von[c];
        const pos = von.slice(0, zn);
        const werte = new Int32Array(n);
        const g = T.eg ? new Float64Array(2 * n) : null;
        for (let k = 0; k < n; k++) {
            const p = pos[T.ez[k]]++;
            werte[p] = T.ei[k];
            if (g) {
                g[2 * p] = T.eg[2 * k];
                g[2 * p + 1] = T.eg[2 * k + 1];
            }
        }
        T.grenzen = g;
        [T.ez, T.ei, T.eg] = [null, null, null];
        return new ErdbauTafel(T.fach, T.schub, T.schl.slice(0, zn), von, werte, 1);
    }
    // DAS RASTER DER FLÄCHEN (bewohner8): je Zelle der Kante `flaecheM` die Splats (ohne Brücke), deren Fläche (d = 0, ihr Kasten
    // um `ERDBAU_EPS` gewachsen gegen das Runden) sie berührt — aufsteigend, die Folge der Reihe (die spätere gewinnt, `erdbauY`).
    // Wer auf einer Fläche liegt, liest NUR sie: die Reichweite (48 m, im Median 748 Splats je 16-m-Zelle am Markt Daetert) zählt
    // dort nie, die Fläche ist Gesetz. Band: das gleichmäßige Gitter mit der Zelle ≈ der Größe der Objekte (Ericson 2005, Real-Time
    // Collision Detection §7.1.2) — die Häuser-Boxen und Gassen-Stücke liegen bei 4–12 m; bis hier las jede Frage die Liste der
    // Reichweite (`erdbauFlaeche` 52 µs, `erdbauY` 39 µs je Frage am Markt).
    const ERDBAU_EPS = 1e-6;
    function erdbauFlaechenRaster(splats, kasten) {
        const F = ERDBAU.flaecheM;
        const T = erdbauTafelBauer(false, 16 * splats.length);
        for (let i = 0; i < splats.length; i++) {
            if (splats[i].frei) continue;
            const a1 = Math.floor((kasten[4 * i + 1] + ERDBAU_EPS) / F);
            const b0 = Math.floor((kasten[4 * i + 2] - ERDBAU_EPS) / F);
            const b1 = Math.floor((kasten[4 * i + 3] + ERDBAU_EPS) / F);
            for (let a = Math.floor((kasten[4 * i] - ERDBAU_EPS) / F); a <= a1; a++)
                for (let b = b0; b <= b1; b++) erdbauTafelLeg(T, (a + 32768) * 65536 + (b + 32768), i, 0, 0);
        }
        return erdbauTafelZu(T);
    }
    // Der Erdbau an (x, z) über der Höhe h (die Normalform E, `erdbauNormal`). `gang` (optional) trägt, ob der Punkt auf einer
    // Fläche liegt (`gang.flaeche`, die Höhe kam aus ihr, nicht aus der Böschung) — die Wand in `hoehe` liest es aus DIESEM Gang.
    // EINE HÜLLE (erdbau-boeschung): jeder Splat in Reichweite (d > 0) ist ein Band um die Natur h0 — unten l = min(y − d · b,
    // h0 + steil · (R − d)), oben u = max(y + d · b, h0 − steil · (R − d)) (der Kegel, und wo er die Natur nicht trifft, die
    // steile Böschung, ERDBAU) —, die Höhe ist h0 im Schnitt aller Bänder [max l, min u]: in keiner Reihenfolge, Platten
    // nebeneinander stapeln nichts. Wo sich die Bänder nicht schneiden (zwei Flächen näher, als die Böschung ihren
    // Höhenunterschied trägt), gilt die RAMPE: die Höhe, an der die größte Übersteilung (l − h) · w gegen (h − u) · w am
    // kleinsten ist, w = (R − d) / (R · d) — an einer Fläche (d → 0) geht sie in ihre Höhe über, an der Reichweite (d → R)
    // verliert der Splat sein Gewicht: die Hülle ist überall stetig. Wo die Bänder sich schneiden, ist sie der Kegel des
    // Gesetzes bis K10 (die Folge der Klammern ist dort der Schnitt); bis erdbau-boeschung gewann im Widerspruch der letzte
    // Splat, und am Rand einer Fläche stand die Stufe (die Stadt an 980,25/141,25: der Plan legt Platten auf 65 m 42 m
    // neben einen Weg auf 37 m).
    const ERDBAU_FUSS = { d: 0, y: 0, mitte: 0 };
    let ERDBAU_BAND = new Float64Array(3 * 64);
    let ERDBAU_MARKE = new Uint32Array(256);
    let erdbauFrage = 0;
    function erdbauFuss(p, x, z) {
        if (p.platte) {
            const dx = x - p.cx;
            const dz = z - p.cz;
            const u = Math.abs(dx * p.c - dz * p.s) - p.ex;
            const v = Math.abs(dx * p.s + dz * p.c) - p.ez;
            ERDBAU_FUSS.d = u > 0 ? (v > 0 ? Math.hypot(u, v) : u) : v > 0 ? v : 0;
            ERDBAU_FUSS.y = p.y;
            ERDBAU_FUSS.mitte = 0;
        } else {
            let q = p.len2 > 0 ? ((x - p.x0) * p.dx + (z - p.z0) * p.dz) / p.len2 : 0;
            if (q < 0) q = 0;
            else if (q > 1) q = 1;
            const mitte = Math.hypot(x - (p.x0 + p.dx * q), z - (p.z0 + p.dz * q));
            ERDBAU_FUSS.d = mitte > p.hw ? mitte - p.hw : 0;
            ERDBAU_FUSS.y = p.y0 + p.dy * q;
            ERDBAU_FUSS.mitte = mitte;
        }
    }
    function erdbauY(E, x, z, h, gang) {
        if (gang) gang.flaeche = false;
        // ZUERST DIE FLÄCHE (das Raster der Flächen, `erdbauFlaechenRaster`): der letzte Splat mit d = 0 ist Gesetz — auf einer
        // Gasse dieselbe Weg-Zahl: die nächste Mitte. Liegt der Punkt auf keiner, gilt die Hülle der Reichweite unten.
        const F = ERDBAU.flaecheM;
        const TF = E.flaechen;
        const cf = TF.zelle((Math.floor(x / F) + 32768) * 65536 + (Math.floor(z / F) + 32768));
        let fest = NaN; // die Fläche, auf der der Punkt liegt (der letzte Splat mit d = 0): ihre Höhe ist Gesetz
        let festWeg = -2; // der Weg der Fläche (die Strecken EINES Wegs folgen einander: unter ihnen gilt die nächste Mitte)
        let festMitte = Infinity;
        const [f0, f1] = cf < 0 ? [0, 0] : [TF.von[cf], TF.von[cf + 1]];
        for (let k = f0; k < f1; k++) {
            const p = E.splats[TF.werte[k]];
            erdbauFuss(p, x, z);
            if (ERDBAU_FUSS.d !== 0) continue;
            const mitte = ERDBAU_FUSS.mitte;
            if (!p.platte && p.weg >= 0 && p.weg === festWeg) {
                if (mitte < festMitte) {
                    fest = ERDBAU_FUSS.y;
                    festMitte = mitte;
                }
            } else {
                fest = ERDBAU_FUSS.y;
                festWeg = p.platte ? -2 : p.weg;
                festMitte = p.platte ? Infinity : mitte;
            }
        }
        if (fest === fest) {
            if (gang) gang.flaeche = true;
            return fest;
        }
        if (h !== h) return h; // ohne Natur die Fläche allein (`erdbauFlaeche`): abseits jeder Fläche nichts
        const Z = ERDBAU.zelleM;
        const key = (Math.floor(x / Z) + 32768) * 65536 + (Math.floor(z / Z) + 32768);
        const TZ = E.zellen;
        const cz = TZ.zelle(key);
        if (cz < 0) return h;
        // die Liste der Zelle in der Tafel: Splat `liste[o + k]`, Grenze `g[2 (o + k)]`, `g[2 (o + k) + 1]`, k < n
        const o = TZ.von[cz];
        const n = TZ.von[cz + 1] - o;
        const liste = TZ.werte;
        // UNTER DER BRÜCKE (frei) hält der Grund gegen jede Böschung — aber eine FLÄCHE, die dort liegt, gilt (relief2, „der Boden hat
        // EINE Wahrheit“): bis hier gab der Frei-Splat den Grund zurück, bevor eine Fläche zählte, und die Rampe einer Gasse am
        // Widerlager las den Hang (Nami −3686,7/−994,7: Trasse weg 10/11 auf 59,04, der Leser auf dem Ufer mit 0,7 m je m)
        let bruecke = false;
        const frei = E.freiZellen.get(key);
        if (frei)
            for (let k = 0; k < frei.length && !bruecke; k++) {
                const p = E.splats[frei[k]];
                const dx = x - p.cx;
                const dz = z - p.cz;
                if (Math.abs(dx * p.c - dz * p.s) <= p.ex && Math.abs(dx * p.s + dz * p.c) <= p.ez) bruecke = true;
            }
        if (bruecke) return h; // unter der Brücke der Grund
        const R = ERDBAU.reichweiteM;
        const g = E.grenzen.werte;
        const h0 = h;
        if (ERDBAU_MARKE.length < n) ERDBAU_MARKE = new Uint32Array(2 * n);
        const marke = ++erdbauFrage;
        const H = ERDBAU_HUELLE;
        H.h0 = h0;
        H.lo = -Infinity;
        H.hi = Infinity;
        H.n = 0;
        for (let k = 0; k < n; k++) {
            if (h0 >= g[2 * (o + k)] && h0 <= g[2 * (o + k) + 1]) continue; // der Kegel hält h0 in der ganzen Zelle (die Grenze der Normalform)
            const p = E.splats[liste[o + k]];
            if (p.frei) continue;
            ERDBAU_MARKE[k] = marke;
            erdbauFuss(p, x, z);
            if (ERDBAU_FUSS.d > R) continue; // (d = 0 liegt im Raster der Flächen oben: hier ist keine)
            erdbauBand(ERDBAU_FUSS.d, ERDBAU_FUSS.y, p.b);
        }
        // Ein übersprungener Splat hält h0, nicht unbedingt die Höhe der Hülle: liegt sie (oder im Widerspruch das Intervall
        // zwischen min u und max l) außerhalb seiner Grenze, zählt er mit — bis die Hülle steht
        for (;;) {
            const a = H.lo <= H.hi ? (h0 < H.lo ? H.lo : h0 > H.hi ? H.hi : h0) : H.hi;
            const e = H.lo <= H.hi ? a : H.lo;
            if (a === h0 && e === h0) return h0;
            const n0 = H.n;
            for (let k = 0; k < n; k++) {
                if (ERDBAU_MARKE[k] === marke) continue;
                if (a >= g[2 * (o + k)] && e <= g[2 * (o + k) + 1]) continue;
                const p = E.splats[liste[o + k]];
                if (p.frei) continue;
                ERDBAU_MARKE[k] = marke;
                erdbauFuss(p, x, z);
                if (ERDBAU_FUSS.d > R) continue;
                erdbauBand(ERDBAU_FUSS.d, ERDBAU_FUSS.y, p.b);
            }
            if (H.n === n0) break;
        }
        if (H.lo <= H.hi) return h0 < H.lo ? H.lo : h0 > H.hi ? H.hi : h0;
        return erdbauRampe(H.n, H.hi, H.lo);
    }
    // das Band eines Splats (d > 0, y die Höhe seiner Fläche am Fuß) in die Hülle der Frage (`erdbauY`)
    const ERDBAU_HUELLE = { h0: 0, lo: 0, hi: 0, n: 0 };
    function erdbauBand(d, y, bo) {
        const H = ERDBAU_HUELLE;
        const R = ERDBAU.reichweiteM;
        const b = d * (bo || ERDBAU.boeschung);
        const s = (R - d) * ERDBAU.steil;
        const l = y - b < H.h0 + s ? y - b : H.h0 + s;
        const u = y + b > H.h0 - s ? y + b : H.h0 - s;
        if (l > H.lo) H.lo = l;
        if (u < H.hi) H.hi = u;
        const n = H.n;
        if (3 * n + 3 > ERDBAU_BAND.length) {
            const neu = new Float64Array(2 * ERDBAU_BAND.length);
            neu.set(ERDBAU_BAND);
            ERDBAU_BAND = neu;
        }
        ERDBAU_BAND[3 * n] = l;
        ERDBAU_BAND[3 * n + 1] = u;
        ERDBAU_BAND[3 * n + 2] = (R - d) / (R * d);
        H.n = n + 1;
    }
    // DIE RAMPE im Widerspruch der Bänder (`erdbauY`): die Höhe h in [a, e] (a = min u < e = max l), an der die größte
    // Übersteilung nach unten, F(h) = max (l − h) · w, der nach oben, G(h) = max (h − u) · w, gleicht — F fällt, G steigt,
    // die Wurzel ist eindeutig: gehalbiert, dann im bindenden Paar (i, j) genau: h = (l_i · w_i + u_j · w_j) / (w_i + w_j).
    function erdbauRampe(n, a, e) {
        const T = ERDBAU_BAND;
        let unten = a;
        let oben = e;
        for (let it = 0; it < 48; it++) {
            const m = 0.5 * (unten + oben);
            let F = -Infinity;
            let G = -Infinity;
            for (let k = 0; k < n; k++) {
                const f = (T[3 * k] - m) * T[3 * k + 2];
                const q = (m - T[3 * k + 1]) * T[3 * k + 2];
                if (f > F) F = f;
                if (q > G) G = q;
            }
            if (F > G) unten = m;
            else oben = m;
        }
        const m = 0.5 * (unten + oben);
        let F = -Infinity;
        let G = -Infinity;
        let i = 0;
        let j = 0;
        for (let k = 0; k < n; k++) {
            const f = (T[3 * k] - m) * T[3 * k + 2];
            const q = (m - T[3 * k + 1]) * T[3 * k + 2];
            if (f > F) (F = f), (i = k);
            if (q > G) (G = q), (j = k);
        }
        const wi = T[3 * i + 2];
        const wj = T[3 * j + 2];
        const h = wi + wj > 0 ? (T[3 * i] * wi + T[3 * j + 1] * wj) / (wi + wj) : m;
        return h >= a && h <= e ? h : m;
    }
    // Die FLÄCHE des Erdbaus an (x, z): die Höhe der Fläche, auf der der Punkt liegt (dieselbe Regel wie `erdbauY`: die letzte
    // gewinnt), oder null abseits jeder Fläche. Leser: der Plan v2 (fachwerk `ortPlan` über ctx.flaeche — Haus und Laterne
    // stehen auf der Höhe, auf die ein Fuß tritt).
    function erdbauFlaeche(E, x, z) {
        if (!E) return null;
        const y = erdbauY(E, x, z, NaN);
        return y === y ? y : null;
    }
    // DER GRUND AM PUNKT (S4, der EINE Grundriss-Leser des Erdbaus): liegt (x, z) in einer Box eines Hauses (dem Körper-Satz
    // seines Grunds, `rand` m über ihre Wand hinaus)? 1 oder 0. Leser: die Nah-Wiese (der Kreis jedes Büschels).
    function erdbauGrund(E, x, z, rand) {
        if (!E || !E.gruende || !E.gruende.length) return 0;
        const Z = ERDBAU.zelleM;
        const r = rand > 0 ? rand : 0;
        // je Zelle, die der Kreis berührt: der Grund ist nur über seinem Saum gerastert, der Kreis reicht weiter
        for (let i = Math.floor((x - r) / Z); i <= Math.floor((x + r) / Z); i++)
            for (let j = Math.floor((z - r) / Z); j <= Math.floor((z + r) / Z); j++) {
                const liste = E.grundZellen.get((i + 32768) * 65536 + (j + 32768));
                for (let k = 0; liste && k < liste.length; k++) {
                    const g = E.gruende[liste[k]];
                    const dx = x - g.cx;
                    const dz = z - g.cz;
                    const u = dx * g.c - dz * g.s;
                    const v = dx * g.s + dz * g.c;
                    for (const b of g.boxen) if (u > b[0] - r && u < b[1] + r && v > b[2] - r && v < b[3] + r) return 1;
                }
            }
        return 0;
    }
    // DER KELLER IST HOHL (S4): die Dichte d an (x, y, z) mit dem Hohlraum jedes Kellers vereinigt — im Raum (ein Kasten) der
    // Abstand zu seiner nächsten Wand, negativ: Luft; außen bleibt d (die Oberfläche neben dem Keller rückt nicht). Der Leib geht über die Treppe des Hauses hinab, sein Boden ist der
    // Kellerboden des Hauses. Leser: das Feld des Wirts (`_terrainDensityAt`, `_fieldDensityAt` — Leib, Kollision, Wasser),
    // nie das Gitter des Netzes: der gezeichnete Boden fällt im Grund des Hauses (`erdbauSchnitt`), das Haus zeichnet seinen
    // Keller — ein Hohlraum im 1,8-m-Gitter risse eine Rinne vor die Wand.
    function erdbauHohl(E, x, y, z, d) {
        if (!E || !E.hohl) return d;
        const Z = ERDBAU.zelleM;
        const liste = E.kellerZellen.get((Math.floor(x / Z) + 32768) * 65536 + (Math.floor(z / Z) + 32768));
        if (!liste) return d;
        for (let k = 0; k < liste.length; k++) {
            const g = E.gruende[liste[k]];
            const K = g.keller;
            if (!K) continue;
            const dx = x - g.cx;
            const dz = z - g.cz;
            const u = dx * g.c - dz * g.s;
            const v = dx * g.s + dz * g.c;
            const a = Math.max(K[0] - u, u - K[1], K[2] - v, v - K[3], g.y + K[4] - y, y - g.y - K[5]);
            if (a < 0 && a < d) d = a; // nur IM Raum: außen bleibt die Dichte des Grunds (die Oberfläche neben dem Keller rückt nicht)
        }
        return d;
    }
    // DIE SPALTE ÜBER DEM KELLER (S4): liegt (x, z) im Grundriss eines Kellers? 1 oder 0 — eine Spalte ohne Keller trägt in jeder
    // Höhe die Dichte des Grunds (`erdbauHohl` ändert dort nichts). Leser: das Feld des Wirts fragt EINMAL je Spalte
    // (`_fieldDensityAt` mit dem Spalten-Kontext), nie je Probe.
    function erdbauKeller(E, x, z) {
        if (!E || !E.hohl) return 0;
        const Z = ERDBAU.zelleM;
        const liste = E.kellerZellen.get((Math.floor(x / Z) + 32768) * 65536 + (Math.floor(z / Z) + 32768));
        for (let k = 0; liste && k < liste.length; k++) {
            const g = E.gruende[liste[k]];
            const K = g.keller;
            const u = (x - g.cx) * g.c - (z - g.cz) * g.s;
            const v = (x - g.cx) * g.s + (z - g.cz) * g.c;
            if (u > K[0] && u < K[1] && v > K[2] && v < K[3]) return 1;
        }
        return 0;
    }
    // DER BODEN FÄLLT IM GRUND DES HAUSES (S4): das Netz eines Boden-Chunks (Positionen P [x, y, z …], Index I, je Dreieck T —
    // die Zelle seiner Luft, optional) verliert jede Fläche AUF DER PLATTE einer Box mit boden 1 (ein Dreieck, das binnen
    // wandM / 2 über ihrer Höhe y beginnt; was ganz darüber liegt, ist Gebautes — der Turm auf dem Dach, bauen.K4 — und bleibt;
    // bis bk4-turm fiel jede Fläche des Grundrisses in jeder Höhe, der Leib stand auf einem ungezeichneten Turm, `_bodenSichtAt`
    // null) — exakt an der Wand: ein Dreieck, das die
    // Box schneidet, behält seine Stücke außen (konvexe Polygone, je Halbebene der Box abgetrennt, Fächer), die neuen Ecken
    // liegen auf seinen Kanten (y linear, auf der Fläche des Dreiecks) und hängen an P. Läuft im Bau des Netzes VOR Normalen,
    // Stoff, Himmels-Sicht und Stufen-Ziel (sie lesen die neuen Ecken wie jede andere) — im Voxel-Faden und im Sync-Bau, EIN
    // Code. Ändert P, I und T an Ort und Stelle; true, wenn ein Dreieck fiel oder geschnitten wurde.
    function erdbauSchnitt(E, P, I, T) {
        if (!E || !E.schnitt || !P.length) return false;
        let mx0 = Infinity;
        let mx1 = -Infinity;
        let mz0 = Infinity;
        let mz1 = -Infinity;
        for (let k = 0; k < P.length; k += 3) {
            if (P[k] < mx0) mx0 = P[k];
            if (P[k] > mx1) mx1 = P[k];
            if (P[k + 2] < mz0) mz0 = P[k + 2];
            if (P[k + 2] > mz1) mz1 = P[k + 2];
        }
        // die Boxen, deren Welt-Kasten den des Netzes berührt
        const K = [];
        const Z = ERDBAU.zelleM;
        const gesehen = new Set();
        for (let a = Math.floor(mx0 / Z); a <= Math.floor(mx1 / Z); a++)
            for (let b = Math.floor(mz0 / Z); b <= Math.floor(mz1 / Z); b++) {
                const liste = E.grundZellen.get((a + 32768) * 65536 + (b + 32768));
                if (liste) for (const i of liste) gesehen.add(i);
            }
        for (const i of gesehen) {
            const g = E.gruende[i];
            for (const b of g.boxen) {
                if (!b[4]) continue;
                let wx0 = Infinity;
                let wx1 = -Infinity;
                let wz0 = Infinity;
                let wz1 = -Infinity;
                for (const [lx, lz] of [[b[0], b[2]], [b[1], b[2]], [b[0], b[3]], [b[1], b[3]]]) {
                    const wx = g.cx + lx * g.c + lz * g.s;
                    const wz = g.cz - lx * g.s + lz * g.c;
                    wx0 = Math.min(wx0, wx);
                    wx1 = Math.max(wx1, wx);
                    wz0 = Math.min(wz0, wz);
                    wz1 = Math.max(wz1, wz);
                }
                if (wx1 < mx0 || wx0 > mx1 || wz1 < mz0 || wz0 > mz1) continue;
                K.push({ g, b, wx0, wx1, wz0, wz1 });
            }
        }
        if (!K.length) return false;
        // ein konvexes Polygon (Ecken {x, y, z, i}) an der Halbebene f(p) = s · (Koordinate − w) ≥ 0 teilen: [innen, außen]
        const teile = (poly, f) => {
            const vorn = [];
            const hinten = [];
            for (let k = 0; k < poly.length; k++) {
                const A = poly[k];
                const B = poly[(k + 1) % poly.length];
                const fa = f(A);
                const fb = f(B);
                (fa >= 0 ? vorn : hinten).push(A);
                if ((fa >= 0) !== (fb >= 0)) {
                    const t = fa / (fa - fb);
                    const N = { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t, z: A.z + (B.z - A.z) * t, i: -1 };
                    vorn.push(N);
                    hinten.push(N);
                }
            }
            return [vorn.length >= 3 ? vorn : null, hinten.length >= 3 ? hinten : null];
        };
        const ecke = (p) => {
            if (p.i < 0) {
                p.i = P.length / 3;
                P.push(p.x, p.y, p.z);
            }
            return p.i;
        };
        const nI = [];
        const nT = T ? [] : null;
        let fiel = false;
        const n = I.length;
        for (let t = 0; t < n; t += 3) {
            const ia = I[t];
            const ib = I[t + 1];
            const ic = I[t + 2];
            const tx0 = Math.min(P[ia * 3], P[ib * 3], P[ic * 3]);
            const tx1 = Math.max(P[ia * 3], P[ib * 3], P[ic * 3]);
            const tz0 = Math.min(P[ia * 3 + 2], P[ib * 3 + 2], P[ic * 3 + 2]);
            const tz1 = Math.max(P[ia * 3 + 2], P[ib * 3 + 2], P[ic * 3 + 2]);
            const ty0 = Math.min(P[ia * 3 + 1], P[ib * 3 + 1], P[ic * 3 + 1]);
            let stuecke = null;
            for (const q of K) {
                if (tx1 < q.wx0 || tx0 > q.wx1 || tz1 < q.wz0 || tz0 > q.wz1) continue;
                if (ty0 > q.g.y + ERDBAU.wandM / 2) continue;
                if (!stuecke) {
                    const v = (i) => ({ x: P[i * 3], y: P[i * 3 + 1], z: P[i * 3 + 2], i });
                    stuecke = [[v(ia), v(ib), v(ic)]];
                }
                const { g, b } = q;
                const u = (p) => (p.x - g.cx) * g.c - (p.z - g.cz) * g.s;
                const w = (p) => (p.x - g.cx) * g.s + (p.z - g.cz) * g.c;
                const seiten = [(p) => u(p) - b[0], (p) => b[1] - u(p), (p) => w(p) - b[2], (p) => b[3] - w(p)];
                const neu = [];
                for (const poly of stuecke) {
                    let rest = poly;
                    for (const f of seiten) {
                        const [vorn, hinten] = teile(rest, f);
                        if (hinten) neu.push(hinten); // außen vor dieser Wand: bleibt
                        rest = vorn;
                        if (!rest) break;
                    }
                    // rest: innen — fällt
                }
                stuecke = neu;
                if (!stuecke.length) break;
            }
            if (!stuecke) {
                nI.push(ia, ib, ic);
                if (nT) nT.push(T[t / 3]);
                continue;
            }
            fiel = true;
            for (const poly of stuecke)
                for (let k = 1; k + 1 < poly.length; k++) {
                    nI.push(ecke(poly[0]), ecke(poly[k]), ecke(poly[k + 1]));
                    if (nT) nT.push(T[t / 3]);
                }
        }
        if (!fiel) return false;
        I.length = 0;
        for (let k = 0; k < nI.length; k++) I.push(nI[k]);
        if (nT) {
            T.length = 0;
            for (let k = 0; k < nT.length; k++) T.push(nT[k]);
        }
        return true;
    }
    // DIE WAND DES ERDBAUS (K66, Augen-Runde 15.10.: die Stufen des Dorfs trugen den Wiesen-Stoff als Flecken auf steilen
    // Flächen): das Gewicht 0 … 1, mit dem der Punkt (x, y, z) eines Boden-Netzes der Lage L (ny das y seiner Normale) an der
    // Wand des Erdbaus liegt — auf dem Kegel einer Böschung, an der Kante zwischen zwei Flächen oder am Absatz, wo der Kegel
    // an der Reichweite endet. Wer binnen `wandM` / 2 auf der Fläche liegt, die an (x, z) gilt (`erdbauY`: die letzte gewinnt),
    // oder unter einer Brücke (frei), trägt 0. Sonst je Splat in Reichweite (d der Abstand zu seiner Fläche, yS ihre Höhe), über
    // oder unter dessen Fläche der Punkt um mehr als `wandM` / 2 steht: sein Abstand zum Kegel d · boeschung, entlang der Normale
    // gemessen (e · ny, e = |y − yS| − d · boeschung — das Netz legt den Vertex einer steilen Flanke senkrecht weit neben die Höhe
    // an (x, z)), voll ab −`wandM`, 0 ab −2 `wandM`; das größte zählt. Bleibt es unter 1, entscheidet der Grund: hebt oder senkt
    // der Erdbau ihn an (x, z) um mehr als `wandM` / 2 (`hoeheGrund` gegen `erdbauY`), ist der Punkt Wand. Leser: der Fels-Stoff
    // (`felsStoff`: der Schutt des Erdbaus auf dem steilen Vertex).
    function erdbauWand(L, x, y, z, ny) {
        const E = L.erdbau;
        const Z = ERDBAU.zelleM;
        const key = (Math.floor(x / Z) + 32768) * 65536 + (Math.floor(z / Z) + 32768);
        const TZ = E.zellen;
        const cz = TZ.zelle(key);
        if (cz < 0) return 0;
        const [o, n, liste] = [TZ.von[cz], TZ.von[cz + 1] - TZ.von[cz], TZ.werte];
        const T = ERDBAU.wandM;
        const f = erdbauY(E, x, z, NaN);
        if (f === f && Math.abs(y - f) <= T / 2) return 0;
        const frei = E.freiZellen.get(key);
        if (frei)
            for (let k = 0; k < frei.length; k++) {
                const p = E.splats[frei[k]];
                const dx = x - p.cx;
                const dz = z - p.cz;
                if (Math.abs(dx * p.c - dz * p.s) <= p.ex && Math.abs(dx * p.s + dz * p.c) <= p.ez) return 0;
            }
        const R = ERDBAU.reichweiteM;
        const B = ERDBAU.boeschung;
        // die Grenze der Normalform mit dem Band der Wand: steht y in ihr um 2 · wandM / ny innen, bleibt e · ny ≤ −2 · wandM
        const m = ny > 0 ? (2 * T) / ny : Infinity;
        const grenze = E.grenzen.werte;
        let w = 0;
        for (let k = o; k < o + n; k++) {
            if (y >= grenze[2 * k] + m && y <= grenze[2 * k + 1] - m) continue;
            const p = E.splats[liste[k]];
            let d;
            let yS;
            if (p.frei) continue;
            if (p.platte) {
                const dx = x - p.cx;
                const dz = z - p.cz;
                const u = Math.abs(dx * p.c - dz * p.s) - p.ex;
                const v = Math.abs(dx * p.s + dz * p.c) - p.ez;
                d = u > 0 ? (v > 0 ? Math.hypot(u, v) : u) : v > 0 ? v : 0;
                yS = p.y;
            } else {
                let q = p.len2 > 0 ? ((x - p.x0) * p.dx + (z - p.z0) * p.dz) / p.len2 : 0;
                if (q < 0) q = 0;
                else if (q > 1) q = 1;
                d = Math.hypot(x - (p.x0 + p.dx * q), z - (p.z0 + p.dz * q)) - p.hw;
                if (d < 0) d = 0;
                yS = p.y0 + p.dy * q;
            }
            if (d > R) continue;
            const dy = Math.abs(y - yS);
            if (dy <= T / 2) continue;
            const g = ((dy - d * (p.b || B)) * ny) / T + 2;
            if (g > w) w = g >= 1 ? 1 : g;
        }
        if (w < 1) {
            const h = hoeheGrund(L, x, z, true);
            if (Math.abs(erdbauY(E, x, z, h) - h) > T / 2) w = 1;
        }
        return w;
    }

    // DIE FORM DES EDITS (F2a „hoch bauen", Karte editform-kern): jeder Edit des Spielers (Graben, Aufschütten, hoch bauen) ist
    // die SÄULE seines Maßes r — Radius r, halbe Höhe r, die Kanten gerundet (`kanteM`, höchstens r/2), oben und unten eben:
    // Aufschütten vereinigt sie mit dem Boden, Graben nimmt sie heraus, in Setz-Reihenfolge, in jeder Höhe und Tiefe gleich.
    // Gerechnet wird in Metern auf der GEKAPPTEN Dichte n = clamp(Basis, ±tiefeM) gegen das Abstandsfeld s der Säule (positiv
    // innen). Die Kehle (`rundM`) ist RUND und KOMPAKT: sie wirkt nur, wo der Boden UND die Säule näher als rundM liegen
    // (Vereinigung n > −rundM, Graben n < rundM, je s > −rundM); jenseits trägt jede Ecke die harte Form max(n, s) bzw.
    // min(n, −s), und wo sie den Boden wählt, bleibt er byte-alt (ein weiches Polynom wirkt überall, wo n ≈ ∓s, und rückt das
    // Netz bis 11 m um eine Grube r 3,5: die Wiese daneben fällt, gate:wasser-leben G5). EBEN, weil der Boden ein 1,8-m-Gitter ist: die
    // Kuppe einer Kugel trug das Netz 0,14–1,1 m unter dem Gesetz, eine Ebene trägt es genau — wer baut, steht auf dem, was er
    // sieht. Leser: der Punkt (`mitEdits`) und das Gitter (`editsImGitter`) in Stamm und Worker; die Reichweite (`editReich`)
    // die Edit-Karte, die Weckung um einen Edit und die Wache des Fern-Rings.
    //
    // DAS EBNEN (relief4, der dritte Akt des Erdbaus): die Säule führt den Boden zurück an das GESETZ — in ihr gilt wieder die
    // gekappte Basis `b` (Gelände, Erdbau, Gewässer ohne Edits), über den Saum `rundM` außen weich in das, was die Edits davor
    // trugen. Ihr Mittelpunkt liegt auf der Gesetz-Fläche (`_addVoxelEdit`), ihre halbe Höhe ist r + `ebneHoch`: ein Schlag
    // nimmt eine Grube bis r + 8 m Tiefe und einen Hügel derselben Höhe ganz zurück. Profis: Valheim ebnet mit der Hacke im
    // Radius 2–3 m auf die Höhe der Füße, Unreal löscht im Landscape-Werkzeug „Erase" die Schicht zurück auf ihre Grundform (Epic,
    // Landscape Edit Layers, UE 5) — hier ist die Ziel-Höhe die Ursprungs-Fläche, nie der Stand des Spielers. Band: Feld ↔ Gesetz
    // ≤ 0,05 m nach einem Schlag (Grube Daetert 3,47 m).
    // kegelS: die Neigung der Kegel-Decke, tan 1,93° (Schwemmfächer Nant-yr-Wydd; Blair & McPherson 1994 Band 1,5–25°)
    // faecherHalb: der halbe Winkel des Fächers um seine Achse hangab, 45° (Fächerwinkel ≈ 90°; Blair & McPherson 1994: der Fächer
    // ist ein Kegel-SEKTOR ab EINEM Scheitel, nie eine Scheibe); kegelRand: jenseits des Sektors fällt die Decke je m um tan 9° —
    // der Saum ohne Kante, und quer wie längs bleibt der Sprung je 0,25 m unter 0,05 m ((tan 1,93° + tan 9°)·0,25 = 0,048 m)
    const EDIT_FORM = Object.freeze({ tiefeM: 4, rundM: 1, kanteM: 0.5, ebneHoch: 8, kegelS: Math.tan((1.93 * Math.PI) / 180), faecherHalb: Math.PI / 4, kegelRand: Math.tan((9 * Math.PI) / 180) }); // prettier-ignore
    // DIE DICKE DES FÄCHERS im Abstand (ox, oz) vom Scheitel: s·(R − ρ), im Sektor ±faecherHalb um die Achse (e.dx, e.dz) voll,
    // außerhalb minus kegelRand × Abstand zum Sektor (hinter dem Scheitel: zum Scheitel). Ohne Achse (ebene Saat) die Scheibe.
    function kegelDicke(e, ox, oz) {
        const rho = Math.sqrt(ox * ox + oz * oz);
        const t = EDIT_FORM.kegelS * (e.r - rho);
        const [ax, az] = [Number(e.dx) || 0, Number(e.dz) || 0];
        if (!(t > 0) || (!ax && !az)) return t;
        const u = ox * ax + oz * az;
        const v = Math.abs(oz * ax - ox * az);
        const [c, sn] = [Math.cos(EDIT_FORM.faecherHalb), Math.sin(EDIT_FORM.faecherHalb)];
        const d = u * c + v * sn >= 0 ? Math.max(0, v * c - u * sn) : rho;
        return t - EDIT_FORM.kegelRand * d;
    }
    function editHalbHoch(ed) {
        return ed.mode === "ebne" ? ed.r + EDIT_FORM.ebneHoch : ed.r;
    }
    function editForm(n, ed, dx, dy, dz, b) {
        if (!(ed.r > 0)) return n; // ein Edit ohne Maß (Alt-Daten) ändert nichts
        if (ed.mode === "kegel") {
            // die Decke hebt die Fläche um die Dicke des Fächers: stetig, ohne Kante, am Saum 0 (die Dichte n ≈ Höhe über dem Punkt)
            const t = kegelDicke(ed, dx, dz);
            return t > 0 ? Math.min(EDIT_FORM.tiefeM, n + t) : n;
        }
        const k = EDIT_FORM.rundM;
        const c = Math.min(EDIT_FORM.kanteM, ed.r * 0.5);
        // das Ebnen deckt die Kehle eines Grabens desselben Maßes (rundM jenseits von r) ganz und läuft dahinter über rundM aus
        const qx = Math.sqrt(dx * dx + dz * dz) - (ed.mode === "ebne" ? ed.r + k : ed.r) + c;
        const qy = Math.abs(dy) - editHalbHoch(ed) + c;
        const s = c - Math.min(Math.max(qx, qy), 0) - Math.sqrt(Math.max(qx, 0) ** 2 + Math.max(qy, 0) ** 2);
        if (ed.mode === "ebne") {
            if (!(s > -k)) return n;
            const t = s >= 0 ? 1 : (s + k) / k;
            return n + (b - n) * t * t * (3 - 2 * t);
        }
        if (ed.mode === "fill") return n > -k && s > -k ? Math.hypot(k + n, k + s) - k : Math.max(n, s);
        return n < k && s > -k ? k - Math.hypot(k - n, k + s) : Math.min(n, -s);
    }
    // so weit ändert ein Edit die Dichte: jenseits liegt seine Säule (die Ecke im Abstand r·√2) um mehr als tiefeM unter der
    // gekappten Dichte (die Kehle wirkt nur näher als rundM < tiefeM)
    function editReich(ed) {
        if (ed.mode === "ebne" && ed.r > 0) return Math.hypot(ed.r + 2 * EDIT_FORM.rundM, editHalbHoch(ed) + EDIT_FORM.rundM);
        return (Number.isFinite(ed.r) ? Math.max(ed.r, 1) : 1) * Math.SQRT2 + EDIT_FORM.tiefeM;
    }
    function editKappe(basis) {
        const K = EDIT_FORM.tiefeM;
        return basis < -K ? -K : basis > K ? K : basis;
    }
    // DIE KRONE: die höchste Oberkante der Füll-Edits einer Liste (y + r — dort endet die Säule eben; −Infinity ohne Füllung).
    // Darüber ist Luft: die Flächen-Probe (`_voxelSurfaceY`, Worker `voxelSurfaceY`) hebt ihre Garantie-Luft bis dorthin.
    function editKrone(edits) {
        let top = -Infinity;
        for (let i = 0; edits && i < edits.length; i++) {
            const e = edits[i];
            if (e && (e.mode === "fill" || e.mode === "kegel")) {
                const t = (Number(e.y) || 0) + (Number(e.r) || 0); // der Kegel: Grund am Scheitel + r ≥ seine Decke
                if (t > top) top = t;
            }
        }
        return top;
    }
    // DIE HÖHE MIT EDITS (die Ferne, gelaende.K2 (d)): die oberste Fläche über (x, z) einer Höhe h ohne Edits nach den Säulen
    // der Liste (Setz-Reihenfolge; die Form `editForm`: Radius r, halbe Höhe r, oben und unten eben) — eine Füllung hebt sie auf
    // ihre Krone (y + r), ein Graben, dessen Säule die Fläche öffnet, senkt sie auf seinen Grund (y − r) — ohne die Kehle der
    // Vereinigung (`rundM`: wo zwei Füllungen sich treffen, trägt die Dichte die Krone bis 0,41 m höher). Leser: die Nässe der
    // Ferne (`fernNass`, Stamm `_fernNass`) — der Fern-Ring trägt jeden Edit, der Kern rechnet ihn einmal für Faden und Stamm.
    // Ein Ebnen, dessen Säule die Fläche des Gesetzes h trägt, legt sie zurück auf h.
    // DIE KEHLE DES GRABENS (relief5): jenseits von r senkt die Säule die Fläche über `rundM` (`editForm`: k − |(k − n, k + s)|
    // mit s = r − ρ, n = Tiefe) um k − √(k² − (k − q)²) bei q = ρ − r — bis hier endete die Grube der Höhe hart bei r, das Feld
    // lag bei q 0,1 m schon 0,75 m tiefer (Markt −54/−184): Decke und Belag der CPU lagen auf der Kehle, die der Stoff öffnet.
    function editHoehe(h, x, z, edits) {
        const h0 = h;
        const k = EDIT_FORM.rundM;
        for (let i = 0; edits && i < edits.length; i++) {
            const e = edits[i];
            const re = e && e.mode !== "fill" && e.mode !== "kegel" ? e.r + k : e && e.r;
            const d2 = e ? (x - e.x) ** 2 + (z - e.z) ** 2 : 0;
            if (!e || !(e.r > 0) || d2 > re * re) continue;
            if (e.mode === "ebne") {
                if (Math.abs(h0 - e.y) <= editHalbHoch(e)) h = h0;
            } else if (e.mode === "fill") h = Math.max(h, e.y + e.r);
            else if (e.mode === "kegel") h += Math.max(0, kegelDicke(e, x - e.x, z - e.z));
            else if (e.y + e.r >= h && e.y - e.r < h) {
                const q = Math.sqrt(d2) - e.r;
                h = q <= 0 ? e.y - e.r : Math.max(e.y - e.r, h - (k - Math.sqrt(k * k - (k - q) ** 2)));
            }
        }
        return h;
    }
    // DER PUNKT: die Dichte über `basis` an (x, y, z) mit den Edits `edits` (Setz-Reihenfolge; ohne Liste die Basis) —
    // max(1, |Basis|/tiefeM) · n: stetig, gleich der Basis, wo kein Edit sie ändert, um jede Säule ihr Abstand (die Wand-Proben
    // des Leibs lesen ihn).
    function mitEdits(basis, x, y, z, edits) {
        if (!edits) return basis;
        let n = editKappe(basis);
        for (let e = 0; e < edits.length; e++) {
            const ed = edits[e];
            if (!ed) continue;
            const dx = x - ed.x;
            const dy = y - ed.y;
            const dz = z - ed.z;
            const R = editReich(ed);
            if (dx * dx + dy * dy + dz * dz < R * R) n = editForm(n, ed, dx, dy, dz, editKappe(basis));
        }
        return Math.max(1, Math.abs(basis) / EDIT_FORM.tiefeM) * n;
    }
    // DAS GITTER (Float32, Index i + j·Nx + k·Nx·Ny ab gox|goy|goz): jede Ecke in der Reichweite eines Edits (sein Kasten)
    // beginnt bei ihrer gekappten Basis und nimmt die Edits in Setz-Reihenfolge; sie trägt n (dieselbe Fläche wie der Punkt, ohne
    // dessen Maß — die Kanten des Gitters sehen das Abstandsfeld der Säule), wo kein Edit die Kappe änderte, wieder ihre Basis:
    // unberührter Boden bleibt byte-alt (die Kappe allein verschob die Interpolation steiler Kanten bis an den Rand der
    // Reichweite). Liefert eine Kopie, `basis` bleibt.
    function editsImGitter(basis, gox, goy, goz, Nx, Ny, Nz, step, edits) {
        const out = new Float32Array(basis);
        const beruehrt = new Uint8Array(out.length);
        for (let e = 0; e < edits.length; e++) {
            const ed = edits[e];
            if (!ed) continue;
            const R = editReich(ed);
            const R2 = R * R;
            const i0 = Math.max(0, Math.floor((ed.x - R - gox) / step));
            const i1 = Math.min(Nx - 1, Math.ceil((ed.x + R - gox) / step));
            const j0 = Math.max(0, Math.floor((ed.y - R - goy) / step));
            const j1 = Math.min(Ny - 1, Math.ceil((ed.y + R - goy) / step));
            const k0 = Math.max(0, Math.floor((ed.z - R - goz) / step));
            const k1 = Math.min(Nz - 1, Math.ceil((ed.z + R - goz) / step));
            for (let k = k0; k <= k1; k++) {
                const dz = goz + k * step - ed.z;
                for (let j = j0; j <= j1; j++) {
                    const dy = goy + j * step - ed.y;
                    for (let i = i0; i <= i1; i++) {
                        const dx = gox + i * step - ed.x;
                        if (dx * dx + dy * dy + dz * dz >= R2) continue;
                        const idx = i + j * Nx + k * Nx * Ny;
                        if (!beruehrt[idx]) {
                            beruehrt[idx] = 1;
                            out[idx] = editKappe(basis[idx]);
                        }
                        out[idx] = editForm(out[idx], ed, dx, dy, dz, editKappe(basis[idx]));
                    }
                }
            }
        }
        for (let idx = 0; idx < out.length; idx++)
            if (beruehrt[idx] && out[idx] === editKappe(basis[idx])) out[idx] = basis[idx];
        return out;
    }
    // DAS BAND DES GITTERS: je Spalte sampelt das Gitter nur die Ebenen um ihre Fläche `surf` — über `bandOben` ist garantiert
    // Luft (surf + 12, die größte 3D-Rauheit noise·7 + noise·5, + 4 Zellen: der Gradient-eps der Normalen, 1,5 Zellen — ein
    // Gipfel-Vertex sampelt +eps nach oben, sonst kippt seine Normale), unter `bandUnten` garantiert Fels (min(surf, base) − 40,
    // das Höhlen-Band endet base − 28; es folgt surf — in einer Tiefsee-Rinne, ~−75 m, füllte ein fixes base − 40 die Wassersäule
    // als Fels). Leser: das Gitter in Stamm und Worker.
    function bandOben(surf, oy, step) {
        return Math.floor((surf + 12 + 4 * step - oy) / step) + 1;
    }
    function bandUnten(surf, base, oy, step) {
        return Math.floor((Math.min(surf, base) - 40 - oy) / step);
    }
    // DAS BAND DECKT DIE EDITS: über dem Band trägt das Gitter Luft −1, unter ihm Fels +1 — bit-identisch, solange dort keine
    // Fläche liegt. Ein Edit legt seine Fläche dorthin (der Turm über dem Band, die tiefe Grube), und die Kappe der Form braucht
    // die wahre Basis: in der Reichweite jedes Edits (+ 4 Zellen, die Marge des Bands) sampelt jede Spalte `probe(x, y, z, ctx)`
    // (ctx = `spalte(x, z)`, sein `surf` legt das Band), wo das Band übersprang — je Spalte die Hülle der Edits, die sie
    // erreichen. Schreibt `density` an Ort und Stelle.
    function bandUmEdits(density, ox, oy, oz, Nx, Ny, Nz, step, edits, base, spalte, probe) {
        if (!edits || !edits.length) return;
        const huelle = new Map(); // Spalte i + k·Nx → [unterste, oberste] Ebene der Edits, die sie erreichen
        for (let e = 0; e < edits.length; e++) {
            const ed = edits[e];
            if (!ed) continue;
            const r = editReich(ed);
            const i0 = Math.max(0, Math.floor((ed.x - r - ox) / step) - 4);
            const i1 = Math.min(Nx - 1, Math.ceil((ed.x + r - ox) / step) + 4);
            const j0 = Math.max(0, Math.floor((ed.y - r - oy) / step) - 4);
            const j1 = Math.min(Ny - 1, Math.ceil((ed.y + r - oy) / step) + 4);
            const k0 = Math.max(0, Math.floor((ed.z - r - oz) / step) - 4);
            const k1 = Math.min(Nz - 1, Math.ceil((ed.z + r - oz) / step) + 4);
            if (j0 > j1) continue;
            for (let k = k0; k <= k1; k++)
                for (let i = i0; i <= i1; i++) {
                    const h = huelle.get(i + k * Nx);
                    if (!h) huelle.set(i + k * Nx, [j0, j1]);
                    else {
                        if (j0 < h[0]) h[0] = j0;
                        if (j1 > h[1]) h[1] = j1;
                    }
                }
        }
        for (const [s, h] of huelle) {
            const i = s % Nx;
            const k = (s - i) / Nx;
            const wx = ox + i * step;
            const wz = oz + k * step;
            const ctx = spalte(wx, wz);
            const oben = bandOben(ctx.surf, oy, step);
            const unten = bandUnten(ctx.surf, base, oy, step);
            for (let j = h[0]; j <= h[1]; j++)
                if (j > oben || j < unten) density[i + j * Nx + k * Nx * Ny] = probe(wx, oy + j * step, wz, ctx);
        }
    }

    // DER ORT LIEST DAS GELÄNDE (K10): die Lese-Funktionen, die der Plan v2 (fachwerk `ortPlan`) an der Lage L erhält — die
    // Höhe samt dem Erdbau früherer Orte (`hoehe`) und die Fläche seiner eigenen Splats (`erdbauFlaeche`). EIN ctx für den
    // Wirt (`_ortPlanSetzen` über seine lebende Lage), das Fachwerk-Studio (`buildDorf` über `lageGrund`) und die Linse
    // (gate:settlement Plan-Hash Studio = Welt): derselbe Export am selben Ort über derselben Lage ⇒ byte-derselbe Plan.
    // `wasserAt` (optional) nennt das Welt-Wasser für das Brücken-Etikett — der Wirt reicht sein Urteil (`_landAt`: Meer, See
    // und Fluss), ohne ihn gilt das Meer der Lage (Höhe unter `waterLevel`).
    // DAS HÖHEN-RASTER DER TRASSE (siedlung.K3): der Rahmen `r` {x0, z0, d, n} (fachwerk `trasseRahmen`, plan-lokal um den Ort
    // ox/oz) gefüllt mit dem Grund der Lage L VOR jedem Erdbau (`hoeheGrund`: der Plan ist eine Funktion von Saat und Gesetz — der
    // Wege-Bau nach dem Laden liest denselben Grund wie der erste Bau, nie den Erdbau des eigenen Orts), dem die Gassen des Exports
    // folgen (fachwerk `hoeheAusRaster` → `dorfLayout`). Leser: der Ort-Faden (voxel-worker `ort-raster`), das Studio, die Linse.
    function hoehenRaster(L, ox, oz, r) {
        const n = r.n;
        const h = new Float32Array(n * n);
        for (let j = 0; j < n; j++)
            for (let i = 0; i < n; i++) h[i + j * n] = hoeheGrund(L, ox + r.x0 + i * r.d, oz + r.z0 + j * r.d, true);
        // die Höhenstufe am Grund des Orts (`waldStufe` an ox, oz; ≥ 1 über der Schneegrenze): der Export setzt danach seine
        // Gärtnerei (fachwerk `exportSettlement` garten, mensch.nahrung.jenseits S1) — der Plan bleibt eine Funktion seines Eingangs
        return { x0: r.x0, z0: r.z0, d: r.d, n, h, stufe: waldStufe(L, hoeheGrund(L, ox, oz, true), ox, oz) };
    }
    function ortCtx(L, wasserAt) {
        return {
            hoeheAt: (x, z) => hoehe(L, x, z, true),
            // DIE LAGE VOR JEDEM ORT (die Flur, mensch.nahrung.flur S2 · gate:settlement O): der Grund ohne Erdbau (`hoeheGrund`, wie
            // das Raster der Trasse) und sein Meer — die Flur ist eine Funktion von Saat und Gesetz. Bis hier las sie `hoeheAt` und
            // das Welt-Wasser: der Erdbau früherer Orte und das Urteil `ortNass` des Fadens legten in der Welt andere Äcker als im
            // Studio (O Akt: 159 gegen 123, O Auto-Dorf: 109 gegen 131). Das nasse Feld in der Welt wirft der Maler (`_ackerLiegt`).
            grundAt: (x, z) => hoeheGrund(L, x, z, true),
            grundNass: (x, z) => hoeheGrund(L, x, z, true) < L.waterLevel,
            wasserAt: typeof wasserAt === "function" ? wasserAt : (x, z) => hoehe(L, x, z, true) < L.waterLevel,
            // DIE FLIESSRICHTUNG AM ORT (bruecke-quert): der Lauf des EINEN Fluss-Netzes (`flussAm`: flowX/flowZ, centerness,
            // breite; null jenseits jeder Krone und ohne Hydrosphäre der Lage) — das Brücken-Etikett des Plans liest, ob seine
            // Spanne den Lauf quert (fachwerk `ortPlan` → `amUfer`)
            flussAt: (x, z) => flussAm(L, x, z),
            flaeche: (splats) => {
                const E = erdbauNormal(splats);
                return (x, z) => erdbauFlaeche(E, x, z);
            },
            // DIE LAND-KLASSE DES ACKERS (getreide-feld, mensch.nahrung.flur S2): bis zu welchem Gefälle der Grund den Pflug trägt
            // (`ACKER_LAND.hangMax`) — fachwerk `flurPlan` legt die Flur danach (darüber die Terrasse) über `hoeheAt`
            ackerLand: ACKER_LAND,
        };
    }
    // DIE LAGE EINER WELT OHNE WIRT (K10): Saat → die Lage, die der Wirt einer Welt ohne Erbgut trägt (die Eingangs-Welt
    // und jede Welt aus einer Saat): die Basis 0 (Stamm `state.terrainBaseHeight`), der Meeresspiegel Basis − 3 (Stamm
    // `state.waterLevel`), die Hydro-Kachel 2048 m (Stamm `HYDROSPHERE.regionSize`), das Erbgut [wildnis], kein Erdbau.
    // `Noise` ist der SimplexNoise-Bau (vendor/simplex-noise.js), der Strom seed + ":voxel" wie im Wirt. Weicht der Wirt
    // ab, bricht der Plan-Hash Studio = Welt (gate:settlement Teil O) beim Namen. Leser: das Fachwerk-Studio (`buildDorf`),
    // die Linse. Die Saat nennt der Rufer (Welle saat-argument): die der Eingangs-Welt steht EINMAL im Samen-Kern
    // (`__samenCore.EINGANG`), eine fehlende bricht hier beim Namen, statt still die Eingangs-Welt zu zeichnen.
    const LAGE_GRUND = Object.freeze({ baseHeight: 0, meerUnterBasis: 3, regionSize: 2048 });
    function lageGrund(seed, Noise) {
        if (typeof Noise !== "function") throw new Error("gelaende-core: lageGrund braucht den SimplexNoise-Bau");
        if (typeof seed !== "string" || !seed.length) throw new Error("gelaende-core: lageGrund ohne Saat (" + seed + ")");
        const s = seed;
        const terme = erbgutNormal(undefined);
        // das Ort-Gesetz ist Pflicht wie das Meer (`ortDer`): die Lage einer Saat um den Ursprung ist eine Heimat (Teil null) —
        // jeder Leser von `hoehe` (der Krater `kraterY`, Schnee, Pegel) findet ihren Ort, keiner bricht an einer Lage ohne ihn
        return {
            ort: ortGesetz(null),
            seed: s,
            noise: new Noise(s + ":voxel"),
            baseHeight: LAGE_GRUND.baseHeight,
            waterLevel: LAGE_GRUND.baseHeight - LAGE_GRUND.meerUnterBasis,
            erbgut: { terme, wildnis: 1 },
            regionSize: LAGE_GRUND.regionSize,
            erdbau: null,
        };
    }
    // DER HANG EINES ORTS (K10): die Ring-Suche ab r0 (Schritt 40 m, 48 Richtungen) nach dem ersten Ort, dessen Gefälle über
    // 16 m in [gMin, gMax] liegt und der trocken ist — 3 m über dem Meer und `trocken(x, z)` an acht Punkten in 40 m (der
    // Wirt reicht sein Wasser-Urteil, das Studio die Höhe über dem Meer). Leser: das Fachwerk-Studio (der Ort des Dorfs ohne
    // `?ort=`), gate:settlement Teil O (der Ort des Akts).
    function hangOrt(L, trocken, r0 = 1500, r1 = 4000, gMin = 0.12, gMax = 0.25) {
        const H = (x, z) => hoehe(L, x, z, true);
        for (let rr = r0; rr < r1; rr += 40)
            for (let k = 0; k < 48; k++) {
                const x = Math.cos((k / 48) * 2 * Math.PI) * rr;
                const z = Math.sin((k / 48) * 2 * Math.PI) * rr;
                const g = Math.hypot(H(x + 8, z) - H(x - 8, z), H(x, z + 8) - H(x, z - 8)) / 16;
                if (!(g >= gMin && g <= gMax) || !(H(x, z) > L.waterLevel + 3)) continue;
                let land = 0;
                for (let a = 0; a < 8; a++) if (trocken(x + 40 * Math.cos(a * 0.785), z + 40 * Math.sin(a * 0.785))) land++;
                if (land === 8) return { x, z, g };
            }
        return null;
    }

    // DER WIND AM GELÄNDE (wetter.K5, rein additiv): der Faktor, mit dem das Gelände den EINEN Wind am Ort (x, z) formt, der
    // nach (dx, dz) weht (Einheitsvektor); `H(x, z)` ist die Höhe des Wirts (die Welt: `hoehe` ohne Detail). LEE: der
    // steilste Blick gegen den Wind (der Schutz-Index Sx nach Winstral 2002: max über r von (H(o − r·d) − H(o)) / r) — steht
    // ein Kamm windauf über dem Ort, fällt der Wind um bis zu `lee.max` (−40 %; hinter Hügeln 30–60 %). TAL-DÜSE: steigen
    // BEIDE Flanken quer zum Wind (die schwächere zählt, je Flanke ihr steilster Anstieg über `duese.seite`), drängt das Tal
    // die Strömung zusammen — der Wind steigt um bis zu `duese.max` (+20 %), im Lee nie. Glatt zwischen `von` und `bis`
    // (tan der Böschung); flach und frei genau 1. Leser: der Wind der Welt (`_windAt`).
    const WIND_FORM = Object.freeze({
        lee: Object.freeze({ abstaende: Object.freeze([40, 80, 160, 320]), von: 0.05, bis: 0.25, max: 0.4 }),
        duese: Object.freeze({ seite: Object.freeze([60, 120]), von: 0.08, bis: 0.25, max: 0.2 }),
    });
    function windForm(H, x, z, dx, dz) {
        const glatt = (a, b, v) => {
            const u = Math.max(0, Math.min(1, (v - a) / (b - a)));
            return u * u * (3 - 2 * u);
        };
        const h0 = H(x, z);
        const L = WIND_FORM.lee;
        const D = WIND_FORM.duese;
        let sx = -Infinity;
        for (const r of L.abstaende) sx = Math.max(sx, (H(x - r * dx, z - r * dz) - h0) / r);
        let links = -Infinity;
        let rechts = -Infinity;
        for (const r of D.seite) {
            links = Math.max(links, (H(x - r * dz, z + r * dx) - h0) / r);
            rechts = Math.max(rechts, (H(x + r * dz, z - r * dx) - h0) / r);
        }
        const lee = glatt(L.von, L.bis, sx);
        const duese = glatt(D.von, D.bis, Math.min(links, rechts)) * (1 - lee);
        const f = 1 - L.max * lee + D.max * duese;
        if (!Number.isFinite(f)) throw new Error("windForm: die Höhe des Wirts ist nicht endlich bei " + x + ", " + z);
        return f;
    }

    // DIE EINE 2D-HÖHE der Welt = der Term-Auswerter ihres Erbguts: der erste Term setzt den Startwert (die Wildnis oder
    // eine Insel), jeder weitere legt sich nach seiner Art darauf — die Rampe addiert, die Bucht schneidet (Minimum).
    // Eine Welt ohne Erbgut trägt [wildnis]. Fehlt der Lage ihr Erbgut, wirft der Auswerter (fail-closed, nie still
    // Wildnis). Leser: jeder Leser der Höhe (Dichte, Hydrosphäre, Fern-Ring, Spawn-Ort) in Stamm und Worker.
    // `aus` (optional) trägt den Hang der Wildnis-Fläche (tan, `flaeche`) — ein Term darüber, der die Höhe ändert, nimmt
    // ihn (0: kein Hang-Urteil, wo Insel, Rampe oder Bucht formen), ebenso den Schutt des Schicht-Gesetzes (`aus.schutt`
    // 0..1: der Schutthang der Treppe × Stil, `treppeSchutt` — der Leser ist der Fels-Stoff des Bodens, K17) und die Wand des
    // Erdbaus (`aus.wand` 0 | 1, K66: der Grund-Zweig von `erdbauWand` — der Erdbau hebt oder senkt den Grund um mehr als
    // `wandM` / 2, und (x, z) liegt auf keiner Fläche; der Leser ist die Ferne, die keine Normale kennt — Ring, Kronen-Karte,
    // Feld-Pass: der Schutt des Fels-Stoffs mit dem vollen Gewicht wie im Netz).
    // Die Wand liest die Fläche aus DEMSELBEN Gang des Erdbaus (`ERDBAU_GANG`): bis V18.546.132 fragte sie zwei Gänge mehr
    // (`erdbauY(…, NaN)` zweimal) — auf jeder Trasse und jedem Platz, die den Grund um mehr als `wandM` / 2 heben, kostete
    // jede Spalte der Dichte drei Gänge über ihre Liste (am Messort stadt 123 Splats: das Feld des stehenden Spielers 0,35 →
    // 0,73 ms je Takt).
    // `aus.flaeche` (relief3): 1, wo (x, z) auf einer Fläche des Erdbaus liegt (Platte, Trasse, Grund) — die Spalte der Dichte liest
    // es (`dichteSpalte`: eine Fläche formt kein Gewässer).
    const ERDBAU_GANG = { flaeche: false };
    function hoehe(L, x, z, mitDetail = true, aus, fuss) {
        let h = hoeheGrund(L, x, z, mitDetail, aus, fuss);
        if (aus) aus.wand = aus.flaeche = 0;
        // der Erdbau der Orte (K10) liegt als letzter Term auf allem: der Ort vor dem Hang
        const E = L.erdbau;
        if (E) {
            const h2 = erdbauY(E, x, z, h, ERDBAU_GANG);
            if (aus && ERDBAU_GANG.flaeche) aus.flaeche = 1;
            if (aus && h2 !== h) {
                aus.hang = 0;
                if (Math.abs(h2 - h) > ERDBAU.wandM / 2 && !ERDBAU_GANG.flaeche) aus.wand = 1;
            }
            h = h2;
        }
        return h;
    }
    // DIE HÖHE UNTER DEM ERDBAU (K66): die Terme des Erbguts allein — `hoehe` legt den Erdbau als letzten Term darauf. Leser:
    // `hoehe`, die Wand des Erdbaus (`erdbauWand`: was der Erdbau bewegt).
    function hoeheGrund(L, x, z, mitDetail, aus, fuss) {
        const T = L.erbgut.terme;
        const t0 = T[0];
        if (aus) aus.hang = aus.schutt = 0;
        let h = t0.art === "wildnis" ? wildnisY(L, x, z, mitDetail, aus, fuss) : termY(t0, 0, x, z, L);
        for (let i = 1; i < T.length; i++) {
            const h2 = termY(T[i], h, x, z, L);
            if (aus && h2 !== h) aus.hang = aus.schutt = 0;
            h = h2;
        }
        return kraterY(L, x, z, h, aus);
    }
    // DER KRATER AN DER HÖHE (Karte 2 planet.geologie.einschlag#1): die Krater der Kachel einer Reise-Welt (planet-core `kraterDesOrts`,
    // eine Funktion ihres Teils `ort` — Samen, Lage, Zeit, Schwere —, gemerkt am Teil: x Ost, z Süd vom Ort, Durchmesser, Tiefe
    // Rand–Boden, Rand, Zentralberg in m, schon um ihr Alter abgetragen) legen ihre Form auf den Grund. Der Einschlag räumt den Grund im Napf bis auf die Höhe seiner Mitte vor dem Schlag
    // (`KRATER_GRUND`, je Krater einmal gefragt) und blendet über den Rand bis 1,5 R zurück; darauf einfach (Pike 1977) innen die Parabel
    // h_r − d·(1 − ρ²), außen die Decke des Auswurfs h_r·(ρ^−3 − 1/27)/(1 − 1/27) bis 3 R (McGetchin et al. 1973); komplex der flache
    // Boden bis 0,4 R mit dem Zentralberg (Hale & Grieve 1982). Die Form trägt ihr wahres Seitenverhältnis (der Napf vor dem Foto), nie
    // die Stauchung des Klimas; was unter den Boden der Welt reichte, legt der Kern weich auf base − 112 (wie die Tiefsee). Jede
    // Reise-Welt trägt ihre Krater, auch die vor dem Gesetz geborene (B17: vorher las sie ein Δ der Geburt, das ihr fehlte); die
    // Heimat (kein Teil) liest den Planeten nie.
    const KRATER_GRUND = new WeakMap();
    let kraterRuhe = false;
    function kraterDerLage(L) {
        const T = ortDer(L).teil;
        return T ? globalThis.__planetCore.kraterDesOrts(T) : null;
    }
    // Den STOFF des Napfs (Blockschutt der Decke bis ≈ 2 R, Brekzie unter der Wand) legt planet-core `kraterSchutt` in `aus.schutt` —
    // Chunk und `felsStoffPunkt` lesen ihn wie jeden Schutt (Melosh 1989: Decke geschlossen 1–2 R über den Rand, Dicke ~ (r/R)^-3).
    function kraterY(L, x, z, h, aus) {
        if (kraterRuhe) return h;
        const K = kraterDerLage(L);
        if (!K || !K.length) return h;
        const PC = globalThis.__planetCore;
        let y = h;
        let hub = 0;
        let schutt = 0;
        for (let i = 0; i < K.length; i++) {
            const k = K[i];
            const R = k.dM / 2;
            const dx = x - k.x;
            const dz = z - k.z;
            if (Math.abs(dx) > 3 * R || Math.abs(dz) > 3 * R) continue;
            const rho = Math.sqrt(dx * dx + dz * dz) / R;
            if (rho >= 3) continue;
            if (rho < 1.5) {
                let je = KRATER_GRUND.get(L);
                if (!je) KRATER_GRUND.set(L, (je = new Map()));
                let hc = je.get(k);
                if (hc === undefined) {
                    kraterRuhe = true;
                    try {
                        hc = hoeheGrund(L, k.x, k.z, true);
                    } finally {
                        kraterRuhe = false;
                    }
                    je.set(k, hc);
                }
                y += (1 - glatt(1, 1.5, rho)) * (hc - y);
            }
            const a = Math.atan2(dz, dx);
            hub += PC.kraterNapf(k, rho, a); // die Form trägt planet-core (C34: Napf nach Meteor Crater 3DEP, Relief aus der Saat)
            if (aus) schutt = Math.max(schutt, PC.kraterSchutt(k, rho, a));
        }
        if (aus && schutt > aus.schutt) aus.schutt = schutt;
        y += hub;
        const boden = Math.min(h, L.baseHeight - 112);
        return y < boden ? boden - 8 * Math.tanh((boden - y) / 8) : y;
    }
    // DAS BAULAND DES KRATERS (B17): Napf und geschlossene Decke tragen keinen Bau — der Napf ist eine Senke mit Füllung (Meteor
    // Crater: 30 m Seesediment, Shoemaker & Kieffer 1974), die Decke Blockschutt, geschlossen 1–2 R über den Rand (Melosh 1989; die
    // Hälfte des Auswurfs liegt binnen 1 R) — mit dem Alter (`frisch` 1 → 0) sinkt die Sperre auf den Napf. Bis B17 nahm die Siedlung
    // den flachen Napfboden als Bauland, und aus der Luft stand ein Dorf statt eines Kraters. Leser: `_autoSettlementSiteOk` (jeder
    // Dorf-Ort, Start und Auto) und der Nerv `kraterBauHaelt` am gesetzten Dorf-Ort. → 1 trägt Bau · 0 nicht
    const KRATER_BAU = Object.freeze({ deckeR: 1 }); // die geschlossene Decke eines frischen Napfs in R über den Rand (Melosh 1989: 1–2 R)
    function kraterBauReich(k) {
        return (k.dM / 2) * (1 + KRATER_BAU.deckeR * Math.min(1, Math.max(0, k.frisch)));
    }
    // (rein) der Krater der Liste `K`, dessen Napf oder Decke (x, z) trägt → der Krater · null
    function kraterUeberBau(K, x, z) {
        if (!K) return null;
        for (let i = 0; i < K.length; i++) {
            const k = K[i];
            const r = kraterBauReich(k);
            const dx = x - k.x;
            const dz = z - k.z;
            if (dx * dx + dz * dz < r * r) return k;
        }
        return null;
    }
    function kraterBauland(L, x, z) {
        return kraterUeberBau(kraterDerLage(L), x, z) ? 0 : 1;
    }
    // DER NERV DES BAULANDS: am gesetzten Dorf-Ort (x, z) steht kein Napf und keine geschlossene Decke — O(K) je Dorf, auf der Liste,
    // die `kraterY` ohnehin liest. → null (hält) oder der Grund beim Namen (Melosh 1989: Decke bis R·(1 + frisch))
    function kraterBauHaelt(K, x, z) {
        const k = kraterUeberBau(K, x, z);
        if (!k) return null;
        const rho = Math.hypot(x - k.x, z - k.z) / (k.dM / 2);
        return "Dorf-Ort " + x.toFixed(0) + "/" + z.toFixed(0) + " liegt bei rho " + rho.toFixed(2) + " im Krater D " + k.dM.toFixed(0) + " m (Bau erst ab rho " + (kraterBauReich(k) / (k.dM / 2)).toFixed(2) + ", Melosh 1989)"; // prettier-ignore
    }
    function kraterBauHaeltDer(L, x, z) {
        return kraterBauHaelt(kraterDerLage(L), x, z);
    }
    // DER WEG QUERT KEINE WAND (B17): ein Feldweg zwischen zwei Orten läuft nie über den Rand in den Napf — die Strecke (a → b)
    // kommt keiner Mitte näher als R (der Kamm, dahinter die Wand bis 87 m bei D 445). Leser: `_wegenetzNachbarn` (zwei Orte,
    // deren Strecke einen Napf quert, sind keine Nachbarn des Wegenetzes). → 1 frei · 0 verwehrt
    function kraterWegFrei(L, ax, az, bx, bz) {
        return kraterWegFreiIn(kraterDerLage(L), ax, az, bx, bz);
    }
    function kraterWegFreiIn(K, ax, az, bx, bz) {
        if (!K) return 1;
        const ux = bx - ax;
        const uz = bz - az;
        const uu = ux * ux + uz * uz || 1;
        for (let i = 0; i < K.length; i++) {
            const k = K[i];
            const t = Math.min(1, Math.max(0, ((k.x - ax) * ux + (k.z - az) * uz) / uu));
            const dx = ax + t * ux - k.x;
            const dz = az + t * uz - k.z;
            if (dx * dx + dz * dz < (k.dM / 2) * (k.dM / 2)) return 0;
        }
        return 1;
    }
    // (rein) der Selbsttest des Baulands → [] oder die Fehler beim Namen: das Dorf im Napf und auf der Decke feuert, außerhalb still,
    // ein abgetragener Napf sperrt nur noch sich selbst
    function kraterBauSelbsttest() {
        const f = [];
        const K = [{ x: 0, z: 0, dM: 445, frisch: 1 }];
        if (!kraterBauHaelt(K, 0, 0)) f.push("das Dorf in der Mitte des Napfs feuert den Nerv nicht");
        if (!kraterBauHaelt(K, 400, 0)) f.push("das Dorf auf der Decke (rho 1,8) feuert den Nerv nicht");
        if (kraterBauHaelt(K, 460, 0)) f.push("das Dorf jenseits der Decke (rho 2,07) feuert: " + kraterBauHaelt(K, 460, 0));
        if (kraterBauHaelt(null, 0, 0)) f.push("die Heimat (keine Krater) feuert");
        if (!kraterUeberBau([{ x: 0, z: 0, dM: 445, frisch: 0 }], 200, 0)) f.push("der abgetragene Napf trägt Bau in sich");
        if (kraterUeberBau([{ x: 0, z: 0, dM: 445, frisch: 0 }], 300, 0)) f.push("der abgetragene Napf sperrt seine Decke noch");
        if (kraterWegFreiIn(K, -600, 0, 600, 0)) f.push("der Weg quer durch den Napf ist frei");
        if (!kraterWegFreiIn(K, -600, 300, 600, 300)) f.push("der Weg 300 m an der Mitte vorbei ist verwehrt");
        if (!kraterWegFreiIn(null, -600, 0, 600, 0)) f.push("die Heimat (keine Krater) verwehrt einen Weg");
        return f;
    }

    // DIE HÖHLEN-MÜNDUNG (K16, C21): die Höhlen-Decke liegt 16 m unter dem Boden (die Höhle bricht nie als Grube durch die
    // Wiese); der Mund ist ein ORT der Saat (`muendungDerZelle`), nie jede Flanke: bis C21 hob jede Flanke ab 40° die Decke
    // und gab 5 · 1 · 14 Mündungen je km² (drei Saaten) — das Fünfzig- bis Siebenhundertfache des Katasters. `von` ist der
    // Fels (über dem Geröll ab 33°); der Mund ist ein Stollen (`MUENDUNG`), die Decke der Höhle hebt sich nirgends mehr.
    const HOEHLEN_MUND = Object.freeze({ von: 40 });
    // DIE BODEN-GENERATION (K16): die Zahl des Gelände-Gesetzes, unter dem ein Save seine Höhen schrieb. Ein Save einer anderen
    // Generation (vor K16: keine) zieht beim Laden um — jeder Bau und der Spieler stehen auf dem Boden dieses Gesetzes in ihrer
    // Höhe über Grund (Stamm `_bodenUmzug`). Jeder Schnitt, der den Boden bewegt, zählt sie hoch.
    // 2: der Mäander (die Aue fällt zur Bahn, die Zuflüsse münden auf ihr).
    const BODEN_GENERATION = 2;
    const MUND_TAN_VON = Math.tan((HOEHLEN_MUND.von * Math.PI) / 180);

    // ── DIE GELÄNDE-LINSE (K16): die Realismus-Statistik eines Höhen-Rasters — EINE Rechnung für die Wand
    // (`diag-worker-dichte --realismus`, Makro), die Gegenmessung am gebauten Boden und die Zahl-Leiste des Studios.
    // H: Höhen je Zelle (Zeile für Zeile, n×n, Schritt `step` m; null = Loch), wl: Wasserspiegel. `benannt`: Zellen-
    // Indizes benannter Seen (eine Senke, die einen trägt, zählt nicht). Die Zahlen und ihre Korridore: Nordstern §4.1.
    //   senken1mJeKm2  geschlossene Senken tiefer als 1 m (Komponenten der Füll-Tiefe > 1 m) je km² Land
    //   minimaJeKm2    strikte lokale Minima je km² (die K09a-Zahl 32,9; beliebig flach)
    //   flint          θ und R² der Regression log S ~ log A über die Flächen-Klassen der Gerinne-Zellen (A ≥ 0,1 km²;
    //                  Median je 0,1 Dekaden) — thetaZelle/r2Zelle: dieselbe Regression über die Einzel-Zellen
    //   hammond        1-km²-Fenster (gleitend 250 m), sanft = mehr als die Hälfte der Zellen mit Hang < 8 %
    //   dorfplaetze    120-m-Plätze (5×5 Zellen bei 30 m): jede Zelle Hang ≤ 8 %, Spanne ≤ 3 m, trocken; je 300 m einer
    const LINSE = Object.freeze({
        senkeTiefe: 1,
        flintAMin: 1e5,
        flintKlasseMin: 5,
        hangSanft: 0.08,
        platzSeite: 120,
        platzSpanne: 3,
        platzAbstand: 300,
        fensterSeite: 1000,
        fensterSchritt: 250,
    });
    function fuellen(H, n) {
        const F = Float64Array.from(H);
        const vis = new Uint8Array(n * n);
        const hk = [];
        const hv = [];
        const push = (k, v) => {
            hk.push(k);
            hv.push(v);
            let c = hk.length - 1;
            while (c > 0) {
                const p = (c - 1) >> 1;
                if (hk[p] <= hk[c]) break;
                [hk[p], hk[c]] = [hk[c], hk[p]];
                [hv[p], hv[c]] = [hv[c], hv[p]];
                c = p;
            }
        };
        const pop = () => {
            const v = hv[0];
            const lk = hk.pop();
            const lv = hv.pop();
            if (hk.length) {
                hk[0] = lk;
                hv[0] = lv;
                let c = 0;
                for (;;) {
                    const l = 2 * c + 1;
                    const r = l + 1;
                    let m = c;
                    if (l < hk.length && hk[l] < hk[m]) m = l;
                    if (r < hk.length && hk[r] < hk[m]) m = r;
                    if (m === c) break;
                    [hk[m], hk[c]] = [hk[c], hk[m]];
                    [hv[m], hv[c]] = [hv[c], hv[m]];
                    c = m;
                }
            }
            return v;
        };
        for (let i = 0; i < n; i++)
            for (const idx of [i, i + (n - 1) * n, i * n, n - 1 + i * n])
                if (!vis[idx]) {
                    vis[idx] = 1;
                    push(F[idx], idx);
                }
        while (hk.length) {
            const c = pop();
            const ci = c % n;
            const cj = (c / n) | 0;
            for (let dj = -1; dj <= 1; dj++)
                for (let di = -1; di <= 1; di++) {
                    if (!di && !dj) continue;
                    const i = ci + di;
                    const j = cj + dj;
                    if (i < 0 || j < 0 || i >= n || j >= n) continue;
                    const k = i + j * n;
                    if (vis[k]) continue;
                    vis[k] = 1;
                    if (F[k] < F[c] + 1e-6) F[k] = F[c] + 1e-6;
                    push(F[k], k);
                }
        }
        return F;
    }
    function statistik(Hroh, n, step, wl, benannt, rand) {
        // `rand` Zellen am Rand rechnen mit (Füllung, Abfluss, Einzugsgebiet — Flint braucht das WAHRE A), gezählt wird innen.
        const r0 = rand > 0 ? rand : 0;
        const innen = (i, j) => i >= r0 && j >= r0 && i < n - r0 && j < n - r0;
        const N = n * n;
        const H = new Float64Array(N);
        let loecher = 0;
        for (let k = 0; k < N; k++) {
            const v = Hroh[k];
            if (v == null || !Number.isFinite(v)) {
                H[k] = NaN;
                loecher++;
            } else H[k] = v;
        }
        for (let k = 0; k < N; k++) {
            if (!Number.isNaN(H[k])) continue;
            const i = k % n;
            const j = (k / n) | 0;
            let s = 0;
            let c = 0;
            for (let d = 1; d < 4 && !c; d++)
                for (const [a, b] of [
                    [i - d, j],
                    [i + d, j],
                    [i, j - d],
                    [i, j + d],
                ])
                    if (a >= 0 && b >= 0 && a < n && b < n && Number.isFinite(H[a + b * n])) {
                        s += H[a + b * n];
                        c++;
                    }
            H[k] = c ? s / c : wl;
        }
        // Hang je Zelle (zentrale Differenzen), NaN am Rand und im Wasser
        const S = new Float64Array(N).fill(NaN);
        const hang = [];
        for (let j = 1; j < n - 1; j++)
            for (let i = 1; i < n - 1; i++) {
                const k = i + j * n;
                if (H[k] <= wl) continue;
                const s = Math.hypot((H[k + 1] - H[k - 1]) / (2 * step), (H[k + n] - H[k - n]) / (2 * step));
                S[k] = s;
                if (innen(i, j)) hang.push(s);
            }
        hang.sort((a, b) => a - b);
        const q = (a, p) => (a.length ? a[Math.min(a.length - 1, Math.floor(p * a.length))] : null);
        // strikte lokale Minima über dem Wasser
        let minima = 0;
        let land = 0;
        for (let j = 1; j < n - 1; j++)
            for (let i = 1; i < n - 1; i++) {
                const h = H[i + j * n];
                if (h <= wl || !innen(i, j)) continue;
                land++;
                let min = true;
                for (let dj = -1; dj <= 1 && min; dj++)
                    for (let di = -1; di <= 1; di++) {
                        if (!di && !dj) continue;
                        if (H[i + di + (j + dj) * n] <= h) {
                            min = false;
                            break;
                        }
                    }
                if (min) minima++;
            }
        // Senken: Komponenten (8-Nachbarschaft) der Füll-Tiefe > 0,01 m, die tiefer als 1 m reichen; benannt, wenn eine
        // ihrer Zellen in `benannt` liegt
        const F = fuellen(H, n);
        const name = new Uint8Array(N);
        if (benannt) for (const k of benannt) if (k >= 0 && k < N) name[k] = 1;
        const komp = new Int32Array(N).fill(-1);
        let senken = 0;
        let senkenBenannt = 0;
        let d1 = 0;
        let d5 = 0;
        for (let k0 = 0; k0 < N; k0++) {
            if (komp[k0] >= 0 || H[k0] <= wl || F[k0] - H[k0] <= 0.01) continue;
            const stapel = [k0];
            komp[k0] = k0;
            let tief = 0;
            let traegtName = 0;
            let drin = 0;
            let z1 = 0;
            let z5 = 0;
            while (stapel.length) {
                const c = stapel.pop();
                const t = F[c] - H[c];
                if (t > tief) tief = t;
                if (name[c]) traegtName = 1;
                const ci = c % n;
                const cj = (c / n) | 0;
                if (innen(ci, cj)) {
                    drin = 1;
                    if (t > LINSE.senkeTiefe) z1++;
                    if (t > 5) z5++;
                }
                for (let dj = -1; dj <= 1; dj++)
                    for (let di = -1; di <= 1; di++) {
                        const i = ci + di;
                        const j = cj + dj;
                        if (i < 0 || j < 0 || i >= n || j >= n) continue;
                        const kk = i + j * n;
                        if (komp[kk] >= 0 || H[kk] <= wl || F[kk] - H[kk] <= 0.01) continue;
                        komp[kk] = k0;
                        stapel.push(kk);
                    }
            }
            if (tief > LINSE.senkeTiefe && drin) {
                if (traegtName) senkenBenannt++;
                else {
                    senken++;
                    d1 += z1;
                    d5 += z5;
                }
            }
        }
        // D8 auf der gefüllten Fläche, Akkumulation, Flint-Regression
        const to = new Int32Array(N).fill(-1);
        const SL = new Float64Array(N);
        for (let j = 0; j < n; j++)
            for (let i = 0; i < n; i++) {
                const k = i + j * n;
                let best = -1;
                let bs = 0;
                for (let dj = -1; dj <= 1; dj++)
                    for (let di = -1; di <= 1; di++) {
                        if (!di && !dj) continue;
                        const a = i + di;
                        const b = j + dj;
                        if (a < 0 || b < 0 || a >= n || b >= n) continue;
                        const kk = a + b * n;
                        const s = (F[k] - F[kk]) / (step * Math.hypot(di, dj));
                        if (s > bs) {
                            bs = s;
                            best = kk;
                        }
                    }
                to[k] = best;
                SL[k] =
                    best >= 0
                        ? (H[k] - H[best]) / (step * Math.hypot((best % n) - i, ((best / n) | 0) - j))
                        : 0;
            }
        const ord = Array.from({ length: N }, (_, k) => k).sort((a, b) => F[b] - F[a]);
        const A = new Float64Array(N).fill(1);
        for (const k of ord) if (to[k] >= 0) A[to[k]] += A[k];
        const cellA = step * step;
        const lx = [];
        const ly = [];
        for (let j = 1; j < n - 1; j++)
            for (let i = 1; i < n - 1; i++) {
                const k = i + j * n;
                if (H[k] <= wl || !innen(i, j)) continue;
                const a = A[k] * cellA;
                if (a >= LINSE.flintAMin && to[k] >= 0 && SL[k] > 1e-4 && F[k] - H[k] < 0.01) {
                    lx.push(Math.log(a));
                    ly.push(Math.log(SL[k]));
                }
            }
        let mx = 0;
        let my = 0;
        for (let i = 0; i < lx.length; i++) {
            mx += lx[i];
            my += ly[i];
        }
        mx /= lx.length || 1;
        my /= lx.length || 1;
        let sxy = 0;
        let sxx = 0;
        let syy = 0;
        for (let i = 0; i < lx.length; i++) {
            sxy += (lx[i] - mx) * (ly[i] - my);
            sxx += (lx[i] - mx) ** 2;
            syy += (ly[i] - my) ** 2;
        }
        // Die tragende Regression (TopoToolbox `slopearea`): der Median des Gefälles je Flächen-Klasse (0,1 Dekaden,
        // ≥ 5 Zellen) — die Einzel-Zelle streut auf dem 30-m-Raster um den Faktor 10 (die D8-Bahn pendelt über Aue
        // und Flanke), der Zusammenhang S ~ A^−θ lebt in der Klasse.
        const klassen = new Map();
        for (let i = 0; i < lx.length; i++) {
            const b = Math.floor(lx[i] / (0.1 * Math.LN10));
            let c = klassen.get(b);
            if (!c) klassen.set(b, (c = { x: 0, y: [] }));
            c.x += lx[i];
            c.y.push(ly[i]);
        }
        let bn = 0;
        let bmx = 0;
        let bmy = 0;
        const bx = [];
        const by = [];
        for (const c of klassen.values()) {
            if (c.y.length < LINSE.flintKlasseMin) continue;
            c.y.sort((a, b) => a - b);
            bx.push(c.x / c.y.length);
            by.push(c.y[c.y.length >> 1]);
            bmx += bx[bn];
            bmy += by[bn];
            bn++;
        }
        bmx /= bn || 1;
        bmy /= bn || 1;
        let bxy = 0;
        let bxx = 0;
        let byy = 0;
        for (let i = 0; i < bn; i++) {
            bxy += (bx[i] - bmx) * (by[i] - bmy);
            bxx += (bx[i] - bmx) ** 2;
            byy += (by[i] - bmy) ** 2;
        }
        // Hammond-Fenster (1 km², gleitend)
        const win = Math.round(LINSE.fensterSeite / step);
        const sh = Math.max(1, Math.round(LINSE.fensterSchritt / step));
        let fen = 0;
        let sanft = 0;
        const spannen = [];
        for (let wj = Math.max(1, r0); wj + win < n - Math.max(1, r0); wj += sh)
            for (let wi = Math.max(1, r0); wi + win < n - Math.max(1, r0); wi += sh) {
                let mn = 1e9;
                let mxh = -1e9;
                let g = 0;
                let c = 0;
                let nass = 0;
                for (let j = wj; j < wj + win; j++)
                    for (let i = wi; i < wi + win; i++) {
                        const k = i + j * n;
                        const h = H[k];
                        if (h <= wl) {
                            nass++;
                            continue;
                        }
                        if (h < mn) mn = h;
                        if (h > mxh) mxh = h;
                        if (S[k] < LINSE.hangSanft) g++;
                        c++;
                    }
                if (nass > (win * win) / 2) continue;
                fen++;
                spannen.push(mxh - mn);
                if (g / c > 0.5) sanft++;
            }
        spannen.sort((a, b) => a - b);
        // Dorfplätze (gierig, je 300 m einer)
        const pw = Math.max(2, Math.round(LINSE.platzSeite / step) + 1);
        const pab = LINSE.platzAbstand / step;
        const plaetze = [];
        for (let wj = Math.max(1, r0); wj + pw < n - Math.max(1, r0); wj++)
            for (let wi = Math.max(1, r0); wi + pw < n - Math.max(1, r0); wi++) {
                let mn = 1e9;
                let mxh = -1e9;
                let ok = true;
                for (let j = wj; j < wj + pw && ok; j++)
                    for (let i = wi; i < wi + pw; i++) {
                        const k = i + j * n;
                        const h = H[k];
                        if (!(h > wl + 0.5) || !(S[k] <= LINSE.hangSanft)) {
                            ok = false;
                            break;
                        }
                        if (h < mn) mn = h;
                        if (h > mxh) mxh = h;
                    }
                if (!ok || mxh - mn > LINSE.platzSpanne) continue;
                const ci = wi + pw / 2;
                const cj = wj + pw / 2;
                if (plaetze.some((p) => Math.hypot(p[0] - ci, p[1] - cj) < pab)) continue;
                plaetze.push([ci, cj]);
            }
        const km2 = (land * cellA) / 1e6;
        const r3 = (v) => (v == null ? null : Math.round(v * 1000) / 1000);
        return {
            landKm2: r3(km2),
            loecher,
            hang: {
                p50Prozent: hang.length ? Math.round(1000 * q(hang, 0.5)) / 10 : null,
                p90Prozent: hang.length ? Math.round(1000 * q(hang, 0.9)) / 10 : null,
                anteilUnter8Prozent: hang.length ? r3(hang.filter((v) => v < LINSE.hangSanft).length / hang.length) : null,
                // das Hang-Histogramm des inneren Landes je 5° (0–75°, die letzte Klasse sammelt den Rest): das Bild der
                // Zahl in der Leiste des Studios
                grad5: hang.reduce((a, s) => (a[Math.min(14, Math.floor((Math.atan(s) * 180) / Math.PI / 5))]++, a), new Array(15).fill(0)),
            },
            senken1mJeKm2: km2 > 0 ? Math.round((100 * senken) / km2) / 100 : null,
            senken1m: senken,
            senkenBenannt,
            minimaJeKm2: km2 > 0 ? Math.round((100 * minima) / km2) / 100 : null,
            anteilSenkeTiefer1m: land ? r3(d1 / land) : null,
            anteilSenkeTiefer5m: land ? r3(d5 / land) : null,
            flint: {
                theta: bn > 3 ? r3(-bxy / bxx) : null,
                r2: bn > 3 ? r3((bxy * bxy) / (bxx * byy)) : null,
                klassen: bn,
                thetaZelle: lx.length > 2 ? r3(-sxy / sxx) : null,
                r2Zelle: lx.length > 2 ? r3((sxy * sxy) / (sxx * syy)) : null,
                zellen: lx.length,
            },
            hammond: { fenster: fen, sanft, spanneP50m: spannen.length ? Math.round(10 * q(spannen, 0.5)) / 10 : null },
            dorfplaetze: plaetze.length,
            dorfplatzZellen: plaetze.map((p) => [Math.round(p[0]), Math.round(p[1])]),
        };
    }
    // Das Hang-Histogramm in Grad (zentrale Differenzen auf einem feinen Raster): die Anteile der Bänder des Schicht-
    // Gesetzes (`HANG_BAENDER` — EINE Quelle für die Linse und die Farben des Hang-Histogramms im Studio).
    const HANG_BAENDER = Object.freeze({
        pediment: Object.freeze([0.5, 7]),
        schutt: Object.freeze([30, 40]),
        ruhe: Object.freeze([33, 37]),
        kliff: Object.freeze([60, 90]),
    });
    function hangBaender(H, n, step, maske) {
        const B = HANG_BAENDER;
        let c = 0;
        let ped = 0;
        let schutt = 0;
        let ruhe = 0;
        let kliff = 0;
        const DEG = 180 / Math.PI;
        for (let j = 1; j < n - 1; j++)
            for (let i = 1; i < n - 1; i++) {
                const k = i + j * n;
                if (maske && !maske[k]) continue;
                const g = Math.hypot((H[k + 1] - H[k - 1]) / (2 * step), (H[k + n] - H[k - n]) / (2 * step));
                const w = Math.atan(g) * DEG;
                c++;
                if (w >= B.pediment[0] && w <= B.pediment[1]) ped++;
                if (w >= B.schutt[0] && w <= B.schutt[1]) schutt++;
                if (w >= B.ruhe[0] && w <= B.ruhe[1]) ruhe++;
                if (w >= B.kliff[0]) kliff++;
            }
        const r3 = (v) => Math.round(v * 1000) / 1000;
        if (!c) return { zellen: 0, pediment: 0, schutt: 0, ruhe: 0, kliff: 0 };
        return { zellen: c, pediment: r3(ped / c), schutt: r3(schutt / c), ruhe: r3(ruhe / c), kliff: r3(kliff / c) };
    }
    // DIE MÄANDER-ZAHL (K16): die Bahnen der Flachland-Glieder (Gefälle < 0,4 %, Sehne ≥ drei Wellen von 11 Breiten) gegen
    // Leopold & Wolman — je Glied die Sinuosität (Bogen / Sehne), die Wellenlänge der Sehne in Breiten (2 · Sehne / (Achsen-
    // Querungen + 1)) und der kleinste Krümmungs-Radius in Breiten (Umkreis je drei Punkte); gezählt wird der Median. Ein
    // Glied ohne Bahn ist seine Sehne (eine Gerade: Sinuosität 1, keine Querung). Die Breite ist `flussBreite`.
    function maeanderZahl(laeufe) {
        const sin = [];
        const lam = [];
        const rc = [];
        for (const lf of laeufe)
            for (const gl of lf.glieder) {
                const ex = gl.bx - gl.ax;
                const ez = gl.bz - gl.az;
                const sehne = Math.hypot(ex, ez);
                if (!(sehne > 0) || (gl.ba - gl.bb) / sehne >= MAEANDER.gefaelleVoll) continue;
                const w = flussBreite(gl.A);
                if (sehne < 3 * MAEANDER.lambdaBreiten * w) continue;
                const P = gl.bahn || [
                    { x: gl.ax, z: gl.az },
                    { x: gl.bx, z: gl.bz },
                ];
                let bogen = 0;
                let quer = 0;
                let vz = 0;
                let rmin = Infinity;
                for (let k = 0; k < P.length; k++) {
                    const p = P[k];
                    if (k) bogen += Math.hypot(p.x - P[k - 1].x, p.z - P[k - 1].z);
                    const lat = ((p.z - gl.az) * ex - (p.x - gl.ax) * ez) / sehne;
                    if (Math.abs(lat) > 0.05 * w) {
                        const s = lat > 0 ? 1 : -1;
                        if (vz && s !== vz) quer++;
                        vz = s;
                    }
                    if (k && k < P.length - 1) {
                        const a = Math.hypot(p.x - P[k - 1].x, p.z - P[k - 1].z);
                        const b = Math.hypot(P[k + 1].x - p.x, P[k + 1].z - p.z);
                        const c = Math.hypot(P[k + 1].x - P[k - 1].x, P[k + 1].z - P[k - 1].z);
                        const kreuz = Math.abs(
                            (p.x - P[k - 1].x) * (P[k + 1].z - P[k - 1].z) - (p.z - P[k - 1].z) * (P[k + 1].x - P[k - 1].x)
                        );
                        if (kreuz > 1e-9) rmin = Math.min(rmin, (a * b * c) / (2 * kreuz));
                    }
                }
                sin.push(bogen / sehne);
                lam.push(quer ? (2 * sehne) / (quer + 1) / w : Infinity);
                rc.push(rmin / w);
            }
        const med = (a) => (a.length ? a.slice().sort((p, q) => p - q)[a.length >> 1] : null);
        const r2 = (v) => (v == null ? null : Number.isFinite(v) ? Math.round(v * 100) / 100 : v);
        return {
            glieder: sin.length,
            sinuositaet: r2(med(sin)),
            lambdaBreiten: r2(med(lam)),
            rcBreiten: r2(med(rc)),
        };
    }

    // ── DER FELS-STOFF (K17): EIN Gesetz für das Aussehen des Felsens — der Welt-Boden (Kliff, Schutthang, Höhle), das
    // Gelände-Studio und die Fels-Gestalten der Foundry (Findling, Felsbogen, Felsturm, Säulen, Schutt) lesen es. Das
    // Schicht-Gesetz (T5) sagt, WO Kliff und Schutthang liegen; der Stoff sagt, WIE sie aussehen: Bänke nach Höhe und
    // Einfallen, Korn, die Verwitterungsrinde an konvexen Kanten (aus der Krümmung), Mulden dunkel, Flechte am
    // trockenen Licht, Moos am feuchten Sims. Alle Farben LINEAR (FARB-GESETZ); Fels liegt im Natur-Band ≤ 0,30
    // (nordstern §4.1, e-education PSU earth103). `fuss` ist die Kante des Netzes, das die Farbe trägt (m): was es nicht
    // auflöst (Wellenlänge < 2 · fuss), trägt sein Mittel — die feinen Bänke trägt dann der EINE Detail-Term im Shader
    // (`FELS.fein`, eine Probe im Rausch-Atlas), Lehre 19.
    const FELS = Object.freeze({
        einfall: 0.07, // Einfallen der Bänke (rad, ≈ 4°: flach lagernd wie die Tafelberge des Schicht-Gesetzes)
        streichen: 0.6, // Streich-Richtung (rad gegen +x)
        // DIE BANKUNG ist unregelmäßig (Nachbesserung K17: gleich hohe Bänke mit geraden Fugen und je Bank versetzten
        // Klüften lasen sich als Ziegelmauer). Die Natur: die Mächtigkeit streut stark — dünnbankige und massige Pakete —,
        // jede Fuge wellt für sich und keilt aus, die Klüfte laufen schräg durch die Bänke eines Pakets.
        paket: 5.5, // mittlere Mächtigkeit eines Bank-Pakets (m): die groben Lagen, die das 1,8-m-Netz trägt
        paketStreu: 0.6, // die Paket-Grenze wandert je Paket um ± paketStreu/2 Pakete
        paketKontrast: 0.2,
        bank: 0.9, // Mächtigkeit einer Bank (m) bei Paket-Dicke 1
        paketDicke: [0.35, 2.2], // je Paket die Bank-Mächtigkeit × (log-gleich zwischen beiden): dünnbankig … massig
        bankStreu: 0.85, // die Grenze einer Bank wandert um ± bankStreu/2 Bänke (gleich verteilt)
        bankKontrast: 0.22, // Helligkeit je Bank ±
        akzentAnteil: 0.25, // Anteil der hellen (sandigen) Bänke
        // Die harte Sandbank trägt ganz ihren grau-gelben Ton, der weiche Schiefer bleibt Grundton (Ramsay & Huber 1987: Kompetenz-
        // Kontrast; Millook Haven, Crackington-Turbidite im Licht des Fotos: σL* 19,5 bei L* 36 — vorher 0,6 × [1,35 1,28 1,18]: σL* 13,4)
        sandMisch: 1,
        sandTon: Object.freeze([1.85, 1.8, 1.72]),
        fugeWelle: 0.25, // ± Bänke: jede Fuge wellt für sich (zwei Sinus, im Streichen und quer dazu)
        fugeLambda: [3.5, 12], // ihre Wellenlänge (m), je Fuge gezogen
        // Die Fuge ist eine KANTE, kein Strich: unter ihr die gerundete Oberkante der Bank (die Rinde, hell), über ihr die
        // Kehle (die zurückwitternde Fuge, dunkel) — ihre Weite streut je Fuge, und auf `1 − fugeOffen` der Länge keilt sie aus.
        kehle: 0.1, // Höhe der Kehle über der Fuge (m)
        rand: 0.08, // Höhe der hellen Oberkante unter der Fuge (m)
        randHell: 0.4, // Mischung zum gebleichten Stein an der Oberkante
        fuge: 0.6, // Abdunklung in der Kehle zur dunklen Lage
        fugeStreu: 0.8, // ± Anteil, um den die Kehle je Fuge weiter oder enger ist
        fugeOffen: 0.65, // Anteil der Fugen-Länge, die klafft
        fugeOffenLambda: 6, // m
        kanteHell: 0.6, // die Verwitterungsrinde: Mischung zum gebleichten Stein an konvexen Kanten
        kanteK: [0.08, 0.6], // Krümmung (1/m): von … bis voll
        muldeDunkel: 0.5,
        muldeK: [0.06, 0.5],
        bleiche: 1.75, // der gebleichte Stein = Basis × bleiche
        flechte: [0.27, 0.26, 0.15], // Krustenflechte, grau-grün-gelb (sRGB 0x8e8c6c)
        flechteDeckung: 0.6,
        flechteLambda: 2.4, // m
        moos: [0.069, 0.111, 0.019], // Moos (sRGB 0x4a5e26)
        moosDeckung: 0.314, // der Flächen-Anteil des Mooses, wo es ganz deckt (`moosTeppich`; Bartels 2018 Tab. 1: Nadelwald 30,99 %)
        moosLambda: 3.4, // m
        grundMax: 0.22, // der Grundton höchstens (Y linear): der Fels bleibt im Natur-Band ≤ 0,30
        korn: 0.12, // ± je Korn (Vertex-Hash, wo das Netz es trägt: die Gestalten)
        kornLambda: 0.12, // m
        // Die Klüfte: zwei steile Scharen (im Streichen und quer dazu), um `kluftSchraeg` gegen die Senkrechte geneigt; ihr
        // Abstand je Paket aus `kluftDicht`, ihre Lage je PAKET — eine Kluft läuft durch die Bänke ihres Pakets und springt an
        // der Fuge nur um ± `kluftVersatz` Abstände; `kluftAnteil` der Bänke trägt sie, die übrigen sind ungeklüftet.
        kluft: 3.2, // Abstand (m)
        kluftDicht: [0.6, 1.6],
        kluftSchraeg: 0.35,
        kluftAnteil: 0.6,
        kluftVersatz: 0.06,
        kluftBreite: 0.05, // Anteil des Abstands, den die Kluft je Seite trägt (je Bank × 0,5 … 1,5)
        kluftDunkel: 0.5, // Mischung zur dunklen Lage in der Kluft
        // Der EINE Detail-Term im Boden-Shader trägt, was die Masche nicht trägt — Bänke, Kanten und Klüfte nach DIESEM
        // Gesetz (`felsLage`), relativ zum Mittel, das der Vertex trägt (`felsMittelWerte`). EINE Probe im Rausch-Atlas (`rausch`,
        // σ × `rausch` ≈ 0,37) wellt die Schichten im Großen: `xz` je m, `y` je Bank, ± `welle` Bänke; das Auge blendet aus,
        // was der Pixel nicht trägt (Bänke und Klüfte `fern` m, Kanten `fugeFern` m).
        // Die Welle bleibt steigend in der Höhe (Steno 1669, Überlagerung: keine Bank liegt über sich selbst): ∂s/∂y = 1 + welle ×
        // rausch × y × ∂r ≥ 1 − 0,17 · |∂r| — bei `y` 0,35 schloss sich die Bank zu Ringen (das Moiré der Felswand, C14).
        fein: Object.freeze({ xz: 0.05, y: 0.1, welle: 1.2, rausch: 1.4, fern: [120, 260], fugeFern: [30, 80] }),
        // Der Schutthang (Geröll = halb Fels) trägt im Detail-Term statt der Bänke den Schutt: Steine der Kante `korn` (m), je
        // Stein ± `kontrast` und je Stein sein Maß `groesse`, eine Kuppe `kuppe`, `offen` der Fugen klafft (`spalt` der Kante, um `tiefe`
        // dunkel) — sein Mittel `schuttMittel()` < 1: das Geröll wirft Schatten in sich, nah wie fern (`schuttKornO`). Die
        // Streuung des Gesetzes in 2-m-Fenstern trägt die Geröll-Referenz (real-bergsee.jpg, Geröll vorn σ/Mittel 0,773): K17-2
        // NB1 0,573 → 0,769, sein Mittel 0,631 → 0,514 (Wand : Schutt der Referenz 0,72, das Kliff-Bild trug 0,54 und σ/Mittel
        // 0,375 < 0,43 — kontrast 0,8 → 0,9, kuppe 0,7 → 0,9, tiefe 0,8 → 0,95, offen 0,25 → 0,45).
        geroell: Object.freeze({ korn: 0.7, groesse: [0.45, 1.45], kontrast: 0.9, kuppe: 0.9, spalt: 0.06, tiefe: 0.95, offen: 0.45, welle: 0.18 }),
    });
    const FELS_SAAT = saatHash("fels-stoff");
    const TAU = 2 * Math.PI;
    const FELS_CS = Math.cos(FELS.streichen),
        FELS_SN = Math.sin(FELS.streichen),
        FELS_TE = Math.tan(FELS.einfall);
    // DIE GEOLOGIE DER LAGE (Karte 2 planet.geologie.gebirge#1): die Bank-Fläche s = y + tan(einfall)·h1 + a·sin(k·h1), h1 quer
    // zum Streichen des Orts (`streichC`/`streichS`, ohne Streichen die Richtung `FELS.streichen`) — ein Faltenzug der Wellenlänge
    // `FALTUNG.lambda`, dessen Schenkel bis faltung × `FALTUNG.grad` fallen (a·k = tan). Real: Schichten in Falten-Überschiebungs-
    // Gürteln fallen meist 20–60°, die Tafel-Deckschichten der Kratone < 5° (Ramsay & Huber 1987; Twiss & Moores 2007). Die Heimat
    // (faltung 0, ohne Streichen) trägt `FELS_GEO_HEIMAT`: dieselbe Fläche wie vorher, bis aufs Bit. Wer keine Lage hat (die
    // Fels-Gestalten der Foundry, das Gelände-Studio), liest die Heimat; jeder Leser der Welt liest seine Lage.
    // Die Wellenlänge folgt der dominanten Bank (C14): Currie, Patnode & Trump 1962 (GSA Bull. 73:655), λ ≈ 27 × Mächtigkeit.
    const FALTUNG = Object.freeze({ grad: 60, lambdaJeDicke: 27, lambda: 27 * FELS.bank * FELS.paketDicke[1], band: [19, 35] });
    // DER KNICK (C14): eine Falte geschichteter Wechsellagerung ist ein Chevron — gerade Schenkel, enges Scharnier, kein Sinus
    // (Ramsay 1974, GSA Bull. 85:1741: Scharnier-Radius ~ eine Bank-Dicke, Zwischenwinkel → 60°). Der Zug läuft in Zyklen u (k·h1/2π),
    // phasengleich zu sin(2πu), Spitze ±1; r = Scharnier-Radius je Wellenlänge (eine Bank t bei λ = 27 t → r = 2/27, C1-glatt).
    const KNICK = Object.freeze({ r: 2 / FALTUNG.lambdaJeDicke });
    const _knickS0 = Math.sqrt(0.25 + KNICK.r * KNICK.r);
    // die steilste Neigung des Zugs je Zyklus (r → 0: die Dreieckswelle, 4)
    const KNICK_STEIL = 1 / (_knickS0 * (_knickS0 - KNICK.r));
    function knickZugO(o, u) {
        const z = o.mul(2, u),
            n = o.floor(z),
            e = o.sub(o.sub(z, n), 0.5), // Abstand zum nächsten Scharnier in Halb-Zyklen, −½..½
            sg = o.sub(1, o.mul(2, o.sub(n, o.mul(2, o.floor(o.mul(n, 0.5)))))), // Sattel +1, Mulde −1
            S = o.sqrt(o.add(o.mul(e, e), KNICK.r * KNICK.r));
        return o.mul(sg, o.sub(1, o.mul(o.sub(S, KNICK.r), 1 / (_knickS0 - KNICK.r))));
    }
    // DER NERV DER FALTE (C14): hält die gesetzte Geologie G das Gesetz? λ/t im Band der Quelle (27 ± 8) und kein Schenkel
    // steiler als `FALTUNG.grad` (a·k·KNICK_STEIL/2π ≤ tan). O(1) auf Werten, die der Leser ohnehin hält. → null (hält) oder der Grund
    function faltungHaelt(G) {
        if (!G) return null;
        if (!(G.k > 0)) return null; // die Heimat ohne Falte (den Lager-Fels fragt der Stamm selbst, `lagerFelsHaelt`)
        const t = FELS.bank * FELS.paketDicke[1],
            lt = TAU / G.k / t,
            steil = (Math.atan(Math.abs((G.amp * G.k * KNICK_STEIL) / TAU)) * 180) / Math.PI;
        if (!(lt >= FALTUNG.band[0] && lt <= FALTUNG.band[1]))
            return `λ/t ${lt.toFixed(1)} außerhalb ${FALTUNG.band[0]}–${FALTUNG.band[1]} (Currie 1962: 27)`;
        if (!(steil <= FALTUNG.grad + 1e-6)) return `Schenkel ${steil.toFixed(1)}° steiler als ${FALTUNG.grad}°`;
        return null;
    }
    // DER SELBSTTEST DES NERVS: die alte Falte (λ 400 m) feuert, ein Schenkel von 80° feuert, das Gesetz bleibt still. → [] oder die Verstöße
    function faltungHaeltSelbsttest() {
        const v = [],
            k = TAU / FALTUNG.lambda,
            a = (grad) => (Math.tan((grad * Math.PI) / 180) * TAU) / (k * KNICK_STEIL);
        if (!faltungHaelt({ k: TAU / 400, amp: 0 })) v.push("λ 400 m feuert nicht");
        if (!faltungHaelt({ k, amp: a(80) })) v.push("Schenkel 80° feuert nicht");
        if (faltungHaelt({ k, amp: a(FALTUNG.grad) })) v.push("das Gesetz feuert");
        if (faltungHaelt(felsGeoFalte(1, 0, 0))) v.push("die volle Falte feuert");
        if (faltungHaelt(FELS_GEO_HEIMAT)) v.push("die Heimat feuert");
        return v;
    }
    const FELS_GEO_HEIMAT = Object.freeze({ te: FELS_TE, cs: FELS_CS, sn: FELS_SN, amp: 0, k: 0 });
    const _felsGeoMemo = new WeakMap();
    function felsGeologie(L) {
        if (!L || !L.erbgut) throw new Error("felsGeologie: ohne Lage keine Geologie (K10)");
        let G = _felsGeoMemo.get(L.erbgut);
        if (G) return G;
        const P = landformRegler(L);
        const t0 = L.erbgut.terme && L.erbgut.terme[0];
        const faltung = t0 && typeof t0.faltung === "number" ? t0.faltung : 0; // das Feld der Geologie (ORT_GEOLOGIE), kein Regler
        const m = Math.hypot(P.streichC, P.streichS);
        const lager = t0 && t0.lager >= 1 && t0.lager <= 7 ? Math.round(t0.lager) : 0; // der Fels der Lagerstätte (C26)
        if (!(faltung > 0) && !(m > 0) && !lager) G = FELS_GEO_HEIMAT;
        else if (!(faltung > 0) && !(m > 0)) G = Object.freeze({ ...FELS_GEO_HEIMAT, lager });
        else G = felsGeoFalte(faltung, m > 0 ? Math.atan2(P.streichS, P.streichC) / 2 + Math.PI / 2 : FELS.streichen, lager);
        _felsGeoMemo.set(L.erbgut, G);
        return G;
    }
    // Die Geologie der gefalteten Lage aus dem Feld `faltung` 0..1, der Fallrichtung und dem Lager — reine Funktion, EINE Quelle
    // für die Welt (felsGeologie) und die Felswand des Studios (C14; Currie, Patnode & Trump 1962: λ ≈ 27 t, Schenkel ≤ 60°).
    function felsGeoFalte(faltung, fall, lager) {
        const k = TAU / FALTUNG.lambda;
        return Object.freeze({
            te: FELS_TE,
            cs: Math.cos(fall),
            sn: Math.sin(fall),
            amp: (Math.tan((Math.max(0, Math.min(1, faltung)) * FALTUNG.grad * Math.PI) / 180) * TAU) / (k * KNICK_STEIL),
            k,
            lager: lager | 0,
        });
    }
    // Die Bank-Höhe über der Lage (y) an h1, gefaltet im Knick-Zug — die Heimat ohne Falte rechnet genau die alte Summe.
    const bankYO = (o, G, y, h1) => {
        const s0 = o.add(y, o.mul(G.te, h1));
        // G.k ist im Shader ein Uniform-Knoten (stoff-material `_geo`): `G.k / TAU` in JS gab NaN, das WGSL „NaN.0“ brach jedes Programm
        return G.amp === 0 ? s0 : o.add(s0, o.mul(G.amp, knickZugO(o, o.mul(o.div(G.k, TAU), h1))));
    };
    // Dieselbe Bank-Höhe als Zahl — der Leser außerhalb des Rechenwerks (die Felswand des Studios), kein Zwilling.
    const felsBankY = (G, y, h1) => bankYO(ZAHL, G, y, h1);
    // DAS EINFALLEN an (x, z) der Lage L (rad): die Neigung der Bank-Fläche, |∂s/∂h1| — der Leser der Station (gebirge#1).
    function felsEinfall(L, x, z) {
        const G = felsGeologie(L),
            d = 0.05;
        const h1 = x * G.cs + z * G.sn;
        return Math.atan(Math.abs((bankYO(ZAHL, G, 0, h1 + d) - bankYO(ZAHL, G, 0, h1 - d)) / (2 * d)));
    }
    // DAS MASS DER FALTE an der Wand (x, z) der Lage L, hangauf (fx, fz) — gelesen an DERSELBEN Bank-Fläche, die der Shader zeichnet
    // (`bankYO`): ein Scharnier ist, wo die Neigung der Bank das regionale Einfallen kreuzt (Scheitel und Mulde des Zugs). `lambdaJeDicke`
    // misst λ/t im Profil quer zum Streichen (400 m, die doppelte Scharnier-Spanne; Currie, Patnode & Trump 1962: 27 ± 8), `scharniere`
    // zählt die Scharniere entlang `laenge` m der Wand waagrecht, wie das Auge sie sieht. Ohne Falte (die Heimat) → λ/t null, 0 Scharniere.
    // Der Leser der Station planet.geologie.gebirge#1 (FELS_AN): je Wand der Lage EIN Ruf, ~1 200 Proben der Fläche.
    function felsFalte(L, x, z, fx, fz, laenge = 100) {
        const G = felsGeologie(L),
            d = 0.25,
            h0 = x * G.cs + z * G.sn;
        const neigung = (h1) => (bankYO(ZAHL, G, 0, h1 + d) - bankYO(ZAHL, G, 0, h1 - d)) / (2 * d) - G.te;
        const kreuzt = (h, dh, n) => {
            const at = [];
            let v0 = 0;
            for (let i = 0; i <= n; i++) {
                const v = neigung(h + i * dh);
                if (Math.abs(v) < 1e-6) continue; // eben im Rundungsrauschen (die Heimat ohne Falte): kein Vorzeichen
                if (v0 * v < 0) at.push(i * dh);
                v0 = v;
            }
            return at;
        };
        const P = kreuzt(h0 - 200, 0.5, 800);
        const lambda = P.length >= 2 ? (2 * (P[P.length - 1] - P[0])) / (P.length - 1) : null;
        const quer = -fz * G.cs + fx * G.sn; // dh1 je Meter der Wand waagrecht
        const W = Math.abs(quer) > 1e-9 ? kreuzt(h0 - (quer * laenge) / 2, (quer * laenge) / 200, 200) : [];
        return { lambdaJeDicke: lambda == null ? null : lambda / (FELS.bank * FELS.paketDicke[1]), scharniere: W.length, laenge };
    }
    const fz = (a, b, c) => zufall(FELS_SAAT, a, b, c);
    // Trägt ein Netz der Kante `fuss` die Wellenlänge λ? 1 = ganz (fuss ≤ λ/4), 0 = nur ihr Mittel (fuss ≥ λ/2).
    const traegt = (lambda, fuss) => 1 - glatt(0.25 * lambda, 0.5 * lambda, fuss > 0 ? fuss : 0);
    // Die drei Töne eines Felsens aus seinem Grundton (linear): die dunkle Lage und die helle, sandige Bank. Der Grundton
    // liegt im Natur-Band: über `FELS.grundMax` (Leuchtdichte Y) sinken alle drei Töne gemeinsam — mit Bänken, Rinde und
    // Flechte bleibt der Fels ≤ 0,30 (ein heller Sandstein-Ton der Palette war Y 0,33).
    // `erde` (optional, linear): die Erde der Palette (`dirt`, die Heimat) — der Anschnitt des Erdbaus trägt sie (`anschnittErde`)
    function felsBasis(basis, dunkel, akzent, erde) {
        const Y = 0.2126 * basis[0] + 0.7152 * basis[1] + 0.0722 * basis[2];
        const f = Y > FELS.grundMax ? FELS.grundMax / Y : 1;
        const b = [basis[0] * f, basis[1] * f, basis[2] * f];
        return Object.freeze({
            erde: erde ? Object.freeze({ dirt: Object.freeze([erde[0], erde[1], erde[2]]) }) : null,
            basis: b,
            dunkel: dunkel ? [dunkel[0] * f, dunkel[1] * f, dunkel[2] * f] : [b[0] * 0.45, b[1] * 0.45, b[2] * 0.45],
            akzent: akzent ? [akzent[0] * f, akzent[1] * f, akzent[2] * f] : [b[0] * FELS.sandTon[0], b[1] * FELS.sandTon[1], b[2] * FELS.sandTon[2]], // prettier-ignore
        });
    }
    // DAS RAUSCH-GESETZ (Welle G; K17-2 Nachbesserung 1 aus dem Stamm in den Kern): das EINE Gradienten-Rauschen der Boden-
    // Stoffe — das Perlin-Rauschen von MaterialX (three r184 `mx_noise_float`: die Gradienten-Menge nach `h & 15` aus dem
    // Jenkins-lookup3-Hash, die Fünftgrad-Blende, die Skala 0,982). Der Hash liegt EINMAL im Gitter (`rauschGitter`: je Punkt
    // (i, j) der Gradient, Komponenten −1 · 0 · +1), das der Stamm als Rausch-Atlas packt (`_rauschAtlasDaten`); `P` Gitter-
    // Zellen je Kante, die dritte Achse im selben Gitter, je Schicht um `schraeg` versetzt. `rauschRaum` ist derselbe Wert
    // auf der CPU, den der Shader mit sechs Atlas-Ladungen liest (`_rauschAtlas().raum`) — Vertex und Pixel lesen EIN
    // Rauschen, keiner rechnet es aus Hash-Zügen nach.
    const RAUSCH = Object.freeze({ P: 256, schraeg: Object.freeze([12, 42]), skala: 0.982 });
    let _rauschGitterMemo = null;
    function rauschGitter() {
        if (_rauschGitterMemo) return _rauschGitterMemo;
        const P = RAUSCH.P;
        const rot = (x, k) => ((x << k) | (x >>> (32 - k))) >>> 0;
        const hash = (x, y, z) => {
            let a = (0xdeadbeef + (3 << 2) + 13) >>> 0;
            let b = a;
            let c = a;
            a = (a + x) >>> 0;
            b = (b + y) >>> 0;
            c = (c + z) >>> 0;
            c = ((c ^ b) - rot(b, 14)) >>> 0;
            a = ((a ^ c) - rot(c, 11)) >>> 0;
            b = ((b ^ a) - rot(a, 25)) >>> 0;
            c = ((c ^ b) - rot(b, 16)) >>> 0;
            a = ((a ^ c) - rot(c, 4)) >>> 0;
            b = ((b ^ a) - rot(a, 14)) >>> 0;
            c = ((c ^ b) - rot(b, 24)) >>> 0;
            return c;
        };
        const g = new Int8Array(P * P * 3);
        for (let j = 0; j < P; j++)
            for (let i = 0; i < P; i++) {
                const h = hash(i, j, 0) & 15;
                const o = (j * P + i) * 3;
                const u = h < 8 ? 0 : 1;
                const v = h < 4 ? 1 : h === 12 || h === 14 ? 0 : 2;
                g[o + u] += h & 1 ? -1 : 1;
                g[o + v] += h & 2 ? -1 : 1;
            }
        _rauschGitterMemo = g;
        return g;
    }
    // Der Raum-Wert an (x, y, z): die acht Ecken der Zelle aus zwei Schichten des Gitters (Schicht k bei (i + A·k, j + B·k)),
    // je Ecke Gradient · Abstand, trilinear mit der Fünftgrad-Blende — Schritt für Schritt wie `_rauschAtlas().raum`.
    function rauschRaum(x, y, z) {
        const g = rauschGitter();
        const P = RAUSCH.P,
            m = P - 1,
            A = RAUSCH.schraeg[0],
            B = RAUSCH.schraeg[1];
        const cx = Math.floor(x),
            cy = Math.floor(y),
            cz = Math.floor(z);
        const fx = x - cx,
            fy = y - cy,
            fz = z - cz;
        const i0 = (cx + cz * A) & m,
            j0 = (cy + cz * B) & m;
        const i1 = (i0 + A) & m,
            j1 = (j0 + B) & m;
        const ecke = (i, j, dx, dy, ez) => {
            const o = (((j + dy) & m) * P + ((i + dx) & m)) * 3;
            return g[o] * (fx - dx) + g[o + 1] * (fy - dy) + g[o + 2] * ez;
        };
        const bl = (t) => t * t * t * (t * (t * 6 - 15) + 10);
        const ux = bl(fx),
            uy = bl(fy),
            uz = bl(fz);
        const mix = (a, b, t) => a + (b - a) * t;
        const d = (dx, dy) => mix(ecke(i0, j0, dx, dy, fz), ecke(i1, j1, dx, dy, fz - 1), uz);
        return mix(mix(d(0, 0), d(1, 0), ux), mix(d(0, 1), d(1, 1), ux), uy) * RAUSCH.skala;
    }
    // DAS RECHENWERK DES FELS-GESETZES (K17, Nachbesserung 2): der Fein-Term ist EIN Code für den Vertex (Zahlen) und den
    // Boden-Shader (TSL-Knoten, `_felsRechenwerkTSL` im Stamm) — bis hierher transkribierte der Shader das Gesetz mit eigenem
    // Sinus-Hash und eigener Welle (die Paket-Grenzen von Vertex und Shader lagen im Median 0,57 m auseinander, und eine Linse
    // konnte den Shader nur über Namen prüfen). `o` ist das Rechenwerk: add · sub · mul · div · min · max, floor · sin · exp ·
    // abs · sqrt, step(kante, v) = v ≥ kante, glatt(a, b, v), clamp01, wahl(c, a, b) = c ? a : b mit c ∈ {0, 1}, zufall(saat, i, j, k)
    // = `zufall` für ganze i, j, k (im Shader dieselben 32-Bit-Ganzzahl-Schritte), rausch(x, y, z) = `rauschRaum` (im Shader
    // EINE Probe im Rausch-Atlas). Die Reihenfolge der Rechnung ist die des Gesetzes vor dem Rechenwerk. Ein Rauschen rechnet
    // das Rechenwerk nie aus Hash-Zügen nach (das Rausch-Gesetz: bis K17-2 Nachbesserung 1 wellte ein Wert-Rauschen aus acht
    // Ziehungen die Bänke im Fragment).
    // DIE FALTE (K17-3): falte(n, start, schritt) = der Zustand nach n Schritten, schritt(q, zustand) → der neue Zustand (eine
    // Liste, q = 0 … n − 1). Wo das Gesetz dieselbe Rechnung über Nachbarn wiederholt (die neun Zellen des Schutts, die vier
    // Bank-Grenzen der Lage), schreibt es sie EINMAL: die Zahl rechnet die Schleife, der Shader trägt EINE Schleife statt
    // n ausgeschriebener Kopien (seit K17 stand jede Ziehung 78-mal im Boden-Programm: 96 050 → 149 521 Zeichen WGSL, und
    // swiftshader übersetzte sie vor dem ersten Bild — die Prüfbühne S0 riss ihre Frist). fest(v) = v: ein Wert, den das Gesetz
    // mehrfach liest, steht im Shader als EINE Variable (r184 baut einen Knoten in einer Schleife je Leser neu).
    const ZAHL = Object.freeze({
        fest: (v) => v,
        falte: (n, start, schritt) => {
            let z = start;
            for (let q = 0; q < n; q++) z = schritt(q, z);
            return z;
        },
        add: (a, b) => a + b,
        sub: (a, b) => a - b,
        mul: (a, b) => a * b,
        div: (a, b) => a / b,
        min: (a, b) => Math.min(a, b),
        max: (a, b) => Math.max(a, b),
        floor: Math.floor,
        sin: Math.sin,
        exp: Math.exp,
        abs: Math.abs,
        sqrt: Math.sqrt,
        step: (e, v) => (v >= e ? 1 : 0),
        glatt: glatt,
        clamp01: (v) => (v < 0 ? 0 : v > 1 ? 1 : v),
        wahl: (c, a, b) => (c ? a : b),
        zufall: zufall,
        rausch: rauschRaum,
    });
    // Wert-Rauschen [0, 1] im Gitter der Kante 1 (trilinear, geglättet) — rein, deterministisch, ohne Saat-Strom. NUR im Vertex
    // (Flechte und Moos des Netzes): es zieht acht Hashes je Wert und hat darum kein Rechenwerk — der Pixel liest das EINE
    // Gradienten-Rauschen (`rausch`).
    function wert3(x, y, z, sh) {
        const ix = Math.floor(x),
            iy = Math.floor(y),
            iz = Math.floor(z);
        let fx = x - ix,
            fy = y - iy,
            fz3 = z - iz;
        fx = fx * fx * (3 - 2 * fx);
        fy = fy * fy * (3 - 2 * fy);
        fz3 = fz3 * fz3 * (3 - 2 * fz3);
        const e = (i, j, k) => zufall(sh, ix + i, iy + j, iz + k);
        const lerp = (a, b, t) => a + (b - a) * t;
        const x00 = lerp(e(0, 0, 0), e(1, 0, 0), fx);
        const x10 = lerp(e(0, 1, 0), e(1, 1, 0), fx);
        const x01 = lerp(e(0, 0, 1), e(1, 0, 1), fx);
        const x11 = lerp(e(0, 1, 1), e(1, 1, 1), fx);
        return lerp(lerp(x00, x10, fy), lerp(x01, x11, fy), fz3);
    }
    const fzO = (o, a, b, c) => o.zufall(FELS_SAAT, a, b, c);
    // Die Paket-Grenze k (m, in der Schicht-Höhe).
    const paketGrenzeO = (o, k) => o.mul(o.add(k, o.mul(o.sub(fzO(o, k, 31, 0), 0.5), FELS.paketStreu)), FELS.paket);
    // Das Paket an der Schicht-Höhe s (die Grenzen wandern um weniger als ein halbes Paket: Nachbarn genügen).
    function paketAnO(o, s) {
        const k = o.fest(o.floor(o.div(s, FELS.paket)));
        return o.add(o.sub(k, o.sub(1, o.step(paketGrenzeO(o, k), s))), o.step(paketGrenzeO(o, o.add(k, 1)), s));
    }
    const paketAn = (s) => paketAnO(ZAHL, s);
    // Die Bank-Mächtigkeit im Paket p (m): log-gleich in `paketDicke`.
    const _lnD0 = Math.log(FELS.paketDicke[0]),
        _lnDq = Math.log(FELS.paketDicke[1] / FELS.paketDicke[0]);
    const paketBankO = (o, p) => o.mul(FELS.bank, o.exp(o.add(_lnD0, o.mul(_lnDq, fzO(o, p, 37, 0)))));
    // Die Grenze i der Bänke im Paket p (in Bänken des Pakets ab der Paket-Grenze 0) an der Lage (h1 im Streichen, h2 quer):
    // gezogen um ± bankStreu/2, gewellt um ± fugeWelle (zwei Sinus, je Fuge Wellenlänge und Phase). Die Paket-Grenze (i ≤ 0)
    // wellt nur mit der großen Welle.
    function bankGrenzeO(o, p, i, h1, h2) {
        const F = FELS;
        const l1 = o.add(F.fugeLambda[0], o.mul(F.fugeLambda[1] - F.fugeLambda[0], fzO(o, p, i, 43)));
        const w = o.add(
            o.mul(0.65, o.sin(o.mul(TAU, o.add(o.div(h1, l1), fzO(o, p, i, 47))))),
            o.mul(0.35, o.sin(o.mul(TAU, o.add(o.div(h2, o.mul(0.61, l1)), fzO(o, p, i, 53)))))
        );
        const in0 = o.step(0.5, i);
        return o.add(
            o.add(i, o.mul(in0, o.mul(o.sub(fzO(o, p, i, 41), 0.5), F.bankStreu))),
            o.mul(in0, o.mul(F.fugeWelle, w))
        );
    }
    // Klafft die Fuge i des Pakets p an der Lage? (0 = ausgekeilt … 1 = offen; `fugeOffen` der Länge klafft)
    const _offenC = Math.cos(Math.PI * FELS.fugeOffen);
    const fugeOffenO = (o, p, i, h1, h2) =>
        o.glatt(
            _offenC - 0.25,
            _offenC + 0.25,
            o.sin(o.mul(TAU, o.add(o.div(o.add(h1, o.mul(0.5, h2)), FELS.fugeOffenLambda), fzO(o, p, i, 59))))
        );
    // DIE LAGE IM FELS an (x, y, z) mit der großen Welle `welle` (± 1, Bänke × `fein.welle`): Paket, Bank, die Mächtigkeit der
    // Bank hier und der Abstand zur Fuge unten und oben (m). Die Bank zwischen den Grenzen j − 1 … j + 2 (die Grenzen wandern
    // um weniger als 0,65 Bänke): die oberste darunter, die unterste darüber — wo sich zwei Fugen kreuzen, keilt die Bank aus.
    function felsLageO(o, x, y, z, welle, aus, G) {
        const F = FELS;
        const h1 = o.fest(o.add(o.mul(x, G.cs), o.mul(z, G.sn))),
            h2 = o.fest(o.sub(o.mul(z, G.cs), o.mul(x, G.sn)));
        const s = o.fest(o.add(bankYO(o, G, y, h1), o.mul(o.mul(welle, F.fein.welle), F.bank)));
        const p = o.fest(paketAnO(o, s));
        const pa = o.fest(paketGrenzeO(o, p));
        const d = o.fest(paketBankO(o, p));
        const u = o.fest(o.div(o.sub(s, pa), d));
        const top = o.div(o.sub(paketGrenzeO(o, o.add(p, 1)), pa), d);
        const j = o.fest(o.floor(u));
        // die vier Grenzen j − 1 … j + 2 in EINER Falte (q = 0 … 3): die erste ist die Untergrenze, die zweite und dritte zählen
        // unten, wo u über ihnen liegt (ist1, ist2), sonst oben, die vierte ist die Obergrenze — min und max sind exakt, die
        // Reihenfolge der Falte gibt dieselben Zahlen wie die vier ausgeschriebenen Grenzen
        const [lo, hiB, ist1, ist2] = o.falte(4, [-1e9, 1e9, 0, 0], (q, z) => {
            const b = o.fest(bankGrenzeO(o, p, o.add(o.sub(j, 1), q), h1, h2));
            const erst = o.sub(1, o.step(0.5, q)),
                letzt = o.step(2.5, q);
            const mitte = o.sub(o.sub(1, erst), letzt);
            const ist = o.fest(o.mul(o.step(b, u), mitte));
            return [
                o.wahl(erst, b, o.max(z[0], o.wahl(ist, b, -1e9))),
                o.min(z[1], o.wahl(mitte, o.wahl(ist, 1e9, b), o.wahl(letzt, b, 1e9))),
                o.wahl(o.mul(mitte, o.sub(1, o.step(1.5, q))), ist, z[2]),
                o.wahl(o.mul(mitte, o.step(1.5, q)), ist, z[3]),
            ];
        });
        const hi = o.fest(o.min(hiB, top));
        aus.s = s;
        aus.h1 = h1;
        aus.h2 = h2;
        aus.paket = p;
        aus.bank = o.fest(o.sub(o.add(j, ist2), o.sub(1, ist1)));
        aus.d = d;
        aus.dicke = o.mul(o.sub(hi, lo), d);
        aus.unten = o.fest(o.mul(o.sub(u, lo), d));
        aus.oben = o.fest(o.mul(o.sub(hi, u), d));
        return aus;
    }
    const felsLage = (x, y, z, welle, aus, G) => felsLageO(ZAHL, x, y, z, welle || 0, aus, G);
    const _lage = { s: 0, h1: 0, h2: 0, paket: 0, bank: 0, d: 0, dicke: 0, unten: 0, oben: 0 };

    // DIE SCHICHTFOLGE (karte2.planet.zeit.archiv#3–#5): das Gestein trägt Zeit. Die bereiste Geschichte eines Orts (je Zeit die Antwort
    // des Planeten: Land oder Meer, Höhe, Küstenabstand, Niederschlag, Orogen — planet-ort am Faden) ist EIN Ablagerungsgesetz: je
    // Abschnitt das Milieu, aus ihm die Fazies und ihre Rate; Meer, Sumpf und Salzpfanne legen ab, das Land trägt ab. Der Stapel
    // wächst von alt nach jung (Superposition, Steno 1669), der Abtrag frisst von oben (die Diskordanz: die Lücke trägt ihre
    // Phasen beim Namen). Die Schichtfolge ist eine reine Funktion der Geschichte — ihre Tiefe im Spiel ist Erd-m × `stauchung` des
    // Planeten (planetOrt `stauchung`, nie eine eigene Zahl), ihr Kopf `datumY` die Oberfläche des Orts heute im Spiel.
    // Die Raten (Erd-m je Ma, über Ma-Spannen gemittelt — die Rate fällt mit der Spanne, Sadler 1981): Karbonat-Schelf 30
    // (Sadler 1981: Flachmeer 10–100 m/Ma über 1 Ma), Küsten-Klastika 60 (Sadler 1981), Tiefsee-Schlamm 4 (pelagisch 1–10 mm/ka,
    // Berger 1974), Salzpfanne 50 (Warren 2006: Evaporit-Becken über Ma 10–100 m/Ma), Torf zu Kohle 40 (Torf ≈ 1 mm/a, Kompaktion
    // ≈ 10:1, nur jeder dritte Sumpf-Abschnitt hält — Diessel 1992), Dünen-Sand 20 (Rotliegend-Erg, Glennie 1972); Abtrag am
    // flachen Land 12 (Portenga & Bierman 2011: Median der Aufschluss-Abtragsraten 12 m/Ma), im aktiven Orogen 500 (Montgomery &
    // Brandon 2002: 100–1 000 m/Ma).
    const SCHICHTFOLGE = Object.freeze({
        // die Geschichte ab dem Beginn des Phanerozoikums (ICS-Tafel 2023: Basis Kambrium 538,8 Ma) in Schritten von 10 Ma bis zur
        // Zeit der Welt (`schichtZeiten`): 55 Fragen an den Planeten je Ort
        anfangMa: -540,
        schrittMa: 10,
        rate: Object.freeze({ karbonat: 30, klastisch: 60, tiefsee: 4, evaporit: 50, kohle: 40, aeolisch: 20 }),
        abtrag: Object.freeze({ flach: 12, orogen: 500 }),
        schelfM: -200, // die Schelfkante (Erd-m): darunter die Tiefsee
        kuesteKm: 60, // bis hier trägt der Fluss Sand ins Meer (die Klastika), weiter draußen das Karbonat
        wuesteMm: 250, // die Wüste: Niederschlag < 250 mm im Jahr (Meigs 1953, arid)
        pfanneM: 300, // die Salzpfanne liegt tief (Erd-m), höher weht der Sand
        sumpfMm: 1000, // der Sumpf: nass …
        sumpfM: 50, // … und flach über dem Meer (Erd-m)
    });
    // die Fazies je Milieu: das Gestein, das sie hinterlässt, und das Milieu, als das die Station es liest (meer · wueste · land)
    const SCHICHT_FAZIES = Object.freeze({
        karbonat: Object.freeze({ gestein: "Kalkstein", milieu: "meer" }),
        klastisch: Object.freeze({ gestein: "Sandstein", milieu: "meer" }),
        tiefsee: Object.freeze({ gestein: "Tonstein", milieu: "meer" }),
        evaporit: Object.freeze({ gestein: "Evaporit", milieu: "wueste" }),
        aeolisch: Object.freeze({ gestein: "Dünensandstein", milieu: "wueste" }),
        kohle: Object.freeze({ gestein: "Kohle", milieu: "land" }),
        abtrag: Object.freeze({ gestein: null, milieu: "land" }),
        grund: Object.freeze({ gestein: "Grundgebirge", milieu: null }),
    });
    // DAS MILIEU EINES ABSCHNITTS aus der Antwort des Planeten { land, hoeheM, kuesteKm, orogenAktiv } und dem Niederschlag des
    // Orts (`niederschlagMm`: das Ort-Gesetz jener Zeit, `ortGesetz(teil).klimaHeute` — die EINE Klima-Tafel) → die Fazies und
    // ihre Rate (Ablage > 0, Abtrag < 0, Erd-m je Ma). Laut, wenn eine Zahl fehlt.
    function schichtMilieu(p) {
        for (const k of ["hoeheM", "kuesteKm", "niederschlagMm"])
            if (!Number.isFinite(p[k])) throw new Error(`gelaende-core schichtfolge: der Abschnitt trägt ${k} nicht`);
        const S = SCHICHTFOLGE;
        let fazies;
        if (!p.land) fazies = p.hoeheM < S.schelfM ? "tiefsee" : Math.abs(p.kuesteKm) < S.kuesteKm ? "klastisch" : "karbonat";
        else if (p.orogenAktiv) fazies = "abtrag";
        else if (p.niederschlagMm < S.wuesteMm) fazies = p.hoeheM < S.pfanneM ? "evaporit" : "aeolisch";
        else if (p.niederschlagMm >= S.sumpfMm && p.hoeheM < S.sumpfM) fazies = "kohle";
        else fazies = "abtrag";
        const rate = fazies === "abtrag" ? -(p.orogenAktiv ? S.abtrag.orogen : S.abtrag.flach) : S.rate[fazies];
        return { fazies, rate, art: fazies !== "abtrag" ? null : p.orogenAktiv ? "hebung" : "abtrag" };
    }
    // DIE SCHICHTFOLGE aus der Geschichte: `geschichte` = [{ zeitMa, land, hoeheM, kuesteKm, niederschlagMm, orogenAktiv }] nach der Zeit
    // aufsteigend (der letzte Abschnitt ist die Zeit der Welt — sein Milieu ist die Oberfläche, er legt nichts mehr ab),
    // `teil` = { stauchung, datumY, krusteAlterMa }. → { lagen (von oben: { oben, unten, obenM, untenM, vonMa, bisMa, fazies,
    // gestein, milieu, episode, lueckeUnten }), phasen, stauchung, datumY, grund } — `oben`/`unten` Erd-m unter dem Kopf,
    // `obenM`/`untenM` Spiel-m; `lueckeUnten` (oder null) = { vonMa, bisMa, phasen: [Index in `phasen`] } die Diskordanz unter
    // der Lage. Kosten: ein Durchgang über die Abschnitte.
    function schichtfolge(geschichte, teil) {
        if (!Array.isArray(geschichte) || geschichte.length < 2)
            throw new Error("gelaende-core schichtfolge: die Geschichte braucht ≥ 2 Abschnitte");
        if (!teil || !(teil.stauchung > 0) || !Number.isFinite(teil.datumY))
            throw new Error("gelaende-core schichtfolge: Stauchung und Kopf (datumY) fehlen");
        const stapel = []; // von unten nach oben
        const phasen = [];
        let offen = null; // die Diskordanz, die die nächste Lage unten trägt
        let episode = 0;
        for (let i = 0; i + 1 < geschichte.length; i++) {
            const a = geschichte[i],
                b = geschichte[i + 1];
            const dt = b.zeitMa - a.zeitMa;
            if (!(dt > 0)) throw new Error(`gelaende-core schichtfolge: die Geschichte steigt nicht (${a.zeitMa} → ${b.zeitMa})`);
            const m = schichtMilieu(a);
            if (m.rate > 0) {
                const top = stapel[stapel.length - 1];
                if (top && !offen && top.fazies === m.fazies && top.bisMa === a.zeitMa) {
                    top.dicke += m.rate * dt;
                    top.bisMa = b.zeitMa;
                } else {
                    stapel.push({ fazies: m.fazies, vonMa: a.zeitMa, bisMa: b.zeitMa, dicke: m.rate * dt, episode: episode++, lueckeUnten: offen });
                    offen = null;
                }
                continue;
            }
            // der Abtrag: frisst von oben, die gefressene Lage endet älter (das Alter in der Lage linear)
            // eine ganz gefressene Lage reicht ihre Lücke weiter: die Diskordanzen verschmelzen, ihre Phasen bleiben beim Namen
            let weg = -m.rate * dt;
            let vorher = offen ? offen.phasen : [];
            let leerVon = offen && !stapel.length ? offen.vonMa : geschichte[0].zeitMa;
            while (weg > 0 && stapel.length) {
                const t = stapel[stapel.length - 1];
                if (t.dicke > weg) {
                    t.bisMa = t.vonMa + ((t.bisMa - t.vonMa) * (t.dicke - weg)) / t.dicke;
                    t.dicke -= weg;
                    weg = 0;
                } else {
                    weg -= t.dicke;
                    stapel.pop();
                    if (t.lueckeUnten) vorher = t.lueckeUnten.phasen.concat(vorher);
                    leerVon = t.lueckeUnten ? t.lueckeUnten.vonMa : geschichte[0].zeitMa;
                }
            }
            const ph = phasen.push({ vonMa: a.zeitMa, bisMa: b.zeitMa, art: m.art }) - 1;
            offen = {
                vonMa: stapel.length ? stapel[stapel.length - 1].bisMa : leerVon,
                bisMa: b.zeitMa,
                phasen: vorher.concat([ph]),
            };
        }
        const sv = teil.stauchung;
        const lagen = [];
        let tiefe = 0;
        for (let k = stapel.length - 1; k >= 0; k--) {
            const t = stapel[k];
            const f = SCHICHT_FAZIES[t.fazies];
            lagen.push({
                oben: tiefe,
                unten: tiefe + t.dicke,
                obenM: tiefe * sv,
                untenM: (tiefe + t.dicke) * sv,
                vonMa: t.vonMa,
                bisMa: t.bisMa,
                fazies: t.fazies,
                gestein: f.gestein,
                milieu: f.milieu,
                episode: t.episode,
                lueckeUnten: t.lueckeUnten ? Object.freeze(t.lueckeUnten) : null,
            });
            tiefe += t.dicke;
        }
        const alt = geschichte[0].zeitMa;
        return Object.freeze({
            lagen: Object.freeze(lagen.map(Object.freeze)),
            phasen: Object.freeze(phasen.map(Object.freeze)),
            stauchung: sv,
            datumY: teil.datumY,
            jetztMa: geschichte[geschichte.length - 1].zeitMa,
            oberflaeche: schichtMilieu(geschichte[geschichte.length - 1]).fazies,
            // unter der ältesten Lage das Grundgebirge: älter als die Geschichte (die Kruste des Orts, wenn der Planet sie nennt)
            grund: Object.freeze({ obenM: tiefe * sv, alterMa: Number.isFinite(teil.krusteAlterMa) ? -Math.abs(teil.krusteAlterMa) : alt, lueckeUnten: null }),
            offen: offen ? Object.freeze(offen) : null,
        });
    }
    // DIE ZEITEN DER GESCHICHTE eines Orts zur Zeit der Welt `jetztMa`: ab `anfangMa` je `schrittMa`, zuletzt die Zeit der Welt.
    function schichtZeiten(jetztMa) {
        const F = SCHICHTFOLGE;
        const z = [];
        for (let t = F.anfangMa; t < jetztMa; t += F.schrittMa) z.push(t);
        z.push(jetztMa);
        return z;
    }
    // DIE SCHICHTFOLGE AUS DEN ANTWORTEN DES PLANETEN: `antworten` = die Antworten von planet-ort (voxel-worker
    // `planetOrtAuftrag`) an EINEM Ort zu aufsteigenden Zeiten; je Antwort der Niederschlag aus dem Ort-Gesetz jener Zeit
    // (`ortGesetz(teil).klimaHeute.niederschlagMm`), Stauchung und Kruste aus der jüngsten; der Kopf liegt auf der Höhe des Orts
    // in jener Zeit über dem Meer `waterLevel` (Erd-Höhe × Stauchung). Der EINE Weg für jeden Leser (Spiel und Station).
    function schichtfolgeAus(antworten, waterLevel) {
        if (!Number.isFinite(waterLevel)) throw new Error("gelaende-core schichtfolgeAus: der Meeresspiegel fehlt");
        const geschichte = antworten.map((a) => ({
            zeitMa: a.zeitMa,
            land: a.land,
            hoeheM: a.hoeheM,
            kuesteKm: a.kuesteKm,
            niederschlagMm: ortGesetz({
                samen: a.samen,
                version: a.version,
                breite: a.breite,
                laenge: a.laenge,
                zeitMa: a.zeitMa,
                delta: a.delta,
            }).klimaHeute.niederschlagMm,
            orogenAktiv: a.orogenAktiv,
        }));
        const j = antworten[antworten.length - 1];
        return schichtfolge(geschichte, {
            stauchung: j.stauchung,
            datumY: waterLevel + Math.max(0, j.hoeheM) * j.stauchung,
            krusteAlterMa: j.krusteAlterMa,
        });
    }
    // DIE LAGE IN DER SCHICHTFOLGE an der Tiefe `tiefeM` (Spiel-m unter dem Kopf) → { fazies, gestein, milieu, alterMa, episode, lage }
    // (`lage` = Index, −1 = Grundgebirge; über dem Kopf, im Abgetragenen, die oberste Lage). Das Alter wächst in der Lage linear
    // mit der Tiefe (die Rate des Abschnitts ist über ihn gleich).
    function schichtfolgeAn(S, tiefeM, aus) {
        aus = aus || {};
        const L = S.lagen;
        const d = tiefeM > 0 ? tiefeM : 0;
        let k = 0;
        while (k < L.length && L[k].untenM <= d) k++;
        if (k >= L.length) {
            aus.fazies = "grund";
            aus.gestein = SCHICHT_FAZIES.grund.gestein;
            aus.milieu = null;
            aus.alterMa = S.grund.alterMa;
            aus.episode = -1;
            aus.lage = -1;
            return aus;
        }
        const l = L[k];
        const u = (d - l.obenM) / Math.max(1e-9, l.untenM - l.obenM);
        aus.fazies = l.fazies;
        aus.gestein = l.gestein;
        aus.milieu = l.milieu;
        aus.alterMa = l.bisMa + (l.vonMa - l.bisMa) * u;
        aus.episode = l.episode;
        aus.lage = k;
        return aus;
    }
    // DIE LAGE IM FELS DER WELT: (x, y, z) der Lage L → die Bank-Fläche `s` des Fels-Gesetzes (dieselbe, die Paket und Bank
    // zeichnet: Einfallen und Falte des Orts, `felsGeologie`) und ihre Tiefe unter dem Kopf der Schichtfolge — die Falte hebt alte
    // Lagen in ihren Kern, das Tal schneidet tiefer in die Zeit. → `schichtfolgeAn` an jener Tiefe, dazu `s` und `tiefeM`.
    function schichtfolgeBei(S, L, x, y, z, aus) {
        const G = felsGeologie(L);
        const s = bankYO(ZAHL, G, y, x * G.cs + z * G.sn);
        aus = schichtfolgeAn(S, S.datumY - s, aus);
        aus.s = s;
        aus.tiefeM = S.datumY - s;
        return aus;
    }
    // DIE FUNDE EINER LAGE (Karte 2 leben.evolution.fossil S1–S2): das Fossil ist ein Zeuge des Baums — die Lage `lage` der
    // Schichtfolge `S` (der Index, wie `schichtfolgeAn` ihn nennt) trägt jede Art des Baums, die in ihrem Milieu lebte, solange
    // sie abgelagert wurde (Steno 1669: die Lage schließt ein, was zu ihrer Zeit lebte; Smith 1816: die Lage folgt ihren Fossilien).
    // Nur abgelagertes Gestein trägt Funde: das Grundgebirge (`lage` −1) und der Abtrag (keine Lage) tragen keine. Der Baum des
    // Samens gehört dem Leben, nie dem Gelände — er kommt als Argument: `baum` = [{ art, vonMa, bisMa, milieu }] (Ma in der Zeit der
    // Schichtfolge; ohne `bisMa` lebt die Art bis zur Zeit der Welt; `milieu` eines oder eine Liste aus meer · wueste · land wie
    // `SCHICHT_FAZIES`). Fehlt der Baum oder die Lage, gibt es keinen Fund und keinen Wurf; eine Art ohne Namen, Anfang oder Milieu
    // bricht laut. → [{ art, alterMa, tiefeM, lage, fazies, gestein, milieu }]: das Alter in der Mitte der Zeit, die Art und Lage
    // teilen, die Tiefe (Spiel-m unter dem Kopf) aus dem Alter, linear in der Lage wie `schichtfolgeAn` — der jüngere Fund liegt
    // höher (die Superposition).
    function fossilAn(S, lage, baum) {
        const l = S && Array.isArray(S.lagen) && Array.isArray(baum) ? S.lagen[lage] : null;
        if (!l || !l.milieu) return [];
        const funde = [];
        for (const a of baum) {
            const ms = a && (Array.isArray(a.milieu) ? a.milieu : [a.milieu]);
            if (!a || typeof a.art !== "string" || !Number.isFinite(a.vonMa) || !ms.every((m) => m === "meer" || m === "wueste" || m === "land"))
                throw new Error(`gelaende-core fossilAn: die Art ${a && a.art} trägt Namen, Anfang (vonMa) oder Milieu nicht`);
            if (!ms.includes(l.milieu)) continue;
            const von = Math.max(l.vonMa, a.vonMa);
            const bis = Math.min(l.bisMa, Number.isFinite(a.bisMa) ? a.bisMa : S.jetztMa);
            if (!(bis > von)) continue;
            const alterMa = (von + bis) / 2;
            const u = (l.bisMa - alterMa) / Math.max(1e-9, l.bisMa - l.vonMa);
            funde.push({ art: a.art, alterMa, tiefeM: l.obenM + (l.untenM - l.obenM) * u, lage, fazies: l.fazies, gestein: l.gestein, milieu: l.milieu }); // prettier-ignore
        }
        return funde;
    }
    // In der Kluft (0..1, 1 = Mitte): u in Kluft-Abständen, b die halbe Breite.
    const inKluftO = (o, u, b) => o.clamp01(o.sub(1, o.div(o.abs(o.sub(u, o.floor(o.add(u, 0.5)))), b)));
    // Die Kanten und Klüfte an einer Lage: die Kehle über der Fuge (dunkel), die Oberkante unter der nächsten (hell), die
    // Kluft (dunkel) — je 0..1, ohne Mittel. aus = { kehle, rand, kluft }.
    function felsKantenO(o, L, aus) {
        const F = FELS;
        const p = L.paket,
            k = L.bank;
        const kw = o.fest(o.mul(
            o.mul(F.kehle, o.add(1, o.mul(F.fugeStreu, o.sub(o.mul(2, fzO(o, p, k, 19)), 1)))),
            fugeOffenO(o, p, k, L.h1, L.h2)
        ));
        const kIn = o.mul(o.sub(1, o.step(kw, 1e-4)), o.sub(1, o.step(kw, L.unten)));
        const ke = o.fest(o.wahl(kIn, o.sub(1, o.div(L.unten, o.max(kw, 1e-4))), 0));
        aus.kehle = o.mul(ke, ke);
        const rw = o.fest(o.mul(F.rand, fugeOffenO(o, p, o.add(k, 1), L.h1, L.h2)));
        const rIn = o.mul(o.sub(1, o.step(rw, 1e-4)), o.sub(1, o.step(rw, L.oben)));
        const t = o.fest(o.wahl(rIn, o.sub(1, o.div(L.oben, o.max(rw, 1e-4))), 0));
        aus.rand = o.mul(o.mul(4, t), o.sub(1, t));
        const kd = o.fest(o.mul(F.kluft, o.add(F.kluftDicht[0], o.mul(F.kluftDicht[1] - F.kluftDicht[0], fzO(o, p, 29, 0)))));
        const kb = o.fest(o.mul(F.kluftBreite, o.add(0.5, fzO(o, p, k, 71))));
        const v = 2 * F.kluftVersatz;
        const u1 = o.add(o.add(o.div(o.add(L.h1, o.mul(L.s, F.kluftSchraeg)), kd), fzO(o, p, 13, 0)), o.mul(o.sub(fzO(o, p, k, 61), 0.5), v));
        const u2 = o.add(
            o.add(o.div(o.sub(L.h2, o.mul(o.mul(0.6, L.s), F.kluftSchraeg)), kd), fzO(o, p, 17, 0)),
            o.mul(o.sub(fzO(o, p, k, 67), 0.5), v)
        );
        const ik = o.fest(o.wahl(o.sub(1, o.step(F.kluftAnteil, fzO(o, p, k, 23))), o.max(inKluftO(o, u1, kb), inKluftO(o, u2, kb)), 0));
        aus.kluft = o.mul(ik, ik);
        return aus;
    }
    const felsKanten = (L, aus) => felsKantenO(ZAHL, L, aus);
    const _kanten = { kehle: 0, rand: 0, kluft: 0 };
    // DER FEIN-TERM DES FELSENS relativ zum Mittel, das der Vertex trägt (`felsMittelWerte`): `bank` = Helligkeit × helle Bank
    // × Kluft, `kante` = Kehle × Oberkante — je mit dem Mittel 1. B = `felsBasis` (die Töne der dunklen Lage und der hellen
    // Bank relativ zum Grundton). Die große Welle ist DASSELBE Gradienten-Rauschen wie im Vertex (`felsFarbe`, `rausch`) —
    // `felsWelle` an (x, y, z); wer sie schon trägt, reicht sie als `w` (der Shader liest sie EINMAL im Rausch-Atlas, außerhalb
    // der Fels-Funktion: K17-3).
    function felsWelleO(o, x, y, z, G) {
        const F = FELS;
        const sy = bankYO(o, G, y, o.add(o.mul(x, G.cs), o.mul(z, G.sn)));
        return o.mul(F.fein.rausch, o.rausch(o.mul(x, F.fein.xz), o.div(o.mul(sy, F.fein.y), F.bank), o.mul(z, F.fein.xz)));
    }
    // DER KÖRPER DER FELSWAND (C14): die Wand steht nicht als Platte — die harte (sandige) Bank steht als Rippe vor, die weiche
    // tritt als Kehle zurück (Ramsay 1974: Kompetenz-Kontrast; Kante gerundet in `kante`), Störungen zerlegen die Wand in Schollen
    // (Breite `scholle`, gegeneinander versetzt und gekippt), an ihrer Grenze schneidet die Rinne ein. Eine Funktion aus (x, y, z)
    // und der Geologie G, gelesen von der Felswand des Studios; die Normale der Wand gibt den Rest. → der Versatz senkrecht zur Wand (m)
    // Die Spanne ist die der Kliffwand am Meer, nicht die des Handstücks: erst der dreifache Versatz trägt den Schatten in den
    // Kontrast des Fotos (Millook Haven, σL* 20; Vorversuch C14: × 1 → 9,8, × 3 → 13,4 bei 2AFC 98,1 → 96 %).
    const WAND = Object.freeze({ rippe: 1.35, kehle: 0.66, kante: 0.12, scholle: 17, versatz: 4.2, kipp: 0.18, stoerFall: 0.3, rinne: [3.6, 10.5], rinneBreite: 4.8 }); // prettier-ignore
    const WAND_SPANNE = Object.freeze([
        WAND.rippe + WAND.kehle,
        WAND.rippe + WAND.kehle + 2 * WAND.versatz + WAND.kipp * WAND.scholle + WAND.rinne[1],
    ]);
    // DER SANDANTEIL DER FOLGE (C14) — der Anteil der harten Bank ist ein Wert der Geologie, keine Konstante des Stoffs: die gefaltete
    // Turbidit-Folge trägt die Hälfte Sandstein (BGS Lexicon, Crackington Fm.: Sandstein 20–75 %; Bouma 1962), die flach lagernde
    // Heimat `FELS.akzentAnteil`. Körper (felsWandZO), Farbe (felsKette) und Fein-Term (felsFeinO) lesen DIESE Funktion. → 0..1
    const FELS_SAND_FALTE = 0.5;
    const felsSandO = (o, G) => o.add(FELS.akzentAnteil, o.mul(FELS_SAND_FALTE - FELS.akzentAnteil, o.step(1e-6, G.amp)));
    // Die SPREIZUNG der Folge: der Tonstein der Turbidite ist dunkelgrau, der Sandstein hell (BGS Lexicon, Crackington Fm.) — die
    // Bank-Farbe spreizt sich um ihr Mittel, das Mittel bleibt; Millook Haven σL* 19,5 bei L* 36 (Heimat 1, die Falte FELS_SPREIZ_FALTE).
    const FELS_SPREIZ_FALTE = 3;
    const felsSpreizO = (o, G) => o.add(1, o.mul(FELS_SPREIZ_FALTE - 1, o.step(1e-6, G.amp)));
    // `lage`: die Lage des Fein-Terms (`felsFeinO(…).lage`) — der Boden des Spiels rechnet Körper und Farbe aus EINER Lage (B19)
    function felsWandZO(o, G, x, y, z, aus, lage) {
        const L = lage || felsLageO(o, x, y, z, felsWelleO(o, x, y, z, G), {}, G);
        const hart = o.fest(o.sub(1, o.step(felsSandO(o, G), fzO(o, L.paket, L.bank, 5))));
        const rand = o.glatt(0, WAND.kante, o.min(L.unten, L.oben));
        const bank = o.fest(o.mul(rand, o.sub(o.mul(hart, WAND.rippe + WAND.kehle), WAND.kehle)));
        const xs = o.div(o.add(x, o.mul(WAND.stoerFall, y)), WAND.scholle);
        const b = o.fest(o.floor(xs)),
            f = o.fest(o.sub(xs, b));
        const scholle = o.add(
            o.mul(o.sub(o.mul(2, fzO(o, b, 61, 0)), 1), WAND.versatz),
            o.mul(o.mul(o.sub(o.mul(2, fzO(o, b, 67, 0)), 1), WAND.kipp * WAND.scholle), o.sub(f, 0.5))
        );
        const grenze = o.add(b, o.step(0.5, f)),
            tief = o.add(WAND.rinne[0], o.mul(WAND.rinne[1] - WAND.rinne[0], fzO(o, grenze, 71, 0)));
        const rinne = o.mul(tief, o.sub(1, o.glatt(0, WAND.rinneBreite, o.mul(o.min(f, o.sub(1, f)), WAND.scholle))));
        if (aus) {
            aus.bank = bank;
            aus.hart = hart;
        }
        return o.sub(o.add(bank, scholle), rinne);
    }
    const felsWandZ = (G, x, y, z, aus) => felsWandZO(ZAHL, G, x, y, z, aus);
    // DER NERV DER WAND (C14): trägt die gesetzte Wand Körper? Die Spanne ihres Versatzes (hi − lo, m) liegt zwischen Rippe +
    // Kehle (darunter ist sie die flache Platte, Ramsay 1974) und dem Höchsten aus Bank, Scholle und Rinne. → null oder der Grund
    function felsWandHaelt(lo, hi) {
        const sp = hi - lo;
        if (!(sp >= WAND_SPANNE[0])) return `Relief ${sp.toFixed(2)} m unter ${WAND_SPANNE[0].toFixed(2)} m — die Wand ist eine Platte`;
        if (!(sp <= WAND_SPANNE[1] + 1e-6)) return `Relief ${sp.toFixed(2)} m über ${WAND_SPANNE[1].toFixed(2)} m`;
        return null;
    }
    // DER SELBSTTEST: die Platte (0 m) und der Absturz (30 m) feuern, die Wand des Gesetzes bleibt still. → [] oder die Verstöße
    function felsWandHaeltSelbsttest() {
        const v = [];
        if (!felsWandHaelt(0, 0)) v.push("die Platte feuert nicht");
        if (!felsWandHaelt(-25, 5)) v.push("30 m feuern nicht");
        if (felsWandHaelt(-WAND.rinne[1] - WAND.versatz, WAND.rippe + WAND.versatz)) v.push("das Gesetz feuert");
        // der Körper aus der Lage des Fein-Terms ist byte-gleich dem Körper allein (EINE Lage, kein Zwilling, B19)
        const G = felsGeoFalte(1, 0, 0);
        const B = { basis: [0.3, 0.3, 0.3], akzent: [0.4, 0.4, 0.4], dunkel: [0.1, 0.1, 0.1] };
        for (let i = 0; i < 64; i++) {
            const x = i * 3.7 - 90,
                y = 40 + i * 1.3,
                z = i * 2.9 - 60;
            const L = felsFeinO(ZAHL, B, x, y, z, undefined, G).lage;
            if (felsWandZO(ZAHL, G, x, y, z, null, L) !== felsWandZ(G, x, y, z)) {
                v.push(`die Lage des Fein-Terms trägt einen anderen Körper bei ${x},${y},${z}`);
                break;
            }
        }
        return v;
    }
    // DER NERV DES SANDS (C14): der gezählte Anteil harter Bank einer gesetzten Wand liegt im Band der Turbidit-Folgen (BGS Lexicon,
    // Crackington Fm.: Sandstein 20–75 %) — darunter ist die Wand Tonstein ohne Rippe, darüber eine Sandstein-Platte. → null oder Grund
    const FELS_SAND_BAND = Object.freeze([0.2, 0.75]);
    function felsSandHaelt(anteil) {
        if (!(anteil >= FELS_SAND_BAND[0] && anteil <= FELS_SAND_BAND[1]))
            return `harte Bank ${((anteil || 0) * 100).toFixed(0)} % außerhalb ${FELS_SAND_BAND[0] * 100}–${FELS_SAND_BAND[1] * 100} % (BGS)`;
        return null;
    }
    // DER SELBSTTEST: Tonstein (0) und Platte (1) feuern, Heimat und Falte des Gesetzes bleiben still. → [] oder die Verstöße
    function felsSandHaeltSelbsttest() {
        const v = [];
        if (!felsSandHaelt(0)) v.push("Tonstein feuert nicht");
        if (!felsSandHaelt(1)) v.push("die Platte feuert nicht");
        if (felsSandHaelt(felsSandO(ZAHL, FELS_GEO_HEIMAT))) v.push("die Heimat feuert");
        if (felsSandHaelt(felsSandO(ZAHL, felsGeoFalte(1, 0, 0)))) v.push("die Falte feuert");
        return v;
    }
    function felsFeinO(o, B, x, y, z, welle, G) {
        const F = FELS;
        const FM = felsMittelWerte();
        const Yl = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
        const aRel = F.sandMisch * (Yl(B.akzent) / Yl(B.basis) - 1);
        const dRel = 1 - Yl(B.dunkel) / Yl(B.basis);
        const w = welle === undefined ? felsWelleO(o, x, y, z, G) : welle;
        const L = felsLageO(o, x, y, z, w, {}, G);
        const K = felsKantenO(o, L, {});
        const hell = o.div(o.add(1, o.mul(F.bankKontrast, o.sub(o.mul(2, fzO(o, L.paket, L.bank, 3)), 1))), FM.hell);
        const sand = felsSandO(o, G),
            spreiz = felsSpreizO(o, G);
        const mitte = o.mul(FM.akzent, o.div(sand, F.akzentAnteil));
        const hart = o.sub(1, o.step(sand, fzO(o, L.paket, L.bank, 5)));
        const akz = o.div(
            o.add(o.add(1, o.mul(aRel, o.mul(spreiz, hart))), o.mul(o.mul(aRel, o.sub(1, spreiz)), mitte)),
            o.add(1, o.mul(aRel, mitte))
        );
        const kluft = o.div(o.sub(1, o.mul(K.kluft, F.kluftDunkel * dRel)), 1 - FM.kluft * F.kluftDunkel * dRel);
        const kehle = o.div(o.sub(1, o.mul(K.kehle, F.fuge * dRel)), 1 - FM.kehle * F.fuge * dRel);
        const rh = F.randHell * (F.bleiche - 1);
        const rand = o.div(o.add(1, o.mul(K.rand, rh)), 1 + FM.rand * rh);
        return { bank: o.mul(o.mul(hell, akz), kluft), kante: o.mul(kehle, rand), lage: L };
    }
    // DER SCHUTT (`FELS.geroell`): Steine der Kante `korn` (Zellen-Rauschen in der Ebene des Hangs, je Zelle ein gezogener
    // Mittelpunkt), je Stein seine Helligkeit ± `kontrast`, zwischen den Steinen die Fuge (`spalt` der Kante) dunkel um `tiefe`
    // — sein Mittel ist `schuttMittel()`. Bis zur Nachbesserung 2 lagen achsparallele Würfel (`floor(wp / korn)`) als
    // Pixel-Mosaik auf dem Hang (σ/Mittel 0,127 gegen 0,72 der Geröll-Referenz).
    // Nachbesserung 3: gleich große Zellen mit gleich dunkler Fuge lasen sich als PFLASTER. Die Natur: die Steine streuen in
    // der Größe (je Stein sein Maß `groesse`, das Zellen-Rauschen gewichtet: ein großer Block nimmt den Nachbarn Platz), jeder
    // Stein ist eine Kuppe (zur Kante hin sieht er weniger Himmel: `kuppe`), und nur ein Teil der Fugen klafft (je Stein
    // `offen`) — und das Geröll als Ganzes wirft Schatten in sich: sein Mittel ist `schuttMittel()` < 1, nah wie fern.
    function schuttKornO(o, x, z) {
        const S = FELS.geroell;
        // die Ebene des Hangs leicht gewellt (`welle` Zellen): die Kanten der Steine runden, kein Vieleck-Mosaik
        const u0 = o.fest(o.div(x, S.korn)),
            v0 = o.fest(o.div(z, S.korn));
        const u = o.fest(o.add(u0, o.mul(S.welle, o.add(o.sin(o.add(o.mul(v0, 1.9), 1.1)), o.mul(0.6, o.sin(o.add(o.mul(u0, 0.73), o.mul(v0, 1.31))))))));
        const v = o.fest(o.add(v0, o.mul(S.welle, o.add(o.sin(o.add(o.mul(u0, 2.1), 0.7)), o.mul(0.6, o.sin(o.sub(o.mul(v0, 0.67), o.mul(u0, 1.23))))))));
        const iu = o.fest(o.floor(u)),
            iv = o.fest(o.floor(v));
        // die neun Zellen um (iu, iv) in EINER Falte (q = 0 … 8: a = ⌊q/3⌋ − 1 außen, b = q − 3⌊q/3⌋ − 1 innen); der Zustand ist
        // der nächste und der zweitnächste Abstand (im Maß des Steins), die Helligkeit und das Klaffen des nächsten
        const [d1, d2, hb, ho] = o.falte(9, [9, 9, 0.5, 0.5], (q, z) => {
            const qa = o.floor(o.div(q, 3));
            const ci = o.fest(o.add(iu, o.sub(qa, 1))),
                cj = o.fest(o.add(iv, o.sub(o.sub(q, o.mul(3, qa)), 1)));
            const du = o.fest(o.sub(o.add(ci, o.add(0.15, o.mul(0.7, o.zufall(FELS_SAAT ^ 0x5c, ci, cj, 0)))), u));
            const dv = o.fest(o.sub(o.add(cj, o.add(0.15, o.mul(0.7, o.zufall(FELS_SAAT ^ 0x5c, ci, cj, 1)))), v));
            const r = o.add(S.groesse[0], o.mul(S.groesse[1] - S.groesse[0], o.zufall(FELS_SAAT ^ 0x5c, ci, cj, 3)));
            const d = o.fest(o.div(o.sqrt(o.add(o.mul(du, du), o.mul(dv, dv))), r));
            const c = o.fest(o.step(d, z[0])); // näher als der bisher nächste (im Maß des Steins)
            return [
                o.min(z[0], d),
                o.wahl(c, z[0], o.min(z[1], d)),
                o.wahl(c, o.zufall(FELS_SAAT ^ 0x5c, ci, cj, 2), z[2]),
                o.wahl(c, o.zufall(FELS_SAAT ^ 0x5c, ci, cj, 4), z[3]),
            ];
        });
        // e: 1 in der Mitte des Steins, 0 an seiner Kante (die gewichtete Grenze liegt bei d1 = d2)
        const e = o.div(o.sub(d2, d1), o.add(d2, d1));
        const ke = o.sub(1, e);
        const kuppe = o.sub(1, o.mul(S.kuppe, o.mul(ke, ke)));
        const fuge = o.mul(o.step(1 - S.offen, ho), o.sub(1, o.glatt(0, S.spalt, e)));
        const stein = o.add(1, o.mul(S.kontrast, o.sub(o.mul(2, hb), 1)));
        return o.mul(o.mul(stein, kuppe), o.sub(1, o.mul(S.tiefe, fuge)));
    }
    let _schuttMittelMemo = 0;
    function schuttMittel() {
        if (_schuttMittelMemo) return _schuttMittelMemo;
        let m = 0;
        for (let i = 0; i < 96; i++) for (let j = 0; j < 96; j++) m += schuttKornO(ZAHL, i * 0.0731 + j * 0.0137, j * 0.0719 - i * 0.0113);
        _schuttMittelMemo = m / 9216;
        return _schuttMittelMemo;
    }
    // Die Mittel des Gesetzes (über die Lage gemittelt, EINMAL gezogen): was ein Netz trägt, das Bänke, Kanten oder Klüfte
    // nicht auflöst — der Vertex trägt sie, der Detail-Term im Shader rechnet relativ zu ihnen (sein Mittel ist der Vertex).
    let _felsMittelMemo = null;
    function felsMittelWerte() {
        if (_felsMittelMemo) return _felsMittelMemo;
        let n = 0,
            ke = 0,
            ra = 0,
            kl = 0,
            ak = 0,
            he = 0;
        for (let i = 0; i < 64; i++)
            for (let j = 0; j < 64; j++) {
                const L = felsLage(i * 2.71 + j * 0.37, (i * 64 + j) * 0.0617, j * 1.93 - i * 0.71, 0, _lage, FELS_GEO_HEIMAT);
                felsKanten(L, _kanten);
                ke += _kanten.kehle;
                ra += _kanten.rand;
                kl += _kanten.kluft;
                ak += fz(L.paket, L.bank, 5) < FELS.akzentAnteil ? 1 : 0;
                he += 1 + FELS.bankKontrast * (2 * fz(L.paket, L.bank, 3) - 1);
                n++;
            }
        _felsMittelMemo = Object.freeze({ kehle: ke / n, rand: ra / n, kluft: kl / n, akzent: ak / n, hell: he / n });
        return _felsMittelMemo;
    }
    // DIE FELS-FARBE an einem Punkt (linear, nach `out`): B = `felsBasis`; (x, y, z) die Lage (m, Welt oder Gestalt); n die
    // Normale; `krumm` die mittlere Krümmung (1/m, > 0 konvex — `felsKruemmung`); `himmel` die Himmels-Sicht (0 Höhle …
    // 1 frei); `feucht` 0..1; `fuss` die Kante des tragenden Netzes (m). Was das Netz nicht trägt, trägt sein Mittel — und
    // wird dann nicht gerechnet (der Welt-Boden mit 1,8 m trägt nur die Pakete).
    let _tFuss = NaN,
        _tSatz = null;
    function traegtSatz(fuss) {
        if (fuss === _tFuss) return _tSatz;
        const F = FELS;
        _tFuss = fuss;
        _tSatz = {
            fuss,
            tp: traegt(F.paket, fuss),
            tb: traegt(F.bank, fuss),
            tf: traegt(4 * (F.kehle + F.rand), fuss),
            tj: traegt(F.kluft, fuss),
            tk: traegt(F.kornLambda * 4, fuss),
            tfl: traegt(F.flechteLambda, fuss),
            tm: traegt(F.moosLambda, fuss),
        };
        return _tSatz;
    }
    // Die Kette Paket · Bank · Kanten · Klüfte (die Bank `L` und ihre Kanten `K`, wo das Netz sie trägt, sonst ihre Mittel)
    // vom Grundton × m (m das Paket) nach out.
    function felsKette(B, m, L, K, T, out, sand, spreiz) {
        const F = FELS;
        const M = _felsMittelMemo || felsMittelWerte();
        const tb = L ? T.tb : 0,
            tf = K ? T.tf : 0,
            tj = K ? T.tj : 0;
        let r = B.basis[0] * m,
            g = B.basis[1] * m,
            b = B.basis[2] * m;
        // Bänke: die helle Bank (ihr Anteil `sand` aus der Geologie, felsSandO) und ihre Helligkeit.
        const mitte = M.akzent * (sand / F.akzentAnteil);
        const akz0 = (tb > 0 ? tb * (fz(L.paket, L.bank, 5) < sand ? 1 : 0) : 0) + (1 - tb) * mitte;
        const akz = spreiz === 1 ? akz0 : mitte + spreiz * (akz0 - mitte);
        r += (B.akzent[0] - r) * akz * F.sandMisch;
        g += (B.akzent[1] - g) * akz * F.sandMisch;
        b += (B.akzent[2] - b) * akz * F.sandMisch;
        const hell = (tb > 0 ? tb * (1 + F.bankKontrast * (2 * fz(L.paket, L.bank, 3) - 1)) : 0) + (1 - tb) * M.hell;
        r *= hell;
        g *= hell;
        b *= hell;
        // Die Kanten: die Kehle über der Fuge zur dunklen Lage, die Oberkante unter ihr zum gebleichten Stein; die Klüfte.
        const kehle = ((tf > 0 ? tf * K.kehle : 0) + (1 - tf) * M.kehle) * F.fuge;
        r += (B.dunkel[0] - r) * kehle;
        g += (B.dunkel[1] - g) * kehle;
        b += (B.dunkel[2] - b) * kehle;
        const rand = ((tf > 0 ? tf * K.rand : 0) + (1 - tf) * M.rand) * F.randHell;
        r += (B.basis[0] * F.bleiche - r) * rand;
        g += (B.basis[1] * F.bleiche - g) * rand;
        b += (B.basis[2] * F.bleiche - b) * rand;
        const kluft = ((tj > 0 ? tj * K.kluft : 0) + (1 - tj) * M.kluft) * F.kluftDunkel;
        r += (B.dunkel[0] - r) * kluft;
        g += (B.dunkel[1] - g) * kluft;
        b += (B.dunkel[2] - b) * kluft;
        out[0] = r;
        out[1] = g;
        out[2] = b;
        return out;
    }
    // Trägt das Netz nichts Feines, ist die Kette affin im Paket-Faktor m: c(m) = c0 + m · d — EINMAL je (B, fuss).
    const _affinMemo = new WeakMap();
    function felsAffin(B, T, sand) {
        let A = _affinMemo.get(B);
        if (A && A.fuss === T.fuss && A.sand === sand) return A;
        const c0 = felsKette(B, 0, null, null, T, [0, 0, 0], sand, 1);
        const c1 = felsKette(B, 1, null, null, T, [0, 0, 0], sand, 1);
        A = { fuss: T.fuss, sand, c0, d: [c1[0] - c0[0], c1[1] - c0[1], c1[2] - c0[2]] };
        _affinMemo.set(B, A);
        return A;
    }
    function felsFarbe(B, x, y, z, nx, ny, nz, krumm, himmel, feucht, fuss, out, km, G) {
        if (!G) throw new Error("felsFarbe: die Geologie fehlt (felsGeologie(L) oder FELS_GEO_HEIMAT, K10)");
        const F = FELS;
        const T = traegtSatz(fuss);
        const sy = bankYO(ZAHL, G, y, x * G.cs + z * G.sn);
        let L = null;
        if (T.tb > 0 || T.tf > 0 || T.tj > 0) {
            L = felsLage(x, y, z, felsWelleO(ZAHL, x, y, z, G), _lage, G);
        }
        // Bank-Pakete (grob) — ihr Mittel ist 1.
        const m = T.tp > 0 ? 1 + T.tp * F.paketKontrast * (2 * fz(L ? L.paket : paketAn(sy), 11, 0) - 1) : 1;
        let r, g, b;
        if (L) {
            felsKette(B, m, L, felsKanten(L, _kanten), T, out, felsSandO(ZAHL, G), felsSpreizO(ZAHL, G));
            r = out[0];
            g = out[1];
            b = out[2];
        } else {
            const A = felsAffin(B, T, felsSandO(ZAHL, G));
            r = A.c0[0] + m * A.d[0];
            g = A.c0[1] + m * A.d[1];
            b = A.c0[2] + m * A.d[2];
        }
        // Korn (Vertex-Hash) — nur, wo das Netz es trägt; sein Mittel ist 1.
        if (T.tk > 0) {
            const q = 1 / F.kornLambda;
            const mk = 1 + T.tk * F.korn * (2 * zufall(FELS_SAAT, Math.floor(x * q), Math.floor(y * q), Math.floor(z * q)) - 1);
            r *= mk;
            g *= mk;
            b *= mk;
        }
        // Die Kante des Netzes: konvex hellt die Verwitterungsrinde auf, die Mulde dunkelt.
        const k = krumm > 0 || krumm < 0 ? krumm : 0;
        if (k > F.kanteK[0]) {
            const ke = glatt(F.kanteK[0], F.kanteK[1], k) * F.kanteHell;
            r += (B.basis[0] * F.bleiche - r) * ke;
            g += (B.basis[1] * F.bleiche - g) * ke;
            b += (B.basis[2] * F.bleiche - b) * ke;
        } else if (-k > F.muldeK[0]) {
            const md = 1 - glatt(F.muldeK[0], F.muldeK[1], -k) * F.muldeDunkel;
            r *= md;
            g *= md;
            b *= md;
        }
        // Der Fels der Lagerstätte (C26): die Genese des Orts IST der Stein — er liegt über Bank, Korn und Rinde (der Rost sitzt
        // selbst in der Mulde, `krumm`), nur Flechte und Moos wachsen darüber.
        // Der Erzkörper (B20) ist eine Zone mit Mächtigkeit im Nebengestein, kein ganzer Hang: außerhalb steht der Fels des Orts,
        // am Kontakt der Hof (Salband), innen der Stoff der Lagerstätte.
        if (G.lager) {
            const K = LAGER_FELS.koerper[G.lager],
                e = lagerKontakt(K, x, sy, z, G.cs, G.sn);
            if (e < K.saum) {
                let w;
                if (e <= 0) {
                    w = felsLagerStoff(G.lager, x, sy, z, G.cs, G.sn, _lagerFarbe, k);
                    // die Mitte des Körpers: der Gangquarz, das Band, der Chromitit-Flöz (K.kern m hinter dem Kontakt)
                    const q = K.kern > 0 ? glatt(K.kern, K.kern + 0.3, -e) : 0;
                    if (q > 0) {
                        _lagerFarbe[0] += (K.kernFarbe[0] - _lagerFarbe[0]) * q;
                        _lagerFarbe[1] += (K.kernFarbe[1] - _lagerFarbe[1]) * q;
                        _lagerFarbe[2] += (K.kernFarbe[2] - _lagerFarbe[2]) * q;
                        w = Math.max(w, q);
                    }
                } else (w = 1 - glatt(0.5 * K.saum, K.saum, e)), (_lagerFarbe[0] = K.hof[0]), (_lagerFarbe[1] = K.hof[1]), (_lagerFarbe[2] = K.hof[2]);
                r += (_lagerFarbe[0] - r) * w;
                g += (_lagerFarbe[1] - g) * w;
                b += (_lagerFarbe[2] - b) * w;
            }
        }
        // Flechte am trockenen Licht, Moos am feuchten Sims — beide nur unter dem Himmel, in Flecken (das Rauschen nur, wo
        // das Netz die Flecken trägt).
        const h = himmel > 0 ? (himmel < 1 ? himmel : 1) : 0;
        const fe = feucht > 0 ? (feucht < 1 ? feucht : 1) : 0;
        if (h > 0) {
            const tfl = T.tfl;
            const lf = F.flechteLambda;
            const pf = (tfl > 0 ? tfl * glatt(0.5, 0.72, wert3(x / lf, y / lf, z / lf, FELS_SAAT ^ 0x51)) : 0) + (1 - tfl) * 0.27;
            const wf = F.flechteDeckung * pf * h * (1 - 0.7 * fe) * glatt(-0.3, 0.4, ny);
            r += (F.flechte[0] - r) * wf;
            g += (F.flechte[1] - g) * wf;
            b += (F.flechte[2] - b) * wf;
            // das Moos am Sims nach dem EINEN Gesetz der Deckung (`moosDeckung`: Feuchte, Klima `km`, Schatten, Steile)
            const md = moosDeckung(fe, km > 0 ? km : 0, -nz, ny);
            if (md > 0) {
                const wm = moosTeppich(x, y, z, T.tm, F.moosLambda, F.moosDeckung * h * md);
                r += (F.moos[0] - r) * wm;
                g += (F.moos[1] - g) * wm;
                b += (F.moos[2] - b) * wm;
            }
        }
        out[0] = r;
        out[1] = g;
        out[2] = b;
        return out;
    }
    // DER FELS DER LAGERSTÄTTE (C26): die Genese des Orts (planet-core `planetLagerstaette`) färbt den anstehenden Stein —
    // 1 Eisenhut (Gossan) über Sulfid: schwarzbraune Kruste, Goethit-Ocker in Poren und Nischen · 2 Glimmerschiefer (metamorph):
    // gefaltete Schieferung mit milchigen Quarz-Boudins im Biotit-Saum · 3 gebänderte Eisen-Lage: rotbraune Bänder im hellen Mergel längs der Bank.
    // Farben linear sRGB aus Munsell (Purdue Diss. AAI8423380, 1984: Goethit 7.5YR 5/10–10YR 7/10, Hämatit 7.5R 3/3–2.5YR 4/11).
    const LAGER_FELS = Object.freeze({
        goethit: [0.515, 0.223, 0.026],
        haematit: [0.205, 0.045, 0.026],
        limonit: [0.155, 0.061, 0.017],
        grund: [0.091, 0.06, 0.037], // schwarzbraune Limonit-Kruste, Munsell 10YR 3/2 (das Foto: L* ≈ 34)
        quarz: [0.56, 0.55, 0.52],
        quarzGrau: [0.4, 0.4, 0.39], // der durchscheinende Quarz zwischen dem Milchigen
        salband: [0.06, 0.058, 0.052], // dunkler Biotit-Saum um den Boudin
        bandRot: [0.262, 0.061, 0.026],
        bandHell: [0.305, 0.283, 0.223],
        ton: 1.2, // m, die Schwankung Limonit/Hämatit im Grund (weich, nie ein Fleck mit Rand)
        pore: 0.3, // m, die Zelle des Boxworks, in der der Goethit sitzt
        // 2 der Glimmerschiefer (GSA Rock-Color Chart: N5–N6, L* 51–61, kaum bunt) mit Quarz-Boudins (Goscombe 2004: L/D 2–4)
        schieferDunkel: [0.16, 0.162, 0.152], // Glimmer-Lamelle, L* ≈ 47
        schieferHell: [0.3, 0.295, 0.275], // Quarz-Feldspat-Lamelle, L* ≈ 61
        lamelle: 0.35, // m, die Lagen-Bänderung (mm–dm in der Natur; ≥ 2 Punkte des Netzes je Lage, sonst Moiré statt Schiefer)
        faltA: 0.25, // m, die Amplitude der Falten
        faltL: 1.8, // m, ihre Wellenlänge längs des Streichens
        boudAbstand: 1.3, // m von Boudin-Lage zu Lage
        boudL: 1.4, // m je Glied der Kette (× 0,7–1,3 je Lage)
        boudVoll: 0.8, // der Anteil des Glieds, den die Linse füllt (der Rest ist Hals)
        boudDichte: 0.75, // der Anteil der Glieder mit Linse
        salbandBreite: 0.12, // m, der Biotit-Saum (Salband 0,1–1 m, referenz lagerstaette/003)
        bandDicke: 0.5, // m je Bandpaar
        // 4 die Schliere der geschichteten Intrusion (Barnes 2025, UG1 Dwars River: schwarze Chromitit-Lagen dm bis 2 m in grauem
        // Anorthosit, gegabelt und auskeilend; das Foto Commons Walsh 2006: Chromitit L* ≈ 25, Anorthosit L* ≈ 70)
        chromit: [0.038, 0.043, 0.05], // blauschwarz, L* ≈ 24
        anorthosit: [0.39, 0.4, 0.385], // hellgrau, L* ≈ 69
        pyroxen: [0.2, 0.2, 0.18], // die Gabbro-Sprenkel im Wirt
        schlierAbstand: 1.1, // m von Lage zu Lage
        schlierDicke: 0.45, // m (× 0,4–1,6 je Lage)
        welle: 0.12, // m, die Wellung der Lage
        welleL: 4, // m, ihre Wellenlänge längs des Streichens
        keilL: 6, // m, auf dieser Länge keilt eine Lage aus oder gabelt sich
        // 5 der ausgelaugte Hut über dem Porphyr-Stockwerk (Anderson 1982, Advances in Geology of the Porphyry Copper Deposits:
        // gebleichter Serizit-Quarz N8, Jarosit 2.5Y 6/6 in Klüften und Poren, Hämatit-Äderchen des Stockwerks in drei Scharen)
        serizit: [0.55, 0.52, 0.45], // gebleicht, L* ≈ 77
        jarosit: [0.445, 0.283, 0.068], // 2.5Y 6/6, L* ≈ 61, h_ab ≈ 75°
        aderAbstand: 1.1, // m von Äderchen zu Äderchen je Schar
        aderBreite: 0.05, // m, die halbe Breite eines Äderchens (≥ 2 Netz-Punkte je Ader: das Netz der Nähe trägt ≈ 0,1 m)
        aderHof: 0.3, // m, der Jarosit-Saum um die Ader
        // 6 der Schwarzschiefer des Rift-Beckens mit Zinkblende-Lagen (Leach et al. 2005, SEDEX: laminiert, Sulfid-Lagen mm–m;
        // Schiefer N2–N3, die Sulfid-Lage hell-honigfarben 10YR 6/4)
        schwarz: [0.045, 0.045, 0.047], // L* ≈ 25
        schwarzHell: [0.075, 0.074, 0.072], // die gröbere Lamelle, L* ≈ 33
        sulfid: [0.3, 0.27, 0.19], // L* ≈ 58
        floezAbstand: 0.65, // m von Sulfid-Lage zu Lage
        floezDicke: 0.24, // m (× 0,5–1,5 je Lage, ein Drittel der Lagen fehlt)
        // 7 der Kalk-Skarn (Meinert et al. 2005, Econ. Geol. 100th Anniv. Vol.: proximal Granat, distal Pyroxen, außen Marmor):
        // Granat 5YR 3/6, Diopsid 5GY 5/4, Marmor-Reste N9
        granat: [0.16, 0.06, 0.02], // L* ≈ 34
        diopsid: [0.19, 0.23, 0.09], // L* ≈ 53
        marmor: [0.62, 0.62, 0.6], // L* ≈ 83
        skarnFleck: 1.2, // m, das Korn der Granat-Pyroxen-Flecken
        deckung: [0, 1, 1, 0.85, 1, 1, 1, 1],
        // B20 DER KÖRPER: das Lager ist eine Zone im Nebengestein — steil quer zum Streichen (Gang, Scherzone, Gossan über der
        // Sulfid-Linse) oder längs der Bank (Lager, Schliere); je Körper Mächtigkeit × 0,6–1,4, der Kontakt gewellt, außen der Hof.
        // GNS 2024 Orogenic (San Albino): Scherzonen bis 8 m mächtig · Barnes 2025 UG1: ≈ 2 m · USGS: Salband 0,1–1 m.
        koerper: Object.freeze([
            null,
            { steil: 1, maechtig: 6, abstand: 26, saum: 0.35, hof: [0.155, 0.061, 0.017], welle: 0.8, welleL: 9, rand: 0.15, kern: 0 },
            // der Gang: milchiger Gangquarz in der Mitte (USGS Gunsight 2012: Quarzgang mit Salband 0,1–1 m)
            { steil: 1, maechtig: 5, abstand: 24, saum: 0.8, hof: [0.06, 0.058, 0.052], welle: 0.8, welleL: 9, rand: 0.15, kern: 0.6, kernFarbe: [0.56, 0.55, 0.52] },
            { steil: 0, maechtig: 5, abstand: 16, saum: 0, hof: [0, 0, 0], welle: 0.4, welleL: 12, rand: 0.15, kern: 1, kernFarbe: [0.262, 0.061, 0.026] },
            // der Flöz: massiver Chromitit bis 2 m (Barnes 2025 UG1)
            { steil: 0, maechtig: 2.5, abstand: 14, saum: 0, hof: [0, 0, 0], welle: 0.3, welleL: 8, rand: 0.1, kern: 0.05, kernFarbe: [0.038, 0.043, 0.05] },
            // der Porphyr-Hut: ein Stockwerk von Hunderten Metern (Sillitoe 2010) — im Schirm ein breiter steiler Körper, außen der
            // argillische Hof
            { steil: 1, maechtig: 10, abstand: 30, saum: 0.6, hof: [0.42, 0.37, 0.28], welle: 1.2, welleL: 11, rand: 0.2, kern: 0 },
            // der Flöz des Rift-Beckens: längs der Bank, ohne Hof
            { steil: 0, maechtig: 4, abstand: 12, saum: 0, hof: [0, 0, 0], welle: 0.3, welleL: 10, rand: 0.1, kern: 0 },
            // der Skarn am Kontakt: steil, innen Granat, außen der Marmor-Hof
            { steil: 1, maechtig: 7, abstand: 26, saum: 0.6, hof: [0.62, 0.62, 0.6], welle: 1, welleL: 8, rand: 0.15, kern: 0.35, kernFarbe: [0.16, 0.06, 0.02] },
        ]),
        koerperAnteil: [0.08, 0.6], // der Anteil des Körpers längs einer Querung: es gibt ihn, und es gibt Nebengestein
        // der Ausbiss (B20 `lagerAusbiss`): der Erzkörper steht auch in der Ebene bloß — Eisenhut und Gangquarz verwittern
        // langsamer als ihr Nebengestein und tragen keinen Boden (USGS OF 1984-0096: Gossan-Ausbisse ohne Boden und Bewuchs)
        frei: 0.9,
        band: Object.freeze([
            null,
            { l: [25, 45], h: [30, 80], c: 12 },
            { l: [45, 62], c: 12, kern: 70, kc: 10, dl: 20 },
            { l: [25, 70], dl: 15 },
            { dunkel: 32, hell: 60, dl: 35 },
            { l: [50, 75], h: [55, 95], c: 12 },
            { l: [20, 42], dunkel: 35, hell: 55, dl: 25 },
            { l: [35, 62], c: 10, dl: 18 },
        ]),
    });
    const LAGER_SAAT = 0x1a6e5;
    // die Form der Genese (planet-core LAGER_SETTING) → die Art des Felses: Stockwerk und Linse (magmatisch, Porphyr/Basalt) tragen
    // Sulfid unter dem Eisenhut · der Gang (metamorph) trägt den Glimmerschiefer mit Quarz-Boudins · das Lager (sedimentär) trägt die Bänder des Eisenooliths · die Schliere (magmatisch)
    // trägt schwarze Chromitit-Lagen im hellen Wirt · das Stockwerk den gebleichten Porphyr-Hut · der Flöz den Schwarzschiefer · der
    // Skarn Granat und Pyroxen am Marmor · keine Genese keinen
    const LAGER_ART = Object.freeze({ linse: 1, gang: 2, lager: 3, schliere: 4, stockwerk: 5, floez: 6, skarn: 7 });
    function lagerArt(form) {
        return LAGER_ART[form] || 0;
    }
    // → Deckung w ∈ [0, 1]; out ← die Farbe des Lager-Felses (linear). x, z Welt (m), sy die Bank-Koordinate, cs/sn das Streichen,
    // krumm die mittlere Krümmung (1/m, < 0 die Mulde) — der Rost des Eisenhuts sitzt in Poren und Nischen (Blanchard 1968: der
    // Goethit-Ocker füllt die Zellen des Boxworks, die Kuppe trägt die dunkle Kruste).
    function felsLagerStoff(art, x, sy, z, cs, sn, out, krumm) {
        const P = LAGER_FELS;
        let a, c, t;
        if (art === 1) {
            // der Grund: schwarzbraune Kruste, weich zum Limonit und zum Hämatit getönt — kein Fleck mit Rand
            t = 0.3 * glatt(0.35, 0.85, wert3(x / P.ton, sy / P.ton, z / P.ton, LAGER_SAAT));
            const th = 0.35 * glatt(0.45, 0.8, wert3(x / (2 * P.ton), sy / (2 * P.ton), z / (2 * P.ton), LAGER_SAAT ^ 0x3c));
            // die Pore des Boxworks (zwei Oktaven, das Korn ≈ P.pore/3) und die Nische: in der Mulde voll, auf der Kuppe gedämpft
            const f = P.pore / 3,
                korn = wert3(x / f, sy / f, z / f, LAGER_SAAT ^ 0x5a),
                pn = 0.6 * wert3(x / P.pore, sy / P.pore, z / P.pore, LAGER_SAAT ^ 0x77) + 0.4 * korn,
                nische = glatt(FELS.muldeK[0], FELS.muldeK[1], krumm < 0 ? -krumm : 0),
                kuppe = glatt(FELS.kanteK[0], FELS.kanteK[1], krumm > 0 ? krumm : 0),
                rost = Math.min(1, glatt(0.6, 0.72, pn) * (0.4 + 0.6 * nische) + 0.6 * nische * glatt(0.48, 0.62, pn)),
                lack = (1 - 0.2 * kuppe) * (0.75 + 0.5 * korn);
            for (let i = 0; i < 3; i++) {
                const g0 = (P.grund[i] + (P.limonit[i] - P.grund[i]) * t) * (1 - th) + P.haematit[i] * th;
                out[i] = g0 * lack + (P.goethit[i] - g0 * lack) * rost;
            }
            return P.deckung[1];
        }
        if (art === 2) {
            // der Glimmerschiefer des Orogens (metamorph): die Schieferung liegt längs der Bank (sy), gefaltet längs des Streichens
            // (u), fein gebändert — Glimmer-Lamellen dunkel, Quarz-Feldspat-Lamellen hell; in ihr die Quarz-Boudins: je Lage eine
            // Kette milchiger Linsen, Länge/Dicke 2–4 (Goscombe et al. 2004), an den Hälsen abgeschnürt, umhüllt vom Biotit-Salband
            const u = x * cs + z * sn,
                f = P.faltA * Math.sin((TAU * u) / P.faltL + 2 * wert3(u / (3 * P.faltL), sy / P.faltL, 0, LAGER_SAAT ^ 0x55)),
                s = sy + f,
                lam = glatt(0.3, 0.7, 0.5 + 0.5 * Math.sin((TAU * s) / P.lamelle + 2 * wert3(u / 1.5, s / 1.5, z / 1.5, LAGER_SAAT ^ 0x33))),
                i = Math.floor(s / P.boudAbstand),
                si = (i + 0.3 + 0.4 * zufall(LAGER_SAAT, i, 0, 0)) * P.boudAbstand,
                bl = P.boudL * (0.7 + 0.6 * zufall(LAGER_SAAT, i, 1, 0)),
                pu = u / bl + zufall(LAGER_SAAT, i, 2, 0),
                k = Math.floor(pu),
                hl = 0.5 * P.boudVoll * bl,
                a = (pu - k - 0.5) * bl,
                seite = Math.max(0, 1 - (a / hl) * (a / hl)),
                hd = (hl / (2 + 2 * zufall(LAGER_SAAT, i, k, 3))) * Math.pow(seite, 0.6) * (zufall(LAGER_SAAT, i, k, 4) < P.boudDichte ? 1 : 0),
                d = Math.abs(s - si) + 0.01 * (2 * wert3(u / 0.2, s / 0.2, 0, LAGER_SAAT ^ 0x99) - 1),
                quarz = hd > 0.01 ? 1 - glatt(hd, hd + 0.01, d) : 0,
                saum = hd > 0.01 ? (1 - quarz) * (1 - glatt(hd + P.salbandBreite, hd + P.salbandBreite + 0.05, d)) : 0,
                q = 0.4 * glatt(0.4, 0.75, wert3(u / 0.15, s / 0.15, z / 0.15, LAGER_SAAT ^ 0x77));
            for (let j = 0; j < 3; j++) {
                const fels = P.schieferDunkel[j] + (P.schieferHell[j] - P.schieferDunkel[j]) * lam;
                out[j] = fels + (P.salband[j] - fels) * saum + (P.quarz[j] + (P.quarzGrau[j] - P.quarz[j]) * q - fels) * quarz;
            }
            return P.deckung[2];
        }
        if (art === 3) {
            const q = sy / P.bandDicke;
            t = glatt(0.25, 0.75, 0.5 + 0.5 * Math.sin(TAU * q));
            a = P.bandHell;
            c = P.bandRot;
            for (let j = 0; j < 3; j++) out[j] = a[j] + (c[j] - a[j]) * t;
            return P.deckung[3];
        }
        if (art === 4) {
            // die Schliere: Lagen längs der Bank (sy), gewellt längs des Streichens (u); je Lage eine eigene Dicke, sie keilt
            // auf keilL aus, und wo das zweite Rauschen steigt, teilt ein Anorthosit-Keil sie in zwei (die Gabelung der UG1)
            const u = x * cs + z * sn,
                s = sy + P.welle * (2 * wert3(u / P.welleL, sy / P.welleL, 0, LAGER_SAAT ^ 0x4c) - 1),
                i = Math.floor(s / P.schlierAbstand),
                d = Math.abs(s - (i + 0.5) * P.schlierAbstand) + 0.02 * (2 * wert3(u / 0.4, s / 0.4, i, LAGER_SAAT ^ 0x4d) - 1),
                keil = glatt(0.3, 0.45, wert3(u / P.keilL, i * 3.1, 0, LAGER_SAAT ^ 0x21)),
                hb = 0.5 * P.schlierDicke * (0.4 + 1.2 * zufall(LAGER_SAAT, i, 2, 0)) * keil,
                gb = 0.4 * hb * glatt(0.5, 0.65, wert3(u / P.keilL, i * 5.7, 1, LAGER_SAAT ^ 0x2f)),
                lage = (1 - glatt(hb, hb + 0.015, d)) * (gb > 0.01 ? glatt(gb, gb + 0.015, d) : 1),
                sp = 0.35 * glatt(0.55, 0.8, wert3(x / 0.35, s / 0.35, z / 0.35, LAGER_SAAT ^ 0x6b));
            for (let j = 0; j < 3; j++) {
                const wirt = P.anorthosit[j] + (P.pyroxen[j] - P.anorthosit[j]) * sp;
                out[j] = wirt + (P.chromit[j] - wirt) * lage;
            }
            return P.deckung[4];
        }
        if (art === 5) {
            // der ausgelaugte Hut: drei Scharen Hämatit-Äderchen schneiden sich im gebleichten Serizit, Jarosit füllt ihren Saum und
            // die Poren (Anderson 1982) — die Scharen stehen schief zum Streichen (u), zur Bank (sy) und quer (v)
            const u = x * cs + z * sn,
                v = z * cs - x * sn,
                n = 0.25 * (2 * wert3(x / 2.5, sy / 2.5, z / 2.5, LAGER_SAAT ^ 0x91) - 1);
            let ader = 0,
                hof = 0;
            for (let k = 0; k < 3; k++) {
                const dk = (k === 0 ? 0.8 * u + 0.6 * sy : k === 1 ? 0.7 * v - 0.7 * sy : 0.5 * u - 0.85 * v) / (P.aderAbstand * (0.8 + 0.2 * k)) + n,
                    d = Math.abs(dk - Math.floor(dk) - 0.5) * P.aderAbstand * (0.8 + 0.2 * k),
                    an = zufall(LAGER_SAAT, Math.floor(dk), k, 5) < 0.7 ? 1 : 0;
                ader = Math.max(ader, an * (1 - glatt(P.aderBreite, P.aderBreite + 0.03, d)));
                hof = Math.max(hof, an * (1 - glatt(P.aderBreite, P.aderHof, d)));
            }
            const pore = glatt(0.58, 0.72, wert3(x / 0.6, sy / 0.6, z / 0.6, LAGER_SAAT ^ 0x93)),
                jar = Math.min(1, 0.85 * hof + 0.7 * pore),
                t = 0.25 * wert3(x / 4, sy / 4, z / 4, LAGER_SAAT ^ 0x95);
            for (let j = 0; j < 3; j++) {
                const s0 = P.serizit[j] * (0.9 + t),
                    s1 = s0 + (P.jarosit[j] - s0) * jar;
                out[j] = s1 + (P.haematit[j] - s1) * ader;
            }
            return P.deckung[5];
        }
        if (art === 6) {
            // der Flöz: der Schwarzschiefer fein gebändert längs der Bank (sy), weich verfaltet; in ihm die hellen Zinkblende-Lagen,
            // je Lage eine eigene Dicke, ein Drittel fehlt (Leach et al. 2005: rhythmische Sulfid-Laminen im Schiefer)
            const u = x * cs + z * sn,
                s = sy + 0.08 * Math.sin((TAU * u) / 5 + 2 * wert3(u / 9, sy / 9, 0, LAGER_SAAT ^ 0xa1)),
                lam = glatt(0.3, 0.7, 0.5 + 0.5 * Math.sin((TAU * s) / 0.14 + 1.5 * wert3(u / 1.2, s / 1.2, z / 1.2, LAGER_SAAT ^ 0xa3))),
                i = Math.floor(s / P.floezAbstand),
                hb = zufall(LAGER_SAAT, i, 3, 6) < 0.67 ? 0.5 * P.floezDicke * (0.5 + zufall(LAGER_SAAT, i, 4, 6)) : 0,
                d = Math.abs(s - (i + 0.5) * P.floezAbstand) + 0.015 * (2 * wert3(u / 0.3, s / 0.3, i, LAGER_SAAT ^ 0xa5) - 1),
                lage = hb > 0 ? 1 - glatt(hb, hb + 0.02, d) : 0;
            for (let j = 0; j < 3; j++) {
                const sch = P.schwarz[j] + (P.schwarzHell[j] - P.schwarz[j]) * lam;
                out[j] = sch + (P.sulfid[j] - sch) * lage;
            }
            return P.deckung[6];
        }
        if (art === 7) {
            // der Skarn: grobe Flecken roter Granat und grüner Pyroxen, dazwischen Reste weißen Marmors (Meinert et al. 2005)
            const f = P.skarnFleck,
                gr = glatt(0.45, 0.58, wert3(x / f, sy / f, z / f, LAGER_SAAT ^ 0xb1)),
                ma = glatt(0.66, 0.76, wert3(x / (2 * f), sy / (2 * f), z / (2 * f), LAGER_SAAT ^ 0xb3)),
                korn = 0.85 + 0.3 * wert3(x / 0.12, sy / 0.12, z / 0.12, LAGER_SAAT ^ 0xb5);
            for (let j = 0; j < 3; j++) {
                const sk = (P.diopsid[j] + (P.granat[j] - P.diopsid[j]) * gr) * korn;
                out[j] = sk + (P.marmor[j] - sk) * ma;
            }
            return P.deckung[7];
        }
        return 0;
    }
    const _lagerFarbe = [0, 0, 0];
    // B20: der Abstand (m) zum Kontakt des nächsten Erzkörpers, < 0 innen — eine Funktion des Orts (x, sy, z) und des Streichens.
    // Der steile Gang ist ein Quergang: er schneidet die Bank diskordant, seine Ebene steht quer zu ihrem Streichen — längs der Bank
    // lag er in den Schichtstufen (lager:2, Welt-Paar mittel |ΔL| 10,5, nur Bandversatz) und war im Bild stumm.
    // Im Rechenwerk (`ZAHL` hier, TSL im Stoff): EIN Gesetz für Ecke, Punkt und Fragment — die Welle des Kontakts aus EINER Probe
    // des Rausch-Raums (`o.rausch`, der Atlas im Shader), die Mächtigkeit je Körper aus `o.zufall`.
    function lagerKontaktO(o, K, x, sy, z, cs, sn) {
        const xs = o.add(o.mul(x, cs), o.mul(z, sn)),
            q = o.fest(o.wahl(K.steil, xs, sy)),
            u = o.wahl(K.steil, o.sub(o.mul(z, cs), o.mul(x, sn)), xs),
            s = o.fest(o.add(q, o.mul(K.welle, o.rausch(o.div(u, K.welleL), o.div(q, K.welleL), 0.37)))),
            i = o.floor(o.div(s, K.abstand)),
            m = o.mul(o.mul(0.5, K.maechtig), o.add(0.6, o.mul(0.8, o.zufall(LAGER_SAAT, i, 7, 0))));
        return o.sub(o.abs(o.sub(s, o.mul(o.add(i, 0.5), K.abstand))), m);
    }
    function lagerKontakt(K, x, sy, z, cs, sn) {
        return lagerKontaktO(ZAHL, K, x, sy, z, cs, sn);
    }
    // die Uniform-Form eines Körpers (der Leser im Fragment und `lagerAusbiss`): ohne Lager ein Körper ohne Mächtigkeit
    const lagerKoerperU = (G) => {
        const K = G && G.lager ? LAGER_FELS.koerper[G.lager] : null;
        return K
            ? { an: 1, steil: K.steil, maechtig: K.maechtig, abstand: K.abstand, welle: K.welle, welleL: K.welleL, aus: K.saum + K.rand }
            : { an: 0, steil: 1, maechtig: 0, abstand: 1, welle: 0, welleL: 1, aus: 1 };
    };
    // der Ausbiss im Rechenwerk: K in Uniform-Form (`lagerKoerperU`), im Fragment liest der Stoff ihn als Körper des Lagers
    function lagerAusbissO(o, G, K, x, y, z) {
        const sy = o.wahl(K.steil, 0, bankYO(o, G, y, o.add(o.mul(x, G.cs), o.mul(z, G.sn)))),
            e = lagerKontaktO(o, K, x, sy, z, G.cs, G.sn);
        return o.mul(LAGER_FELS.frei, o.sub(1, o.glatt(0, K.aus, e)));
    }
    // DER AUSBISS DES ERZKÖRPERS (B20, GLIED D1/Boden): wo der Körper die Oberfläche schneidet, liegt der Fels bloß, gleich wie
    // steil — EIN Gewicht 0 … `LAGER_FELS.frei` für jeden Leser: der Stoff je Ecke und am Punkt (`felsStoff`, `felsStoffPunkt`:
    // wr = max(Steile, Ausbiss)); der Bewuchs liest ihn als `felsBoden` (Rasen-Maler, Grün der Nah-Wiese). Innen voll, über Hof
    // und Rand (saum + rand) zum Nebengestein auf 0; ohne Lagerstätte 0. Quelle: USGS OF 1984-0096 (Gossan ohne Boden, Goethit 13 %
    // Reflexion bei 0,75 µm). (x, y, z) der Punkt in Welt-Metern.
    function lagerAusbiss(G, x, y, z) {
        if (!G || !G.lager) return 0;
        return lagerAusbissO(ZAHL, G, lagerKoerperU(G), x, y, z);
    }
    // DER BODEN ÜBER DEM FELS (B20, GLIED D1/Boden): der Anteil der Fläche, der Boden und Bewuchs trägt — 1 − glatt(0, ½, wr)
    // mit wr = max(Steile `felsFrei(st)`, Ausbiss), demselben Fels-Gewicht, das `felsStoffPunkt` als Farbe mischt: wo der Fels
    // bloß liegt (wr ≥ ½, das Maß von `lagerFelsHaelt`) 0, über den Saum zum Boden auf 1. EIN Faktor für jeden Leser des
    // Bewuchses: das Grün des Gesetzes (Stamm `_bodenGruenAt` → Halme der Nah-Wiese, Reibung, Auge) und der Maler des Rasens
    // (`_wegeKarteMale`, st 0). Bis B20 trug der Ausbiss den Grasrest des Mixes (frei 0,9: 758 von 758 Punkten an lager:2 Grün
    // > 0,05, Mittel 0,28) und der freie Steilfels den gemalten Rasen des Dorfs (330 von 418 Punkten, Mittel 0,78).
    // Quelle: USGS OF 1984-0096 (Gossan-Ausbisse ohne Boden und Bewuchs, Deckung 0 %). st = 1 − n_y.
    function felsBoden(G, st, x, y, z) {
        const a = G && G.lager ? lagerAusbiss(G, x, y, z) : 0,
            f = felsFrei(st);
        return 1 - glatt(0, 0.5, f > a ? f : a);
    }
    // linear sRGB → CIELAB (D65), die Haut des Nervs
    function linLab(r, g, b) {
        const X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047,
            Y = 0.2126 * r + 0.7152 * g + 0.0722 * b,
            Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883,
            f = (u) => (u > 0.008856 ? Math.cbrt(u) : 7.787 * u + 16 / 116);
        const fx = f(X),
            fy = f(Y),
            fz3 = f(Z),
            A = 500 * (fx - fy),
            B = 200 * (fy - fz3);
        let h = (Math.atan2(B, A) * 180) / Math.PI;
        if (h < 0) h += 360;
        return { l: 116 * fy - 16, c: Math.hypot(A, B), h };
    }
    // DER NERV DES LAGER-FELSES (C26): je NEUER Geologie einmal — 24 feste Proben des Gesetzes, ihr gedecktes Mittel im
    // Munsell-Band der Quelle (Eisenhut L* 25–45, h_ab 30–80°, C* ≥ 12 · Glimmerschiefer L* 45–62, C* ≤ 12 mit Boudin-Quarz L* ≥ 70 ·
    // Bänder L* 25–70, ΔL* ≥ 15 · Schliere Chromitit L* ≤ 32 gegen Wirt L* ≥ 60, ΔL* ≥ 35).
    // → null (hält) oder der Grund
    function lagerFelsHaelt(G, stoff, koerper, ausbiss, boden) {
        const art = G && G.lager;
        if (!art) return null;
        // B20 der Körper: längs einer Querung von vier Abständen (240 Proben) liegt Körper UND Nebengestein
        const K = koerper || LAGER_FELS.koerper[art],
            KA = LAGER_FELS.koerperAnteil,
            ab = ausbiss || lagerAusbiss,
            bo = boden || felsBoden;
        let innen = 0,
            bloss = 0,
            gedeckt = 0,
            bewachsen = 0;
        for (let i = 0; i < 240; i++) {
            const q = (i / 240) * 4 * K.abstand,
                x = K.steil ? q * G.cs : 0,
                z = K.steil ? q * G.sn : 0;
            const drin = lagerKontakt(K, x, K.steil ? 0 : q, z, G.cs, G.sn) <= 0;
            if (drin) innen++;
            // B20 der Ausbiss (steile Körper: die Querung liegt in der Ebene): der Körper liegt bloß, das Nebengestein trägt Boden
            if (K.steil && !koerper) {
                const a = ab(G, x, 0, z);
                if (drin && a >= 0.5) bloss++;
                if (!drin && a < 0.5) gedeckt++;
                // B20 der Boden: wo der Fels bloß liegt, trägt die Fläche keinen Bewuchs (`felsBoden` = 0)
                if (a >= 0.5 && bo(G, 0, x, 0, z) > 0.01) bewachsen++;
            }
        }
        if (!(innen / 240 >= KA[0] && innen / 240 <= KA[1]))
            return `LAGER-KÖRPER (B20 lagerKontakt) ${art}: ${((100 * innen) / 240).toFixed(0)} % der Querung im Erzkörper, außerhalb ${100 * KA[0]}–${100 * KA[1]} % (GNS 2024: Scherzone ≤ 8 m im Nebengestein)`;
        if (K.steil && !koerper && !(bloss === innen && gedeckt >= 0.5 * (240 - innen)))
            return `LAGER-AUSBISS (B20 lagerAusbiss) ${art}: ${bloss} von ${innen} Proben im Körper bloß, ${gedeckt} von ${240 - innen} im Nebengestein gedeckt — Soll alle bloß, ≥ die Hälfte gedeckt (USGS OF 1984-0096: Gossan ohne Boden)`;
        if (bewachsen)
            return `LAGER-BODEN (B20 felsBoden) ${art}: ${bewachsen} von ${innen} Proben im Körper tragen Boden > 0,01 — Soll 0 (USGS OF 1984-0096: Gossan-Ausbiss ohne Bewuchs, Deckung 0 %)`;
        const fn = stoff || felsLagerStoff,
            o = [0, 0, 0],
            cs = G.cs,
            sn = G.sn,
            Bd = LAGER_FELS.band[art];
        let r = 0,
            g = 0,
            b = 0,
            W = 0,
            lMin = 101,
            lMax = -1;
        // der Schiefer und die Schliere: 96 Proben längs der Bank über acht Lagen (Schritt 8 cm) — die hellste ist der Boudin-Quarz
        // bzw. der Wirt, die dunkelste Glimmer bzw. Chromitit; der Schiefer allein (L* < 66) trägt das Grau der Quelle
        let hell = null,
            sr = 0,
            sg = 0,
            sb = 0,
            sW = 0;
        const lagen = art === 2 || art === 4 || art === 6;
        for (let i = 0, n = lagen ? 96 : art >= 5 ? 48 : 24; i < n; i++) {
            const v = i * 0.0833,
                x = lagen ? (i * 0.37) % 3 : (i * 1.37) % 9,
                sy = lagen ? v : (i * 0.173) % 2,
                z = (i * 2.11) % 7;
            const w = fn(art, x, sy, z, cs, sn, o, ((i % 5) - 2) * 0.25);
            if (!(w > 0.5)) continue;
            r += o[0];
            g += o[1];
            b += o[2];
            W++;
            if (art !== 1) {
                const lab = linLab(o[0], o[1], o[2]);
                if (lab.l < lMin) lMin = lab.l;
                if (lab.l > lMax) (lMax = lab.l), (hell = lab);
                if (art === 2 && lab.l < 66) (sr += o[0]), (sg += o[1]), (sb += o[2]), sW++;
            }
        }
        if (!W) return `LAGER-FELS ${art}: keine Probe gedeckt`;
        if (art === 2) {
            const S = sW ? linLab(sr / sW, sg / sW, sb / sW) : null;
            if (!S || !(S.l >= Bd.l[0] && S.l <= Bd.l[1] && S.c <= Bd.c && hell.l >= Bd.kern && hell.c <= Bd.kc && lMax - lMin >= Bd.dl))
                return `LAGER-FELS (C26 felsLagerStoff) Glimmerschiefer L* ${S ? S.l.toFixed(0) : "–"} C* ${S ? S.c.toFixed(0) : "–"}, Boudin-Quarz L* ${hell.l.toFixed(0)} C* ${hell.c.toFixed(0)}, ΔL* ${(lMax - lMin).toFixed(0)} außerhalb L* ${Bd.l[0]}–${Bd.l[1]}, C* ≤ ${Bd.c} · Quarz L* ≥ ${Bd.kern}, C* ≤ ${Bd.kc} · ΔL* ≥ ${Bd.dl} (GSA N5–N6)`;
        }
        const L = linLab(r / W, g / W, b / W);
        if (art === 1 && !(L.l >= Bd.l[0] && L.l <= Bd.l[1] && L.h >= Bd.h[0] && L.h <= Bd.h[1] && L.c >= Bd.c))
            return `LAGER-FELS (C26 felsLagerStoff) Eisenhut L* ${L.l.toFixed(0)} h_ab ${L.h.toFixed(0)}° C* ${L.c.toFixed(0)} außerhalb L* ${Bd.l[0]}–${Bd.l[1]}, ${Bd.h[0]}–${Bd.h[1]}°, C* ≥ ${Bd.c} (Munsell 10YR 3/2 + 7.5YR 5/10)`;
        if (art === 3 && !(L.l >= Bd.l[0] && L.l <= Bd.l[1] && lMax - lMin >= Bd.dl))
            return `LAGER-FELS (C26 felsLagerStoff) Bänder L* ${L.l.toFixed(0)} ΔL* ${(lMax - lMin).toFixed(0)} außerhalb ${Bd.l[0]}–${Bd.l[1]}, ΔL* ≥ ${Bd.dl}`;
        if (art === 4 && !(lMin <= Bd.dunkel && lMax >= Bd.hell && lMax - lMin >= Bd.dl))
            return `LAGER-FELS (C26 felsLagerStoff) Schliere Chromitit L* ${lMin.toFixed(0)}, Wirt L* ${lMax.toFixed(0)} außerhalb L* ≤ ${Bd.dunkel} gegen ≥ ${Bd.hell}, ΔL* ≥ ${Bd.dl} (Barnes 2025 UG1)`;
        if (art === 5 && !(L.l >= Bd.l[0] && L.l <= Bd.l[1] && L.h >= Bd.h[0] && L.h <= Bd.h[1] && L.c >= Bd.c))
            return `LAGER-FELS (C26 felsLagerStoff) Porphyr-Hut L* ${L.l.toFixed(0)} h_ab ${L.h.toFixed(0)}° C* ${L.c.toFixed(0)} außerhalb L* ${Bd.l[0]}–${Bd.l[1]}, ${Bd.h[0]}–${Bd.h[1]}°, C* ≥ ${Bd.c} (Anderson 1982: Serizit N8 + Jarosit 2.5Y 6/6)`;
        if (art === 6 && !(L.l >= Bd.l[0] && L.l <= Bd.l[1] && lMin <= Bd.dunkel && lMax >= Bd.hell && lMax - lMin >= Bd.dl))
            return `LAGER-FELS (C26 felsLagerStoff) Schwarzschiefer L* ${L.l.toFixed(0)}, Schiefer L* ${lMin.toFixed(0)}, Sulfid-Lage L* ${lMax.toFixed(0)} außerhalb L* ${Bd.l[0]}–${Bd.l[1]}, ≤ ${Bd.dunkel} gegen ≥ ${Bd.hell}, ΔL* ≥ ${Bd.dl} (Leach et al. 2005 SEDEX)`;
        if (art === 7 && !(L.l >= Bd.l[0] && L.l <= Bd.l[1] && L.c >= Bd.c && lMax - lMin >= Bd.dl))
            return `LAGER-FELS (C26 felsLagerStoff) Skarn L* ${L.l.toFixed(0)} C* ${L.c.toFixed(0)} ΔL* ${(lMax - lMin).toFixed(0)} außerhalb L* ${Bd.l[0]}–${Bd.l[1]}, C* ≥ ${Bd.c}, ΔL* ≥ ${Bd.dl} (Meinert et al. 2005: Granat 5YR 3/6, Diopsid 5GY 5/4)`;
        return null;
    }
    // DER SELBSTTEST: ein grauer Eisenhut feuert, ein rostiger Quarz feuert, ungebänderte Bänder feuern; das Gesetz und die
    // Heimat bleiben still. → [] oder die Verstöße
    function lagerFelsHaeltSelbsttest() {
        const v = [],
            G = (lager) => ({ ...FELS_GEO_HEIMAT, lager }),
            grau = (a, x, y, z, c, s, o) => ((o[0] = o[1] = o[2] = 0.2), 1);
        if (!lagerFelsHaelt(G(1), grau)) v.push("grauer Eisenhut feuert nicht");
        if (!lagerFelsHaelt(G(2), (a, x, y, z, c, s, o) => ((o[0] = 0.5), (o[1] = 0.2), (o[2] = 0.03), 1))) v.push("rostiger Schiefer feuert nicht");
        if (!lagerFelsHaelt(G(2), (a, x, y, z, c, s, o) => ((o[0] = o[1] = o[2] = 0.23), 1))) v.push("Schiefer ohne Boudin feuert nicht");
        if (!lagerFelsHaelt(G(3), grau)) v.push("Bänder ohne Kontrast feuern nicht");
        if (!lagerFelsHaelt(G(1), (a, x, y, z, c, s, o) => ((o[0] = 0.5), (o[1] = 0.25), (o[2] = 0.05), 1))) v.push("heller Eisenhut feuert nicht");
        if (!lagerFelsHaelt(G(2), (a, x, y, z, c, s, o) => ((o[0] = o[1] = o[2] = 0.55), 1))) v.push("Quarz ohne Schiefer feuert nicht");
        if (!lagerFelsHaelt(G(4), grau)) v.push("Schliere ohne Lagen feuert nicht");
        if (lagerArt("schliere") !== 4 || lagerArt("linse") !== 1) v.push("die magmatische Genese fällt nicht auf die Schliere");
        if (!lagerFelsHaelt(G(5), grau)) v.push("ein grauer Porphyr-Hut feuert nicht");
        if (!lagerFelsHaelt(G(6), grau)) v.push("ein Schwarzschiefer ohne Sulfid-Lage feuert nicht");
        if (!lagerFelsHaelt(G(6), (a, x, y, z, c, s, o) => ((o[0] = o[1] = o[2] = 0.3), 1))) v.push("ein heller Schiefer feuert nicht");
        if (!lagerFelsHaelt(G(7), grau)) v.push("ein Skarn ohne Granat und Pyroxen feuert nicht");
        if (lagerArt("stockwerk") !== 5 || lagerArt("floez") !== 6 || lagerArt("skarn") !== 7) v.push("Stockwerk, Flöz, Skarn fallen nicht auf ihre Art");
        const K2 = LAGER_FELS.koerper[2];
        if (!lagerFelsHaelt(G(2), null, { ...K2, maechtig: 2 * K2.abstand })) v.push("ein Körper über den ganzen Hang feuert nicht");
        if (!lagerFelsHaelt(G(2), null, { ...K2, maechtig: 0.05 })) v.push("ein Körper ohne Mächtigkeit feuert nicht");
        if (!lagerFelsHaelt(G(2), null, null, () => 0)) v.push("ein Gang unter Rasen feuert nicht");
        if (!lagerFelsHaelt(G(1), null, null, () => LAGER_FELS.frei)) v.push("ein Hang ohne Boden feuert nicht");
        if (!lagerFelsHaelt(G(2), null, null, null, () => 0.1)) v.push("ein Gang unter Gras feuert nicht");
        if (felsBoden(FELS_GEO_HEIMAT, 0, 3, 0, 5) !== 1) v.push("die flache Heimat trägt keinen Boden");
        if (felsBoden(FELS_GEO_HEIMAT, 1, 3, 0, 5) !== 0) v.push("eine senkrechte Wand trägt Boden");
        if (lagerAusbiss(FELS_GEO_HEIMAT, 3, 0, 5) !== 0) v.push("die Heimat trägt einen Ausbiss");
        for (const a of [1, 2, 3, 4, 5, 6, 7]) if (lagerFelsHaelt(G(a))) v.push(`das Gesetz ${a} feuert: ${lagerFelsHaelt(G(a))}`);
        if (lagerFelsHaelt(FELS_GEO_HEIMAT)) v.push("die Heimat feuert");
        return v;
    }
    // Die mittlere Krümmung je Vertex (1/m, > 0 konvex) eines indizierten Netzes: je Kante (i, j) −2 n_i · (p_j − p_i) /
    // |p_j − p_i|², gemittelt — auf einer Kugel vom Radius ρ genau 1/ρ. P, N: Float32-Felder (xyz), I: Index (oder null);
    // `maske` (optional, je Vertex > 0 = gefragt): nur Dreiecke mit einer gefragten Ecke werden gerechnet.
    function felsKruemmung(P, N, I, n, out, maske) {
        const K = out || new Float32Array(n);
        const c = new Uint16Array(n);
        K.fill(0, 0, n);
        if (!I) return K;
        // je Dreieck die drei Kanten, jede an beiden Enden: −2 n_i · (p_j − p_i) / l² (eng geschrieben: der Takt des
        // Welt-Bodens zahlt sie je Chunk)
        const m = I.length - 2;
        for (let t = 0; t < m; t += 3) {
            const v0 = I[t],
                v1 = I[t + 1],
                v2 = I[t + 2];
            if (maske && maske[v0] === 0 && maske[v1] === 0 && maske[v2] === 0) continue;
            const x0 = P[3 * v0],
                y0 = P[3 * v0 + 1],
                z0 = P[3 * v0 + 2],
                x1 = P[3 * v1],
                y1 = P[3 * v1 + 1],
                z1 = P[3 * v1 + 2],
                x2 = P[3 * v2],
                y2 = P[3 * v2 + 1],
                z2 = P[3 * v2 + 2];
            const a0 = N[3 * v0],
                b0 = N[3 * v0 + 1],
                c0 = N[3 * v0 + 2],
                a1 = N[3 * v1],
                b1 = N[3 * v1 + 1],
                c1 = N[3 * v1 + 2],
                a2 = N[3 * v2],
                b2 = N[3 * v2 + 1],
                c2 = N[3 * v2 + 2];
            let dx = x1 - x0,
                dy = y1 - y0,
                dz = z1 - z0,
                l2 = dx * dx + dy * dy + dz * dz;
            if (l2 > 1e-12) {
                const q = 2 / l2;
                K[v0] -= q * (a0 * dx + b0 * dy + c0 * dz);
                K[v1] += q * (a1 * dx + b1 * dy + c1 * dz);
                c[v0]++;
                c[v1]++;
            }
            dx = x2 - x1;
            dy = y2 - y1;
            dz = z2 - z1;
            l2 = dx * dx + dy * dy + dz * dz;
            if (l2 > 1e-12) {
                const q = 2 / l2;
                K[v1] -= q * (a1 * dx + b1 * dy + c1 * dz);
                K[v2] += q * (a2 * dx + b2 * dy + c2 * dz);
                c[v1]++;
                c[v2]++;
            }
            dx = x0 - x2;
            dy = y0 - y2;
            dz = z0 - z2;
            l2 = dx * dx + dy * dy + dz * dz;
            if (l2 > 1e-12) {
                const q = 2 / l2;
                K[v2] -= q * (a2 * dx + b2 * dy + c2 * dz);
                K[v0] += q * (a0 * dx + b0 * dy + c0 * dz);
                c[v2]++;
                c[v0]++;
            }
        }
        for (let i = 0; i < n; i++) if (c[i]) K[i] /= c[i];
        return K;
    }
    // DIE UNREGELMÄSSIGKEIT DER BANKUNG (die Zahl am Gesetz, `gate:hoehlen-sicht` (l)): der Variationskoeffizient der
    // Bank-Mächtigkeit (an einer Lotrechten, n Bänke), die Welligkeit der Fugen (RMS-Abweichung einer Fuge von ihrer Geraden
    // über `strecke` m, in Bank-Mächtigkeiten) und der Durchlauf der Klüfte (Anteil der Klüfte einer Bank, die in der Bank
    // darüber innerhalb ± 0,15 Abständen weiterlaufen).
    function felsBankung(o) {
        const F = FELS;
        const strecke = (o && o.strecke) || 20;
        const dicken = [];
        let s = 0.013;
        let guard = 0;
        while (dicken.length < 2000 && guard++ < 20000) {
            const L = felsLage(0, s, 0, 0, _lage, FELS_GEO_HEIMAT);
            if (L.dicke > 1e-3) dicken.push(L.dicke);
            s += L.oben + 1e-4;
        }
        const mw = dicken.reduce((a, v) => a + v, 0) / dicken.length;
        const sd = Math.sqrt(dicken.reduce((a, v) => a + (v - mw) * (v - mw), 0) / dicken.length);
        // Die Welligkeit: je Fuge (Paket p, Grenze i ≥ 1) ihre Höhe über h1 (h2 = 0), von ihrer Ausgleichs-Geraden.
        let wSum = 0,
            wN = 0;
        for (let p = 0; p < 40; p++) {
            const d = paketBankO(ZAHL, p);
            for (let i = 1; i <= 3; i++) {
                const xs = [],
                    ys = [];
                for (let h = 0; h <= strecke; h += 0.25) {
                    xs.push(h);
                    ys.push(bankGrenzeO(ZAHL, p, i, h, 0) * d);
                }
                const n = xs.length;
                const mx = xs.reduce((a, v) => a + v, 0) / n,
                    my = ys.reduce((a, v) => a + v, 0) / n;
                let sxy = 0,
                    sxx = 0;
                for (let q = 0; q < n; q++) {
                    sxy += (xs[q] - mx) * (ys[q] - my);
                    sxx += (xs[q] - mx) * (xs[q] - mx);
                }
                const k = sxx > 0 ? sxy / sxx : 0;
                let rss = 0;
                for (let q = 0; q < n; q++) {
                    const e = ys[q] - (my + k * (xs[q] - mx));
                    rss += e * e;
                }
                wSum += Math.sqrt(rss / n) / d;
                wN++;
            }
        }
        // Der Durchlauf: je Bank mit Klüften die Lage ihrer Klüfte (Schar 1) gegen die Bank darüber im selben Paket.
        let lauf = 0,
            laufN = 0;
        for (let p = 0; p < 60; p++)
            for (let k = 0; k < 4; k++) {
                if (!(fz(p, k, 23) < F.kluftAnteil)) continue;
                laufN++;
                if (!(fz(p, k + 1, 23) < F.kluftAnteil)) continue;
                const v = 2 * F.kluftVersatz;
                const dq = (fz(p, k + 1, 61) - 0.5) * v - (fz(p, k, 61) - 0.5) * v;
                if (Math.abs(dq - Math.round(dq)) <= 0.15) lauf++;
            }
        const r3 = (v) => Math.round(v * 1000) / 1000;
        return { baenke: dicken.length, mittel: r3(mw), cv: r3(sd / mw), welligkeit: r3(wSum / wN), durchlauf: r3(laufN ? lauf / laufN : 0) };
    }
    // Ein ganzes Netz durch den Stoff (die Gestalten der Foundry, der Werkstatt-Stein): C ← felsFarbe je Vertex.
    // o = { himmel (1), feucht (0,3), fuss (die mittlere Kante, sonst aus dem Netz) }.
    function felsNetz(B, P, N, I, n, o, C) {
        const K = felsKruemmung(P, N, I, n);
        let fuss = o && o.fuss > 0 ? o.fuss : 0;
        if (!fuss && I && I.length >= 3) {
            let s = 0,
                m = 0;
            for (let t = 0; t + 2 < I.length && m < 600; t += 3, m++) {
                const a = I[t],
                    b = I[t + 1];
                s += Math.hypot(P[3 * b] - P[3 * a], P[3 * b + 1] - P[3 * a + 1], P[3 * b + 2] - P[3 * a + 2]);
            }
            fuss = m ? s / m : 0;
        }
        const him = o && o.himmel != null ? o.himmel : 1;
        const fe = o && o.feucht != null ? o.feucht : 0.3;
        const tmp = [0, 0, 0];
        for (let i = 0; i < n; i++) {
            felsFarbe(B, P[3 * i], P[3 * i + 1], P[3 * i + 2], N[3 * i], N[3 * i + 1], N[3 * i + 2], K[i], him, fe, fuss, tmp, 0, FELS_GEO_HEIMAT);
            C[3 * i] = tmp[0];
            C[3 * i + 1] = tmp[1];
            C[3 * i + 2] = tmp[2];
        }
        return C;
    }
    // DIE DECKUNG DES MOOSES (karte2.planet.relief.boden#1) — EIN Gesetz für Fels und Erde: Moos wächst, wo Wasser bleibt.
    // Das Wasser des Orts ist die Feuchte des Bodens `fe` (die Hydrosphäre, Wirt `_feuchteAt`) ODER das Klima: der Index der
    // Trockenheit nach de Martonne (1926) I = P / (T + 10) (P Niederschlag mm/a, T Jahresmittel °C) — unter 20 halbtrocken, über
    // 55 extrem feucht (`MOOS.martonne`, die Heimat 547,5 mm bei 7 °C: I = 32). Der Schatten hält das Wasser: der Nordhang
    // (Norden = −z, die Fläche schaut nach `nord` = max(0, −n_z)) verdunstet weniger, der Anteil des Klimas steigt dort bis aufs
    // Doppelte (`MOOS.schatten`: voll ab n_z −0,5). Die wirksame Nässe m = 1 − (1 − fe)·(1 − k·(½ + ½·Schatten)); das Moos deckt
    // glatt von `nass[0]` bis `nass[1]` und nur, wo die Fläche liegt (`glatt(0,15, 0,7, ny)`, die Steile des Felsen-Simses).
    // `moosKlima(L)` → k ∈ [0, 1] des Orts (vor der Zeit der Landpflanzen und im Dauer-Frost 0: `wuchs.oase`).
    // Leser: `felsFarbe` (das Moos am Sims), `felsStoff` (das Moos der Erde je Vertex) und `felsStoffPunkt` (am Punkt).
    const MOOS = Object.freeze({
        martonne: Object.freeze([20, 55]),
        schatten: 0.5,
        // die Nässe, ab der das Moos deckt, bis es voll deckt — geeicht an Bartels et al. (2018, Front. Plant Sci. 9:858, Tab. 1: Deckung
        // je Waldtyp entlang des Depth-to-Water-Gradienten, Nadel am nassen Ende 31,0 % · Misch 19,8 % · Laub am trockenen Ende 2,8 %,
        // `BODEN_ANTEILE`; je Drittel der Feuchte über das Drittel gemittelt, in der Farbe des Beets (worlds/gelaende/boden-moos.js)
        // gemessen: [0,2, 0,82] 31,1 / 18,4 / 4,1 %, [0,25, 0,75] → 31 / 19,8 / 3 % bei `FELS.moosDeckung` 0,314);
        // bis 10.12. [0,35, 0,8] ohne Quelle: feucht 13,2 % (−33 %), bis 11.12. [0,2, 0,7] an der Mitte des Drittels: 26,8 / 22,5 / 2,2 %
        nass: Object.freeze([0.25, 0.75]),
        gitter: 5.4, // m: die Feuchte der Erde je Chunk auf diesem Gitter (wie der Schutt, `FELS_STOFF.netz.schuttGitter`)
        // m: der Teppich der Erde — das Netz der Nähe (Kante 1,8 m) trägt erst Flecken ab 2 × 1,8 m halber Welle (`traegt`): der Fleck
        // des Simses (`FELS.moosLambda` 3,4 m) läge auf der Erde nur als sein Mittel, ein grüner Schleier statt Polstern
        lambda: 8,
        gitterMax: 12, // Punkte je Achse höchstens (die groben Stufen)
        // DAS POLSTER (C51 platz5 10.12./11.12.): der Teppich ist kein blasser Fleck — er liegt geschlossen, wo er liegt (Bartels 2018
        // zählen die Deckung als Anteil der Plot-Fläche, Nadelwald 30,99 %, einzelne 2-m-Plots bis 93,2 %), sein Rand läuft schmal aus
        // (Streu durchsetzt ihn), sein Inneres wölbt sich zur Kuppe (Federmoos-Teppich 3–10 cm, USDA FEIS Pleurozium schreberi; Foto
        // Halling 2013, geograph 3694361: die Kuppe gelbgrün im Licht, die Fuge dunkel). `rand` die halbe Breite des Rands im Rauschen
        // des Flecks um die Schwelle (`moosTeppich`; bis 11.12. ein Alpha über [0,356, 0,806]: blasse Flecken), `kuppe` die Breite der
        // Wölbung innen ab der Schwelle, `hell` der Faktor der Moos-Farbe von der Fuge zur Kuppe, `gelb` die Verschiebung der Kuppe
        // nach Gelb.
        rand: 0.05,
        kuppe: 0.3,
        hell: Object.freeze([0.62, 1.38]),
        gelb: 0.18,
        // DIE DECKE (B15a platz5 11.12.): der Teppich LIEGT über dem Schutt — Federmoos 3–10 cm hoch (USDA FEIS, Tesky 1992) über
        // Kieseln von 0,7 m Kante deckt Fuge und Kante; das Korn des Gerölls (`schuttKornO`) und die Bank/Kante des Felsens gehen
        // unter dem Moos von ihrem Wert zur 1 (die Farbe des Polsters, geeicht ohne Schutt im Beet). Die Nässe des Moos-Gewichts
        // (aMoos) von `decke[0]` (das Korn ganz) bis `decke[1]` (geschlossen, keine Fuge mehr) — die Grenze folgt dem Fleck, nie der Zelle.
        decke: Object.freeze([0.15, 0.65]),
    });
    // (rein, ein Rechenwerk für CPU und TSL) der Faktor eines Korns k unter dem Moos-Gewicht m: k + (1 − k)·glatt(decke, m)
    function moosDeckeO(o, m, k) {
        return o.add(k, o.mul(o.sub(1, k), o.glatt(MOOS.decke[0], MOOS.decke[1], m)));
    }
    // DER NERV DER DECKE (O(1) auf den Zahlen des Gesetzes): ohne Moos bleibt das Korn (die Wiese ohne Moos ändert sich nicht), unter
    // geschlossenem Moos ist jede Fuge zu (Faktor 1: Tesky 1992, der Teppich deckt) — sonst der Bruch beim Namen.
    function moosDeckeHaelt(m, k, f) {
        if (m <= MOOS.decke[0] && Math.abs(f - k) > 1e-6)
            return `moosDecke: ohne Moos (m ${m.toFixed(3)}) Korn ${k.toFixed(3)} → ${f.toFixed(3)} — die Wiese änderte sich, Täter MOOS.decke`;
        if (m >= MOOS.decke[1] && f < 1 - 1e-6)
            return `moosDecke: unter geschlossenem Moos (m ${m.toFixed(3)}) Fuge ${f.toFixed(3)} < 1 (Tesky 1992: der Teppich deckt) — Täter MOOS.decke`;
        return null;
    }
    function moosKlima(L) {
        const O = ortDer(L);
        const K = O.klimaHeute;
        const t = (K.sommer + K.winter) / 2 + 10;
        const I = K.niederschlagMm / (t > 1 ? t : 1);
        return glatt(MOOS.martonne[0], MOOS.martonne[1], I) * (O.wuchs ? O.wuchs.oase : 1);
    }
    // DER TRIEB DES POLSTERS (B15b, der freie Entwurf moos 11.12.: die Gesetze 1–4 seines Rezepts als reine Funktionen, zahlengleich
    // am Abgleich `scripts/lib/entwurf-abgleich.cjs moos` an 100 Punkten): (1) der Trieb ist ein Körper — ein Stämmchen mit 31–37
    // Blättchen im Goldenen Winkel, oben die Knospe, unten angedrückt (`moosTriebBlatt`, `moosTriebGeometrie`); (2) Licht im Polster —
    // das Himmelslicht fällt mit der Tiefe d unter der Spitze nach Beer-Lambert e^(−k·d), das durchfallende Licht ist gelbgrün, solange
    // das Blättchen lebt (`moosLicht`); (3) Wachstum nur an der Spitze — die Farbe ist eine Funktion des Abstands zur Spitze: jung, reif,
    // alt, unter 1,45 cm tot (`moosAlter`); (4) das Polster ist ein Klon — die Hülle t = H·√(1 − r²/R²), die Triebe stehen auf ihrer
    // Normalen (`moosPolsterHuelle`, `moosPolster`). Einheit cm wie im Entwurf; `cm` führt in Meter der Welt.
    // Quelle: Smith Merrill 2007 (Flora of North America Bd. 27, Polytrichum: Trieb 1–10 cm) · Entwurf: Trieb 3,6 cm, Zelle 0,3 cm.
    const MOOS_TRIEB = Object.freeze({
        cm: 0.01,
        laenge: 3.6,
        band: Object.freeze([1, 10]),
        blaetter: Object.freeze([31, 37]),
        winkel: 2.39996, // rad, der Goldene Winkel der Blattstellung
        sorten: 7,
        zelle: 0.3,
        // das Nahfeld der Welt: im Kreis nahM (m) um das Auge trägt eine Ecke mit Normale ≥ steile ein Polster mit der Dichte der
        // Decke (`moosPolsterDichte`: dieselbe Rampe, die die Fuge schließt), höchstens triebeNah Triebe (≈ 650 Dreiecke je Trieb:
        // 1 M Dreiecke in 7 Aufrufen); nahM folgt dem Schirm — ein Trieb von 3,6 cm deckt bei 4 m und 935 px Brennweite ≈ 8 px
        nahM: 4,
        zelleAugeM: 0.5,
        steile: 0.6,
        triebeNah: 1800,
        bauMs: 100, // ms, der Bau eines Orts am Auge hält kein Bild länger (Nielsen 1993: 0,1 s gilt als sofort)
        // DER SPOROPHYT (die Kapsel auf dem Stiel, der Entwurf `buildSporo`): fünf Vorlagen L Stiel (cm) · incl Neigung der Kapsel
        // (rad) · cal Haube; ein Polster ist weiblich mit `fertil`, dort trägt ein Trieb im Kern (0,85 R) mit `sporoP` seine Kapsel.
        // Band des Stiels 3–9 cm: Polytrichum commune 5–9 cm, P. juniperinum (1–)3–5, Polytrichastrum formosum 3–6 (FNA Bd. 28)
        sporo: Object.freeze([{ L: 4.2, incl: 0.25, cal: true }, { L: 5.0, incl: 1.05, cal: false }, { L: 4.6, incl: 1.35, cal: false }, { L: 3.6, incl: 0.4, cal: true }, { L: 5.4, incl: 0.9, cal: false }]), // prettier-ignore
        seta: Object.freeze([3, 9]),
        fertil: 0.35,
        sporoP: 0.05,
        // die Palette des Entwurfs (linear): jung · reif · alt · tot · Spitze · Durchlicht lebend · Durchlicht tot, `green` cm bis tot, `occK` 1/cm
        farbe: Object.freeze({ young: [0.15, 0.26, 0.035], mature: [0.03, 0.085, 0.016], old: [0.065, 0.055, 0.018], dead: [0.045, 0.028, 0.014], tip: [0.12, 0.05, 0.02], transG: [0.28, 0.46, 0.05], transB: [0.22, 0.1, 0.025], green: 1.45, occK: 1.35 }), // prettier-ignore
    });
    // MOOS_ENTWURF-ANFANG — der KERN des freien Entwurfs artifacts/entwurf/moos/index.html WORTGLEICH, 24 Namen; geschrieben
    // von `werkbank entwurf einbau moos` (scripts/lib/entwurf-saug.cjs), NIE von Hand ändern — der Beweis zahlengleich im selben Ruf.
    // prettier-ignore
    const MOOS_ENTWURF = (function () {
        /* =====================================================================
           0 · Werkzeug: Zufall, Rauschen
           Einheit: 1 = 1 cm.  y = oben.
           ===================================================================== */
        function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
        const R = mulberry32(1112);
        const rand = (a=0,b=1)=>a+(b-a)*R();
        const smooth=(a,b,x)=>{let t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t);};
        const lerp=(a,b,t)=>a+(b-a)*t;

        const PERM = new Uint8Array(512);
        {const p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=Math.floor(R()*(i+1));[p[i],p[j]]=[p[j],p[i]];}for(let i=0;i<512;i++)PERM[i]=p[i&255];}
        const GX=[1,-1,0,0,.7071,-.7071,.7071,-.7071],GY=[0,0,1,-1,.7071,.7071,-.7071,-.7071];
        function noise2(x,y){
          const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,X=xi&255,Y=yi&255;
          const u=xf*xf*xf*(xf*(xf*6-15)+10),v=yf*yf*yf*(yf*(yf*6-15)+10);
          const g=(h,dx,dy)=>GX[h&7]*dx+GY[h&7]*dy;
          const aa=PERM[PERM[X]+Y],ab=PERM[PERM[X]+Y+1],ba=PERM[PERM[X+1]+Y],bb=PERM[PERM[X+1]+Y+1];
          const x1=lerp(g(aa,xf,yf),g(ba,xf-1,yf),u),x2=lerp(g(ab,xf,yf-1),g(bb,xf-1,yf-1),u);
          return lerp(x1,x2,v)*1.4;
        }
        function fbm2(x,y,o=4){let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*noise2(x*f+i*17.3,y*f-i*9.1);f*=2.03;a*=.5;}return s;}

        /* =====================================================================
           1 · Substrat: Boden, Granitblock, liegender Stamm (Höhenfeld)
           ===================================================================== */
        const ROCK={cx:0,cz:-5,rx:14.5,rz:10,H:8.2,rot:0.3};
        const LOGP={ax:-160,az:-30,bx:160,bz:-92,R:10.5,cy:2.2,end:0.6};
        const LOGLEN=Math.hypot(LOGP.bx-LOGP.ax,LOGP.bz-LOGP.az);

        function soilH(x,z){const far=Math.max(0,-z-45);return 0.8*fbm2(x*.05,z*.05,4)+0.22*fbm2(x*.3+5,z*.3,3)+9*fbm2(x*.003+1.3,z*.003,3)+far*0.03;}
        function rockH(x,z){
          const dx=x-ROCK.cx,dz=z-ROCK.cz,c=Math.cos(ROCK.rot),s=Math.sin(ROCK.rot);
          const lx=c*dx-s*dz,lz=s*dx+c*dz;
          const qx=lx/ROCK.rx+0.17*fbm2(x*.07,z*.07,3),qz=lz/ROCK.rz+0.17*fbm2(x*.07+9,z*.07,3);
          const d2=qx*qx+qz*qz; if(d2>1.7) return -60;
          const dome=ROCK.H*Math.pow(Math.max(0,1-d2),0.42);
          const ridge=1-Math.abs(fbm2(x*.09+3,z*.09+1,4)*1.6);
          return dome+1.1*ridge*Math.min(1,dome/2.5)+0.28*fbm2(x*.55,z*.55,3)-2.4;
        }
        function logT(x,z){const vx=LOGP.bx-LOGP.ax,vz=LOGP.bz-LOGP.az;const t=((x-LOGP.ax)*vx+(z-LOGP.az)*vz)/(vx*vx+vz*vz);const px=LOGP.ax+t*vx,pz=LOGP.az+t*vz;return [Math.hypot(x-px,z-pz),t*LOGLEN];}
        function logH(x,z){let [r,al]=logT(x,z);const Rr=LOGP.R*(1+0.035*Math.sin(al*0.05)+0.02*fbm2(al*.02,0,2));
          const over=al-LOGP.end*LOGLEN+3*fbm2(r*.4,1.7,3);if(over>0)r+=over*4;   // abgebrochenes, vermorschtes Ende
          if(r>=Rr)return -60;
          return LOGP.cy+Math.sqrt(Rr*Rr-r*r)+0.22*fbm2(al*.08,r*.9,3)+0.12*Math.abs(fbm2(al*.03,r*3.5,2));}
        function smax(a,b,k){return 0.5*(a+b+Math.sqrt((a-b)*(a-b)+k*k));}
        function sub(x,z){
          const s=soilH(x,z),r=rockH(x,z),l=logH(x,z);
          const h1=smax(s,r,1.0),h=smax(h1,l,0.7);
          const lw=smooth(-0.25,0.35,l-h1);
          const rw=smooth(-0.35,0.35,r-s)*(1-lw);
          return {h,rw,lw};
        }
        function H(x,z){return sub(x,z).h;}
        function nrmAt(x,z,e=0.14){const a=H(x-e,z)-H(x+e,z),b=2*e,c=H(x,z-e)-H(x,z+e),k=1/(Math.sqrt(a*a+b*b+c*c)||1);return {x:a*k,y:b*k,z:c*k};} // die Normale als Zahlen (THREE.Vector3.normalize: × 1/Länge)

        /* =====================================================================
           2 · Gesetz der Besiedlung
           Polster (akrokarp, Polytrichum): Kolonien aus je einer Spore, aufrechte
           Triebe, dicht gepackt -> Polsterhülle t = H*sqrt(1-(r/R)^2), Triebe wachsen
           entlang der Hüllennormale (Polster = Halbkugel paralleler Triebe).
           Nur auf stabilem, flachem Substrat (Fels-Oberseite, ungestörter Boden).
           Decke (pleurokarp, Hypnum): kriechende, gefiederte Sprosse auf Stamm
           und steilen Felsflanken. Laub erstickt Moos: Streu nur, wo kein Moos.
           ===================================================================== */
        const polyCol=[];
        {let tries=0;
         // Felskuppe: 24 Kolonien
         while(polyCol.length<19&&tries<20000){tries++;const x=rand(-16,16),z=rand(-17,7);const s=sub(x,z);if(s.rw<0.85)continue;const n=nrmAt(x,z);if(n.y<0.6)continue;
           let ok=true;for(const c of polyCol)if(Math.hypot(c.x-x,c.z-z)<3.2)ok=false;if(!ok)continue;
           polyCol.push({x,z,R:rand(1.8,4.0),Hc:rand(0.9,1.9),fert:0});}
         // Boden neben dem Fels: kleine Polster
         tries=0;let g=0;while(g<10&&tries<20000){tries++;const x=rand(-34,30),z=rand(-28,13);const s=sub(x,z);if(s.rw>0.15||s.lw>0.05)continue;polyCol.push({x,z,R:rand(1.5,3.4),Hc:rand(0.8,1.5),fert:0});g++;}
         // fertile Kolonien (weibliche Pflanzen mit Sporophyten): die drei nächsten an der Bildmitte
         // jede Kolonie ist ein Klon: eigene Farbe, eigene Wuchskraft, eigener Wasserstand
         for(const c of polyCol){c.hue=rand(-1.1,1.1);c.vig=rand(0.82,1.12);c.wet=rand(0.45,1);}
         const hero=[[1.5,-3],[-4.5,-7],[5,-9]];
         for(const [hx,hz] of hero){let best=null,bd=1e9;for(const c of polyCol){const d=Math.hypot(c.x-hx,c.z-hz);if(d<bd&&!c.fert){bd=d;best=c;}}if(best)best.fert=1;}
        }
        function polyT(x,z,s,n){
          if(s.lw>0.3) return 0;
          let acc=0;
          for(const c of polyCol){const dx=x-c.x,dz=z-c.z,r2=dx*dx+dz*dz;if(r2>=c.R*c.R)continue;const t=c.Hc*Math.sqrt(1-r2/(c.R*c.R));acc+=t*t*t*t;}
          if(acc===0) return 0;
          let T=Math.pow(acc,0.25);
          T*=smooth(0.35,0.62,n.y);
          T*=smooth(-0.12,0.12,fbm2(x*.2+21,z*.2,3)+0.1);   // Lücken: Erosion, Tritt, Trockenrisse
          T*=0.92+0.16*fbm2(x*1.3,z*1.3,2);
          return T;
        }
        function hypT(x,z,s,n,pT){
          let t=0;
          if(s.lw>0.5&&n.y>-0.15) t=0.55*smooth(-0.2,0.15,fbm2(x*.05,z*.05,3)+0.25)*smooth(-0.15,0.2,n.y);
          if(s.rw>0.5) t=Math.max(t,0.5*smooth(0.85,0.45,n.y)*smooth(-0.15,0.15,fbm2(x*.12+4,z*.12,3)+0.05));
          const near=Math.max(0,1-Math.hypot(x-ROCK.cx,(z-ROCK.cz)*1.3)/30);
          t=Math.max(t,0.35*smooth(0.2,0.42,fbm2(x*.06+11,z*.06,3))*(1-s.rw)*(1-s.lw)*near);
          t*=1-smooth(0.15,0.6,pT);
          return t;
        }
        return { mulberry32, R, rand, smooth, lerp, PERM, GX, noise2, fbm2, ROCK, LOGP, LOGLEN, soilH, rockH, logT, logH, smax, sub, H, nrmAt, polyCol, polyT, hypT, GY };
    })();
    // MOOS_ENTWURF-ENDE
    // DIE KUPPEL (B15d, die Szene des Entwurfs `artifacts/entwurf/moos/index.html`, cm): ein Polster ist nie EINE Kolonie, es ist die
    // 4-Norm-Hülle der Kolonien je einer Spore über einer Felskuppe (`ROCK`, `polyCol`): `kolonien` im Abstand ≥ `abstand`, nur wo der
    // Fels trägt (`fels` über dem Boden) und flach steht (Normale y ≥ `steile`), die `fertil` Kolonien nächst `held` tragen die Kapseln.
    // Die Triebe stehen im Raster `MOOS_TRIEB.zelle` 0,3 cm (≈ 11 je cm²): unter der Blattlänge 6–8 mm (FNA Bd. 28, P. commune), die
    // Rosetten schließen die Kuppel. `kamera`/`sonne`: das Auge des Entwurfs (fov 34°, Auge und Ziel relativ zur Mitte des Felsens).
    const MOOS_KUPPEL = Object.freeze({
        // cz: die Mitte des Felsens im Rahmen des Entwurfs (`ROCK.cz`, cm) — die Funktion rechnet um die Mitte, das Werk liegt im Rahmen
        fels: Object.freeze({ cz: MOOS_ENTWURF.ROCK.cz }),
        kolonien: 19,
        abstand: 3.2,
        R: Object.freeze([1.8, 4.0]),
        Hc: Object.freeze([0.9, 1.9]),
        vig: Object.freeze([0.82, 1.12]),
        steile: 0.6,
        traegt: 0.35, // cm Fels über dem Boden, ab dem er trägt (rw ≥ 0,85 des Entwurfs: smooth(−0,35, 0,35, Fels − Boden))
        fertil: 3,
        held: Object.freeze([[1.5, 2], [-4.5, -2], [5, -4]]), // prettier-ignore
        kamera: Object.freeze({ fov: 34, auge: Object.freeze([4, 12.2, 19]), ziel: Object.freeze([0, 8.6, -1]) }),
        sonne: Object.freeze([-0.28, 0.4, -1]),
        // der liegende Stamm hinter der Kuppel (`LOGP` des Entwurfs, cm im Rahmen des Entwurfs): Achse a → b, Halbmesser, Mitte über 0,
        // das vermorschte Ende ab dem Anteil `end`; das Substrat-Netz deckt x ∈ ±`netz.x`, z ∈ [`netz.z0`, `netz.z1`] um die Felsmitte
        stamm: Object.freeze(Object.assign({}, MOOS_ENTWURF.LOGP, { band: Object.freeze([6, 25]) })),
        // das Netz des Substrats liegt im Sichtfeld des Entwurfs (`buehne.json`: Auge 4 · 12,2 · 15,1 cm, Blick, fov 34°, Foto 800 × 760):
        // Spalten u über die Bildbreite (× `rand`), Zeilen in der Ferne d (cm, geometrisch) — gerechnet nur, wo das Auge hinsieht; eine
        // Ecke je ≈ 7 px des Fotos (110 × 76), damit der Bau unter 0,1 s bleibt (Nielsen 1993)
        netz: Object.freeze({ auge: Object.freeze([4, 12.2, 20.1]), blick: Object.freeze([-0.1996, -0.1795, -1.0518]), fov: 34, aspect: 800 / 760, rand: 1.03, d: Object.freeze([6, 150]), nu: 110, nd: 76 }), // prettier-ignore
        // die Kugel des Walds (moosKuppelGrund): Halbmesser cm, Felder (≈ 3,75° je Feld über der Unschärfe 0,12 des Entwurfs), Sicht cm ums Auge
        grund: Object.freeze({ r: 100, seg: Object.freeze([96, 48]), sicht: 15 }),
        triebe: 9000,
    });
    // (rein) die Höhe der Felskuppe (cm) über dem Boden an (x, z) relativ zu ihrer Mitte: der Entwurf `rockH` mit seinem Rauschen und
    // seinem Grat (MOOS_ENTWURF, zahlengleich eingezogen), um die Mitte `cz` verschoben; −60 fern
    function moosKuppelFels(x, z, F = MOOS_KUPPEL.fels) {
        return MOOS_ENTWURF.rockH(x, z + F.cz);
    }
    // (rein) DAS SUBSTRAT der Kuppel (cm, um die Felsmitte wie `moosKuppelFels`): Waldboden, Felskuppe und der liegende Stamm des
    // Entwurfs (`sub` in artifacts/entwurf/moos), weich vereint (smax 1,0 / 0,7). Der Stamm Ø 21 cm liegt im Band epixyler Moos-Stämme
    // (Rural Development 2025, Odontoschisma auf Totholz: mittlerer Stammdurchmesser 0,16 m). → { h, rw Fels-Anteil, lw Stamm-Anteil }
    // Der Entwurf rechnet es selbst (`sub`, MOOS_ENTWURF): die Kuppel liest es um ihre Mitte `cz`, keine Abschrift daneben.
    function moosKuppelSubstrat(x, z, K = MOOS_KUPPEL) {
        const ze = z + K.fels.cz;
        const o = MOOS_ENTWURF.sub(x, ze);
        return { h: o.h, rw: o.rw, lw: o.lw, boden: MOOS_ENTWURF.soilH(x, ze) };
    }
    // (rein) DAS NETZ des Substrats im Sichtfeld des Entwurfs (cm, um die Felsmitte): je Spalte u ∈ [−1, 1] die Ebene des Bildrands
    // x_cam = u·T·z_cam, je Zeile die Ferne d entlang des waagrechten Blicks; der Ort (x, h, z) liegt auf dem Substrat (zwei Schritte der
    // Höhe). → { pos Float32Array(3·(nu+1)·(nd+1)), sb [{h, rw, lw, boden}], nu, nd }
    function moosKuppelSichtNetz(K = MOOS_KUPPEL) {
        const N = K.netz;
        const [cx, cy, cz] = N.auge;
        const fl = Math.hypot(N.blick[0], N.blick[1], N.blick[2]);
        const f = N.blick.map((v) => v / fl);
        const hl = Math.hypot(f[0], f[2]);
        const fh = [f[0] / hl, f[2] / hl];
        const rh = [-fh[1], fh[0]];
        const T = Math.tan((N.fov * Math.PI) / 360) * N.aspect * N.rand;
        const pos = new Float32Array(3 * (N.nu + 1) * (N.nd + 1));
        const sb = [];
        for (let j = 0, k = 0; j <= N.nd; j++) {
            const d = N.d[0] * Math.pow(N.d[1] / N.d[0], j / N.nd);
            for (let i = 0; i <= N.nu; i++, k++) {
                const u = -1 + (2 * i) / N.nu;
                let y = 2,
                    s = null,
                    x = 0,
                    z = 0;
                for (let it = 0; it < 2; it++) {
                    const w = u * T * (d * hl + (y - cy) * f[1]);
                    x = cx + d * fh[0] + w * rh[0];
                    z = cz + d * fh[1] + w * rh[1];
                    s = moosKuppelSubstrat(x, z, K);
                    y = s.h;
                }
                pos[3 * k] = x;
                pos[3 * k + 1] = y;
                pos[3 * k + 2] = z;
                sb.push(s);
            }
        }
        return { pos, sb, nu: N.nu, nd: N.nd };
    }
    // (rein) die Albedo (linear) des Substrats am Punkt (x, y, z) cm im Rahmen des Entwurfs mit den Anteilen `sb` aus moosKuppelSubstrat:
    // die Palette des Entwurfs (`buildTerrain`): Erde mit Krümeln, Streu und Moosflecken zur Ferne, Granit mit Flechte, Rinde in Rissen
    // längs des Stamms, nass dunkler (× 0,6)
    function moosKuppelSubstratFarbe(x, y, z, sb, K = MOOS_KUPPEL) {
        const L = K.stamm;
        const N = _mgNoise,
            F = (k, o = 0) => _mgFbm(x * k + o, y * k + o, z * k + o);
        const mx = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        const O = [0, 0, 0];
        // unter dem Polster (`sb.moos`, moosKuppelGrundMoos) ist der Grund dunkles, nasses Moos (Entwurf Z. 322, 351); jeder Stoff wird
        // nur gerechnet, wo sein Gewicht trägt (Boden (1−rw)(1−lw), Fels rw, Rinde lw, alles unter vollem Moos 0)
        const mo = sb.moos || 0;
        const wm = _mgSm(0, 0.35, mo);
        const lich = _mgSm(0.5, 0.58, F(0.5, 3));
        let soil = O,
            rock = O,
            bark = O;
        if (wm < 1 && sb.rw < 1 && sb.lw < 1) {
            const far = _mgSm(55, 170, Math.hypot(x, z + 15));
            const kL = 0.55 + 0.7 * N(x * 1.4, y * 1.4, z * 1.4);
            let lit = mx([0.085, 0.045, 0.02], [0.15, 0.085, 0.035], F(0.3)).map((c) => c * kL);
            const kM = 0.7 + 0.6 * N(x * 0.5, y * 0.5, z * 0.5);
            lit = mx(lit, [0.035 * kM, 0.07 * kM, 0.016 * kM], _mgSm(0.52, 0.62, F(0.018, 7)));
            if (far < 1) {
                soil = mx([0.022, 0.014, 0.009], [0.06, 0.038, 0.022], F(0.8));
                soil = mx(soil, [0.12, 0.085, 0.05], _mgSm(0.8, 0.97, N(x * 7, y * 7, z * 7)) * 0.6);
                soil = mx(soil, lit, Math.max(far, 0.45 * _mgSm(0.45, 0.7, F(0.12))));
            } else soil = lit;
        }
        if (wm < 1 && sb.rw > 0 && sb.lw < 1) {
            const kR = (0.72 + 0.56 * F(1.6)) * (N(x * 9, y * 9, z * 9) > 0.84 ? 0.5 : 1);
            rock = [0.11 * kR, 0.105 * kR, 0.092 * kR];
            rock = mx(rock, mx([0.3, 0.31, 0.25], [0.22, 0.25, 0.11], N(x * 0.9, y * 0.9, z * 0.9)), lich * 0.8);
        }
        if (wm < 1 && sb.lw > 0) {
            const vx = L.bx - L.ax,
                vz = L.bz - L.az,
                vl = Math.hypot(vx, vz);
            const dx = vx / vl,
                dz = vz / vl;
            const al = x * dx + z * dz;
            const fiss = _mgFbm(al * 0.07, y * 1.6, (z - dz * al) * 1.6 + (x - dx * al) * 1.6);
            bark = mx([0.022, 0.014, 0.008], [0.085, 0.056, 0.032], _mgSm(0.35, 0.65, fiss));
        }
        const alb = mx(mx(mx(soil, rock, sb.rw), bark, sb.lw), [0.018, 0.02, 0.008], wm);
        const wet = Math.min(1, 0.35 + 0.55 * mo + 0.25 * MOOS_ENTWURF.fbm2(x * 0.08, z * 0.08, 2) + 0.2 * (1 - sb.rw));
        // die Rauheit des Entwurfs (Z. 354): nass glänzt der Grund (0,55), trocken und unter Flechte nicht (0,88)
        return [alb[0] * (1 - 0.4 * wet), alb[1] * (1 - 0.4 * wet), alb[2] * (1 - 0.4 * wet), 0.88 - 0.33 * wet * (1 - lich)];
    }
    // (rein) DER NERV des Substrats: der Stamm steht `stammUeber` cm über dem Boden an seinem Fuß — Soll im Band `stamm.band` (halb
    // eingesunken ab 6 cm bis Ø 25 cm, Rural Development 2025: Ø 0,16 m); `ms` der Bau des Netzes ≤ `bauMs`. null = hält
    function moosKuppelSubstratHaelt(stammUeber, ms, bauMs = MOOS_TRIEB.bauMs, K = MOOS_KUPPEL) {
        const [a, b] = K.stamm.band;
        if (!(stammUeber >= a && stammUeber <= b)) return `moos-substrat: der Stamm steht ${(+stammUeber).toFixed(1)} cm über dem Boden, Band ${a}–${b} cm (Rural Development 2025: Ø 0,16 m) — Täter gelaende-core.js moosKuppelSubstrat`; // prettier-ignore
        if (ms > bauMs) return `moos-substrat: das Netz baute ${(+ms).toFixed(1)} ms > ${bauMs} ms — Täter worlds/gelaende/boden-moos.js beet`; // prettier-ignore
        return null;
    }
    // (rein) der Grund hinter der Kuppel: die Strahldichte (linear, HDR) des Waldes in Richtung (dx, dy, dz) — der `skyMat` des Entwurfs
    // (artifacts/entwurf/moos) als Funktion: Dunst zur Sonne, Kronendach mit Lücken, Unterwuchs im Gegenlicht, Stämme in Luftperspektive,
    // Lichtpunkte, Waldboden unter dem Horizont. Hintergrund im Makro-Gegenlicht: Blattgrün transmittiert 5–10 % (Jacquemoud & Ustin 2019).
    const _mgFr = (v) => v - Math.floor(v);
    function _mgHash(x, y, z) {
        x = _mgFr(x * 0.1031);
        y = _mgFr(y * 0.1031);
        z = _mgFr(z * 0.1031);
        const d = x * (z + 31.32) + y * (y + 31.32) + z * (x + 31.32);
        x += d;
        y += d;
        z += d;
        return _mgFr((x + y) * z);
    }
    function _mgNoise(x, y, z) {
        const ix = Math.floor(x),
            iy = Math.floor(y),
            iz = Math.floor(z);
        const fx = x - ix,
            fy = y - iy,
            fz = z - iz;
        const ux = fx * fx * (3 - 2 * fx),
            uy = fy * fy * (3 - 2 * fy),
            uz = fz * fz * (3 - 2 * fz);
        const h = (a, b, c) => _mgHash(ix + a, iy + b, iz + c);
        const l = (a, b, t) => a + (b - a) * t;
        const z0 = l(l(h(0, 0, 0), h(1, 0, 0), ux), l(h(0, 1, 0), h(1, 1, 0), ux), uy);
        const z1 = l(l(h(0, 0, 1), h(1, 0, 1), ux), l(h(0, 1, 1), h(1, 1, 1), ux), uy);
        return l(z0, z1, uz);
    }
    function _mgFbm(x, y, z) {
        let s = 0,
            a = 0.5;
        for (let i = 0; i < 5; i++) {
            s += a * _mgNoise(x, y, z);
            x = x * 2.03 + 1.7;
            y = y * 2.03 + 9.2;
            z = z * 2.03 + 3.1;
            a *= 0.5;
        }
        return s;
    }
    const _mgSm = (a, b, x) => {
        const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
        return t * t * (3 - 2 * t);
    };
    function moosKuppelGrund(dx, dy, dz, S = MOOS_KUPPEL.sonne) {
        const dl = Math.hypot(dx, dy, dz) || 1;
        const x = dx / dl,
            el = dy / dl,
            z = dz / dl;
        const sl = Math.hypot(S[0], S[1], S[2]);
        const sx = S[0] / sl,
            sy = S[1] / sl,
            sz = S[2] / sl;
        const az = Math.atan2(z, x);
        const sd = Math.max(x * sx + el * sy + z * sz, 0);
        const hl = Math.hypot(x, z) || 1;
        const shl = Math.hypot(sx, sz) || 1;
        const toward = Math.max((x * sx + z * sz) / (hl * shl), 0);
        const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        const hk = 0.55 + 1.6 * toward ** 3 + 2.5 * sd ** 12;
        const haze = [0.33 * hk, 0.35 * hk, 0.16 * hk];
        const sk = 2.2 * (1 + 6 * sd ** 10);
        const leafy = _mgFbm(x * 13 + 2, el * 13 + 2, z * 13 + 2);
        const gap = _mgSm(0.57, 0.63, leafy + 0.05 * (el - 0.5));
        const lk = (0.4 + 1.6 * toward * toward) * _mgSm(0.4, 0.56, leafy);
        const lit = [0.25 * lk, 0.42 * lk, 0.05 * lk];
        const up = mix([0.012 + lit[0], 0.02 + lit[1], 0.007 + lit[2]], [1.4 * sk, 1.6 * sk, 1.8 * sk], gap);
        const ca = _mgSm(0.04, 0.4, el);
        const us = _mgFbm(az * 16, el * 30, 1);
        const us2 = _mgFbm(az * 16 * 2.3 + 5, el * 30 * 2.3 + 5, 2.3 + 5);
        const usMask = 1 - _mgSm(0.05, 0.3, el);
        const uk = (0.3 + 1.6 * toward * toward) * (0.6 + 0.8 * us2);
        let under = mix([0.012, 0.022, 0.006], [0.28 * uk, 0.46 * uk, 0.06 * uk], _mgSm(0.45, 0.62, us2));
        under = mix(under, [haze[0] * 1.3, haze[1] * 1.3, haze[2] * 1.3], _mgSm(0.6, 0.68, us));
        let col = mix(mix(haze, under, usMask), up, ca);
        const wob = (_mgNoise(az * 6, el * 3, 5) - 0.5) * 0.12 * el;
        const t1 = _mgSm(0.76, 0.79, _mgNoise((az + wob) * 11, 1, 1) + 0.04 * el);
        const t2 = _mgSm(0.75, 0.775, _mgNoise((az + wob * 0.6) * 33, 3, 7));
        const t3 = _mgSm(0.72, 0.74, _mgNoise(az * 80, 9, 2));
        const tv = _mgSm(-0.02, 0.06, el) * (1 - ca * 0.4);
        const hs = (k) => [haze[0] * k, haze[1] * k, haze[2] * k];
        col = mix(col, hs(0.72), t3 * tv * 0.7);
        col = mix(col, hs(0.42), t2 * tv * 0.85);
        col = mix(col, [0.012 + haze[0] * 0.1 + lit[0] * 0.2, 0.014 + haze[1] * 0.1 + lit[1] * 0.2, 0.01 + haze[2] * 0.1 + lit[2] * 0.2], t1 * tv); // prettier-ignore
        const sp = _mgNoise(x * 150, el * 150, z * 150);
        const sp2 = _mgNoise(x * 61 + 4, el * 61 + 4, z * 61 + 4);
        const pk = _mgSm(0.9, 0.97, sp) * _mgSm(0.5, 0.7, sp2) * (3 + 14 * toward ** 3) * _mgSm(-0.03, 0.25, el) * (1 - gap * 0.5);
        col = [col[0] + pk, col[1] + 0.9 * pk, col[2] + 0.65 * pk];
        if (el < 0) col = mix(col, [0.02, 0.017, 0.01], _mgSm(0, -0.1, el));
        const g = 6 * sd ** 60;
        return [col[0] + g, col[1] + 0.82 * g, col[2] + 0.58 * g];
    }
    // (rein) der Nerv des Grunds: das Mittel der Leuchtdichte Y (linear) der Karte liegt im Band des Entwurfs-Waldes im Gegenlicht
    // (0,05 … 0,6; dunkler ist ein schwarzes Loch, heller ein Himmel ohne Kronendach) und die Karte baut unter `bauMs` (60 ms)
    function moosKuppelGrundHaelt(yMittel, ms, bauMs = 60) {
        if (!(yMittel >= 0.05 && yMittel <= 0.6)) return "gelaende-core moosKuppelGrund: das Mittel Y der Grund-Karte " + yMittel + " liegt außer dem Band 0,05 … 0,6 (Wald im Gegenlicht des Entwurfs) — Täter moosKuppelGrund"; // prettier-ignore
        if (!(ms <= bauMs)) return "worlds/gelaende/boden-moos.js: die Grund-Karte baute " + ms + " ms > " + bauMs + " ms — Täter beet (moosKuppelGrund je Ecke)"; // prettier-ignore
        return null;
    }
    // (rein) die Kolonien der Kuppel: Saat → [{ x, z, R, Hc, vig, fert }] (cm, relativ zur Mitte), der Wurf des Entwurfs (`polyCol`)
    function moosKuppelKolonien(seed, K = MOOS_KUPPEL) {
        const rg = moosZufall(seed);
        const kol = [];
        const g = (x, z) => Math.max(0, moosKuppelFels(x, z, K.fels));
        for (let n = 0; kol.length < K.kolonien && n < 20000; n++) {
            const x = -16 + 32 * rg();
            const z = -12 + 24 * rg();
            if (moosKuppelFels(x, z, K.fels) < K.traegt) continue;
            const e = 0.14;
            const nx = g(x - e, z) - g(x + e, z);
            const nz = g(x, z - e) - g(x, z + e);
            if (2 * e < K.steile * Math.hypot(nx, 2 * e, nz)) continue;
            if (kol.some((c) => Math.hypot(c.x - x, c.z - z) < K.abstand)) continue;
            kol.push({ x, z, R: K.R[0] + (K.R[1] - K.R[0]) * rg(), Hc: K.Hc[0] + (K.Hc[1] - K.Hc[0]) * rg(), vig: K.vig[0] + (K.vig[1] - K.vig[0]) * rg(), fert: false }); // prettier-ignore
        }
        for (const [hx, hz] of K.held.slice(0, K.fertil)) {
            let best = null;
            for (const c of kol) if (!c.fert && (!best || Math.hypot(c.x - hx, c.z - hz) < Math.hypot(best.x - hx, best.z - hz))) best = c; // prettier-ignore
            if (best) best.fert = true;
        }
        return kol;
    }
    // (rein) die Triebe der Kolonien `kol` über dem Grund `grund(x, z)` (cm) im Rechteck [x0, x1) × [z0, z1): das gejitterte Raster der
    // Zelle, wo die Hülle ≥ 0,22 cm trägt; je Trieb Fuß (m, relativ zur Mitte), Richtung (Normale von Grund + Hülle, 0,35 aufwärts),
    // Drehung, Maßstab (Wuchskraft der Kolonie, die dort am höchsten steht) und Sorte; die Kapseln aus einer eigenen Folge in den
    // fertilen Kolonien (0,85 R, `sporoP`) — Kosten ∝ Fläche / Zelle², nie an der Welt
    function moosKolonieTriebe(seed, kol, grund, x0, x1, z0, z1) {
        const rg = moosZufall(seed);
        const rs = moosZufall((seed ^ 0x5bd1e995) >>> 0);
        const Z = MOOS_TRIEB.zelle;
        const L = MOOS_TRIEB.laenge;
        const S = MOOS_TRIEB.sporo.length;
        const aus = [];
        const kapseln = [];
        const ny = (a, b) => {
            const e = 0.14;
            const nx = grund(a - e, b) - grund(a + e, b);
            const nz = grund(a, b - e) - grund(a, b + e);
            return (2 * e) / Math.hypot(nx, 2 * e, nz);
        };
        const E = (a, b) => grund(a, b) + moosPolsterHuelle(a, b, kol, ny(a, b));
        for (let x = x0; x < x1; x += Z)
            for (let z = z0; z < z1; z += Z) {
                const px = x + rg() * Z;
                const pz = z + rg() * Z;
                const T = moosPolsterHuelle(px, pz, kol, ny(px, pz));
                if (T < 0.22) continue;
                const e = 0.35;
                const n = [E(px - e, pz) - E(px + e, pz), 2 * e, E(px, pz - e) - E(px, pz + e)];
                let nn = Math.hypot(n[0], n[1], n[2]);
                let dir = [n[0] / nn + (rg() - 0.5) * 0.2, n[1] / nn + 0.35, n[2] / nn + (rg() - 0.5) * 0.2];
                nn = Math.hypot(dir[0], dir[1], dir[2]);
                dir = [dir[0] / nn, dir[1] / nn, dir[2] / nn];
                let dom = kol[0];
                let bt = -1;
                for (const c of kol) {
                    const r2 = (px - c.x) ** 2 + (pz - c.z) ** 2;
                    if (r2 < c.R * c.R && c.Hc * Math.sqrt(1 - r2 / (c.R * c.R)) > bt) {
                        bt = c.Hc * Math.sqrt(1 - r2 / (c.R * c.R));
                        dom = c;
                    }
                }
                const sc = dom.vig * (0.9 + 0.18 * rg());
                const h = (T + (-0.18 + 0.3 * rg())) / Math.max(dir[1], 0.45);
                const gy = grund(px, pz);
                const fuss = [px + dir[0] * (h - L * sc), gy + dir[1] * (h - L * sc), pz + dir[2] * (h - L * sc)];
                aus.push({ fuss: fuss.map((q) => q * MOOS_TRIEB.cm), dir, spin: rg() * 6.283, sc, sorte: Math.floor(rg() * MOOS_TRIEB.sorten) });
                // der Sporophyt steigt aus der Spitze des Triebs (0,25 cm unter ihr), aufrecht mit 0,45 der Trieb-Richtung
                if (kol.some((c) => c.fert && (px - c.x) ** 2 + (pz - c.z) ** 2 < 0.7225 * c.R * c.R) && rs() < MOOS_TRIEB.sporoP) {
                    const sv = Math.floor(rs() * S);
                    let sd = [dir[0] * 0.45 + (rs() - 0.5) * 0.24, 1 + dir[1] * 0.45, dir[2] * 0.45 + (rs() - 0.5) * 0.24];
                    const sl = Math.hypot(sd[0], sd[1], sd[2]);
                    sd = [sd[0] / sl, sd[1] / sl, sd[2] / sl];
                    const k = L * sc - 0.25;
                    const f = [fuss[0] + dir[0] * k, fuss[1] + dir[1] * k, fuss[2] + dir[2] * k];
                    kapseln.push({ fuss: f.map((q) => q * MOOS_TRIEB.cm), dir: sd, spin: rs() * 6.283, sc: 0.85 + 0.3 * rs(), sorte: MOOS_TRIEB.sorten + sv }); // prettier-ignore
                }
            }
        return aus.concat(kapseln);
    }
    // (rein) DIE KUPPEL des Entwurfs aus der Saat: die Kolonien über der Felskuppe, ihre Triebe und Kapseln (Fuß in m relativ zur Mitte)
    // (rein) der Moos-Anteil des Grunds unter den Kolonien `kol` am Ort (x, z) cm: die Hülle des Polsters über 0,5 cm (Entwurf Z. 321,
    // ohne das Hypnum-Gewebe); ny die Normale des Grunds nach oben (das Netz trägt sie schon)
    function moosKuppelGrundMoos(x, z, kol, ny) {
        return Math.min(1, moosPolsterHuelle(x, z, kol, ny) / 0.5);
    }
    function moosKuppel(seed, K = MOOS_KUPPEL) {
        const kol = moosKuppelKolonien(seed, K);
        // der Grund der Triebe ist das EINE Substrat (Boden ∪ Fels ∪ Stamm), auf dem auch das Netz der Kuppel liegt
        const grund = (x, z) => moosKuppelSubstrat(x, z, K).h;
        return moosKolonieTriebe(seed, kol, grund, -18, 18, -14, 14);
    }
    // (rein) die Dichte der Polster unter dem Moos-Gewicht m (B15b): die Decke der Fuge (B15a, Tesky 1992) — ohne Moos kein Polster,
    // geschlossen jede Ecke; eine Ecke trägt ihr Polster, wenn der Hash ihres Orts unter der Dichte liegt (die Grenze folgt dem Fleck)
    function moosPolsterDichte(m) {
        return glatt(MOOS.decke[0], MOOS.decke[1], m);
    }
    // (rein) die Sorte v ∈ [0, 7) des Triebs: die Parameter, mit denen der Entwurf seine sieben Vorlagen baut
    function moosTriebSorte(v) {
        return { leafN: 31 + ((v * 3) % 7), dMax: 1.95, green: 1.45, spread: 1.08 + 0.07 * (v % 4), recurve: 0.35 + 0.08 * (v % 5), leafLen: 0.5 + 0.035 * (v % 5), leafW: 0.052, cup: 0.5, bend: 0.08 + 0.05 * (v % 3) }; // prettier-ignore
    }
    // (rein) der Zufall des Entwurfs (mulberry32), damit Kern und Entwurf dieselbe Folge ziehen
    function moosZufall(a) {
        return function () {
            a |= 0;
            a = (a + 0x6d2b79f5) | 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    const moosMix = (a, b, t) => a + (b - a) * t;
    // (rein) GESETZ 1: das Blättchen i von N am Trieb der Sorte o — d Abstand zur Spitze (cm), t Ort am Stämmchen, phi Azimut im
    // Goldenen Winkel, theta Abstand vom Stämmchen, len Länge, rec Rückbiegung, W Breite; rg zieht fünf Zahlen je Blättchen
    function moosTriebBlatt(i, N, o, rg) {
        const fi = i / (N - 1);
        const d = o.dMax * Math.pow(fi, 1.3) + 0.015;
        const t = 1 - d / MOOS_TRIEB.laenge;
        const phi = i * MOOS_TRIEB.winkel + (rg() - 0.5) * 0.3;
        const youth = glatt(0, 0.5, d);
        let theta, len, rec;
        let W = o.leafW * (0.9 + 0.2 * rg());
        if (d < o.green) {
            theta = moosMix(0.1, o.spread, glatt(0.02, 0.6, d)) + (rg() - 0.5) * 0.18;
            len = o.leafLen * (0.3 + 0.7 * youth) * (0.88 + 0.24 * rg());
            rec = o.recurve * youth * (0.7 + 0.6 * rg());
        } else {
            theta = moosMix(o.spread * 0.85, 0.3, glatt(o.green, o.green + 0.7, d)) + (rg() - 0.5) * 0.25;
            len = o.leafLen * (0.55 + 0.4 * rg());
            rec = -0.25 + 0.5 * rg();
            W *= 0.8;
        }
        return { d, t, phi, theta, len, rec, W };
    }
    // (rein) GESETZ 3: die Albedo eines Blättchens im Abstand d (cm) zur Spitze — jung → reif → alt → tot (P die Palette)
    function moosAlter(d, P = MOOS_TRIEB.farbe) {
        const a = glatt(0.04, 0.55, d);
        const b = glatt(P.green * 0.75, P.green * 1.1, d);
        const c = glatt(P.green * 1.1, P.green * 1.6, d);
        const o = [0, 0, 0];
        for (let k = 0; k < 3; k++) o[k] = moosMix(moosMix(moosMix(P.young[k], P.mature[k], a), P.old[k], b), P.dead[k], c);
        return o;
    }
    // (rein) GESETZ 2: das Licht im Polster an der Tiefe d (cm) und dem Ort quer im Blättchen au (0 Rippe … 1 Rand) — occ der Anteil
    // des Himmels (Beer-Lambert, geklemmt ≥ 0,035), live das Leben, tr das durchfallende Licht je Kanal
    function moosLicht(d, au, P = MOOS_TRIEB.farbe) {
        const live = 1 - glatt(P.green * 0.85, P.green * 1.3, d);
        const g = 1 + 0.5 * (1 - glatt(0, 0.5, d));
        const q = moosMix(1, 0.65, glatt(0, 0.6, au));
        const tr = [0, 0, 0];
        for (let k = 0; k < 3; k++) tr[k] = moosMix(P.transB[k], P.transG[k] * g, live) * q;
        const occ = Math.min(1, Math.max(0.035, Math.exp(-d * P.occK)));
        return { occ, live, tr };
    }
    // (rein) GESETZ 4: die Höhe (cm) der Polster-Hülle am Ort (x, z) aus den Kolonien kol [{ x, z, R, Hc }] — t = Hc·√(1 − r²/R²), die
    // Hüllen verschmelzen in der 4-Norm; ny die Steile des Grunds (das Polster nur auf flachem, stabilem Grund)
    function moosPolsterHuelle(x, z, kol, ny) {
        let acc = 0;
        for (const c of kol) {
            const dx = x - c.x;
            const dz = z - c.z;
            const r2 = dx * dx + dz * dz;
            if (r2 >= c.R * c.R) continue;
            const t = c.Hc * Math.sqrt(1 - r2 / (c.R * c.R));
            acc += t * t * t * t;
        }
        if (acc === 0) return 0;
        return Math.pow(acc, 0.25) * glatt(0.35, 0.62, ny);
    }
    // (rein) GESETZ 5: der Stoff eines Punkts im Polster aus Albedo alb, Durchlicht tr und Himmel occ — der Entwurf dämpft das direkte
    // Licht nur um 0,45·(1 − occ), den Himmel um occ (Jacquemoud & Ustin 2019: das Blatt lässt 5–10 % durch, im Gegenlicht trägt es
    // das Bild); die Sonne erreicht die Tiefe zu `sonne` (der Schatten des Entwurfs; Campbell & Norman 1998: K_b = 0,5/sin β ≈ K des
    // Himmels bei β ≈ 30°): [Albedo·kd·sonne (3), Durchlicht·kd·sonne (3), Rest-Himmel occ/(kd·sonne)] — Farbe der Ecke und `durch`
    function moosStoff(alb, tr, occ, sonne = 1) {
        const kd = (1 - 0.45 * (1 - occ)) * sonne;
        return [alb[0] * kd, alb[1] * kd, alb[2] * kd, tr[0] * kd, tr[1] * kd, tr[2] * kd, occ / kd];
    }
    // (rein) der Stoff eines Punkts am Trieb (d Tiefe cm, l Ort längs des Blättchens, u quer: −1 … 1 Blatt, 2 Stämmchen) — Albedo des
    // Alters, Durchlicht `moosLicht.tr`, Himmel des Polsters (`moosStoff`); das Gegenlicht trägt die EINE Licht-Kette des Laubs
    function moosTriebFarbe(d, l, u, P = MOOS_TRIEB.farbe) {
        const au = Math.abs(u);
        if (u > 1.5) {
            const occ = Math.min(1, Math.max(0.03, Math.exp(-d * P.occK)));
            return moosStoff([0.05, 0.022, 0.01], [0.09, 0.025, 0.006], occ, occ);
        }
        const alb = moosAlter(d, P);
        const L = moosLicht(d, au, P);
        const rippe = moosMix(1.3, 0.8, glatt(0, 0.55, au));
        const spitze = glatt(0.8, 1, l) * 0.7;
        const o = [0, 0, 0];
        for (let k = 0; k < 3; k++) o[k] = moosMix(alb[k] * rippe, P.tip[k], spitze);
        // das Durchlicht wächst zur Spitze des Blättchens (die Spreite dünnt aus, die Scheide ist dick): × (0,3 + 0,7·l)
        const sp = 0.3 + 0.7 * l;
        return moosStoff(o, [L.tr[0] * sp, L.tr[1] * sp, L.tr[2] * sp], L.occ, L.occ);
    }
    // (rein) der NERV des Durchlichts: an der lebenden Spitze (d 0) lässt das Blättchen im Grün mehr durch, als es zurückwirft, und das
    // Durchlicht bleibt im Band der Quelle (Jacquemoud & Ustin 2019: T/R im Grün 0,5 … 6) — sonst null, ein Grund als Text
    function moosDurchHaelt(P = MOOS_TRIEB.farbe) {
        const s = moosTriebFarbe(0, 0.9, 0, P);
        const q = s[4] / Math.max(1e-6, s[1]);
        if (!(q >= 0.5 && q <= 6)) return "Durchlicht/Albedo im Gruen " + q.toFixed(2) + " ausser 0,5 … 6";
        if (!(s[4] > s[3] && s[4] > s[5])) return "Durchlicht der Spitze nicht gruen (" + s.slice(3, 6).map((x) => x.toFixed(3)).join(" ") + ")"; // prettier-ignore
        return null;
    }
    // (rein) eine Röhre um die Punkte pts (cm) wie im Entwurf: Tangente aus der Mitten-Differenz, die Normale nachgeführt, je Ring
    // `seiten` Ecken mit Radius rad(t, a) und Farbe farbe(t, a); ecke(x, y, z, rgb) legt eine Ecke, I die Dreiecke
    function moosRoehre(pts, seiten, rad, farbe, ecke, I) {
        const n = pts.length;
        const T = pts.map((p, i) => {
            const a = pts[Math.max(0, i - 1)];
            const b = pts[Math.min(n - 1, i + 1)];
            const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
            const l = Math.hypot(d[0], d[1], d[2]) || 1;
            return [d[0] / l, d[1] / l, d[2] / l];
        });
        let nr = Math.abs(T[0][1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
        let erste = -1;
        for (let i = 0; i < n; i++) {
            const t = T[i];
            const dn = nr[0] * t[0] + nr[1] * t[1] + nr[2] * t[2];
            nr = [nr[0] - t[0] * dn, nr[1] - t[1] * dn, nr[2] - t[2] * dn];
            const nn = Math.hypot(nr[0], nr[1], nr[2]) || 1;
            nr = [nr[0] / nn, nr[1] / nn, nr[2] / nn];
            const b = [t[1] * nr[2] - t[2] * nr[1], t[2] * nr[0] - t[0] * nr[2], t[0] * nr[1] - t[1] * nr[0]];
            const u = n > 1 ? i / (n - 1) : 0;
            const p = pts[i];
            for (let k = 0; k < seiten; k++) {
                const a = (k / seiten) * Math.PI * 2;
                const r = rad(u, a);
                const ca = Math.cos(a) * r;
                const sa = Math.sin(a) * r;
                const e = ecke(p[0] + nr[0] * ca + b[0] * sa, p[1] + nr[1] * ca + b[1] * sa, p[2] + nr[2] * ca + b[2] * sa, farbe(u, a)); // prettier-ignore
                if (erste < 0) erste = e;
            }
        }
        for (let i = 0; i < n - 1; i++)
            for (let k = 0; k < seiten; k++) {
                const a = erste + i * seiten + k;
                const b = erste + i * seiten + ((k + 1) % seiten);
                I.push(a, a + seiten, b, b, a + seiten, b + seiten);
            }
    }
    // (rein) die Geometrie EINES Sporophyten der Vorlage v ∈ [0, 5) (Saat seed) in Metern, y = Wuchsrichtung: der Stiel (Seta, 16
    // Glieder, 5 Seiten), oben in die Neigung incl gebogen, die vierkantige Kapsel (0,42 cm, 12 Seiten), die Haube (Calyptra) über ihr
    // — Maße und Farben des Entwurfs `buildSporo`; die Farbe je Ecke ist die Albedo, das Gegenlicht trägt die Licht-Kette des Laubs
    function moosSporophytGeometrie(v, seed) {
        const o = MOOS_TRIEB.sporo[v];
        const rg = moosZufall(seed);
        const s = MOOS_TRIEB.cm;
        const P = [];
        const C = [];
        const D = [];
        const I = [];
        const ecke = (x, y, z, c) => {
            P.push(x * s, y * s, z * s);
            C.push(c[0], c[1], c[2]);
            D.push(c[3], c[4], c[5], c[6]);
            return P.length / 3 - 1;
        };
        const mix3 = (a, b, t) => [moosMix(a[0], b[0], t), moosMix(a[1], b[1], t), moosMix(a[2], b[2], t)];
        const norm = (a) => {
            const l = Math.hypot(a[0], a[1], a[2]) || 1;
            return [a[0] / l, a[1] / l, a[2] / l];
        };
        // der Stiel: aufrecht, ein Hauch Schwanken, im oberen Fünftel in die Neigung der Kapsel
        const az = rg() * 6.283;
        const dx = Math.cos(az);
        const dz = Math.sin(az);
        const glieder = 16;
        let dir = norm([0.05 * dx, 1, 0.05 * dz]);
        const seta = [[0, 0, 0]];
        let p = [0, 0, 0];
        for (let i = 1; i <= glieder; i++) {
            const t = i / glieder;
            const biege = t > 0.82 ? o.incl / ((1 - 0.82) * glieder) : 0.02 * Math.sin(t * 6);
            dir = norm([dir[0] + dx * biege, dir[1], dir[2] + dz * biege]);
            p = [p[0] + (dir[0] * o.L) / glieder, p[1] + (dir[1] * o.L) / glieder, p[2] + (dir[2] * o.L) / glieder];
            seta.push(p);
        }
        moosRoehre(seta, 5, (t) => 0.013 * (1 - 0.25 * t), (t) => {
            const alb = mix3([0.08, 0.02, 0.007], [0.26, 0.12, 0.025], t);
            const occ = moosMix(0.25, 1, glatt(0, 0.35, t));
            return moosStoff(alb, mix3([0.22, 0.035, 0.005], [0.42, 0.2, 0.03], t), occ, occ);
        }, ecke, I); // prettier-ignore
        // die Kapsel: längs der letzten Richtung, vierkantig im Bauch (die 4-Norm des Kreises)
        const ax = dir;
        const top = p;
        const cl = 0.42;
        const prof = (t) => (t < 0.12 ? moosMix(0.016, 0.07, glatt(0, 0.12, t)) : t < 0.78 ? 0.074 + 0.006 * Math.sin(3 * t) : moosMix(0.074, 0.01, glatt(0.78, 1, t))); // prettier-ignore
        const sq = (a) => 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)), 4) + Math.pow(Math.abs(Math.sin(a)), 4), 0.25);
        const kap = [];
        for (let i = 0; i <= 10; i++) kap.push([top[0] + ax[0] * cl * (i / 10), top[1] + ax[1] * cl * (i / 10), top[2] + ax[2] * cl * (i / 10)]); // prettier-ignore
        moosRoehre(kap, 12, (t, a) => prof(t) * (t > 0.15 && t < 0.78 ? sq(a) * 0.88 : 1), (t) => {
            const alb = mix3(mix3([0.11, 0.09, 0.03], [0.2, 0.1, 0.03], glatt(0.6, 1, t)), [0.3, 0.07, 0.02], glatt(0.85, 0.95, t));
            return moosStoff(alb, [alb[0] * 1.6, alb[1] * 1.6, alb[2] * 1.6], 1);
        }, ecke, I); // prettier-ignore
        // die Haube (junge Kapsel): ein behaarter Kegel über der Kapsel
        if (o.cal) {
            const hl = cl + 0.22;
            const hb = [top[0] - ax[0] * 0.12, top[1] - ax[1] * 0.12, top[2] - ax[2] * 0.12];
            const hau = [];
            for (let i = 0; i <= 10; i++) hau.push([hb[0] + ax[0] * hl * (i / 10), hb[1] + ax[1] * hl * (i / 10), hb[2] + ax[2] * hl * (i / 10)]); // prettier-ignore
            const haar = (t, a) => 0.5 + 0.5 * Math.sin(7 * a + 20 * t);
            moosRoehre(hau, 10, (t, a) => moosMix(0.1, 0.02, Math.pow(t, 1.6)) * (1 + 0.12 * Math.sin(7 * a + 20 * t)), (t, a) => {
                const k = 0.7 + 0.5 * haar(t, a);
                return moosStoff([0.42 * k, 0.3 * k, 0.11 * k], [0.9, 0.6, 0.18], 1);
            }, ecke, I); // prettier-ignore
        }
        return { pos: new Float32Array(P), col: new Float32Array(C), durch: new Float32Array(D), idx: new Uint32Array(I), seta: o.L }; // prettier-ignore
    }
    // (rein) die Geometrie EINES Triebs der Sorte v (Saat seed) in Metern, y = Wuchsrichtung: pos/col je Ecke, idx je Dreieck — das
    // Stämmchen als Röhre (5 Seiten, 10 Ringe), jedes Blättchen als Fläche mit Rinne (3 Ecken quer, 5 Reihen längs)
    function moosTriebGeometrie(v, seed) {
        const o = moosTriebSorte(v);
        const rg = moosZufall(seed);
        const L = MOOS_TRIEB.laenge;
        const s = MOOS_TRIEB.cm;
        const P = [];
        const C = [];
        const D = [];
        const I = [];
        const ecke = (x, y, z, d, l, u) => {
            P.push(x * s, y * s, z * s);
            const f = moosTriebFarbe(d, l, u);
            C.push(f[0], f[1], f[2]);
            D.push(f[3], f[4], f[5], f[6]);
            return P.length / 3 - 1;
        };
        const baz = rg() * 6.283;
        const cb = Math.cos(baz) * o.bend;
        const sb = Math.sin(baz) * o.bend;
        const stamm = (t) => [cb * t * t, t * L, sb * t * t];
        const tangente = (t) => {
            const a = [2 * cb * t, L, 2 * sb * t];
            const n = Math.hypot(a[0], a[1], a[2]);
            return [a[0] / n, a[1] / n, a[2] / n];
        };
        // das Stämmchen: Rahmen wie im Entwurf (Normale gegen die Tangente nachgeführt)
        const ringe = 10;
        const seiten = 5;
        let nr = [1, 0, 0];
        for (let i = 0; i <= ringe; i++) {
            const t = i / ringe;
            const T = tangente(t);
            const p = stamm(t);
            const dn = nr[0] * T[0] + nr[1] * T[1] + nr[2] * T[2];
            nr = [nr[0] - T[0] * dn, nr[1] - T[1] * dn, nr[2] - T[2] * dn];
            const nn = Math.hypot(nr[0], nr[1], nr[2]);
            nr = [nr[0] / nn, nr[1] / nn, nr[2] / nn];
            const b = [T[1] * nr[2] - T[2] * nr[1], T[2] * nr[0] - T[0] * nr[2], T[0] * nr[1] - T[1] * nr[0]];
            const r = 0.022 * (1 - 0.35 * t);
            for (let k = 0; k < seiten; k++) {
                const a = (k / seiten) * Math.PI * 2;
                const ca = Math.cos(a) * r;
                const sa = Math.sin(a) * r;
                ecke(p[0] + nr[0] * ca + b[0] * sa, p[1] + nr[1] * ca + b[1] * sa, p[2] + nr[2] * ca + b[2] * sa, (1 - t) * L, 0, 2);
            }
        }
        for (let i = 0; i < ringe; i++)
            for (let k = 0; k < seiten; k++) {
                const a = i * seiten + k;
                const b = i * seiten + ((k + 1) % seiten);
                I.push(a, a + seiten, b, b, a + seiten, b + seiten);
            }
        // die Blättchen: Scheide breit, dann die schmale Spreite (Profil des Entwurfs)
        const prof = (l) => (l < 0.14 ? 1.0 : 0.62 * Math.pow(1 - (l - 0.14) / 0.86, 0.7));
        const LS = [0, 0.14, 0.42, 0.72, 1];
        for (let i = 0; i < o.leafN; i++) {
            const B = moosTriebBlatt(i, o.leafN, o, rg);
            const up = tangente(B.t);
            const pos = stamm(B.t);
            let r = [Math.cos(B.phi), 0, Math.sin(B.phi)];
            const ru = r[0] * up[0] + r[2] * up[2];
            r = [r[0] - up[0] * ru, r[1] - up[1] * ru, r[2] - up[2] * ru];
            const rn = Math.hypot(r[0], r[1], r[2]) || 1;
            r = [r[0] / rn, r[1] / rn, r[2] / rn];
            let w = [up[1] * r[2] - up[2] * r[1], up[2] * r[0] - up[0] * r[2], up[0] * r[1] - up[1] * r[0]];
            const wn = Math.hypot(w[0], w[1], w[2]);
            w = [w[0] / wn, w[1] / wn, w[2] / wn];
            let prevL = 0;
            const reihen = [];
            for (let k = 0; k < LS.length; k++) {
                const l = LS[k];
                const a = B.theta + B.rec * l * l;
                const n = [up[0] * Math.sin(a) - r[0] * Math.cos(a), up[1] * Math.sin(a) - r[1] * Math.cos(a), up[2] * Math.sin(a) - r[2] * Math.cos(a)]; // prettier-ignore
                if (k > 0) {
                    const am = B.theta + B.rec * ((l + prevL) / 2) ** 2;
                    const f = (l - prevL) * B.len;
                    for (let j = 0; j < 3; j++) pos[j] += (up[j] * Math.cos(am) + r[j] * Math.sin(am)) * f;
                }
                prevL = l;
                const hw = B.W * prof(l);
                const c = hw * o.cup;
                const q = (sw, sn, u) => ecke(pos[0] + w[0] * sw + n[0] * sn, pos[1] + w[1] * sw + n[1] * sn, pos[2] + w[2] * sw + n[2] * sn, B.d, l, u); // prettier-ignore
                reihen.push([q(-hw, c, -1), q(0, -hw * 0.12, 0), q(hw, c, 1)]);
            }
            for (let k = 0; k < reihen.length - 1; k++) {
                const [a0, a1, a2] = reihen[k];
                const [b0, b1, b2] = reihen[k + 1];
                I.push(a0, a1, b0, a1, b1, b0, a1, a2, b1, a2, b2, b1);
            }
        }
        return { pos: new Float32Array(P), col: new Float32Array(C), durch: new Float32Array(D), idx: new Uint32Array(I), blaetter: o.leafN }; // prettier-ignore
    }
    // (rein) EIN Polster (Klon einer Spore) mit Radius R und Höhe Hc (cm) um (0, 0): die Triebe auf dem gejitterten Raster der Zelle
    // 0,3 cm, wo die Hülle ≥ 0,22 cm trägt; je Trieb Fuß (m, relativ zur Mitte), Richtung (Hüllen-Normale + 0,35 aufwärts), Drehung,
    // Maßstab (Wuchskraft vig) und Sorte — Kosten ∝ (R/Zelle)², nie an der Welt
    // (der Sonderfall der Kuppel: EINE Kolonie auf ebenem Grund, `moosKolonieTriebe`; weiblich mit `fertil` aus der Folge der Saat)
    function moosPolster(seed, R, Hc, vig = 1) {
        const fert = moosZufall((seed ^ 0x2545f491) >>> 0)() < MOOS_TRIEB.fertil;
        return moosKolonieTriebe(seed, [{ x: 0, z: 0, R, Hc, vig, fert }], () => 0, -R, R, -R, R);
    }
    // DER NERV DES TRIEBS (O(1), auf den Zahlen, die das Polster ohnehin rechnet): der Trieb liegt im Band der Quelle (Smith Merrill 2007:
    // 1–10 cm), seine Sorte trägt 31–37 Blättchen — sonst der Bruch beim Namen
    function moosTriebHaelt(sorte, sc) {
        if (sorte >= MOOS_TRIEB.sorten) {
            const L = MOOS_TRIEB.sporo[sorte - MOOS_TRIEB.sorten];
            const h = L ? L.L * sc : NaN;
            if (!(h >= MOOS_TRIEB.seta[0] && h <= MOOS_TRIEB.seta[1]))
                return `moosTrieb: Stiel der Kapsel ${h.toFixed(2)} cm außerhalb ${MOOS_TRIEB.seta.join("–")} cm (FNA Bd. 28, Polytrichum) — Täter MOOS_TRIEB.sporo/moosPolster`; // prettier-ignore
            return null;
        }
        const h = MOOS_TRIEB.laenge * sc;
        if (h < MOOS_TRIEB.band[0] || h > MOOS_TRIEB.band[1])
            return `moosTrieb: Trieb ${h.toFixed(2)} cm außerhalb ${MOOS_TRIEB.band.join("–")} cm (Smith Merrill 2007) — Täter MOOS_TRIEB/moosPolster`;
        const N = moosTriebSorte(sorte).leafN;
        if (N < MOOS_TRIEB.blaetter[0] || N > MOOS_TRIEB.blaetter[1])
            return `moosTrieb: Sorte ${sorte} trägt ${N} Blättchen außerhalb ${MOOS_TRIEB.blaetter.join("–")} — Täter moosTriebSorte`;
        return null;
    }
    // (rein) der Nerv des Baus am Auge (B15c): ein Ort baut seine Triebe in EINEM Bild — hält der Bau länger als 0,1 s, steht
    // das Bild (Nielsen 1993: 0,1 s gilt als sofort); `ms` der Bau, `polster` seine Polster
    function moosTriebBauHaelt(ms, polster) {
        if (ms > MOOS_TRIEB.bauMs)
            return `moosTrieb: der Bau am Auge hielt das Bild ${ms.toFixed(1)} ms für ${polster} Polster (Schwelle ${MOOS_TRIEB.bauMs} ms, Nielsen 1993) — Täter _moosTriebeGruppe/moosPolster`;
        return null;
    }
    // DIE FARBE DER ERDE NACH DEM KLIMA DES ORTS (karte2.planet.relief.boden#1) — die Erde (`dirt`, die einzige nackte Boden-Klasse der
    // Palette: `mead`/`wet` sind Wiesen-Grund, der kahle heiße Trockenort trägt `wueste`) ist nie eine Konstante, sie ist das Klima:
    //   HUMUS   Jenny (1930, Missouri AES Res. Bull. 152; 1941 „Factors of Soil Formation“): der organische Stoff (N) des Oberbodens
    //           steigt je 10 °C kühlerem Jahresmittel auf das 2- bis 3-Fache (`humusJe10K` 2,5) und mit dem Niederschlag (gesättigt,
    //           `humusP` 500 mm). h = 2,5^(−T/10)·(1 − e^(−P/500)); die Heimat (7 °C, 547,5 mm) h₀ = 0,350. Der Humus dunkelt: die
    //           Albedo ∝ (1 + k)/(1 + k·h/h₀) (k 1: der Munsell-Wert 3 der Heimat-Erde 10YR 3/2 steigt im heißen Trockenort zur 5–6
    //           der Steppenböden, fällt im kalten Nassen zur 2 der Moorerde; geklemmt [0,5, 2,2]).
    //   RÖTE    Schwertmann, Murad & Schulze (1982, Geoderma 27:209): der Hämatit (2,5YR) wächst mit der Wärme und fällt mit der
    //           Nässe zugunsten des Goethits (10YR); die Terra rossa Italiens trägt Hämatit ab 8,4 °C Jahresmittel (Clays Clay Min.,
    //           MAT 8,4–20,3 °C). r = glatt(8, 20, T)·(1 − ½·glatt(800, 2 000, P)); die Röte färbt mit dem Verhältnis 2,5YR 4/6 :
    //           10YR 4/4 (`hematit`, linear).
    // RELATIV zur Heimat (die Heimat ist die Identität, byte-gleich): die Palette des Studios trägt die Heimat-Erde, der Ort skaliert
    // sie. Leser: der Boden-Stoff (`_bodenFarbeAt`, der Worker `bodenFarbe` mit DIESER Funktion); die Wege und der Acker
    // (stamm/siedlung-wege.js) lesen sie noch nicht (OFFEN, eigener Stempel).
    const ERDE_KLIMA = Object.freeze({
        humusJe10K: 2.5,
        humusP: 500,
        k: 1,
        hell: Object.freeze([0.5, 2.2]),
        rot: Object.freeze([8, 20]),
        rotNass: Object.freeze([800, 2000]),
        hematit: Object.freeze([1.45, 0.75, 0.82]),
        // DER UNTERBODEN (der Anschnitt): der Bw-Horizont der Braunerde unter dem Oberboden (FAO, Guidelines for Soil Description
        // 2006: Ah 10YR 2/2–3/3, Bw 10YR 4/4–5/6) — der Unterboden der Heimat IST 10YR 4/4 (sRGB ≈ 118/92/58, Y 0,12 nach ASTM D1535),
        // linear gegen die Erde der Palette (`dirt` 0x5c4a33): [1,693, 1,563, 1,278]; die Erde der Wiesen-Wache bleibt nicht-grün
        unterboden: Object.freeze([1.693, 1.563, 1.278]),
    });
    function erdKlima(K) {
        const T = (K.sommer + K.winter) / 2;
        const P = K.niederschlagMm > 0 ? K.niederschlagMm : 0;
        const E = ERDE_KLIMA;
        return {
            humus: Math.pow(E.humusJe10K, -T / 10) * (1 - Math.exp(-P / E.humusP)),
            rot: glatt(E.rot[0], E.rot[1], T) * (1 - 0.5 * glatt(E.rotNass[0], E.rotNass[1], P)),
        };
    }
    const ERDE_JE = new WeakMap();
    function ortErde(P, L) {
        const O = ortDer(L);
        let je = ERDE_JE.get(O);
        if (!je) ERDE_JE.set(O, (je = new WeakMap()));
        let aus = je.get(P);
        if (aus) return aus;
        const E = ERDE_KLIMA;
        const h = erdKlima(O.klimaHeute);
        const h0 = ORT_HEIMAT_ERDE || (ORT_HEIMAT_ERDE = erdKlima(ortGesetz(null).klimaHeute));
        if (h.humus === h0.humus && h.rot === h0.rot) aus = P;
        else {
            let a = (1 + E.k) / (1 + (E.k * h.humus) / h0.humus);
            a = a < E.hell[0] ? E.hell[0] : a > E.hell[1] ? E.hell[1] : a;
            const d = P.dirt;
            const f = [0, 1, 2].map(
                (c) => (a * (1 + (E.hematit[c] - 1) * h.rot)) / (1 + (E.hematit[c] - 1) * h0.rot)
            );
            const o = {};
            for (const k of Object.keys(P)) o[k] = P[k];
            o.dirt = Object.freeze([d[0] * f[0], d[1] * f[1], d[2] * f[2]]);
            aus = Object.freeze(o);
        }
        je.set(P, aus);
        return aus;
    }
    let ORT_HEIMAT_ERDE = null;
    // DER HUMUS DES AH (A129): die offene Erde ist der Ah, sein Humus färbt neutral, nicht nur dunkel (FAO, Guidelines for Soil
    // Description 2006: der mollic Ah feucht Chroma ≤ 3, die Schwarzerde 10YR 2/1; Munsell-Chroma 1 ≈ C*ab 5). Die Erde behält ihre
    // Helligkeit L*, ihr Chroma fällt auf AH_HUMUS.chroma, ihr Ton auf 10YR (Munsell 10YR 2/2 = #3d2a1c, h_ab ≈ 62°). Lab aus linearem
    // sRGB (D65, CIE 1976), der Zweig f = ∛t (die Erde im Band nach Post 2000 trägt Y ≥ 0,024, L* ≥ 17). EINE Quelle für den Grund
    // der Bühne (huelle `grundDerWahl`) und die offene Erde der Welt (stoff-material, `_terrainGeologyAlbedo`): `T` ist der
    // TSL-Namensraum (dann ist `c` ein vec3-Knoten), ohne `T` rechnet sie Zahlen.
    const AH_HUMUS = Object.freeze({ chroma: 5, ton: (62 * Math.PI) / 180 });
    function ahHumus(c, T) {
        const [da, db] = [(AH_HUMUS.chroma * Math.cos(AH_HUMUS.ton)) / 500, (AH_HUMUS.chroma * Math.sin(AH_HUMUS.ton)) / 200];
        if (T) {
            const Y = T.dot(c, T.vec3(0.2126, 0.7152, 0.0722)).max(1e-6);
            const fy = T.pow(Y, 1 / 3);
            const [fx, fz] = [fy.add(da), fy.sub(db)];
            const [X, Z] = [fx.mul(fx).mul(fx).mul(0.95047), fz.mul(fz).mul(fz).mul(1.08883)];
            return T.vec3(
                X.mul(3.2406).sub(Y.mul(1.5372)).sub(Z.mul(0.4986)),
                X.mul(-0.9689).add(Y.mul(1.8758)).add(Z.mul(0.0415)),
                X.mul(0.0557).sub(Y.mul(0.204)).add(Z.mul(1.057))
            ).max(0);
        }
        const Y = Math.max(1e-6, 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]);
        const fy = Math.cbrt(Y);
        const X = 0.95047 * (fy + da) ** 3;
        const Z = 1.08883 * (fy - db) ** 3;
        return [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z].map(
            (v) => Math.max(0, v)
        );
    }
    // DIE ERDE AM ANSCHNITT (boden#1): der Unterboden des Orts — die Erde in der Farbe seines Klimas (`ortErde` über der Erde des
    // Grundtons `B.erde`) × `ERDE_KLIMA.unterboden`. Leser: `felsStoff` und `felsStoffPunkt` (die Wand des Erdbaus). Ohne die Erde
    // im Grundton bricht der Anschnitt laut (`felsBasis(…, erde)`).
    const ANSCHNITT_JE = new WeakMap();
    function anschnittErde(B, L) {
        if (!B.erde) throw new Error("anschnittErde: der Grundton trägt keine Erde (`felsBasis(basis, dunkel, akzent, erde)`)");
        const P = ortErde(B.erde, L);
        let e = ANSCHNITT_JE.get(P);
        if (!e) {
            const U = ERDE_KLIMA.unterboden;
            e = Object.freeze([P.dirt[0] * U[0], P.dirt[1] * U[1], P.dirt[2] * U[2]]);
            ANSCHNITT_JE.set(P, e);
        }
        return e;
    }
    function moosDeckung(fe, km, nord, ny) {
        if (!(ny > 0.15)) return 0;
        const s = nord > 0 ? glatt(0, MOOS.schatten, nord) : 0;
        const f = fe > 0 ? (fe < 1 ? fe : 1) : 0;
        const m = 1 - (1 - f) * (1 - km * (0.5 + 0.5 * s));
        return glatt(MOOS.nass[0], MOOS.nass[1], m) * glatt(0.15, 0.7, ny);
    }
    // DIE ANTEILE DES BODENS (karte2.planet.relief.boden#1, anteile_abw_pct ≤ 20 %): an `posen` Zufallsposen (Saat „boden-anteile“,
    // ± `weite` m) je ein Feld `feld` m im Schritt `schritt` m — die Steile und der Nordhang aus der Höhe, die Deckung des Mooses
    // (`moosDeckung` × `FELS.moosDeckung` × das Fleck-Mittel, die Erwartung der Fläche) je Drittel der Feuchte fe gegen Bartels et al.
    // (2018, Front. Plant Sci. 9:858, Tab. 1: die Deckung je Waldtyp, die entlang des Depth-to-Water-Index geordnet liegen — Nadel am
    // nassen Ende 31,0 % · Misch 19,8 % · Laub am trockenen Ende 2,8 %; die Drittel der Feuchte sind ihr Stellvertreter); der Schutt am Steilen
    // (`hangSchutt`) unter 30° gegen DiBiase, Heimsath & Whipple (2012, ESPL 37:855: darunter kaum entblößt, ≤ `schuttFlach`).
    // Die Abweichung je Klasse |Ist − Soll| / max(Soll, `nenner`) (die trockene Klasse streut 0–17 % um 2,8 %).
    // → { moos[3], soll[3], abw[3], schuttFlach, schuttSteil (≥ 40°), anteileAbwPct, punkte, bruch }. Leser: das Studio des Geländes.
    const BODEN_ANTEILE = Object.freeze({
        moos: Object.freeze([0.31, 0.198, 0.028]),
        fe: Object.freeze([5 / 6, 1 / 2, 1 / 6]),
        schuttFlach: 0.02,
        nenner: 0.1,
        posen: 30,
        weite: 2048,
        feld: 48,
        schritt: 4,
    });
    const _BA_FLACH = 1 - Math.cos((30 * Math.PI) / 180),
        _BA_STEIL = 1 - Math.cos((40 * Math.PI) / 180);
    function bodenAnteile(L, posen) {
        const A = BODEN_ANTEILE,
            N = posen > 0 ? posen : A.posen,
            s = saatHash("boden-anteile");
        // der Teppich trägt im Mittel genau seinen Anteil (`moosTeppich`), die Feuchte je Drittel an 4 Stellen über das Drittel
        const km = moosKlima(L),
            fm = FELS.moosDeckung / 4;
        const M = [0, 0, 0];
        let punkte = 0,
            flach = 0,
            sFlach = 0,
            steil = 0,
            sSteil = 0;
        for (let i = 0; i < N; i++) {
            const px = (zufall(s, i, 1, 0) * 2 - 1) * A.weite,
                pz = (zufall(s, i, 2, 0) * 2 - 1) * A.weite;
            for (let u = 0; u < A.feld; u += A.schritt)
                for (let v = 0; v < A.feld; v += A.schritt) {
                    const x = px + u,
                        z = pz + v;
                    const gx = (hoehe(L, x + 1, z, true) - hoehe(L, x - 1, z, true)) / 2;
                    const gz = (hoehe(L, x, z + 1, true) - hoehe(L, x, z - 1, true)) / 2;
                    const ny = 1 / Math.sqrt(1 + gx * gx + gz * gz),
                        st = 1 - ny;
                    const hs = hangSchutt(x, z, st);
                    if (st < _BA_FLACH) {
                        flach++;
                        sFlach += hs;
                    } else if (st >= _BA_STEIL) {
                        steil++;
                        sSteil += hs;
                    }
                    for (let k = 0; k < 3; k++)
                        for (let j = 0; j < 4; j++) M[k] += fm * moosDeckung(1 - (k + (j + 0.5) / 4) / 3, km, gz * ny, ny);
                    punkte++;
                }
        }
        const moos = M.map((m) => m / punkte);
        const abw = moos.map((m, k) => Math.abs(m - A.moos[k]) / Math.max(A.moos[k], A.nenner));
        const schuttFlach = flach ? sFlach / flach : 0;
        const aus = {
            moos,
            soll: A.moos,
            abw,
            schuttFlach,
            schuttSteil: steil ? sSteil / steil : 0,
            anteileAbwPct: 100 * Math.max(abw[0], abw[1], abw[2], schuttFlach > A.schuttFlach ? 1 : 0),
            punkte,
        };
        aus.bruch = bodenAnteileHaelt(aus);
        return aus;
    }
    // DER NERV DER ANTEILE: das Gesetz der Quelle ordnet das Moos nass ≥ feucht ≥ trocken (Bartels 2018) und hält den Schutt unter 30°
    // unter `schuttFlach` (DiBiase 2012) — O(1) auf den Zahlen, die `bodenAnteile` ohnehin rechnet. → null oder der Bruch beim Namen.
    function bodenAnteileHaelt(a) {
        const m = a.moos;
        if (!(m[0] >= m[1] && m[1] >= m[2]))
            return `bodenAnteile: Moos nass ${m[0].toFixed(3)} · feucht ${m[1].toFixed(3)} · trocken ${m[2].toFixed(3)} nicht geordnet (Bartels 2018) — Täter MOOS.nass/moosDeckung`;
        if (a.schuttFlach > BODEN_ANTEILE.schuttFlach)
            return `bodenAnteile: Schutt unter 30° ${a.schuttFlach.toFixed(3)} > ${BODEN_ANTEILE.schuttFlach} (DiBiase 2012) — Täter hangSchutt`;
        return null;
    }
    // (rein) der Selbsttest der Anteile → [] oder die Fehler beim Namen: die Heimat (planNormal({})) trägt die Anteile im Band
    // (≤ 20 %, die Zahl steht im Fehler), ein umgekehrtes Moos und ein Schutt am Flachen MÜSSEN den Nerv beim Namen feuern.
    function bodenAnteileSelbsttest(L) {
        const f = [];
        const a = bodenAnteile(L);
        if (a.bruch || !(a.anteileAbwPct <= 20)) f.push(`Heimat anteile_abw_pct ${a.anteileAbwPct.toFixed(1)} · Moos ${a.moos.map((v) => v.toFixed(3)).join("/")} · Schutt flach ${a.schuttFlach.toFixed(3)} · ${a.bruch || ""}`); // prettier-ignore
        if (!bodenAnteileHaelt({ moos: [0.1, 0.2, 0.3], schuttFlach: 0 })) f.push("umgekehrtes Moos feuert nicht");
        if (!bodenAnteileHaelt({ moos: [0.3, 0.2, 0.1], schuttFlach: 0.1 })) f.push("Schutt am Flachen feuert nicht");
        if (bodenAnteileHaelt({ moos: [0.3, 0.2, 0.03], schuttFlach: 0 })) f.push("Band ohne Bruch feuert");
        // das Durchlicht des Polsters (B15d): das Gesetz hält, ein Blatt ohne Durchlass und eines aus Glas MÜSSEN den Nerv feuern
        const dh = moosDurchHaelt();
        if (dh) f.push("Durchlicht: " + dh);
        if (!moosDurchHaelt({ ...MOOS_TRIEB.farbe, transG: [0, 0, 0], transB: [0, 0, 0] })) f.push("Blatt ohne Durchlass feuert nicht");
        if (!moosDurchHaelt({ ...MOOS_TRIEB.farbe, transG: [5, 9, 1] })) f.push("Blatt aus Glas feuert nicht");
        // der Teppich trägt seinen Anteil als Fläche: das Mittel an 4 096 Punkten ≈ D, innen geschlossen (Gewicht 1). Die Punkte liegen
        // im Raum wie die der Welt (y frei, nie auf der Gitter-Ebene y = 0 des Rauschens: dort ist wert3 breiter verteilt, das Mittel lag
        // seit C51 bei 0,059/0,248/0,342 statt 0,03/0,2/0,31 — der Zeuge maß die Ebene, nicht das Gesetz; B15d platz2 12.12.)
        for (const D of [0.03, 0.2, 0.31]) {
            let s = 0,
                voll = 0;
            for (let k = 0; k < 4096; k++) {
                const w = moosTeppich((k * 7.31) % 977, (k * 0.7548776662) % 64, ((k * 13.7) % 1013) + k * 0.01, 1, 1, D);
                s += w;
                if (w > 0.999) voll++;
            }
            if (!(Math.abs(s / 4096 - D) < 0.02 && voll > 0)) f.push(`Teppich D ${D}: Mittel ${(s / 4096).toFixed(3)}, geschlossen ${voll}`);
        }
        return f;
    }
    // Der Fleck des Mooses: wo das Netz ihn trägt (`tm`), sonst sein Mittel — Fels und Erde teilen die Form; die Linse
    // gate:hoehlen-sicht (q) misst das Fern-Mittel gegen das Nah-Mittel an 16 384 Punkten je λ (bis 28.11. lag die Ferne 11 % darunter).
    // DIE DECKUNG IST FLÄCHE (C51 platz5 11.12.): Bartels et al. (2018, Tab. 1) zählen den Anteil der Plot-Fläche, den Moos deckt —
    // wo der Teppich liegt, ist er geschlossen. `moosTeppich` legt den Anteil D darum als Fläche: die Schwelle θ des Fleck-Rauschens
    // n steht so, dass E[glatt(θ − rand, θ + rand, n)] = D (`moosSchwelle`, die Umkehr der Verteilung von wert3, EINMAL an 16 384
    // Punkten der Folge R3 auf 65 Stufen von θ gerechnet) — innen Gewicht 1, außen 0. Wo das Netz die Welle nicht trägt (tm → 0),
    // steht D selbst: Nähe und Ferne tragen dasselbe Mittel. Bis 11.12. lag das Moos als Alpha 0,75 × Fleck × Deckung — blasse
    // Flecken, im Nassen gedeckelt bei 0,75 × 0,358 = 26,9 %.
    let MOOS_VERTEILUNG = null;
    function moosVerteilung() {
        if (MOOS_VERTEILUNG) return MOOS_VERTEILUNG;
        // die Folge R3 (Roberts 2018: k · (1/φ₃, 1/φ₃², 1/φ₃³) mod 1, φ₃ die Plastik-Zahl) — gestreut ohne Gitter, ohne Generator
        const p = 1.2207440846057596,
            K = 16384,
            J = 64,
            r = MOOS.rand;
        const n = new Float64Array(K);
        for (let k = 0; k < K; k++) n[k] = wert3(((0.5 + k / p) % 1) * 4096, ((0.5 + k / (p * p)) % 1) * 64, ((0.5 + k / (p * p * p)) % 1) * 4096, FELS_SAAT ^ 0xa3); // prettier-ignore
        const T = new Float64Array(J + 1);
        for (let j = 0; j <= J; j++) {
            const th = -r + (j * (1 + 2 * r)) / J;
            let s = 0;
            for (let k = 0; k < K; k++) s += glatt(th - r, th + r, n[k]);
            T[j] = s / K;
        }
        return (MOOS_VERTEILUNG = T);
    }
    // (rein) die Schwelle θ des Flecks, über der der Anteil D der Fläche liegt (die Tafel fällt in θ; linear zwischen ihren Stufen)
    function moosSchwelle(D) {
        const T = moosVerteilung(),
            J = T.length - 1,
            r = MOOS.rand;
        if (!(D > 0)) return 1 + r;
        if (D >= T[0]) return -r;
        let lo = 0,
            hi = J;
        while (hi - lo > 1) {
            const m = (lo + hi) >> 1;
            if (T[m] >= D) lo = m;
            else hi = m;
        }
        const d = T[lo] - T[hi];
        return -r + ((lo + (d > 0 ? (T[lo] - D) / d : 0)) * (1 + 2 * r)) / J;
    }
    // (rein) das Gewicht des Teppichs am Punkt bei dem Flächen-Anteil D (λ `lm`: der Sims `FELS.moosLambda`, die Erde `MOOS.lambda`)
    function moosTeppich(x, y, z, tm, lm, D) {
        if (!(D > 0)) return 0;
        const d = D < 1 ? D : 1;
        if (!(tm > 0)) return d;
        const th = moosSchwelle(d);
        return tm * glatt(th - MOOS.rand, th + MOOS.rand, wert3(x / lm, y / lm, z / lm, FELS_SAAT ^ 0xa3)) + (1 - tm) * d;
    }
    // Die Farbe des Polsters am Punkt (`MOOS.kuppe/hell/gelb`): aus DEMSELBEN Rauschen wie der Teppich bei DEMSELBEN Anteil D — ab
    // der Schwelle wölbt er sich zur hellen Kuppe, am Rand liegt die dunkle Fuge; wo das Netz die Welle nicht trägt (tm → 0), das
    // Mittel (Faktor 1). → `out`.
    function moosPolsterFarbe(x, y, z, tm, lm, D, out) {
        const th = moosSchwelle(D > 0 ? (D < 1 ? D : 1) : 0);
        const b = (tm > 0 ? tm * glatt(th, th + MOOS.kuppe, wert3(x / lm, y / lm, z / lm, FELS_SAAT ^ 0xa3)) : 0) + (1 - tm) * 0.5;
        const f = MOOS.hell[0] + (MOOS.hell[1] - MOOS.hell[0]) * b;
        const M = FELS.moos;
        const g = MOOS.gelb * (b - 0.5);
        out[0] = M[0] * f * (1 + g);
        out[1] = M[1] * f;
        out[2] = M[2] * f * (1 - 2 * g);
        return out;
    }
    const _moosPolster = [0, 0, 0];
    // Das Mittel des Stoffs (die Ferne, wo kein Netz eine Bank trägt): ein senkrechter Fels unter dem Himmel.
    function felsMittel(B, feucht) {
        return felsFarbe(B, 0, 0, 0, 0, 0, 1, 0, 1, feucht != null ? feucht : 0.3, 1e9, [0, 0, 0], 0, FELS_GEO_HEIMAT);
    }

    // DAS ZIEL DER GRÖBEREN STUFE (K51-2, der Geomorph der Boden-Stufen nach dem CDLOD-Prinzip): je Vertex des feinen Netzes
    // sein Punkt auf dem Netz der nächst gröberen Stufe desselben Orts — senkrecht über oder unter ihm (die Fläche, deren Höhe
    // der eigenen am nächsten liegt; die Gitter der Stufen schachteln sich, das Ziel ist die Höhe der groben Fläche an derselben
    // Stelle wie die Höhenkarte im CDLOD), wo keine Fläche innerhalb eines groben Schritts senkrecht trägt (eine Wand, ein
    // Überhang) der nächste Punkt der groben Fläche im Raum, wo auch der weiter als zwei Schritte liegt, der Vertex selbst.
    // Im Übergangs-Band wandert der Vertex stetig auf dieses Ziel — am Stufen-Wechsel liegt das feine Netz auf dem groben.
    // `fein` die Positionen (3n), `grob` + `grobIdx` das grobe Netz (3m, 3t), `schritt` sein Gitter-Schritt; `felder` (optional)
    // die Vertex-Felder, die mitwandern ({ fein, grob, einheit }: je 3 Komponenten — Normale, Stoff-Farbe): ihr Ziel ist der Wert der
    // groben Fläche am Ziel-Punkt (baryzentrisch; `einheit` normiert), ohne Ziel der eigene. Rückgabe { ziel, felder }. Rein; Leser:
    // der voxel-worker (`buildChunkMesh`) und der Sync-Bau des Stamms (`_buildVoxelChunkData`) — EIN Gesetz für beide.
    const STUFE_ZIEL = Object.freeze({ senkrecht: 1, raum: 2 }); // in groben Schritten
    function stufeZiel(fein, grob, grobIdx, schritt, felder) {
        const out = new Float32Array(fein.length);
        out.set(fein);
        const F = (felder || []).map((fd) => {
            const z = new Float32Array(fein.length);
            z.set(fd.fein);
            return z;
        });
        // den Ziel-Wert jedes Felds am Punkt des Dreiecks (a, b, c) mit den Gewichten (la, lb, lc) setzen
        const feldZiel = (v, a, b, c, la, lb, lc) => {
            for (let q = 0; q < F.length; q++) {
                const G = felder[q].grob;
                let x = G[a] * la + G[b] * lb + G[c] * lc,
                    y = G[a + 1] * la + G[b + 1] * lb + G[c + 1] * lc,
                    z = G[a + 2] * la + G[b + 2] * lb + G[c + 2] * lc;
                if (felder[q].einheit) {
                    const l = Math.hypot(x, y, z) || 1;
                    x /= l;
                    y /= l;
                    z /= l;
                }
                F[q][v] = x;
                F[q][v + 1] = y;
                F[q][v + 2] = z;
            }
        };
        const nT = (grobIdx.length / 3) | 0;
        if (nT === 0 || !(schritt > 0)) return { ziel: out, felder: F };
        let x0 = Infinity,
            z0 = Infinity,
            x1 = -Infinity,
            z1 = -Infinity;
        for (let i = 0; i < grob.length; i += 3) {
            if (grob[i] < x0) x0 = grob[i];
            if (grob[i] > x1) x1 = grob[i];
            if (grob[i + 2] < z0) z0 = grob[i + 2];
            if (grob[i + 2] > z1) z1 = grob[i + 2];
        }
        // die Eimer: je Raster-Zelle (Kante = schritt) die groben Dreiecke, deren XZ-Hülle sie berührt (CSR)
        const nx = Math.floor((x1 - x0) / schritt) + 1,
            nz = Math.floor((z1 - z0) / schritt) + 1;
        const zelle = (v, o, n) => Math.min(n - 1, Math.max(0, Math.floor((v - o) / schritt)));
        const kopf = new Int32Array(nx * nz + 1);
        const huelle = (t, f) => {
            const a = grobIdx[t * 3] * 3,
                b = grobIdx[t * 3 + 1] * 3,
                c = grobIdx[t * 3 + 2] * 3;
            const i0 = zelle(Math.min(grob[a], grob[b], grob[c]), x0, nx),
                i1 = zelle(Math.max(grob[a], grob[b], grob[c]), x0, nx);
            const j0 = zelle(Math.min(grob[a + 2], grob[b + 2], grob[c + 2]), z0, nz),
                j1 = zelle(Math.max(grob[a + 2], grob[b + 2], grob[c + 2]), z0, nz);
            for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) f(i + j * nx);
        };
        for (let t = 0; t < nT; t++) huelle(t, (k) => kopf[k + 1]++);
        for (let k = 0; k < nx * nz; k++) kopf[k + 1] += kopf[k];
        const eimer = new Int32Array(kopf[nx * nz]);
        const fuell = kopf.slice(0, nx * nz);
        for (let t = 0; t < nT; t++) huelle(t, (k) => (eimer[fuell[k]++] = t));
        const nah = [0, 0, 0],
            nahL = [0, 0]; // die Gewichte (u, v) des nächsten Punkts: a + u · ab + v · ac
        // der nächste Punkt des Dreiecks (a, b, c) zu p (Ericson, Real-Time Collision Detection 5.1.5) → nah, Abstand²
        const naechster = (px, py, pz, a, b, c) => {
            const ax = grob[a],
                ay = grob[a + 1],
                az = grob[a + 2];
            const abx = grob[b] - ax,
                aby = grob[b + 1] - ay,
                abz = grob[b + 2] - az;
            const acx = grob[c] - ax,
                acy = grob[c + 1] - ay,
                acz = grob[c + 2] - az;
            const apx = px - ax,
                apy = py - ay,
                apz = pz - az;
            const d1 = abx * apx + aby * apy + abz * apz,
                d2 = acx * apx + acy * apy + acz * apz;
            let u = 0,
                v = 0;
            if (d1 <= 0 && d2 <= 0) {
                u = 0;
                v = 0;
            } else {
                const bpx = px - grob[b],
                    bpy = py - grob[b + 1],
                    bpz = pz - grob[b + 2];
                const d3 = abx * bpx + aby * bpy + abz * bpz,
                    d4 = acx * bpx + acy * bpy + acz * bpz;
                const cpx = px - grob[c],
                    cpy = py - grob[c + 1],
                    cpz = pz - grob[c + 2];
                const d5 = abx * cpx + aby * cpy + abz * cpz,
                    d6 = acx * cpx + acy * cpy + acz * cpz;
                const vc = d1 * d4 - d3 * d2,
                    vb = d5 * d2 - d1 * d6,
                    va = d3 * d6 - d5 * d4;
                if (d3 >= 0 && d4 <= d3) {
                    u = 1;
                } else if (d6 >= 0 && d5 <= d6) {
                    v = 1;
                } else if (vc <= 0 && d1 >= 0 && d3 <= 0) {
                    u = d1 / (d1 - d3);
                } else if (vb <= 0 && d2 >= 0 && d6 <= 0) {
                    v = d2 / (d2 - d6);
                } else if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
                    const w = (d4 - d3) / (d4 - d3 + (d5 - d6));
                    u = 1 - w;
                    v = w;
                } else {
                    const s = 1 / (va + vb + vc);
                    u = vb * s;
                    v = vc * s;
                }
            }
            nah[0] = ax + abx * u + acx * v;
            nah[1] = ay + aby * u + acy * v;
            nah[2] = az + abz * u + acz * v;
            nahL[0] = u;
            nahL[1] = v;
            return (nah[0] - px) ** 2 + (nah[1] - py) ** 2 + (nah[2] - pz) ** 2;
        };
        const senk = STUFE_ZIEL.senkrecht * schritt,
            raum2 = (STUFE_ZIEL.raum * schritt) ** 2;
        for (let v = 0; v < fein.length; v += 3) {
            const px = fein[v],
                py = fein[v + 1],
                pz = fein[v + 2];
            const ci = zelle(px, x0, nx),
                cj = zelle(pz, z0, nz);
            const k = ci + cj * nx;
            let best = Infinity,
                by = py,
                bt = -1,
                b1 = 0,
                b2 = 0;
            for (let q = kopf[k]; q < kopf[k + 1]; q++) {
                const t = eimer[q];
                const a = grobIdx[t * 3] * 3,
                    b = grobIdx[t * 3 + 1] * 3,
                    c = grobIdx[t * 3 + 2] * 3;
                const ax = grob[a],
                    az = grob[a + 2],
                    bx = grob[b],
                    bz = grob[b + 2],
                    cx = grob[c],
                    cz = grob[c + 2];
                const den = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
                if (Math.abs(den) < 1e-9) continue; // senkrecht stehend: trägt keine Höhe
                const l1 = ((bz - cz) * (px - cx) + (cx - bx) * (pz - cz)) / den;
                const l2 = ((cz - az) * (px - cx) + (ax - cx) * (pz - cz)) / den;
                const l3 = 1 - l1 - l2;
                if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue;
                const y = l1 * grob[a + 1] + l2 * grob[b + 1] + l3 * grob[c + 1];
                const d = Math.abs(y - py);
                if (d < best) {
                    best = d;
                    by = y;
                    bt = t;
                    b1 = l1;
                    b2 = l2;
                }
            }
            if (best <= senk) {
                out[v + 1] = by;
                if (F.length)
                    feldZiel(v, grobIdx[bt * 3] * 3, grobIdx[bt * 3 + 1] * 3, grobIdx[bt * 3 + 2] * 3, b1, b2, 1 - b1 - b2);
                continue;
            }
            // keine Fläche senkrecht nah: der nächste Punkt im Raum (die 3×3 Eimer um den Vertex)
            let bd = Infinity,
                bx = px,
                bz = pz,
                bu = 0,
                bv = 0;
            by = py;
            bt = -1;
            for (let j = Math.max(0, cj - 1); j <= Math.min(nz - 1, cj + 1); j++)
                for (let i = Math.max(0, ci - 1); i <= Math.min(nx - 1, ci + 1); i++) {
                    const kk = i + j * nx;
                    for (let q = kopf[kk]; q < kopf[kk + 1]; q++) {
                        const t = eimer[q];
                        const d2 = naechster(px, py, pz, grobIdx[t * 3] * 3, grobIdx[t * 3 + 1] * 3, grobIdx[t * 3 + 2] * 3);
                        if (d2 < bd) {
                            bd = d2;
                            bx = nah[0];
                            by = nah[1];
                            bz = nah[2];
                            bt = t;
                            bu = nahL[0];
                            bv = nahL[1];
                        }
                    }
                }
            if (bd <= raum2) {
                out[v] = bx;
                out[v + 1] = by;
                out[v + 2] = bz;
                if (F.length)
                    feldZiel(v, grobIdx[bt * 3] * 3, grobIdx[bt * 3 + 1] * 3, grobIdx[bt * 3 + 2] * 3, 1 - bu - bv, bu, bv);
            }
        }
        return { ziel: out, felder: F };
    }

    // DIE HIMMELS-SICHT EINES BODEN-NETZES (K02a, Auge 11 bei 762/−138; K17-2 aus dem Stamm in den Kern — der voxel-worker
    // baut sie, wo er das Netz baut): je Vertex der Anteil des Himmels-Lichts, der ihn erreicht (der Boden-Stoff liest ihn als
    // Verdeckung). Die Wahrheit ist der Höhlen-Graph (`tri`: je Dreieck die Zelle seiner Luft, −1 = Himmels-Luft): jede Fläche
    // der Himmels-Luft sieht den Himmel (1), in die Höhlen-Luft fällt er je Netz-Schritt (`step` m) um exp(−step / m) — über
    // die Kanten der Dreiecke von der nächsten Himmels-Fläche fort; eine Höhle ohne Himmels-Fläche im Netz sieht ihn nie (0).
    // Ohne Höhlen-Graph sieht jede Fläche den Himmel.
    const HIMMELS_SICHT = Object.freeze({ m: 3 });
    function himmelsSicht(index, tri, n, step) {
        const V = new Float32Array(n);
        if (!tri) return V.fill(1);
        const nT = (index.length / 3) | 0;
        if (tri.length !== nT) throw new Error(`himmelsSicht: ${tri.length} Höhlen-Zellen für ${nT} Dreiecke`);
        const schritt = Math.exp(-step / HIMMELS_SICHT.m);
        const hop = new Int8Array(n).fill(-1);
        for (let t = 0; t < nT; t++)
            if (tri[t] < 0) hop[index[3 * t]] = hop[index[3 * t + 1]] = hop[index[3 * t + 2]] = 0;
        // je Schritt wächst die Front um eine Dreiecks-Kante (höchstens `schritte`, darunter liegt der Rest unter 1 %)
        const schritte = Math.min(120, Math.ceil(Math.log(0.01) / Math.log(schritt)));
        for (let k = 1; k <= schritte; k++) {
            let neu = 0;
            for (let t = 0; t < nT; t++) {
                const a = index[3 * t],
                    b = index[3 * t + 1],
                    c = index[3 * t + 2];
                if (hop[a] === k - 1 || hop[b] === k - 1 || hop[c] === k - 1) {
                    if (hop[a] < 0) ((hop[a] = k), neu++);
                    if (hop[b] < 0) ((hop[b] = k), neu++);
                    if (hop[c] < 0) ((hop[c] = k), neu++);
                }
            }
            if (!neu) break;
        }
        for (let i = 0; i < n; i++) V[i] = hop[i] < 0 ? 0 : Math.pow(schritt, hop[i]);
        return V;
    }

    // DIE BODEN-KARTE EINES BODEN-NETZES (V18.508; w4-b-boden aus dem Stamm `_bodenKarteAusMesh` in den Kern — der voxel-worker
    // rastert sie, wo er das Netz baut, und reicht sie per Transfer; der Haupt-Faden rastert nur, was ein Naht-Morph oder ein
    // Edit bewegt): die Höhe des GERENDERTEN Bodens je Chunk aus dem fertigen Netz (Surface-Nets nach Glättung und Crop) auf
    // ein Gitter von `cfg.step / T` (LOD 0: 0,45 m, Ursprung Chunk − Schritt, über das Pad (dim + 3) · Schritt); je Punkt die
    // OBERSTE nicht-steile Fläche (Wände tragen nichts), NaN ohne Boden, dazu der Grün-Kanal (Uint8, die Wiesen-Wache `gs`
    // über der FERTIGEN Vertex-Farbe). `cfg` { step, dim, span } die Stufe des Netzes · `basis` die vorige Karte derselben
    // Geometrie (`hoehe`, `gruen`, ihre Lage `ref`, je Dreieck sein Zellen-Rechteck `zellen`): neu gerastert werden nur die
    // Zellen unter den Dreiecken, die gegen `ref` ihre Lage ändern — byte-gleich mit der ganzen Karte · `rand` (`rand` die
    // Vertices, `randTri` ihre Dreiecke): bewegen kann nur der Saum (mit `bewegt`: genau diese Ecken SIND bewegt, `pos` ist
    // `ref` an Ort und Stelle). `anOrt` (mit `basis`): die Karte schreibt in die Felder
    // der Basis statt in ihre Kopie, und `geaendert` nennt danach jede Zelle, deren Höhe wechselte (der Leser einer früheren
    // Lage fragt sie statt einer alten Kopie). → { hoehe, gruen, zellen, geaendert } oder null.
    function bodenKarte(pos, idx, col, cx, cz, cfg, T, gs, basis, rand, anOrt) {
        if (!pos || !idx || idx.length < 3) return null;
        const h = cfg.step / T;
        const M = T * (cfg.dim + 3) + 1;
        const ox = cx * cfg.span - cfg.step;
        const oz = cz * cfg.span - cfg.step;
        const nT = Math.floor(idx.length / 3);
        const B = basis;
        const ort = !!(B && anOrt);
        const map = ort ? B.hoehe : B ? new Float32Array(B.hoehe) : new Float32Array(M * M).fill(NaN);
        const gruen = ort ? B.gruen : B ? new Uint8Array(B.gruen) : new Uint8Array(M * M); // 0…255 = Wiesen-Gewicht 0…1
        const zl = ort ? B.zellen : B ? new Int16Array(B.zellen) : new Int16Array(4 * nT);
        // an Ort und Stelle: je markierter Zelle ihre Höhe davor (die Reihe der ersten Markierung)
        const altZ = ort ? [] : null,
            altH = ort ? [] : null;
        // DER RAND DES NETZES TRÄGT (w28-pop-treue): die Ecken eines Surface-Nets-Netzes liegen auf ebenem Boden in der Mitte ihrer
        // Zelle — auf dem Raster der Karte (Schritt/2 = zwei Raster-Abstände), der Rand des Netzes läuft durch Rasterpunkte. Die Lage
        // ist float32 (Körnung 3·10⁻⁵ m bei 350 m, 6·10⁻⁵ m bei 1 km), das Raster float64: das Rechteck (ceil/floor) und die
        // Baryzentrik (≥ −1e-6) schlossen den Rasterpunkt AUF dem Rand beider Netze aus, die sich dort treffen — keine Karte trug
        // ihn, der Boden-Leser antwortete an der Naht null, wo der Boden gezeichnet ist (Mess-Wiese, GTX 1050: 2 799 von 108 016
        // Naht-Punkten, mit dem Rand 938; gate:koerper-stand K6). Ein Punkt zählt, liegt er im Grundriss höchstens `RAND` neben dem
        // Dreieck: das Rechteck reicht so weit, je Ecke die Schwelle ihrer Baryzentrik = RAND / Höhe über der Gegenkante
        // (höchstens 1e-3: ein Splitter-Dreieck greift nicht aus, mindestens die alte Schwelle). Die Linse: gate:pop „DER WURF
        // DER STUFE“ — ohne den Rand fällt und kommt am Wechsel der Stufe ein Büschel an der Chunk-Kante (GTX 1050: Kachel
        // −36,−90, Zelle −592|−1496); im stehenden Ring führt der Leser die Zelle über die Lücke (gate:koerper-stand K6b: 0).
        const RAND = 1e-4;
        // das Zellen-Rechteck [i0, i1, k0, k1] des Dreiecks q in `pos` (leer, wo es neben der Karte liegt)
        const zellen = (q) => {
            const a = idx[q * 3] * 3,
                b = idx[q * 3 + 1] * 3,
                c = idx[q * 3 + 2] * 3;
            zl[4 * q] = Math.min(M, Math.max(0, Math.ceil((Math.min(pos[a], pos[b], pos[c]) - RAND - ox) / h)));
            zl[4 * q + 1] = Math.max(
                -1,
                Math.min(M - 1, Math.floor((Math.max(pos[a], pos[b], pos[c]) + RAND - ox) / h))
            );
            zl[4 * q + 2] = Math.min(
                M,
                Math.max(0, Math.ceil((Math.min(pos[a + 2], pos[b + 2], pos[c + 2]) - RAND - oz) / h))
            );
            zl[4 * q + 3] = Math.max(
                -1,
                Math.min(M - 1, Math.floor((Math.max(pos[a + 2], pos[b + 2], pos[c + 2]) + RAND - oz) / h))
            );
        };
        // DIE MASKE: ein Dreieck mit bewegter Ecke markiert sein altes und sein neues Rechteck; die Summen-Tafel `S` sagt in vier
        // Zugriffen, ob unter einem Rechteck eine markierte Zelle liegt — ein Dreieck ohne fällt vor jeder Rechnung
        let maske = null,
            S = null;
        const M1 = M + 1;
        if (B) {
            const ref = B.ref;
            const neu = new Uint8Array(Math.min(pos.length, ref.length) / 3);
            const bewegt1 = (v) =>
                (neu[v] =
                    pos[v * 3] !== ref[v * 3] ||
                    pos[v * 3 + 1] !== ref[v * 3 + 1] ||
                    pos[v * 3 + 2] !== ref[v * 3 + 2]);
            // `rand.bewegt`: der Rufer bewegte genau die Ecken in `rand.rand` an Ort und Stelle (`pos` ist `ref`, die vorläufige
            // Gestalt eines Edits) — sie sind bewegt, ohne Vergleich gegen eine Kopie
            if (rand && rand.bewegt) for (const v of rand.rand) neu[v] = 1;
            else if (rand) for (const v of rand.rand) bewegt1(v);
            else for (let v = 0; v < neu.length; v++) bewegt1(v);
            maske = new Uint8Array(M * M);
            const markiere = (o) => {
                for (let k = zl[o + 2]; k <= zl[o + 3]; k++)
                    for (let i = zl[o]; i <= zl[o + 1]; i++) {
                        if (ort && !maske[k * M + i]) {
                            altZ.push(k * M + i);
                            altH.push(map[k * M + i]);
                        }
                        maske[k * M + i] = 1;
                        map[k * M + i] = NaN;
                        gruen[k * M + i] = 0;
                    }
            };
            let bewegt = 0;
            for (let j = 0, m = rand ? rand.randTri.length : nT; j < m; j++) {
                const q = rand ? rand.randTri[j] / 3 : j;
                if (!(neu[idx[q * 3]] || neu[idx[q * 3 + 1]] || neu[idx[q * 3 + 2]])) continue;
                bewegt++;
                markiere(4 * q);
                zellen(q);
                markiere(4 * q);
            }
            if (!bewegt) return { hoehe: map, gruen, zellen: zl, geaendert: ort ? new Int32Array(0) : undefined };
            S = new Int32Array(M1 * M1);
            for (let k = 0; k < M; k++)
                for (let i = 0; i < M; i++)
                    S[(k + 1) * M1 + i + 1] =
                        maske[k * M + i] + S[k * M1 + i + 1] + S[(k + 1) * M1 + i] - S[k * M1 + i];
        }
        for (let q = 0; q < nT; q++) {
            const o = 4 * q;
            if (!S) zellen(q);
            else if (
                S[(zl[o + 3] + 1) * M1 + zl[o + 1] + 1] -
                    S[zl[o + 2] * M1 + zl[o + 1] + 1] -
                    S[(zl[o + 3] + 1) * M1 + zl[o]] +
                    S[zl[o + 2] * M1 + zl[o]] <=
                0
            )
                continue;
            const i0 = zl[o],
                i1 = zl[o + 1],
                k0 = zl[o + 2],
                k1 = zl[o + 3];
            const t = q * 3;
            const a = idx[t] * 3;
            const b = idx[t + 1] * 3;
            const c = idx[t + 2] * 3;
            const ax = pos[a];
            const az = pos[a + 2];
            const bx = pos[b];
            const bz = pos[b + 2];
            const qx = pos[c];
            const qz = pos[c + 2];
            // Flächen-Neigung aus der GEOMETRIE (Betrag, wicklungs-frei): |n_y| ≥ 0,3·|n| trägt, Wände nicht.
            // Die Gradienten-Normalen der Vertices kippen an dünnen Platten (gemessen: Spawn-Plattform 7 m
            // unter dem sichtbaren Deckel), die Wicklung zeigt oben nach unten — beides taugt nicht als Wache.
            const ux = bx - ax;
            const uy = pos[b + 1] - pos[a + 1];
            const uz = bz - az;
            const vx = qx - ax;
            const vy = pos[c + 1] - pos[a + 1];
            const vz = qz - az;
            const ny = uz * vx - ux * vz;
            const nl = Math.hypot(uy * vz - uz * vy, ny, ux * vy - uy * vx);
            if (!(Math.abs(ny) >= 0.3 * nl)) continue;
            const d = (bz - qz) * (ax - qx) + (qx - bx) * (az - qz);
            if (Math.abs(d) < 1e-9) continue;
            // je Ecke die Schwelle ihrer Baryzentrik: `RAND` Meter neben der Gegenkante (ihre Höhe = |d| / Kantenlänge)
            const rd = RAND / Math.abs(d);
            const t1 = -Math.max(1e-6, Math.min(1e-3, rd * Math.hypot(bx - qx, bz - qz)));
            const t2 = -Math.max(1e-6, Math.min(1e-3, rd * Math.hypot(qx - ax, qz - az)));
            const t3 = -Math.max(1e-6, Math.min(1e-3, rd * Math.hypot(ax - bx, az - bz)));
            for (let k = k0; k <= k1; k++) {
                const pz = oz + k * h;
                for (let i = i0; i <= i1; i++) {
                    if (maske && !maske[k * M + i]) continue;
                    const px = ox + i * h;
                    const w1 = ((bz - qz) * (px - qx) + (qx - bx) * (pz - qz)) / d;
                    const w2 = ((qz - az) * (px - qx) + (ax - qx) * (pz - qz)) / d;
                    const w3 = 1 - w1 - w2;
                    if (w1 < t1 || w2 < t2 || w3 < t3) continue;
                    const y = w1 * pos[a + 1] + w2 * pos[b + 1] + w3 * pos[c + 1];
                    const m = k * M + i;
                    if (map[m] >= y) continue;
                    map[m] = y;
                    // Grün-Kanal: dieselbe Wiesen-Wache wie das Boden-Fragment (`_green` in
                    // `_terrainGeologyAlbedo`: smoothstep(0, gruenSchwelle, g − (r+b)/2)) aus der Vertex-Farbe.
                    if (col) {
                        let g = 0;
                        g += w1 * (col[a + 1] - 0.5 * (col[a] + col[a + 2]));
                        g += w2 * (col[b + 1] - 0.5 * (col[b] + col[b + 2]));
                        g += w3 * (col[c + 1] - 0.5 * (col[c] + col[c + 2]));
                        const t2 = Math.max(0, Math.min(1, g / gs));
                        gruen[m] = Math.round(255 * t2 * t2 * (3 - 2 * t2));
                    }
                }
            }
        }
        // die Zellen, deren Höhe wechselte (NaN = kein Boden, zweimal NaN ist gleich)
        let geaendert;
        if (ort) {
            const G = [];
            for (let j = 0; j < altZ.length; j++) {
                const a = altH[j],
                    b = map[altZ[j]];
                if (a !== b && !(a !== a && b !== b)) G.push(altZ[j]);
            }
            geaendert = Int32Array.from(G);
        }
        return { hoehe: map, gruen, zellen: zl, geaendert };
    }

    // ═══ DER BODEN IM FADEN (w4-b-boden2, Lehre 14 · 24): die Vorlage des Satzes, die Naht und der Geomorph der Stufen ═══
    // Aus dem Stamm in den Kern (`_satzPacke`, `_bodenNaht`, `_closestPtTri`, `_applyCrossLodGeomorph`, `_rebuildLodStitchBand`,
    // `_chunkSatzViertel`, `_chunkSatzHuelle`): der voxel-worker rechnet sie an den Netzen, die er baut und hält — der Haupt-Faden
    // legt nur die fertigen Puffer an. Dieselbe Rechnung, Zeile für Zeile; bis hierher trug der Haupt-Faden sie (Radeon kalt bis
    // zum ersten Bild ≈ 1,0 s Boden: Einbau, Satz, Naht, Morph-Folge).

    // DIE VERTEX-FORM DES SATZES (K44): packt `n` Vertices (Breite `is`, aus `src` ab Vertex 0) in die Form `form` nach `dst` ab
    // Vertex `ab` (Breite 4) — "snorm8" (|x| ≤ 1 auf ±127), sonst roh (float16x4 oder Float32 × 4); `w` (optional) ein Skalar je
    // Vertex für die vierte Komponente (snorm8: −1…1, sonst roh; ohne: Normale 0, Farbe 1). `nur` (optional): nur diese Vertices
    // des Bereichs — jeder andere behält seine Bytes. EINE Quelle für Faden, Satz und Linse (gate:chunk-satz (f)).
    function satzPacke(form, src, is, dst, ab, n, w, nur) {
        const o0 = ab * 4;
        const m = nur ? nur.length : n;
        if (form === "snorm8")
            for (let j = 0; j < m; j++) {
                const v = nur ? nur[j] : j;
                const q = v * is,
                    o = o0 + v * 4;
                for (let k = 0; k < 3; k++) {
                    const x = src[q + k];
                    dst[o + k] = Math.round((x > 1 ? 1 : x < -1 ? -1 : x) * 127);
                }
                const x = w ? w[v] : 0;
                dst[o + 3] = Math.round((x > 1 ? 1 : x < -1 ? -1 : x) * 127);
            }
        else
            for (let j = 0; j < m; j++) {
                const v = nur ? nur[j] : j;
                const q = v * is,
                    o = o0 + v * 4;
                dst[o] = src[q];
                dst[o + 1] = src[q + 1];
                dst[o + 2] = src[q + 2];
                dst[o + 3] = w ? w[v] : 1;
            }
    }

    // DER MORPH-CODE DES BODENS (K51-2): EIN Float je Vertex (`aMorphWeight`) trägt die Stufe des Chunks und das Naht-Gewicht
    // (0…1) — 2 · Stufe + Naht; der Stoff liest beide (`_morphFaktor`)
    function morphCode(lod, naht) {
        return 2 * (lod | 0) + Math.max(0, Math.min(1, naht || 0));
    }
    function morphNaht(code) {
        return code - 2 * Math.floor(code * 0.5);
    }

    // DIE NAHT DES NETZES (gehen-takt): was ein Naht-Morph berühren KANN, steht mit dem Netz fest — die Rand-Vertices (bis zum
    // Morph-Band, 2 Schritte, an einer Kante: nur sie zieht der Morph an einen Nachbarn), die Rand-Dreiecke (≥ 1 Rand-Vertex: nur
    // sie tragen Naht-Kanten) und je Seite (x−, x+, z−, z+) die Dreiecke, die ein FEINERER Nachbar als grobe Fläche liest (eine
    // Ecke ≤ 1,5 Schritte an der Kante), je Seite die Rand-Vertices und je Vertex seine Seiten-Bits (16 = Rand, 1 x− · 2 x+ ·
    // 4 z− · 8 z+). Obermengen (EPS): der Morph prüft jede Stelle exakt. P die Lage · idx der Index · (cx, cz) der Chunk ·
    // S seine Kante · step sein Schritt.
    function bodenNaht(P, idx, cx, cz, S, step) {
        const ox = cx * S,
            oz = cz * S;
        const EPS = 1e-3; // die Rundung zwischen `i · span − x` (der Morph) und `x − cx · span` (hier)
        const mb = 2 * step + EPS,
            bnd = 1.5 * step + EPS;
        const n = P.length / 3;
        const rand = [];
        const randSeite = [[], [], [], []];
        const seiteV = new Uint8Array(n);
        for (let v = 0; v < n; v++) {
            const lx = P[v * 3] - ox,
                lz = P[v * 3 + 2] - oz;
            const an = [lx <= mb, lx >= S - mb, lz <= mb, lz >= S - mb];
            if (!an.includes(true)) continue;
            rand.push(v);
            for (let s = 0; s < 4; s++) if (an[s]) randSeite[s].push(v);
            seiteV[v] =
                16 | (lx <= bnd ? 1 : 0) | (lx >= S - bnd ? 2 : 0) | (lz <= bnd ? 4 : 0) | (lz >= S - bnd ? 8 : 0);
        }
        const nT = Math.floor(idx.length / 3);
        const randTri = [];
        const seite = [[], [], [], []];
        for (let q = 0; q < nT; q++) {
            const f = seiteV[idx[q * 3]] | seiteV[idx[q * 3 + 1]] | seiteV[idx[q * 3 + 2]];
            if (!f) continue;
            randTri.push(q * 3);
            for (let s = 0; s < 4; s++) if (f & (1 << s)) seite[s].push(q * 3);
        }
        return {
            rand: Int32Array.from(rand),
            randSeite: randSeite.map((l) => Int32Array.from(l)),
            randTri: Int32Array.from(randTri),
            seite: seite.map((l) => Int32Array.from(l)),
            seiteV,
        };
    }

    // DIE KANTEN-KANDIDATEN DES NAHT-BANDS (fahrt-takt): jede Kante der Grenz-Zeile liegt in einem Rand-Dreieck zwischen zwei
    // Vertices an einer Seite — einmal je Netz, jede Kante einmal in der Reihe des Netzes
    function nahtKanten(saum, idx) {
        const seen = new Set();
        const K = [];
        for (const t of saum.randTri)
            for (let e = 0; e < 3; e++) {
                const a = idx[t + e],
                    b = idx[t + ((e + 1) % 3)];
                if (!(saum.seiteV[a] & 15) || !(saum.seiteV[b] & 15)) continue;
                const k = a < b ? a * 200000 + b : b * 200000 + a;
                if (seen.has(k)) continue;
                seen.add(k);
                K.push(a, b);
            }
        return Int32Array.from(K);
    }

    // Nächster Punkt auf dem Dreieck (T[t..t+8] = A,B,C) zu P → out[0..2] (Ericson, RTCD §5.1.5): Voronoi-Regionen Ecke/Kante/
    // Innen. Für den Geomorph — robust auf der mehrwertigen Surface-Nets-Fläche (der nächste Vertex griffe die falsche Branche).
    function closestPtTri(px, py, pz, T, t, out) {
        const ax = T[t],
            ay = T[t + 1],
            az = T[t + 2];
        const bx = T[t + 3],
            by = T[t + 4],
            bz = T[t + 5];
        const cx = T[t + 6],
            cy = T[t + 7],
            cz = T[t + 8];
        const abx = bx - ax,
            aby = by - ay,
            abz = bz - az;
        const acx = cx - ax,
            acy = cy - ay,
            acz = cz - az;
        const apx = px - ax,
            apy = py - ay,
            apz = pz - az;
        const d1 = abx * apx + aby * apy + abz * apz;
        const d2 = acx * apx + acy * apy + acz * apz;
        if (d1 <= 0 && d2 <= 0) {
            out[0] = ax;
            out[1] = ay;
            out[2] = az;
            return;
        }
        const bpx = px - bx,
            bpy = py - by,
            bpz = pz - bz;
        const d3 = abx * bpx + aby * bpy + abz * bpz;
        const d4 = acx * bpx + acy * bpy + acz * bpz;
        if (d3 >= 0 && d4 <= d3) {
            out[0] = bx;
            out[1] = by;
            out[2] = bz;
            return;
        }
        const vc = d1 * d4 - d3 * d2;
        if (vc <= 0 && d1 >= 0 && d3 <= 0) {
            const v = d1 / (d1 - d3);
            out[0] = ax + abx * v;
            out[1] = ay + aby * v;
            out[2] = az + abz * v;
            return;
        }
        const cpx = px - cx,
            cpy = py - cy,
            cpz = pz - cz;
        const d5 = abx * cpx + aby * cpy + abz * cpz;
        const d6 = acx * cpx + acy * cpy + acz * cpz;
        if (d6 >= 0 && d5 <= d6) {
            out[0] = cx;
            out[1] = cy;
            out[2] = cz;
            return;
        }
        const vb = d5 * d2 - d1 * d6;
        if (vb <= 0 && d2 >= 0 && d6 <= 0) {
            const w = d2 / (d2 - d6);
            out[0] = ax + acx * w;
            out[1] = ay + acy * w;
            out[2] = az + acz * w;
            return;
        }
        const va = d3 * d6 - d5 * d4;
        if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
            const w = (d4 - d3) / (d4 - d3 + (d5 - d6));
            out[0] = bx + (cx - bx) * w;
            out[1] = by + (cy - by) * w;
            out[2] = bz + (cz - bz) * w;
            return;
        }
        const denom = 1 / (va + vb + vc);
        const v = vb * denom,
            w = vc * denom;
        out[0] = ax + abx * v + acx * w;
        out[1] = ay + aby * v + acy * w;
        out[2] = az + abz * v + acz * w;
    }

    // DER GEOMORPH DER STUFEN-GRENZE (K51; aus dem Stamm `_applyCrossLodGeomorph`): zieht die Rand-Vertices des Netzes `r` auf die
    // GROBE Fläche jedes gröberen Nachbarn des 3×3-Rings (Achse UND Ecke) — die T-Junction schließt. Schreibt nur Morph-Ziel und
    // -Code (`r.t`, `r.w`); die Lage bleibt. `r` { cx, cz, lod, P, idx, basis (das Ziel der Stufe, die gröbste: P), t, w, naht
    // (`bodenNaht` samt Gedächtnis: kand · treffer · morph · gesetzt · kanten), hasMorph, bandObj (das Naht-Band, null ohne) } ·
    // `nachbar(cx, cz)` das Netz, das der Ring dort trägt (oder null) · `cfgVon(lod)` { span, step } · `gm` der Geomorph-Regler
    // (die Lage der Karte). Das Gedächtnis (fahrt-takt, gehen-takt): je Richtung der Treffer gegen das Nachbar-Netz, je Nachbar-
    // Netz und lesender Richtung seine Kandidaten, je Netz Abstand, Grenz-Zeile und Naht-Ziel jedes Vertex — der Teil-Morph
    // rechnet nur die Vertices der Richtungen neu, deren Treffer wechselte, byte-gleich mit dem ganzen Morph.
    // → null (nichts zu tun) oder { lage, karte, nahtNeu, hasMorph, gekappt, L (die gemorphte Lage, mit `karte`), band (mit
    // `nahtNeu`: `bodenNahtBand` oder null) }.
    function bodenMorph(r, nachbar, cfgVon, gm) {
        const myLod = r.lod;
        const cfg = cfgVon(myLod);
        const span = cfg.span;
        const fineStep = cfg.step;
        const cx = r.cx,
            cz = r.cz;
        // die GRÖBEREN Nachbarn des 3×3-Rings (Achse UND Ecke, K51) — ein Vertex, den zwei Chunks derselben Stufe teilen,
        // schmiegt sich in beiden an dieselbe grobe Fläche (Loch-Probe der Fern-Ring-Naht, L1 ↔ L2)
        const coarseFaces = [];
        for (let dx = -1; dx <= 1; dx++)
            for (let dz = -1; dz <= 1; dz++) {
                if (dx === 0 && dz === 0) continue;
                const nb = nachbar(cx + dx, cz + dz);
                if (!nb) continue;
                if (nb.lod <= myLod) continue; // nur an einen GRÖBEREN Nachbarn anschmiegen
                coarseFaces.push({ dx, dz, nb, nbLod: nb.lod });
            }
        // der XZ-Abstand eines Punkts zum Quadrat des Chunks (i, j) — für den Achsen-Nachbarn der Ebenen-Abstand, für die Ecke
        // der Abstand zum Eck-Punkt; derselbe Wert in jedem Chunk, der den Punkt trägt
        const quadratAbstand = (x, z, i, j) =>
            Math.hypot(Math.max(i * span - x, 0, x - (i + 1) * span), Math.max(j * span - z, 0, z - (j + 1) * span));
        // `quadratAbstand(x, z, i, j) > g`, ohne Wurzel, wo das Quadrat (mit Rundungs-Rand) schon entscheidet (gehen-takt)
        const jenseits = (x, z, i, j, g) => {
            const a = Math.max(i * span - x, 0, x - (i + 1) * span),
                b = Math.max(j * span - z, 0, z - (j + 1) * span);
            const q = a * a + b * b;
            return q > g * g * (1 + 1e-9) ? true : q < g * g * (1 - 1e-9) ? false : Math.hypot(a, b) > g;
        };
        // Fast-Path: keine Stufen-Grenze UND kein alter Morph/Band → nichts zu tun (Normalfall)
        if (coarseFaces.length === 0 && !r.hasMorph && !r.bandObj) return null;
        const P = r.P;
        const n = P.length / 3;
        const tArr = r.t;
        const wArr = r.w;
        // DIE NAHT: nur die Rand-Vertices kann ein Morph ziehen — das Innere steht nach dem ersten Morph für immer auf dem Ziel
        // seiner Stufe (Naht 0, Beitrag 0 im Abdruck); der erste Morph je Netz geht das ganze Netz
        const saum = r.naht;
        const R = saum.rand;
        const alle = !saum.gesetzt;
        // der Fingerabdruck des Morphs (die Karte zieht nur nach, wenn er sich ändert): je Vertex mit Naht ein Beitrag
        const beitrag = (w, x, y, z, v) => {
            const f = morphNaht(w);
            return f > 0 ? f * (x * 1.31 + y * 1.73 + z * 1.13 + v) : 0;
        };
        const abdruck = (ganz) => {
            let s = 0;
            for (let q = 0, m = ganz ? n : R.length; q < m; q++) {
                const v = ganz ? q : R[q];
                s += beitrag(wArr[v], tArr[v * 3], tArr[v * 3 + 1], tArr[v * 3 + 2], v);
            }
            return s;
        };
        // Basis = das Ziel der Stufe (K51-2; die gröbste Stufe: die Position), Naht 0
        const basis = r.basis;
        const code0 = morphCode(myLod, 0);
        const cp = [0, 0, 0]; // Scratch für den nächsten Punkt auf einem Dreieck
        // DER TREFFER EINER RICHTUNG: je Vertex im Band des Nachbarn (`randSeite`, im Morph-Band) der nächste Punkt der groben
        // Fläche, sein Abstand und sein Ebenen-Abstand, in der Reihe der Rand-Liste
        const trefferVon = (face, coarseStep) => {
            const nb = face.nb;
            const nbIdx = nb.idx;
            const ni = cx + face.dx,
                nj = cz + face.dz;
            const morphBand = fineStep * 2.0;
            const fk = (face.dx + 1) * 3 + face.dz + 1;
            const nbNaht = nb.naht;
            const ab = face.dx === 0 ? 0 : 4; // die Hülle längs der Kante: x an einer z-Kante, sonst z
            const quer = 4 - ab, // quer zur Kante (die Ecke: x)
                vor = face.dx || face.dz; // der Nachbar liegt quer in + oder −
            // Grobe Rand-DREIECKE als flaches Array: gemorpht wird Punkt → Dreieck auf die grobe OBERFLÄCHE, nie auf den nächsten
            // groben VERTEX. Kandidaten: die Seite des Nachbarn, die diesem Chunk zugewandt ist (die Ecke liest seine x-Seite), in
            // der Reihe seines Netzes; `box` die Hülle je Dreieck — einmal je Nachbar-Netz und Richtung (`kand`)
            if (!nbNaht.kand[fk]) {
                const nbP = nb.P;
                const tris = [];
                const box = [];
                const bnd = coarseStep * 1.5;
                for (const t of nbNaht.seite[face.dx === 1 ? 0 : face.dx === -1 ? 1 : face.dz === 1 ? 2 : 3]) {
                    const i0 = nbIdx[t] * 3,
                        i1 = nbIdx[t + 1] * 3,
                        i2 = nbIdx[t + 2] * 3;
                    if (
                        jenseits(nbP[i0], nbP[i0 + 2], cx, cz, bnd) &&
                        jenseits(nbP[i1], nbP[i1 + 2], cx, cz, bnd) &&
                        jenseits(nbP[i2], nbP[i2 + 2], cx, cz, bnd)
                    )
                        continue;
                    tris.push(
                        nbP[i0],
                        nbP[i0 + 1],
                        nbP[i0 + 2],
                        nbP[i1],
                        nbP[i1 + 1],
                        nbP[i1 + 2],
                        nbP[i2],
                        nbP[i2 + 1],
                        nbP[i2 + 2]
                    );
                    for (let k = 0; k < 3; k++)
                        box.push(
                            Math.min(nbP[i0 + k], nbP[i1 + k], nbP[i2 + k]),
                            Math.max(nbP[i0 + k], nbP[i1 + k], nbP[i2 + k])
                        );
                }
                const nT = tris.length / 9;
                let u0 = Infinity,
                    u1 = -Infinity;
                for (let q = 0; q < nT; q++) {
                    u0 = Math.min(u0, box[q * 6 + ab]);
                    u1 = Math.max(u1, box[q * 6 + ab + 1]);
                }
                const W = coarseStep;
                const eimer = Array.from({ length: nT ? Math.floor((u1 - u0) / W) + 1 : 0 }, () => []);
                for (let q = 0; q < nT; q++)
                    for (
                        let e = Math.floor((box[q * 6 + ab] - u0) / W), e1 = Math.floor((box[q * 6 + ab + 1] - u0) / W);
                        e <= Math.min(e1, eimer.length - 1);
                        e++
                    )
                        eimer[e].push(q);
                // der Abstand der Hülle von der Kante, quer: die nahe Seite (Minimum bei +, Maximum bei −)
                const schl = Float64Array.from({ length: nT }, (_, q) =>
                    vor > 0 ? box[q * 6 + quer] : -box[q * 6 + quer + 1]
                );
                nbNaht.kand[fk] = {
                    tris: Float64Array.from(tris),
                    box: Float64Array.from(box),
                    schl,
                    u0,
                    eimer: eimer.map((l) => Int32Array.from(l.sort((x, y) => schl[x] - schl[y] || x - y))),
                };
            }
            const { tris, box, schl, u0, eimer } = nbNaht.kand[fk];
            const out = { nb, v: [], d3: [], ziel: [], eben: [] };
            if (tris.length === 0) return out;
            // DIE EIMER (gehen-takt): ein Vertex fragt die Eimer von seinem aus nach außen, bis die Lücke längs der Kante weiter ist
            // als sein bester Treffer; der Treffer ist das kleinste (Abstand, Dreieck) — byte-gleich mit der Reihe des Netzes
            const nT = tris.length / 9;
            const W = coarseStep;
            const nE = eimer.length;
            const besucht = new Int32Array(nT).fill(-1);
            const nahe = saum.randSeite[face.dx === 1 ? 1 : face.dx === -1 ? 0 : face.dz === 1 ? 3 : 2];
            // `best` = [Abstand², Dreieck, x, y, z] des laufenden Vertex `pv`
            const best = new Float64Array(5);
            const pv = new Float64Array(4);
            const kandidat = (q) => {
                if (besucht[q] === pv[3]) return;
                besucht[q] = pv[3];
                const px = pv[0],
                    py = pv[1],
                    pz = pv[2];
                const b = q * 6;
                const ax = box[b] - px,
                    bx = px - box[b + 1],
                    ay = box[b + 2] - py,
                    by = py - box[b + 3],
                    az = box[b + 4] - pz,
                    bz = pz - box[b + 5];
                const ex = ax > 0 ? ax : bx > 0 ? bx : 0,
                    ey = ay > 0 ? ay : by > 0 ? by : 0,
                    ez = az > 0 ? az : bz > 0 ? bz : 0;
                if (ex * ex + ey * ey + ez * ez > best[0] * (1 + 1e-9) + 1e-9) return;
                closestPtTri(px, py, pz, tris, q * 9, cp);
                const ddx = px - cp[0],
                    ddy = py - cp[1],
                    ddz = pz - cp[2];
                const d2 = ddx * ddx + ddy * ddy + ddz * ddz;
                if (d2 < best[0] || (d2 === best[0] && q < best[1])) {
                    best[0] = d2;
                    best[1] = q;
                    best[2] = cp[0];
                    best[3] = cp[1];
                    best[4] = cp[2];
                }
            };
            let vorQ = -1;
            for (const v of nahe) {
                const px = P[v * 3],
                    py = P[v * 3 + 1],
                    pz = P[v * 3 + 2];
                if (jenseits(px, pz, ni, nj, morphBand)) continue;
                const dPlane = quadratAbstand(px, pz, ni, nj);
                pv[0] = px;
                pv[1] = py;
                pv[2] = pz;
                pv[3] = v;
                best[0] = Infinity;
                best[1] = -1;
                best[2] = px;
                best[3] = py;
                best[4] = pz;
                if (vorQ >= 0) kandidat(vorQ);
                const pu = ab === 0 ? px : pz;
                const e0 = Math.max(0, Math.min(nE - 1, Math.floor((pu - u0) / W)));
                const weit = (luecke) => luecke > 0 && luecke * luecke > best[0] * (1 + 1e-9) + 1e-9;
                const sp = vor * (quer === 0 ? px : pz);
                const gehe = (e) => {
                    for (const q of eimer[e]) {
                        if (weit(schl[q] - sp)) break;
                        kandidat(q);
                    }
                };
                gehe(e0);
                for (let e = e0 - 1; e >= 0 && !weit(pu - (u0 + (e + 1) * W)); e--) gehe(e);
                for (let e = e0 + 1; e < nE && !weit(u0 + e * W - pu); e++) gehe(e);
                vorQ = best[1];
                out.v.push(v);
                out.d3.push(Math.sqrt(best[0]));
                out.ziel.push(best[2], best[3], best[4]);
                out.eben.push(dPlane);
            }
            return out;
        };
        // Grenz-ZEILE (dPlane < flat) morpht voll (w=1), danach Falloff bis morphBand (kein interner Sprung). flat = 0.7·fineStep
        // deckt die Surface-Nets-Offset-Streuung (~fineStep/2) ab.
        const flat = fineStep * 0.7;
        const morphBand = fineStep * 2.0;
        // DER TREFFER JE RICHTUNG (gehen-takt): liest der Morph dasselbe Nachbar-Netz wie zuletzt, liest er ihn von hier (`treffer`)
        const richtungen = [];
        const an = new Array(9).fill(null);
        for (const face of coarseFaces) {
            const coarseStep = cfgVon(face.nbLod).step;
            const fk = (face.dx + 1) * 3 + face.dz + 1;
            if (!saum.treffer[fk] || saum.treffer[fk].nb !== face.nb) saum.treffer[fk] = trefferVon(face, coarseStep);
            an[fk] = saum.treffer[fk];
            // Morph-Cap: an Cliffs divergieren feine + grobe Fläche vertikal (bis ~28 m); jenseits des Caps bleibt w=0 und das
            // Naht-Band überbrückt den Spalt.
            richtungen.push({ tr: an[fk], achse: face.dx === 0 || face.dz === 0, snapCap: coarseStep * 2.5 });
        }
        // DER MORPH JE NACHBAR-SEITE (fahrt-takt, profiband.K1): je Richtung der Treffer, den der Morph anlegte (`an`), je Vertex
        // Abstand, Grenz-Zeile und Naht-Ziel; der nächste rechnet nur die Vertices der Richtungen neu, deren Treffer wechselte
        let M = saum.morph;
        let A = null;
        let inA = null;
        if (alle || !M || M.netz !== r.bandObj)
            M = saum.morph = {
                an,
                abst: new Float32Array(n).fill(Infinity), // der Abstand des gewinnenden Treffers je Vertex
                band: new Uint8Array(n), // 1 = in der Grenz-Zeile (das Naht-Band hängt an ihr)
                ziel: new Float32Array(n * 3), // das Naht-Ziel (der gröbere Nachbar) — das Band brückt dorthin, auch hinter dem Cap
                netz: null,
            };
        else {
            inA = new Uint8Array(n);
            A = [];
            for (let fk = 0; fk < 9; fk++) {
                if (M.an[fk] === an[fk]) continue;
                for (const tr of [M.an[fk], an[fk]])
                    if (tr)
                        for (const v of tr.v)
                            if (!inA[v]) {
                                inA[v] = 1;
                                A.push(v);
                            }
            }
            M.an = an;
            if (A.length === 0) return null;
        }
        const { abst, band, ziel } = M;
        // der Stand vor dem Teil-Morph (was er ändert, entscheidet, was nachzieht)
        const alt = A && {
            t: new Float32Array(A.length * 3),
            w: new Float32Array(A.length),
            b: new Uint8Array(A.length),
            z: new Float32Array(A.length * 3),
        };
        if (A)
            for (let q = 0; q < A.length; q++) {
                const v = A[q];
                for (let k = 0; k < 3; k++) {
                    alt.t[q * 3 + k] = tArr[v * 3 + k];
                    alt.z[q * 3 + k] = ziel[v * 3 + k];
                    ziel[v * 3 + k] = 0;
                }
                alt.w[q] = wArr[v];
                alt.b[q] = band[v];
                abst[v] = Infinity;
                band[v] = 0;
            }
        const abdruckAlt = A ? 0 : abdruck(alle);
        if (alle) {
            for (let v = 0; v < n * 3; v++) tArr[v] = basis[v];
            wArr.fill(code0);
            saum.gesetzt = true;
        } else
            for (const v of A || R) {
                tArr[v * 3] = basis[v * 3];
                tArr[v * 3 + 1] = basis[v * 3 + 1];
                tArr[v * 3 + 2] = basis[v * 3 + 2];
                wArr[v] = code0;
            }
        for (const { tr, achse, snapCap } of richtungen)
            for (let m = 0; m < tr.v.length; m++) {
                const v = tr.v[m],
                    d3 = tr.d3[m],
                    dPlane = tr.eben[m];
                if (inA && !inA[v]) continue;
                // A1 — die Band-Sammlung VOR dem Abstands-Skip: ein Eck-Vertex zwischen zwei groben Seiten gehört in die
                // Grenz-Zeile, auch wenn das nähere Ziel von der anderen kam; das Band hängt an den ACHSEN-Kanten
                if (dPlane <= flat && achse) band[v] = 1;
                if (d3 >= abst[v]) continue; // ein näheres Face gewann diesen Vertex schon
                abst[v] = d3;
                tArr[v * 3] = ziel[v * 3] = tr.ziel[m * 3];
                tArr[v * 3 + 1] = ziel[v * 3 + 1] = tr.ziel[m * 3 + 1];
                tArr[v * 3 + 2] = ziel[v * 3 + 2] = tr.ziel[m * 3 + 2];
                // Gewicht: 1 in der Grenz-Zeile (dPlane ≤ flat) → linear auf 0 bei morphBand; jenseits des Caps KEIN Naht-Morph
                // (Naht 0): das Ziel bleibt das der Stufe (das Naht-Ziel trägt das Band)
                const naht = d3 > snapCap ? 0 : Math.max(0, Math.min(1, (morphBand - dPlane) / (morphBand - flat)));
                wArr[v] = morphCode(myLod, naht);
                if (naht === 0) for (let k = 0; k < 3; k++) tArr[v * 3 + k] = basis[v * 3 + k];
            }
        // die gekappten Naht-Vertices (Cliff: das Naht-Ziel weiter als der Cap) — das Naht-Band brückt sie
        let touched = false;
        let gekappt = 0;
        for (const v of R)
            if (abst[v] < Infinity) {
                touched = true;
                if (morphNaht(wArr[v]) === 0) gekappt++;
            }
        r.hasMorph = touched;
        // was der Teil-Morph änderte: die Lage (Hochladen), der Abdruck (Karte), die Grenz-Zeile (Naht-Band)
        let lage = !A,
            karte = false,
            nahtNeu = !A;
        if (A)
            for (let q = 0; q < A.length; q++) {
                const v = A[q],
                    o = v * 3,
                    p = q * 3;
                const gleich =
                    wArr[v] === alt.w[q] &&
                    tArr[o] === alt.t[p] &&
                    tArr[o + 1] === alt.t[p + 1] &&
                    tArr[o + 2] === alt.t[p + 2];
                if (!gleich) {
                    lage = true;
                    if (
                        beitrag(wArr[v], tArr[o], tArr[o + 1], tArr[o + 2], v) !==
                        beitrag(alt.w[q], alt.t[p], alt.t[p + 1], alt.t[p + 2], v)
                    )
                        karte = true;
                }
                if (
                    band[v] !== alt.b[q] ||
                    (band[v] &&
                        (!gleich ||
                            ziel[o] !== alt.z[p] ||
                            ziel[o + 1] !== alt.z[p + 1] ||
                            ziel[o + 2] !== alt.z[p + 2]))
                )
                    nahtNeu = true;
            }
        else karte = abdruck(false) !== abdruckAlt;
        // DER BODEN-LESER LIEST, WAS GEZEICHNET WIRD (K51, Lehre 22): die Karte des Chunks kommt aus derselben gemorphten Lage —
        // das Innere liegt auf seiner Lage (Naht 0), nur der Rand trägt einen Morph
        let L = null;
        if (karte) {
            L = new Float32Array(P);
            for (const v of R) {
                const f = morphNaht(wArr[v]) * gm;
                L[v * 3] = P[v * 3] + (tArr[v * 3] - P[v * 3]) * f;
                L[v * 3 + 1] = P[v * 3 + 1] + (tArr[v * 3 + 1] - P[v * 3 + 1]) * f;
                L[v * 3 + 2] = P[v * 3 + 2] + (tArr[v * 3 + 2] - P[v * 3 + 2]) * f;
            }
        }
        let bandNeu;
        if (nahtNeu) {
            bandNeu = bodenNahtBand(r, band, ziel);
            r.bandObj = bandNeu ? { n: bandNeu.P.length / 3 } : null;
        }
        M.netz = r.bandObj;
        return { lage, karte, nahtNeu, hasMorph: touched, gekappt, L, band: bandNeu };
    }

    // DAS NAHT-BAND (A1, Arme-Leute-Transvoxel; aus dem Stamm `_rebuildLodStitchBand`): wo der Morph-Cap greift (Cliffs), bliebe
    // ein Spalt. Pro Netz-KANTE der Grenz-Zeile (beide Enden in der Grenz-Zeile) der Skirt (ein kurzer senkrechter Vorhang unter
    // der groben Kante, der Fang für Rest-Spalten) und, wo ein Ende die Naht nicht ganz schließt, ein Viereck von der feinen Kante
    // (Lage) zur groben Fläche (das Naht-Ziel). Die feine Kante trägt Morph-Ziel und -Code, Normale und Stoff-Farbe ihres Quell-
    // Vertex (sie wandert mit), die grobe Seite und der Skirt stehen fest (Code 0, Ziel = Lage). `r` das Netz (Lage, Ziel, Code,
    // Normale, Farbe, Himmels-Sicht, Schutt, Mulde, Ziel-Normale, Ziel-Farbe, Naht) · `bandVerts` je Vertex 1 in der Grenz-Zeile ·
    // `nahtZiel` je Vertex das Naht-Ziel. → { P, N, C, NZ, FZ, MT, MW, HS, SC, MU, ZU, I } oder null (kein Band); ZU die Zunge der
    // Schneegrenze des Quell-Vertex (`schneeZunge`, schnee2).
    function bodenNahtBand(r, bandVerts, nahtZiel) {
        if (!bandVerts || !bandVerts.includes(1)) return null;
        if (!nahtZiel) throw new Error("bodenNahtBand: kein Naht-Ziel");
        const idx = r.idx;
        const saum = r.naht;
        // Kürzere Spannen überspringen (Sliver): dünne Risse (0.12–0.3 m) zeigen am Grazing-Winkel den Nachthimmel
        const MIN_SPAN = 0.12;
        // SKIRT: kurzer VERTIKALER Vorhang unter der groben Kante (nach unten, Tiefe ~ ein LOD-Schritt)
        const SKIRT = 6.0;
        const tA = r.t,
            wA = r.w,
            pA = r.P;
        if (!saum.kanten) saum.kanten = nahtKanten(saum, idx);
        // erst die Kanten (a, b, Brücke), dann die Puffer in ihrer Größe
        const kanten = [];
        {
            const K = saum.kanten;
            for (let q = 0; q < K.length; q += 2) {
                const a = K[q],
                    b = K[q + 1];
                if (!bandVerts[a] || !bandVerts[b]) continue;
                const spanA = Math.hypot(
                    nahtZiel[a * 3] - pA[a * 3],
                    nahtZiel[a * 3 + 1] - pA[a * 3 + 1],
                    nahtZiel[a * 3 + 2] - pA[a * 3 + 2]
                );
                const spanB = Math.hypot(
                    nahtZiel[b * 3] - pA[b * 3],
                    nahtZiel[b * 3 + 1] - pA[b * 3 + 1],
                    nahtZiel[b * 3 + 2] - pA[b * 3 + 2]
                );
                if (Math.max(spanA, spanB) < MIN_SPAN) continue;
                // DIE BRÜCKE (rohe Kante → grobe Fläche) nur, wo der Morph die Naht NICHT schließt (K51): trägt er beide Enden
                // ganz (Gewicht 1), zeichnet die feine Kante schon auf der groben Fläche
                kanten.push(a, b, morphNaht(wA[a]) >= 1 && morphNaht(wA[b]) >= 1 ? 0 : 1);
            }
        }
        if (kanten.length === 0) return null;
        let nV = 0;
        for (let k = 2; k < kanten.length; k += 3) nV += kanten[k] ? 8 : 4;
        const [P, N, C, NZ, FZ, MT] = Array.from({ length: 6 }, () => new Float32Array(nV * 3));
        const [MW, HS, SC, MU, ZU, MO] = Array.from({ length: 6 }, () => new Float32Array(nV));
        // der Index in der Form, die `setIndex` aus einer Liste wählte (Uint16 bis 65 535 Ecken)
        const I = nV - 1 >= 65535 ? new Uint32Array((nV / 4) * 6) : new Uint16Array((nV / 4) * 6);
        let o = 0,
            oi = 0;
        const nA = r.nrm,
            cA = r.col,
            hA = r.him,
            sA = r.sch,
            mA = r.mul,
            zA = r.zun,
            moA = r.moo,
            nZ = r.nZ,
            fZ = r.fZ;
        // die Ecke o: Lage, Quell-Vertex v (Farbe, Himmel, Schutt, die Normale außer am Vorhang); `morph`: Ziel, Code, Ziel-Normale
        // und -Farbe des Quell-Vertex (die feine Kante wandert mit), sonst fest (Ziel = Lage, Code 0)
        const ecke = (x, y, z, v, morph, vorhang) => {
            const o3 = o * 3;
            P[o3] = x;
            P[o3 + 1] = y;
            P[o3 + 2] = z;
            MT[o3] = morph ? tA[v * 3] : x;
            MT[o3 + 1] = morph ? tA[v * 3 + 1] : y;
            MT[o3 + 2] = morph ? tA[v * 3 + 2] : z;
            MW[o] = morph ? wA[v] : 0;
            N[o3] = vorhang || !nA ? 0 : nA[v * 3];
            N[o3 + 1] = vorhang ? 0.2 : nA ? nA[v * 3 + 1] : 1;
            N[o3 + 2] = vorhang || !nA ? 0 : nA[v * 3 + 2];
            C[o3] = cA ? cA[v * 3] : 0.5;
            C[o3 + 1] = cA ? cA[v * 3 + 1] : 0.5;
            C[o3 + 2] = cA ? cA[v * 3 + 2] : 0.5;
            for (let k = 0; k < 3; k++) {
                NZ[o3 + k] = morph ? nZ[v * 3 + k] : N[o3 + k];
                FZ[o3 + k] = morph ? fZ[v * 3 + k] : C[o3 + k];
            }
            HS[o] = hA[v];
            SC[o] = sA[v];
            MU[o] = vorhang ? 0 : mA[v]; // der Vorhang steht senkrecht: keine Pfütze
            ZU[o] = zA[v];
            MO[o] = vorhang ? 0 : moA[v]; // das Moos des Gesetzes (B15); der Vorhang steht senkrecht: kein Moos-Teppich
            o++;
        };
        const quad = () => {
            I[oi++] = o - 4;
            I[oi++] = o - 3;
            I[oi++] = o - 2;
            I[oi++] = o - 4;
            I[oi++] = o - 2;
            I[oi++] = o - 1;
        };
        for (let k = 0; k < kanten.length; k += 3) {
            const a = kanten[k],
                b = kanten[k + 1];
            const tax = nahtZiel[a * 3],
                tay = nahtZiel[a * 3 + 1],
                taz = nahtZiel[a * 3 + 2],
                tbx = nahtZiel[b * 3],
                tby = nahtZiel[b * 3 + 1],
                tbz = nahtZiel[b * 3 + 2];
            if (kanten[k + 2]) {
                ecke(pA[a * 3], pA[a * 3 + 1], pA[a * 3 + 2], a, true, false);
                ecke(pA[b * 3], pA[b * 3 + 1], pA[b * 3 + 2], b, true, false);
                ecke(tbx, tby, tbz, b, false, false);
                ecke(tax, tay, taz, a, false, false);
                quad();
            }
            // Skirt-Viereck (ta, tb, tb↓, ta↓) nach −SKIRT: Farbe vom groben Ziel-Vertex, Normale ~waagrecht-auswärts
            ecke(tax, tay, taz, a, false, true);
            ecke(tbx, tby, tbz, b, false, true);
            ecke(tbx, tby - SKIRT, tbz, b, false, true);
            ecke(tax, tay - SKIRT, taz, a, false, true);
            quad();
        }
        return { P, N, C, NZ, FZ, MT, MW, HS, SC, MU, ZU, MO, I };
    }

    // DIE VORLAGE EINES BODEN-BEREICHS IM SATZ (aus dem Stamm `_chunkSatzLege` · `_chunkSatzViertel` · `_chunkSatzHuelle`): je
    // gepacktem Attribut seine Vertex-Form (`satzPacke`), die VIERTEL (je Dreieck die Zelle seines Schwerpunkts um die Mitte der
    // Lage, 0…3, oder 4 + sein Höhlen-Knoten; die Läufe der Zellen hintereinander, der Index ab Ecke 0, je Zelle ihre Zahl), je
    // nicht leerer Zelle ihre Hülle über Lage und Ziel (roh, ohne Rand) und — mit `nur` (der Rand der Naht) — je Zelle die feste
    // Kiste (die Lage jeder Ecke, das Ziel jeder Ecke außer dem Rand) samt ihren Rand-Ecken in der Reihe ihres Laufs (`festRand`).
    // `formen` [[name, is, form, w]] die gepackten Attribute des Satzes · `A` je Name sein Array (position, aMorphTarget dabei) ·
    // `li` der Index · `H` der Höhlen-Graph ({ tri, n }) oder null.
    function satzVorlage(formen, A, li, H, nur) {
        const P = A.position;
        const Z = A.aMorphTarget || null;
        const n = P.length / 3;
        const gepackt = {};
        for (const [name, is, form, w] of formen) {
            const dst =
                form === "snorm8"
                    ? new Int8Array(n * 4)
                    : form === "half"
                      ? new root.Float16Array(n * 4)
                      : new Float32Array(n * 4);
            satzPacke(form, A[name], is, dst, 0, n, w ? A[w] : null);
            gepackt[name] = dst;
        }
        let x0 = Infinity,
            x1 = -Infinity,
            z0 = Infinity,
            z1 = -Infinity;
        for (let k = 0; k < P.length; k += 3) {
            if (P[k] < x0) x0 = P[k];
            if (P[k] > x1) x1 = P[k];
            if (P[k + 2] < z0) z0 = P[k + 2];
            if (P[k + 2] > z1) z1 = P[k + 2];
        }
        // gegen die Schwerpunkt-SUMME (drei Ecken) verglichen: die Mitte × 3
        const mx3 = 1.5 * (x0 + x1),
            mz3 = 1.5 * (z0 + z1);
        const nT = (li.length / 3) | 0;
        const HT = H ? H.tri : null;
        if (HT && HT.length !== nT) throw new Error(`satzVorlage: ${HT.length} Höhlen-Zellen für ${nT} Dreiecke`);
        const nZ = 4 + (H ? H.n : 0);
        const zelle = new Int32Array(nT);
        const zahl = new Int32Array(nZ);
        for (let t = 0, i = 0; t < nT; t++, i += 3) {
            let z;
            if (HT && HT[t] >= 0) z = 4 + HT[t];
            else {
                const a = li[i] * 3,
                    c = li[i + 1] * 3,
                    d = li[i + 2] * 3;
                z = (P[a] + P[c] + P[d] > mx3 ? 1 : 0) + (P[a + 2] + P[c + 2] + P[d + 2] > mz3 ? 2 : 0);
            }
            zelle[t] = z;
            zahl[z]++;
        }
        const start = new Int32Array(nZ);
        for (let z = 1; z < nZ; z++) start[z] = start[z - 1] + zahl[z - 1] * 3;
        const idx = new Uint32Array(nT * 3);
        const pos = start.slice();
        for (let t = 0, i = 0; t < nT; t++, i += 3) {
            const p = pos[zelle[t]];
            idx[p] = li[i];
            idx[p + 1] = li[i + 1];
            idx[p + 2] = li[i + 2];
            pos[zelle[t]] = p + 3;
        }
        // je nicht leerer Zelle (in der Reihe der Zellen) die Hülle und, mit `nur`, die feste Kiste und die Rand-Ecken
        const voll = [];
        for (let z = 0; z < nZ; z++) if (zahl[z] > 0) voll.push(z);
        const kisten = new Float64Array(voll.length * 6);
        const fest = nur ? new Float64Array(voll.length * 6) : null;
        const inR = nur ? new Uint8Array(n) : null;
        if (nur) for (const v of nur) inR[v] = 1;
        const marke = nur ? new Int32Array(n) : null;
        const rv = [];
        const rvAb = new Int32Array(voll.length + 1);
        voll.forEach((z, zi) => {
            const a0 = start[z],
                a1 = start[z] + zahl[z] * 3;
            let hx0 = Infinity,
                hy0 = Infinity,
                hz0 = Infinity,
                hx1 = -Infinity,
                hy1 = -Infinity,
                hz1 = -Infinity;
            let fx0 = Infinity,
                fy0 = Infinity,
                fz0 = Infinity,
                fx1 = -Infinity,
                fy1 = -Infinity,
                fz1 = -Infinity;
            for (let i = a0; i < a1; i++) {
                const v = idx[i],
                    o = v * 3;
                let x = P[o],
                    y = P[o + 1],
                    zz = P[o + 2];
                if (x < hx0) hx0 = x;
                if (x > hx1) hx1 = x;
                if (y < hy0) hy0 = y;
                if (y > hy1) hy1 = y;
                if (zz < hz0) hz0 = zz;
                if (zz > hz1) hz1 = zz;
                // das Morph-Ziel trägt Lage, sobald der Geomorph greift — Naht wie Stufe (K51-2)
                if (Z) {
                    const zx = Z[o],
                        zy = Z[o + 1],
                        zw = Z[o + 2];
                    if (zx < hx0) hx0 = zx;
                    if (zx > hx1) hx1 = zx;
                    if (zy < hy0) hy0 = zy;
                    if (zy > hy1) hy1 = zy;
                    if (zw < hz0) hz0 = zw;
                    if (zw > hz1) hz1 = zw;
                }
                if (!nur) continue;
                if (x < fx0) fx0 = x;
                if (x > fx1) fx1 = x;
                if (y < fy0) fy0 = y;
                if (y > fy1) fy1 = y;
                if (zz < fz0) fz0 = zz;
                if (zz > fz1) fz1 = zz;
                if (inR[v]) {
                    if (marke[v] !== zi + 1) {
                        marke[v] = zi + 1;
                        rv.push(v);
                    }
                    continue;
                }
                x = Z[o];
                y = Z[o + 1];
                zz = Z[o + 2];
                if (x < fx0) fx0 = x;
                if (x > fx1) fx1 = x;
                if (y < fy0) fy0 = y;
                if (y > fy1) fy1 = y;
                if (zz < fz0) fz0 = zz;
                if (zz > fz1) fz1 = zz;
            }
            kisten.set([hx0, hy0, hz0, hx1, hy1, hz1], zi * 6);
            if (fest) fest.set([fx0, fy0, fz0, fx1, fy1, fz1], zi * 6);
            rvAb[zi + 1] = rv.length;
        });
        return { gepackt, idx, zahl, kisten, fest, rv: nur ? Int32Array.from(rv) : null, rvAb: nur ? rvAb : null };
    }

    // DER FELS-STOFF EINES BODEN-NETZES (K17; K17-2 aus dem Stamm `_felsStoff` in den Kern — der voxel-worker rechnet ihn beim
    // Chunk-Bau und reicht ihn per Transfer, der Haupt-Thread rechnet ihn nur im Sync-Bau): die Säulen-Farbe C ist eine Funktion
    // von (x, z); wo das Netz Fels ist, trägt der Vertex den Fels-Stoff (`felsFarbe`: Pakete, Rinde an konvexen Kanten aus der
    // Krümmung des Netzes, Mulden, Flechte am trockenen Licht, Moos am feuchten Sims). Das Gewicht je Vertex: was den Himmel
    // nicht sieht (1 − H, die Höhle), was steil steht (die Steile der Normale, `felsFrei`: 35° … 45°) und darunter der Schutt
    // des Schicht-Gesetzes (`hoehe(…, aus).schutt` auf einem Gitter der Kante `schuttGitter` über die Vertices unter dem Himmel,
    // die steiler als `schuttKandidat` stehen, bilinear gelesen; × `schutt`), je das größere. Die Krümmung nur an Fels und Höhle
    // (der Schutt bricht, er rundet nicht), die Feuchte EINMAL je Netz am Schwerpunkt seines Felsens unter dem Himmel.
    // L die Gelände-Lage · B `felsBasis` · o { schuttKandidat, schuttGitter, schutt, fuss } · P N I das Netz
    // (n Vertices) · H `himmelsSicht` (null: alles unter dem Himmel) · C die Säulen-Farbe (wird zum Stoff gemischt) ·
    // feuchte(x, z, y) die Feuchte des Wirts. → { schutt: Float32Array(n) (das Gewicht des Schutts, der Detail-Term legt sein
    // Korn auf), feuchte (womit das Moos gerechnet wurde; undefined ohne Fels) }.
    // Der Kasten [x0, x1, z0, z1] aller Vertices unter dem Himmel, wenn der Kasten (3 R) eines Kraters des Teils ihn berührt — sonst null
    function kraterImKasten(L, P, H, n) {
        const K = kraterDerLage(L);
        if (!K || !K.length) return null;
        let x0 = Infinity,
            x1 = -Infinity,
            z0 = Infinity,
            z1 = -Infinity;
        for (let i = 0; i < n; i++) {
            if (H && H[i] < 1) continue;
            const x = P[3 * i],
                z = P[3 * i + 2];
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (z < z0) z0 = z;
            if (z > z1) z1 = z;
        }
        if (!(x1 >= x0)) return null;
        for (let i = 0; i < K.length; i++) {
            const k = K[i];
            const r = 1.5 * k.dM;
            if (k.x + r > x0 && k.x - r < x1 && k.z + r > z0 && k.z - r < z1) return [x0, x1, z0, z1];
        }
        return null;
    }
    function felsStoff(L, B, o, P, N, I, H, C, n, feuchte) {
        const G = felsGeologie(L);
        const SW = new Float32Array(n);
        let gx0 = Infinity,
            gx1 = -Infinity,
            gz0 = Infinity,
            gz1 = -Infinity;
        for (let i = 0; i < n; i++) {
            if (1 - N[3 * i + 1] < o.schuttKandidat || (H && H[i] < 1)) continue;
            const x = P[3 * i],
                z = P[3 * i + 2];
            if (x < gx0) gx0 = x;
            if (x > gx1) gx1 = x;
            if (z < gz0) gz0 = z;
            if (z > gz1) gz1 = z;
        }
        // DIE DECKE DES NAPFS liegt flach (McGetchin, Settle & Head 1973: geschlossen bis 2–3 R): berührt ein Krater-Kasten (3 R)
        // das Netz, umfasst der Kasten des Gitters jeden Vertex unter dem Himmel — das Netz trägt den Schutt wie `felsStoffPunkt`
        // (dort ohne Steil-Tor), ohne Krater bleibt der Kasten steil (byte-gleich, kein Höhen-Ruf mehr)
        const napf = kraterImKasten(L, P, H, n);
        if (napf) {
            gx0 = napf[0];
            gx1 = napf[1];
            gz0 = napf[2];
            gz1 = napf[3];
        }
        if (gx1 >= gx0) {
            // am Napf höchstens 24 Punkte je Achse (ein Netz von 124 m am Gitter 5,4 m; die Decke ändert sich über R, nie über Meter):
            // ein grobes fernes Netz zahlt so ≤ 576 Höhen-Rufe, nie (Breite / 5,4)²
            const nmax = napf ? 24 : Infinity;
            const nx = Math.max(2, Math.min(nmax, Math.ceil((gx1 - gx0) / o.schuttGitter) + 1));
            const nz = Math.max(2, Math.min(nmax, Math.ceil((gz1 - gz0) / o.schuttGitter) + 1));
            const dx = (gx1 - gx0) / (nx - 1) || 1;
            const dz = (gz1 - gz0) / (nz - 1) || 1;
            const aus = {};
            const Gw = new Float32Array(nx * nz);
            let jede = 0;
            for (let j = 0; j < nz; j++)
                for (let i = 0; i < nx; i++) {
                    hoehe(L, gx0 + i * dx, gz0 + j * dz, false, aus);
                    if ((Gw[j * nx + i] = aus.schutt > 0 ? aus.schutt : 0) > 0) jede++;
                }
            if (jede)
                for (let i = 0; i < n; i++) {
                    if (H && H[i] < 1) continue;
                    let u = (P[3 * i] - gx0) / dx,
                        v = (P[3 * i + 2] - gz0) / dz;
                    u = u < 0 ? 0 : u > nx - 1 ? nx - 1 : u;
                    v = v < 0 ? 0 : v > nz - 1 ? nz - 1 : v;
                    const iu = Math.min(nx - 2, Math.floor(u)),
                        iv = Math.min(nz - 2, Math.floor(v));
                    const fu = u - iu,
                        fv = v - iv;
                    const a = Gw[iv * nx + iu] + (Gw[iv * nx + iu + 1] - Gw[iv * nx + iu]) * fu;
                    const b = Gw[(iv + 1) * nx + iu] + (Gw[(iv + 1) * nx + iu + 1] - Gw[(iv + 1) * nx + iu]) * fu;
                    SW[i] = a + (b - a) * fv;
                }
            // DER SCHUTT-FÄCHER UNTER DER WAND (`schuttFaecher`): auf dem Gitter des Fächers (höchstens `gitterMax`² Punkte), bilinear,
            // nur auf Vertices steiler als `schuttKandidat` (wie der Punkt) — der Schutt der Natur ist das größere aus Hang und Fächer
            const F = SCHUTT_FAECHER;
            const fx = Math.min(F.gitterMax, Math.max(2, Math.ceil((gx1 - gx0) / F.gitter) + 1));
            const fz = Math.min(F.gitterMax, Math.max(2, Math.ceil((gz1 - gz0) / F.gitter) + 1));
            const fdx = (gx1 - gx0) / (fx - 1) || 1;
            const fdz = (gz1 - gz0) / (fz - 1) || 1;
            const Gf = new Float32Array(fx * fz);
            let jeder = 0;
            for (let j = 0; j < fz; j++)
                for (let i = 0; i < fx; i++)
                    if ((Gf[j * fx + i] = schuttFaecher(L, gx0 + i * fdx, gz0 + j * fdz)) > 0) jeder++;
            if (jeder)
                for (let i = 0; i < n; i++) {
                    if (1 - N[3 * i + 1] < o.schuttKandidat || (H && H[i] < 1)) continue;
                    let u = (P[3 * i] - gx0) / fdx,
                        v = (P[3 * i + 2] - gz0) / fdz;
                    u = u < 0 ? 0 : u > fx - 1 ? fx - 1 : u;
                    v = v < 0 ? 0 : v > fz - 1 ? fz - 1 : v;
                    const iu = Math.min(fx - 2, Math.floor(u)),
                        iv = Math.min(fz - 2, Math.floor(v));
                    const fu = u - iu,
                        fv = v - iv;
                    const a = Gf[iv * fx + iu] + (Gf[iv * fx + iu + 1] - Gf[iv * fx + iu]) * fu;
                    const b = Gf[(iv + 1) * fx + iu] + (Gf[(iv + 1) * fx + iu + 1] - Gf[(iv + 1) * fx + iu]) * fu;
                    const f = a + (b - a) * fv;
                    if (f > SW[i]) SW[i] = f;
                }
        }
        // DIE WAND DES ERDBAUS (K66): der Vertex unter dem Himmel, steiler als `schuttKandidat`, trägt an der Wand des Erdbaus
        // (`erdbauWand`: Böschung, Kante zwischen zwei Flächen, Absatz an der Reichweite) den Schutt — die Stufe des Dorfs liest
        // sich als Stein, nie als Wiese; Fläche, Weg und die unbewegte Natur bleiben, wie sie sind. Ohne Erdbau ruht der Term
        // (byte-gleich). Die Wand trägt den Stoff mit vollem Gewicht, nie × `schutt` wie der Schutthang des Schicht-Gesetzes
        // (K66, Prüfung 1: mit 0,85 blieb ein Siebtel der Wiesen-Farbe im Vertex, die Wiesen-Wache `gruenSchwelle` las sie als
        // Wiese — die Nah-Wiese setzte Halme auf die Böschung, ihr Leser ist der Grün-Kanal der Boden-Karte).
        const EW = L.erdbau ? new Float32Array(n) : null;
        if (EW)
            for (let i = 0; i < n; i++) {
                if (1 - N[3 * i + 1] < o.schuttKandidat || (H && H[i] < 1)) continue;
                EW[i] = erdbauWand(L, P[3 * i], P[3 * i + 1], P[3 * i + 2], N[3 * i + 1]);
            }
        // DAS MOOS DER ERDE (boden#1, `moosDeckung`): je Vertex unter dem Himmel, die Feuchte auf dem Gitter `MOOS.gitter` (bilinear,
        // wie der Schutthang), der Schatten aus der Normale, der Fleck wie am Sims — vor dem Fels: wo Fels und Schutt liegen, deckt
        // ihr Gewicht die Erde und ihr Moos.
        const km = moosKlima(L);
        // `moosW` je Vertex: das Gewicht des Teppichs × (1 − Fels), wie `felsStoffPunkt` `aus.moos` (der Kanal `aMoos`, B15)
        const moosW = new Float32Array(n);
        const moos = moosErde(L, P, N, H, C, n, feuchte, km, o.fuss, moosW);
        const W = new Float32Array(n);
        const KM = new Uint8Array(n);
        // der Zeuge der Freilegung (`felsFreiHaelt`): Ecken unter dem Himmel steiler als die Quelle · davon mit vollem Fels
        const frei = [0, 0];
        let EA = null;
        let jeder = 0;
        let kante = 0;
        let sx = 0,
            sy = 0,
            sz = 0,
            sn = 0;
        for (let i = 0; i < n; i++) {
            const st = 1 - N[3 * i + 1];
            const wf = felsFrei(st);
            // der Fels liegt an der Steile UND am Ausbiss des Erzkörpers bloß (B20 `lagerAusbiss`)
            const wr = G.lager ? Math.max(wf, lagerAusbiss(G, P[3 * i], P[3 * i + 1], P[3 * i + 2])) : wf;
            if (st >= FELS_FREI_BAND.st && (!H || H[i] >= 1)) {
                frei[0]++;
                if (wf >= 0.99) frei[1]++;
            }
            const hs = H && H[i] < 1 ? 0 : hangSchutt(P[3 * i], P[3 * i + 2], st);
            const ew = EW ? EW[i] : 0;
            const ws = felsSchutt(o, wr, ew, SW[i], hs);
            const ea = ew > 0 ? felsAnschnitt(o, wr, ew, SW[i], hs) : 0;
            // `aSchutt` bleibt das Gewicht des Stoffs (K66: die Wand trägt ihn ≥ 0,5, die Wiese wächst dort nicht); die FARBE des
            // Anschnitts ist Erde (`EA`), sein Korn die Scholle
            SW[i] = ws;
            if (ea > 0) (EA || (EA = new Float32Array(n)))[i] = ea;
            const w = Math.max(H ? 1 - H[i] : 0, wr + ws);
            if (!(w > 0)) continue;
            moosW[i] *= w < 1 ? 1 - w : 0;
            W[i] = w;
            jeder++;
            if (wr > 0 || (H && H[i] < 1)) {
                KM[i] = 1;
                kante++;
            }
            if (!H || H[i] > 0) {
                sx += P[3 * i];
                sy += P[3 * i + 1];
                sz += P[3 * i + 2];
                sn++;
            }
        }
        if (!jeder) return { schutt: SW, feuchte: undefined, moos, moosW };
        const K = kante ? felsKruemmung(P, N, I, n, null, KM) : null;
        const fe = sn ? feuchte(sx / sn, sz / sn, sy / sn) : 0;
        const t = [0, 0, 0];
        const E = EA ? anschnittErde(B, L) : null;
        for (let i = 0; i < n; i++) {
            const w = W[i];
            if (!(w > 0)) continue;
            const h = H ? H[i] : 1;
            const kr = K && KM[i] ? K[i] : 0;
            felsFarbe(B, P[3 * i], P[3 * i + 1], P[3 * i + 2], N[3 * i], N[3 * i + 1], N[3 * i + 2], kr, h, h > 0 ? fe : 0, o.fuss, t, km, G);
            C[3 * i] += (t[0] - C[3 * i]) * w;
            C[3 * i + 1] += (t[1] - C[3 * i + 1]) * w;
            C[3 * i + 2] += (t[2] - C[3 * i + 2]) * w;
            // der Anschnitt: sein Anteil am Stoff ist Erde statt Fels (C·(1 − w) + Fels·(w − e) + Erde·e)
            const e = EA ? EA[i] : 0;
            if (e > 0) {
                C[3 * i] += (E[0] - t[0]) * e;
                C[3 * i + 1] += (E[1] - t[1]) * e;
                C[3 * i + 2] += (E[2] - t[2]) * e;
            }
        }
        return { schutt: SW, feuchte: fe, moos, moosW, frei };
    }
    // DER BODEN UNTER DER DECKE (relief4, Wort des Schöpfers 5.12.: „beim Graben wird einfach das darübergelegte Pflaster wieder
    // drauf gelegt, nicht der echte Boden darunter"): wo ein Edit die Fläche des Gesetzes öffnet oder überschüttet, liegt das
    // Netz neben ihr — Pflaster, Weg, Acker und Rasen der Wege-Karte sind die DECKE der Fläche, nie ein Stoff der Tiefe. Je
    // Vertex in der Reichweite eines Edits (r + `rundM`) der Abstand d zur Fläche des Gesetzes (`bodenY` über `hoehe`, ohne
    // Edits): über `deckeM` weich (0,15 → 0,45 m) endet die Decke (`U` 0 … 1, der Boden-Stoff blendet mit 1 − U den Belag, er
    // reist negativ in der Mulde, `muldeEcken`), und der Stoff ist der des Schnitts nach dem BODENPROFIL (`BODEN_PROFIL`).
    //
    // DAS BODENPROFIL (relief5): unter der Decke die Horizonte der Braunerde, der verbreitetsten Bodenform des gemäßigt-humiden
    // Mitteleuropa — Ah (Oberboden, humos: die Erde der Palette, Munsell 10YR 3/2) bis `ahM`, Bv (Unterboden, verbraunt:
    // `anschnittErde`, 10YR 4/4) bis `bvM`, Cv (das verwitterte Ausgangsgestein: der Fels des Orts, nach oben zunehmend
    // verwittert) bis `cvM`, darunter R (der Fels des Orts, `felsFarbe`; sein Gestein nennt die SCHICHTFOLGE, `bodenAn`).
    // Quellen: das Profil Grillhof/Vill (Land Tirol, Landw. Versuchswesen, „Die Braunerde“): Ah 18 cm, Bv 30 cm, darunter Cv;
    // die Tiefe bis zum Fels 50–150 cm (USDA Soil Survey Manual 2017, Tiefenklassen „moderately deep" 50–100, „deep" 100–150 cm;
    // Heimsath et al. 2000, Bodenbildung e^(−h/0,5 m)); die Decke 4–12 cm (Pflasterdecke 8–10 cm auf 3–5 cm Bettung, ZTV
    // Pflaster-StB; die Grasnarbe 5–10 cm). Profi im Spiel: Minecraft legt unter die oberste Lage Boden-Schichten nach einem
    // Tiefen-Rauschen bis ≈ 5 Blöcke (Minecraft Wiki, Terrain: Surface Rules), dann Stein — hier trägt das Gesetz Mächtigkeiten
    // in Metern aus dem Profil statt Blöcken.
    // Die TIEFE reist je Vertex (`codeM`: −min(1, t/codeM) in der Mulde, snorm8: 3,1 cm je Stufe), der Stoff des Bodens
    // (`_bodenStufenKnoten`) schneidet Decke und Ah je Fragment — das Netz der Nähe (Kante 1,8 m) könnte 18 cm nie zeichnen.
    // Die Aufschüttung ist Bv-Erde (der Spaten wirft Unterboden auf, die Tiefe reist höchstens `bvM` − 2 cm).
    // DIE GRENZEN UND DER CV (relief6): die Grenze Bv/Cv ist „gradual" (5–15 cm), die zum Fels „clear" (2–5 cm) — FAO, Guidelines
    // for Soil Description 2006, Tab. 24 (abrupt 0–2, clear 2–5, gradual 5–15, diffuse > 15 cm): `grenzeBvCv` ± 5 cm, `grenzeCvR`
    // ± 2 cm. Der Cv ist angewittertes Gestein, heller als der Bv und steinig, sein Skelett wächst mit der Tiefe (Umweltprobenbank
    // des Bundes, Bodenprofile: „the skeleton fraction … increases with depth"; Cv „angewittert, Übergang zum frischen Gestein"):
    // seine Erde liegt eine Munsell-Stufe über der des Bv (Value 4 → 5, Leuchtdichte nach ASTM D1535 11,7 → 19,3 %: × 1,65 =
    // `cvHell`), sein Skelett 30 % oben → 80 % unten (`skelett`).
    const BODEN_PROFIL = Object.freeze({
        deckeM: Object.freeze([0.04, 0.12]),
        ahM: 0.18,
        bvM: 0.48,
        cvM: 1.5,
        grenzeBvCv: 0.05,
        grenzeCvR: 0.02,
        cvHell: 1.65,
        skelett: Object.freeze([0.3, 0.8]),
        codeM: 4,
        horizonte: Object.freeze(["decke", "Ah", "Bv", "Cv", "R"]),
    });
    // der Anteil der Decke bei der Tiefe t unter der Fläche des Gesetzes (1 auf ihr, 0 im Schnitt) — derselbe Schnitt wie im Stoff
    function bodenDecke(t) {
        const [a, b] = BODEN_PROFIL.deckeM;
        const d = t < 0 ? -t : t;
        if (!(d > a)) return 1;
        if (d >= b) return 0;
        const q = (d - a) / (b - a);
        return 1 - q * q * (3 - 2 * q);
    }
    // der Horizont bei der Tiefe t (m unter der Fläche des Gesetzes; negativ: in der Aufschüttung)
    function bodenHorizont(t) {
        const P = BODEN_PROFIL;
        if (t < -P.deckeM[0]) return "auftrag";
        if (t < P.deckeM[0]) return "decke";
        return t < P.ahM ? "Ah" : t < P.bvM ? "Bv" : t < P.cvM ? "Cv" : "R";
    }
    // DER STOFF DES SCHNITTS bei der Tiefe t (relief6): die Gewichte der Bv-Erde `erde`, der hellen Erde des Cv `hell` (die Erde ×
    // `cvHell`) und des Fels `fels`, dazu das Skelett (Steine, 0 … 1) — stückweise linear über den Knoten der Grenzen: bis
    // bvM − `grenzeBvCv` die Erde, bei bvM + `grenzeBvCv` der Cv mit `skelett[0]` Steinen, bei cvM − `grenzeCvR` mit
    // `skelett[1]`, ab cvM + `grenzeCvR` der Fels (der R trägt kein Skelett, er ist Gestein). → aus { erde, hell, fels, skelett }
    // EIN Rechenwerk (relief7): dieselbe Rechnung für den Vertex (`ZAHL`) und das Fragment (`_felsRechenwerkTSL`) — die Knoten als
    // Summe begrenzter Rampen, W0 + Σ (W_{j+1} − W_j) · clamp01((t − K_j) / (K_{j+1} − K_j)), ohne Zweig
    function bodenSchnittO(o, t, aus) {
        const P = BODEN_PROFIL;
        const [s0, s1] = P.skelett;
        const K = [P.bvM - P.grenzeBvCv, P.bvM + P.grenzeBvCv, P.cvM - P.grenzeCvR, P.cvM + P.grenzeCvR];
        const W = [
            [1, 0, 0, 0],
            [0, 1 - s0, s0, s0],
            [0, 1 - s1, s1, s1],
            [0, 0, 1, 0],
        ];
        const r = [0, 1, 2].map((j) => o.fest(o.clamp01(o.div(o.sub(t, K[j]), K[j + 1] - K[j]))));
        const wert = (k) => {
            let v = W[0][k];
            for (let j = 0; j < 3; j++) if (W[j + 1][k] !== W[j][k]) v = o.add(v, o.mul(W[j + 1][k] - W[j][k], r[j]));
            return v;
        };
        aus.erde = wert(0);
        aus.hell = wert(1);
        aus.fels = wert(2);
        aus.skelett = wert(3);
        return aus;
    }
    function bodenSchnitt(t, aus) {
        return bodenSchnittO(ZAHL, t, aus);
    }
    // DAS KORN DES SCHNITTS (relief7, Probegrube −115/−235, Wand aus 2 m): die Wand trug im Cv senkrechte Säulen von 0,3–1 m — das
    // Skelett reiste als Schutt (`aSchutt`) und der Stoff legte das Korn des Hang-Schutts (`schuttKorn`, Kante 0,7 m) in der EBENE
    // (x, z) darüber: an der senkrechten Wand ist jede Zelle eine Säule, unendlich gestreckt. Hier ist das Korn des Schnitts ein
    // KÖRPER im Raum (x, y, z): jede Fläche, die ihn schneidet, zeigt seinen Schnitt, unverzerrt (Streckung 1 : 1, Perlin 1985,
    // „solid texture“; ohne Projektion keine Naht der drei Ebenen wie im Triplanar, GPU Gems 3 Kap. 1).
    //   SKELETT im Cv: Steine im Zellen-Rauschen des Raums (27 Nachbar-Zellen der Kante `stein.zelle`, je Zelle ein gezogener Kern
    //     und ein Maß `groesse`), Grobkies und Steine 2–20 cm (FAO, Guidelines for Soil Description 2006, Tab. 27: coarse gravel
    //     20–60 mm, stones 60–200 mm); ihr Anteil an der Fläche IST der Anteil am Volumen (Delesse 1847: A_A = V_V) — das Skelett
    //     des Profils (30 → 80 %, Tab. 26 „many“ → „abundant“), die Schwelle je Anteil aus dem Gesetz selbst gezogen
    //     (`schnittSteinSchwelle`). Je Stein sein Ton (± `kontrast`), zum Rand die Kuppe (er sieht weniger Himmel).
    //     PLATTIG UND VERWITTERT (relief8, die Wand las als Pflaster: runde helle Waben in ockerfarbenen Fugen): der Cv auf Ton- und
    //     Schiefergestein trägt Grus und Schutt als Platten — plattig, > 50 → > 70 Vol.-% Skelett (Braunerde auf Phyllit, LfULG
    //     Sachsen), 43 Vol.-% im Cv der Grauwacke-Braunerde (Merkmalsspiegel Striepe, AFZ-Der Wald 2022); die Platte nach Zingg
    //     (1935) mit Dicke : Breite < 2/3, hier `plattig` 0,4, je Stein um ± `kipp` gekippt. Der Stein ist angewittert, mit der Rinde
    //     seiner Erde umhüllt (`verwittert`: oben 70 %, tief 35 % zur Matrix), und die Erde an seiner Kante liegt im Schatten (`spalt`,
    //     `tiefe`). Das Band misst `studio terrain reihe --feld` an der Wand und am Foto (Braunerde auf Tonstein, Wuppertal 2017):
    //     Streuung der Buntheit σC* 3,2, ΔE Korn ↔ Matrix 9,5, Streckung 1,8–2,3.
    //   KRUME im Ah: das Gefüge krümelig (Tab. 50 granular 2–5 mm, in Nestern um 1–3 cm) — zwei Oktaven des Raum-Rauschens.
    //   GEFÜGE im Bv: subpolyedrisch 10–20 mm (Tab. 50 blocky medium) — eine Oktave, schwächer.
    //   WURZELN in Ah und Bv: Fäden 2–8 mm (Tab. 79 medium/coarse), die Null-Fläche eines senkrecht gestreckten Raum-Rauschens,
    //     von einem zweiten gelichtet — im Ah „common“, im Bv „few“ (Tab. 80: > 2 mm 5–20 bzw. 2–5 je dm²).
    // Was der Pixel nicht trägt, ist sein Mittel (das Korn des Fels, `_kornSicht`: unter 1,5 … 4 Pixeln); ein Faden deckt den Pixel
    // nach seiner Breite. `pxM` = Meter je Pixel. → { faktor (Erde, Mittel 1), stein (0 … 1: Deckung des Steins), ton (der Ton des
    // Steins relativ zu seinem Mittel), wurzel (0 … 1) }.
    const SCHNITT_KORN = Object.freeze({
        stein: Object.freeze({ zelle: 0.07, plattig: 0.4, kipp: 1.4, mass: 0.5, groesse: Object.freeze([0.45, 1.55]), kontrast: 0.35, kuppe: 0.15, saum: 0.06, spalt: 0.1, tiefe: 0.45, verwittert: Object.freeze([0.7, 0.35]) }), // prettier-ignore
        krume: Object.freeze({ m: Object.freeze([0.006, 0.022]), kontrast: Object.freeze([0.16, 0.12]) }),
        gefuege: Object.freeze({ m: 0.03, kontrast: 0.09 }),
        wurzel: Object.freeze({ fh: 7, fv: 1.6, breite: Object.freeze([0.002, 0.008]), licht: Object.freeze([0.45, 0.85]), hell: 0.55 }), // prettier-ignore
        saat: 0x51c7,
    });
    // DIE KRUME DER FLÄCHE (A129): der Boden des Entwurfs zerfall (`bodenHoehe`, `baueBoden`, `baueKruemel`) zieht 1:1 um —
    // dieselben Konstanten, dieselbe Reihenfolge: die Welle (fbm 0,007 m bei 5/m, 0,0022 m bei 24/m), das AGGREGAT (Zelle g =
    // `KRUME_KORN`, Kappe 0,2 g √(1 − (F1/0,66)²), Riss 0,14 g e^(−(F2−F1)/0,05)), die SCHOLLEN (`KRUME_SCHOLLE`: kantige Bruchstücke über zwei
    // weitere Größen, 2,4 und 0,95 cm), das FEINE (Zelle 0,34 g, 0,34 · 0,3 g √(1 − (F1/0,7)²)) und darauf die KRÜMEL (halb
    // eingebettete Ellipsoide, Durchmesser nach dem Potenzgesetz der Fragmentierung N(>d) ∝ d^−D, Perfect & Kay 1995: D 2,5–2,9;
    // 1,8 mm … 2,6 g, Deckung 20 %, runder Rand wie die Scholle; je Krümel ein Ton, 0,6 % Mineralkörner — bild.jpg: ≈ 10 helle Körner je 24 × 24 cm). Krümelgefüge humoser Oberboden: Aggregate 1–10 mm
    // (KA5, AG Boden 2005). Was der Pixel nicht trägt, ist sein Mittel (sicht, wie im Schnitt). R = [r0, r1]; pxM = Meter je Pixel.
    // → { faktor (Albedo relativ, Mittel 1/RAU), hoehe (m, Mittel 0) }
    // Die HÖHLUNG (baueBoden `aoBoden`): klemm(0,8 + 60 · cav, 0,5, 1) — weich: die Schatten bleiben braun (bild.jpg σL* 8), cav ≈ 1,2 · (Höhe − Mittel der Umgebung bis 2 cm) — die
    // Welle zählt nicht, sie ist breiter als das Umfeld; geteilt durch ihr Mittel: die Albedo der Erde (Post 2000) bleibt im Mittel.
    const KRUME_KORN = 0.005;
    // das Netz, auf dem der Entwurf den Boden rechnet (baueBoden: 1000 Teilungen auf 1 m, zur Mitte 0,4-fach verdichtet — 0,8 …
    // 1,9 mm je Masche): was schmaler ist, trägt der Boden der Referenz nicht
    const KRUME_GLATT = 0.0015;
    // der Hub des Aggregats am Bild des Entwurfs (bild.jpg, 0,6 mm je Pixel): es ist die Haut der Schollen, kein eigenes Netz
    const KRUME_HUB = 0.2 * KRUME_KORN;
    // die Höhlung 60 → 30 je m: das Dunkel trägt nun die Fuge (KRUME_FUGE), der Rücken hellt nur halb — sonst trieben helle Kuppen das Korn über die Referenz (σL* 7,9 ↔ 5,4)
    const KRUME_RELIEF = Object.freeze({ hoehlung: Object.freeze([0.78, 30, 0.4]) });
    const KRUME_MULDE = 20; // die Mulde des Reliefs dunkelt je Meter Tiefe (1 cm: 20 %), der Rücken hellt ebenso — linear, im Mittel 1
    // die Krümel des Entwurfs: dmin 1,8 mm, dmax 2,6 g, Deckung 20 %; D = 8/3 (im Band 2,5–2,9: d = dmin · y^(−3/8) zieht
    // sich aus Wurzeln, das Rechenwerk kennt keine Potenz); die Zelle dmax/2 trägt höchstens einen Krümel mit der Wahrscheinlichkeit p
    const KRUME_KRUEMEL = (() => {
        const [dmin, dmax, D, deck] = [0.0018, KRUME_KORN * 2.6, 8 / 3, 0.2];
        const md2 = (((D / (D - 2)) * dmin ** D * (dmin ** (2 - D) - dmax ** (2 - D))) / (1 - (dmin / dmax) ** D)); // E[d²]
        const zelle = dmax * 0.6; // der größte Krümel (Halbachse 0,6 d) reicht nie über die Nachbarzelle: keine Kante im Gitter
        return Object.freeze({ dmin, dmax, D, zelle, p: Math.min(1, (deck * zelle * zelle) / ((md2 * Math.PI) / 4)), rest: (dmin / dmax) ** D, mineral: 0.006, sx: [0.4, 0.2], sy: [0.3, 0.18], c: [-0.25, 0.55] }); // prettier-ignore
    })();
    // DIE SCHOLLEN (bild.jpg: gerundete Klumpen 1 … 3 cm, die ineinander liegen, kein Netz, kein freier Grund): dasselbe Gesetz
    // wie die Krümel eine Stufe gröber (Perfect & Kay 1995, D = 8/3), rund wie sie; darunter deckt der BRÖCKEL (0,95 cm) die
    // Fläche ganz — ein Worley-Feld (Worley 1996), jede Zelle eine Kappe über F1, die Fuge bei F2 = F1. Krümelgefüge 1–10 mm,
    // Bröckel bis 5 cm (KA5, AG Boden 2005)
    const KRUME_SCHOLLE = (() => {
        const [dmin, dmax, D] = [0.01, 0.03, 8 / 3];
        return Object.freeze({ dmin, dmax, D, zelle: dmax * 0.6, p: 1, rest: (dmin / dmax) ** D, mineral: 0, sx: [0.5, 0.1], sy: [0.22, 0.1], c: [-0.3, 0.5] }); // prettier-ignore
    })();
    const KRUME_BROECKEL = Object.freeze([0.0095, 0.0016]); // [Zelle m, Hub m]
    // DIE BROCKEN (bild.jpg: 3–5 Korn, lose auf der Fläche, jeder mit eigener Schattenkante): dasselbe Gesetz eine Stufe gröber,
    // Deckung 9 %, die Mitte über dem Boden (c ≥ 0) — Kluten 2–100 mm über den Aggregaten (Römkens & Wang 1986)
    const KRUME_BROCKEN = (() => {
        const [dmin, dmax, D, deck] = [0.015, 0.025, 8 / 3, 0.09];
        const md2 = (((D / (D - 2)) * dmin ** D * (dmin ** (2 - D) - dmax ** (2 - D))) / (1 - (dmin / dmax) ** D)); // E[d²]
        const zelle = dmax * 0.6;
        return Object.freeze({ dmin, dmax, D, zelle, p: Math.min(1, (deck * zelle * zelle) / ((md2 * Math.PI) / 4)), rest: (dmin / dmax) ** D, mineral: 0, sx: [0.42, 0.16], sy: [0.32, 0.14], c: [0, 0.35] }); // prettier-ignore
    })();
    // Cierniewski 2008: Albedo der glatten Erde = 1,3 × der rauen bei Sonnen-Zenit 0–60° (1,15 bei 85°) — die Fläche, die die Krume trägt, teilt durch sie
    const KRUME_RAU = 1.3;
    // Worley F1/F2 der Zelle m (der Entwurf `zellen2`): neun Nachbarn, der Kern je Zelle gestreut; dazu der Zufall [0, 1) der
    // nächsten Zelle (ihr Hub)
    function krumeZelleO(o, x, z, m, sh) {
        const u = o.fest(o.div(x, m)),
            w = o.fest(o.div(z, m));
        const iu = o.fest(o.floor(u)),
            iw = o.fest(o.floor(w));
        const [f1, f2, rc] = o.falte(9, [9, 9, 0, 0], (q, zs) => {
            const qa = o.floor(o.div(q, 3));
            const ci = o.fest(o.add(iu, o.sub(qa, 1))),
                ck = o.fest(o.add(iw, o.sub(o.sub(q, o.mul(3, qa)), 1)));
            const du = o.sub(o.add(ci, o.zufall(sh, ci, ck, 0)), u);
            const dw = o.sub(o.add(ck, o.zufall((sh ^ 0x11) >>> 0, ci, ck, 0)), w);
            const d = o.fest(o.sqrt(o.add(o.mul(du, du), o.mul(dw, dw))));
            const c = o.fest(o.step(d, zs[0]));
            return [o.min(zs[0], d), o.wahl(c, zs[0], o.min(zs[1], d)), o.wahl(c, o.zufall((sh ^ 0x29) >>> 0, ci, ck, 0), zs[2]), 0];
        });
        return [f1, f2, rc];
    }
    // DIE KRÜMEL (baueKruemel): je Zelle mit p ein Krümel, Durchmesser dd aus dem Potenzgesetz, Halbachsen sx = dd (0,4 … 0,6),
    // sy = dd (0,3 … 0,48), die Mitte sy (−0,25 … 0,3) über dem Boden; seine Höhe über dem Boden max(0, c + sy √(1 − (r/sx)²)),
    // das Höchste der neun Zellen. → [Höhe, Ton (0 … 1, die Mineralkörner 1)]
    function krumeKruemelO(o, x, z, sh, K = KRUME_KRUEMEL) {
        const m = K.zelle;
        const u = o.fest(o.div(x, m)),
            w = o.fest(o.div(z, m));
        const iu = o.fest(o.floor(u)),
            iw = o.fest(o.floor(w));
        const wurzel8 = (v) => {
            const s = o.sqrt(o.sqrt(v));
            return o.mul(s, o.sqrt(s)); // v^(3/8)
        };
        const [kh, kt] = o.falte(9, [0, 0, 0, 0], (q, zs) => {
            const qa = o.floor(o.div(q, 3));
            const ci = o.fest(o.add(iu, o.sub(qa, 1))),
                ck = o.fest(o.add(iw, o.sub(o.sub(q, o.mul(3, qa)), 1)));
            const zf = (k) => o.zufall((sh ^ k) >>> 0, ci, ck, 0);
            const du = o.mul(o.sub(o.add(ci, zf(0x01)), u), m);
            const dw = o.mul(o.sub(o.add(ck, zf(0x02)), w), m);
            // RUND (baueKruemel: Ellipsoide; bild.jpg: Blumenkohl-Klumpen, gerundete Aggregate — Krümelgefüge, KA5 2005): der
            // Umriss ist eine gedrehte, gestreckte Ellipse, die Kuppe darüber eine Kappe ohne Grat
            const wk = o.mul(1.5707963, zf(0x0a));
            const [ca, sa] = [o.sin(o.add(wk, 1.5707963)), o.sin(wk)];
            const a = o.add(o.mul(du, ca), o.mul(dw, sa));
            const b = o.mul(o.sub(o.mul(dw, ca), o.mul(du, sa)), o.add(1.5, o.mul(-0.5, zf(0x0b)))); // gestaucht 1 … 1,5: nie über die Nachbarzelle
            const r = o.sqrt(o.add(o.mul(a, a), o.mul(b, b)));
            const dd = o.fest(o.div(K.dmin, wurzel8(o.sub(1, o.mul(zf(0x03), 1 - K.rest)))));
            const sx = o.fest(o.mul(dd, o.add(K.sx[0], o.mul(K.sx[1], zf(0x04)))));
            const sy = o.fest(o.mul(dd, o.add(K.sy[0], o.mul(K.sy[1], zf(0x05)))));
            const q1 = o.sub(1, o.mul(o.div(r, sx), o.div(r, sx)));
            const e = o.glatt(o.div(-2 * KRUME_GLATT, sx), 1, q1);
            const da = K.p < 1 ? o.step(zf(0x06), K.p) : 1; // die Zelle trägt einen Krümel
            const h = o.fest(o.mul(da, o.max(0, o.mul(o.mul(sy, o.add(1 + K.c[0], o.mul(K.c[1], zf(0x07)))), e))));
            const ton = o.wahl(o.step(zf(0x08), K.mineral), 1, zf(0x09));
            const c = o.fest(o.step(zs[0], h));
            return [o.max(zs[0], h), o.wahl(c, ton, zs[1]), 0, 0];
        });
        return [kh, kt];
    }
    function krumeGestaltO(o, x, z) {
        const g = KRUME_KORN;
        const sh = (FELS_SAAT ^ SCHNITT_KORN.saat ^ 0xa129) >>> 0;
        // das Netz des Entwurfs trägt nichts unter KRUME_GLATT: der Riss (≈ exp(−(F2 − F1)/w)) wird so breit wie das Netz und
        // um seine Fläche flacher, der Rand der Kappe rundet über dieselbe Breite (das glatte Maximum, Quílez 2013) — kein Knick,
        // den die Normale aus der Ableitung des Schirms als Naht zeichnet
        // der Riss e^(−(F2 − F1)/w) trägt die Fläche w; über das Netz (F2 − F1 ≈ 2 × Abstand zur Kante: s = 2 GLATT/m) verteilt
        // bleibt seine Fläche, die Tiefe fällt auf 2w/s — der Riss des Aggregats 0,14 g → 0,023 g, wie der Entwurf ihn zeigt
        const riss = (a, b, w, m, kehle = 0) => {
            const s = Math.max(3 * w, (2 * KRUME_GLATT) / m, kehle);
            return o.mul(Math.min(1, (2 * w) / s), o.sub(1, o.glatt(0, s, o.sub(b, a))));
        };
        // die Kappe √(1 − (F1/r)²) über das Netz gemittelt ist ein runder Buckel ohne Knick: glatt (C¹) vom Rand des Netzes bis zur Mitte
        // — und wo zwei Buckel sich an der Kante der Zelle treffen (F2 = F1), knickt die Fläche: das Netz rundet die Kehle über
        // dieselbe Breite (glatt(F2 − F1) ist an der Kante C¹), sonst zeichnet die Normale jede Zelle als Linie
        // KLUMPEN, NICHT GRUBEN (A129, bild.jpg: runde Aggregate liegen auf, dicht an dicht, die Fuge dunkel): die Kappe ist eine
        // Kugel √(glatt(1 − (F1/r)²)) — voll bis an den Rand, steil an der Fuge (Krümelgefüge, KA5 2005); die Glocke glatt(q) allein
        // trug breite flache Kuppen, die zur Ebene verschmolzen, und ließ nur die Ecken der Zellen als Gruben stehen
        const kappe = (f, f2, r, m, kehle = 0) => o.mul(o.sqrt(o.max(0, o.glatt(-(2 * KRUME_GLATT) / m / r, 1, o.sub(1, o.mul(o.div(f, r), o.div(f, r)))))), o.glatt(0, Math.max((2 * KRUME_GLATT) / m, kehle), o.sub(f2, f))); // prettier-ignore
        const fbm = (s, k) => {
            let h = 0;
            for (let i = 0, a = 0.5, f = 1; i < 3; i++, a *= 0.5, f *= 2.07) h = o.add(h, o.mul(a, o.rausch(o.add(o.mul(x, s * f), 7.1 * (i + k)), 0.3 + 3.3 * k, o.add(o.mul(z, s * f), 3.7 * (i + k))))); // prettier-ignore
            return h;
        };
        const A = krumeZelleO(o, x, z, g, sh);
        const [a1, a2] = A;

        // das Feine (Zelle 0,34 g) liegt unter dem Netz: es trägt dort sein Mittel, die Zelle rechnet nur, wo es sichtbar ist
        const feinSicht = Math.min(1, Math.max(0, ((g * 0.34) / KRUME_GLATT - 1.5) / 2.5));
        const [fa, fb] = feinSicht > 0 ? krumeZelleO(o, x, z, g * 0.34, (sh ^ 0x23) >>> 0) : [0, 0];
        const fein = feinSicht > 0 ? o.mul(0.34 * 0.3 * g * feinSicht, kappe(fa, fb, 0.7, g * 0.34)) : 0;
        const [bm, bh] = KRUME_BROECKEL;
        // der Bröckel ist eine Kappe je Zelle (bodenHoehe der Schollen: (1 − (F1/0,8)²)^0,7, die Fuge dazwischen) — kein Dach mit Graten
        const [b1, b2, brc] = krumeZelleO(o, x, z, bm, (sh ^ 0x38) >>> 0);
        const broeckel = o.mul(o.mul(bh, o.add(0.45, o.mul(0.55, brc))), kappe(b1, b2, 0.8, bm));
        const auf = o.max(krumeKruemelO(o, x, z, (sh ^ 0x37) >>> 0, KRUME_SCHOLLE)[0], krumeKruemelO(o, x, z, (sh ^ 0x71) >>> 0, KRUME_BROCKEN)[0]); // prettier-ignore
        const scholle = o.max(auf, broeckel);
        // DIE FUGE IST DUNKEL (A129, bild.jpg: zwischen den Klumpen schwarz): die Verdeckung der schmalen Fuge aus F2 − F1 des Bröckels
        // (Breite 0,4 Zelle ≈ 1,9 mm je Seite, nie unter dem Netz), nicht eine dunklere Albedo — eine Scholle, die über der Fuge liegt, deckt sie
        const fuge = o.mul(o.sub(1, o.glatt(0, Math.max(0.4, (2 * KRUME_GLATT) / bm), o.sub(b2, b1))), o.sub(1, o.glatt(0, 0.0006, o.sub(auf, broeckel)))); // prettier-ignore
        const [kh, kt] = krumeKruemelO(o, x, z, (sh ^ 0x5b) >>> 0);
        return [
            // das RELIEF: Mulden und Buckel über 10–20 cm (Grundwelle 14 cm), die Krume trägt RR 0,85 cm (σ der Höhe), Kluten 5–50 mm (Zobeck & Onstad 1987)
            o.mul(0.055, fbm(7, 0)),
            o.mul(0.0022, fbm(24, 1)),
            o.sub(o.mul(o.mul(KRUME_HUB, o.add(0.45, o.mul(0.55, A[2]))), kappe(a1, a2, 0.66, g)), o.mul(0.14 * g, riss(a1, a2, 0.05, g))),
            scholle,
            fein,
            kh,
            kt,
            fuge,
        ];
    }
    // die Sicht je Stufe (das Mittel, das der Pixel trägt, wenn er sie nicht trägt): Welle, Welle, Aggregat, Scholle, Feines, Krümel
    const KRUME_STUFE_M = Object.freeze([0.2, 0.04, KRUME_KORN, 0.02, KRUME_KORN * 0.34, KRUME_KORN]);
    // der rohe Faktor nah: die Höhlung des Bodens, auf dem Krümel sein Ton (bodenFarbe feinTon · 0,25 auf 0,8 · 1,08, das
    // Mineralkorn 0,24/0,21/0,18 gegen den Humus 0,052/0,042/0,035 · 0,8) — der Krümel liegt frei, seine Höhlung ist 1
    // die Fuge des Bröckels (fu 0 … 1) verdeckt das Licht bis auf 0,2 — eine Verdeckung, keine Albedo: sie liegt hinter dem
    // Mittel der Albedo (der Nerv `krumeHaelt` misst die Albedo allein), der Krümel, der darauf liegt, deckt sie
    const KRUME_FUGE = 0.8;
    function krumeRohO(o, hl, kh, kt) {
        const H = KRUME_RELIEF.hoehlung;
        const boden = o.min(1, o.max(H[2], o.add(H[0], o.mul(H[1], hl))));
        const ton = o.wahl(o.step(0.995, kt), 5.8, o.mul(1.08, o.add(1, o.mul(0.31, o.sub(kt, 0.5)))));
        const auf = o.glatt(0, 0.0003, kh);
        return o.add(boden, o.mul(auf, o.sub(ton, boden)));
    }
    let _krumeMittelMemo = null;
    function krumeMittel() {
        if (_krumeMittelMemo !== null) return _krumeMittelMemo;
        const [a1, a2] = [0.6180339887498949, 0.7548776662466927];
        const probe = (x0, z0) => {
            const G = Array.from({ length: 4096 }, (_, i) => krumeGestaltO(ZAHL, x0 + ((i * a1) % 1) * 3, z0 + ((i * a2) % 1) * 3)); // prettier-ignore
            const mu = [0, 1, 2, 3, 4, 5].map((k) => G.reduce((s, g) => s + g[k], 0) / G.length);
            return { G, mu };
        };
        const rohVon = (G, mu) => G.reduce((s, g) => s + krumeRohO(ZAHL, g[2] - mu[2] + g[3] - mu[3] + g[4] - mu[4], g[5], g[6]) * (1 + KRUME_MULDE * (g[0] - mu[0])), 0) / G.length; // prettier-ignore
        const A = probe(0, 0);
        const roh = rohVon(A.G, A.mu);
        // die Gegenprobe an einem fernen Ort: der nahe Faktor der Fläche dort (roh / (RAU · roh des Gedächtnisses)) — ein Gedächtnis,
        // das nur am Ort seiner Probe stimmt, reißt hier
        const B = probe(173.3, -291.7);
        return (_krumeMittelMemo = Object.freeze({ mu: Object.freeze(A.mu), roh, faktor: rohVon(B.G, A.mu) / (KRUME_RAU * roh) })); // prettier-ignore
    }
    // DER NERV DER KRUME (A129): die raue Erde trägt im Mittel 1/1,3 … 1/1,15 der Albedo der glatten Probe (Cierniewski 2008,
    // Sonnen-Zenit 0–60° … 85°) — O(1) auf dem Gedächtnis `krumeMittel`, das die Fläche ohnehin rechnet; null oder { wert, schwelle }
    const KRUME_BAND = Object.freeze([1 / 1.3, 1 / 1.15]);
    function krumeHaelt(M = krumeMittel()) {
        const w = M.faktor;
        return w >= KRUME_BAND[0] - 0.01 && w <= KRUME_BAND[1] ? null : { wert: w, schwelle: KRUME_BAND };
    }
    function krumeHaeltSelbsttest() {
        const v = [];
        if (krumeHaelt()) v.push(`die Krume trägt ${krumeMittel().faktor.toFixed(3)} außer ${KRUME_BAND.map((b) => b.toFixed(3)).join(" … ")}`);
        if (!krumeHaelt({ faktor: 1 })) v.push("die glatte Probe (1,0) feuert nicht");
        if (!krumeHaelt({ faktor: 0.5 })) v.push("die halbe Albedo feuert nicht");
        return v;
    }
    // DIE NÄHE DER KRUME: ab dieser Weite eines Bildpunkts (m) trägt keine Stufe mehr (sicht = 0, wo m / pxM ≤ 1,5) — dort ist
    // die Fläche ihre Farbe allein, die Gestalt (Zellen, Krümel, Wellen) rechnet nur, wo ein Bildpunkt sie sehen kann
    const KRUME_NAH_PXM = Math.max(...KRUME_STUFE_M) / 1.5;
    function krumeFlaecheO(o, x, z, R, pxM, nah = true) {
        const K = SCHNITT_KORN.krume;
        const H = KRUME_RELIEF.hoehlung;
        const M = krumeMittel();
        const sicht = (m) => o.fest(o.glatt(1.5, 4, o.div(m, pxM)));
        const s0 = o.mul(sicht(K.m[0]), R[0]);
        const s1 = o.mul(sicht(K.m[1]), R[1]);
        // fern (jede Stufe 0): die Höhe 0, der rohe Faktor die Höhlung im Mittel H[0], der Nenner RAU · H[0] — wertgleich zur Nähe dort
        if (!nah) return { faktor: o.mul(o.add(1, o.add(o.mul(K.kontrast[0], s0), o.mul(K.kontrast[1], s1))), 1 / KRUME_RAU), hoehe: 0 }; // prettier-ignore
        const v = KRUME_STUFE_M.map(sicht);
        const G = krumeGestaltO(o, x, z);
        const d = (k) => o.mul(v[k], o.sub(G[k], M.mu[k]));
        // die Höhlung sieht das Umfeld bis 2 cm: Aggregat, Scholle, Feines; die Welle hebt die Fläche, sie höhlt nicht
        const hl = o.fest(o.add(o.add(d(2), d(3)), d(4)));
        const hoehe = o.fest(o.add(o.add(o.add(d(0), d(1)), hl), o.mul(v[5], G[5])));
        // fern trägt der Pixel H[0] (die Höhe im Mittel), nah das gezogene Mittel des rohen Faktors; die Mulde des Reliefs hält
        // das Wasser und den Schatten (KRUME_MULDE), der Rücken trocknet hell
        const roh = o.mul(krumeRohO(o, hl, o.mul(v[5], G[5]), G[6]), o.add(1, o.mul(KRUME_MULDE, d(0))));
        const verdeckt = o.sub(1, o.mul(o.mul(KRUME_FUGE, v[3]), o.mul(G[7], o.sub(1, o.glatt(0, 0.0003, o.mul(v[5], G[5]))))));
        const nenn = o.mul(KRUME_RAU, o.add(H[0], o.mul(M.roh - H[0], v[2])));
        const faktor = o.mul(o.mul(o.add(1, o.add(o.mul(K.kontrast[0], s0), o.mul(K.kontrast[1], s1))), o.div(roh, nenn)), verdeckt);
        return { faktor, hoehe };
    }
    function schnittSteinO(o, x, y, z) {
        const S = SCHNITT_KORN.stein;
        const sh = (FELS_SAAT ^ SCHNITT_KORN.saat) >>> 0;
        // PLATTIG (relief8): das Gitter der Kerne liegt in der Bank des Gesteins (die Heimat: `FELS.einfall`, `FELS.streichen`) und
        // steht quer zu ihr um `plattig` dichter — jede Zelle ist eine Platte zelle × zelle × plattig · zelle; je Stein kippt seine
        // Platte um ± `kipp` (im Gitter, physisch ± kipp · plattig) gegen die Bank, das Mess-Maß der Zelle ist darin rund
        const s = o.add(y, o.mul(FELS_TE, o.add(o.mul(FELS_CS, x), o.mul(FELS_SN, z))));
        const u = o.fest(o.div(x, S.zelle)),
            v = o.fest(o.div(s, S.zelle * S.plattig)),
            w = o.fest(o.div(z, S.zelle));
        const iu = o.fest(o.floor(u)),
            iv = o.fest(o.floor(v)),
            iw = o.fest(o.floor(w));
        // die 27 Zellen um (iu, iv, iw) in EINER Falte (q = 0 … 26: a = ⌊q/9⌋, b = ⌊q/3⌋ mod 3, c = q mod 3, je − 1)
        const [d1, d2, hb, hm] = o.falte(27, [9, 9, 0.5, 1], (q, zs) => {
            const qa = o.floor(o.div(q, 9));
            const qr = o.sub(q, o.mul(9, qa));
            const qb = o.floor(o.div(qr, 3));
            const ci = o.fest(o.add(iu, o.sub(qa, 1))),
                cj = o.fest(o.add(iv, o.sub(qb, 1))),
                ck = o.fest(o.add(iw, o.sub(o.sub(qr, o.mul(3, qb)), 1)));
            const du = o.sub(o.add(ci, o.add(0.15, o.mul(0.7, o.zufall(sh, ci, cj, ck)))), u);
            const dv = o.sub(o.add(cj, o.add(0.15, o.mul(0.7, o.zufall((sh ^ 0x11) >>> 0, ci, cj, ck)))), v);
            const dw = o.sub(o.add(ck, o.add(0.15, o.mul(0.7, o.zufall((sh ^ 0x22) >>> 0, ci, cj, ck)))), w);
            const rg = o.add(S.groesse[0], o.mul(S.groesse[1] - S.groesse[0], o.zufall((sh ^ 0x33) >>> 0, ci, cj, ck)));
            const ka = o.mul(2 * S.kipp, o.sub(o.zufall((sh ^ 0x55) >>> 0, ci, cj, ck), 0.5));
            const kb = o.mul(2 * S.kipp, o.sub(o.zufall((sh ^ 0x66) >>> 0, ci, cj, ck), 0.5));
            const dn = o.add(dv, o.add(o.mul(ka, du), o.mul(kb, dw)));
            const d = o.fest(o.div(o.sqrt(o.add(o.add(o.mul(du, du), o.mul(dn, dn)), o.mul(dw, dw))), rg));
            const c = o.fest(o.step(d, zs[0]));
            const m = o.add(1 - S.mass, o.mul(S.mass, o.zufall((sh ^ 0x77) >>> 0, ci, cj, ck)));
            return [o.min(zs[0], d), o.wahl(c, zs[0], o.min(zs[1], d)), o.wahl(c, o.zufall((sh ^ 0x44) >>> 0, ci, cj, ck), zs[2]), o.wahl(c, m, zs[3])]; // prettier-ignore
        });
        // e: 1 im Kern des Steins, 0 auf der Grenze zweier Zellen — je Stein um sein Maß hm verkleinert (die Fuge wechselt ihre Breite)
        return { e: o.mul(hm, o.div(o.sub(d2, d1), o.add(d2, d1))), hb };
    }
    // die Schwelle auf e, über der ein Anteil `s` der Fläche Stein ist — aus dem Gesetz gezogen (4 096 Punkte im Raum, die Folge
    // R3), als Knoten je 0,1 des Anteils; `schnittSchwelleO` legt sie stückweise linear (ein Code für Vertex und Fragment)
    let _schnittSchwelleMemo = null;
    function schnittSteinSchwelle() {
        if (_schnittSchwelleMemo) return _schnittSchwelleMemo;
        const n = 4096; // Fehler der Schwelle je Knoten ≤ 1 % Anteil (√(p(1−p)/n) ≤ 0,8 %), 17 ms statt 273 ms im Haupt-Faden
        const E = new Float64Array(n);
        const [a1, a2, a3] = [0.8191725133961645, 0.6710436067037893, 0.5497004779019703];
        for (let i = 0; i < n; i++)
            E[i] = schnittSteinO(ZAHL, ((i * a1) % 1) * 7.3, ((i * a2) % 1) * 7.3, ((i * a3) % 1) * 7.3).e;
        E.sort();
        _schnittSchwelleMemo = Object.freeze(Array.from({ length: 11 }, (_, k) => E[Math.min(n - 1, Math.floor(n * (1 - k / 10)))])); // prettier-ignore
        return _schnittSchwelleMemo;
    }
    function schnittSchwelleO(o, s) {
        const Q = schnittSteinSchwelle();
        let v = Q[0];
        for (let k = 0; k < 10; k++) v = o.add(v, o.mul(Q[k + 1] - Q[k], o.clamp01(o.sub(o.mul(s, 10), k))));
        return v;
    }
    // die fünf Proben im Raum-Rauschen (Krume zwei, Gefüge, Wurzel und ihr Lichten) — der Shader liest sie im Graphen und reicht
    // sie in die Funktion (eine Probe im Atlas in einem Rumpf mit Layout erbte die Bindung des ersten Programms, K17-3)
    function schnittRauschO(o, x, y, z) {
        const K = SCHNITT_KORN;
        const W = K.wurzel;
        const [m0, m1, mg] = [K.krume.m[0], K.krume.m[1], K.gefuege.m];
        return [
            o.rausch(o.div(x, m0), o.div(y, m0), o.div(z, m0)),
            o.rausch(o.div(x, m1), o.add(o.div(y, m1), 17.3), o.div(z, m1)),
            o.rausch(o.add(o.div(x, mg), 41.7), o.div(y, mg), o.div(z, mg)),
            o.rausch(o.mul(x, W.fh), o.add(o.mul(y, W.fv), 3.1), o.mul(z, W.fh)),
            o.rausch(o.add(o.mul(x, W.fh * 0.5), 9.7), o.mul(y, W.fv * 0.7), o.mul(z, W.fh * 0.5)),
        ];
    }
    function schnittKornO(o, x, y, z, t, pxM, R) {
        const P = BODEN_PROFIL;
        const K = SCHNITT_KORN;
        const [r0, r1, rg, rw, rl] = R || schnittRauschO(o, x, y, z);
        const sicht = (m) => o.glatt(1.5, 4, o.div(m, pxM));
        const B = bodenSchnittO(o, t, {});
        // der Ah (bis ahM, ± 1,5 cm wie der Stoff) und der Bv (die Erde bis zur Grenze zum Cv)
        const ah = o.fest(o.sub(1, o.glatt(P.ahM - 0.015, P.ahM + 0.015, t)));
        const bv = o.fest(o.mul(o.sub(1, ah), B.erde));
        // KRUME und GEFÜGE: relativ zum Mittel der Erde (Mittel 1)
        const kr0 = o.mul(o.mul(K.krume.kontrast[0], sicht(K.krume.m[0])), r0);
        const kr1 = o.mul(o.mul(K.krume.kontrast[1], sicht(K.krume.m[1])), r1);
        const gf = o.mul(o.mul(K.gefuege.kontrast, sicht(K.gefuege.m)), rg);
        const faktor = o.add(1, o.add(o.mul(ah, o.add(kr0, kr1)), o.mul(o.add(bv, o.mul(B.hell, 0.5)), gf)));
        // WURZELN: die Null-Fläche des gestreckten Raum-Rauschens (|n| ≈ |∇n| · Abstand, |∇n| ≈ 1,6 · Frequenz), gelichtet
        const W = K.wurzel;
        const [n1, n2] = [rw, rl];
        const dick = o.add(W.breite[0], o.mul(W.breite[1] - W.breite[0], o.clamp01(o.add(0.5, o.mul(2, n2)))));
        const abst = o.div(o.abs(n1), 1.6 * W.fh);
        const halb = o.max(o.mul(0.5, dick), o.mul(0.5, pxM));
        const faden = o.mul(o.sub(1, o.glatt(o.mul(0.6, halb), halb, abst)), o.min(1, o.div(dick, pxM)));
        const licht = o.add(o.mul(ah, W.licht[0]), o.mul(bv, W.licht[1])); // die Schwelle des Lichtens: der Ah trägt mehr Wurzeln
        const wurzel = o.mul(faden, o.mul(o.add(ah, bv), o.glatt(licht, o.add(licht, 0.08), o.add(0.5, n2))));
        // SKELETT: der Stein deckt, wo e über der Schwelle seines Anteils liegt (der Saum weich über `saum`)
        const St = schnittSteinO(o, x, y, z);
        const k = o.fest(schnittSchwelleO(o, B.skelett));
        const stein = o.mul(o.step(0.001, B.skelett), o.glatt(o.sub(k, K.stein.saum * 0.5), o.add(k, K.stein.saum * 0.5), St.e));
        // die FUGE (relief8): die Feinerde dicht am Stein liegt im Schatten seiner Kante (der Stein steht aus der Wand, die Erde
        // bröckelt zurück) — über `spalt` vor seiner Grenze um bis `tiefe` dunkler
        const fuge = o.mul(o.mul(o.step(0.001, B.skelett), o.sub(1, stein)), o.glatt(o.sub(k, K.stein.spalt), o.sub(k, K.stein.saum * 0.5), St.e)); // prettier-ignore
        const rel = o.clamp01(o.div(o.sub(St.e, k), o.max(o.sub(1, k), 0.05)));
        const ton = o.mul(o.add(1, o.mul(K.stein.kontrast, o.sub(o.mul(2, St.hb), 1))), o.sub(1, o.mul(K.stein.kuppe, o.mul(o.sub(1, rel), o.sub(1, rel))))); // prettier-ignore
        // der Stein, den der Pixel nicht trägt: sein Anteil als Mittel (die dünnste Platte, die Zelle × plattig × groesse[0], 1,1 cm)
        const ss = sicht(K.stein.zelle * K.stein.plattig * K.stein.groesse[0]);
        return {
            faktor: o.mul(faktor, o.sub(1, o.mul(K.stein.tiefe, o.mul(ss, fuge)))),
            stein: o.add(o.mul(ss, stein), o.mul(o.sub(1, ss), B.skelett)),
            ton: o.add(o.mul(ss, ton), o.mul(o.sub(1, ss), schnittTonMittel())),
            wurzel,
            skelett: B.skelett,
            erde: B.erde,
            hell: B.hell,
            fels: B.fels,
        };
    }
    // das Mittel des Tons über die Fläche der Steine (aus dem Gesetz gezogen) — der Stoff rechnet das Mittel des Cv damit
    let _schnittTonMemo = 0;
    function schnittTonMittel() {
        if (_schnittTonMemo) return _schnittTonMemo;
        const K = SCHNITT_KORN.stein;
        const Q = schnittSteinSchwelle();
        let [m, n] = [0, 0];
        for (let i = 0; i < 4096; i++) {
            const St = schnittSteinO(ZAHL, ((i * 0.8191725) % 1) * 5.1, ((i * 0.6710436) % 1) * 5.1, ((i * 0.5497005) % 1) * 5.1);
            if (!(St.e > Q[5])) continue;
            const rel = Math.min(1, (St.e - Q[5]) / Math.max(1 - Q[5], 0.05));
            m += (1 + K.kontrast * (2 * St.hb - 1)) * (1 - K.kuppe * (1 - rel) * (1 - rel));
            n++;
        }
        _schnittTonMemo = n ? m / n : 1;
        return _schnittTonMemo;
    }
    // DIE FARBE DES SCHNITTS AUS DEM KORN (relief7): aus der Farbe der Ecke C (`anschnittEcke`: Erde · (erde + hell · cvHell) +
    // Fels · fels) die Matrix der Erde (E je Anteil Feinerde) und der Fels (nach ihm gelöst, unter 5 % Fels sein Mittel FM); die Erde
    // trägt Krume, Gefüge und Wurzeln (`faktor`, `wurzel`), die Steine des Skeletts zeigen den Fels mit ihrem Ton, der Rest des Fels
    // (im R) den Fels. EIN Rechenwerk: das Fragment (`_schnittKorn`, TSL) und die Wand im Studio (`schnittWand`, Zahl) rechnen hier.
    // → [r, g, b] (linear)
    function schnittFarbeO(o, k, C, E, FM) {
        const P = BODEN_PROFIL;
        const W = SCHNITT_KORN.wurzel;
        const fe = o.fest(o.add(k.erde, o.mul(k.hell, P.cvHell)));
        const q = o.fest(o.div(fe, o.max(o.add(k.erde, k.hell), 1e-3)));
        const fw = o.fest(o.glatt(0.02, 0.08, k.fels));
        const fd = o.fest(o.max(k.fels, 0.05));
        const rest = o.fest(o.max(o.sub(k.fels, k.skelett), 0));
        const erdeW = o.fest(o.max(o.sub(o.sub(1, rest), k.stein), 0));
        const ef = o.fest(o.add(o.mul(k.faktor, o.sub(1, k.wurzel)), o.mul(1 + W.hell, k.wurzel)));
        const steinW = o.fest(o.mul(k.stein, o.div(k.ton, schnittTonMittel())));
        // der Stein des Cv ist VERWITTERT (relief8): seine Farbe liegt um `verwittert` (oben → unten) bei der Matrix — die Rinde aus
        // Eisenoxid, die ihn umhüllt; tief, wo das Skelett dicht wird, zeigt er mehr vom Fels
        const V = SCHNITT_KORN.stein.verwittert;
        const [s0, s1] = P.skelett;
        const wv = o.fest(o.add(V[0], o.mul(V[1] - V[0], o.clamp01(o.div(o.sub(k.skelett, s0), s1 - s0)))));
        return [0, 1, 2].map((c) => {
            const fRec = o.max(o.div(o.sub(C[c], o.mul(E[c], fe)), fd), 0);
            const F = o.add(FM[c], o.mul(o.sub(fRec, FM[c]), fw));
            const Em = o.mul(E[c], q);
            const Fs = o.add(F, o.mul(wv, o.sub(Em, F)));
            return o.add(o.add(o.mul(o.mul(Em, ef), erdeW), o.mul(F, rest)), o.mul(Fs, steinW));
        });
    }
    // DIE FARBE DER ECKE IM SCHNITT bei der Tiefe t (der Vertex der Welt, `editAnschnitt`): der Bv bis zur Grenze, der helle Cv, der
    // Fels des Orts im R (`felsFarbe` an der Normale der Wand). E: die Erde am Anschnitt, km: das Klima des Mooses, G: die Geologie.
    function anschnittEcke(B, E, km, G, x, y, z, nx, ny, nz, t, fuss, out) {
        const sch = bodenSchnitt(t > 0 ? t : 0, _schnittAus);
        const e = sch.erde + sch.hell * BODEN_PROFIL.cvHell;
        let [r0, g0, b0] = [E[0] * e, E[1] * e, E[2] * e];
        if (sch.fels > 0) {
            felsFarbe(B, x, y, z, nx, ny, nz, 0, 1, 0, fuss, _eckeFels, km, G);
            r0 += _eckeFels[0] * sch.fels;
            g0 += _eckeFels[1] * sch.fels;
            b0 += _eckeFels[2] * sch.fels;
        }
        out[0] = r0;
        out[1] = g0;
        out[2] = b0;
        return out;
    }
    const _eckeFels = [0, 0, 0];
    // DIE WAND DES SCHNITTS IN ZAHLEN (relief7, das Werk im Studio): die Farbe am Punkt (x, y, z) der Wand mit der Normale n bei der
    // Tiefe t, gesehen mit `pxM` Metern je Pixel — die Ecke, das Korn, die Farbe des Korns und der Ah (der Bv durch seinen Unterboden-
    // Faktor, `ERDE_KLIMA.unterboden`, wie `_bodenStufenKnoten`). Dieselben Funktionen wie Vertex und Fragment der Welt; ohne Lage
    // mit Erbgut die Geologie der Heimat. → out [r, g, b] linear
    function schnittWand(L, B, x, y, z, nx, ny, nz, t, pxM, fuss, out) {
        const E = anschnittErde(B, L);
        const G = L.erbgut ? felsGeologie(L) : FELS_GEO_HEIMAT;
        const C = anschnittEcke(B, E, moosKlima(L), G, x, y, z, nx, ny, nz, t, fuss, [0, 0, 0]);
        const k = schnittKornO(ZAHL, x, y, z, t, pxM);
        const c = schnittFarbeO(ZAHL, k, C, E, felsMittel(B));
        const P = BODEN_PROFIL;
        const ub = ERDE_KLIMA.unterboden;
        const ah = 1 - glatt(P.ahM - 0.015, P.ahM + 0.015, t);
        for (let j = 0; j < 3; j++) out[j] = c[j] * (1 + (1 / ub[j] - 1) * ah);
        return out;
    }
    // DIE MASCHE AM ERDBAU (relief6, Markt Daetert −139,5/−204: um die Grube r 3,5 lag ein Ring ohne Decke 1,3 m im Mittel, 1,9 m
    // höchstens, sein Rand ein Vieleck aus den Maschen des Netzes; die Wand trug die Horizonte des Profils auf Dreiecken von 1,8 ×
    // 3,5 m): das Netz der Nähe (Surface Nets mit dem Punkt des QEF, Ju et al. 2002, dann Laplace-geglättet) legt seine Ecke ins
    // Mittel einer Zelle von 1,8 m — die Kehle (1 m) und die Kante (0,5 m) eines Edits trägt es 0,1–0,2 m unter dem Gesetz, und die
    // Decke öffnet auf der Schräge des Netzes. Hier wird die Masche, wo ein Edit die Fläche ändert, je Kante geteilt (die Kante,
    // nie das Dreieck, entscheidet: zwei Dreiecke und zwei Chunks an derselben Kante teilen sie gleich, kein T-Stoß; das Dreieck
    // mit 1, 2 oder 3 geteilten Kanten zerfällt in 2, 3 oder 4 — die Rot-Grün-Teilung, Bank, Sherman & Weiser 1983), bis keine
    // Kante im Bereich länger als `step / teil` ist (Nähe 0,45 m), und jede Ecke im Bereich geht entlang des Gradienten der Dichte
    // auf die Fläche des Gesetzes mit den Edits (Newton, `projektion` Schritte) — dieselbe Dichte wie das Gitter (`mitEdits` über
    // Fläche − y, die Fläche bilinear auf dem Gitter `step / 2` der Lage, ohne Höhle: die liegt ≥ 16 m unter dem Boden), ihre
    // Normale ist die der Dichte dort. Danach teilen die Grenzen des Profils (`BODEN_PROFIL`, Breite der Grenzen nach FAO 2006,
    // Tab. 24: Bv/Cv „gradual" 5–15 cm → ±5 cm, Cv/R „clear" 2–5 cm → ±2 cm) jede Kante, die sie kreuzen: die Farbe je Ecke ist
    // stückweise linear in der Tiefe, und mit einer Ecke an jedem Knick zeichnet die Wand sie genau (Transvoxel, Lengyel 2010, löst
    // dieselbe Naht zwischen Stufen 2 : 1; hier liegt die feine Masche nur am Edit, Kosten an der Änderung, nie an der Welt).
    // Außen läuft die Projektion über eine Zelle aus (Gewicht `w`), der Rest des Netzes bleibt byte-gleich. Ohne Graben oder
    // Füllen im Kasten null. P, I, Z (Dreieck → Zelle der Höhle) werden erweitert. → { ecken: Int32Array, normalen: Float32Array }
    // (die Ecken mit ganzem Gewicht und ihre Normale) oder null.
    const EDIT_MASCHE = Object.freeze({
        teil: 4,
        teilWand: 2,
        runden: 4,
        projektion: 5,
        randM: 0.75,
        konturen: Object.freeze([
            BODEN_PROFIL.bvM - BODEN_PROFIL.grenzeBvCv,
            BODEN_PROFIL.bvM + BODEN_PROFIL.grenzeBvCv,
            BODEN_PROFIL.cvM - BODEN_PROFIL.grenzeCvR,
            BODEN_PROFIL.cvM + BODEN_PROFIL.grenzeCvR,
        ]),
    });
    function editVerfeinern(L, P, I, Z, edits, step) {
        // die Edits, die die Fläche ändern: Graben und Füllen, deren Höhe mit allen Edits (`editHoehe`, Setz-Reihenfolge) in der
        // Mitte, auf halbem Radius oder auf der Kehle um mehr als die Decke (`deckeM[0]`) neben dem Gesetz liegt — die Grube, die
        // ein späteres Ebnen schloss, kostet keine Masche
        const E = [];
        for (let e = 0; edits && e < edits.length; e++) {
            const ed = edits[e];
            if (!ed || !(ed.r > 0) || ed.mode === "ebne") continue;
            let aendert = false;
            for (let s = 0; s < 17 && !aendert; s++) {
                const rho = s === 0 ? 0 : s <= 8 ? ed.r * 0.5 : ed.r + EDIT_FORM.rundM * 0.5;
                const w = (s * Math.PI) / 4;
                const [x, z] = [ed.x + rho * Math.cos(w), ed.z + rho * Math.sin(w)];
                const h = bodenY(L, x, z, hoehe(L, x, z, true), null, null);
                aendert = Math.abs(editHoehe(h, x, z, edits) - h) > BODEN_PROFIL.deckeM[0];
            }
            if (aendert) E.push(ed);
        }
        if (!E.length || !(I.length >= 3) || !(step > 0)) return null;
        const M = EDIT_MASCHE;
        const k = EDIT_FORM.rundM;
        const ziel = step / M.teil;
        const zielWand = step / M.teilWand;
        // die Fläche des Gesetzes bilinear auf dem Gitter der Lage (Knoten in Welt-Vielfachen von gs: zwei Chunks lesen dieselben)
        const gs = step / 2;
        const knoten = new Map();
        const kn = (i, j) => {
            const key = i * 1048576 + j;
            let h = knoten.get(key);
            if (h === undefined) {
                h = bodenY(L, i * gs, j * gs, hoehe(L, i * gs, j * gs, true), null, null);
                knoten.set(key, h);
            }
            return h;
        };
        const flaeche = (x, z) => {
            const u = x / gs,
                v = z / gs;
            const i = Math.floor(u),
                j = Math.floor(v);
            const fu = u - i,
                fv = v - j;
            const a = kn(i, j) + (kn(i + 1, j) - kn(i, j)) * fu;
            const b = kn(i, j + 1) + (kn(i + 1, j + 1) - kn(i, j + 1)) * fu;
            return a + (b - a) * fv;
        };
        const D = (x, y, z) => mitEdits(flaeche(x, z) - y, x, y, z, edits);
        // das Gewicht eines Orts: 1 in der Säule eines Edits samt Kehle und `randM`, über eine Zelle aus, 0 jenseits
        const gewicht = (x, y, z) => {
            let w = 0;
            for (const ed of E) {
                const rho = Math.hypot(x - ed.x, z - ed.z);
                const a = ed.r + k + M.randM;
                const hy = Math.abs(y - ed.y) - (ed.r + k + M.randM);
                const g = (rho <= a ? 1 : rho >= a + step ? 0 : 1 - (rho - a) / step) * (hy <= 0 ? 1 : hy >= step ? 0 : 1 - hy / step); // prettier-ignore
                if (g > w) w = g;
            }
            return w;
        };
        // im Band des Rands (Kehle und Kante oben, bis `rundM` + `kanteM` unter dem Gesetz), wo die Fläche knickt — die Wand
        // darunter, die ebene Sohle und die Fläche bleiben gröber
        const imRand = (x, y, z) => {
            const t = flaeche(x, z) - y;
            if (!(t > -k - EDIT_FORM.kanteM && t < k + EDIT_FORM.kanteM)) return false;
            for (const ed of E) {
                const rho = Math.hypot(x - ed.x, z - ed.z);
                if (rho > ed.r - 2 * EDIT_FORM.kanteM && rho < ed.r + k + 0.5 && Math.abs(y - ed.y) < ed.r + k + 0.5) return true;
            }
            return false;
        };
        const tief = (x, y, z) => flaeche(x, z) - y;
        const nrm = [];
        const projiziere = (x0, y0, z0, out) => {
            let [x, y, z] = [x0, y0, z0];
            const h = 0.01;
            let gx = 0,
                gy = 0,
                gz = 0;
            // Newton mit Vorwärts-Differenzen (4 Dichten je Schritt); der Gradient des letzten Schritts ist die Normale
            for (let it = 0; it < M.projektion; it++) {
                const d = D(x, y, z);
                if (it > 0 && Math.abs(d) < 1e-4) break;
                gx = (D(x + h, y, z) - d) / h;
                gy = (D(x, y + h, z) - d) / h;
                gz = (D(x, y, z + h) - d) / h;
                const g2 = gx * gx + gy * gy + gz * gz;
                if (!(g2 > 1e-8) || Math.abs(d) < 1e-4) break;
                x -= (d * gx) / g2;
                y -= (d * gy) / g2;
                z -= (d * gz) / g2;
            }
            const weg = Math.hypot(x - x0, y - y0, z - z0);
            if (!(weg <= step * 0.75)) return false;
            const gl = Math.hypot(gx, gy, gz) || 1;
            [out[0], out[1], out[2], out[3], out[4], out[5]] = [x, y, z, -gx / gl, -gy / gl, -gz / gl];
            return true;
        };
        const q = [0, 0, 0, 0, 0, 0];
        // die Ecken des Netzes im Bereich auf die Fläche (mit ihrem Gewicht)
        // das Gewicht je Ecke (am Ort ihrer Geburt): eine Kante, deren Ecken beide außerhalb liegen, teilt sich nie — das Dreieck
        // ohne Ecke im Bereich geht unberührt durch jede Runde
        const n0 = P.length / 3;
        const wv = new Array(n0);
        for (let i = 0; i < n0; i++) {
            const w = (wv[i] = gewicht(P[3 * i], P[3 * i + 1], P[3 * i + 2]));
            if (!(w > 0) || !projiziere(P[3 * i], P[3 * i + 1], P[3 * i + 2], q)) continue;
            P[3 * i] += (q[0] - P[3 * i]) * w;
            P[3 * i + 1] += (q[1] - P[3 * i + 1]) * w;
            P[3 * i + 2] += (q[2] - P[3 * i + 2]) * w;
            if (w >= 1) nrm.push(i, q[3], q[4], q[5]);
        }
        let neu = 0;
        // EINE Runde: `teile(a, b)` gibt den Ort der neuen Ecke auf der Kante (a, b) zurück oder null; jede Kante entscheidet einmal
        const runde = (teile) => {
            const mitte = new Map();
            const eck = (a, b) => {
                const key = a < b ? a * 4194304 + b : b * 4194304 + a;
                let m = mitte.get(key);
                if (m === undefined) {
                    const p = a < b ? teile(a, b) : teile(b, a);
                    m = -1;
                    if (p) {
                        m = P.length / 3;
                        P.push(p[0], p[1], p[2]);
                        wv.push(gewicht(p[0], p[1], p[2]));
                        if (p[6] >= 1) nrm.push(m, p[3], p[4], p[5]);
                    }
                    mitte.set(key, m);
                }
                return m;
            };
            const I2 = [];
            const Z2 = Z ? [] : null;
            let geteilt = 0;
            const drei = (a, b, c, z) => {
                I2.push(a, b, c);
                if (Z2) Z2.push(z);
            };
            const len = (a, b) => Math.hypot(P[3 * a] - P[3 * b], P[3 * a + 1] - P[3 * b + 1], P[3 * a + 2] - P[3 * b + 2]);
            for (let t = 0; t < I.length; t += 3) {
                const zt = Z ? Z[t / 3] : 0;
                if (!(wv[I[t]] > 0) && !(wv[I[t + 1]] > 0) && !(wv[I[t + 2]] > 0)) {
                    drei(I[t], I[t + 1], I[t + 2], zt);
                    continue;
                }
                const v = [I[t], I[t + 1], I[t + 2]];
                const m = [eck(v[0], v[1]), eck(v[1], v[2]), eck(v[2], v[0])];
                const s = (m[0] >= 0 ? 1 : 0) + (m[1] >= 0 ? 1 : 0) + (m[2] >= 0 ? 1 : 0);
                if (s === 0) {
                    drei(v[0], v[1], v[2], zt);
                    continue;
                }
                geteilt++;
                if (s === 3) {
                    drei(v[0], m[0], m[2], zt);
                    drei(m[0], v[1], m[1], zt);
                    drei(m[2], m[1], v[2], zt);
                    drei(m[0], m[1], m[2], zt);
                    continue;
                }
                // gedreht, sodass die erste geteilte Kante (a, b) ist und — bei zweien — die zweite (b, c)
                let r0 = 0;
                if (s === 1) r0 = m[0] >= 0 ? 0 : m[1] >= 0 ? 1 : 2;
                else r0 = m[2] < 0 ? 0 : m[0] < 0 ? 1 : 2;
                const [a, b, c] = [v[r0], v[(r0 + 1) % 3], v[(r0 + 2) % 3]];
                const [mab, mbc] = [m[r0], m[(r0 + 1) % 3]];
                if (s === 1) {
                    drei(a, mab, c, zt);
                    drei(mab, b, c, zt);
                } else {
                    drei(mab, b, mbc, zt);
                    if (len(a, mbc) <= len(mab, c)) {
                        drei(a, mab, mbc, zt);
                        drei(a, mbc, c, zt);
                    } else {
                        drei(a, mab, c, zt);
                        drei(mab, mbc, c, zt);
                    }
                }
            }
            I.length = 0;
            for (let i = 0; i < I2.length; i++) I.push(I2[i]);
            if (Z) {
                Z.length = 0;
                for (let i = 0; i < Z2.length; i++) Z.push(Z2[i]);
            }
            return geteilt;
        };
        const neuOrt = (x, y, z) => {
            const w = gewicht(x, y, z);
            if (!(w > 0)) return null;
            if (!projiziere(x, y, z, q)) return [x, y, z, 0, 1, 0, 0];
            return [x + (q[0] - x) * w, y + (q[1] - y) * w, z + (q[2] - z) * w, q[3], q[4], q[5], w];
        };
        // die Tiefe je Ecke, gemerkt (eine Ecke ruht nach ihrer Geburt), gelesen nur im Bereich — die Fläche jenseits fragt das
        // Gesetz nicht
        const tv = [];
        const tiefE = (i) => {
            let t = tv[i];
            if (t === undefined) tv[i] = t = tief(P[3 * i], P[3 * i + 1], P[3 * i + 2]);
            return t;
        };
        // die Teilung nach der Länge: im Bereich, wo die Kante in der Tiefe unter dem Gesetz wechselt (die Wand) oder im Band des
        // Rands — der Hang daneben liegt auf dem Gesetz und bleibt grob
        for (let r = 0; r < M.runden; r++) {
            const g = runde((a, b) => {
                if (!(wv[a] > 0) && !(wv[b] > 0)) return null;
                const [ax, ay, az, bx, by, bz] = [P[3 * a], P[3 * a + 1], P[3 * a + 2], P[3 * b], P[3 * b + 1], P[3 * b + 2]];
                const l = Math.hypot(ax - bx, ay - by, az - bz);
                if (!(l > ziel * 1.25)) return null;
                const [mx, my, mz] = [(ax + bx) / 2, (ay + by) / 2, (az + bz) / 2];
                if (!(gewicht(mx, my, mz) > 0)) return null;
                if (!(imRand(mx, my, mz) || (l > zielWand * 1.25 && Math.abs(tiefE(a) - tiefE(b)) > 0.02))) return null;
                return neuOrt(mx, my, mz);
            });
            neu += g;
            if (!g) break;
        }
        // die Grenzen des Profils: eine Ecke, wo die Tiefe einer Kante eine Grenze kreuzt
        for (const c of M.konturen) {
            neu += runde((a, b) => {
                if (!(wv[a] >= 1) && !(wv[b] >= 1)) return null;
                const [ax, ay, az, bx, by, bz] = [P[3 * a], P[3 * a + 1], P[3 * a + 2], P[3 * b], P[3 * b + 1], P[3 * b + 2]];
                const [ta, tb] = [tiefE(a), tiefE(b)];
                if (!((ta - c) * (tb - c) < 0) || Math.abs(ta - c) < 0.01 || Math.abs(tb - c) < 0.01) return null;
                const s = (c - ta) / (tb - ta);
                const [x, y, z] = [ax + (bx - ax) * s, ay + (by - ay) * s, az + (bz - az) * s];
                if (!(gewicht(x, y, z) >= 1)) return null;
                return neuOrt(x, y, z);
            });
        }
        if (!nrm.length && !neu) return null;
        const ecken = new Int32Array(nrm.length / 4);
        const normalen = new Float32Array((nrm.length / 4) * 3);
        for (let i = 0; i < ecken.length; i++) {
            ecken[i] = nrm[4 * i];
            [normalen[3 * i], normalen[3 * i + 1], normalen[3 * i + 2]] = [nrm[4 * i + 1], nrm[4 * i + 2], nrm[4 * i + 3]];
        }
        return { ecken, normalen, neu };
    }
    // Ohne Edit am Netz null (byte-gleich). C wird gemischt, S (der Schutt je Vertex, wahlweise) ist im Schnitt 0 (das Skelett liest der Stoff je Fragment, `schnittKorn`) —
    // Profils; → K (Float32Array(n): die Tiefe min(1, t/codeM), 0 auf der Decke) oder null.
    const _schnittAus = { erde: 1, hell: 0, fels: 0, skelett: 0 };
    function editAnschnitt(L, B, o, P, N, C, n, edits, S) {
        if (!edits || !edits.length || !(n > 0)) return null;
        const U = new Float32Array(n);
        const BP = BODEN_PROFIL;
        const a = BP.deckeM[0];
        const rand = EDIT_FORM.rundM;
        let E = null,
            km = null,
            G = null,
            jede = 0;
        const t = [0, 0, 0];
        for (let i = 0; i < n; i++) {
            const x = P[3 * i],
                y = P[3 * i + 1],
                z = P[3 * i + 2];
            let nah = null;
            for (let e = 0; e < edits.length && !nah; e++) {
                const ed = edits[e];
                if (ed && ed.r > 0 && (x - ed.x) ** 2 + (z - ed.z) ** 2 < (ed.r + rand) ** 2) nah = ed;
            }
            if (!nah) continue;
            const g = bodenY(L, x, z, hoehe(L, x, z, true), null, null);
            const tief = g - y;
            // ein Vertex auf der Fläche ist Rand nur, wo eine Masche (1,8 m) zum Edit hin das Feld neben dem Gesetz liegt — nach dem
            // Ebnen trägt die Fläche wieder ihre Farbe
            if (!(Math.abs(tief) > a)) {
                const [dx, dz] = [nah.x - x, nah.z - z];
                const s = Math.min(1, 1.8 / (Math.hypot(dx, dz) || 1));
                if (!(Math.abs(g - editHoehe(g, x + dx * s, z + dz * s, edits)) > a)) continue;
            }
            // DER RAND TRÄGT DEN BV (relief5, Markt −54/−184): auch der Vertex auf der Fläche in der Reichweite (r + `rundM`) trägt
            // die Farbe des Profils, nie die der Fläche — das Dreieck über die Kante (1,8 m) mischt seine Ecken linear, und mit dem
            // Grün der Fläche am Rand lag bis hier ein grünes Band über Ah und Bv der Wand (bei 0,12 m Tiefe 84 % Fläche). Auf der
            // Fläche zeigt die Decke (Tiefe 0 in der Mulde) weiter Belag und Narbe; wo keiner liegt, sieht man den Aushub-Ring.
            // die Tiefe, die reist: im Schnitt t, in der Aufschüttung höchstens bis in den Bv (sie ist Unterboden)
            const tc = tief > 0 ? tief : Math.min(-tief, BP.bvM - 0.02);
            // der Rand auf der Fläche reist als eine Stufe (3,1 cm < Decke): der Stoff erkennt ihn als Decke im Rand (`randDecke`)
            U[i] = Math.abs(tief) > a ? (tc < BP.codeM ? tc / BP.codeM : 1) : 1 / 127;
            jede++;
            if (!E) [E, km, G] = [anschnittErde(B, L), moosKlima(L), felsGeologie(L)];
            // der Stoff am Vertex (`bodenSchnitt`): der Bv bis zur Grenze (das Ah schneidet der Stoff je Fragment), der helle,
            // steinige Cv, der Fels des Orts im R; das Skelett reist im Schutt (S) — die Masche trägt eine Ecke an jedem Knick
            anschnittEcke(B, E, km, G, x, y, z, N[3 * i], N[3 * i + 1], N[3 * i + 2], tief, o.fuss, t);
            [C[3 * i], C[3 * i + 1], C[3 * i + 2]] = t;
            // der Schnitt trägt keinen Hang-Schutt: sein Skelett ist ein Körper im Raum (`schnittKorn`, der Stoff liest es je Fragment
            // aus der Tiefe) — bis relief7 reiste es hier im Schutt, und das Korn des Hangs stand als Säulen in der Wand
            if (S) S[i] = 0;
        }
        return jede ? U : null;
    }
    // KEIN MOOS AUF DER SOHLE (omen-b 4.12., der Bach ist Gras): das Moos der Erde ist eine Landpflanze — unter der Mittelwasser-Linie
    // wurzelt keine (Ellenberg & Leuschner 2010, `flussSohle`); wo der Fluss den Grund trägt, deckt sein Korn ihn, nie das Moos. → der
    // Anteil, den das Moos am Punkt behält: 1 − Kronen-Blende × Sohle (dasselbe Gewicht wie das Korn der Sohle in `_bodenFarbeAt`).
    // Bis hier deckte das Moos die nasseste Erde am dichtesten — das Bett des Bachs an der Mühle von Fresnid lag grün unter dem Spiegel.
    const _moosSohleAus = { see: 0, fluss: null, ufer: 0 };
    function moosUeberSohle(L, x, y, z) {
        _moosSohleAus.fluss = null;
        _moosSohleAus.ufer = 0;
        uferSpiegel(L, x, z, _moosSohleAus);
        if (_moosSohleAus.fluss === null || !(_moosSohleAus.ufer > 0)) return 1;
        return 1 - _moosSohleAus.ufer * flussSohle(y - _moosSohleAus.fluss);
    }
    // Das Moos der Erde eines Netzes (aus `felsStoff`): C ← Moos nach `moosDeckung` je Vertex unter dem Himmel (H ≥ 1). Die Feuchte
    // liest `feuchte(x, z, y)` auf dem Gitter über den Vertices (höchstens `MOOS.gitterMax`² Rufe), bilinear. → die Zahl der Vertices
    // mit Moos; `MW[i]` ← das Gewicht wm des Teppichs je Vertex (der Kanal `aMoos`, B15: die Wiese des Stoffs liest Grün × (1 − Moos)).
    function moosErde(L, P, N, H, C, n, feuchte, km, fuss, MW) {
        let x0 = Infinity,
            x1 = -Infinity,
            z0 = Infinity,
            z1 = -Infinity;
        for (let i = 0; i < n; i++) {
            if ((H && H[i] < 1) || !(N[3 * i + 1] > 0.15)) continue;
            const x = P[3 * i],
                z = P[3 * i + 2];
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (z < z0) z0 = z;
            if (z > z1) z1 = z;
        }
        if (!(x1 >= x0)) return 0;
        const nx = Math.min(MOOS.gitterMax, Math.max(2, Math.ceil((x1 - x0) / MOOS.gitter) + 1));
        const nz = Math.min(MOOS.gitterMax, Math.max(2, Math.ceil((z1 - z0) / MOOS.gitter) + 1));
        const dx = (x1 - x0) / (nx - 1) || 1;
        const dz = (z1 - z0) / (nz - 1) || 1;
        const F = new Float32Array(nx * nz);
        for (let j = 0; j < nz; j++)
            for (let i = 0; i < nx; i++) {
                const gx = x0 + i * dx,
                    gz = z0 + j * dz;
                const f = feuchte(gx, gz, hoehe(L, gx, gz, false));
                F[j * nx + i] = f > 0 ? f : 0;
            }
        const tm = traegt(MOOS.lambda, fuss);
        const M = [0, 0, 0];
        let zahl = 0;
        for (let i = 0; i < n; i++) {
            const ny = N[3 * i + 1];
            if ((H && H[i] < 1) || !(ny > 0.15)) continue;
            let u = (P[3 * i] - x0) / dx,
                v = (P[3 * i + 2] - z0) / dz;
            u = u < 0 ? 0 : u > nx - 1 ? nx - 1 : u;
            v = v < 0 ? 0 : v > nz - 1 ? nz - 1 : v;
            const iu = Math.min(nx - 2, Math.floor(u)),
                iv = Math.min(nz - 2, Math.floor(v));
            const fu = u - iu,
                fv = v - iv;
            const a = F[iv * nx + iu] + (F[iv * nx + iu + 1] - F[iv * nx + iu]) * fu;
            const b = F[(iv + 1) * nx + iu] + (F[(iv + 1) * nx + iu + 1] - F[(iv + 1) * nx + iu]) * fu;
            const md = moosDeckung(a + (b - a) * fv, km, -N[3 * i + 2], ny);
            if (!(md > 0)) continue;
            const D = FELS.moosDeckung * md;
            const wm =
                moosTeppich(P[3 * i], P[3 * i + 1], P[3 * i + 2], tm, MOOS.lambda, D) *
                moosUeberSohle(L, P[3 * i], P[3 * i + 1], P[3 * i + 2]);
            if (!(wm > 0)) continue;
            if (MW) MW[i] = wm > 1 ? 1 : wm;
            moosPolsterFarbe(P[3 * i], P[3 * i + 1], P[3 * i + 2], tm, MOOS.lambda, D, M);
            C[3 * i] += (M[0] - C[3 * i]) * wm;
            C[3 * i + 1] += (M[1] - C[3 * i + 1]) * wm;
            C[3 * i + 2] += (M[2] - C[3 * i + 2]) * wm;
            zahl++;
        }
        return zahl;
    }
    // DER SCHUTT AM STEILEN (karte2.planet.relief.boden#1): wo der Hang die Erde nicht mehr hält, liegt der Schutt frei — unter
    // 30° ist der Fels kaum entblößt, darüber steigt der entblößte Anteil steil mit der Neigung, und Schutt-Keile im Schüttwinkel
    // halten die häufigste Neigung nahe 37° (DiBiase, Heimsath & Whipple 2012, ESPL 37:855, der Index der Entblößung geeicht an
    // Panorama-Fotos von 500 km² LiDAR der San Gabriel Mountains; der Schüttwinkel des Gerölls 35 … 40°, Statham 1976). Der
    // Anteil `hangSchuttAnteil(st)` der Fläche bei der Steile st (1 − ny) ist 0 bis `ab`° und 1 ab `voll`°, dazwischen glatt;
    // jenseits von 35° trägt ihn der Fels (`felsFrei`). Er liegt in FLECKEN, nie als grauer Schleier: `hangSchutt(x, z, st)`
    // ist 1, wo das Rauschen der Kante `lambda` m unter seinem Quantil des Anteils liegt (das Quantil aus der Verteilung des
    // Rauschens selbst, beim Laden aus `HANG_SCHUTT.proben` Proben gezogen) — das Mittel der Flecken IST der Anteil.
    const HANG_SCHUTT = Object.freeze({ ab: 30, voll: 50, lambda: 9, oktave: 0.35, rand: 0.03, proben: 4096 });
    const HANG_SCHUTT_ST = Object.freeze([
        1 - Math.cos((HANG_SCHUTT.ab * Math.PI) / 180),
        1 - Math.cos((HANG_SCHUTT.voll * Math.PI) / 180),
    ]);
    const HANG_SCHUTT_SAAT = saatHash("hang-schutt");
    function hangSchuttRausch(x, z) {
        const l = HANG_SCHUTT.lambda,
            l2 = l / 2.7;
        return (
            (1 - HANG_SCHUTT.oktave) * wert3(x / l, 0.5, z / l, HANG_SCHUTT_SAAT) +
            HANG_SCHUTT.oktave * wert3(x / l2, 7.5, z / l2, HANG_SCHUTT_SAAT ^ 0x2f)
        );
    }
    const HANG_SCHUTT_Q = (() => {
        const v = new Float64Array(HANG_SCHUTT.proben);
        for (let i = 0; i < v.length; i++)
            v[i] = hangSchuttRausch(
                zufall(HANG_SCHUTT_SAAT, i, 1, 0) * 4096 - 2048,
                zufall(HANG_SCHUTT_SAAT, i, 2, 0) * 4096 - 2048
            );
        v.sort();
        const Q = new Float64Array(65);
        for (let k = 0; k <= 64; k++) Q[k] = v[Math.round((k / 64) * (v.length - 1))];
        return Q;
    })();
    function hangSchuttAnteil(st) {
        return glatt(HANG_SCHUTT_ST[0], HANG_SCHUTT_ST[1], st);
    }
    function hangSchutt(x, z, st) {
        if (!(st > HANG_SCHUTT_ST[0])) return 0;
        const p = hangSchuttAnteil(st);
        if (p >= 1) return 1;
        const u = p * 64,
            k = Math.min(63, Math.floor(u));
        const q = HANG_SCHUTT_Q[k] + (HANG_SCHUTT_Q[k + 1] - HANG_SCHUTT_Q[k]) * (u - k);
        return 1 - glatt(q - HANG_SCHUTT.rand, q + HANG_SCHUTT.rand, hangSchuttRausch(x, z));
    }
    // DER SCHUTT-FÄCHER UNTER DER WAND (boden#1): was die Wand verliert, liegt unter ihr — der Schutt rollt von der Wand hangab,
    // bis die Linie von ihrer Krone den Schattenwinkel unterschreitet: Evans & Hungr (1993, Can. Geotech. J. 30:620) messen an
    // 16 Steinschlag-Hängen den Schattenwinkel (Fuß der Wand → Ende des Schutts) 27,5° im Mittel, 22° am weitesten. Die Wand ist der
    // Hang, an dem der Schutt voll liegt (`HANG_SCHUTT.voll` 50°, über einen Schritt von 2 m mit Detail gemessen — die Heimat trägt
    // im Höhenfeld selten eine Fels-Wand über 45°, `felsFrei`); der Fächer ist 1, wo ein Punkt der Wand bergauf (Richtung des Gefälles,
    // bis `reichweite` m) über `schatten` ± `rand` Grad über dem Punkt steht. Leser: `felsStoff` (das Gitter der Wand, gedeckelt
    // `gitterMax`² Punkte, nur auf Vertices steiler als `schuttKandidat`) und `felsStoffPunkt` (dieselbe Schwelle) — der Fächer
    // geht in den Schutt der Natur ein (`felsSchutt` `sw`, × `schutt` wie der Schutthang).
    // `reichweite`: der Schatten einer Wand der Höhe H reicht H / tan 27,5° = 1,9 H vor ihren Fuß — 20 m für die Wände der Heimat
    // (2,4 … 9,9 m hoch, die Sonde vom 27.11. an 2 700 Punkten); `gitter`: der Fächer ist breiter als 10 m (die Kosten: 13 Höhen
    // je Punkt, ≈ 35 µs; höchstens `gitterMax`² Punkte je Netz)
    const SCHUTT_FAECHER = Object.freeze({ schatten: 27.5, rand: 2, schritt: 2, reichweite: 20, gitter: 10.8, gitterMax: 8 });
    const _SF_WAND = Math.tan((HANG_SCHUTT.voll * Math.PI) / 180);
    const _SF_T0 = Math.tan(((SCHUTT_FAECHER.schatten - SCHUTT_FAECHER.rand) * Math.PI) / 180);
    const _SF_T1 = Math.tan(((SCHUTT_FAECHER.schatten + SCHUTT_FAECHER.rand) * Math.PI) / 180);
    function schuttFaecher(L, x, z) {
        const gx = (hoehe(L, x + 1, z, true) - hoehe(L, x - 1, z, true)) / 2;
        const gz = (hoehe(L, x, z + 1, true) - hoehe(L, x, z - 1, true)) / 2;
        const g = Math.hypot(gx, gz);
        if (!(g > 0.02)) return 0;
        const ux = gx / g,
            uz = gz / g,
            S = SCHUTT_FAECHER.schritt;
        const h0 = hoehe(L, x, z, true);
        let hp = h0,
            wand = false,
            best = 0;
        for (let k = 1, n = Math.round(SCHUTT_FAECHER.reichweite / S); k <= n; k++) {
            const h = hoehe(L, x + ux * k * S, z + uz * k * S, true);
            if ((h - hp) / S >= _SF_WAND) wand = true;
            if (wand) {
                const a = (h - h0) / (k * S);
                if (a > best) best = a;
            }
            hp = h;
        }
        return wand ? glatt(_SF_T0, _SF_T1, best) : 0;
    }
    // … und der Schutt unter ihm: die Wand des Erdbaus ew (voll), der Schutthang sw des Schicht-Gesetzes oder der Schutt am
    // Steilen hs (`hangSchutt`, beide × `schutt`), je das größere, wo der Fels ihn nicht deckt.
    function felsSchutt(o, wr, ew, sw, hs) {
        const s = o.schutt * (hs > sw ? hs : sw);
        return (ew > s ? ew : s) * (1 - wr);
    }
    // DER ANSCHNITT IST ERDE (boden#1): der Teil des Schutts aus `felsSchutt`, den die Wand des Erdbaus über den Schutt der Natur
    // hinaus trägt — die Böschung ist loser Boden im Schüttwinkel (`ERDBAU.boeschung`), ihr Anschnitt zeigt den Unterboden
    // (`anschnittErde`), nie den Fels. Wo die Natur selbst Schutt trägt (Schutthang, der Schutt des Steilen), bleibt er Schutt.
    // Bis boden#1 trug die Wand den Fels-Schutt (K66: grau wie Stein, gegen die Flecken der Wiese).
    function felsAnschnitt(o, wr, ew, sw, hs) {
        const s = o.schutt * (hs > sw ? hs : sw);
        return ew > s ? (ew - s) * (1 - wr) : 0;
    }
    // DER FELS-STOFF AM PUNKT (w28-pop-treue): derselbe Stoff wie `felsStoff` für EINEN Punkt der obersten Fläche (unter dem
    // Himmel, H = 1) — für den Leser, der das Gesetz an der Welt fragt statt an einem Netz (Stamm `_bodenGruenAt`: der Wurf der
    // Nah-Wiese, sein Grün unabhängig von der Stufe der Chunks). Was `felsStoff` aus dem NETZ rechnet, liest der Punkt aus dem
    // Gesetz an ihm selbst: den Schutthang (`hoehe(…, aus).schutt` am Punkt statt auf dem Gitter des Netzes), die Feuchte des
    // Mooses (am Punkt statt am Schwerpunkt des Felsens im Netz); die Krümmung der Fels-Kante trägt kein Punkt (0: die Rinde
    // der Kante fehlt, sie hellt nur Fels auf, nie Wiese). Die Wand des Erdbaus fragt er wie der Vertex nur steiler als
    // `schuttKandidat`. L die Lage · B `felsBasis` · o wie `felsStoff` · (x, y, z) der Punkt · ny das y seiner Normale ·
    // C [r, g, b] die Säulen-Farbe (wird zum Stoff gemischt) · feuchte(x, z, y) die Feuchte des Wirts → das Gewicht des Stoffs.
    // DIE FERNE (`fern`, die Naht Nah-Erde ↔ Fern-Mittel: an 17 von 29 Posen der Station, boden#1): derselbe Punkt für den Fern-Ring
    // (voxel-worker `fernFarbeTeile`), `fern` der Schutthang aus dem Höhen-Ruf des Rufers (`hoehe(…, aus).schutt`, kein zweiter
    // Ruf) und `o.fuss` die Kante seiner Abtastung — Moos-Fleck und Fels-Ton tragen dort ihr Mittel (`traegt`). Den Fels der Steile
    // und den Schutt der Kurve legt der Stoff des Rings aus der Steile seiner Masche (stoff-material `_rockW`, `_hangFern`): der
    // Punkt trägt sie nicht ein zweites Mal (wr = hs = 0). Das Korn des Schutts, das am Chunk der Detail-Term legt
    // (`_kornFern` × `aSchutt`), trägt die Ferne als sein Mittel (`schuttMittel`) mit dem Gewicht des Schutts.
    const _felsPunkt = [0, 0, 0];
    const _felsPunktAus = {};
    function felsStoffPunkt(L, B, o, x, y, z, ny, C, feuchte, aus, nz, fern) {
        const istFern = typeof fern === "number";
        if (istFern && !(fern >= 0)) throw new Error("felsStoffPunkt: der Schutthang der Ferne fehlt (" + fern + ")");
        const st = 1 - ny;
        // das Moos der Erde am Punkt (dasselbe Gesetz wie `moosErde` je Vertex; `nz` die Nord-Komponente der Normale, ohne sie flach)
        const km = moosKlima(L);
        const fe = feuchte(x, z, y);
        const md = moosDeckung(fe, km, nz < 0 ? -nz : 0, ny);
        const tmP = traegt(MOOS.lambda, o.fuss);
        const D = FELS.moosDeckung * md;
        const wm = md > 0 ? moosTeppich(x, y, z, tmP, MOOS.lambda, D) * moosUeberSohle(L, x, y, z) : 0;
        if (wm > 0) {
            const M = moosPolsterFarbe(x, y, z, tmP, MOOS.lambda, D, _moosPolster);
            C[0] += (M[0] - C[0]) * wm;
            C[1] += (M[1] - C[1]) * wm;
            C[2] += (M[2] - C[2]) * wm;
        }
        const wr = istFern ? 0 : Math.max(felsFrei(st), lagerAusbiss(felsGeologie(L), x, y, z));
        if (!istFern) hoehe(L, x, z, false, _felsPunktAus);
        const sh = istFern ? fern : _felsPunktAus.schutt > 0 ? _felsPunktAus.schutt : 0;
        // der Fächer unter der Wand (`schuttFaecher`), wie am Vertex nur steiler als `schuttKandidat`
        const sf = st < o.schuttKandidat ? 0 : schuttFaecher(L, x, z);
        const sw = sf > sh ? sf : sh;
        const ew = L.erdbau && !(st < o.schuttKandidat) ? erdbauWand(L, x, y, z, ny) : 0;
        const hs = istFern ? 0 : hangSchutt(x, z, st);
        const ws = felsSchutt(o, wr, ew, sw, hs);
        const ea = ew > 0 ? felsAnschnitt(o, wr, ew, sw, hs) : 0;
        const w = wr + ws;
        // `aus` (optional): was der Punkt trägt — der Fels der Steile und der Schutt (0 … 1, sein Gewicht ÷ `o.schutt`: Schutthang
        // des Schicht-Gesetzes, Wand des Erdbaus oder Schutt des Steilen, wie der Chunk ihn als `aSchutt` legt)
        if (aus) {
            aus.fels = wr;
            aus.schutt = ws / o.schutt < 1 ? ws / o.schutt : 1;
            aus.moos = wm * (w < 1 ? 1 - w : 0);
            aus.anschnitt = ea;
        }
        if (!(w > 0)) return 0;
        const t = felsFarbe(B, x, y, z, 0, ny, nz < 0 ? nz : 0, 0, 1, fe, o.fuss, _felsPunkt, km, felsGeologie(L));
        C[0] += (t[0] - C[0]) * w;
        C[1] += (t[1] - C[1]) * w;
        C[2] += (t[2] - C[2]) * w;
        if (ea > 0) {
            const E = anschnittErde(B, L);
            C[0] += (E[0] - t[0]) * ea;
            C[1] += (E[1] - t[1]) * ea;
            C[2] += (E[2] - t[2]) * ea;
        }
        if (istFern) {
            const s = ws / o.schutt;
            const k = 1 + (schuttMittel() - 1) * (s < 1 ? s : 1);
            C[0] *= k;
            C[1] *= k;
            C[2] *= k;
        }
        return w;
    }

    // DIE MULDE DES GELÄNDES (wetter.K2, das Pfützen-Gesetz; rein additiv): wo Regen stehen bleibt. Die Höhe des Gesetzes
    // (`hoehe`, mit Detail) auf dem Welt-Gitter der Kante `gitterM`; je Gitter-Punkt die Tiefe unter dem Mittel des Kastens
    // ±`kasten` Punkte um ihn (die Senke gegen ihr Umland — die Krümmung des Gesetzes im Maßstab einer Pfütze, 7 m; im 1,8-m-Maß
    // trägt die Funktion nur Millimeter), gekappt auf `tiefeM`, und das Gefälle (zentrale Differenz): über `gefaelle[0]` läuft
    // das Wasser ab, über `gefaelle[1]` hält der Hang keine Pfütze. Je Vertex bilinear, nur auf der Fläche des Gesetzes (weiter als
    // `flaecheM` neben ihr — Säule, Höhlen-Boden, der Grund des Hauses — trägt das Netz keine Mulde des Gesetzes) und nur in den
    // Stufen bis `bisStufe` (jenseits zeichnet der Boden keine Pfütze, `PFUETZE` im Stamm blendet sie davor aus). `memo` (Map)
    // hält die Höhen des Gitters über die Netze eines Fadens (der Nachbar teilt den Kasten), höchstens `memo`-Einträge.
    // L die Lage · P die Lage des Netzes (n Vertices) · lod die Stufe → Float32Array(n), die Tiefe in Einheiten von `tiefeM`
    // (0 … 1: so reist sie als snorm8 in der vierten Komponente der Normale, Stamm `BODEN_SATZ_ATTR`).
    const MULDE = Object.freeze({
        gitterM: 3.6,
        kasten: 2,
        tiefeM: 0.2,
        gefaelle: Object.freeze([0.05, 0.14]),
        flaecheM: 0.6,
        bisStufe: 1,
        memo: 262144,
    });
    // `U` (optional, `editAnschnitt`): wo der Vertex unter der Decke liegt, trägt die Mulde −U (die Pfütze liest nur ihr Positives,
    // der Belag der Wege-Karte endet mit 1 + min(Mulde, 0), Stamm `_bodenStufenKnoten` · `_wegeBodenFarbe`) — in jeder Stufe.
    function muldeEcken(L, P, n, lod, memo, U) {
        const M = muldeGesetz(L, P, n, lod, memo);
        for (let v = 0; U && v < n; v++) if (U[v] > 0) M[v] = -U[v];
        return M;
    }
    function muldeGesetz(L, P, n, lod, memo) {
        const M = new Float32Array(n);
        if (!(n > 0) || (lod | 0) > MULDE.bisStufe) return M;
        const d = MULDE.gitterM,
            R = MULDE.kasten;
        let x0 = Infinity,
            x1 = -Infinity,
            z0 = Infinity,
            z1 = -Infinity;
        for (let i = 0; i < n; i++) {
            const x = P[3 * i],
                z = P[3 * i + 2];
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (z < z0) z0 = z;
            if (z > z1) z1 = z;
        }
        const i0 = Math.floor(x0 / d),
            k0 = Math.floor(z0 / d);
        const nx = Math.floor(x1 / d) - i0 + 2,
            nz = Math.floor(z1 / d) - k0 + 2;
        const w = nx + 2 * R,
            hz = nz + 2 * R;
        const H = new Float64Array(w * hz);
        // das Gedächtnis gilt EINER Lage: ein anderer Rausch, ein anderes Erbgut oder ein neuer Erdbau (ein Ort hebt den Grund)
        // leeren es
        if (memo && (memo.size > MULDE.memo || memo.rausch !== L.noise || memo.erbgut !== L.erbgut || memo.erdbau !== L.erdbau)) {
            memo.clear();
            [memo.rausch, memo.erbgut, memo.erdbau] = [L.noise, L.erbgut, L.erdbau];
        }
        for (let k = 0; k < hz; k++)
            for (let i = 0; i < w; i++) {
                const gi = i0 - R + i,
                    gk = k0 - R + k;
                const key = gi + "," + gk;
                let h = memo ? memo.get(key) : undefined;
                if (h === undefined) {
                    h = hoehe(L, gi * d, gk * d, true);
                    if (memo) memo.set(key, h);
                }
                H[k * w + i] = h;
            }
        const G = MULDE.gefaelle;
        const T = new Float64Array(nx * nz);
        const kn = (2 * R + 1) * (2 * R + 1) - 1;
        for (let k = 0; k < nz; k++)
            for (let i = 0; i < nx; i++) {
                const c = (k + R) * w + i + R;
                let s = 0;
                for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) s += H[c + b * w + a];
                const tief = (s - H[c]) / kn - H[c];
                const g = Math.hypot(H[c + 1] - H[c - 1], H[c + w] - H[c - w]) / (2 * d);
                let t = (g - G[0]) / (G[1] - G[0]);
                t = t < 0 ? 0 : t > 1 ? 1 : t;
                const m = tief > 0 ? (tief < MULDE.tiefeM ? tief : MULDE.tiefeM) / MULDE.tiefeM : 0;
                T[k * nx + i] = m * (1 - t * t * (3 - 2 * t));
            }
        for (let v = 0; v < n; v++) {
            const u = P[3 * v] / d - i0,
                q = P[3 * v + 2] / d - k0;
            const iu = Math.min(nx - 2, Math.max(0, Math.floor(u))),
                iq = Math.min(nz - 2, Math.max(0, Math.floor(q)));
            const fu = u - iu,
                fq = q - iq;
            const bi = (A, s, o) =>
                (A[o] * (1 - fu) + A[o + 1] * fu) * (1 - fq) + (A[o + s] * (1 - fu) + A[o + s + 1] * fu) * fq;
            const hy = bi(H, w, (iq + R) * w + iu + R);
            if (Math.abs(P[3 * v + 1] - hy) > MULDE.flaecheM) continue;
            M[v] = bi(T, nx, iq * nx + iu);
        }
        return M;
    }

    // ── DAS GELÄNDE-STUDIO (K16b): Urteil, Messung und Plan — rein additiv, die Höhe rechnet weiter `hoehe` allein. Die
    // Bedienung (Namen, Haupt-Regler je Gruppe, die benannten Landschaften) ist kein Gesetz und kein Rezept des Kerns
    // (studio-vertrag §9): sie liegt beim Studio (worlds/gelaende/bedienung.json).
    //
    // DIE MESSUNG — EINE Quelle für die Wände (gate:gelaende-realismus, gate:gelaende-studio) und die Zahl-Leiste des
    // Studios (der Makro-Worker): das Raster der Statistik (4 × 4 km innen, 30 m, der Rand von 2 km rechnet Füllung, Abfluss
    // und das WAHRE Einzugsgebiet der Flüsse mit, die ins Feld treten — gezählt wird das innere Feld), der Makro-Abdruck des
    // Byte-Beweises (64 × 64, ±852 m, Schritt 27 m — ganzzahlig, f32-exakt; je Punkt mit und ohne Detail) und der Ort des
    // Schicht-Gesetzes (das Tafelland ist ein ORT im Stil-Feld λ 5,2 km: der Kern nennt ihn im Umkreis von 8 km — in
    // 4 × 4 km fehlt er zwei von drei Welten —, gezählt wird auf 2-m-Raster über 600 m im Tafelland selbst, Stil ≥ 0,8).
    const MESSUNG = (function () {
        const schritt = 30;
        const halb = 2000;
        const rand = Math.round(2000 / schritt);
        const aussen = halb + rand * schritt;
        return Object.freeze({
            raster: Object.freeze({ schritt, halb, rand, n: Math.floor((2 * aussen) / schritt) + 1, x0: -aussen }),
            abdruck: Object.freeze({ n: 64, x0: -852, schritt: 27 }),
            schicht: Object.freeze({ umkreis: 8000, n: 301, schritt: 2, stil: 0.8 }),
        });
    })();
    // Der Makro-Abdruck einer Höhe `hf(x, z, mitDetail)` — dieselben Bytes für die Lage des Studios (`hoehe`) und die Welt
    // (`_terrainMacroSurfaceY`): je Punkt erst mit, dann ohne Detail.
    function abdruckFeld(hf) {
        const A = MESSUNG.abdruck;
        const h = new Float64Array(A.n * A.n * 2);
        let q = 0;
        for (let j = 0; j < A.n; j++)
            for (let i = 0; i < A.n; i++) {
                h[q++] = hf(A.x0 + i * A.schritt, A.x0 + j * A.schritt, true);
                h[q++] = hf(A.x0 + i * A.schritt, A.x0 + j * A.schritt, false);
            }
        return h;
    }
    // Die Statistik des Mess-Rasters (`MESSUNG.raster`, H[i + j·n] = Höhe mit Detail am Punkt x0 + i·schritt, x0 + j·schritt)
    // einer Lage; `gesetz` (optional) ist das gemessene Gesetzbuch, das die benannten Seen nennt (die Linse misst einen
    // anderen Stand mit DIESER Rechnung) — ohne `benannteSeen` zählt jede Senke.
    function messStatistik(H, L, gesetz) {
        const R = MESSUNG.raster;
        const g = gesetz || { benannteSeen: benannteSeen };
        const benannt = typeof g.benannteSeen === "function" ? g.benannteSeen(L, R.x0, R.x0, R.schritt, R.n) : [];
        return statistik(H, R.n, R.schritt, L.waterLevel, benannt, R.rand);
    }
    // Das Schicht-Gesetz am Schicht-Ort in Zeilen (ein Generator: der Worker gibt zwischen zwei Zeilen den Takt ab, die
    // Linse zieht ihn durch `schichtMessung` in einem Zug): `{ ort, x, z, baender }` — ohne Ort (kein Tafelland im
    // Umkreis, oder ein Gesetz ohne `schichtOrt`) misst er am Ursprung ohne Maske, das Urteil gilt dort nicht (`urteil`).
    // `gesetz` (optional): das gemessene Gesetzbuch (`hoehe`, `grossform`, `schichtOrt`), sonst dieses.
    function* schichtSchritte(L, gesetz) {
        const M = MESSUNG.schicht;
        const g = gesetz || { hoehe: hoehe, grossform: grossformAus, schichtOrt: schichtOrt };
        const ort = typeof g.schichtOrt === "function" ? g.schichtOrt(L, -M.umkreis, -M.umkreis, M.umkreis, M.umkreis) : null;
        const ox = ort ? ort.x : 0;
        const oz = ort ? ort.z : 0;
        const h = ((M.n - 1) / 2) * M.schritt;
        const stil = ort && typeof g.grossform === "function";
        const HF = new Float64Array(M.n * M.n);
        const maske = new Uint8Array(M.n * M.n);
        for (let j = 0; j < M.n; j++) {
            for (let i = 0; i < M.n; i++) {
                const x = ox - h + i * M.schritt;
                const z = oz - h + j * M.schritt;
                HF[i + j * M.n] = g.hoehe(L, x, z, true);
                maske[i + j * M.n] = !stil || g.grossform(L, x, z).stil >= M.stil ? 1 : 0;
            }
            yield j;
        }
        return { ort, x: ox, z: oz, baender: hangBaender(HF, M.n, M.schritt, maske) };
    }
    function schichtMessung(L, gesetz) {
        const it = schichtSchritte(L, gesetz);
        for (;;) {
            const r = it.next();
            if (r.done) return r.value;
        }
    }
    // DER NATUR-KORRIDOR der Gelände-Linse (Nordstern §4.1, Karte K16) — EINE Quelle für die Wand (`diag-worker-dichte
    // --realismus`) und die Zahl-Leiste des Studios: grün im Korridor, rot außerhalb.
    const KORRIDOR = Object.freeze({
        senkenJeKm2: 1,
        senkeAnteil: 0.01,
        thetaMin: 0.3,
        thetaMax: 0.7,
        r2Min: 0.5,
        hammondSanft: 1,
        dorfplaetze: 3,
        kliff: 0.02,
        schutt: 0.05,
        pediment: 0.2,
    });
    // Das Urteil je Ziel aus der Statistik (`messStatistik`) und der Schicht-Messung (`schichtMessung`; null = noch nicht
    // gemessen): true im Korridor, false außerhalb, null = das Ziel gilt hier nicht (ohne Schicht-Ort gilt das Schicht-Gesetz
    // nicht — die Bänder am Ursprung sind nur Auskunft).
    function urteil(st, messung) {
        const K = KORRIDOR;
        const schicht = messung && messung.ort ? messung.baender : null;
        return {
            senken: st.senken1mJeKm2 <= K.senkenJeKm2 && st.anteilSenkeTiefer1m < K.senkeAnteil,
            flint:
                st.flint.theta != null &&
                st.flint.theta >= K.thetaMin &&
                st.flint.theta <= K.thetaMax &&
                st.flint.r2 >= K.r2Min,
            hammond: st.hammond.sanft >= K.hammondSanft,
            dorfplaetze: st.dorfplaetze >= K.dorfplaetze,
            // ohne Schicht-Ort (kein Tafelland im Umkreis) gilt das Schicht-Gesetz nicht: null, nie grün
            schicht:
                schicht == null
                    ? null
                    : schicht.zellen > 0 &&
                schicht.kliff >= K.kliff &&
                schicht.schutt >= K.schutt &&
                schicht.pediment >= K.pediment,
        };
    }
    // DER PLAN (M5): was das Studio exportiert und die Welt beim Import liest — die Saat und die Regler, sonst nichts.
    // Fail-closed: eine fremde Art, eine andere Version, eine Saat ohne Namen, ein unbekannter Regler (ein neuerer Build
    // hätte ein Gesetz, das dieser nicht rechnet) oder eine Nicht-Zahl WERFEN mit dem Grund; ein fehlender Regler trägt
    // sein def (wie im Erbgut), Zahlen werden auf [min, max] geklemmt. Leser: das Studio (Export), die Welt-Tür des Stamms
    // (`_weltAusPlan`), die Studio-Probe.
    const PLAN_ART = "gelaende-plan";
    const PLAN_VERSION = 1;
    // DER GRUND jeder Welt — EINE Quelle: eine frisch geborene Welt (und jede Plan-Welt) steht auf der Basis 0, das Meer
    // liegt `meerUnterBasis` unter der Basis (`_buildWaterPlane`, `_hydroInit`), die Hydrosphäre rechnet in Kacheln der
    // Kante `kachel` (`HYDROSPHERE.regionSize`), der Rausch-Strom der Höhe ist Saat + `strom` (`lageRausch`).
    const GRUND = Object.freeze({ basis: 0, meerUnterBasis: 3, kachel: 2048, strom: ":voxel" });
    // DAS ORT-GESETZ DER HEIMAT (Reise, Schnitt 1) — EINE Tafel: was am Ort dieser Welt gilt, in der Form, die der Planet als
    // sein Ort-Gesetz liest (planet-core `planetAnker`, `planetOrt`: an seinem Anker sind genau diese Zahlen wahr). Die Kühlung
    // je Meter legt die Null-Grad-Linie des Sommer-Mittels auf die Mitte der Schneegrenze (dieselbe Rechnung wie in
    // `temperaturFeld`), das Meer liegt `meerUnterBasis` unter der Basis (`GRUND`), die Regler der Landform tragen ihre Grenzen
    // (`LANDFORM_REGLER`), das Klima von heute ist `TEMPERATUR` samt der Abflussspende im Jahr der Tafel (mm je Jahr:
    // `PEGEL.spende` m je Tag × `jahrTage`). Leser: der Planet-Faden (voxel-worker `planetAnker`) und der Richter des Planeten
    // (scripts/diag-planet.cjs) — keiner baut sie nach.
    // DER ORT AUF DEM PLANETEN (Reise, Schnitt 2): `ortGesetz(teil)` — mit `teil` (der Teil `ort` im Gesetz einer Reise-Welt,
    // `worldMeta.gesetz.ort`: Samen und VERSION des Planeten, Lage, Zeit und das Δ des Planeten zum Anker, planet-core
    // `planetOrt().delta`) ist es DIESELBE Tafel am Ziel: jede Größe, deren Heimat-Wert hier wohnt, als Heimat + Δ (die Phase
    // modulo 1, die Spende als Verhältnis), das Meer `meerUnterBasis − Δ`, die Linie des Schnees als ihr Weg zur Heimat
    // (`schneeBandM`: Linie(Sommer-Mitte, Ort) − Linie(Sommer-Mitte, Heimat), gerechnet mit `schneeLinie` auf der Tafel des Orts);
    // die Kühlung je Meter bleibt die der Heimat (die Null-Grad-Linie wandert mit dem Sommer des Orts). Was anderswo wohnt, reicht
    // sie als Δ an genau EINEN Leser: die Regler der Landform an `ortErbgut` (die Geburt der Reise-Welt schreibt ihr Erbgut EINMAL),
    // die Verteilung des Wetters an phyto-core `wetterAt`. Ohne Teil (null) die Heimat — sie liest den Planeten nie, und jede ihrer
    // Zahlen ist die Konstante von vorher (byte-gleich ohne Bedingung im Leser). Ein Teil, dem ein Feld fehlt, bricht beim Namen.
    // Leser: jede Lage (`L.ort`, Pflicht: `ortDer`) — `temperaturFeld`, `schnee`, `schneeVersatz`, `pegelTafel`, der Spiegel des
    // Meers im Wirt (`_buildWaterPlane`), der Wirt des Wetters (`_wetterAmOrt`); der Planet-Faden und der Richter (scripts/diag-planet.cjs).
    const ORT_FELDER = Object.freeze({
        klima: Object.freeze(["sommer", "winter", "tagAmp", "sommerPhase", "spendeVerh"]),
        meer: Object.freeze(["waterLevelM"]),
        wetter: Object.freeze(["regenQuote", "sturmQuote", "nebelQuote"]),
        wuchs: Object.freeze(["decke", "wald"]),
        eis: Object.freeze(["zeit"]),
    });
    // DIE EIS-ZEIT (Karte 2 planet.kopplung.gegenwart, `eis` der Tafel): 1, wo das Eis des Quartärs den Ort trug (planet-core
    // `ortEisZeit`: das Jahresmittel des Orts unter −10 °C in einer der `EIS_ZEITEN`), sonst 0. Die Heimat trägt 0 — ihr Anker liegt
    // nie unter dem Eis (scripts/diag-phyto-tree.cjs fragt den Planeten); am Ziel Heimat + Δ. Leser: der Findling (Stamm
    // `_rockGeologyClass`).
    // DER WUCHS DES ORTS (Reise, Welle 3: Bewuchs und Grund nach Klima) — ein Teil der EINEN Tafel (`ortGesetz(teil).wuchs`): was
    // Klima und Zeit des Orts an Pflanzen tragen, je Größe ein Faktor ∈ [0, 1]; in der Heimat ist jeder genau 1 (x · 1 und
    // Gewicht 0 in jedem Leser: byte-gleich ohne Bedingung).
    //   decke  die Krautschicht (Gras, Kraut, Strauch): das Verhältnis des Planeten zum Anker (`delta.wuchs.decke` — der
    //          Niederschlag gegen die Verdunstung, planet-core `pflanzenDeckung`, dieselbe Rechnung wie die Farbe seines Atlas),
    //          höchstens der Wuchs der Heimat, vor den ersten Landpflanzen und im Dauer-Frost keiner
    //   oase   die Krautschicht, wo der Boden Wasser führt (am Fluss, am See): der Leser mischt mit der Feuchte seines Orts
    //          decke + (oase − decke) · nass — die Wüste grünt am Wasser, das Eis und die Zeit vor den Landpflanzen nie
    //   wald   der Wald: ebenso (`delta.wuchs.wald`), vor den ersten Wäldern und im Dauer-Frost keiner
    //   gras   der Anteil der Gräser an der Krautschicht: vor ihrer Zeit trägt der Grund Streu statt Halm
    //   laub   der Laubbaum: vor der Zeit der Bedecktsamer im Kronendach steht Nadelholz
    //   nadel  das Nadelholz: es meidet die Tropen (über dem Jahresmittel des Orts am Meer)
    //   sand   der kahle Grund: 0 kalt (Fels und Schutt) … 1 heiß (Sand) — die Wärme-Achse der Farbe des Atlas
    // `ORT_WUCHS`: die Schwellen — Zeiten in Ma (Landpflanzen Ordovizium/Silur, die ersten Wälder Mittel- bis Oberdevon, die
    // Bedecktsamer im Kronendach späte Kreide, Gräser ab der Kreide-Paläogen-Grenze und die Grasländer im Miozän: Strömberg 2011),
    // Temperaturen in °C. Leser: die Boden-Farbe (Wirt `_bodenFarbeAt`, Faden `bodenFarbe`), der Wald (phyto-core
    // `forestWaldgrenze` und `forestNicheWeights` über die Wald-Wirte in Faden und Stamm), die Dichte der Platzierung, die
    // Nah-Streu und der Wuchs der Narben (Stamm), der Rasen und die Bäume eines Plans (Stamm).
    const ORT_WUCHS = Object.freeze({
        decke: Object.freeze([-470, -420]),
        wald: Object.freeze([-390, -360]),
        laub: Object.freeze([-110, -66]),
        gras: Object.freeze([-66, -23]),
        frost: Object.freeze([-3, 3]),
        nadel: Object.freeze([24, 16]),
        sand: Object.freeze([0, 24]),
    });
    // `bilanz` (Reise, w28-reise-ort): die Wasser-Bilanz des Orts — das Verhältnis des Planeten zum Anker (`delta.wuchs.decke`:
    // Niederschlag gegen Verdunstung, planet-core `pflanzenDeckung`), höchstens die der Heimat; ohne Frost und Zeit (ein See im Eis
    // verdunstet nicht). Der Leser ist der Spiegel der Seen (`seeBilanz`): ein abflussloses Becken füllt nur den Anteil seiner
    // Fläche, den die Bilanz trägt (das Tote Meer, der Tschad-See) — in der Heimat 1, jeder See bis zu seinem Überlauf.
    function ortWuchs(klimaHeute, zeitMa, verh) {
        const tJ = (klimaHeute.sommer + klimaHeute.winter) / 2;
        const zeit = (r) => glatt(r[0], r[1], zeitMa);
        // der Dauer-Frost (`frost`, °C: das Sommer-Mittel des Orts am Meer — die Schwelle des Dauer-Schnees im Atlas des Planeten):
        // wo auch der Sommer friert, wächst nichts
        const frost = glatt(ORT_WUCHS.frost[0], ORT_WUCHS.frost[1], klimaHeute.sommer);
        const oase = zeit(ORT_WUCHS.decke) * frost;
        return Object.freeze({
            decke: Math.min(1, verh.decke) * oase,
            oase,
            wald: Math.min(1, verh.wald) * zeit(ORT_WUCHS.wald) * frost,
            gras: zeit(ORT_WUCHS.gras),
            laub: zeit(ORT_WUCHS.laub),
            nadel: glatt(ORT_WUCHS.nadel[0], ORT_WUCHS.nadel[1], tJ),
            sand: glatt(ORT_WUCHS.sand[0], ORT_WUCHS.sand[1], tJ),
            bilanz: Math.min(1, verh.decke),
        });
    }
    // DIE SIEDLUNG DES ORTS (Reise, w28-reise-ort) — ein Teil der EINEN Tafel (`ortGesetz(teil).siedlung`): was Menschen an diesem
    // Ort bauen. In der Heimat jeder Faktor 1 (jeder Leser byte-gleich ohne Bedingung).
    //   bau    der Mensch baut hier: vor seiner Zeit (`ORT_SIEDLUNG.mensch` in Ma: der moderne Mensch, die ersten Dörfer des
    //          Neolithikums) und wo nichts wächst (der Dauer-Frost: `wuchs.oase` 0) steht kein Dorf, keine Gasse, kein Acker
    //   platz  der Prüfplatz (Pflicht F) ist der Ort der Ankunft in der HEIMAT — ein fremder Ort trägt ihn nie
    // `naehrt`: der Grund trägt ein Dorf und seinen Acker, wo die Krautschicht am Ort (`ortKraut`: die des Klimas, am Wasser die
    // der Oase) mindestens diesen Anteil trägt — in der Wüste stehen sie am Wasser, in der Heimat überall.
    // Leser: die Wahl der Dorf-Zelle und ihres Grunds (Stamm `_autoSettlementCellInfo`, `_autoSettlementSiteOk`), der Acker
    // (`_stlWegeBuild`), der Plan des Prüfplatzes (Stamm `_genesisPlanAn`, Faden `genesisPlan`).
    const ORT_SIEDLUNG = Object.freeze({ mensch: Object.freeze([-0.3, -0.012]), naehrt: 0.5 });
    // DER ACKER AM HANG (getreide-feld, Karte 2 mensch.nahrung.frucht#1): über 18 % Gefälle ist Land kein Acker mehr (USDA-NRCS Land
    // Capability: Klasse IV 14–18 %, darüber „unsuitable for cropland“) — die Land-Klasse des Grunds, kein Gesetz der Pflanze. Das
    // Gefälle eines Ackers (tan) ist der Betrag der Ebene durch die Höhen an den vier Ecken seines Rechtecks (Mitte x, z · halbe Maße
    // ex, ez · Drehung phi: welt = mitte + (u·c + v·s, −u·s + v·c), die Lage des Plans und des Wirts `_ackerWelt`) über `hoeheAt`.
    // Leser: der Plan (`ortCtx.ackerLand` → fachwerk `flurPlan`: die Flur liegt, wo der Hang den Pflug trägt, darüber terrassiert sie)
    // — er allein; der Wirt urteilt nie ein zweites Mal (getreide-feld 8, gate:altlasten). Bis getreide-feld 5 stand das Maß in phyto-core (ACKER_GESETZ.hangMax): der Plan,
    // der den Acker legt, kannte es nicht.
    const ACKER_LAND = Object.freeze({ hangMax: 0.18 });
    function ackerGefaelle(hoeheAt, x, z, ex, ez, phi) {
        const c = Math.cos(phi || 0);
        const s = Math.sin(phi || 0);
        const h = [
            [-ex, -ez],
            [ex, -ez],
            [-ex, ez],
            [ex, ez],
        ].map(([u, v]) => hoeheAt(x + u * c + v * s, z - u * s + v * c));
        return Math.hypot((h[1] + h[3] - h[0] - h[2]) / (4 * ex), (h[2] + h[3] - h[0] - h[1]) / (4 * ez));
    }
    function ackerHangTraegt(gefaelle) {
        return Number.isFinite(gefaelle) && gefaelle <= ACKER_LAND.hangMax;
    }
    function ortSiedlung(zeitMa, wuchs, heimat) {
        return Object.freeze({
            bau: glatt(ORT_SIEDLUNG.mensch[0], ORT_SIEDLUNG.mensch[1], zeitMa) * wuchs.oase,
            platz: heimat ? 1 : 0,
        });
    }
    // DIE KRAUTSCHICHT AM ORT (x, z): die des Klimas, am Wasser die der Oase — `nass` ∈ [0, 1] die sichtbare Feuchte des Bodens
    // (Stamm `_feuchteAt` über `FEUCHTE.sichtbar`). EINE Formel für die Boden-Farbe (kahl = 1 − Kraut), die Nah-Streu, den Acker
    // und den Grund eines Dorfs.
    function ortKraut(W, nass) {
        return W.decke + (W.oase - W.decke) * nass;
    }
    // DER BAUM AM ORT (x, z): der Anteil, den Klima und Zeit einem Baum seines Holzes tragen (`nadel`: Nadelholz, sonst Laub) —
    // der Wald des Klimas, am Wasser der der Oase (das Band am Ufer: in der Wüste die Palmen- und Pappel-Oase, im Eis keiner).
    // Leser: die Natur-Wand (Stamm `_naturWand`, jeder Wurf des Gesetzes, der einen Baum setzt: Hof-Baum, Streu, Promotion,
    // Wald-Schlange) — in der Heimat 1.
    function ortBaum(W, nass, nadel) {
        return (nadel ? W.nadel : W.laub) * (W.wald + (W.oase - W.wald) * nass);
    }
    // DIE WÄRME-ART AM ORT (die Palme): sie steht nur, wo der Winter an ihrer Höhe y ihren Frost nicht kennt — das Mittel der
    // Winter-Mitte (`temperaturFeld`: Mittel − Jahres-Amplitude − Kühlung der Höhe) mindestens `WAERME_ART.winterC`. Die Palme
    // hat kein Ruhe-Meristem gegen Frost: ihre Grenze ist das Mittel des kältesten Monats über 5 °C (Greenwood & Wing 1995,
    // Geology 23). Die Heimat trägt am Meer einen Winter von −4 °C — dort steht keine; am warmen Ort der Reise steht sie.
    // Leser: die Art der Streu (Stamm `_scatterSpeciesForCell`).
    const WAERME_ART = Object.freeze({ winterC: 5 });
    function waermeTraegt(L, y) {
        const f = temperaturFeld(L, y);
        return f.mittel - f.jahr.amp - f.kuehlung >= WAERME_ART.winterC;
    }
    // DIE LANDUNG DER REISE (K5, w28-reise-ort): trägt das Makro-Gesetz der Lage `L` Grund an der Ankunft — am Ursprung oder auf
    // der Ring-Spirale (je `LANDUNG.ringM` bis `LANDUNG.bisM`, 8 Richtungen; dieselbe Spirale wie der Plan der Ankunft im Faden):
    // die Fläche `LANDUNG.ueberM` über dem Meer der Lage. → {x, z} des ersten tragenden Punkts oder null.
    // DIE REIHE DER ORT-SAATEN (`ortSaat`): die Saat einer Reise-Welt ist `<Samen>@<Breite>_<Länge>_<Zeit>`; trägt ihr Gesetz keinen
    // Grund an der Ankunft (die Küste: der Planet sagt Land, das Erbgut des Orts zieht das Meer bis über die Spirale), folgt die
    // nächste Saat der Reihe `~k` (k = 1 … `LANDUNG.reihe`) — eine reine Funktion von Samen, Lage, Zeit und Erbgut (derselbe Satz
    // führt in dieselbe Welt). Leser: die Geburt der Reise-Welt (Stamm `_reiseSaat`) und der Richter (scripts/diag-planet.cjs
    // `ort.landung`).
    const LANDUNG = Object.freeze({ ringM: 12, bisM: 240, ueberM: 1.5, reihe: 16 });
    function ortLandung(L) {
        const traegt = (x, z) => hoehe(L, x, z, true) >= L.waterLevel + LANDUNG.ueberM;
        if (traegt(0, 0)) return { x: 0, z: 0 };
        for (let rr = LANDUNG.ringM; rr <= LANDUNG.bisM; rr += LANDUNG.ringM)
            for (let k = 0; k < 8; k++) {
                const x = Math.round(Math.cos((k / 8) * 2 * Math.PI) * rr);
                const z = Math.round(Math.sin((k / 8) * 2 * Math.PI) * rr);
                if (traegt(x, z)) return { x, z };
            }
        return null;
    }
    function ortSaat(samen, breite, laenge, zeitMa, k) {
        return `${samen}@${breite.toFixed(2)}_${laenge.toFixed(2)}_${zeitMa}` + (k ? `~${k}` : "");
    }
    // Die Saat der Reise-Welt am Ort `teil` (der geprüfte Teil `ort`) mit dem Erbgut `erbgut` (die Normalform, `ortErbgut` →
    // `erbgutNormal`): die erste der Reihe, deren Lage an der Ankunft Grund trägt; trägt keine, die erste (die Ankunft im Faden
    // rückt dann auf ihren Grund, `genesisPlan`). `Rausch` ist der SimplexNoise-Konstruktor. → { saat, k, landung }
    function ortSaatWahl(teil, erbgut, Rausch) {
        const O = ortGesetz(teil);
        for (let k = 0; k <= LANDUNG.reihe; k++) {
            const saat = ortSaat(teil.samen, teil.breite, teil.laenge, teil.zeitMa, k);
            const L = lageAus(
                {
                    seed: saat,
                    baseHeight: GRUND.basis,
                    waterLevel: GRUND.basis - O.meerUnterBasisM,
                    ort: teil,
                    erbgut: { terme: erbgut, wildnis: erbgut[0] && erbgut[0].art === "wildnis" ? 1 : 0 },
                    regionSize: GRUND.kachel,
                },
                Rausch
            );
            const landung = ortLandung(L);
            if (landung) return { saat, k, landung };
        }
        return { saat: ortSaat(teil.samen, teil.breite, teil.laenge, teil.zeitMa, 0), k: 0, landung: null };
    }
    // DER KAHLE GRUND (Reise, Welle 3): die Farbe des Bodens, den keine Krautschicht deckt — zwischen dem Fels der Palette (kalt:
    // Schutt und Frostboden) und ihrem Wüsten-Ocker (heiß), nach der Wärme des Orts (`wuchs.sand`) und dem Fleck des Lesers
    // (`fleck` ∈ [0, 1], sein Rauschen: Stein-Pflaster ↔ Sandfeld). `P` ist die Boden-Palette (linear, rock · wueste — fehlt eine,
    // bricht der Grund beim Namen), `aus` = [r, g, b]. Beide Farben liest die Wiesen-Wache (g − (r+b)/2) als nicht-grün: der
    // kahle Grund trägt keinen Halm (der Strand-Sand der Palette läse sich als Grün). EINE Formel für den Wirt (`_bodenFarbeAt`)
    // und den Faden (`bodenFarbe`).
    const KAHL = Object.freeze({ sand: Object.freeze([0.2, 0.7]), fleck: 0.35 });
    function kahlGrund(P, W, fleck, aus) {
        if (!P.rock || !P.wueste) throw new Error("gelaende-core kahlGrund: die Boden-Palette trägt rock oder wueste nicht");
        const s = (KAHL.sand[0] + KAHL.sand[1] * W.sand) * (1 - KAHL.fleck + KAHL.fleck * fleck);
        for (let i = 0; i < 3; i++) aus[i] = P.rock[i] + (P.wueste[i] - P.rock[i]) * s;
        return aus;
    }
    const ORT_JE = new WeakMap();
    let ORT_HEIMAT = null;
    function ortGesetz(teil) {
        if (teil == null) {
            if (!ORT_HEIMAT) {
                const klimaHeute = Object.freeze(
                    Object.assign({}, TEMPERATUR, {
                        spendeMm: PEGEL.spende * 1000 * TEMPERATUR.jahrTage,
                        niederschlagMm: NIEDERSCHLAG.heimatMm,
                    })
                );
                ORT_HEIMAT = {
                    kuehlungKJeM: TEMPERATUR.sommer / ((SCHNEE.start + SCHNEE.voll) / 2),
                    meerUnterBasisM: GRUND.meerUnterBasis,
                    regler: LANDFORM_REGLER,
                    klimaHeute,
                    spendeVerh: 1,
                    schneeBandM: 0,
                    eis: 0,
                    wetter: null,
                    wuchs: ortWuchs(klimaHeute, 0, { decke: 1, wald: 1 }),
                    siedlung: null,
                    reglerDelta: null,
                    teil: null,
                    marke: "",
                };
                ORT_HEIMAT.siedlung = ortSiedlung(0, ORT_HEIMAT.wuchs, true);
                Object.freeze(ORT_HEIMAT);
                for (const k of ["decke", "oase", "wald", "gras", "laub", "nadel", "bilanz"])
                    if (ORT_HEIMAT.wuchs[k] !== 1)
                        throw new Error(`ortGesetz: der Wuchs der Heimat (${k}) ist ${ORT_HEIMAT.wuchs[k]}, nicht 1`);
                for (const k of ["bau", "platz"])
                    if (ORT_HEIMAT.siedlung[k] !== 1)
                        throw new Error(`ortGesetz: die Siedlung der Heimat (${k}) ist ${ORT_HEIMAT.siedlung[k]}, nicht 1`);
            }
            return ORT_HEIMAT;
        }
        if (typeof teil !== "object") throw new Error("ortGesetz: der Teil `ort` ist kein Objekt");
        const gemerkt = ORT_JE.get(teil);
        if (gemerkt) return gemerkt;
        const nein = (grund) => {
            throw new Error(`ortGesetz: der Teil \`ort\` abgelehnt — ${grund}`);
        };
        if (typeof teil.samen !== "string" || !teil.samen) nein("kein Samen des Planeten");
        if (typeof teil.version !== "string" || !teil.version) nein("keine VERSION des Planeten");
        for (const k of ["breite", "laenge", "zeitMa"]) if (!Number.isFinite(teil[k])) nein(`${k} ist keine Zahl`);
        if (teil.g !== undefined && !(teil.g > 0 && teil.g <= 30)) nein(`die Schwere g ${teil.g} liegt nicht in 0–30 m/s²`);
        const d = teil.delta;
        if (!d || typeof d !== "object") nein("kein Δ");
        for (const g of Object.keys(ORT_FELDER))
            for (const f of ORT_FELDER[g])
                if (!(d[g] && Number.isFinite(d[g][f]))) nein(`Δ ${g}.${f} fehlt`);
        if (!(d.klima.spendeVerh >= 0)) nein(`Δ klima.spendeVerh ${d.klima.spendeVerh} (≥ 0)`);
        for (const f of ORT_FELDER.wuchs) if (!(d.wuchs[f] >= 0)) nein(`Δ wuchs.${f} ${d.wuchs[f]} (≥ 0)`);
        if (![-1, 0, 1].includes(d.eis.zeit)) nein(`Δ eis.zeit ${d.eis.zeit} (−1, 0 oder 1)`);
        if (!d.wildnis || typeof d.wildnis !== "object") nein("Δ wildnis fehlt");
        for (const id of Object.keys(d.wildnis)) {
            if (!LANDFORM_REGLER.some((r) => r.id === id) && !ORT_GEOLOGIE.some((r) => r.id === id))
                nein(`Δ des unbekannten Reglers „${id}"`);
            if (!Number.isFinite(d.wildnis[id])) nein(`Δ wildnis.${id} ist keine Zahl`);
        }
        const H = ortGesetz(null);
        const T = H.klimaHeute;
        const k = d.klima;
        const klimaHeute = Object.freeze(
            Object.assign({}, T, {
                sommer: T.sommer + k.sommer,
                winter: T.winter + k.winter,
                tagAmp: T.tagAmp + k.tagAmp,
                sommerPhase: (((T.sommerPhase + k.sommerPhase) % 1) + 1) % 1,
                spendeMm: T.spendeMm * k.spendeVerh,
                niederschlagMm: niederschlagAmOrt(d.wetter.regenQuote),
            })
        );
        if (!(klimaHeute.tagAmp >= 0)) nein(`der Tagesgang am Ort ist ${klimaHeute.tagAmp} K`);
        const ohneBand = {
            kuehlungKJeM: H.kuehlungKJeM,
            meerUnterBasisM: H.meerUnterBasisM - d.meer.waterLevelM,
            regler: LANDFORM_REGLER,
            klimaHeute,
            schneeBandM: 0,
        };
        const linie = (O) => schneeLinie({ waterLevel: 0, ort: O }, O.klimaHeute.sommerPhase);
        const tafel = Object.freeze(
            Object.assign(ohneBand, {
                spendeVerh: k.spendeVerh,
                schneeBandM: linie(ohneBand) - linie(H),
                eis: Math.min(1, Math.max(0, H.eis + d.eis.zeit)),
                wetter: Object.freeze({ regenQuote: d.wetter.regenQuote, sturmQuote: d.wetter.sturmQuote, nebelQuote: d.wetter.nebelQuote }),
                wuchs: ortWuchs(klimaHeute, teil.zeitMa, d.wuchs),
                siedlung: ortSiedlung(teil.zeitMa, ortWuchs(klimaHeute, teil.zeitMa, d.wuchs), false),
                reglerDelta: Object.freeze(Object.assign({}, d.wildnis)),
                teil,
                marke: `o${(saatHash(JSON.stringify(teil)) >>> 0).toString(36)}`,
            })
        );
        ORT_JE.set(teil, tafel);
        return tafel;
    }
    // DAS KLIMA DES PLANS (kultur-aus-klima, die EINE Tafel, die der Mensch am Ort liest): aus dem Ort-Gesetz `O` (`ortGesetz(teil)`)
    // das Tagesmittel des kältesten und des wärmsten Monats am Meer (°C), die Wasser-Spende relativ zur Heimat, der Niederschlag im
    // Jahr (mm) und der Schneefall am Meer im Mittel des Jahres (mm Wasser je Tag: der Fall des Pegels über seine Frosttage,
    // `schneeFall`). Die Heimat: −4 / 18 °C, 547,5 mm, 0,42 mm/Tag (102 Frosttage). Leser: der Wirt (`_siedlungKlima`, der Eingang
    // jedes Plans ohne Wort) und die Linsen, die einen Plan an einem Ort rechnen (gate:settlement Teil R).
    function ortKlima(O) {
        if (!O || !O.klimaHeute) throw new Error("gelaende-core ortKlima: kein Ort-Gesetz (`ortGesetz(teil)`)");
        const k = O.klimaHeute;
        const L = { waterLevel: 0, ort: O };
        const W = schneeFall(L, temperaturFeld(L, 0, 0));
        return {
            winter: k.winter,
            sommer: k.sommer,
            spendeVerh: O.spendeVerh,
            niederschlagMm: k.niederschlagMm,
            schneeMmTag: W ? (W.voll * 1000) / k.jahrTage : 0,
        };
    }
    // Das Ort-Gesetz der Lage — Pflicht wie ihr Meer: ohne `L.ort` bricht der Leser beim Namen, nie das Klima der Heimat als Ersatz.
    function ortDer(L) {
        const O = L.ort;
        if (!O || !O.klimaHeute) throw new Error("gelaende-core: die Lage trägt kein Ort-Gesetz (`ort`, die Tafel `ortGesetz`)");
        return O;
    }
    // DIE LANDMARKE FOLGT DER GEOLOGIE (landmarken-geologie): wie dicht eine Fels-Landmarke steht, ist ein Gesetz des Orts, nie ein
    // Wurf der Streu — je km² aus der Gesteinsklasse (`stil` der Großform: das Tafelland aus harter und weicher Lage, der Sandstein
    // der Schichtstufe) und dem Klima des Orts (`wuchs.decke`: die Krautschicht aus Niederschlag gegen Verdunstung, trocken = 1 − decke).
    //   felsbogen  nur im Tafelland: feucht 0,85 je km² (Red River Gorge, USFS, Stand 2026: > 100 Bögen auf 29 000 acres =
    //              117 km²) bis trocken 6,5 je km² (Arches, NPS, Stand 2026: > 2 000 Bögen auf 76 519 acres = 310 km², die
    //              dichteste Bogen-Landschaft der Erde)
    //   felsturm   im Tafelland 3,1 je km² (Sächsische Schweiz: 1 134 freistehende Klettergipfel, Sächsischer Bergsteigerbund,
    //              Stand 2026, auf 363 km² Naturraum, LfULG), sonst der Tor auf Kuppe und Rücken 0,17 je km² (Dartmoor, DNPA,
    //              Stand 2026: > 160 Tors auf 954 km²)
    // Die Glut wirft kein Gesetz des Orts: ein Feuer ohne Menschen ist keine Landmarke (die Feuerstelle ist Bau). → { felsbogen,
    // felsturm } je km² an (x, z). Leser: die Saat des Wirts (`_landmarkeChunk`) und ihr Richter (scripts/diag-phyto-tree.cjs).
    const LANDMARKE = Object.freeze({
        felsbogen: Object.freeze({ feucht: 0.85, trocken: 6.5 }),
        felsturm: Object.freeze({ tafel: 3.1, sockel: 0.17 }),
    });
    function landmarke(L, x, z, aus) {
        const o = aus || {};
        const stil = grossformAus(L, x, z).stil;
        const trocken = 1 - Math.min(1, Math.max(0, ortDer(L).wuchs.decke));
        const B = LANDMARKE.felsbogen,
            T = LANDMARKE.felsturm;
        o.felsbogen = stil * (B.feucht + (B.trocken - B.feucht) * trocken);
        o.felsturm = stil * T.tafel + (1 - stil) * T.sockel;
        return o;
    }
    // DAS ERBGUT DES ORTS (Reise, Schnitt 2): der Wildnis-Term der Heimat (ihre Normalform `heimTerme`, `erbgutNormal`) plus das
    // Δ der Regler des Orts, je Regler geklemmt auf seine Zeile (fehlt er der Heimat: sein def) — EIN Wildnis-Term, die Bühnen-Terme
    // der Heimat (Insel, Rampe, …) stehen an ihren Orten und reisen nicht. Die Geburt der Reise-Welt schreibt es EINMAL in ihr Gesetz
    // (`gesetz.gelaende`): jeder Leser des Erbguts (Wirt, Faden, Netz, Wand, Studio) liest dann die Welt, keiner rechnet Δ nach.
    // `gross` (optional): das Feld der Planeten-Höhe des Orts (planet-core `planetGrossFeld`), der Groß-Term der Großform
    function ortErbgut(heimTerme, reglerDelta, gross) {
        const w = heimTerme && heimTerme[0];
        if (!w || w.art !== "wildnis") throw new Error("ortErbgut: die Heimat trägt keinen Wildnis-Term");
        if (!reglerDelta || typeof reglerDelta !== "object") throw new Error("ortErbgut: das Δ der Regler fehlt");
        const t = { art: "wildnis" };
        for (const r of LANDFORM_REGLER) {
            const h = w[r.id] !== undefined ? w[r.id] : r.def;
            const dr = reglerDelta[r.id];
            if (dr !== undefined && !Number.isFinite(dr)) throw new Error(`ortErbgut: Δ ${r.id} ist keine Zahl`);
            const v = dr === undefined ? h : h + dr;
            t[r.id] = Math.min(r.max, Math.max(r.min, v));
        }
        for (const r of ORT_GEOLOGIE) {
            const dr = reglerDelta[r.id];
            if (dr === undefined) {
                if (w[r.id] !== undefined) t[r.id] = w[r.id];
                continue;
            }
            if (!Number.isFinite(dr)) throw new Error(`ortErbgut: Δ ${r.id} ist keine Zahl`);
            const v = (w[r.id] !== undefined ? w[r.id] : r.def) + dr;
            t[r.id] = Math.min(r.max, Math.max(r.min, v));
        }
        if (gross !== undefined) t.gross = gross;
        return { terme: [t] };
    }
    function planNormal(roh) {
        const nein = (grund) => {
            throw new Error(`Gelände-Plan abgelehnt: ${grund}`);
        };
        if (!roh || typeof roh !== "object") nein("kein Objekt");
        if (roh.art !== PLAN_ART) nein(`die Art ist „${roh.art}", nicht „${PLAN_ART}"`);
        if (roh.v !== PLAN_VERSION) nein(`Version ${roh.v} (dieser Build liest ${PLAN_VERSION})`);
        if (typeof roh.saat !== "string" || !/^[A-Za-z0-9:._-]{1,64}$/.test(roh.saat))
            nein("die Saat ist kein Name (1–64 Zeichen aus A–Z a–z 0–9 : . _ -)");
        const rg = roh.regler;
        if (!rg || typeof rg !== "object" || Array.isArray(rg)) nein("keine Regler");
        for (const k of Object.keys(rg)) if (!LANDFORM_REGLER.some((r) => r.id === k)) nein(`unbekannter Regler „${k}"`);
        const regler = {};
        for (const r of LANDFORM_REGLER) {
            const v = rg[r.id];
            if (v === undefined) regler[r.id] = r.def;
            else if (typeof v !== "number" || !Number.isFinite(v)) nein(`${r.id} ist keine Zahl`);
            else regler[r.id] = Math.min(r.max, Math.max(r.min, v));
        }
        return { art: PLAN_ART, v: PLAN_VERSION, saat: roh.saat, regler };
    }
    // Das Erbgut einer Plan-Welt (`worldMeta.erbgut` roh): EIN Wildnis-Term, der jeden Regler trägt.
    function planErbgut(plan) {
        const p = planNormal(plan);
        return { terme: [Object.assign({ art: "wildnis" }, p.regler)] };
    }
    // DIE LAGE AUS IHREM ABBILD — EINE Rechnung für jede Lage, die `hoehe` liest: die Welt (`_gelaende`, ihr Rausch-Strom),
    // der Worker der Welt (`voxel-worker` applyStateSnapshot), der Plan (`planLage`), der Makro-Worker des Studios (A = die
    // gebaute Welt aus ihrem Abbild, B = der Entwurf) und die Gelände-Linse (`diag-worker-dichte --realismus`). Das Abbild
    // ist reine Daten (es reist per postMessage): Saat, Basis, Wasserspiegel, Erbgut-Normalform, Kachel-Kante.
    function lageRausch(seed, Rausch) {
        return new Rausch(String(seed) + GRUND.strom);
    }
    function lageAbbild(L) {
        return {
            seed: String(L.seed),
            baseHeight: L.baseHeight,
            waterLevel: L.waterLevel,
            ort: ortDer(L).teil,
            erbgut: { terme: L.erbgut.terme, wildnis: L.erbgut.wildnis },
            regionSize: L.regionSize,
        };
    }
    function lageAus(a, Rausch) {
        if (!("ort" in a)) throw new Error("gelaende-core lageAus: das Abbild trägt keinen Teil `ort` (die Heimat: null)");
        return {
            ort: ortGesetz(a.ort),
            seed: a.seed,
            noise: lageRausch(a.seed, Rausch),
            baseHeight: a.baseHeight,
            waterLevel: a.waterLevel,
            erbgut: a.erbgut,
            regionSize: a.regionSize,
        };
    }
    // Das Abbild der Welt, die ein Plan gebiert (`_weltAusPlan`): Saat des Plans, der Grund (`GRUND`), EIN Wildnis-Term.
    function planAbbild(plan) {
        const p = planNormal(plan);
        return {
            seed: p.saat,
            baseHeight: GRUND.basis,
            waterLevel: GRUND.basis - GRUND.meerUnterBasis,
            ort: null,
            erbgut: { terme: erbgutNormal(planErbgut(p)), wildnis: 1 },
            regionSize: GRUND.kachel,
        };
    }
    // Die Gelände-Lage einer Plan-Welt, wie die Welt sie nach dem Import liest — `Rausch` ist der SimplexNoise-Konstruktor
    // des Wirts (vendor/simplex-noise.js).
    function planLage(plan, Rausch) {
        return lageAus(planAbbild(plan), Rausch);
    }

    // ===== DIE HYDROSPHÄRE (Karte hydro-faden): das Drainage-Netz einer Region als reine Daten =====
    // Flüsse · Seen · Wasserfälle · der Kanal-Index · das Wasser-Feld einer Region der Kante `H.regionSize` — f(L, H, boden,
    // origin): `L` die Lage, `H` das Gesetz der Hydrosphäre des Wirts (Stamm `HYDROSPHERE`; der Faden bekommt dasselbe Objekt),
    // `boden(x, z)` die gebaute Fläche des Wirts (voxel-worker `voxelSurfaceY`, er hält den Kanal der Hydrosphäre während des
    // Baus aus), `origin` null für die Heimat um den Ursprung, sonst die Ecke einer fernen Kachel. Flow-Accumulation aus der
    // Saat, keine Live-Simulation → multiplayer-sicher. Es rechnet der voxel-worker vor dem ersten Chunk (Lehre 14), der
    // Haupt-Faden empfängt das Ergebnis per Transfer (Lehre 24); bis zur Karte hydro-faden rechnete der Stamm es synchron im
    // Haupt-Faden (`_computeHydrosphere`: Kalt-Boot 168 ms, je ferne Kachel 235 ms).
    function hydrosphaere(L, H, boden, origin) {
        const ctx = hydroInit(L, H, origin);
        hydroMarkOcean(ctx);
        hydroPriorityFlood(ctx, H);
        const lakes = hydroExtractLakes(ctx, H);
        seeBilanz(ctx, lakes, ortDer(L).wuchs.bilanz, H);
        const rivers = hydroNetzFluesse(ctx, L, H);
        // DIE LAG-KLASSE JEDES SEES (`pegelHub`): die des langsamsten Zuflusses an seiner Mündung — ohne Zufluss die seiner Fläche
        // (Einzugsgebiet und Länge nach Hack aus ihr)
        for (const lk of lakes) {
            const A = lk.cells.length * ctx.cell * ctx.cell;
            lk.j = laufKlasse(A, hackLaenge(A));
        }
        for (const rv of rivers) if (rv.see >= 0 && lakes[rv.see]) lakes[rv.see].j = Math.max(lakes[rv.see].j, rv.seeJ);
        // Jeder Fluss-Punkt bekommt seine ECHTE Voxel-Surface-Höhe (`voxelY`): geroutet wird auf der glatten
        // Makro-Surface, Wasserfälle leben aber an den echten Klippen — das Ribbon hängt am Voxel-Relief.
        hydroSampleRiverSurfaces(rivers, boden);
        // Der Spiegel jedes Fluss-Punkts (stromab nie steigend, quer waagrecht) — das Bett folgt ihm (Carve).
        hydroRiverSpiegel(ctx, H, rivers, boden);
        const waterfalls = hydroExtractWaterfalls(ctx, H, rivers);
        const { dim, surf, waterLevel, lakeOf, isOcean } = ctx;
        let landCells = 0;
        let lakeCells = 0;
        let seaCells = 0;
        let surfMin = Infinity;
        let surfMax = -Infinity;
        for (let idx = 0; idx < dim * dim; idx++) {
            const s = surf[idx];
            if (s < surfMin) surfMin = s;
            if (s > surfMax) surfMax = s;
            if (lakeOf[idx] >= 0) lakeCells++;
            if (isOcean[idx]) {
                seaCells++;
                continue;
            }
            const i = idx % dim;
            const j = (idx / dim) | 0;
            if (i === 0 || j === 0 || i === dim - 1 || j === dim - 1) continue;
            landCells++;
        }
        // Diagnostik: steilstes Fluss-Segment der Voxel-Surface (Tuning-Anker für `waterfallSlope`) +
        // Netz-Vermessung (Fluss-Längen, See-Größen: echte Flüsse oder Pfützen-Kette?).
        let lakeCellsMax = 0;
        for (let li = 0; li < lakes.length; li++) {
            const c = lakes[li].cells ? lakes[li].cells.length : 0;
            if (c > lakeCellsMax) lakeCellsMax = c;
        }
        let riverMaxSlope = 0;
        let riverMaxDrop = 0;
        let riverPointsTotal = 0;
        let riverLenMax = 0;
        // die Breite des kleinsten vollen Flusses (Leser: die Quell-Hülle der Wasser-Linse)
        let bettMin = Infinity;
        for (let ri = 0; ri < rivers.length; ri++) {
            const pts = rivers[ri].points;
            riverPointsTotal += pts.length;
            if (pts.length > riverLenMax) riverLenMax = pts.length;
            for (const p of pts) if (p.quelle === 1 && p.width < bettMin) bettMin = p.width;
            for (let k = 0; k + 1 < pts.length; k++) {
                const a = pts[k];
                const b = pts[k + 1];
                const ay = typeof a.voxelY === "number" ? a.voxelY : a.y;
                const by = typeof b.voxelY === "number" ? b.voxelY : b.y;
                const drop = ay - by;
                if (drop <= 0) continue;
                const horiz = Math.hypot(b.x - a.x, b.z - a.z) || ctx.cell;
                if (drop / horiz > riverMaxSlope) riverMaxSlope = drop / horiz;
                if (drop > riverMaxDrop) riverMaxDrop = drop;
            }
        }
        // V9.43-d — den Carve-Index aus dem fertigen Netz bauen (Fluss-Bucket-
        // Grid + See-Cut-Feld); die Dichte des Wirts liest ihn beim Meshen.
        const carve = hydroBuildCarveIndex(ctx, H, rivers, lakes);
        // V9.49-a/e — das vereinte Wasser-Feld.
        const water = hydroBuildWaterField(ctx, lakes);
        return {
            ready: true,
            originX: ctx.originX,
            originZ: ctx.originZ,
            size: ctx.size,
            cell: ctx.cell,
            dim: ctx.dim,
            rivers,
            lakes,
            waterfalls,
            kanal: carve.kanal,
            bucketSize: carve.bucketSize,
            bucketsDim: carve.bucketsDim,
            lakeBedCell: carve.lakeBedCell,
            lakeW: carve.lakeW,
            lakeNear: carve.lakeNear,
            water,
            stats: {
                cells: dim * dim,
                landCells,
                lakeCells,
                seaCells,
                bettMin: Number.isFinite(bettMin) ? Math.round(bettMin * 100) / 100 : null,
                waterLevel: Math.round(waterLevel),
                surfMin: Math.round(surfMin),
                surfMax: Math.round(surfMax),
                riverMaxSlope: Math.round(riverMaxSlope * 100) / 100,
                riverMaxDrop: Math.round(riverMaxDrop * 10) / 10,
                riverPointsTotal,
                riverLenMax,
                lakeCellsMax,
            },
        };
    }

    // DIE BETT-TIEFE eines Fluss-Punkts (der EINE Leser): carveBedMin + carveBedK · volle Breite, an der Quelle mit ihrem
    // Anteil (W-F5: eine Quelle ist ein Rinnsal, nie ein 1,4-m-Graben aus dem Nichts). Leser: `hydroRiverSpiegel`,
    // `hydroBuildCarveIndex` (seg.dA/dB → der Kanal des Wirts) und der Stamm (`AnazhRealm._flussTiefe`).
    function flussTiefe(H, p) {
        const q = p.quelle;
        if (!(q > 0 && q <= 1)) throw new Error(`gelaende-core flussTiefe: Fluss-Punkt ohne Quell-Anteil (quelle = ${q})`);
        return Math.min(H.kanalTiefe, (H.carveBedMin + (H.carveBedK * p.width) / q) * q);
    }

    // DAS GLOBALE WASSER-Y-BAND über alle Regionen (Heimat und Kacheln): top = der höchste Spiegel JEDES Wasser-Körpers
    // (`waterLevel`, jeder See, jeder Punkt jedes Flusses) + 10 m, bottom = waterLevel − 10 m. Zellen außerhalb klassifiziert
    // der Wirt ohne Dichte-Probe (darüber AIR, darunter WATER). Leser: Stamm `_computeHydroBand`, Faden `hydroBandNeu` —
    // dasselbe Band in beiden (die Fluss-Spiegel gehören hinein, K16).
    function hydroBand(waterLevel, regionen) {
        let topY = waterLevel;
        for (const h of regionen) {
            if (!h) continue;
            if (Array.isArray(h.lakes))
                for (const lake of h.lakes) if (Number.isFinite(lake.level) && lake.level > topY) topY = lake.level;
            if (Array.isArray(h.rivers))
                for (const fluss of h.rivers)
                    for (const p of fluss.points || []) if (Number.isFinite(p.S) && p.S > topY) topY = p.S;
        }
        return { top: topY + 10, bottom: waterLevel - 10 };
    }

    // Phase 1 — Surface-Sampling: Region-Raster mit der Höhe `hoehe` OHNE Detail-Oktave
    // (`includeDetail=false`): die aliast bei 16-m-Abtastung (±4 m, λ~22 m) und übertrifft das Makro-
    // Gefälle je Zelle — die Drainage folgte dem Rauschen. Keine 3D-Roughness/Höhlen; 3 Noise-Calls je
    // Zelle. Der Wirt hält den Kanal der Hydrosphäre während des Baus aus (kein Carve-Zirkel).
    function hydroInit(L, H, origin) {
        const base = L.baseHeight || 0;
        let waterLevel = L.waterLevel;
        if (typeof waterLevel !== "number" || !Number.isFinite(waterLevel)) {
            waterLevel = base - GRUND.meerUnterBasis;
        }
        const size = H.regionSize;
        const cell = H.cell;
        const dim = Math.max(8, Math.round(size / cell));
        // A3 (V18.132) — parametrisierter Ursprung: ohne `origin` die Heimat-
        // Region (bit-identisch zu immer); mit `origin` eine ferne KACHEL
        // (seed-deterministisch — f(seed, Kachel-Koordinate), nie Spieler-Pfad).
        const originX = origin && Number.isFinite(origin.x) ? origin.x : -size / 2;
        const originZ = origin && Number.isFinite(origin.z) ? origin.z : -size / 2;
        const n = dim * dim;
        const raw = new Float64Array(n);
        for (let j = 0; j < dim; j++) {
            for (let i = 0; i < dim; i++) {
                const s = hoehe(L, originX + (i + 0.5) * cell, originZ + (j + 0.5) * cell, false);
                raw[j * dim + i] = Number.isFinite(s) ? s : base - 52;
            }
        }
        const surf = hydroBlur(raw, dim);
        return {
            base,
            waterLevel,
            size,
            cell,
            dim,
            originX,
            originZ,
            surf,
            isOcean: null,
            filled: null,
            lakeOf: null,
        };
    }

    // 3×3-Box-Blur übers Höhen-Raster (Rand-clamp; Ränder sind ohnehin Priority-Flood-Auslässe) —
    // Schutz gegen Aliasing-Reste der ridged-Oktave.
    function hydroBlur(src, dim) {
        const out = new Float64Array(dim * dim);
        for (let j = 0; j < dim; j++) {
            for (let i = 0; i < dim; i++) {
                let sum = 0;
                let cnt = 0;
                for (let dj = -1; dj <= 1; dj++) {
                    for (let di = -1; di <= 1; di++) {
                        const ni = i + di;
                        const nj = j + dj;
                        if (ni < 0 || nj < 0 || ni >= dim || nj >= dim) continue;
                        sum += src[ni + nj * dim];
                        cnt++;
                    }
                }
                out[i + j * dim] = sum / cnt;
            }
        }
        return out;
    }

    // Phase 1.5 — Ozean-Maske: Ozean = die mit dem Region-RAND verbundene Komponente der Zellen unter
    // Meeresspiegel; eine Binnen-Mulde darunter ist ein abflussloses Becken (See). Sonst wäre jede
    // Senke ein Auslass und der Abfluss versickerte, statt sich zu Flüssen zu sammeln.
    function hydroMarkOcean(ctx) {
        const { dim, surf, waterLevel } = ctx;
        const n = dim * dim;
        const isOcean = new Uint8Array(n);
        const stack = [];
        for (let j = 0; j < dim; j++) {
            for (let i = 0; i < dim; i++) {
                const border = i === 0 || j === 0 || i === dim - 1 || j === dim - 1;
                if (!border) continue;
                const idx = i + j * dim;
                if (surf[idx] <= waterLevel && !isOcean[idx]) {
                    isOcean[idx] = 1;
                    stack.push(idx);
                }
            }
        }
        const NB = [
            [-1, -1],
            [0, -1],
            [1, -1],
            [-1, 0],
            [1, 0],
            [-1, 1],
            [0, 1],
            [1, 1],
        ];
        while (stack.length) {
            const c = stack.pop();
            const ci = c % dim;
            const cj = (c / dim) | 0;
            for (let k = 0; k < 8; k++) {
                const ni = ci + NB[k][0];
                const nj = cj + NB[k][1];
                if (ni < 0 || nj < 0 || ni >= dim || nj >= dim) continue;
                const nidx = ni + nj * dim;
                if (!isOcean[nidx] && surf[nidx] <= waterLevel) {
                    isOcean[nidx] = 1;
                    stack.push(nidx);
                }
            }
        }
        ctx.isOcean = isOcean;
    }

    // Phase 2 — Depression-Filling (Priority-Flood + ε, Barnes et al. 2014): Min-Heap mit Rand- +
    // Ozean-Zellen seeden, tiefste poppen, Nachbarn auf max(Höhe, Pop-Füllhöhe + ε) füllen. ε gibt jeder
    // Zelle Gefälle (D8 auch auf See-Flächen) und einen echt-tieferen Nachbarn. filled > surf = Seen.
    function hydroPriorityFlood(ctx, H) {
        const { dim, surf, isOcean, waterLevel } = ctx;
        const EPS = H.fillEpsilon;
        const n = dim * dim;
        const filled = new Float64Array(n);
        const visited = new Uint8Array(n);
        // Binärer Min-Heap in parallelen Arrays (Priorität + Zell-Index). Gleichstand nach Index →
        // deterministischer Pop (sonst hinge filled an der Heap-Reihenfolge).
        const hp = [];
        const hv = [];
        const less = (a, b) => hp[a] < hp[b] || (hp[a] === hp[b] && hv[a] < hv[b]);
        const swap = (a, b) => {
            const tp = hp[a];
            hp[a] = hp[b];
            hp[b] = tp;
            const tv = hv[a];
            hv[a] = hv[b];
            hv[b] = tv;
        };
        const push = (p, v) => {
            hp.push(p);
            hv.push(v);
            let c = hp.length - 1;
            while (c > 0) {
                const par = (c - 1) >> 1;
                if (!less(c, par)) break;
                swap(c, par);
                c = par;
            }
        };
        const pop = () => {
            const top = hv[0];
            const lastP = hp.pop();
            const lastV = hv.pop();
            if (hp.length) {
                hp[0] = lastP;
                hv[0] = lastV;
                let c = 0;
                for (;;) {
                    const l = c * 2 + 1;
                    const r = l + 1;
                    let s = c;
                    if (l < hp.length && less(l, s)) s = l;
                    if (r < hp.length && less(r, s)) s = r;
                    if (s === c) break;
                    swap(s, c);
                    c = s;
                }
            }
            return top;
        };
        for (let j = 0; j < dim; j++) {
            for (let i = 0; i < dim; i++) {
                const idx = i + j * dim;
                const border = i === 0 || j === 0 || i === dim - 1 || j === dim - 1;
                const sea = isOcean[idx] === 1;
                if (border || sea) {
                    // Ozean-Zellen werden auf den flachen Meeresspiegel
                    // geseedet; eine Rand-Land-Zelle auf ihre echte Höhe.
                    filled[idx] = sea ? waterLevel : surf[idx];
                    visited[idx] = 1;
                    push(filled[idx], idx);
                }
            }
        }
        const NB = [
            [-1, -1],
            [0, -1],
            [1, -1],
            [-1, 0],
            [1, 0],
            [-1, 1],
            [0, 1],
            [1, 1],
        ];
        while (hp.length) {
            const c = pop();
            const ci = c % dim;
            const cj = (c / dim) | 0;
            for (let k = 0; k < 8; k++) {
                const ni = ci + NB[k][0];
                const nj = cj + NB[k][1];
                if (ni < 0 || nj < 0 || ni >= dim || nj >= dim) continue;
                const nidx = ni + nj * dim;
                if (visited[nidx]) continue;
                filled[nidx] = Math.max(surf[nidx], filled[c] + EPS);
                visited[nidx] = 1;
                push(filled[nidx], nidx);
            }
        }
        ctx.filled = filled;
    }

    // Phase 5a — Seen: Komponenten der aufgefüllten Zellen (filled > surf, über Meereshöhe). Je See:
    // Füll-Level (≈ Überlauf-Höhe), Boden, Rand-Höhe, Bounding-Box, Zell-Indizes (für die See-Plane).
    // DER SEE FOLGT DER WASSER-BILANZ DES ORTS (Reise, w28-reise-ort; `ortGesetz(teil).wuchs.bilanz`, die Heimat 1): ein Becken
    // füllt den Anteil `bilanz` seiner Fläche bis zum Überlauf — die tiefsten Zellen (der Grund des Beckens) bleiben See, ihr
    // Spiegel steht auf der höchsten von ihnen; was trocken fällt, verlässt den See (`lakeOf` −1, kein Becken-Bett, das Wasser-Feld
    // trägt dort Land): das trockene Bett ist der Grund des Gesetzes, die Feuchte des Ufers folgt dem neuen Spiegel. Mindestens
    // `H.minLakeCells` Zellen bleiben (die Oase ist ein kleines Wasser, nie keines). Bis w28-reise-ort stand jeder See bis zum
    // Überlauf, und der Pegel senkte ihn höchstens um die Wassertiefe des Fluss-Betts (`pegelHubVon`: in der Wüste 0,6 m bei
    // 8 % Nässe). Leser: die Hydrosphäre (`hydrosphaere`, Heimat und Kacheln).
    function seeBilanz(ctx, lakes, bilanz, H) {
        if (!(bilanz < 1)) return;
        const { surf, filled, lakeOf } = ctx;
        for (const lk of lakes) {
            const n = lk.cells.length;
            const halten = Math.min(n, Math.max(H.minLakeCells, Math.ceil(Math.max(0, bilanz) * n)));
            if (halten >= n) continue;
            const reihe = lk.cells.slice().sort((a, b) => surf[a] - surf[b] || a - b);
            const bleibt = reihe.slice(0, halten);
            const level = surf[bleibt[halten - 1]] + 0.05;
            for (let k = halten; k < n; k++) {
                const c = reihe[k];
                lakeOf[c] = -1;
                filled[c] = surf[c];
            }
            for (const c of bleibt) filled[c] = level;
            let [minX, minZ, maxX, maxZ] = [Infinity, Infinity, -Infinity, -Infinity];
            for (const c of bleibt) {
                const wx = ctx.originX + ((c % ctx.dim) + 0.5) * ctx.cell;
                const wz = ctx.originZ + (((c / ctx.dim) | 0) + 0.5) * ctx.cell;
                minX = Math.min(minX, wx);
                maxX = Math.max(maxX, wx);
                minZ = Math.min(minZ, wz);
                maxZ = Math.max(maxZ, wz);
            }
            Object.assign(lk, { level, cells: bleibt, bbox: { minX, minZ, maxX, maxZ }, bettN: n - halten });
        }
    }
    function hydroExtractLakes(ctx, H) {
        const { dim, surf, filled, isOcean } = ctx;
        const n = dim * dim;
        const TOL = 0.02;
        const lakeOf = new Int32Array(n).fill(-1);
        const lakes = [];
        // ein See ist eine aufgefüllte Zelle (filled > surf), die NICHT
        // Ozean ist — ein abflussloses Becken, das das Priority-Flood füllte
        // (auch eines unter Meereshöhe — wie das Tote Meer).
        const isLakeCell = (idx) => !isOcean[idx] && filled[idx] > surf[idx] + TOL;
        const NB = [
            [-1, -1],
            [0, -1],
            [1, -1],
            [-1, 0],
            [1, 0],
            [-1, 1],
            [0, 1],
            [1, 1],
        ];
        for (let start = 0; start < n; start++) {
            if (lakeOf[start] >= 0 || !isLakeCell(start)) continue;
            const id = lakes.length;
            const cells = [];
            const stack = [start];
            lakeOf[start] = id;
            let floorY = Infinity;
            let level = Infinity;
            let minX = Infinity;
            let minZ = Infinity;
            let maxX = -Infinity;
            let maxZ = -Infinity;
            while (stack.length) {
                const c = stack.pop();
                cells.push(c);
                if (surf[c] < floorY) floorY = surf[c];
                if (filled[c] < level) level = filled[c];
                const ci = c % dim;
                const cj = (c / dim) | 0;
                const wx = ctx.originX + (ci + 0.5) * ctx.cell;
                const wz = ctx.originZ + (cj + 0.5) * ctx.cell;
                if (wx < minX) minX = wx;
                if (wx > maxX) maxX = wx;
                if (wz < minZ) minZ = wz;
                if (wz > maxZ) maxZ = wz;
                for (let k = 0; k < 8; k++) {
                    const ni = ci + NB[k][0];
                    const nj = cj + NB[k][1];
                    if (ni < 0 || nj < 0 || ni >= dim || nj >= dim) continue;
                    const nidx = ni + nj * dim;
                    if (lakeOf[nidx] < 0 && isLakeCell(nidx)) {
                        lakeOf[nidx] = id;
                        stack.push(nidx);
                    }
                }
            }
            // Mikro-Senken (< minLakeCells) sind keine Seen: gefüllt bleibt die Drainage korrekt, aber sie
            // werden nicht gelistet + lakeOf zurückgesetzt (Fluss darf hindurch) — sonst hunderte Geister-Seen.
            if (cells.length < H.minLakeCells) {
                for (let ci2 = 0; ci2 < cells.length; ci2++) lakeOf[cells[ci2]] = -1;
                continue;
            }
            // Rand-Höhe: kleinste Füllhöhe der Nicht-See-Nachbarn ringsum.
            // Der See füllt bis zu seinem Überlauf — level ≈ rimY.
            let rimY = Infinity;
            for (let ci2 = 0; ci2 < cells.length; ci2++) {
                const c = cells[ci2];
                const ci = c % dim;
                const cj = (c / dim) | 0;
                for (let k = 0; k < 8; k++) {
                    const ni = ci + NB[k][0];
                    const nj = cj + NB[k][1];
                    if (ni < 0 || nj < 0 || ni >= dim || nj >= dim) continue;
                    const nidx = ni + nj * dim;
                    // nur der Nicht-See-, Nicht-Ozean-Rand zählt — der
                    // Überlauf läuft über Land zum Abfluss, nicht in den Ozean.
                    if (lakeOf[nidx] !== id && !isOcean[nidx] && filled[nidx] < rimY) {
                        rimY = filled[nidx];
                    }
                }
            }
            lakes.push({
                id,
                level,
                floorY,
                rimY: Number.isFinite(rimY) ? rimY : level,
                cells,
                bbox: { minX, minZ, maxX, maxZ },
            });
        }
        ctx.lakeOf = lakeOf;
        return lakes;
    }

    // Phase 5b — DIE FLÜSSE SIND DAS NETZ DES GESETZES (K16): die Läufe der Ebenen 0 und 1 aus gelaende-core
    // (`flussLaeufe`) — dasselbe Netz, das die Täler schneidet; die Hydrosphäre rechnet kein zweites (bis K16 eine D8-
    // Akkumulation auf der geglätteten Makro-Fläche: ihr Kanal fräste den gebauten Boden quer durch Hänge und Ebenen, 3,94
    // Senken > 1 m je km² und 1 Dorfplatz gegen 0,26 und 6 ohne ihn). Je Glied die Punkte seiner BAHN (der Mäander des
    // Gesetzes, `bahn`: Abstand ≤ Zelle auf dem Bogen; ein geteilter Unterlauf trägt dieselben Punkte); `y` die Sohle des
    // Gesetzes am Ort der Sehne (stromab streng fallend), die Richtung die der Bahn, die Breite aus dem Einzugsgebiet (Kern
    // `flussBreite`), an der Quelle das Rinnsal (W-F5: quellBett + quellWeitung je Meter Bogen). Ein Lauf endet am Meer, am
    // See (`mouth` "see", `seeY` sein Spiegel, `see` sein Index, `seeA` und `seeJ` Einzugsgebiet und Lag-Klasse an der Mündung),
    // als Zufluss auf der Bahn seines Hauptlaufs ("zufluss") oder am Rand der Kachel. Je Punkt die Lag-Klasse `j` seines Laufs
    // (`laufKlasse`: das Einzugsgebiet des Glieds, die Lauflänge = die Bahn ab dem Anfang des Laufs + die Länge nach Hack davor).
    function hydroNetzFluesse(ctx, L, H) {
        const { dim, cell, originX, originZ, size, filled, lakeOf, isOcean } = ctx;
        const laeufe = flussLaeufe(L, originX, originZ, originX + size, originZ + size, cell);
        const zelle = (x, z) => {
            const i = Math.floor((x - originX) / cell);
            const j = Math.floor((z - originZ) / cell);
            return i >= 0 && j >= 0 && i < dim && j < dim ? i + j * dim : -1;
        };
        const rivers = [];
        for (const lf of laeufe) {
            let lauf = lf.quelle ? 0 : Infinity;
            let weg = hackLaenge(lf.glieder[0].A);
            let points = [];
            let mouth = null;
            let seeY = NaN;
            let see = null;
            const abschluss = (m) => {
                if (points.length >= 2) {
                    const rv = { points, mouth: m };
                    if (m === "see" && Number.isFinite(seeY)) Object.assign(rv, { seeY }, see);
                    if (lf.term) rv.term = lf.term; // der Lauf eines Terms (die Klamm `rinne`): Gesetz des Erbguts, kein Wurf des Feldes
                    rivers.push(rv);
                }
                points = [];
            };
            for (let g = 0; g < lf.glieder.length && !mouth; g++) {
                const gl = lf.glieder[g];
                const B = gl.bahn;
                const voll = flussBreite(gl.A);
                const bis = g === lf.glieder.length - 1 ? B.length : B.length - 1;
                for (let m = 0; m < bis; m++) {
                    const { t, x, z } = B[m];
                    const idx = zelle(x, z);
                    if (idx < 0) {
                        abschluss("border");
                        continue;
                    }
                    if (isOcean[idx]) {
                        mouth = "sea";
                        break;
                    }
                    if (lakeOf[idx] >= 0) {
                        mouth = "see";
                        seeY = filled[idx];
                        see = { see: lakeOf[idx], seeA: gl.A, seeJ: laufKlasse(gl.A, weg + B[m].s) };
                        break;
                    }
                    const s = lauf + B[m].s;
                    const quelle = Math.min(1, (H.quellBett + H.quellWeitung * s) / voll);
                    points.push({
                        x,
                        z,
                        y: gl.ba + (gl.bb - gl.ba) * t,
                        width: voll * quelle,
                        quelle,
                        flowX: B[m].fx,
                        flowZ: B[m].fz,
                        inLake: false,
                        j: laufKlasse(gl.A, weg + B[m].s),
                        kn: gl.kn === undefined ? NaN : gl.kn,
                    });
                }
                lauf += B[B.length - 1].s;
                weg += B[B.length - 1].s;
            }
            const ende = { meer: "sea", see: "see", muendung: "zufluss" };
            abschluss(mouth || ende[lf.ende] || "border");
        }
        return rivers;
    }

    // Phase 5c-Vorbereitung: jeder Fluss-Punkt bekommt `voxelY` = die gebaute Fläche `boden` an seiner Position.
    // Geroutet wird auf der glatten Makro-Surface, gerendert + nach Wasserfällen gesucht auf der
    // echten; der Wirt hält den Kanal aus → un-gecarvte Surface (kein Zirkel).
    function hydroSampleRiverSurfaces(rivers, boden) {
        for (let ri = 0; ri < rivers.length; ri++) {
            const pts = rivers[ri].points;
            for (let k = 0; k < pts.length; k++) {
                const p = pts[k];
                if (p.inLake) {
                    // V9.46 — im See ist die Wasser-Oberfläche der Füllstand
                    // (`p.y`), NICHT die gecarvte Bett-Surface — sonst meldete
                    // der Wasserfall-Scan einen Sturz am flachen See-Boden.
                    p.voxelY = p.y;
                    continue;
                }
                const v = boden(p.x, p.z);
                p.voxelY = Number.isFinite(v) ? v : p.y;
            }
        }
    }

    // DER FLUSS-SPIEGEL (Welle L, Q7-Gestalt, W-F1/F2/F3): je Fluss-Punkt der Spiegel `S` — stromab nie steigend,
    // quer waagrecht; das Bett folgt ihm (`_hydrosphereCarveAt`). Ziel je Punkt: das tiefste Ufer seines Querschnitts
    // (die ungecarvte Voxel-Fläche in der Mitte und an beiden Kanal-Kanten, halbe Breite + Bank-Rampe) minus dem
    // Freibord-Anteil der Bett-Tiefe; die Folge ist die monotone Ausgleichs-Kurve (PAVA, kleinste Quadrate) je Reach
    // zwischen zwei Seen — der Kanal schneidet Buckel und überbrückt Senken, beides so wenig wie möglich. Ein Reach endet
    // nie unter dem See, in den er mündet (oder dem Meer), und beginnt nie über dem See, aus dem er kommt. Geteilte
    // Unterläufe (zwei Quellen, ein Fluss) tragen EIN S: die längsten Flüsse zuerst, ein Zufluss endet am Spiegel seiner
    // Mündung. Bis V18.531 war der Spiegel die Makro-Höhe des Orts plus ein Buckel (14,3 % der Lauf-Schritte stiegen,
    // der Querschnitt wölbte sich 1,55 m). Läuft im Bau (der Wirt hält den Kanal aus: die Ufer sind ungecarvt).
    function hydroRiverSpiegel(ctx, H, rivers, boden) {
        const schluessel = (p) => p.x + "," + p.z;
        const S = new Map();
        const ziel = (p) => {
            const D = flussTiefe(H, p);
            const rand = p.width * 0.5 + D / H.bankNeigung;
            let tief = Number.isFinite(p.voxelY) ? p.voxelY : p.y;
            for (let sg = -1; sg <= 1; sg += 2) {
                const v = boden(p.x - p.flowZ * rand * sg, p.z + p.flowX * rand * sg);
                if (Number.isFinite(v) && v < tief) tief = v;
            }
            return tief - H.spiegelFreibord * D;
        };
        // PAVA (pool adjacent violators): benachbarte Verletzer verschmelzen zu ihrem Mittel, bis die Folge nicht steigt.
        const pava = (t) => {
            const summe = [];
            const zahl = [];
            for (let i = 0; i < t.length; i++) {
                summe.push(t[i]);
                zahl.push(1);
                let n = summe.length;
                while (n > 1 && summe[n - 2] / zahl[n - 2] < summe[n - 1] / zahl[n - 1]) {
                    summe[n - 2] += summe[n - 1];
                    zahl[n - 2] += zahl[n - 1];
                    summe.pop();
                    zahl.pop();
                    n--;
                }
            }
            const aus = [];
            for (let b = 0; b < summe.length; b++) for (let i = 0; i < zahl[b]; i++) aus.push(summe[b] / zahl[b]);
            return aus;
        };
        const reihe = rivers.slice().sort((a, b) => b.points.length - a.points.length);
        // (1) die Ausgleichs-Kurve je Reach, mit den Schranken der Seen und der Mündung.
        const reaches = [];
        const deckel = new Map();
        for (const rv of reihe) {
            const P = rv.points;
            let k = 0;
            while (k < P.length) {
                if (P[k].inLake || S.has(schluessel(P[k]))) {
                    k++;
                    continue;
                }
                let e = k;
                while (e < P.length && !P[e].inLake && !S.has(schluessel(P[e]))) e++;
                const t = [];
                for (let i = k; i < e; i++) {
                    const p = P[i];
                    t.push(ziel(p));
                    // Die HEBUNG ist gedeckelt: der Kanal überbrückt eine Senke höchstens um eine Bett-Tiefe über ihrem
                    // Grund — tiefer (eine Schlucht) fällt der Fluss hinein und schneidet stromab.
                    const D = flussTiefe(H, p);
                    const mitte = Number.isFinite(p.voxelY) ? p.voxelY : p.y;
                    deckel.set(schluessel(p), mitte + (1 - H.spiegelFreibord) * D);
                }
                const f = pava(t);
                for (let i = k; i < e; i++) S.set(schluessel(P[i]), f[i - k]);
                reaches.push({ rv, k, e });
                k = e;
            }
        }
        // (2) der Deckel, dann stromab nie steigend: in Fluss-Reihenfolge (die Füllhöhe y fällt entlang des Flusses
        // strikt) gibt jeder Punkt sein Minimum an den nächsten weiter — über Zusammenflüsse, nie in einen See.
        const naechster = new Map();
        const punkte = new Map();
        for (const rv of rivers) {
            const P = rv.points;
            for (let i = 0; i < P.length; i++) {
                if (P[i].inLake) continue;
                punkte.set(schluessel(P[i]), P[i]);
                if (i + 1 < P.length && !P[i + 1].inLake) naechster.set(schluessel(P[i]), schluessel(P[i + 1]));
            }
        }
        for (const [key, d] of deckel) if (S.get(key) > d) S.set(key, d);
        const nachHoehe = [...punkte.keys()].sort((a, b) => punkte.get(b).y - punkte.get(a).y);
        for (const key of nachHoehe) {
            const n = naechster.get(key);
            if (n !== undefined && S.get(n) > S.get(key)) S.set(n, S.get(key));
        }
        // (3) die Schranken: nie unter dem See, in den der Reach mündet (oder dem Meer), nie über dem See, aus dem er
        // kommt (eine Konstante wahrt die Monotonie).
        for (const { rv, k, e } of reaches) {
            const P = rv.points;
            const oben = k > 0 && P[k - 1].inLake ? P[k - 1].y : Infinity;
            let unten = -Infinity;
            if (e < P.length) unten = P[e].inLake ? P[e].y : S.get(schluessel(P[e]));
            else if (rv.mouth === "sea") unten = ctx.waterLevel;
            else if (rv.mouth === "see" && Number.isFinite(rv.seeY)) unten = rv.seeY;
            for (let i = k; i < e; i++) {
                const key = schluessel(P[i]);
                S.set(key, Math.min(oben, Math.max(unten, S.get(key))));
            }
            // Der Abfluss beginnt bündig mit seinem See (sonst schnitte der Kanal den Becken-Rand auf den tieferen Lauf
            // und das See-Wasser stünde als Wand darüber); die Stufe liegt im ersten Segment.
            if (Number.isFinite(oben)) S.set(schluessel(P[k]), oben);
        }
        // (4) DIE FRÄSE DES BREITEREN (K16, W-F5): die Ufer eines Zuflusses liest `ziel` ungefräst — liegt er im Kanal oder
        // auf der Böschung eines BREITEREN Flusses, schneidet dessen Fräse den Boden unter ihn, und sein Wasser stand darüber
        // (am Ursprung 0,5–2,9 m tief statt des Rinnsals; im Kanal des Stamms hob es dessen Spiegel bis 0,71 m). Je Segment
        // des breiteren (die breitesten zuerst — ihr Spiegel steht dann fest) trägt jeder schmalere Punkt eines anderen Laufs
        // in seiner Reichweite höchstens die Kanal-Fläche des Segments (die Gestalt von `_hydrosphereCarveAt`) minus seinem
        // Freibord, nie weniger als den Spiegel des breiteren. Danach wieder stromab nie steigend.
        {
            const sN = H.bankNeigung;
            const sK = H.bankKruemmung;
            const fuss = H.bankRundung;
            const zelle = (x, z) =>
                Math.round((x - ctx.originX) / ctx.cell - 0.5) + "," + Math.round((z - ctx.originZ) / ctx.cell - 0.5);
            const raster = new Map();
            for (const [key, p] of punkte) {
                const zk = zelle(p.x, p.z);
                if (!raster.has(zk)) raster.set(zk, []);
                raster.get(zk).push(key);
            }
            const stromab = (kp, kz, n) => {
                for (let k = naechster.get(kp), g = 0; k !== undefined && g < n; k = naechster.get(k), g++)
                    if (k === kz) return true;
                return false;
            };
            const segmente = [...naechster.entries()].sort(
                (a, b) => (punkte.get(b[0]).width || 0) - (punkte.get(a[0]).width || 0)
            );
            let gekappt = false;
            for (const [ka, kb] of segmente) {
                const a = punkte.get(ka);
                const b = punkte.get(kb);
                if (!b) continue;
                const hwA = a.width * 0.5;
                const hwB = b.width * 0.5;
                const dA = flussTiefe(H, a);
                const dB = flussTiefe(H, b);
                const weit = Math.max(hwA + dA / sN, hwB + dB / sN) + H.dammBreite + H.bankWeite;
                const nZ = Math.ceil(weit / ctx.cell) + 1;
                const ia = Math.round((a.x - ctx.originX) / ctx.cell - 0.5);
                const ja = Math.round((a.z - ctx.originZ) / ctx.cell - 0.5);
                const ex = b.x - a.x;
                const ez = b.z - a.z;
                const len2 = ex * ex + ez * ez || 1;
                for (let dj = -nZ; dj <= nZ; dj++)
                    for (let di = -nZ; di <= nZ; di++) {
                        const liste = raster.get(ia + di + "," + (ja + dj));
                        if (!liste) continue;
                        for (const kp of liste) {
                            if (kp === ka || kp === kb) continue;
                            const p = punkte.get(kp);
                            let t = ((p.x - a.x) * ex + (p.z - a.z) * ez) / len2;
                            t = t < 0 ? 0 : t > 1 ? 1 : t;
                            const halfW = hwA + (hwB - hwA) * t;
                            if (!(p.width * 0.5 < halfW)) continue;
                            const D = dA + (dB - dA) * t;
                            const dK = halfW + D / sN;
                            const dist = Math.hypot(p.x - (a.x + ex * t), p.z - (a.z + ez * t));
                            if (dist >= dK + H.dammBreite + H.bankWeite) continue;
                            const spiegel = S.get(ka) + (S.get(kb) - S.get(ka)) * t;
                            if (!(S.get(kp) > spiegel)) continue;
                            if (stromab(kp, ka, nZ + 2)) continue; // der eigene Lauf mündet hier
                            const B = spiegel - (1 - H.spiegelFreibord) * D;
                            const u0 = dist - halfW;
                            let flaeche =
                                u0 <= -fuss
                                    ? B
                                    : u0 < fuss
                                      ? B + (sN * (u0 + fuss) * (u0 + fuss)) / (4 * fuss)
                                      : B + sN * u0;
                            if (dist > dK) flaeche += sK * (dist - dK) * (dist - dK);
                            const grenze = Math.max(spiegel, flaeche - H.spiegelFreibord * flussTiefe(H, p));
                            if (S.get(kp) > grenze) {
                                S.set(kp, grenze);
                                gekappt = true;
                            }
                        }
                    }
            }
            if (gekappt)
                for (const key of nachHoehe) {
                    const n = naechster.get(key);
                    if (n !== undefined && S.get(n) > S.get(key)) S.set(n, S.get(key));
                }
        }
        for (const rv of rivers) for (const p of rv.points) p.S = p.inLake ? p.y : S.get(schluessel(p));
    }

    // Phase 5c — Wasserfälle: Fluss-Läufe, deren SPIEGEL (`S`) steil fällt (Steigung > waterfallSlope, in Summe ≥
    // waterfallMinDrop) = ein Sturz; aufeinanderfolgende steile Segmente verschmelzen zu EINEM. Jedes Segment zählt
    // EINMAL: zwei Quellen teilen ihren Unterlauf, und der Sturz darin gehört beiden (bis V18.531 19 Einträge an 13 Orten,
    // W-F4).
    function hydroExtractWaterfalls(ctx, H, rivers) {
        const waterfalls = [];
        const yOf = (p) => (Number.isFinite(p.S) ? p.S : p.y);
        const gesehen = new Set();
        for (let ri = 0; ri < rivers.length; ri++) {
            const pts = rivers[ri].points;
            let runStart = -1; // Index des oberen Punkts des steilen Laufs
            const flush = (lowerK) => {
                if (runStart < 0) return;
                const a = pts[runStart];
                const b = pts[lowerK];
                const topY = yOf(a);
                const bottomY = yOf(b);
                if (topY - bottomY >= H.waterfallMinDrop) {
                    waterfalls.push({
                        x: (a.x + b.x) / 2,
                        z: (a.z + b.z) / 2,
                        topY,
                        bottomY,
                        width: a.width,
                        flowX: a.flowX || b.flowX,
                        flowZ: a.flowZ || b.flowZ,
                        riverIndex: ri,
                    });
                }
                runStart = -1;
            };
            for (let k = 0; k + 1 < pts.length; k++) {
                const a = pts[k];
                const b = pts[k + 1];
                // V9.46 — eine See-Durchquerung ist flach (Wasser-Oberfläche),
                // kein Wasserfall; ein laufender steiler Lauf endet an ihr. Ein schon gezähltes Segment (geteilter
                // Unterlauf) beendet den Lauf ebenso.
                const seg = a.x + "," + a.z;
                if (a.inLake || b.inLake || gesehen.has(seg)) {
                    flush(k);
                    continue;
                }
                gesehen.add(seg);
                const drop = yOf(a) - yOf(b);
                const horiz = Math.hypot(b.x - a.x, b.z - a.z) || ctx.cell;
                const steep = drop > 0 && drop / horiz > H.waterfallSlope;
                if (steep) {
                    if (runStart < 0) runStart = k;
                } else {
                    flush(k); // k ist der untere Punkt des letzten steilen Segments
                }
            }
            flush(pts.length - 1);
        }
        return waterfalls;
    }

    // Carve-Index für `_hydrosphereCarveAt` + `_hydrosphereLakeAt`: (1) DER KANAL `kanal` — jedes Segment in alle Buckets
    // seiner um die Kanal-Reichweite erweiterten BBox (eine Abfrage liest einen Bucket), gepackt: `seg` je Segment
    // KANAL_FELDER Zahlen (ax az bx bz · hwA hwB · dA dB · sA sB · j: die Lag-Klasse seines Laufs, `pegelHub` — der längste
    // Lauf eines geteilten Unterlaufs · kn: der Knoten des Netzes, dessen Glied es trägt, `knotenId` — der Brand seines
    // Einzugsgebiets, `pegelBrand`; NaN ohne Netz), die Nummern des Buckets k in `idx[ab[k] .. ab[k + 1]]`
    // in der Reihe des Einsortierens — er reist per Transfer, kein Leser klont ihn (Lehre 24); (2) See-Raster
    // `lakeBedCell`, `lakeW`, `lakeNear` (Early-Out). Pure Daten — kein `_terrainDensityAt`, kein Zirkel.
    const KANAL_FELDER = 12;
    function hydroBuildCarveIndex(ctx, H, rivers, lakes) {
        const { dim, originX, originZ, size, waterLevel } = ctx;
        // --- Fluss-Bucket-Grid ---
        const bucketSize = H.carveBucketSize;
        const bucketsDim = Math.max(1, Math.ceil(size / bucketSize));
        const listen = new Array(bucketsDim * bucketsDim);
        const zahlen = [];
        const addSeg = (seg) => {
            // die Reichweite des Kanals: Krone (halbe Breite + Tiefe / Neigung) + die Krone des Damms + die Böschung dahinter
            const reach =
                Math.max(seg.hwA, seg.hwB) + Math.max(seg.dA, seg.dB) / H.bankNeigung + H.dammBreite + H.bankWeite;
            let bi0 = Math.floor((Math.min(seg.ax, seg.bx) - reach - originX) / bucketSize);
            let bi1 = Math.floor((Math.max(seg.ax, seg.bx) + reach - originX) / bucketSize);
            let bj0 = Math.floor((Math.min(seg.az, seg.bz) - reach - originZ) / bucketSize);
            let bj1 = Math.floor((Math.max(seg.az, seg.bz) + reach - originZ) / bucketSize);
            if (bi0 < 0) bi0 = 0;
            if (bj0 < 0) bj0 = 0;
            if (bi1 >= bucketsDim) bi1 = bucketsDim - 1;
            if (bj1 >= bucketsDim) bj1 = bucketsDim - 1;
            if (bi1 < bi0 || bj1 < bj0) return; // kein Bucket trägt es (das Segment liegt jenseits der Region)
            const si = zahlen.length / KANAL_FELDER;
            zahlen.push(seg.ax, seg.az, seg.bx, seg.bz, seg.hwA, seg.hwB, seg.dA, seg.dB, seg.sA, seg.sB, seg.j, seg.kn);
            for (let bj = bj0; bj <= bj1; bj++) {
                for (let bi = bi0; bi <= bi1; bi++) {
                    const k = bj * bucketsDim + bi;
                    if (!listen[k]) listen[k] = [];
                    listen[k].push(si);
                }
            }
        };
        // Ein geteilter Unterlauf ist EIN Segment (zwei Quellen, ein Fluss — die Buckets trugen ihn je Quelle), mit der
        // Lag-Klasse des längsten Laufs.
        const segGesehen = new Set();
        const klasse = new Map();
        for (const rv of rivers)
            for (const p of rv.points) klasse.set(p.x + "," + p.z, Math.max(klasse.get(p.x + "," + p.z) || 0, p.j));
        for (let ri = 0; ri < rivers.length; ri++) {
            const pts = rivers[ri].points;
            for (let k = 0; k + 1 < pts.length; k++) {
                const a = pts[k];
                const b = pts[k + 1];
                // V9.46 — eine See-Durchquerung NICHT carven: das Becken-Bett
                // ist schon von `_hydrosphereLakeAt` flach gesculptet; ein
                // Fluss-Carve grübe sonst eine Rinne in den flachen See-Boden.
                if (a.inLake || b.inLake) continue;
                const segKey = a.x + "," + a.z;
                if (segGesehen.has(segKey)) continue;
                segGesehen.add(segKey);
                addSeg({
                    ax: a.x,
                    az: a.z,
                    bx: b.x,
                    bz: b.z,
                    hwA: a.width * 0.5,
                    hwB: b.width * 0.5,
                    dA: flussTiefe(H, a),
                    dB: flussTiefe(H, b),
                    // der Spiegel an beiden Enden (`hydroRiverSpiegel`): Fluss-Fläche und Bett lesen ihn linear
                    sA: a.S,
                    sB: b.S,
                    j: klasse.get(segKey),
                    kn: a.kn === undefined ? NaN : a.kn,
                });
            }
        }
        const ab = new Int32Array(listen.length + 1);
        for (let k = 0; k < listen.length; k++) ab[k + 1] = ab[k] + (listen[k] ? listen[k].length : 0);
        const idx = new Int32Array(ab[listen.length]);
        for (let k = 0; k < listen.length; k++) if (listen[k]) idx.set(listen[k], ab[k]);
        const kanal = { seg: new Float64Array(zahlen), ab, idx };
        // --- See-Becken-Raster ---
        // `lakeBedCell` = flache Bett-Höhe `bedY` (2 Ringe propagiert für saubere bilineare Ufer-Ecken);
        // `lakeW` = Becken-Zugehörigkeit 0/1 (daraus rampt die Ufer-Mischung); `lakeNear` = 1-Ring-Maske.
        // `bedY` ∈ [waterLevel+0.5, level−1.2]: über dem Meer (Meeres-Plane verdeckt), unter dem Spiegel.
        // Seen ≤ waterLevel+2 werden nicht gesculptet — das Meer deckt sie (keine zwei Wasser-Ebenen).
        const n = dim * dim;
        const lakeBedCell = new Float32Array(n);
        const lakeW = new Float32Array(n);
        const lakeNear = new Uint8Array(n);
        for (let li = 0; li < lakes.length; li++) {
            const lake = lakes[li];
            if (lake.level <= waterLevel + 2.0) continue; // faktisch Meeresspiegel
            let bedY = lake.level - H.carveLakeBedDepth;
            const minBed = waterLevel + 0.5;
            const maxBed = lake.level - 1.2;
            if (bedY < minBed) bedY = minBed;
            if (bedY > maxBed) bedY = maxBed;
            const cells = lake.cells || [];
            for (let c = 0; c < cells.length; c++) {
                const idx = cells[c];
                const ci = idx % dim;
                const cj = (idx / dim) | 0;
                lakeW[idx] = 1;
                for (let dj = -2; dj <= 2; dj++) {
                    for (let di = -2; di <= 2; di++) {
                        const ni = ci + di;
                        const nj = cj + dj;
                        if (ni < 0 || nj < 0 || ni >= dim || nj >= dim) continue;
                        const nidx = ni + nj * dim;
                        lakeBedCell[nidx] = bedY; // bedY auf 2 Ringe propagiert
                        if (di >= -1 && di <= 1 && dj >= -1 && dj <= 1) lakeNear[nidx] = 1;
                    }
                }
            }
        }
        return { kanal, bucketSize, bucketsDim, lakeBedCell, lakeW, lakeNear };
    }

    // Vereintes Wasser-Feld je Region-Zelle: flacher Spiegel `waterY` + `waterKind` (0 Land · 1 Ozean ·
    // 2 See) + `waterLauf` (die Lag-Klasse des Sees, `pegelHub`). Stehendes Wasser = EINE Höhe je Körper (`waterLevel`/`lake.level`), kein per-Zelle-
    // `filled` (ε-Gefälle kippt den See). Trockene Zelle → Meeresspiegel: das Rand-Quad taucht unters
    // Ufer, die Uferlinie ist der emergente Schnitt. Reine Daten.
    function hydroBuildWaterField(ctx, lakes) {
        const { dim, isOcean, lakeOf, waterLevel } = ctx;
        const n = dim * dim;
        const waterY = new Float32Array(n);
        const waterKind = new Uint8Array(n);
        const waterLauf = new Uint8Array(n);
        for (let idx = 0; idx < n; idx++) {
            if (isOcean[idx]) {
                waterKind[idx] = 1;
                waterY[idx] = waterLevel;
            } else if (lakeOf[idx] >= 0) {
                waterKind[idx] = 2;
                const lk = lakes[lakeOf[idx]];
                waterY[idx] = lk ? lk.level : waterLevel;
                waterLauf[idx] = lk ? lk.j : 0;
            } else {
                waterY[idx] = waterLevel;
            }
        }
        return { waterY, waterKind, waterLauf, wattK: hydroWatt(ctx) };
    }

    // DAS WATT (GEZEIT, karte2.planet.wasser.gezeiten #1): je Zelle die FLUT-SCHWELLE k — das Meer erreicht sie, sobald sein Spiegel
    // k Stufen der Gezeit (`GEZEIT.stufe`) über dem Ruhe-Spiegel steht: der niedrigste Sattel des Wegs vom Ozean (Priority-Flood in
    // Eimern der Stufe, 8 Nachbarn wie die Ozean-Maske), bis zum höchsten Hochwasser (`GEZEIT.hoch`). 0: nie (der Ozean selbst, das
    // Land über dem Hochwasser, die Mulde hinter einem höheren Deich). Jede Schwelle liegt über dem Ruhe-Spiegel (k ≥ 1): ohne Gezeit
    // flutet keine Zelle (byte-neutral). Leser: `spiegelTeile` (die Schwellen der Zelle und des Rands) über `atlasSpiegel`.
    function hydroWatt(ctx) {
        const { dim, surf, isOcean, waterLevel } = ctx;
        const n = dim * dim;
        const wattK = new Uint8Array(n);
        const erreicht = Uint8Array.from(isOcean);
        let offen = [];
        for (let idx = 0; idx < n; idx++) if (isOcean[idx]) offen.push(idx);
        // bis zur Springflut der höchsten Bucht (C70: der Träger hebt das Meer der Bucht A-mal, `gezeitStufe`; Fundy 8 m über dem
        // Mittel) — die Schwelle hängt nur am Grund, die Kappe ist die Zahl des Bytes (255 Stufen = 12,75 m)
        const K = 255;
        for (let k = 1; k <= K && offen.length; k++) {
            const schwelle = waterLevel + k * GEZEIT.stufe;
            const stapel = offen;
            const bleibt = [];
            while (stapel.length) {
                const c = stapel.pop();
                const ci = c % dim;
                const cj = (c / dim) | 0;
                let rand = false;
                for (let dj = -1; dj <= 1; dj++)
                    for (let di = -1; di <= 1; di++) {
                        const ni = ci + di;
                        const nj = cj + dj;
                        if ((di === 0 && dj === 0) || ni < 0 || nj < 0 || ni >= dim || nj >= dim) continue;
                        const nb = ni + nj * dim;
                        if (erreicht[nb]) continue;
                        if (surf[nb] <= schwelle) {
                            erreicht[nb] = 1;
                            wattK[nb] = k;
                            stapel.push(nb);
                        } else rand = true;
                    }
                if (rand) bleibt.push(c);
            }
            offen = bleibt;
        }
        return wattK;
    }

    // ═══ DIE 3D-DICHTE, DIE EDIT-KARTE UND DER WASSER-SPIEGEL (Karte gelaende-k1k4, Lehre 7: Gesetz statt Spiegel) ═══
    // Bis hierher rechnete der Stamm (`stamm/gelaende-boden.js`, `stamm/wasser-hydro.js`) die Dichte des Bodens (Spalte, Höhle,
    // Fluss-Kanal, See-Becken), die Edit-Karte und den Spiegel des Wassers, und der voxel-worker trug je Funktion eine Abschrift
    // („Mirror … bit-identisch“) — gate:worker-dichte verglich Abschrift mit Abschrift. Jetzt ist jede ein Gesetz dieses Kerns über
    // der Lage L (Stamm `_gelaende()`, Worker `state`): `hydrosphere` (die Heimat-Region), `hydroTiles` (Map Kachel-Schlüssel →
    // Region), `hydroGesetz` (Bank, Damm, Freibord des Stamms `HYDROSPHERE`), `hydroComputing` (der Faden rechnet gerade eine
    // Region: kein Kanal), `waterLevel`, `baseHeight`, `erbgut`, `noise`. Stamm und Worker rufen nur noch; die Probe ist die
    // Mutation des Kerns (gate:worker-dichte `--kern`): sie zieht Stamm-Leser UND Worker-Feld, oder einer liest eine Abschrift.

    // DIE REGION an (x, z): die Heimat, wenn (x, z) in ihr liegt; sonst die ferne Kachel (`kachelSchluessel`); sonst die Heimat
    // (deren Leser jenseits ihres Rands den Ozean-Default gehen). Vor dem Worldgen null.
    function hydroRegion(L, x, z) {
        const h = L.hydrosphere;
        if (h && h.ready) {
            const sizeM = h.dim * h.cell;
            if (x >= h.originX && z >= h.originZ && x < h.originX + sizeM && z < h.originZ + sizeM) return h;
            const tiles = L.hydroTiles;
            if (tiles && tiles.size) {
                const t = tiles.get(kachelSchluessel(L, x, z));
                if (t && t.ready) return t;
            }
        }
        return h;
    }
    // der Bucket von (x, z) im Kanal der Region h (`kanal`: KANAL_FELDER Zahlen je Segment in `seg`, die Segmente des Buckets
    // k in `idx[ab[k] .. ab[k + 1]]`) → k, oder −1 ohne Kanal, jenseits der Region und für einen leeren Bucket
    function flussBucket(h, x, z) {
        if (!h || !h.ready || !h.kanal) return -1;
        const bi = Math.floor((x - h.originX) / h.bucketSize);
        const bj = Math.floor((z - h.originZ) / h.bucketSize);
        const bd = h.bucketsDim;
        if (bi < 0 || bj < 0 || bi >= bd || bj >= bd) return -1;
        const kb = bj * bd + bi;
        return h.kanal.ab[kb] === h.kanal.ab[kb + 1] ? -1 : kb;
    }

    // DIE LAG-KLASSEN AM RECHTECK [x0, x1] × [z0, z1] (`pegelHub`): die Klassen jedes Segments in den Buckets, die es berührt, und
    // ihren Nachbarn (die Feuchte des Ufers reicht über die 3×3-Buckets, `flussRand`), und jedes Sees binnen zwei Zellen
    // (`wasserSpiegel` dilatiert 3×3) — aufsteigend, leer wo kein Wasser einen Pegel trägt. Leser: die Marke des Chunks im Wirt.
    // `knoten`: je Segment das Paar [Klasse, Knoten] (der Brand des Einzugsgebiets trägt seine eigene Reihe, `pegelBrand`).
    // `band`: je Klasse (Schlüssel j) und je Paar (Schlüssel „j|Knoten“) die Höhen [unten, oben] (m), an denen das Wasser am
    // Rechteck seinen Hub liest — der Spiegel jedes Segments (sA, sB), die Höhe jedes Sees (`waterY`): die Marke des Chunks liest
    // den Hub genau dort, nie über Höhen ohne Wasser (über der Krone steigt jede Reihe der Tafel in eigenen Stufen).
    function pegelKlassen(L, x0, z0, x1, z1) {
        const je = new Set();
        const paare = new Map();
        const band = new Map();
        const dehne = (k, a, b) => {
            const o = band.get(k);
            if (!o) band.set(k, [Math.min(a, b), Math.max(a, b)]);
            else [o[0], o[1]] = [Math.min(o[0], a, b), Math.max(o[1], a, b)];
        };
        const gesehen = new Set();
        for (const [x, z] of [
            [x0, z0],
            [x1, z0],
            [x0, z1],
            [x1, z1],
        ]) {
            const h = hydroRegion(L, x, z);
            if (!h || !h.ready || gesehen.has(h)) continue;
            gesehen.add(h);
            if (h.kanal) {
                const bs = h.bucketSize;
                const bd = h.bucketsDim;
                const { seg, idx, ab } = h.kanal;
                // … und so viele Ringe, wie die Flut auf der Aue reicht (`auenFlut`: F über Krone + Damm + Böschung hinaus)
                const H = L.hydroGesetz;
                const F = auenBreite(AUE.k, AUE.A, landformRegler(L).aue);
                const nr = Math.max(1, Math.ceil((F - H.dammBreite - H.bankWeite) / bs));
                const i0 = Math.max(0, Math.floor((x0 - h.originX) / bs) - nr);
                const i1 = Math.min(bd - 1, Math.floor((x1 - h.originX) / bs) + nr);
                const j0 = Math.max(0, Math.floor((z0 - h.originZ) / bs) - nr);
                const j1 = Math.min(bd - 1, Math.floor((z1 - h.originZ) / bs) + nr);
                for (let bj = j0; bj <= j1; bj++)
                    for (let bi = i0; bi <= i1; bi++)
                        for (let q = ab[bj * bd + bi]; q < ab[bj * bd + bi + 1]; q++) {
                            const o = idx[q] * KANAL_FELDER;
                            je.add(seg[o + 10]);
                            dehne(seg[o + 10], seg[o + 8], seg[o + 9]);
                            if (seg[o + 11] === seg[o + 11]) {
                                paare.set(seg[o + 10] + "|" + seg[o + 11], [seg[o + 10], seg[o + 11]]);
                                dehne(seg[o + 10] + "|" + seg[o + 11], seg[o + 8], seg[o + 9]);
                            }
                        }
            }
            const W = h.water;
            if (W && W.waterKind) {
                const c = h.cell;
                const i0 = Math.max(0, Math.floor((x0 - h.originX) / c) - 2);
                const i1 = Math.min(h.dim - 1, Math.floor((x1 - h.originX) / c) + 2);
                const j0 = Math.max(0, Math.floor((z0 - h.originZ) / c) - 2);
                const j1 = Math.min(h.dim - 1, Math.floor((z1 - h.originZ) / c) + 2);
                for (let j = j0; j <= j1; j++)
                    for (let i = i0; i <= i1; i++)
                        if (W.waterKind[i + j * h.dim] === 2) {
                            je.add(W.waterLauf[i + j * h.dim]);
                            dehne(W.waterLauf[i + j * h.dim], W.waterY[i + j * h.dim], W.waterY[i + j * h.dim]);
                        }
            }
        }
        return Object.assign([...je].sort((a, b) => a - b), { knoten: [...paare.values()], band });
    }

    // DER FLUSS-KANAL an (x, z) → { P, L, k } oder null: P die Höhe des KANALS (Flachboden auf Spiegel − (1 − Freibord) · Tiefe
    // bis zur halben Breite, die Bank steigt mit bankNeigung bis zur Krone, dahinter die Böschung, die mit dem Abstand steiler
    // wird), L die Höhe des DAMMS (seine Krone auf Spiegel + max(Freibord · Tiefe, dammFreibord), eben bis dammBreite hinter der
    // Krone des Kanals, dahinter fällt er, wie die Böschung steigt), k die Rundung. Mehrere Segmente (Biegung, Mündung): der
    // tiefste Kanal und der höchste Damm. Das leere Bucket kostet ~5 Ops (millionenfach beim Meshing).
    function flussKanal(L, x, z) {
        const h = hydroRegion(L, x, z);
        const kb = flussBucket(h, x, z);
        if (kb < 0) return null;
        const { seg, idx, ab } = h.kanal;
        const H = L.hydroGesetz;
        const sN = H.bankNeigung;
        const sK = H.bankKruemmung;
        const fuss = H.bankRundung;
        const kB = H.dammBreite;
        let P = Infinity;
        let Ld = -Infinity;
        for (let q = ab[kb]; q < ab[kb + 1]; q++) {
            const o = idx[q] * KANAL_FELDER;
            const ax = seg[o];
            const az = seg[o + 1];
            const ex = seg[o + 2] - ax;
            const ez = seg[o + 3] - az;
            const len2 = ex * ex + ez * ez || 1;
            let t = ((x - ax) * ex + (z - az) * ez) / len2;
            if (t < 0) t = 0;
            else if (t > 1) t = 1;
            const dist = Math.hypot(x - (ax + ex * t), z - (az + ez * t));
            const halfW = seg[o + 4] + (seg[o + 5] - seg[o + 4]) * t;
            const D = seg[o + 6] + (seg[o + 7] - seg[o + 6]) * t;
            const dK = halfW + D / sN;
            if (dist >= dK + kB + H.bankWeite) continue;
            const spiegel = seg[o + 8] + (seg[o + 9] - seg[o + 8]) * t;
            const B = spiegel - (1 - H.spiegelFreibord) * D;
            const u0 = dist - halfW;
            let p = u0 <= -fuss ? B : u0 < fuss ? B + (sN * (u0 + fuss) * (u0 + fuss)) / (4 * fuss) : B + sN * u0;
            const u = dist - dK;
            if (u > 0) p += sK * u * u;
            let l = spiegel + Math.max(H.spiegelFreibord * D, H.dammFreibord);
            const uL = u - kB;
            if (uL > 0) l -= sN * uL + sK * uL * uL;
            if (p < P) P = p;
            if (l > Ld) Ld = l;
        }
        return P < Infinity ? { P, L: Ld, k: fuss } : null;
    }

    // DIE BANK DES KANALS an (x, z) → { w, spiegel } oder null (karte2.planet.relief.boden#2): w ∈ [0, 1] das Gewicht der Bank,
    // die der Kanal schneidet (`flussKanal`) — 1 bis zur Krone, smoothstep auf 0 über dammBreite + bankWeite hinter ihr, das
    // Maximum der Segmente; spiegel der Spiegel des nächsten Segments samt Pegel (wie `spiegelQuer`). Der Fluss-Spiegel
    // (`flussAm`) endet an der Krone, die Bank, die der Kanal bis bankWeite hinter ihr schneidet, liegt trocken über ihm — dort trug
    // der Boden bis hier keinen Bezug zum Fluss und so kein Korn: die Wiese deckte das Ufer bis an die Krone. Leser: das Ufer-Band
    // der Boden-Farbe (`_bodenFarbeAt`, voxel-worker `bodenFarbe`): der Strand des Flusses hängt an der Höhe über DIESEM Spiegel.
    function flussBank(L, x, z) {
        const h = hydroRegion(L, x, z);
        const kb = flussBucket(h, x, z);
        if (kb < 0) return null;
        const { seg, idx, ab } = h.kanal;
        const H = L.hydroGesetz;
        const weite = H.dammBreite + H.bankWeite;
        let w = 0;
        let bestD = Infinity;
        let spiegel = 0;
        let j = 0;
        let kn = NaN;
        for (let q = ab[kb]; q < ab[kb + 1]; q++) {
            const o = idx[q] * KANAL_FELDER;
            const ax = seg[o];
            const az = seg[o + 1];
            const ex = seg[o + 2] - ax;
            const ez = seg[o + 3] - az;
            const len2 = ex * ex + ez * ez || 1;
            let t = ((x - ax) * ex + (z - az) * ez) / len2;
            if (t < 0) t = 0;
            else if (t > 1) t = 1;
            const dist = Math.hypot(x - (ax + ex * t), z - (az + ez * t));
            const dK = seg[o + 4] + (seg[o + 5] - seg[o + 4]) * t + (seg[o + 6] + (seg[o + 7] - seg[o + 6]) * t) / H.bankNeigung;
            if (dist >= dK + weite) continue;
            const u = dist <= dK ? 0 : (dist - dK) / weite;
            const ws = 1 - u * u * (3 - 2 * u);
            if (ws > w) w = ws;
            if (dist < bestD) {
                bestD = dist;
                spiegel = seg[o + 8] + (seg[o + 9] - seg[o + 8]) * t;
                [j, kn] = [seg[o + 10], seg[o + 11]];
            }
        }
        return w > 0 ? { w, spiegel: spiegel + pegelHub(L, spiegel, j, kn) } : null;
    }

    // DAS SEE-BECKEN an (x, z) → { bedY, w } oder null: bedY die flache, dichte Bett-Höhe, w ∈ [0, 1] die Zugehörigkeit (rampt
    // über den 1-Zellen-Ring zum Ufer); bilinear, der `lakeNear`-Early-Out hält die wasserlose Welt billig.
    function seeBecken(L, x, z) {
        const h = hydroRegion(L, x, z);
        if (!h || !h.ready) return null;
        const lw = h.lakeW;
        const lb = h.lakeBedCell;
        const ln = h.lakeNear;
        if (!lw || !lb || !ln) return null;
        const dim = h.dim;
        const cell = h.cell;
        const ci = Math.floor((x - h.originX) / cell);
        const cj = Math.floor((z - h.originZ) / cell);
        if (ci < 0 || cj < 0 || ci >= dim || cj >= dim || !ln[ci + cj * dim]) return null;
        const cf = (x - h.originX) / cell - 0.5;
        const gf = (z - h.originZ) / cell - 0.5;
        const i0 = Math.floor(cf);
        const j0 = Math.floor(gf);
        const tx = cf - i0;
        const tz = gf - j0;
        const cl = (v) => (v < 0 ? 0 : v >= dim ? dim - 1 : v);
        const i0c = cl(i0);
        const i1c = cl(i0 + 1);
        const r0 = cl(j0) * dim;
        const r1 = cl(j0 + 1) * dim;
        const w =
            (lw[i0c + r0] * (1 - tx) + lw[i1c + r0] * tx) * (1 - tz) + (lw[i0c + r1] * (1 - tx) + lw[i1c + r1] * tx) * tz;
        if (w <= 0) return null;
        const bedY =
            (lb[i0c + r0] * (1 - tx) + lb[i1c + r0] * tx) * (1 - tz) + (lb[i0c + r1] * (1 - tx) + lb[i1c + r1] * tx) * tz;
        return { bedY, w };
    }

    // DIE FORM DES GEWÄSSERS (EINE Formel für die Dichte des Chunks und die Fläche der Ferne): der Kanal kn als weiches Maximum
    // aus Gelände und Damm, davon das weiche Minimum mit dem Kanal (Rundung k: m ∓ h² · k / 4, h = max(k − |a − b|, 0) / k); das
    // See-Becken lk danach. d ist die Dichte an der Höhe y (die Fläche − y); mit y = 0 und d = der Höhe einer Spalte ist das
    // Ergebnis ihre Fläche.
    function gewaesserForm(d, y, kn, lk) {
        if (kn) {
            const dL = kn.L - y;
            let hk = Math.max(kn.k - Math.abs(d - dL), 0) / kn.k;
            const damm = Math.max(d, dL) + hk * hk * kn.k * 0.25;
            const dP = kn.P - y;
            hk = Math.max(kn.k - Math.abs(damm - dP), 0) / kn.k;
            d = Math.min(damm, dP) - hk * hk * kn.k * 0.25;
        }
        if (lk) {
            const flatD = lk.bedY - y;
            d = d * (1 - lk.w) + flatD * lk.w;
        }
        return d;
    }

    // DIE FLÄCHE DER SPALTE ALS FUNKTION (B1b, Satz 8): ohne Edit, Keller und Höhle an der Fläche ist die Dichte über dem Boden
    // linear in y (`dichteBasis` = gewaesserForm(surf − y)) — ihre Nullstelle IST die Fläche des Gesetzes, der Säulen-Scan fand
    // dieselbe Zahl (OMEN 10.12.: 1 069 von 1 069 Spalten, max 3,6e-15 m; Band ±0,02 m: Epic 2020, UE 4.26 MIN_FLOOR_DIST 1,9 cm).
    // NaN, wo die Spalte GESCHICHTE trägt (Edit, Keller), die Höhle die Fläche berührt oder sie außerhalb [unten, oben) liegt — dort
    // tastet der Leser die Säule ab. ctx ist `dichteSpalte` dieser Spalte.
    function flaecheDerSpalte(ctx, edits, keller, oben, unten) {
        if ((edits && edits.length) || keller || !ctx) return NaN;
        const S = ctx.hydroActive ? gewaesserForm(ctx.surf, 0, ctx.hydroCarve, ctx.lake) : ctx.surf;
        if (!(S === S)) return NaN;
        if (ctx.wild > 0 && (ctx.mund || ctx.surf + ctx.ceilOffset > S - 1.2)) return NaN;
        return S < oben && S >= unten ? S : NaN;
    }
    // DER NERV DER FLÄCHE (Ratsche, O(1)): die Dichte des Felds an der Fläche des Gesetzes ist 0 — trägt sie mehr als das Band,
    // fuhr `dichteBasis` an der Formel vorbei (ein neuer Term, der nicht linear in y ist). → null oder der Riss als Text
    const FLAECHE_BAND = 0.02;
    function flaecheHaelt(d) {
        return Math.abs(d) <= FLAECHE_BAND ? null : "das Feld trägt " + d.toFixed(4) + " statt 0 an der Fläche des Gesetzes (Band 0,02 m, Epic 2020 MIN_FLOOR_DIST)";
    }
    function flaecheSelbsttest() {
        const f = [];
        if (flaecheHaelt(0) !== null || flaecheHaelt(0.01) !== null) f.push("still ohne Riss");
        if (!flaecheHaelt(0.5)) f.push("feuert bei 0,5");
        const ctx = { surf: 40, wild: 0, ceilOffset: -16, hydroActive: false };
        if (flaecheDerSpalte(ctx, undefined, null, 200, -50) !== 40) f.push("Fläche ohne Geschichte = surf");
        if (!isNaN(flaecheDerSpalte(ctx, [{}], null, 200, -50))) f.push("Edit → NaN");
        if (!isNaN(flaecheDerSpalte(ctx, undefined, { hohl: 1 }, 200, -50))) f.push("Keller → NaN");
        if (!isNaN(flaecheDerSpalte({ surf: 40, wild: 1, ceilOffset: 2, hydroActive: false }, undefined, null, 200, -50))) f.push("Höhlenmund → NaN");
        if (!isNaN(flaecheDerSpalte({ surf: 40, wild: 1, ceilOffset: -16, mund: {}, hydroActive: false }, undefined, null, 200, -50))) f.push("Mund-Stollen → NaN"); // prettier-ignore
        if (!isNaN(flaecheDerSpalte(ctx, undefined, null, 30, -50))) f.push("über dem Band → NaN");
        const lk = { bedY: 10, w: 0.5 };
        if (Math.abs(flaecheDerSpalte({ surf: 40, wild: 0, ceilOffset: -16, hydroActive: true, lake: lk }, undefined, null, 200, -50) - 25) > 1e-9) f.push("See-Becken mischt die Fläche");
        return f;
    }

    // DIE MÜNDUNG IST EIN ORT DER SAAT (C21, planet.geologie.unterwelt#1): je Zelle von `zelle` m höchstens EIN Mund — der
    // Fels (Hang der Profil-Fläche ≥ 40°, über dem Wasser) mit der höchsten Wand `wand` m bergein unter `proben` Orten der Saat,
    // `rand` m vom Rand der Zelle (ein Punktprozess im zitterigen Gitter, Lagae & Dutré 2008); ohne Wand kein Mund. Der Mund ist
    // ein Stollen von `radius` m, `vor` m vor der Wand bis `laenge` m hinter dem Tor (dort stehen `decke` m Fels über der
    // Firste) mit `fall` Gefälle. Band: ARSO 2023 (Kataster Slowenien) 8 382 Höhlen auf 20 273 km² = 0,413 je km², Regionen 0,02 bis 0,86.
    const MUENDUNG = Object.freeze({ zelle: 1250, rand: 80, proben: 64, radius: 4.5, laenge: 36, vor: 6, fall: 0.18, wand: 15, decke: 3, torBis: 18 }); // prettier-ignore
    const M_WAND_MIN = 2 * MUENDUNG.radius + 3; // die Wand über dem Mund: der Stollen und 3 m Fels darüber
    const MUENDUNG_GED = new WeakMap(); // GEDÄCHTNIS je Welt: Schlüssel Saat · Wasser · Grund · Wildnis, je Zelle (i, j)
    const MUND_PROBE = { hang: 0 };
    function muendungDerZelle(L, i, j) {
        const lage = L.seed + "|" + L.waterLevel + "|" + L.baseHeight + "|" + L.erbgut.wildnis + "|" + netzAlter;
        let g = MUENDUNG_GED.get(L);
        if (!g || g.lage !== lage) MUENDUNG_GED.set(L, (g = { lage, sh: saatHash(String(L.seed) + ":muendung"), zellen: new Map() }));
        const k = i + "," + j;
        let m = g.zellen.get(k);
        if (m !== undefined) return m;
        m = null;
        if (L.erbgut.wildnis > 0) {
            const C = MUENDUNG.zelle;
            const R = MUENDUNG.rand;
            const wl = typeof L.waterLevel === "number" ? L.waterLevel : (L.baseHeight || 0) + 4;
            // gewählt wird die höchste Wand: der Fels ab 40° am Ort, die Höhe des Bodens `wand` m bergein über ihm ≥ `wandMin` —
            // eine Böschung von drei Metern trägt keinen Mund, über dem Stollen muss Fels stehen
            let best = M_WAND_MIN;
            for (let p = 0; p < MUENDUNG.proben; p++) {
                const px = i * C + R + (C - 2 * R) * zufall(g.sh, i, j, 2 * p);
                const pz = j * C + R + (C - 2 * R) * zufall(g.sh, i, j, 2 * p + 1);
                const y = hoeheGrund(L, px, pz, true, MUND_PROBE);
                if (!(MUND_PROBE.hang >= MUND_TAN_VON && y >= wl + 1)) continue;
                const hang = MUND_PROBE.hang;
                const gx = hoeheGrund(L, px + 2, pz, true) - hoeheGrund(L, px - 2, pz, true);
                const gz = hoeheGrund(L, px, pz + 2, true) - hoeheGrund(L, px, pz - 2, true);
                const gl = Math.hypot(gx, gz) || 1;
                const ux = gx / gl;
                const uz = gz / gl;
                const wand = hoeheGrund(L, px + MUENDUNG.wand * ux, pz + MUENDUNG.wand * uz, true) - y;
                if (!(wand > best)) continue;
                // das TOR: der erste Schritt bergein, an dem über der Firste `decke` m Fels stehen — davor ist der Stollen ein
                // Einschnitt in den Fuß der Wand, dahinter ein Gang im Berg
                let tor = -1;
                for (let s = 0; s <= MUENDUNG.torBis && tor < 0; s += 3) {
                    const firste = y + 1.5 * MUENDUNG.radius - MUENDUNG.fall * s;
                    if (hoeheGrund(L, px + s * ux, pz + s * uz, true) - firste >= MUENDUNG.decke) tor = s;
                }
                if (tor < 0) continue;
                best = wand;
                m = { x: px, z: pz, y, ux, uz, hang, wand, tor, i, j };
            }
            if (m) m = Object.freeze(m);
        }
        g.zellen.set(k, m);
        return m;
    }
    // die Münder im Rechteck [x0, x1) × [z0, z1) (Karte, Linse, Höhlen-Sicht) — dieselbe Rechnung wie die Spalte
    function hoehlenMuendungen(L, x0, z0, x1, z1) {
        const C = MUENDUNG.zelle;
        const aus = [];
        for (let i = Math.floor(x0 / C); i * C < x1; i++)
            for (let j = Math.floor(z0 / C); j * C < z1; j++) {
                const m = muendungDerZelle(L, i, j);
                if (m && m.x >= x0 && m.x < x1 && m.z >= z0 && m.z < z1) aus.push(m);
            }
        return aus;
    }
    // DER NERV DES MUNDS (Ratsche, O(1) am Mund, den die Spalte ohnehin trägt): der Mund steht im Fels (Hang ≥ 40°) und in
    // seiner Zelle mit Rand — sonst ist das Ort-Gesetz gebrochen (Band: ARSO 2023, höchstens 1 je Zelle = 0,64 je km²). → null | Riss
    function mundHaelt(m) {
        if (!m) return null;
        const C = MUENDUNG.zelle;
        const R = MUENDUNG.rand - 1e-6;
        const lx = m.x - m.i * C;
        const lz = m.z - m.j * C;
        if (!(m.hang >= MUND_TAN_VON)) return "der Mund steht am Hang " + ((Math.atan(m.hang) * 180) / Math.PI).toFixed(1) + "° statt im Fels ab 40° (ARSO 2023)"; // prettier-ignore
        if (!(lx >= R && lx <= C - R && lz >= R && lz <= C - R)) return "der Mund liegt " + lx.toFixed(0) + " " + lz.toFixed(0) + " m in seiner Zelle, außerhalb des Rands " + MUENDUNG.rand + " m (höchstens 1 je Zelle)"; // prettier-ignore
        return null;
    }
    function mundSelbsttest() {
        const f = [];
        const C = MUENDUNG.zelle;
        if (mundHaelt(null) !== null || mundHaelt({ x: 600, z: 700, i: 0, j: 0, hang: 1.2 }) !== null) f.push("still ohne Riss");
        if (!mundHaelt({ x: 600, z: 700, i: 0, j: 0, hang: 0.5 })) f.push("feuert am Hang 27°");
        if (!mundHaelt({ x: C + 10, z: 700, i: 1, j: 0, hang: 1.2 })) f.push("feuert am Rand der Zelle");
        return f;
    }

    // DIE SPALTE (x, z) der Dichte: die rein 2D-Arbeit (die Höhe ~61 % der Kosten, das Wildnis-Gewicht, die Decke der Höhle,
    // Kanal und See-Becken) EINMAL je Spalte; `dichteBasis` liest sie über das ganze y-Band. Die Decke der Höhle bleibt unter dem
    // Boden (16 m, unter Wasser 24 m — kein Abfluss), DIE MÜNDUNG ist ein Ort (`muendungDerZelle`): in der Scheibe um ihn hebt sich
    // die Decke über den Boden, im Gang des Stollens trägt `mund` ihn zu `dichteBasis`. Füllt `out` und gibt es zurück.
    const SPALTE_HANG = { hang: 0 };
    function dichteSpalte(L, x, z, out) {
        const base = L.baseHeight || 0;
        const surf = hoehe(L, x, z, true, SPALTE_HANG);
        const wild = L.erbgut.wildnis;
        let ceilOffset = -24;
        let mund = null;
        if (wild > 0) {
            const wl = typeof L.waterLevel === "number" ? L.waterLevel : base + 4;
            ceilOffset = surf < wl + 1 ? -24 : -16;
            if (surf >= wl + 1 && SPALTE_HANG.flaeche !== 1) {
                const M = MUENDUNG;
                const m = muendungDerZelle(L, Math.floor(x / M.zelle), Math.floor(z / M.zelle));
                if (m) {
                    const dx = x - m.x;
                    const dz = z - m.z;
                    const s = dx * m.ux + dz * m.uz;
                    if (s > -M.vor - M.radius - 3 && s < m.tor + M.laenge + M.radius + 3 && Math.abs(dx * m.uz - dz * m.ux) < M.radius + 3) mund = m; // prettier-ignore
                }
            }
        }
        const h = L.hydrosphere;
        const aktiv = !!(h && h.ready && !L.hydroComputing);
        out.n = L.noise;
        out.base = base;
        out.surf = surf;
        out.wild = wild;
        out.ceilOffset = ceilOffset;
        out.mund = mund;
        out.hydroActive = aktiv;
        // EINE FLÄCHE DES ERDBAUS FORMT KEIN GEWÄSSER (relief3, „die Höhe eines Orts hat EINE Quelle“): Platz, Gasse und Grund
        // liegen auf ihrer Höhe, Damm, Kanal und See-Becken formen nur den Boden neben ihnen — am Ufer steht die Fläche als
        // Kaimauer und Widerlager. Bis hier formte das Gewässer jede Fläche nach dem Erdbau: das Feld las an Nami −3686,7/−994,7
        // die Bank des Kanals (50,68) unter der Gasse am Widerlager (59,04), an Huagbog hob der Damm die Spur um 0,386 m. Band:
        // Feld ↔ Gesetz auf der Fläche ≤ 0,02 m — die Kapsel steht 1,9 cm über ihrem Boden (Epic, UE 4.26 CharacterMovement MIN_FLOOR_DIST).
        const flaeche = SPALTE_HANG.flaeche === 1;
        out.hydroCarve = aktiv && !flaeche ? flussKanal(L, x, z) : null;
        out.lake = aktiv && !flaeche ? seeBecken(L, x, z) : null;
        return out;
    }

    // DER BODEN ÜBER DER HÖHE DES GESETZES h (relief3, der EINE 2D-Boden): das Gewässer (Kanal, Damm, See-Becken, `gewaesserForm`
    // bei y = 0 — nie auf einer Fläche des Erdbaus, wie `dichteSpalte`), danach die Edits (`editHoehe`, der Wille des Spielers
    // zuletzt). Vor der Hydrosphäre das Gesetz allein. Dieselbe Fläche, die die Dichte trägt, als Höhe — Leser: die Ferne
    // (Stamm `_fernNass`, voxel-worker `fernNass`) und `hoeheHerkunft`. `aus` (optional): { flaeche, kanal, see, edit } (0 | 1).
    function bodenY(L, x, z, h, edits, aus) {
        let y = h;
        const E = L.erdbau;
        const f = E ? erdbauY(E, x, z, NaN) : NaN;
        const flaeche = f === f;
        if (aus) aus.flaeche = aus.kanal = aus.see = aus.edit = 0;
        const hs = L.hydrosphere;
        if (!flaeche && hs && hs.ready && !L.hydroComputing) {
            const kn = flussKanal(L, x, z);
            const lk = seeBecken(L, x, z);
            y = gewaesserForm(y, 0, kn, lk);
            if (aus) [aus.kanal, aus.see] = [kn && y !== h ? 1 : 0, lk ? 1 : 0];
        }
        if (edits && edits.length) {
            const y2 = editHoehe(y, x, z, edits);
            if (aus && y2 !== y) aus.edit = 1;
            y = y2;
        }
        if (aus) aus.flaeche = flaeche ? 1 : 0;
        return y;
    }

    // DIE HÖHE MIT HERKUNFT (relief3, das Werkzeug jedes Machers: „welche Schicht fehlt?“): die Höhe an (x, z) in der festen
    // Folge der Schichten — der Grund (die Terme des Erbguts samt Krater, `hoeheGrund`), der Erdbau der Orte (Fläche oder Böschung,
    // `erdbauY`), das Gewässer (`bodenY`), die Edits — und je Schicht ihre Höhe danach. So liest Unreal die Landschaft: EIN
    // Höhenfeld trägt Bild und Kollision, die Schichten (Edit Layers, Splines) verrechnen sich in fester Reihenfolge (Epic,
    // Landscape Edit Layers, UE 5). Ein Haus, das schwebt, oder ein Wagen an einer Stufe nennt so die Schicht, die ihm fehlt.
    // `edits`: die Edits am Punkt (`editsAm`) oder null. `kachel`: false, wo (x, z) jenseits der Heimat ohne ihre Wasser-Kachel
    // liegt (die Antwort trägt dann kein Gewässer — der Leser sagt es laut). → { y, grund, erdbau, flaeche, gewaesser, edit,
    // kachel, schichten: [Namen der Schichten, die die Höhe änderten] }
    function hoeheHerkunft(L, x, z, edits) {
        const grund = hoeheGrund(L, x, z, true);
        const s = ["grund"];
        let y = grund;
        const E = L.erdbau;
        if (E) {
            y = erdbauY(E, x, z, grund, ERDBAU_GANG);
            if (ERDBAU_GANG.flaeche) s.push("flaeche");
            else if (y !== grund) s.push("boeschung");
        }
        const erdbau = y;
        const B = {};
        const ohneEdit = bodenY(L, x, z, y, null, B);
        if (B.kanal) s.push(ohneEdit > y ? "damm" : "kanal");
        if (B.see) s.push("see");
        const ganz = edits && edits.length ? editHoehe(ohneEdit, x, z, edits) : ohneEdit;
        if (ganz !== ohneEdit) s.push("edit");
        const hs = L.hydrosphere;
        const kachel = !hs || !hs.ready || hydroRegion(L, x, z) !== hs || hydroInHeimat(hs, x, z);
        return { y: ganz, grund, erdbau, flaeche: B.flaeche === 1, gewaesser: ohneEdit, edit: ganz, kachel, schichten: s };
    }
    // DAS SCHNITT-PROFIL (relief4, das Werkzeug jedes Machers am Boden): ein senkrechter Schnitt durch (x, z) — die Fläche des
    // Gesetzes (`hoeheHerkunft` ohne Edits), die Fläche mit den Edits (2D, `editHoehe`), das FELD (die oberste Fläche der Dichte
    // mit den Edits, von gesetz + `ueberM` abwärts in `schrittM`, dann halbiert auf 1 mm), die Decke (Fläche des Erdbaus: sie trägt
    // den Belag) und die Horizonte des Schnitts unter dem Gesetz (`BODEN_PROFIL`: Decke, Ah, Bv, Cv, R — das Gestein des R aus der
    // Schichtfolge `o.schichtfolge`, wenn der Rufer sie trägt) samt dem Horizont an der Sohle des Felds (`auftrag` über dem
    // Gesetz). Der Kennwert ist `delta` = Feld − Gesetz (Band nach dem Ebnen ≤ 0,05 m). Rein, ohne Wirt: das Studio zeichnet ihn
    // bei jedem Speichern am Spieler, ein Leser im Spiel fragt ihn an jedem Ort.
    function schnittProfil(L, x, z, edits, o) {
        const ueberM = (o && o.ueberM) || 16,
            schrittM = (o && o.schrittM) || 0.25,
            tiefM = (o && o.tiefM) || 24;
        const H = hoeheHerkunft(L, x, z, edits);
        const gesetz = H.gewaesser;
        let feld = NaN;
        let oben = dichte(L, x, gesetz + ueberM, z, edits);
        for (let y = gesetz + ueberM - schrittM; y > gesetz - tiefM; y -= schrittM) {
            const d = dichte(L, x, y, z, edits);
            if (oben <= 0 && d > 0) {
                let [lo, hi] = [y, y + schrittM];
                while (hi - lo > 0.001) {
                    const m = (lo + hi) / 2;
                    if (dichte(L, x, m, z, edits) > 0) lo = m;
                    else hi = m;
                }
                feld = lo;
                break;
            }
            oben = d;
        }
        const A = BODEN_PROFIL;
        const S = o && o.schichtfolge;
        const R = S ? bodenAn(L, x, z, A.cvM + 0.01, null, S) : null;
        const schichten = [
            { name: "decke", oben: gesetz, unten: gesetz - A.deckeM[0], stoff: H.flaeche ? "belag" : "narbe" },
            { name: "Ah", oben: gesetz - A.deckeM[0], unten: gesetz - A.ahM },
            { name: "Bv", oben: gesetz - A.ahM, unten: gesetz - A.bvM },
            { name: "Cv", oben: gesetz - A.bvM, unten: gesetz - A.cvM },
            { name: "R", oben: gesetz - A.cvM, unten: -Infinity, gestein: R ? R.gestein : null },
        ];
        const tief = gesetz - feld;
        const sohle = !(tief === tief) ? null : bodenHorizont(tief);
        return {
            x,
            z,
            grund: H.grund,
            gesetz,
            edit: H.y,
            feld,
            delta: feld - gesetz,
            flaeche: H.flaeche,
            schichten,
            sohle,
            herkunft: H.schichten,
        };
    }
    // DER BODEN-LESER (relief5, das Werkzeug jedes Machers: „welcher Belag, welche Schicht an x/z in Tiefe t?“): an (x, z) in der
    // Tiefe `tiefeM` unter dem FELD (der Fläche mit den Edits, 2D `editHoehe`; 0 oder fehlend: am Feld) der Horizont des
    // Bodenprofils (`BODEN_PROFIL`), gemessen an der Fläche des Gesetzes. `decke` (0 … 1) ist der Anteil der Decke am Feld — der
    // Belag der Wege-Karte und die Narbe liegen nur auf ihr (derselbe Schnitt wie im Stoff, `bodenDecke`); die Grube öffnet sie.
    // `S` (optional): die Schichtfolge des Orts (`schichtfolgeAus`) — im R nennt sie Gestein, Alter und Milieu an der Bank-Fläche
    // (`schichtfolgeBei`), ohne sie trägt der R `gestein` null. `stoff` ist die Zeile der Stoff-Tafel, die den Fuß trägt (erde im
    // Solum, im Cv und in der Aufschüttung, stein im R; auf der Decke null: das sagt der Belag). Rein, ohne Wirt.
    // → { gesetz, feld, y, tief, decke, horizont, stoff, gestein, alterMa, milieu }
    // DIE DECKE AM PUNKT (relief5): der Anteil der Decke an der Fläche über (x, z) mit den Edits — 1, wo kein Edit (Radius +
    // `rundM`) den Punkt berührt (ohne eine Höhe zu rechnen), sonst `bodenDecke` der Tiefe des Felds unter dem Gesetz. Leser: der
    // Belag der Wege-Karte auf der CPU (Stamm `_wegeBelagAt`: Schritt-Klang, Halm, Streu) — derselbe Schnitt wie im Stoff.
    function deckeAm(L, x, z, edits) {
        let nah = false;
        for (let e = 0; edits && e < edits.length && !nah; e++) {
            const ed = edits[e];
            nah = !!ed && ed.r > 0 && (x - ed.x) ** 2 + (z - ed.z) ** 2 < (ed.r + EDIT_FORM.rundM) ** 2;
        }
        if (!nah) return 1;
        const g = bodenY(L, x, z, hoehe(L, x, z, true), null, null);
        return bodenDecke(g - editHoehe(g, x, z, edits));
    }
    function bodenAn(L, x, z, tiefeM, edits, S, aus) {
        aus = aus || {};
        const gesetz = bodenY(L, x, z, hoehe(L, x, z, true), null, null);
        const feld = edits && edits.length ? editHoehe(gesetz, x, z, edits) : gesetz;
        const y = feld - (tiefeM > 0 ? tiefeM : 0);
        const tief = gesetz - y;
        const h = bodenHorizont(tief);
        aus.gesetz = gesetz;
        aus.feld = feld;
        aus.y = y;
        aus.tief = tief;
        aus.decke = bodenDecke(gesetz - feld);
        aus.horizont = h;
        aus.stoff = h === "decke" ? null : h === "R" ? "stein" : "erde";
        aus.gestein = aus.alterMa = aus.milieu = null;
        if (h === "R" && S) {
            const s = schichtfolgeBei(S, L, x, y, z);
            [aus.gestein, aus.alterMa, aus.milieu] = [s.gestein, s.alterMa, s.milieu];
        }
        return aus;
    }
    // liegt (x, z) in der Region der Heimat h? (`hydroRegion` gibt jenseits ohne Kachel die Heimat zurück)
    function hydroInHeimat(h, x, z) {
        const m = h.dim * h.cell;
        return x >= h.originX && z >= h.originZ && x < h.originX + m && z < h.originZ + m;
    }
    // DIE DICHTE OHNE EDITS an (x, y, z) über der Spalte ctx (> 0 Fels, < 0 Luft): die Fläche − y, Rauheit und Höhle als
    // Wildnis (Wurm, Kaverne, Halle unter der Hülle aus Boden und Decke; ohne ihr Gewicht kein noise3D), danach das Gewässer.
    function dichteBasis(x, y, z, ctx) {
        const surf = ctx.surf;
        let d = surf - y;
        if (ctx.wild > 0) {
            const n = ctx.n;
            const caveFloor = Math.max(0, Math.min(1, (y - (ctx.base - 28)) / 8));
            const caveCeil = Math.max(0, Math.min(1, (surf + ctx.ceilOffset - y) / 8));
            const caveEnv = caveFloor * caveCeil * ctx.wild;
            if (caveEnv > 0) {
                const ridge = 1 - Math.abs(n.noise3D(x * 0.03, y * 0.034, z * 0.03));
                const cave = Math.max(0, (ridge - 0.7) / 0.3);
                d -= cave * caveEnv * 36;
                const cavern = n.noise3D(x * 0.013, y * 0.018, z * 0.013);
                const cavernCarve = Math.max(0, (cavern - 0.55) / 0.45);
                d -= cavernCarve * caveEnv * 46;
                const hall = n.noise3D(x * 0.0045 + 71.3, y * 0.006 - 12.7, z * 0.0045 + 5.1);
                const hallCarve = Math.max(0, (hall - 0.5) / 0.5);
                d -= hallCarve * caveEnv * 72;
            }
            const m = ctx.mund;
            if (m) {
                // der Stollen des Munds: Abstand zur Achse von `vor` m vor der Wand bis `laenge` m bergein, die Mitte einen halben
                // Radius über dem Fuß der Wand, mit `fall` Gefälle — die Dichte ist das Minimum aus Fels und Stollen-Abstand
                const M = MUENDUNG;
                const yc = m.y + 0.5 * M.radius;
                const s = Math.max(-M.vor, Math.min(m.tor + M.laenge, (x - m.x) * m.ux + (z - m.z) * m.uz));
                const ax = m.x + s * m.ux - x;
                const ay = yc - M.fall * Math.max(0, s) - y;
                const az = m.z + s * m.uz - z;
                const t = Math.sqrt(ax * ax + ay * ay + az * az) - M.radius;
                if (t < d) d = t;
            }
        }
        if (ctx.hydroActive) d = gewaesserForm(d, y, ctx.hydroCarve, ctx.lake);
        return d;
    }
    // DER PUNKT: die Dichte an (x, y, z) mit den Edits `edits` (die Liste der Edit-Karte am Punkt, `editsAm`, oder die ganze
    // Liste — ein Edit außerhalb seiner Reichweite trägt nichts bei).
    function dichte(L, x, y, z, edits) {
        return mitEdits(dichteBasis(x, y, z, dichteSpalte(L, x, z, {})), x, y, z, edits);
    }
    // DAS GITTER ohne Edits (Float32, Index i + j·Nx + k·Nx·Ny ab ox|oy|oz): je Spalte nur die Ebenen im Band (`bandOben`,
    // `bandUnten`), darüber Luft −1, darunter Fels +1.
    function dichteGitter(L, ox, oy, oz, Nx, Ny, Nz, step) {
        const density = new Float32Array(Nx * Ny * Nz);
        const base = L.baseHeight || 0;
        const ctx = {};
        for (let k = 0; k < Nz; k++) {
            const wz = oz + k * step;
            for (let i = 0; i < Nx; i++) {
                const wx = ox + i * step;
                dichteSpalte(L, wx, wz, ctx);
                const bandTopJ = bandOben(ctx.surf, oy, step);
                const bandBotJ = bandUnten(ctx.surf, base, oy, step);
                const colBase = i + k * Nx * Ny;
                for (let j = 0; j < Ny; j++) {
                    const idx = colBase + j * Nx;
                    if (j > bandTopJ) density[idx] = -1;
                    else if (j < bandBotJ) density[idx] = 1;
                    else density[idx] = dichteBasis(wx, oy + j * step, wz, ctx);
                }
            }
        }
        return density;
    }
    // DAS GITTER MIT DEN EDITS über dem Gitter `basis` (bleibt): ihr Band deckt ihre Reichweite (`bandUmEdits`, die wahre Basis
    // statt ±1 — die Kappe der Form braucht sie), je Ecke die Form (`editsImGitter`). Ohne Edits die Basis selbst.
    function gitterMitEdits(L, basis, ox, oy, oz, Nx, Ny, Nz, step, edits) {
        if (!edits || !edits.length) return basis;
        const g = new Float32Array(basis);
        const spalte = (x, z) => dichteSpalte(L, x, z, {});
        bandUmEdits(g, ox, oy, oz, Nx, Ny, Nz, step, edits, L.baseHeight || 0, spalte, dichteBasis);
        return editsImGitter(g, ox, oy, oz, Nx, Ny, Nz, step, edits);
    }

    // DIE EDIT-KARTE (K23): je Chunk (Kante `span`) die Edits, deren Reichweite ihn samt einem Chunk Rand berührt (Spalten
    // floor((x − R)/span) − 1 … floor((x + R)/span) + 1, R = `editReich`), in Setz-Reihenfolge; der KERN ohne Rand dient der
    // Punkt-Probe. Ein Leser fragt nur seinen Chunk, die Summe bleibt Bit für Bit die der ganzen Liste. Identität und Länge der
    // Liste halten die Karte `k` frisch (ein Push wird nachgetragen, ein Tausch oder Kürzen baut neu); `gen` (optional) zieht je
    // Edit eine Generation, die jeder berührte Chunk trägt (der Stale-Filter des Stamms). `am*` merkt den letzten
    // Chunk der Punkt-Probe (`editsAm`).
    const KEINE_EDITS = Object.freeze([]);
    const editKarteSchluessel = (cx, cz) => (cx + 32768) * 65536 + (cz + 32768);
    function editKarte(k, edits, span, gen) {
        // eine Einreihung, die die Karte nicht mitnahm (`editEinreihen` ohne stehende Karte), baut sie neu: ihr Nachtrag liest nur das Ende
        const ein = edits && edits.einLog ? edits.einLog.length : 0;
        if (!k || k.edits !== edits || k.n > (edits ? edits.length : 0) || (k.ein | 0) !== ein)
            k = { edits, n: 0, span, je: new Map(), kern: new Map(), gen: new Map(), amX: NaN, amZ: NaN, amN: -1, ein };
        while (edits && k.n < edits.length) {
            const ed = edits[k.n++];
            if (!ed || !Number.isFinite(ed.x) || !Number.isFinite(ed.z)) continue;
            const r = editReich(ed);
            const g = gen ? gen() : 0;
            const kax = Math.floor((ed.x - r) / k.span);
            const kbx = Math.floor((ed.x + r) / k.span);
            const kaz = Math.floor((ed.z - r) / k.span);
            const kbz = Math.floor((ed.z + r) / k.span);
            for (let cx = kax - 1; cx <= kbx + 1; cx++) {
                for (let cz = kaz - 1; cz <= kbz + 1; cz++) {
                    const key = editKarteSchluessel(cx, cz);
                    const liste = k.je.get(key);
                    if (liste) liste.push(ed);
                    else k.je.set(key, [ed]);
                    if (gen) k.gen.set(key, g);
                    if (cx >= kax && cx <= kbx && cz >= kaz && cz <= kbz) {
                        const kern = k.kern.get(key);
                        if (kern) kern.push(ed);
                        else k.kern.set(key, [ed]);
                    }
                }
            }
        }
        return k;
    }
    // DIE FOLGE DER EDITS (mp-folge): die Liste der Welt steht in EINER Folge — nach dem Stempel `w` (die Welt-Uhr seines Akts:
    // der Spieler zu seiner Tat, der Mitspieler zu ihrer beim Absender, die Rutschung zu ihrem Feld-Akt) und bei gleichem Stempel
    // nach dem Schlüssel `k` (Urheber · Nummer im Akt · Form), nie nach der Ankunft. Ein Edit ohne Stempel (ein geladener Stand:
    // er trägt die Folge, nicht die Stempel) steht vor jedem gestempelten, untereinander in der Folge der Liste. Bis mp-folge
    // hängte jede Seite an, was ankam: A schrieb seinen Graben sofort, die Rutschung, wenn der Horizont sie erreichte, B beides
    // bei Ankunft — dieselbe Menge in anderer Folge (gate:mp-sync (e), am Cloud-Läufer jeder Lauf), und wo zwei Edits sich
    // decken, eine andere Welt (`mitEdits` und `editHoehe` wirken in Setz-Reihenfolge).
    function editVor(a, b) {
        const wa = Number.isFinite(a.w) ? a.w : -Infinity;
        const wb = Number.isFinite(b.w) ? b.w : -Infinity;
        if (wa !== wb) return wa < wb;
        return (a.k || "") < (b.k || "");
    }
    // die Stelle des Edits in einer Liste dieser Folge: hinter jedem, der nicht nach ihm steht (Halbierung)
    function editStelle(L, ed) {
        let [lo, hi] = [0, L.length];
        while (lo < hi) {
            const m = (lo + hi) >> 1;
            if (editVor(ed, L[m])) hi = m;
            else lo = m + 1;
        }
        return lo;
    }
    // DAS EINREIHEN (der EINE Schreiber der Folge, Haupt-Faden und Worker): der Edit tritt an seine Stelle in `edits`; die Karte
    // `k`, die bis dahin stand, nimmt ihn in jedem Chunk seiner Reichweite an derselben Stelle seiner Folge auf (`gen` zieht die
    // Generation der berührten Chunks) — die Kosten sind die seiner Reichweite, nie die der Liste. Tritt er VOR einen späteren,
    // merkt die Liste die Stelle (`einLog`, nicht aufzählbar): wer ab einem Zähler weiterliest (der Speicher, die Ferne,
    // `editsNeuAb`), liest ab ihr. → die Stelle
    function editEinreihen(edits, ed, k, gen) {
        const stand = editKarteSteht(k, edits);
        const i = edits.length && editVor(ed, edits[edits.length - 1]) ? editStelle(edits, ed) : edits.length;
        edits.splice(i, 0, ed);
        if (i < edits.length - 1) {
            if (!edits.einLog) Object.defineProperty(edits, "einLog", { value: [], enumerable: false });
            edits.einLog.push(i);
        }
        if (!stand) return i;
        k.n++;
        k.ein = edits.einLog ? edits.einLog.length : 0;
        if (!Number.isFinite(ed.x) || !Number.isFinite(ed.z)) return i;
        const r = editReich(ed);
        const g = gen ? gen() : 0;
        const kax = Math.floor((ed.x - r) / k.span);
        const kbx = Math.floor((ed.x + r) / k.span);
        const kaz = Math.floor((ed.z - r) / k.span);
        const kbz = Math.floor((ed.z + r) / k.span);
        const rein = (M, key) => {
            const L = M.get(key);
            if (!L) M.set(key, [ed]);
            else L.splice(L.length && editVor(ed, L[L.length - 1]) ? editStelle(L, ed) : L.length, 0, ed);
        };
        for (let cx = kax - 1; cx <= kbx + 1; cx++)
            for (let cz = kaz - 1; cz <= kbz + 1; cz++) {
                const key = editKarteSchluessel(cx, cz);
                rein(k.je, key);
                if (gen) k.gen.set(key, g);
                if (cx >= kax && cx <= kbx && cz >= kaz && cz <= kbz) rein(k.kern, key);
            }
        return i;
    }
    // ab welcher Stelle ein Leser, der bis `n` las und `ein` Einreihungen der Liste kannte, neu liest (`einLog`) → [ab, ein]
    function editsNeuAb(edits, n, ein) {
        const log = edits && edits.einLog;
        let ab = n;
        for (let j = ein | 0; log && j < log.length; j++) if (log[j] < ab) ab = log[j];
        return [ab, log ? log.length : 0];
    }
    // DIE KARTE STEHT (ek-schleife, Lehre 25): dieselbe Liste und kein neuer Edit — `editKarte` trüge nichts nach.
    // Ein Leser, der die Karte je Probe frisch hält, fragt zuerst dies und zahlt zwei Vergleiche statt seiner Argumente
    // (der Stamm baute je Dichte-Probe das Chunk-Maß: im Fall-Wächter 60 Mio. Proben, der Edit-Weg 48 % der Feld-Dichte).
    function editKarteSteht(k, edits) {
        return !!k && k.edits === edits && k.n === (edits ? edits.length : 0);
    }
    // die Edits, die den Chunk (cx, cz) samt einem Chunk Rand berühren können (leer ohne)
    function editsNah(k, cx, cz) {
        return k.je.get(editKarteSchluessel(cx, cz)) || KEINE_EDITS;
    }
    // die Edits, deren Kasten den Chunk des Punkts (x, z) berührt (undefined ohne). DER LETZTE CHUNK bleibt gemerkt
    // (ek-schleife): eine Spalten-Probe fragt je Höhe denselben Chunk — dieselbe Liste ohne Schlüssel und Map; ein
    // Nachtrag (`n`) verwirft ihn, ein Neubau ist eine neue Karte.
    function editsAm(k, x, z) {
        const cx = Math.floor(x / k.span);
        const cz = Math.floor(z / k.span);
        if (cx !== k.amX || cz !== k.amZ || k.amN !== k.n) {
            k.amX = cx;
            k.amZ = cz;
            k.amN = k.n;
            k.am = k.kern.get(editKarteSchluessel(cx, cz));
        }
        return k.am;
    }
    // die Edits, die den waagrechten Kasten [x0, x1] × [z0, z1] berühren können: liegt er (mit 1 m Rand) im 3×3 um den Chunk
    // seiner Mitte, dessen Eintrag (jedes Chunk-Gitter samt Pad), sonst die ganze Liste
    function editsImKasten(k, x0, x1, z0, z1) {
        if (!k.edits || !k.edits.length) return KEINE_EDITS;
        const span = k.span;
        const cx = Math.floor((x0 + x1) / 2 / span);
        const cz = Math.floor((z0 + z1) / 2 / span);
        if (x0 - 1 > (cx - 1) * span && x1 + 1 < (cx + 2) * span && z0 - 1 > (cz - 1) * span && z1 + 1 < (cz + 2) * span)
            return editsNah(k, cx, cz);
        return k.edits;
    }

    // DIE FLUT AUF DER AUE (planet.wetter.extreme): jenseits jeder Krone, solange die Tafel eine Flut trägt (`T.flut`: das Band der
    // Höhen, in dem ein Hub über der Krone steht — die Suche fragt nur Segmente, deren Spiegel es schneidet), das Wasser
    // des nächsten Segments binnen der Auen-Breite F (`T.aueF`, dieselbe, mit der der Abfluss über der Krone rechnet,
    // `pegelBett`), wenn sein Hub über der Krone steht: sein Spiegel + Hub, waagrecht quer; wo es steht, entscheidet der Boden
    // (`atlasSpiegel`: nur über endlichem Boden — centerness 0, keine Strömung). Die Buckets des Kanals reichen die Krone + Damm +
    // Böschung weit, die Suche nimmt so viele Ringe dazu, wie F darüber hinaus reicht. Ohne Flut null — die Ruhe ist byte-gleich.
    // das Band der Spiegel je Bucket des Kanals [unten, oben] (m), einmal je Kanal — die Flut auf der Aue fragt nur Buckets, deren
    // Band das Band der Flut (`T.flut`) schneidet
    const KANAL_BAND = new WeakMap();
    function kanalBand(k) {
        let b = KANAL_BAND.get(k);
        if (b) return b;
        const { seg, idx, ab } = k;
        b = new Float64Array(2 * (ab.length - 1));
        for (let kb = 0; kb + 1 < ab.length; kb++) {
            let [u, o] = [Infinity, -Infinity];
            for (let q = ab[kb]; q < ab[kb + 1]; q++) {
                const s = idx[q] * KANAL_FELDER;
                u = Math.min(u, seg[s + 8], seg[s + 9]);
                o = Math.max(o, seg[s + 8], seg[s + 9]);
            }
            [b[2 * kb], b[2 * kb + 1]] = [u, o];
        }
        KANAL_BAND.set(k, b);
        return b;
    }
    function auenFlut(L, h, x, z) {
        if (!h || !h.ready || !h.kanal) return null;
        const T = L.pegel;
        if (!T || !T.flut) return null;
        const [fu, fo] = T.flut;
        const H = L.hydroGesetz;
        const F = T.aueF;
        const bs = h.bucketSize;
        const bd = h.bucketsDim;
        const nr = Math.max(0, Math.ceil((F - H.dammBreite - H.bankWeite) / bs));
        const bi = Math.floor((x - h.originX) / bs);
        const bj = Math.floor((z - h.originZ) / bs);
        const { seg, idx, ab } = h.kanal;
        const band = kanalBand(h.kanal);
        let best = -1;
        let bestD = F;
        let bestT = 0;
        for (let j = Math.max(0, bj - nr); j <= Math.min(bd - 1, bj + nr); j++)
            for (let i = Math.max(0, bi - nr); i <= Math.min(bd - 1, bi + nr); i++) {
                const kb = j * bd + i;
                if (band[2 * kb + 1] < fu || band[2 * kb] > fo) continue; // leer oder kein Spiegel im Band der Flut
                for (let q = ab[kb]; q < ab[kb + 1]; q++) {
                    const o = idx[q] * KANAL_FELDER;
                    if (Math.max(seg[o + 8], seg[o + 9]) < fu || Math.min(seg[o + 8], seg[o + 9]) > fo) continue;
                    const ex = seg[o + 2] - seg[o];
                    const ez = seg[o + 3] - seg[o + 1];
                    let t = ((x - seg[o]) * ex + (z - seg[o + 1]) * ez) / (ex * ex + ez * ez || 1);
                    t = t < 0 ? 0 : t > 1 ? 1 : t;
                    const d = Math.hypot(x - (seg[o] + ex * t), z - (seg[o + 1] + ez * t));
                    if (d < bestD) [best, bestD, bestT] = [o, d, t];
                }
            }
        if (best < 0) return null;
        const o = best;
        const t = bestT;
        const spiegel = seg[o + 8] + (seg[o + 9] - seg[o + 8]) * t;
        const hub = pegelHub(L, spiegel, seg[o + 10], seg[o + 11]);
        if (!(hub > T.krone)) return null;
        const len = Math.hypot(seg[o + 2] - seg[o], seg[o + 3] - seg[o + 1]) || 1;
        return {
            flowX: (seg[o + 2] - seg[o]) / len,
            flowZ: (seg[o + 3] - seg[o + 1]) / len,
            depth: seg[o + 6] + (seg[o + 7] - seg[o + 6]) * t,
            surfaceY: spiegel + hub,
            centerness: 0,
            ufer: 0,
            breite: 2 * (seg[o + 4] + (seg[o + 5] - seg[o + 4]) * t),
            hub,
            aue: true,
        };
    }
    // DER FLUSS an (x, z) → { flowX, flowZ, depth, surfaceY, centerness, ufer, breite } oder null jenseits jeder Krone: der Spiegel der
    // Segmente (linear zwischen ihren Enden — stromab nie steigend, quer waagrecht), gemittelt zur Krone stetig auslaufend, samt
    // dem Pegel (`pegelHub` am gemittelten Spiegel, je Segment in der Klasse seines Laufs, gleich gemittelt); Lauf, Tiefe und Breite des nächsten Segments; centerness [0, 1] (1 Mittellinie, 0 Kanal-Kante — die Strömung trägt nur im Kanal);
    // ufer die Kronen-Blende [0, 1] (1 bis zur Kanal-Kante, smoothstep auf 0 an der Krone, das Maximum der Segmente);
    // breite (m) die Bankvoll-Breite des nächsten Segments an der Stelle (`flussBreite` × Quell-Anteil) — sie trägt die Art (`gewaesserArt`).
    function flussAm(L, x, z) {
        const h = hydroRegion(L, x, z);
        const kb = flussBucket(h, x, z);
        if (kb < 0) return auenFlut(L, h, x, z);
        const { seg, idx, ab } = h.kanal;
        const sN = L.hydroGesetz.bankNeigung;
        let bestD = Infinity;
        let dirX = 0;
        let dirZ = 0;
        let depth = 0;
        let bestHalfW = 1;
        let gSumme = 0;
        let sSumme = 0;
        let ufer = 0;
        // der Abfluss des Laufs der Segmente (die Klassen der Tafel `L.pegel`): eine Reihe für alle, wo er gleich ist
        const Pq = L.pegel ? L.pegel.q : null;
        let jEins = -1;
        let knEins = NaN;
        let gleich = true;
        for (let q = ab[kb]; q < ab[kb + 1]; q++) {
            const o = idx[q] * KANAL_FELDER;
            const ax = seg[o];
            const az = seg[o + 1];
            const ex = seg[o + 2] - ax;
            const ez = seg[o + 3] - az;
            const len2 = ex * ex + ez * ez || 1;
            let t = ((x - ax) * ex + (z - az) * ez) / len2;
            if (t < 0) t = 0;
            else if (t > 1) t = 1;
            const dist = Math.hypot(x - (ax + ex * t), z - (az + ez * t));
            const halfW = seg[o + 4] + (seg[o + 5] - seg[o + 4]) * t;
            const D = seg[o + 6] + (seg[o + 7] - seg[o + 6]) * t;
            const krone = halfW + D / sN;
            if (dist > krone) continue;
            const g = (1 - dist / krone) * (1 - dist / krone) + 1e-6;
            gSumme += g;
            sSumme += g * (seg[o + 8] + (seg[o + 9] - seg[o + 8]) * t);
            if (jEins < 0) [jEins, knEins] = [seg[o + 10], seg[o + 11]];
            else if (Pq && (Pq[seg[o + 10]] !== Pq[jEins] || (L.pegel.brand && !Object.is(seg[o + 11], knEins)))) gleich = false;
            const u = dist <= halfW ? 0 : (dist - halfW) / (krone - halfW);
            const uS = 1 - u * u * (3 - 2 * u);
            if (uS > ufer) ufer = uS;
            if (dist < bestD) {
                bestD = dist;
                const len = Math.sqrt(len2);
                dirX = ex / len;
                dirZ = ez / len;
                depth = D;
                bestHalfW = halfW;
            }
        }
        if (bestD === Infinity) return auenFlut(L, h, x, z);
        const spiegel = sSumme / gSumme;
        let hub = 0;
        if (gleich) hub = pegelHub(L, spiegel, jEins, knEins);
        else
            for (let q = ab[kb]; q < ab[kb + 1]; q++) {
                const o = idx[q] * KANAL_FELDER;
                const ex = seg[o + 2] - seg[o];
                const ez = seg[o + 3] - seg[o + 1];
                let t = ((x - seg[o]) * ex + (z - seg[o + 1]) * ez) / (ex * ex + ez * ez || 1);
                t = t < 0 ? 0 : t > 1 ? 1 : t;
                const dist = Math.hypot(x - (seg[o] + ex * t), z - (seg[o + 1] + ez * t));
                const krone = seg[o + 4] + (seg[o + 5] - seg[o + 4]) * t + (seg[o + 6] + (seg[o + 7] - seg[o + 6]) * t) / sN;
                if (dist <= krone) hub += ((1 - dist / krone) * (1 - dist / krone) + 1e-6) * pegelHub(L, spiegel, seg[o + 10], seg[o + 11]);
            }
        if (!gleich) hub /= gSumme;
        return {
            flowX: dirX,
            flowZ: dirZ,
            depth,
            surfaceY: spiegel + hub,
            centerness: Math.max(0, 1 - bestD / Math.max(bestHalfW, 1)),
            ufer,
            breite: 2 * bestHalfW,
            hub, // der Pegel über dem Ruhe-Spiegel — er trägt den Abfluss (`gewaesserAm`)
        };
    }
    // DER SPIEGEL QUER: der Spiegel des nächsten Segments an (x, z), auch jenseits der Krone (der Fluss-Spiegel liegt quer
    // waagrecht); −Infinity ohne Segment im Bucket. Leser: das Wasser-Sheet am Rand eines Schnitts.
    function spiegelQuer(L, x, z) {
        const h = hydroRegion(L, x, z);
        const kb = flussBucket(h, x, z);
        if (kb < 0) return -Infinity;
        const { seg, idx, ab } = h.kanal;
        let bestD = Infinity;
        let spiegel = -Infinity;
        let j = 0;
        let kn = NaN;
        for (let q = ab[kb]; q < ab[kb + 1]; q++) {
            const o = idx[q] * KANAL_FELDER;
            const ax = seg[o];
            const az = seg[o + 1];
            const ex = seg[o + 2] - ax;
            const ez = seg[o + 3] - az;
            const len2 = ex * ex + ez * ez || 1;
            let t = ((x - ax) * ex + (z - az) * ez) / len2;
            if (t < 0) t = 0;
            else if (t > 1) t = 1;
            const dist = Math.hypot(x - (ax + ex * t), z - (az + ez * t));
            if (dist < bestD) {
                bestD = dist;
                spiegel = seg[o + 8] + (seg[o + 9] - seg[o + 8]) * t;
                [j, kn] = [seg[o + 10], seg[o + 11]];
            }
        }
        return spiegel + pegelHub(L, spiegel, j, kn);
    }
    // DER NÄCHSTE RAND eines Flusses an (x, z) über die 3×3-Buckets (die Feuchte reicht ~26 m, weiter als die Bank) → { dist,
    // halfW, spiegel }: der nächste RAND (Abstand minus die Halbbreite), nie die nächste Mittellinie — zwischen zwei Segmenten
    // ungleicher Breite sprang sonst die Halbbreite und mit ihr die Feuchte (K16, U1).
    function flussRand(L, x, z) {
        const h = hydroRegion(L, x, z);
        if (!h || !h.ready || !h.kanal) return { dist: Infinity, halfW: 0 };
        const { seg, idx, ab } = h.kanal;
        const bs = h.bucketSize;
        const bd = h.bucketsDim;
        const bi0 = Math.floor((x - h.originX) / bs);
        const bj0 = Math.floor((z - h.originZ) / bs);
        let best = Infinity;
        let bestHw = 0;
        let bestRand = Infinity;
        let bestSp = NaN;
        let bestJ = 0;
        let bestKn = NaN;
        for (let dj = -1; dj <= 1; dj++) {
            for (let di = -1; di <= 1; di++) {
                const bi = bi0 + di;
                const bj = bj0 + dj;
                if (bi < 0 || bj < 0 || bi >= bd || bj >= bd) continue;
                const kb = bj * bd + bi;
                for (let q = ab[kb]; q < ab[kb + 1]; q++) {
                    const o = idx[q] * KANAL_FELDER;
                    const ax = seg[o];
                    const az = seg[o + 1];
                    const ex = seg[o + 2] - ax;
                    const ez = seg[o + 3] - az;
                    const len2 = ex * ex + ez * ez || 1;
                    let t = ((x - ax) * ex + (z - az) * ez) / len2;
                    if (t < 0) t = 0;
                    else if (t > 1) t = 1;
                    const dist = Math.hypot(x - (ax + ex * t), z - (az + ez * t));
                    const hw = seg[o + 4] + (seg[o + 5] - seg[o + 4]) * t;
                    const rand = dist - Math.max(1, hw);
                    if (rand < bestRand) {
                        bestRand = rand;
                        best = dist;
                        bestHw = hw;
                        bestSp = seg[o + 8] + (seg[o + 9] - seg[o + 8]) * t;
                        [bestJ, bestKn] = [seg[o + 10], seg[o + 11]];
                    }
                }
            }
        }
        return { dist: best, halfW: bestHw, spiegel: bestSp + pegelHub(L, bestSp, bestJ, bestKn) };
    }
    // DER SPIEGEL AM SCHNITT (F3): der Fluss-Spiegel quer (`spiegelQuer`) über einer Spalte, die ein Schnitt der Edit-Karte k
    // berührt (sein Radius + eine halbe Zell-Diagonale der Kante `step`), sonst −Infinity. Leser: das Wasser-Sheet am Graben.
    function schnittSpiegel(L, k, x, z, step) {
        const ed = editsNah(k, Math.floor(x / k.span), Math.floor(z / k.span));
        for (let e = 0; e < ed.length; e++) {
            const s = ed[e];
            if (s && s.mode === "carve" && Math.hypot(x - s.x, z - s.z) <= s.r + 0.71 * step) return spiegelQuer(L, x, z);
        }
        return -Infinity;
    }
    // DER STAU (gelaende.K2 (b)): der Spiegel des Stausees hinter einem Werk (Damm aus Füllungen, ein geerdeter Bau) an (x, z) —
    // die Stau-Felder der Lage (`L.stau`, je Feld ein Spalten-Fenster `gx0`/`gz0`/`w`/`h` der Kante `step` mit dem gehaltenen
    // Pegel `fillY`, NaN wo er nichts hebt), über dem Boden `boden` (−Infinity: jeder Pegel, Infinity: keiner); −Infinity ohne.
    // Ein stehender Körper wie See und Meer: der Spiegel des Kerns trägt ihn (`atlasSpiegel`), jeder Leser liest ihn mit. Die
    // Felder rechnet jeder Faden (`stauFelder`: der Überlauf aus Werk und Feld-Boden), nie der Haupt-Faden.
    function stauSpiegel(L, x, z, boden) {
        const felder = L.stau;
        let y = -Infinity;
        for (let n = 0; felder && n < felder.length; n++) {
            const f = felder[n];
            const i = Math.floor(x / f.step) - f.gx0;
            const k = Math.floor(z / f.step) - f.gz0;
            if (i < 0 || k < 0 || i >= f.w || k >= f.h) continue;
            const v = f.fillY[i + k * f.w];
            if (v > y && !(boden >= v)) y = v;
        }
        return y;
    }
    // DER ÜBERLAUF (Priority-Flood, gelaende.K2 (b)): `barrier[c]` = die Höhe, über der Wasser die Spalte c passiert, `init[c]`
    // = der Halte-Pegel der Außenwelt am Fensterrand (innen +Infinity) → je Spalte die niedrigste Fluchthöhe nach außen
    // (Relaxation fill[nb] = max(fill[cur], barrier[nb]) über einen Min-Heap).
    function stauUeberlauf(barrier, w, h, init) {
        const n = w * h;
        const fill = new Float64Array(n);
        const heap = new Int32Array(n + 1);
        const pos = new Int32Array(n).fill(-1);
        let size = 0;
        const less = (a, b) => fill[a] < fill[b];
        const swap = (i, j) => {
            const t = heap[i];
            heap[i] = heap[j];
            heap[j] = t;
            pos[heap[i]] = i;
            pos[heap[j]] = j;
        };
        const up = (i) => {
            while (i > 1 && less(heap[i], heap[i >> 1])) {
                swap(i, i >> 1);
                i >>= 1;
            }
        };
        const down = (i) => {
            for (;;) {
                let m = i;
                const l = i * 2;
                const r = l + 1;
                if (l <= size && less(heap[l], heap[m])) m = l;
                if (r <= size && less(heap[r], heap[m])) m = r;
                if (m === i) break;
                swap(i, m);
                i = m;
            }
        };
        for (let c = 0; c < n; c++) {
            fill[c] = init[c];
            if (Number.isFinite(init[c])) {
                heap[++size] = c;
                pos[c] = size;
                up(size);
            }
        }
        const done = new Uint8Array(n);
        const NDX = [1, -1, 0, 0];
        const NDZ = [0, 0, 1, -1];
        while (size > 0) {
            const cur = heap[1];
            heap[1] = heap[size--];
            if (size > 0) {
                pos[heap[1]] = 1;
                down(1);
            }
            pos[cur] = -1;
            if (done[cur]) continue;
            done[cur] = 1;
            const ci = cur % w;
            const ck = (cur / w) | 0;
            for (let d = 0; d < 4; d++) {
                const ni = ci + NDX[d];
                const nk = ck + NDZ[d];
                if (ni < 0 || nk < 0 || ni >= w || nk >= h) continue;
                const nb = ni + nk * w;
                if (done[nb]) continue;
                const cand = Math.max(fill[cur], barrier[nb]);
                if (cand < fill[nb]) {
                    fill[nb] = cand;
                    if (pos[nb] >= 0) up(pos[nb]);
                    else {
                        heap[++size] = nb;
                        pos[nb] = size;
                        up(size);
                    }
                }
            }
        }
        return fill;
    }
    // DER SPIEGEL AM WERK: das Wasser an der Mitte des Werks `cl` (−Infinity: es steht nicht über Wasser und hält keines) —
    // das Feld (`stauFeld`) und die Auswahl der Werke, die der Stamm den Fäden schickt (`_stauFelder`), lesen ihn.
    function stauWerkY(L, cl) {
        return atlasSpiegel(L, (cl.minX + cl.maxX) * 0.5, (cl.minZ + cl.maxZ) * 0.5, -Infinity);
    }
    // DAS FELD EINES WERKS (`stauFelder`): ein Fenster in Welt-Spalten (gx = floor(x/step), das Werk ± REACH, höchstens WIN_MAX)
    // — die Sperre jeder Spalte ist der Boden `boden(x, z)` (der Boden des Feldes samt Edits: ein Damm aus Füllungen steht
    // darin) oder die Krone eines Baus, der sie deckt; der Rand gibt das Wasser nur frei, wo es fließt: nass auf seinem Spiegel,
    // wo der nicht über dem Spiegel am Werk liegt (stromab; stromauf fließt es zu, über trockenem Rand reicht der See weiter,
    // beides hält). Der Überlauf ist der Pegel jeder Spalte; gehalten (`fillY`) ist er dort, wo er über dem Boden und über dem
    // Spiegel des Gesetzes liegt, verbunden mit einer gehobenen Wasser-Spalte (eine trockene Mulde daneben bleibt trocken).
    // null, wenn das Werk nicht über Wasser steht oder nichts hebt.
    function stauFeld(L, cl, CFG, step, boden) {
        const werkY = stauWerkY(L, cl);
        if (!(werkY > -Infinity)) return null;
        let gx0 = Math.floor(cl.minX / step) - CFG.REACH;
        let gx1 = Math.floor(cl.maxX / step) + CFG.REACH;
        let gz0 = Math.floor(cl.minZ / step) - CFG.REACH;
        let gz1 = Math.floor(cl.maxZ / step) + CFG.REACH;
        if (gx1 - gx0 + 1 > CFG.WIN_MAX) gx1 = (gx0 = ((gx0 + gx1) >> 1) - (CFG.WIN_MAX >> 1)) + CFG.WIN_MAX - 1;
        if (gz1 - gz0 + 1 > CFG.WIN_MAX) gz1 = (gz0 = ((gz0 + gz1) >> 1) - (CFG.WIN_MAX >> 1)) + CFG.WIN_MAX - 1;
        const w = gx1 - gx0 + 1;
        const h = gz1 - gz0 + 1;
        const barrier = new Float64Array(w * h);
        const basis = new Float64Array(w * h);
        const init = new Float64Array(w * h).fill(Infinity);
        for (let c = 0; c < w * h; c++) {
            const ix = c % w;
            const kz = (c / w) | 0;
            const x = (gx0 + ix + 0.5) * step;
            const z = (gz0 + kz + 0.5) * step;
            let bY = boden(x, z);
            for (const b of cl.bauten)
                if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) bY = Math.max(bY, b.topY);
            barrier[c] = bY;
            basis[c] = atlasSpiegel(L, x, z, bY);
            if (ix === 0 || kz === 0 || ix === w - 1 || kz === h - 1)
                init[c] = basis[c] > -Infinity && basis[c] <= werkY + 0.05 ? basis[c] : Infinity;
        }
        const fill = stauUeberlauf(barrier, w, h, init);
        const fillY = new Float32Array(w * h).fill(NaN);
        const hebt = (c) => fill[c] < Infinity && fill[c] > barrier[c] + 0.01 && fill[c] > basis[c] + 0.01;
        const offen = [];
        for (let c = 0; c < w * h; c++) if (basis[c] > -Infinity && hebt(c)) offen.push(c);
        for (const c of offen) fillY[c] = fill[c];
        while (offen.length) {
            const c = offen.pop();
            const ix = c % w;
            for (const nb of [ix > 0 ? c - 1 : -1, ix < w - 1 ? c + 1 : -1, c - w, c + w])
                if (nb >= 0 && nb < w * h && !(fillY[nb] === fillY[nb]) && hebt(nb))
                    (offen.push(nb), (fillY[nb] = fill[nb]));
        }
        return fillY.some((v) => v === v) ? { gx0, gz0, w, h, step, fillY } : null;
    }
    // DIE FELDER DES STAUS (gelaende.K2 (b), gelesen von `stauSpiegel` über `L.stau`): je Werk der Werke `werke` (die Cluster
    // des Stamms `_stauWorkClusters`: Kasten minX/maxX/minZ/maxZ, Krone topY, Bauten `bauten`, Schlüssel `key`) sein Feld
    // (`stauFeld`, Regel `CFG` = CA_STAU des Stamms, Spalten-Kante `step`, Boden `boden`) an der Lage L, die dabei das Gesetz
    // ohne Stau liest (der Rufer hält `L.stau` leer). Gerechnet im Faden (voxel-worker `stauRechnen`, Lehre 14), nie im
    // Haupt-Faden. `merk` (oder null) ist der Stand der letzten Rechnung über der Edit-Liste `edits` und der Zahl der
    // Hydro-Kacheln `kacheln`: neu gerechnet wird nur ein neues Werk oder eines, in dessen Fenster ein neuer Edit reicht, und
    // jedes, wenn eine Kachel kam (ihr Wasser kann ein Werk tragen). → { felder, anders, merk }: `anders` die Felder, die
    // kamen, fielen oder neu gerechnet sind (ihre Zellen fallen).
    function stauFelder(L, werke, CFG, step, boden, merk, edits, kacheln) {
        const m = merk || { je: new Map(), edits: null, n: 0, kacheln: -1 };
        const neu = m.edits === edits && m.kacheln === kacheln ? edits.slice(m.n) : null;
        const R = CFG.REACH * step;
        const je = new Map();
        const anders = [];
        for (const cl of werke) {
            const alt = m.je.get(cl.key);
            const fern = (e) => {
                const r = R + editReich(e);
                return e.x + r < cl.minX || e.x - r > cl.maxX || e.z + r < cl.minZ || e.z - r > cl.maxZ;
            };
            if (alt !== undefined && neu && neu.every(fern)) je.set(cl.key, alt);
            else anders.push(alt, je.set(cl.key, stauFeld(L, cl, CFG, step, boden)).get(cl.key));
        }
        for (const [key, alt] of m.je) if (!je.has(key)) anders.push(alt);
        const felder = [...je.values()].filter(Boolean);
        return { felder, anders: anders.filter(Boolean), merk: { je, edits, n: edits.length, kacheln } };
    }
    // der Spiegel des stehenden Wasser-Körpers (Meer, See) der Zelle i einer Region — der See mit dem Pegel der Lage (`pegelHub`
    // in der Klasse des Sees, `waterLauf`). Leser: `atlasSpiegel`, `wasserSpiegel` und die Wasser-Linsen.
    function koerperY(L, h, i) {
        const y = h.water.waterY[i];
        const k = h.water.waterKind[i];
        return k === 2 ? y + pegelHub(L, y, h.water.waterLauf[i]) : k === 1 ? y + gezeitHub(L) : y;
    }

    // DIE GEZEIT (karte2.planet.wasser.gezeiten #1/#2, Zensus Rang 6 „Nordsee-Watt“): der Spiegel des MEERS folgt dem MOND UND DER
    // SONNE AM HIMMEL — EINE Uhr (himmel-buch-1): die zwei halbtägigen Partialtiden der harmonischen Analyse (Doodson 1921) hängen an
    // den Stundenwinkeln ihrer Gestirne, M2 an dem des Monds H☾, S2 an dem der Sonne H☉: η = A_M2 · cos(2 H☾ − g_M2) +
    // A_S2 · cos(2 H☉ − g_S2). H☉ = 2π · (Stunde ÷ 24 − ½) (der Tag der Prozesse, Mittag ½: `L.gezeit.stunde`, der Wirt reicht
    // `_gezeitStunde`), H☾ = H☉ − D, D die Elongation des Monds (`L.gezeit.mond`: der Abstand der Längen Mond − Sonne der EINEN
    // Kosmos-Funktion, welt-licht `kosmosZeit(...).mond.dLaenge` am selben Tag — derselbe Mond, den der Himmel zeichnet). Die
    // Perioden sind darum keine Zahlen des Gesetzes mehr: M2 ist der halbe Mondtag (am Mond der Erde 12,42 h), der Spring-Nipp-Takt
    // der halbe synodische Monat des Monds der Saat (29,54 d / 2 an der Standard-Saat). DAS ALTER DER GEZEIT (`alterH`): die
    // Springtide folgt Neu- und Vollmond um 0,984 · (g_S2 − g_M2) Stunden (NOAA Tide and Current Glossary / Australian Hydrographic
    // Office, „age of the tide“; an europäischen Küsten 1–2 Tage) — gewählt 36 h, also g_S2 − g_M2 = 36,6°. Bis himmel-buch-1
    // rechnete die Gezeit η = −Σ A · sin(2π t / T) mit festen Perioden aus den Stunden der Welt-Uhr: ZWEI Uhren für eine Sache —
    // die Springtide stand an der Standard-Saat 2,6 d VOR dem Neumond am Himmel, unter einem anderen Mond liefe sie frei.
    // DIE AMPLITUDEN der Pegel Cuxhaven (Deutsche Bucht; de.wikipedia „Gezeiten“, Tidenhub Nipp 2,54 m · Spring 3,48 m):
    // A_M2 = (Spring + Nipp) / 4 = 1,505 m, A_S2 = (Spring − Nipp) / 4 = 0,235 m — der mittlere Hub 3,01 m. DIE STUFE (`stufe`): der
    // Spiegel geht in Schritten von 5 cm — die gezeichneten Chunks am Meer bauen nur neu, wenn er eine Stufe wechselt (`_pegelTakt`
    // mit der Marke `_gezeitMarke`: der Preis folgt dem Schirm, nie der Welt). `hoch` das höchste Hochwasser (A_M2 + A_S2 = 1,74 m,
    // die Flut-Schwelle des Watts, `hydroWatt`). Ohne Träger (`L.gezeit`: jede Lage ohne Uhr — der Export, die Saat einer fremden
    // Welt, jede Linse ohne Zeit) steht der Spiegel: η = 0. Nur das Meer trägt sie — See und Fluss gehen ihren Pegel.
    // DIE HAFENZEIT κ (`hafen`, rad, `gezeitHafen`): um sie folgt das Hochwasser eines Orts dem Durchgang seines Monds (Hafenzeit,
    // „lunitidal interval“ — an der Nordsee je Hafen verschieden, eine Konstante des ORTS, keine der Gestirne); sie dreht beide
    // Teile gleich (η = Σ A · cos(2H − g − κ)), das Alter der Gezeit (g_S2 − g_M2) bleibt. Die Welt wählt sie so, dass ihre Geburt im
    // Mittel steht und die Ebbe läuft (η = 0, dη/dt < 0 zur Welt-Uhr 0 unter dem Mond der Geburt) — die Geburt jeder Welt rechnet
    // byte-gleich wie vor der Gezeit.
    const GEZEIT = Object.freeze({
        teile: Object.freeze([
            Object.freeze({ name: "M2", gestirn: "mond", amp: 1.505, gGrad: 0 }),
            Object.freeze({ name: "S2", gestirn: "sonne", amp: 0.235, gGrad: 36 / 0.984 }),
        ]),
        alterH: 36,
        stufe: 0.05,
        hoch: 1.74,
    });
    // die Winkel der Teile (2H − g, rad) zur Stunde `t` des Tags der Prozesse unter dem Mond der Elongation `mond` (rad)
    function gezeitWinkel(t, mond, wer) {
        if (!Number.isFinite(t)) throw new Error(`gelaende-core ${wer}: die Stunde der Welt-Uhr fehlt`);
        if (!Number.isFinite(mond))
            throw new Error(`gelaende-core ${wer}: DER MOND fehlt — die Gezeit folgt der Elongation des Monds (\`kosmosZeit(...).mond.dLaenge\`)`);
        const hS = 2 * Math.PI * (t / 24 - 0.5);
        const H = { sonne: hS, mond: hS - mond };
        return GEZEIT.teile.map((p) => 2 * H[p.gestirn] - (p.gGrad * Math.PI) / 180);
    }
    // die Hafenzeit κ der Welt aus ihrer Geburt (die Stunde `t0` und der Mond `mond0` zur Welt-Uhr 0): W = Σ A · e^(i(2H − g)),
    // κ = arg W − π/2 → η(t0) = |W| · cos(π/2) = 0, dη/dt ∝ −|W| · sin(π/2) < 0 (die Ebbe läuft)
    function gezeitHafen(t0, mond0) {
        const w = gezeitWinkel(t0, mond0, "gezeitHafen");
        let [re, im] = [0, 0];
        GEZEIT.teile.forEach((p, i) => ([re, im] = [re + p.amp * Math.cos(w[i]), im + p.amp * Math.sin(w[i])]));
        return Math.atan2(im, re) - Math.PI / 2;
    }
    // der Hub η des Meers in Stufen (ganze Zahl) zur Stunde `t` unter dem Mond `mond` an der Hafenzeit `hafen` (rad) an der Küste
    // mit dem Faktor `faktor` ihrer Bucht (C70: die Verstärkung A der Viertelwelle, `gezeitKuesten(...).faktor`; Garrett 1972 —
    // Fundy trägt den Hub des Atlantiks ×5 bis 16 m; die offene Küste A = 1): η = A · Σ A_i · cos(2H − g − κ)
    function gezeitStufe(t, mond, hafen, faktor) {
        const w = gezeitWinkel(t, mond, "gezeitStufe");
        if (!Number.isFinite(hafen)) throw new Error("gelaende-core gezeitStufe: DIE HAFENZEIT fehlt (`gezeitHafen` der Geburt der Welt)");
        if (!(faktor > 0 && Number.isFinite(faktor)))
            throw new Error("gelaende-core gezeitStufe: DER FAKTOR DER BUCHT fehlt (`gezeitKuesten(...).faktor`, die offene Küste 1) — " + faktor);
        let eta = 0;
        GEZEIT.teile.forEach((p, i) => (eta += p.amp * Math.cos(w[i] - hafen)));
        return Math.round((faktor * eta) / GEZEIT.stufe);
    }
    // DER NERV DES TRÄGERS (C70): die Stufe, die der Träger setzt, bleibt binnen der Spring-Amplitude seiner Bucht —
    // |k · stufe| ≤ A · Σ A_i + stufe/2 (Doodson 1921: die Summe der Teile ist die Springflut). O(1) auf dem Wert, den der Träger
    // ohnehin trägt; "" = hält, sonst der Riss mit vorher → jetzt und Schwelle.
    function gezeitTraegerHaelt(g) {
        const spring = g.faktor * GEZEIT.teile.reduce((s, p) => s + p.amp, 0) + GEZEIT.stufe / 2;
        const hub = Math.abs(g.k * GEZEIT.stufe);
        return hub <= spring ? "" : `der Träger hebt das Meer ${hub.toFixed(2)} m über die Springflut ${spring.toFixed(2)} m seiner Bucht (A ${g.faktor})`;
    }
    // der Hub des Meers über seinem Ruhe-Spiegel (m) zur Stufe k — der EINE Term (die Zelle des Meers `koerperY`, der Spiegel
    // `spiegelZurStufe`); `gezeitHub` ist er an der Lage, 0 ohne Träger
    function gezeitHubStufe(k) {
        return k * GEZEIT.stufe;
    }
    function gezeitHub(L) {
        const g = L.gezeit;
        return g ? gezeitHubStufe(g.k) : 0;
    }
    // der Träger der Gezeit zur Stunde `t` unter dem Mond `mond` an der Hafenzeit `hafen` an der Bucht mit dem Faktor `faktor`:
    // { stunde, mond, hafen, faktor, k } — der Wirt legt ihn in die Lage, der Faden bekommt ihn im Stand
    function gezeitStand(t, mond, hafen, faktor) {
        return Object.freeze({ stunde: t, mond, hafen, faktor, k: gezeitStufe(t, mond, hafen, faktor) });
    }
    // der mittlere Tidenhub (m), den der TRÄGER an der Bucht mit dem Faktor `faktor` setzt: die Spanne seiner Stufen je Mondtag
    // (24,84 h, zwei Fluten), gemittelt über einen Spring-Nipp-Takt (14 Mondtage) — der Hub der Welt, den die Sprosse
    // planet.wasser.gezeiten#3 gegen die Resonanz-Vorhersage 2 · A · A_M2 hält (NOAA: der mittlere Hub ist die Spanne MHW − MLW)
    function gezeitHubMittel(faktor) {
        let summe = 0;
        for (let d = 0; d < 14; d++) {
            let [lo, hi] = [Infinity, -Infinity];
            for (let h = 0; h <= 25; h += 0.25) {
                const t = d * 24.84 + h;
                const k = gezeitStufe(t, (2 * Math.PI * t) / (29.53 * 24), 0, faktor);
                [lo, hi] = [Math.min(lo, k), Math.max(hi, k)];
            }
            summe += hi - lo;
        }
        return (summe / 14) * GEZEIT.stufe;
    }
    // das höchste Hochwasser über dem Ruhe-Spiegel (m) an der Bucht mit dem Faktor `faktor` (die Springflut A · `hoch`)
    function gezeitHoch(faktor) {
        if (!(faktor > 0 && Number.isFinite(faktor))) throw new Error("gelaende-core gezeitHoch: DER FAKTOR DER BUCHT fehlt — " + faktor);
        return faktor * GEZEIT.hoch;
    }
    // DIE RESONANZ DER BUCHT (planet.wasser.gezeiten, C70; Garrett 1972, Nature 238:441: Golf von Maine und Fundy schwingen frei mit
    // 13,3 h gegen M2 12,42 h — darum der Hub bis 16 m): eine Bucht der Länge `laengeM` und Tiefe `tiefeM`, an ihrem Mund vom offenen
    // Meer mit der Amplitude `mundM` getrieben, ist ein Viertelwellen-Kanal (Merian: T0 = 4L/√(gh)); am geschlossenen Kopf steht
    // η = mund / |cos(kL)|. Die Reibung macht k komplex, k² = ω(ω + i·r)/(g·h), mit dem linearisierten Boden-Widerstand
    // r = 8·C_d·U/(3π·h) (Lorentz 1922, C_d = 0,0025 nach Taylor 1919); U ist der Strom am Mund, den der Kopf selbst treibt
    // (U = η_kopf·√(g/h)·|sin kL|) — ein Fixpunkt, gerechnet, nie gesetzt. → { verstaerkung, kopfM, eigenH, stromMs, schritte }
    const GEZEIT_RESONANZ = Object.freeze({ g: 9.81, cd: 0.0025, schritte: 40, genau: 1e-4 });
    function gezeitResonanz(laengeM, tiefeM, mundM, periodeH = 12.42) {
        if (!(laengeM >= 0 && tiefeM > 0 && mundM >= 0 && periodeH > 0))
            throw new Error("gelaende-core gezeitResonanz: Länge, Tiefe, Mund oder Periode fehlt");
        const R = GEZEIT_RESONANZ;
        const c = Math.sqrt(R.g * tiefeM);
        const w = (2 * Math.PI) / (periodeH * 3600);
        const a = (w / c) * laengeM;
        let A = 1;
        let U = 0;
        let n = 0;
        let sinKL = 0;
        for (; n < R.schritte; n++) {
            const e = (8 * R.cd * U) / (3 * Math.PI * tiefeM) / w;
            const s = Math.sqrt(1 + e * e);
            const al = a * Math.sqrt((s + 1) / 2);
            const be = a * Math.sqrt((s - 1) / 2);
            const ch = Math.cosh(be);
            const sh = Math.sinh(be);
            const cos2 = Math.cos(al) ** 2 * ch * ch + Math.sin(al) ** 2 * sh * sh;
            sinKL = Math.sqrt(Math.sin(al) ** 2 * ch * ch + Math.cos(al) ** 2 * sh * sh);
            const An = 1 / Math.sqrt(cos2);
            const Un = 0.5 * (U + An * mundM * Math.sqrt(R.g / tiefeM) * sinKL);
            const fertig = Math.abs(An - A) <= R.genau * An && n > 0;
            A = An;
            U = Un;
            if (fertig) break;
        }
        return { verstaerkung: A, kopfM: A * mundM, eigenH: (4 * laengeM) / c / 3600, stromMs: U, schritte: n + 1 };
    }
    // DER NERV DER RESONANZ: die Reibung dämpft nur — der Kopf trägt höchstens die reibungsfreie Merian-Verstärkung 1/|cos(π/2·T0/T)|,
    // endlich und > 0, der Fixpunkt steht binnen seiner Schritte; ein flacher, reibender Kanal darf unter 1 fallen (Friedrichs 2010,
    // „Contemporary Issues in Estuarine Physics“ Kap. 3: reibungs-dominierte Ästuare dämpfen landwärts) — still bis zum Bruch.
    // → null oder der Riss als Text; `z` = { verstaerkung, eigenH, periodeH, schritte }.
    function gezeitResonanzHaelt(z) {
        const merian = 1 / Math.max(1e-9, Math.abs(Math.cos((Math.PI / 2) * (z.eigenH / z.periodeH))));
        const gedeckt = z.verstaerkung <= merian * (1 + 1e-6);
        if (Number.isFinite(z.verstaerkung) && z.verstaerkung > 0 && gedeckt && z.schritte < GEZEIT_RESONANZ.schritte) return null;
        return "die Bucht verstärkt " + (+z.verstaerkung).toFixed(2) + "× bei T0 " + (+z.eigenH).toFixed(2) + " h gegen " + z.periodeH + " h in " + z.schritte + " Schritten (Merian/Garrett 1972: endlich, > 0, ≤ reibungsfrei " + merian.toFixed(2) + "×, Fixpunkt binnen " + GEZEIT_RESONANZ.schritte + ")";
    }
    // DIE BUCHT VON FUNDY gegen ihr Bild: Mund (Outer Bay) M2 2,1 m (PLoS ONE 2021, 10.1371/journal.pone.0257538, Tab. 2), Länge
    // 270 km, mittlere Tiefe 75 m → der Hub am Kopf (2·η) gegen den Hub bis 16 m (Minas, Burntcoat Head; die Tafel der Referenz)
    function gezeitGegenFundy() {
        const r = gezeitResonanz(270e3, 75, 2.1);
        const hub = 2 * r.kopfM;
        return { ...r, hubM: hub, abwPct: (100 * Math.abs(hub - 16)) / 16 };
    }
    function gezeitResonanzSelbsttest() {
        const f = [];
        const ok = { verstaerkung: 3, eigenH: 11, periodeH: 12.42, schritte: 6 };
        if (gezeitResonanzHaelt(ok) !== null) f.push("still ohne Bruch");
        if (!gezeitResonanzHaelt({ ...ok, verstaerkung: 8 })) f.push("feuert, wenn die Bucht über Merian verstärkt");
        const flach = gezeitResonanz(20e3, 1, 1.505);
        if (!(flach.verstaerkung < 1) || gezeitResonanzHaelt({ ...flach, periodeH: 12.42 }))
            f.push("der flache reibende Kanal dämpft (" + flach.verstaerkung.toFixed(2) + "×) und der Nerv bleibt still");
        if (!gezeitResonanzHaelt({ ...ok, verstaerkung: Infinity })) f.push("feuert, wenn die Verstärkung unendlich ist");
        // die kurze tiefe Bucht folgt dem Meer (A → 1), die Viertelwelle steht bei T0 = T
        const kurz = gezeitResonanz(1e3, 200, 1);
        if (Math.abs(kurz.verstaerkung - 1) > 0.01) f.push("die kurze Bucht verstärkt " + kurz.verstaerkung.toFixed(3) + "× statt 1");
        if (Math.abs(gezeitResonanz(374e3, 100, 1).eigenH - 13.3) > 0.2) f.push("Merian: 374 km bei 100 m schwingen nicht mit 13,3 h");
        const fu = gezeitGegenFundy();
        if (gezeitResonanzHaelt({ ...fu, periodeH: 12.42 })) f.push("der Nerv feuert an Fundy");
        if (fu.abwPct > 30) f.push("Fundy trägt " + fu.hubM.toFixed(1) + " m Hub statt 16 ±30 %");
        // DIE BUCHT IM GELÄNDE: ein Kanal 270 km × 60 km, 75 m tief, im Land, der Mund am Schelfrand (dahinter 3 km Tiefsee)
        const meer = (x, z) => (z >= 270e3 ? -3000 : z > 0 && Math.abs(x) < 30e3 ? -75 : 20);
        const b = gezeitBucht(meer, 0, 2e3, 0);
        if (Math.abs(b.laengeM - 270e3) > 8e3 || Math.abs(b.tiefeM - 75) > 1) f.push("die Strahlen messen die Kanal-Bucht " + (b.laengeM / 1e3).toFixed(0) + " km × " + b.tiefeM.toFixed(0) + " m statt 270 km × 75 m");
        // der Mund treibt mit A_M2 der Welt (1,505 m) statt Fundys 2,1 m — weniger Strom, weniger Reibung: die Bucht trägt > 8 m
        if (!(b.hubM > 8 && b.verstaerkung > fu.verstaerkung)) f.push("die Kanal-Bucht trägt " + b.hubM.toFixed(2) + " m bei " + b.verstaerkung.toFixed(2) + "× (Fundy " + fu.verstaerkung.toFixed(2) + "×) statt > 8 m");
        const offen = gezeitBucht((x, z) => (z > 0 ? -300 : 20), 0, 1e3, 0);
        if (Math.abs(offen.verstaerkung - 1) > 0.05) f.push("die offene Küste verstärkt " + offen.verstaerkung.toFixed(2) + "× statt 1");
        // DER TRÄGER TRÄGT DIE BUCHT: über einen Spring-Nipp-Takt (15 d, je Stunde) hebt die Kanal-Bucht das Meer A-mal so hoch wie
        // die offene Küste (±1 Stufe), und der Nerv des Trägers bleibt still; ein Träger über der Springflut seiner Bucht feuert
        let [hubB, hubO] = [0, 0];
        for (let h = 0; h < 360; h++) {
            const mond = (2 * Math.PI * h) / (29.53 * 24);
            const [gb, go] = [gezeitStand(h, mond, 0, b.verstaerkung), gezeitStand(h, mond, 0, 1)];
            if (gezeitTraegerHaelt(gb) || gezeitTraegerHaelt(go)) f.push("der Nerv des Trägers feuert ohne Bruch zur Stunde " + h);
            [hubB, hubO] = [Math.max(hubB, Math.abs(gb.k)), Math.max(hubO, Math.abs(go.k))];
        }
        if (Math.abs(hubB - b.verstaerkung * hubO) > 1.5) f.push("der Träger hebt die Bucht " + hubB + " Stufen statt A · " + hubO);
        if (!gezeitTraegerHaelt({ faktor: 1, k: 60 })) f.push("der Nerv des Trägers schweigt über der Springflut");
        return f;
    }
    // DIE BUCHT AN DER KÜSTE (C70): die Geometrie, die `gezeitResonanz` braucht, aus der Funktion des Geländes `hoeheAt(x, z)` am
    // Punkt (x, z) des Meers unter dem Ruhe-Spiegel `meerY` — gemessen, nie gesetzt. 16 Strahlen (Schritt 2 km, bis 300 km) suchen das
    // Land; der weiteste Strahl ist der Mund, sein Gegenstrahl führt an den Kopf. Von dort läuft die Achse zum Mund, bis das Meer
    // tiefer als der Schelfrand (200 m) fällt (Garrett 1972: Fundy und der Golf von Maine schwingen EINS bis zum Schelfrand) — die Länge ist der Weg, die Tiefe
    // das Mittel der Achse. Die offene Küste (kein Kopf) hat Länge 0 und folgt dem Meer (A = 1). Der Mund treibt mit A_M2 der Welt.
    // Ein Generator (`gezeitBuchtLauf`, je Strahl und Achsen-Schritt ein `yield`), damit ein Gang ihn über Bilder verteilt.
    // Die Achse endet am Schelfrand, nie an einer Kappe: `weit` 600 km wie die Küsten-Suche (Garrett 1972: der Golf von Maine und
    // Fundy schwingen als EIN System bis zum Schelfrand, Viertelwelle 374 km bei 100 m; bis C70 kappten 300 km die Buchten davor).
    const GEZEIT_BUCHT = Object.freeze({ strahlen: 16, schritt: 2e3, weit: 600e3, schelfRandM: 200 });
    function* gezeitBuchtLauf(hoeheAt, x, z, meerY) {
        const B = GEZEIT_BUCHT;
        const nass = (px, pz) => hoeheAt(px, pz) < meerY;
        const strahl = (px, pz, dx, dz, bis) => {
            for (let s = B.schritt; s <= bis; s += B.schritt) if (!nass(px + dx * s, pz + dz * s)) return s;
            return Infinity;
        };
        const d = [];
        for (let i = 0; i < B.strahlen; i++) {
            const w = (2 * Math.PI * i) / B.strahlen;
            d.push(strahl(x, z, Math.cos(w), Math.sin(w), B.weit));
            yield;
        }
        let m = 0;
        for (let i = 1; i < B.strahlen; i++) if (d[i] > d[m]) m = i;
        const zurueck = d[(m + B.strahlen / 2) % B.strahlen];
        const w = (2 * Math.PI * m) / B.strahlen;
        const [ux, uz] = [Math.cos(w), Math.sin(w)];
        let laenge = 0;
        let tiefe = 0;
        let n = 0;
        if (Number.isFinite(zurueck)) {
            // der Kopf liegt am Land hinter dem Punkt; die Achse läuft von dort zum Mund
            const [kx, kz] = [x - ux * zurueck, z - uz * zurueck];
            for (let s = B.schritt; s <= B.weit; s += B.schritt) {
                const [px, pz] = [kx + ux * s, kz + uz * s];
                const h = hoeheAt(px, pz);
                if (!(h < meerY) || meerY - h > B.schelfRandM) break;
                tiefe += meerY - h;
                n++;
                laenge = s;
                yield;
            }
        }
        const tiefeM = n ? tiefe / n : Math.max(1, meerY - hoeheAt(x, z));
        const r = gezeitResonanz(laenge, Math.max(1, tiefeM), GEZEIT.teile[0].amp);
        return { ...r, laengeM: laenge, tiefeM, richtung: w, hubM: 2 * r.kopfM, offen: laenge === 0 };
    }
    function gezeitBucht(hoeheAt, x, z, meerY) {
        const g = gezeitBuchtLauf(hoeheAt, x, z, meerY);
        for (;;) {
            const s = g.next();
            if (s.done) return s.value;
        }
    }
    // DIE KÜSTEN DES PLANETEN (C70): die Bucht der Fundy-Klasse (Viertelwelle zu M2 ≥ 80 km, Garrett 1972: 270 km) liegt jenseits des
    // Geländes der Lage (Skala `kontinentLambda` 9 km, Meer ≤ 50 m tief) — sie steht im Relief des PLANETEN. `gezeitPlanetHoehe` ist
    // seine Höhe über dem Meer der Zeit (m, planet-core `planetPunktR` mit dem Fuß `fussKm`) in der Tangential-Ebene am Ort
    // (`breite`, `laenge` rad; x nach Ost, z nach Nord, m) — der Planet-Kern kommt als Parameter `P`, die Scheibe `S`.
    const GEZEIT_KUESTE = Object.freeze({ fussKm: 2, strahlen: 32, schritt: 2e3, weit: 600e3 });
    function gezeitPlanetHoehe(P, S, breite, laenge, radiusM, fussKm = GEZEIT_KUESTE.fussKm) {
        const [cb, sb, cl, sl] = [Math.cos(breite), Math.sin(breite), Math.cos(laenge), Math.sin(laenge)];
        return (x, z) => {
            const [u, v] = [x / radiusM, z / radiusM];
            const px = cb * cl - sl * u - sb * cl * v;
            const py = sb + cb * v;
            const pz = cb * sl + cl * u - sb * sl * v;
            const m = Math.hypot(px, py, pz);
            return P.planetPunktR(S, px / m, py / m, pz / m, fussKm);
        };
    }
    // die Küsten um den Ort (0, 0): `strahlen` Strahlen (Schritt 2 km, bis 600 km) suchen je den ersten Übergang Land → Meer, an ihm
    // misst `gezeitBucht` die Bucht. Die nächste Küste ist die des Orts: ihr `faktor` (die Verstärkung A) trägt der Träger der Gezeit
    // (`gezeitStand`). → { kuesten: [{ x, z, abstandM, laengeM, tiefeM, verstaerkung, hubM, … }], faktor, naechste }
    function gezeitKuesten(hoeheAt, meerY) {
        const K = GEZEIT_KUESTE;
        const kuesten = [];
        for (let i = 0; i < K.strahlen; i++) {
            const w = (2 * Math.PI * i) / K.strahlen;
            const [ux, uz] = [Math.cos(w), Math.sin(w)];
            let land = hoeheAt(0, 0) >= meerY;
            for (let s = K.schritt; s <= K.weit; s += K.schritt) {
                if (!(hoeheAt(ux * s, uz * s) < meerY)) land = true;
                else if (land) {
                    kuesten.push({ x: ux * s, z: uz * s, abstandM: s, ...gezeitBucht(hoeheAt, ux * s, uz * s, meerY) });
                    break;
                }
            }
        }
        const naechste = kuesten.reduce((a, k) => (!a || k.abstandM < a.abstandM ? k : a), null);
        if (!naechste) throw new Error("gelaende-core gezeitKuesten: kein Strahl fand das Meer binnen " + K.weit / 1e3 + " km");
        return { kuesten, faktor: naechste.verstaerkung, naechste };
    }
    // DAS WATT IM BILD (der Bezug der Ufer-Bänder): der Anteil der Zeit, die der Grund `a` Meter über dem Ruhe-Spiegel unter Wasser
    // liegt (die Überflutungs-Dauer der Küsten-Ökologie) — unter dem Sinus der mittleren Tide A_M2: acos(a / A) / π, 1 unter dem
    // Niedrigwasser, 0 über dem Hochwasser. Der Schlick des Watts liegt, wo das Meer den Grund mehr als ein Achtel der Zeit deckt
    // (voll ab der Hälfte); Leser: die Boden-Farbe im Stamm (`_bodenFarbeAt`) und im Faden (`bodenFarbe`) über `aus.watt`
    // (`wasserSpiegel`: die Lage trägt die Gezeit, die Zelle ist Meer oder erreicht die Flut, `hydroWatt` — eine Niederung im
    // Land, eine Furt nahe dem Meeresspiegel, bleibt ihr Boden).
    function wattSchlick(a) {
        const A = GEZEIT.teile[0].amp;
        const t = Math.max(-1, Math.min(1, a / A));
        const p = Math.acos(t) / Math.PI;
        const u = Math.max(0, Math.min(1, (p - 0.125) / (0.5 - 0.125)));
        return u * u * (3 - 2 * u);
    }
    // DER SPIEGEL DER GEWÄSSER an (x, z): MAX aus Meer (`waterLevel` samt dem Hub der Gezeit der Lage, `gezeitHub` — Default
    // überall), See (3×3 der Zellen — die Dilatation gegen den quantisierten Becken-Rand) und Fluss-Spiegel. `aus` (optional)
    // trägt die beiden Bezüge getrennt: `see` (Meer/See), `fluss` (der Fluss-Spiegel oder null) und `ufer` (seine Kronen-Blende).
    // KEINE Wasser-Probe: „ist hier Wasser“ fragt jeder Leser `atlasSpiegel` (über den Körper des Stamms).
    // DIE GEZEIT (planet.wasser.gezeiten #1): das Meer steht auf der Stufe des Trägers der Lage (`L.gezeit`) — dasselbe `gezeitHub`,
    // das `atlasSpiegel` (Körper, Nässe, Bild, Ferne) über `spiegelZurStufe` trägt; eine Lage ohne Uhr bekommt die Stunde als
    // Träger (`lageZurStunde`). Die Ufer-Bänder lesen denselben Spiegel in RUHE (`uferSpiegel` → `lageRuhe`): Strand, Schlick und
    // Höhen-Feuchte sind Bezüge, die bleiben (das Watt im Bild trägt `wattSchlick`), byte-gleich wie vor der Gezeit.
    function wasserSpiegel(L, x, z, aus) {
        const meer = (typeof L.waterLevel === "number" ? L.waterLevel : 0) + gezeitHub(L);
        let level = meer;
        let watt = 0;
        const h = hydroRegion(L, x, z);
        if (h && h.ready && h.water && h.water.waterKind) {
            const dim = h.dim;
            const ci = Math.floor((x - h.originX) / h.cell);
            const cj = Math.floor((z - h.originZ) / h.cell);
            const wK = h.water.waterKind;
            // das Watt der Zelle: das Meer selbst oder eine Zelle, die die Flut erreicht (`hydroWatt`) — nie die Niederung im Land
            const i0 = ci + cj * dim;
            const wattK = h.water.wattK;
            if (ci >= 0 && cj >= 0 && ci < dim && cj < dim) watt = wK[i0] === 1 || (wattK && wattK[i0] > 0) ? 1 : 0;
            for (let dj = -1; dj <= 1; dj++) {
                for (let di = -1; di <= 1; di++) {
                    const ni = ci + di;
                    const nj = cj + dj;
                    if (ni < 0 || nj < 0 || ni >= dim || nj >= dim) continue;
                    const idx = ni + nj * dim;
                    if (wK[idx] === 2 && koerperY(L, h, idx) > level) level = koerperY(L, h, idx);
                }
            }
        }
        const river = flussAm(L, x, z);
        if (aus) {
            // `watt`: die Lage trägt die Gezeit, die Zelle ist Meer oder Watt und der Bezug ist das Meer (der Schlick, `wattSchlick`)
            if (L.gezeit) aus.watt = watt && level === meer ? 1 : 0;
            aus.see = level;
            aus.fluss = river ? river.surfaceY : null;
            aus.ufer = river ? river.ufer : 0;
        }
        if (river && river.surfaceY > level) level = river.surfaceY;
        return level;
    }
    // DIE TEILE DES SPIEGELS (planet.wasser.gezeiten): der Spiegel der Körper an (x, z) über dem Boden `terrainTopY`, zerlegt in
    // das, was die Gezeit nicht bewegt, und die Schwellen des Meers — `SPIEGEL_TEILE` Zahlen ab `o` in `t`: [0] die Stufe, ab der
    // das Meer die Zelle trägt (−∞ das Meer selbst und der Ozean jenseits der Regionen, die Flut-Schwelle des Watts `hydroWatt`,
    // +∞ sonst), [1] der Ruhe-Spiegel dieses Meers, [2] der stehende Körper der Zelle ohne Gezeit (der See mit seinem Pegel); am
    // Rand (3×3, nur wo die Zelle selbst kein Körper ist) [3] der höchste See, [4] der höchste Ruhe-Spiegel des Meers und [5] die
    // niedrigste Flut-Schwelle des Watts; [6] der Stau (`stauSpiegel`). `spiegelZurStufe` setzt sie zur Stufe k zusammen, und
    // `atlasSpiegel` IST diese Zusammensetzung zur Stufe der Lage (EIN Gesetz). Wer den Spiegel einmal rechnet und zu jeder
    // Stunde zeichnet, trägt die Teile: der Fern-Ring (der Faden rechnet sie je Punkt, der Wirt setzt sie bei jedem Wechsel der
    // Stufe neu zusammen, `_fernRingY`) — bis hier zeichnete er die Ferne zur Stunde ihres Baus.
    const SPIEGEL_TEILE = 7;
    const SPIEGEL_HIER = new Float64Array(SPIEGEL_TEILE);
    function spiegelTeile(L, x, z, terrainTopY, t, o) {
        t[o] = Infinity;
        t[o + 1] = 0;
        t[o + 2] = -Infinity;
        t[o + 3] = -Infinity;
        t[o + 4] = -Infinity;
        t[o + 5] = Infinity;
        const wl = typeof L.waterLevel === "number" ? L.waterLevel : 0;
        let inRegion = false;
        const h = hydroRegion(L, x, z);
        if (h && h.ready && h.water && h.water.waterKind) {
            const dim = h.dim;
            const ci = Math.floor((x - h.originX) / h.cell);
            const cj = Math.floor((z - h.originZ) / h.cell);
            if (ci >= 0 && cj >= 0 && ci < dim && cj < dim) {
                inRegion = true;
                const wK = h.water.waterKind;
                const wY = h.water.waterY;
                const wW = h.water.wattK;
                const i = ci + cj * dim;
                if (wK[i] === 1) {
                    t[o] = -Infinity;
                    t[o + 1] = wY[i];
                } else if (wK[i] === 2) t[o + 2] = koerperY(L, h, i);
                else {
                    if (wW && wW[i] > 0) {
                        t[o] = wW[i];
                        t[o + 1] = wl;
                    }
                    for (let dj = -1; dj <= 1; dj++) {
                        for (let di = -1; di <= 1; di++) {
                            const ni = ci + di;
                            const nj = cj + dj;
                            if (ni < 0 || nj < 0 || ni >= dim || nj >= dim) continue;
                            const n = ni + nj * dim;
                            if (wK[n] === 1) {
                                if (wY[n] > t[o + 4]) t[o + 4] = wY[n];
                            } else if (wK[n] === 2) {
                                const y = koerperY(L, h, n);
                                if (y > t[o + 3]) t[o + 3] = y;
                            } else if (wW && wW[n] > 0 && wW[n] < t[o + 5]) t[o + 5] = wW[n];
                        }
                    }
                }
            }
        }
        if (h && h.ready && !inRegion) {
            t[o] = -Infinity;
            t[o + 1] = wl;
        }
        t[o + 6] = stauSpiegel(L, x, z, terrainTopY);
        return t;
    }
    // der Spiegel der Körper aus seinen Teilen zur Stufe k der Gezeit (`wl` der Ruhe-Spiegel des Meers der Lage): die Zelle trägt
    // das Meer ab ihrer Schwelle, sonst ihren See, sonst den Rand, wenn der Boden darunter liegt; darüber der Stau
    // `aus` (optional): `aus.meer` 1, wo das Meer samt seinem Hub den Spiegel trägt (∂Spiegel/∂Hub = 1), sonst 0 — der Leser des
    // gezeichneten Wassers hebt mit ihm den Vertex an der Uhr (`_wasserNetzHoehe`, der Wasser-Stoff `uGezeit`)
    function spiegelZurStufe(t, o, k, terrainTopY, wl, aus) {
        const hub = gezeitHubStufe(k);
        let level;
        let meer = 0;
        if (k >= t[o]) (level = t[o + 1] + hub), (meer = 1);
        else if (t[o + 2] > -Infinity) level = t[o + 2];
        else {
            let rim = t[o + 3];
            if (t[o + 4] + hub > rim) (rim = t[o + 4] + hub), (meer = 1);
            if (k >= t[o + 5] && wl + hub > rim) (rim = wl + hub), (meer = 1);
            level = Number.isFinite(terrainTopY) && rim > -Infinity && terrainTopY < rim ? rim : -Infinity;
            if (level === -Infinity) meer = 0;
        }
        if (t[o + 6] > level) (level = t[o + 6]), (meer = 0);
        if (aus) aus.meer = meer;
        return level;
    }
    // die Teile des Meers allein (der Ruhe-Spiegel `wl`, zu jeder Stufe samt der Gezeit): der Spiegel vor der Hydrosphäre
    function spiegelMeer(t, o, wl) {
        t[o] = -Infinity;
        t[o + 1] = wl;
        t[o + 2] = -Infinity;
        t[o + 3] = -Infinity;
        t[o + 4] = -Infinity;
        t[o + 5] = Infinity;
        t[o + 6] = -Infinity;
        return t;
    }
    // der niedrigste Spiegel aus diesen Teilen über den Hub der Gezeit: zum niedrigsten Niedrigwasser — oder zur Stufe, ab der das
    // Meer die Zelle trägt (darunter trägt sie ihren Rand, der einen See höher halten kann); nass darunter heißt nass zu jeder Stunde
    function spiegelNiedrigst(t, o, terrainTopY, wl) {
        const K = GEZEIT_HOCH.k;
        const tief = spiegelZurStufe(t, o, -K, terrainTopY, wl);
        return t[o] > -K && t[o] <= K ? Math.min(tief, spiegelZurStufe(t, o, t[o], terrainTopY, wl)) : tief;
    }
    // trägt der Spiegel aus diesen Teilen die Gezeit? (eine Schwelle des Meers in ihrem Hub, oder ein Meer am Rand)
    function spiegelMitGezeit(t, o) {
        return t[o] <= GEZEIT_HOCH.k || t[o + 4] > -Infinity || t[o + 5] <= GEZEIT_HOCH.k;
    }
    // DER SPIEGEL DES WASSERS an (x, z) über dem Boden `terrainTopY` (−Infinity = hier nie Wasser): der Körper der Zelle (Meer,
    // See) voll in jeder Tiefe; Land neben einem Körper (3×3) dessen Spiegel, wenn der Boden darunter liegt — nur bei ENDLICHEM
    // Boden („unbekannt“ heißt keine Rand-Erweiterung, nie „immer nass“); jenseits der Region ist das Meer der Default-Körper
    // (der Ozean ist global, V17.117). Der Fluss zählt mit seiner ganzen Breite, bei unbekanntem Boden nur sein Kanal-Kern.
    // `aus` (optional) bekommt den Spiegel der Körper ohne den Fluss: `aus.koerper`.
    // `aus.meer` (spiegelZurStufe): 1, wo das Meer mit seinem Hub den Spiegel trägt — nie, wo der Fluss darüber steht.
    function atlasSpiegel(L, x, z, terrainTopY, aus) {
        const g = L.gezeit;
        const wl = typeof L.waterLevel === "number" ? L.waterLevel : 0;
        let level = spiegelZurStufe(spiegelTeile(L, x, z, terrainTopY, SPIEGEL_HIER, 0), 0, g ? g.k : 0, terrainTopY, wl, aus);
        if (aus) aus.koerper = level;
        const river = flussAm(L, x, z);
        if (river && river.surfaceY > level && (terrainTopY !== -Infinity || river.centerness > 0)) {
            level = river.surfaceY;
            if (aus) aus.meer = 0;
        }
        return level;
    }
    // DER SPIEGEL DES LANDS (planet.wasser.gezeiten): was BLEIBT — der Wurf des Walds, der Platz des Orts, Weg, Zaun und Bau —
    // fragt den Spiegel zum HÖCHSTEN Hochwasser (`lageHochwasser`: das Meer `hoch` über dem Ruhe-Spiegel, das ganze Watt geflutet
    // — Land ist, was über der Springflut liegt, wie die Salzwiese über dem Watt); nur das Wasser, das jetzt da ist (der Körper,
    // sein Bild, der Leib darin), liest die Gezeit der Stunde über `atlasSpiegel`. Die Welt ist eine FUNKTION: ein Wurf bei Ebbe
    // stünde sonst auf dem Grund des Meers, bei Flut fehlte er — je nach der Stunde, in der ein Chunk gebaut wird. Ohne Träger
    // (die Lage ohne Uhr) steht das Meer, ihr Land ist das der Lage. Der Pegel der Seen bleibt in der Lage (er ist ihr Wetter).
    // Leser: `_landAt` und der Wald im Stamm, im Faden der Wald, der Genesis-Ort und das Wasser des Orts (`ortNass`).
    const GEZEIT_HOCH = Object.freeze({ stunde: null, mond: null, hafen: null, k: Math.round(GEZEIT.hoch / GEZEIT.stufe) });
    // das TIEFSTE Niedrigwasser (Springebbe, −`hoch`): der Träger, an dem eine Probe das trockene Watt liest
    const GEZEIT_TIEF = Object.freeze({ stunde: null, mond: null, hafen: null, k: -Math.round(GEZEIT.hoch / GEZEIT.stufe) });
    const LAGE_HOCHWASSER = new WeakMap();
    // An der Bucht ist es die Springflut ihres Faktors (`gezeitHoch`), die offene Küste trägt `GEZEIT_HOCH`.
    function lageHochwasser(L) {
        if (!L.gezeit) return L;
        let v = LAGE_HOCHWASSER.get(L);
        const f = L.gezeit.faktor;
        const hoch = f > 0 && f !== 1 ? Object.freeze({ ...GEZEIT_HOCH, faktor: f, k: Math.round(gezeitHoch(f) / GEZEIT.stufe) }) : GEZEIT_HOCH;
        if (!v) LAGE_HOCHWASSER.set(L, (v = Object.create(L, { gezeit: { value: hoch } })));
        return v;
    }
    function landSpiegel(L, x, z, terrainTopY, aus) {
        return atlasSpiegel(lageHochwasser(L), x, z, terrainTopY, aus);
    }
    // DIE LAGE IN RUHE (planet.wasser.gezeiten #1): der Träger der Stufe 0 — das Meer auf seinem Ruhe-Spiegel, die Lage trägt die
    // Gezeit weiter (das Watt im Bild, `aus.watt`). Leser: der Bezug der Ufer-Bänder (`uferSpiegel`).
    const GEZEIT_RUHE = Object.freeze({ stunde: null, mond: null, hafen: null, k: 0 });
    const LAGE_RUHE = new WeakMap();
    function lageRuhe(L) {
        if (!L.gezeit) return L;
        let v = LAGE_RUHE.get(L);
        if (!v) LAGE_RUHE.set(L, (v = Object.create(L, { gezeit: { value: GEZEIT_RUHE } })));
        return v;
    }
    // DIE LAGE ZUR STUNDE `t` der Welt-Uhr (h) unter dem Mond `mond` (die Elongation, rad — der Rufer liest sie aus der Kosmos-
    // Funktion seiner Saat am selben Tag) an der Hafenzeit `hafen` (`gezeitHafen` seiner Geburt): der Träger, den der Wirt seiner
    // Lage gibt (`gezeitStand`), für eine Lage ohne Uhr — die Saat einer fremden Welt (`lageAus`), der Export, jede Linse, die die
    // Gezeit an einer Stunde liest. Ohne Mond oder Hafenzeit wirft sie beim Namen.
    function lageZurStunde(L, t, mond, hafen, faktor) {
        return Object.create(L, { gezeit: { value: gezeitStand(t, mond, hafen, faktor) } });
    }
    // DER BEZUG DER UFER-BÄNDER (Strand, Schlick, Pfad, Höhen-Feuchte; die Boden-Farbe in Wirt und Faden, das Blatt der Ferne):
    // der Spiegel der Gewässer in Ruhe (`wasserSpiegel` an `lageRuhe`)
    function uferSpiegel(L, x, z, aus) {
        return wasserSpiegel(lageRuhe(L), x, z, aus);
    }

    // ── DAS WELT-FELD (Leben C2a2: EINE Quelle für Stamm und jeden Faden) ───────────────────────────────────────────────────
    // Vier Stimmen der Saat in der Sprache der Stoff-Tags (lebendig · dichte · glut · magieleitung, je 0…1): keine Biom-Tafel,
    // die Welt trägt, wo ihre Stimmen resonieren. `lebendig` ist das SUBSTRAT DER ÄSUNG (das Leben-Feld des Stamms hebt und
    // senkt darüber, der Gau des Bestands äst darauf). Ab Genese 3 hat jede Stimme ihre eigene Wellenlänge und die Lage wird
    // vor dem Lesen verschoben (Domain-Warp, eigener Strom); darunter lesen alle vier bei λ 200 m. Bis hier stand die Formel
    // dreimal: im Stamm (`worldFieldAt`), als Spiegel im voxel-worker (`worldFieldAt`, Zahlen von Hand mitgezogen) und ein
    // drittes Mal für den Gau (`lebenSubstrat`).
    const WELT_FELD = Object.freeze({
        // Wellenlängen der Stimmen (m)
        lambdaLebendig: 200,
        lambdaDichte: 340,
        lambdaGlut: 520,
        lambdaMagieleitung: 160,
        // Domain-Warp: Hub (m) und Frequenz (λ ≈ 600 m, langsamer als jede Stimme)
        warpAmp: 40,
        warpScale: 1 / 600,
    });
    // die Rausch-Ströme des Welt-Felds am Samen (`Rausch` ist der SimplexNoise-Bau): je Stimme ein eigener Strom, der Strom
    // der Würfe (`rngNoise`) und der des Warps
    function weltFeldRausch(Rausch, seed) {
        if (typeof Rausch !== "function") throw new Error("gelaende-core: weltFeldRausch braucht den SimplexNoise-Bau");
        if (typeof seed !== "string" || !seed) throw new Error("gelaende-core: weltFeldRausch ohne Samen");
        return {
            seed: seed,
            lebendigNoise: new Rausch(seed + "-veg-lebendig"),
            dichteNoise: new Rausch(seed + "-veg-dichte"),
            glutNoise: new Rausch(seed + "-veg-glut"),
            magieNoise: new Rausch(seed + "-veg-magie"),
            rngNoise: new Rausch(seed + "-veg-rng"),
            warpNoise: new Rausch(seed + "-veg-warp"),
        };
    }
    // das Welt-Feld an (x, z): `R` die Ströme (`weltFeldRausch`), `gen` die Genese der Welt → { lebendig, dichte, glut,
    // magieleitung }
    function weltFeld(R, gen, x, z) {
        const n01 = (v) => Math.max(0, Math.min(1, (v + 1) / 2));
        if (gen >= 3) {
            const FC = WELT_FELD;
            const sL = 1 / FC.lambdaLebendig;
            const sD = 1 / FC.lambdaDichte;
            const sG = 1 / FC.lambdaGlut;
            const sM = 1 / FC.lambdaMagieleitung;
            const wpX = R.warpNoise.noise2D(x * FC.warpScale, z * FC.warpScale) * FC.warpAmp;
            const wpZ = R.warpNoise.noise2D(x * FC.warpScale + 51.7, z * FC.warpScale - 23.1) * FC.warpAmp;
            const wx = x + wpX;
            const wz = z + wpZ;
            return {
                lebendig: n01(R.lebendigNoise.noise2D(wx * sL, wz * sL)),
                dichte: n01(R.dichteNoise.noise2D(wx * sD + 100, wz * sD - 200)),
                glut: n01(R.glutNoise.noise2D(wx * sG + 500, wz * sG + 700)),
                magieleitung: n01(R.magieNoise.noise2D(wx * sM - 333, wz * sM + 999)),
            };
        }
        const s = 0.005;
        return {
            lebendig: n01(R.lebendigNoise.noise2D(x * s, z * s)),
            dichte: n01(R.dichteNoise.noise2D(x * s + 100, z * s - 200)),
            glut: n01(R.glutNoise.noise2D(x * s + 500, z * s + 700)),
            magieleitung: n01(R.magieNoise.noise2D(x * s - 333, z * s + 999)),
        };
    }

    // DIE STREICHLÄNGE (planet.wasser.seegang, rein additiv): der Seegang aus dem Wind ist FETCH-begrenzt — Sverdrup–Munk–
    // Bretschneider (Shore Protection Manual 1984, Gl. 3-33/3-34; JONSWAP, Hasselmann 1973): g·Hs/U² = 1,6·10⁻³ · (g·F/U²)^½,
    // voll ausgereift 0,243 — bei U = 10 m/s über F = 435 m Hs ≈ 0,11 m, über 50 km 1,14 m. DASSELBE Gesetz wie vehicle-core
    // `bootWelle` (das Boot am Anleger; `hsA`, `hsVoll` sind seine Zahlen). Die Dünung der Welt ist die der offenen See
    // (F ≥ `fRef`); ein Wasser mit kürzerer Streichlänge trägt den Anteil Hs(F, U) / Hs(fRef, U) = min(√F, S) / min(√fRef, S) mit
    // S = √F_voll(U), F_voll = (hsVoll/hsA)² · U²/g = 23 066 · U²/g. Der Kern gibt je Ort f = √(min(F, fRef)/fRef); der Stoff
    // schließt mit dem Wind am Wasser (`streichUvoll(g)`: U_voll = hsA·√(g·fRef)/hsVoll = 4,61 m/s auf der Erde, darüber ist auch fRef
    // fetch-begrenzt): k = min(f, U/U_voll) / min(1, U/U_voll).
    // F je Ort: je Richtung (16, je 22,5°) die Strecke über Wasser bis zum trockenen Ufer (`trocken`: die Höhe ohne Detail über dem
    // Meeresspiegel; ein Strahl, der auf Land beginnt, zählt ab dem ersten Wasser binnen 100 m), je Wind-Richtung das mit cos²
    // gewogene Mittel der fünf Strahlen ± 45° (Saville et al. 1962, das Verfahren der effektiven Streichlänge im SPM; auf die offene
    // See normiert: alle Strahlen fRef → F = fRef) und davon das MAXIMUM über die Richtungen — die See des Orts, wenn der Wind von
    // dort weht, wo sie am offensten ist. `seegangStreich` liest f bilinear zwischen den Ecken eines 64-m-Gitters (je Ort nur von
    // der Welt-Lage: Main und Faden rechnen dasselbe, Blätter treffen sich an der Naht).
    const STREICH = Object.freeze({ fRef: 50000, richtungen: 16, sektor: 2, schritt: 25, wachstum: 0.1, landM: 100, gitter: 64, hsA: 0.0016, hsVoll: 0.243 }); // prettier-ignore
    // der Wind, über dem auch die offene See fetch-begrenzt ist (m/s), bei der Schwere `g` der Welt (m/s², das Vorzeichen zählt nicht)
    function streichUvoll(g) {
        return (STREICH.hsA * Math.sqrt(Math.abs(g) * STREICH.fRef)) / STREICH.hsVoll;
    }
    function streichLaenge(L, x, z, trocken) {
        const S = STREICH;
        const tr = trocken || ((a, b) => hoehe(L, a, b, false) >= L.waterLevel);
        // je Strahl erst, wenn ein Sektor ihn fragt (-1: noch nicht gelaufen); trägt ein Sektor die offene See, endet die Suche
        const strahl = new Float64Array(S.richtungen).fill(-1);
        const amLand = tr(x, z);
        const lauf = (k) => {
            if (strahl[k] >= 0) return strahl[k];
            const a = (k * 2 * Math.PI) / S.richtungen,
                dx = Math.cos(a),
                dz = Math.sin(a);
            let d = 0,
                ab = amLand ? -1 : 0,
                F = S.fRef;
            while (d - Math.max(ab, 0) < S.fRef) {
                d += Math.max(S.schritt, S.wachstum * (d - Math.max(ab, 0)));
                const land = tr(x + dx * d, z + dz * d);
                if (ab < 0) {
                    if (!land) ab = d;
                    else if (d > S.landM) break;
                } else if (land) {
                    F = d - ab;
                    break;
                }
            }
            return (strahl[k] = ab < 0 ? 0 : Math.min(F, S.fRef));
        };
        let best = 0;
        for (let k = 0; k < S.richtungen; k++) {
            let sw = 0,
                sf = 0;
            for (let j = -S.sektor; j <= S.sektor; j++) {
                const c = Math.cos((j * Math.PI) / (S.richtungen / 2)) ** 2;
                sw += c;
                sf += c * lauf((k + j + S.richtungen) % S.richtungen);
            }
            if (sf / sw >= S.fRef * 0.999) return S.fRef; // die offene See (das Mittel der Gewichte rundet unter fRef)
            if (sf / sw > best) best = sf / sw;
        }
        return best;
    }
    const streichEcken = new WeakMap();
    function seegangStreich(L, x, z, trocken) {
        const S = STREICH;
        // die Ecken gelten der Lage (Saat und Meeresspiegel): die Lage des Wirts ist EIN Objekt über alle Welten der Sitzung
        const lage = L.seed + "|" + L.waterLevel;
        let m = streichEcken.get(L);
        if (!m || m.lage !== lage || m.size > 40000) streichEcken.set(L, (m = Object.assign(new Map(), { lage })));
        const ecke = (i, j) => {
            const k = i + "," + j;
            let f = m.get(k);
            if (f === undefined) {
                f = Math.sqrt(Math.min(streichLaenge(L, i * S.gitter, j * S.gitter, trocken), S.fRef) / S.fRef);
                m.set(k, f);
            }
            return f;
        };
        const gx = x / S.gitter,
            gz = z / S.gitter,
            i = Math.floor(gx),
            j = Math.floor(gz),
            u = gx - i,
            v = gz - j;
        return (ecke(i, j) * (1 - u) + ecke(i + 1, j) * u) * (1 - v) + (ecke(i, j + 1) * (1 - u) + ecke(i + 1, j + 1) * u) * v;
    }

    // DIE BRANDUNG AM GRUND (die Koralle, foundry-core boden `brandung`): die größte Geschwindigkeit des Wassers am Grund in der
    // Tiefe `tiefe` (m) unter dem Wind U (m/s) — wie Madin (2005, Diss. JCU, Kap. 4, Gl. 4.6) sie für das Riff rechnet: der
    // Seegang des Orts aus SEINER Streichlänge (Hs wie oben, die Periode SPM 1984 Gl. 3-34: g·T/U = 0,2857·(g·F/U²)^⅓, voll
    // ausgereift 8,134), die größte Welle unter ~1 000 Wellen eines Sturms H = 1,86·Hs (Longuet-Higgins 1952, Rayleigh:
    // Hmax/Hs = √(ln N / 2)), gebrochen bei 0,78 der Tiefe (Madin Gl. 4.5 ff.; McCowan), und die lineare Theorie am Grund
    // u = π·H / (T · sinh(k·h)) mit der Dispersion ω² = g·k·tanh(k·h). Die Bucht der Station (F 1 814 m) trägt im Sturm von
    // 24 m/s in 1 m Tiefe ≈ 0,9 m/s, in 4 m ≈ 0,1 m/s; die offene See (F ≥ 50 km) in 10 m ≈ 2 m/s.
    const BETT = Object.freeze({ tpA: 0.2857, tpVoll: 8.134, hMax: 1.86, bruch: 0.78 });
    function seegangBett(L, x, z, tiefe, U, g, trocken) {
        if (!(tiefe > 0) || !(U > 0)) return 0;
        const S = STREICH,
            G = Math.abs(g);
        if (!(G > 0)) throw new Error("seegangBett: die Schwere der Welt fehlt (state.gravity)");
        const f = seegangStreich(L, x, z, trocken),
            F = f * f * S.fRef;
        if (!(F > 0)) return 0;
        const Hs = Math.min(S.hsA * U * Math.sqrt(F / G), (S.hsVoll * U * U) / G),
            T = Math.min(BETT.tpA * (U / G) * Math.cbrt((G * F) / (U * U)), (BETT.tpVoll * U) / G),
            H = Math.min(BETT.hMax * Hs, BETT.bruch * tiefe),
            w = (2 * Math.PI) / T;
        // die Wellenzahl: Newton auf g·k·tanh(k·h) − ω² ab der Tiefwasser-Zahl
        let k = Math.max((w * w) / G, w / Math.sqrt(G * tiefe));
        for (let n = 0; n < 8; n++) {
            const th = Math.tanh(k * tiefe),
                fk = G * k * th - w * w,
                dk = G * th + G * k * tiefe * (1 - th * th);
            k -= fk / dk;
        }
        return (Math.PI * H) / (T * Math.sinh(k * tiefe));
    }

    // FELSWAND-ANFANG — der KERN des freien Entwurfs artifacts/entwurf/felswand/index.html WORTGLEICH, 8 Namen; geschrieben
    // von `werkbank entwurf einbau felswand` (scripts/lib/entwurf-saug.cjs), NIE von Hand ändern — der Beweis zahlengleich im selben Ruf.
    // prettier-ignore
    const FELSWAND = (function () {
        const deg=Math.PI/180;
        // ------------------------------------------------------------ DIE FORM: Millook Haven (Crackington-Formation, Oberkarbon)
        const W0={
          limb: 35,          // Schenkel gegen Achsenebene [deg] -> Oeffnungswinkel 70
          hinge: 13.0,       // Scharnierabstand senkrecht zur Achsenebene [m]
          axial: 6,          // Achsenebene gegen horizontal [deg]: 0 liegend, 90 aufrecht
          sharp: .997,       // 1 = Knick, 0.5 = sinusfoermig
          plunge: .22, undul: 1.3, jitter: .06, ridge: .3,
          cell: .42, sand: .5, amalg: .14, shale: .22,
          joint: 1, fall: .2, step: .55, rough: .05,
          height: 48, lean: .07, slope: .9, bay: .0008,
          spray: 1, veg: 1, seep: 1, abr: 3.2,
          sunEl: 12, sunAz: 68, sunI: 22, haze: 1.8,
          ev: .85,
          cam: [4,1.2,27], tgt: [-8,14.5,0], fov: 64,
        };
        function sunDirOf(w){ return [Math.cos(w.sunEl*deg)*Math.sin(w.sunAz*deg), Math.sin(w.sunEl*deg), Math.cos(w.sunEl*deg)*Math.cos(w.sunAz*deg)]; }
        function uniformsOf(w){
          return {
            uFold: [1/Math.tan(w.limb*deg),w.hinge,w.axial*deg,w.sharp],
            uFold2: [w.plunge,w.undul,w.jitter,w.ridge],
            uBed: [w.cell,w.sand,w.amalg,w.shale],
            uBed2: [w.joint,w.fall,w.step,w.rough],
            uCliff: [w.height,w.lean,w.slope,w.bay],
            uLife: [w.spray,w.veg,w.seep,w.abr],
            uSunDir: sunDirOf(w), uSunI: [w.sunI], uHaze: [w.haze],
          };
        }
        // Fleuty 1964: Zwischenschenkelwinkel eng 30-70, offen 70-120 Grad; liegende Falte = Achsenebene 0-10 Grad
        const PARAMETER=[
          { name: 'limb', wert: W0.limb, bereich: [10, 60], quelle: 'Ramsay 1974, Chevron-Faltung: Oeffnungswinkel = 2 x Schenkel' },
          { name: 'hinge', wert: W0.hinge, bereich: [2, 30], quelle: 'Scharnierabstand [m] der Crackington-Formation' },
          { name: 'axial', wert: W0.axial, bereich: [0, 90], quelle: 'Fleuty 1964: liegend 0-10 Grad' },
          { name: 'sharp', wert: W0.sharp, bereich: [0.5, 1], quelle: 'Ramsay 1974: 1 = Knick, 0.5 = sinusfoermig' },
          { name: 'height', wert: W0.height, bereich: [10, 120], quelle: 'Kliffhoehe [m]' },
          { name: 'sunEl', wert: W0.sunEl, bereich: [0, 90], quelle: 'Sonnenhoehe [deg]' },
          { name: 'sunAz', wert: W0.sunAz, bereich: [0, 360], quelle: 'Sonnenazimut [deg]' },
          { name: 'haze', wert: W0.haze, bereich: [0, 5], quelle: 'Nishita 1993, Mie-Dunst' },
        ];
        function derive(p){
          Object.assign(W0,p);
          return { sunDir: sunDirOf(W0), uniforms: uniformsOf(W0), oeffnung: 2*W0.limb };
        }
        function build(p,naehe=1){
          const d=derive(p);
          return { uniforms: d.uniforms, cam: W0.cam, tgt: W0.tgt, fov: W0.fov, spp: Math.max(1,Math.round(64*naehe)) };
        }
        function lehren(p){
          const d=derive(p), L=Math.hypot(...d.sunDir);
          return [
            { name: 'Zwischenschenkelwinkel', soll: [30, 120], ist: d.oeffnung, quelle: 'Fleuty 1964: eng 30-70, offen 70-120 Grad' },
            { name: 'Achsenebene liegend', soll: [0, 10], ist: W0.axial, quelle: 'Fleuty 1964: liegende Falte 0-10 Grad' },
            { name: 'Sonnenvektor Laenge', soll: [0.999999, 1.000001], ist: L, quelle: 'Einheitsvektor aus Hoehe und Azimut' },
          ].map(l=>({ ...l, ok: l.ist>=l.soll[0] && l.ist<=l.soll[1] }));
        }
        return { deg, W0, sunDirOf, uniformsOf, PARAMETER, derive, build, lehren };
    })();
    // FELSWAND-ENDE
    root.__gelaendeCore = Object.freeze({
        MOOS_ENTWURF: MOOS_ENTWURF,
        ENTWURF: {
            felswand: { ns: "FELSWAND", buehne: "worlds/gelaende/entwurf-felswand.js" },
            moos: { ns: "MOOS_ENTWURF", buehne: "worlds/gelaende/entwurf-moos.js" },
        },
        FELSWAND: FELSWAND,
        STREICH: STREICH,
        BETT: BETT,
        seegangBett: seegangBett,
        streichLaenge: streichLaenge,
        streichUvoll: streichUvoll,
        seegangStreich: seegangStreich,
        WELT_FELD: WELT_FELD,
        weltFeldRausch: weltFeldRausch,
        weltFeld: weltFeld,
        MESSUNG: MESSUNG,
        abdruckFeld: abdruckFeld,
        messStatistik: messStatistik,
        schichtSchritte: schichtSchritte,
        schichtMessung: schichtMessung,
        KORRIDOR: KORRIDOR,
        urteil: urteil,
        PLAN_ART: PLAN_ART,
        PLAN_VERSION: PLAN_VERSION,
        GRUND: GRUND,
        ortGesetz: ortGesetz,
        ortKlima: ortKlima, // das Klima des Plans (kultur-aus-klima; Leser: der Wirt `_siedlungKlima`, gate:settlement Teil R)
        ortErbgut: ortErbgut,
        kahlGrund: kahlGrund,
        ortKraut: ortKraut,
        ortBaum: ortBaum,
        WAERME_ART: WAERME_ART,
        waermeTraegt: waermeTraegt,
        ortLandung: ortLandung,
        ortSaat: ortSaat,
        ortSaatWahl: ortSaatWahl,
        ORT_SIEDLUNG: ORT_SIEDLUNG,
        ACKER_LAND: ACKER_LAND, // getreide-feld — die Land-Klasse des Ackers (Gefälle ≤ hangMax)
        ackerGefaelle: ackerGefaelle, // getreide-feld — das Gefälle eines Ackers über einer Höhe (Plan und Wirt)
        ackerHangTraegt: ackerHangTraegt, // getreide-feld — trägt das Gefälle einen Acker?
        LANDUNG: LANDUNG,
        planNormal: planNormal,
        planErbgut: planErbgut,
        lageRausch: lageRausch,
        lageAbbild: lageAbbild,
        lageAus: lageAus,
        planAbbild: planAbbild,
        planLage: planLage,
        LINSE: LINSE,
        RAUSCH: RAUSCH,
        rauschGitter: rauschGitter,
        rauschRaum: rauschRaum,
        FELS: FELS,
        HIMMELS_SICHT: HIMMELS_SICHT,
        himmelsSicht: himmelsSicht,
        bodenKarte: bodenKarte,
        satzPacke: satzPacke,
        satzVorlage: satzVorlage,
        morphCode: morphCode,
        morphNaht: morphNaht,
        bodenNaht: bodenNaht,
        bodenMorph: bodenMorph,
        bodenNahtBand: bodenNahtBand,
        STUFE_ZIEL: STUFE_ZIEL,
        stufeZiel: stufeZiel,
        felsStoff: felsStoff,
        felsStoffPunkt: felsStoffPunkt,
        HANG_SCHUTT: HANG_SCHUTT,
        HANG_SCHUTT_ST: HANG_SCHUTT_ST,
        MOOS: MOOS,
        moosDecke: moosDeckeO,
        moosDeckeHaelt: moosDeckeHaelt,
        moosKlima: moosKlima,
        MOOS_TRIEB: MOOS_TRIEB,
        moosPolsterDichte: moosPolsterDichte,
        moosTriebBauHaelt: moosTriebBauHaelt,
        moosSporophytGeometrie: moosSporophytGeometrie,
        moosTriebSorte: moosTriebSorte,
        moosZufall: moosZufall,
        moosTriebBlatt: moosTriebBlatt,
        moosAlter: moosAlter,
        moosLicht: moosLicht,
        moosPolsterHuelle: moosPolsterHuelle,
        moosTriebFarbe: moosTriebFarbe,
        moosStoff: moosStoff,
        moosDurchHaelt: moosDurchHaelt,
        moosTriebGeometrie: moosTriebGeometrie,
        moosPolster: moosPolster,
        MOOS_KUPPEL: MOOS_KUPPEL,
        moosKuppelFels: moosKuppelFels,
        moosKuppelGrund: moosKuppelGrund,
        moosKuppelGrundHaelt: moosKuppelGrundHaelt,
        moosKuppelSubstrat: moosKuppelSubstrat,
        moosKuppelSichtNetz: moosKuppelSichtNetz,
        moosKuppelGrundMoos: moosKuppelGrundMoos,
        moosKuppelSubstratFarbe: moosKuppelSubstratFarbe,
        moosKuppelSubstratHaelt: moosKuppelSubstratHaelt,
        moosKuppelKolonien: moosKuppelKolonien,
        moosKolonieTriebe: moosKolonieTriebe,
        moosKuppel: moosKuppel,
        moosTriebHaelt: moosTriebHaelt,
        ERDE_KLIMA: ERDE_KLIMA,
        ortErde: ortErde,
        ahHumus: ahHumus, // A129: der Ah der offenen Erde (Chroma 5, 10YR) — Bühne und Welt lesen dasselbe
        AH_HUMUS: AH_HUMUS,
        anschnittErde: anschnittErde,
        felsAnschnitt: felsAnschnitt,
        moosDeckung: moosDeckung,
        BODEN_ANTEILE: BODEN_ANTEILE,
        bodenAnteile: bodenAnteile,
        bodenAnteileHaelt: bodenAnteileHaelt,
        bodenAnteileSelbsttest: bodenAnteileSelbsttest,
        moosTeppich: moosTeppich, // Leser: gate:hoehlen-sicht (q) — das Fern-Mittel gegen das Nah-Mittel
        moosSchwelle: moosSchwelle,
        hangSchuttAnteil: hangSchuttAnteil,
        hangSchutt: hangSchutt,
        SCHUTT_FAECHER: SCHUTT_FAECHER,
        schuttFaecher: schuttFaecher,
        MULDE: MULDE,
        muldeEcken: muldeEcken,
        felsBasis: felsBasis,
        felsFarbe: felsFarbe,
        felsKruemmung: felsKruemmung,
        felsNetz: felsNetz,
        felsMittel: felsMittel,
        felsLage: felsLage,
        SCHICHTFOLGE: SCHICHTFOLGE,
        SCHICHT_FAZIES: SCHICHT_FAZIES,
        schichtMilieu: schichtMilieu,
        schichtfolge: schichtfolge,
        schichtfolgeAus: schichtfolgeAus,
        schichtZeiten: schichtZeiten,
        schichtfolgeAn: schichtfolgeAn,
        schichtfolgeBei: schichtfolgeBei,
        fossilAn: fossilAn,
        felsMittelWerte: felsMittelWerte,
        felsBankung: felsBankung,
        felsFein: felsFeinO,
        felsWelle: felsWelleO,
        felsGeologie,
        felsGeoFalte,
        felsBankY,
        felsWandZ,
        felsWand: felsWandZO,
        felsWandHaelt,
        felsWandHaeltSelbsttest,
        felsSandHaelt,
        felsSandHaeltSelbsttest,
        FELS_WAND: WAND,
        KNICK,
        felsEinfall,
        felsFalte,
        faltungHaelt,
        faltungHaeltSelbsttest,
        LAGER_FELS,
        lagerArt,
        felsLagerStoff,
        lagerKontakt,
        lagerAusbiss,
        lagerAusbissO,
        lagerKoerperU,
        felsBoden,
        lagerFelsHaelt,
        lagerFelsHaeltSelbsttest,
        FELS_GEO_HEIMAT,
        FALTUNG,
        grossTerm,
        GROSS_FENSTER,
        schuttKorn: schuttKornO,
        schuttMittel: schuttMittel,
        FELS_SAAT: FELS_SAAT,
        felsZahl: ZAHL,
        statistik: statistik,
        hangBaender: hangBaender,
        HANG_BAENDER: HANG_BAENDER,
        maeanderZahl: maeanderZahl,
        MAEANDER: MAEANDER,
        FLUSS_BREITE: FLUSS_BREITE,
        flussBreite: flussBreite,
        GEWAESSER_ART: GEWAESSER_ART,
        gewaesserArt: gewaesserArt,
        gewaesserAm: gewaesserAm,
        laufAbfluss: laufAbfluss,
        GEWAESSER_OPTIK: GEWAESSER_OPTIK,
        gewaesserOptik: gewaesserOptik,
        PLANKTON_GESETZ: PLANKTON_GESETZ,
        planktonJahr: planktonJahr,
        plankton: plankton,
        planktonTyp: planktonTyp,
        produktionTyp: produktionTyp,
        planktonRef: planktonRef,
        planktonTraeger: planktonTraeger,
        planktonAnker: planktonAnker,
        secchiFall1: secchiFall1,
        streuSchicht: streuSchicht,
        VERSION: VERSION,
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt
        LANDFORM_REGLER: LANDFORM_REGLER,
        ORT_GEOLOGIE: ORT_GEOLOGIE,
        OFFSET_KNOTEN: OFFSET_KNOTEN,
        RELIEF_KNOTEN: RELIEF_KNOTEN,
        NETZ_KANTE: NETZ_KANTE,
        hoehe: hoehe,
        bodenY: bodenY, // relief3 (additiv): der EINE 2D-Boden über dem Gesetz — Gewässer (nie auf einer Fläche), dann die Edits
        hoeheHerkunft: hoeheHerkunft, // relief3 (additiv): die Höhe mit Herkunft — Zahl und die Schichten, die sie trugen
        ERDBAU: ERDBAU,
        erdbauNormal: erdbauNormal,
        ERDBAU_KNOTEN: ERDBAU_KNOTEN,
        erdbauStufen: erdbauStufen,
        erdbauTeileOhne: erdbauTeileOhne,
        erdbauFolge: erdbauFolge,
        erdbauStand: erdbauStand, // relief10 (additiv): Liste und Teile aus EINEM Stand je Schlüssel
        erdbauJeMit: erdbauJeMit, // relief10 (additiv): die Änderung je Schlüssel, ganz
        erdbauY: erdbauY,
        erdbauFlaeche: erdbauFlaeche,
        erdbauWand: erdbauWand,
        erdbauGrund: erdbauGrund,
        erdbauHohl: erdbauHohl,
        erdbauKeller: erdbauKeller,
        erdbauSchnitt: erdbauSchnitt,
        EDIT_FORM: EDIT_FORM,
        editForm: editForm,
        editAnschnitt: editAnschnitt,
        EDIT_MASCHE: EDIT_MASCHE, // relief6: die feine Masche am Edit (Teilung, Projektion, Grenzen des Profils)
        editVerfeinern: editVerfeinern,
        bodenSchnitt: bodenSchnitt,
        SCHNITT_KORN: SCHNITT_KORN, // relief7: das Korn des Schnitts (Skelett, Krume, Gefüge, Wurzeln) als Körper im Raum
        schnittKorn: schnittKornO,
        schnittRausch: schnittRauschO,
        krumeNahPxM: KRUME_NAH_PXM,
        krumeFlaeche: krumeFlaecheO, // A129: die Krume auf der Fläche des Ah (Albedo und Relief, dieselben Proben wie der Schnitt)
        ZAHL: ZAHL, // das Rechenwerk der Zahlen (der Vertex, die Probe): `schnittKorn(G.ZAHL, …)`
        schnittTonMittel: schnittTonMittel,
        schnittFarbe: schnittFarbeO, // die Farbe des Schnitts aus Korn und Ecke (Fragment und Studio)
        anschnittEcke: anschnittEcke,
        schnittWand: schnittWand, // die Wand des Schnitts in Zahlen (das Werk im Studio worlds/terrain)
        editHalbHoch: editHalbHoch,
        schnittProfil: schnittProfil,
        BODEN_PROFIL: BODEN_PROFIL, // relief5: das Bodenprofil (Decke, Ah, Bv, Cv, R)
        bodenAn: bodenAn, // relief5 (additiv): der Boden-Leser — Horizont, Decke und Gestein an (x, z) in Tiefe t
        bodenDecke: bodenDecke,
        deckeAm: deckeAm,
        editReich: editReich,
        editKrone: editKrone,
        editHoehe: editHoehe,
        mitEdits: mitEdits,
        editsImGitter: editsImGitter,
        bandOben: bandOben,
        bandUnten: bandUnten,
        bandUmEdits: bandUmEdits,
        ortCtx: ortCtx,
        LAGE_GRUND: LAGE_GRUND,
        lageGrund: lageGrund,
        hoehenRaster: hoehenRaster,
        hangOrt: hangOrt,
        WIND_FORM: WIND_FORM,
        windForm: windForm,
        HOEHLEN_MUND: HOEHLEN_MUND,
        MUENDUNG: MUENDUNG,
        muendungDerZelle: muendungDerZelle,
        hoehlenMuendungen: hoehlenMuendungen,
        mundHaelt: mundHaelt,
        mundSelbsttest: mundSelbsttest,
        BODEN_GENERATION: BODEN_GENERATION,
        erbgutNormal: erbgutNormal,
        wildnisY: wildnisY,
        termY: termY,
        bahnAm: bahnAm, // w11-fahrzeug (rein additiv): der Ort auf der Bahn — der Fahrer und die Garage lesen ihn
        SCHNEE: SCHNEE,
        schnee: schnee,
        waldStufe: waldStufe, // biome-hoehenstufen — die Höhe am Ort im Maß der Waldgrenze (0 Meer · 1 Schnee-Beginn)
        TEMPERATUR: TEMPERATUR,
        temperatur: temperatur,
        temperaturFeld: temperaturFeld,
        temperaturAus: temperaturAus,
        EIS: EIS,
        wasserKoerper: wasserKoerper,
        eisDicke: eisDicke,
        meerEis: meerEis,
        seeEisDicke: seeEisDicke,
        SCHMELZE: SCHMELZE,
        NIEDERSCHLAG: NIEDERSCHLAG,
        schneePegel: schneePegel,
        schneeLinie: schneeLinie,
        schneeVersatz: schneeVersatz,
        schneeZunge: schneeZunge,
        schneeBand: schneeBand,
        schneeJahr: schneeJahr,
        DECKE: DECKE,
        KRATER_BAU: KRATER_BAU,
        kraterBauland: kraterBauland,
        kraterBauHaelt: kraterBauHaelt,
        kraterBauHaeltDer: kraterBauHaeltDer,
        kraterBauSelbsttest: kraterBauSelbsttest,
        kraterWegFrei: kraterWegFrei,
        schneeTiefe: schneeTiefe,
        schneeTritt: schneeTritt,
        schneeTafel: schneeTafel,
        schneeTrittAm: schneeTrittAm,
        schneeStand: schneeStand,
        schneeStandAm: schneeStandAm,
        schneeStandHaelt: schneeStandHaelt,
        schneeStandSelbsttest: schneeStandSelbsttest,
        fernMaschenGitter: fernMaschenGitter,
        fernRingBahnenVon: fernRingBahnenVon,
        fernMascheZuTeuer: fernMascheZuTeuer,
        fernMaschenSelbsttest: fernMaschenSelbsttest,
        unterDeckeGesetz: unterDeckeGesetz,
        offenUnter: offenUnter,
        schneeOffen: schneeOffen,
        ueberdachungHaelt: ueberdachungHaelt,
        ueberdachungSelbsttest: ueberdachungSelbsttest,
        hydroKastenLuecke: hydroKastenLuecke,
        hydroKastenHaelt: hydroKastenHaelt,
        hydroWeltReiheHaelt: hydroWeltReiheHaelt,
        hydroKastenSelbsttest: hydroKastenSelbsttest,
        RELIEF_UNTER_SCHNEE: RELIEF_UNTER_SCHNEE,
        deckeTiefe: deckeTiefe,
        RELIEF_ZAHLEN: RELIEF_ZAHLEN,
        kornUnterDecke: kornUnterDecke,
        reliefUnterDecke: reliefUnterDecke,
        reliefUnterDeckeHaelt: reliefUnterDeckeHaelt,
        WOLKE: WOLKE,
        PEGEL: PEGEL,
        abfluss: abfluss,
        LAUF: LAUF,
        laufKlasse: laufKlasse,
        hackLaenge: hackLaenge,
        korn: korn,
        kornBett: kornBett,
        kornKlasse: kornKlasse,
        KORN: KORN,
        KORN_KLASSEN: KORN_KLASSEN,
        HANG: HANG,
        hangBoden: hangBoden,
        hangTiefe: hangTiefe,
        FELS_FREI_ST: FELS_FREI_ST,
        felsFrei: felsFrei,
        felsFreiHaelt: felsFreiHaelt,
        felsFreiHaeltSelbsttest: felsFreiHaeltSelbsttest,
        krumeHaelt: krumeHaelt, // A129: der Nerv der Krume (Cierniewski 2008), gelesen von huelle.js grundHaelt
        krumeHaeltSelbsttest: krumeHaeltSelbsttest,
        BILANZ: BILANZ,
        bilanzEdits: bilanzEdits,
        kegelStufe: kegelStufe,
        kegelDicke: kegelDicke,
        faecherMass: faecherMass,
        bilanzHaelt: bilanzHaelt,
        bilanzHaeltSelbsttest: bilanzHaeltSelbsttest,
        SPUEL: SPUEL,
        grabenSpuelung: grabenSpuelung,
        spuelTiefeBei: spuelTiefeBei,
        spuelStufen: spuelStufen,
        hangDeckung: hangDeckung,
        hangWurzel: hangWurzel,
        hangWasser: hangWasser,
        hangSattheit: hangSattheit,
        hangHalt: hangHalt,
        hangFest: hangFest,
        sedimentFarbe: sedimentFarbe,
        SOHLE: SOHLE,
        flussSohle: flussSohle,
        pegelLauf: pegelLauf,
        pegelKlima: pegelKlima,
        pegelZustand: pegelZustand,
        pegelSchmelze: pegelSchmelze,
        pegelTafel: pegelTafel,
        pegelHub: pegelHub,
        pegelKlassen: pegelKlassen,
        pegelBrand: pegelBrand,
        ABFLUSS_CN: ABFLUSS_CN,
        AUE: AUE,
        auenBreite: auenBreite,
        koerperY: koerperY,
        LAVA: LAVA,
        waermeGang: waermeGang,
        glutAus: glutAus,
        lava: lava,
        lavaHaut: lavaHaut,
        lavaHautHaelt: lavaHautHaelt,
        lavaGrundHaelt: lavaGrundHaelt,
        lavaStrahlung: lavaStrahlung,
        lavaSchmelzFrei: lavaSchmelzFrei,
        lavaSchmelzSaum: lavaSchmelzSaum,
        lavaSaumHaelt: lavaSaumHaelt,
        lavaSelbsttest: lavaSelbsttest,
        hulmeHoehe: hulmeHoehe,
        lavaLobus: lavaLobus,
        lavaLobusHaelt: lavaLobusHaelt,
        LAVA_ZEH: LAVA_ZEH,
        lavaHautAlter: lavaHautAlter,
        lavaHautAlterHaelt: lavaHautAlterHaelt,
        lavaGlutEnde: lavaGlutEnde,
        lavaGegenHon: lavaGegenHon,
        grossform: grossformAus,
        LANDMARKE: LANDMARKE,
        landmarke: landmarke,
        landformRegler: landformRegler,
        netzZaehler: netzZaehler,
        netzGedaechtnis: netzGedaechtnis,
        netzLassen: netzLassen, // der Sprung des Spielers (Leser: voxel-worker `netz-sprung`, stamm `_stromSprung`)
        netzDecke: netzDecke, // die Decke an der Grenze der Reihe (Leser: voxel-worker `reiheSchritt`)
        netzDeckeHaelt: netzDeckeHaelt,
        NETZ_DECKEL: NETZ_DECKEL,
        talWeg: talWeg, // der Weg des Wassers eines Orts bis zur Senke (Leser: fachwerk mundartVon über den Wirt, die Station der Sprache)
        benannteSeen: benannteSeen,
        flussLaeufe: flussLaeufe,
        netzKennzahlen: netzKennzahlen,
        netzSaaten: netzSaaten,
        abflussHaelt: abflussHaelt,
        netzHaelt: netzHaelt,
        NETZ_MASS: NETZ_MASS,
        flussSenke: flussSenke,
        schichtOrt: schichtOrt,
        kachelSchluessel: kachelSchluessel,
        hydrosphaere: hydrosphaere,
        KANAL_FELDER: KANAL_FELDER,
        flussTiefe: flussTiefe,
        hydroBand: hydroBand,
        hydroRegion: hydroRegion,
        flussKanal: flussKanal,
        flussBank: flussBank,
        seeBecken: seeBecken,
        gewaesserForm: gewaesserForm,
        flaecheDerSpalte: flaecheDerSpalte,
        flaecheHaelt: flaecheHaelt,
        flaecheSelbsttest: flaecheSelbsttest,
        dichteSpalte: dichteSpalte,
        dichteBasis: dichteBasis,
        dichte: dichte,
        dichteGitter: dichteGitter,
        gitterMitEdits: gitterMitEdits,
        editKarte: editKarte,
        editVor: editVor,
        editStelle: editStelle,
        editEinreihen: editEinreihen,
        editsNeuAb: editsNeuAb,
        editKarteSteht: editKarteSteht,
        editsNah: editsNah,
        editsAm: editsAm,
        editsImKasten: editsImKasten,
        flussAm: flussAm,
        spiegelQuer: spiegelQuer,
        schnittSpiegel: schnittSpiegel,
        flussRand: flussRand,
        wasserSpiegel: wasserSpiegel,
        atlasSpiegel: atlasSpiegel,
        stauUeberlauf: stauUeberlauf,
        stauWerkY: stauWerkY,
        stauFelder: stauFelder,
        GEZEIT: GEZEIT,
        gezeitStufe: gezeitStufe,
        gezeitHafen: gezeitHafen,
        gezeitHub: gezeitHub,
        gezeitStand: gezeitStand,
        gezeitResonanz: gezeitResonanz,
        gezeitResonanzHaelt: gezeitResonanzHaelt,
        gezeitTraegerHaelt: gezeitTraegerHaelt,
        gezeitHoch: gezeitHoch,
        gezeitHubMittel: gezeitHubMittel,
        gezeitGegenFundy: gezeitGegenFundy,
        gezeitResonanzSelbsttest: gezeitResonanzSelbsttest,
        gezeitBucht: gezeitBucht,
        GEZEIT_KUESTE: GEZEIT_KUESTE,
        gezeitPlanetHoehe: gezeitPlanetHoehe,
        gezeitKuesten: gezeitKuesten,
        gezeitBuchtLauf: gezeitBuchtLauf,
        spiegelTeile: spiegelTeile,
        spiegelZurStufe: spiegelZurStufe,
        spiegelMitGezeit: spiegelMitGezeit,
        spiegelMeer: spiegelMeer,
        spiegelNiedrigst: spiegelNiedrigst,
        gezeitHubStufe: gezeitHubStufe,
        SPIEGEL_TEILE: SPIEGEL_TEILE,
        wattSchlick: wattSchlick,
        hydroWatt: hydroWatt,
        GEZEIT_HOCH: GEZEIT_HOCH,
        GEZEIT_TIEF: GEZEIT_TIEF,
        lageHochwasser: lageHochwasser,
        landSpiegel: landSpiegel,
        lageRuhe: lageRuhe,
        lageZurStunde: lageZurStunde,
        uferSpiegel: uferSpiegel,
    });
})(typeof self !== "undefined" ? self : globalThis);
