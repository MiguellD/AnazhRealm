// AnazhRealm — gefecht-core.js: DAS BUCH DES GEFECHTS (rollen-menge, Gesetzbuch-Modus 1.12.2026 — Meisterkarte 2
// mensch.macht.krieg#2–#9: Moral, Flucht, Formation, Belagerung, Versorgung, Bündnis).
//
// Ein Gefecht ist kein Zweikampf mal n: die Seite, die bricht, verliert ihre Toten im Rücken, nicht in der Front. Die Zahlen der
// Profis (Krentz 1985, die Hoplitenschlachten 479–371 v. Chr. mit Zahlen für beide Seiten): der Sieger verliert typisch 3–10 % (im
// Mittel ≈ 5 %, nie über 10 %), der Besiegte typisch 10–20 % (im Mittel ≈ 14 %) — „die Verluste waren leicht, bis eine Seite wich“.
// Der Bruch einer Einheit (Clark 1954; FM 105-5, 1964): der Angreifer bricht um 20 %, der Verteidiger um 40 % Ausfall — die
// Dupuy-Schule nennt die Zahl schwach belegt und den Bruch selten eine Folge der Verluste allein; darum trägt hier JEDER Kämpfer
// seine eigene Schwelle (aus seinem Samen um das Mittel seiner Seite), und die Flucht steckt an: wer die eigene Seite weichen
// sieht, zählt die Fliehenden zu ihrem Ausfall.
//
// DAS GESETZ (`GEFECHT_GESETZ`) und seine Funktionen — rein, aus dem Samen (samen-core `samenStrom`), ohne Welt-Zustand:
//   gefechtAufstellung(seed, seiten)   die Kämpfer zweier Seiten in Linie (je Seite n, kraft, rolle „angreifer“/„verteidiger“)
//   gefechtSchritt(G, dt)              ein Schritt: Moral → Ziel → Gang → Hieb (Lanchester linear: jeder ficht EINEN Gegner)
//   gefechtLauf(seed, seiten, opt)     das Gefecht bis zum Ende — die Akte (Tote, Verwundete, Geflohene, Entkommene je Seite)
//   gefechtLinse(akten)                die LEHRE: der Sieger und der Besiegte im Band der Profis, Flucht statt Tod
// Leser: die Prüfbühne `worlds/gefecht/` (das Bild des Gesetzes) · die Linse `scripts/diag-gefecht.cjs` (gate:gefecht) ·
// der Wirt (das EINE Anschluss-Glied, stamm).
//
// GESETZ-KERN (studio-vertrag §9): STUDIO_VERTRAG = 1 und FUNKTION = 1 — keine Rezepte, keine Gestalt.
(function (root) {
    "use strict";

    const SC = root.__samenCore;
    if (!SC) throw new Error("gefecht-core: der Samen-Kern fehlt (samen-core.js lädt vor jedem Kern) — fail-closed");
    const VERSION = 1;

    // DIE ZUSTÄNDE eines Kämpfers
    const STEHT = 0,
        FLIEHT = 1,
        WUND = 2,
        TOT = 3,
        ENTKOMMEN = 4;
    const ZUSTAND = Object.freeze(["steht", "flieht", "wund", "tot", "entkommen"]);

    const GEFECHT_GESETZ = Object.freeze({
        // DIE LEHRE (Krentz 1985, GRBS 26:13–20, S. 19 und Tafel S. 20 — 13 Schlachten mit Zahlen beider Seiten, die Toten): der
        // Sieger „never lost more than 10 %: typical is 3–10 %, the average approximately 5 %“, der Besiegte „rarely lost more than
        // 20 %: typical is 10–20 %, the average approximately 14 %“. Das Urteil liest das MITTEL vieler Gefechte gegen das Band des
        // Mittels (± die Streuung der Tafel: Sieger 1,7–10 %, Besiegter 3–25 %).
        lehre: Object.freeze({
            sieger: Object.freeze({ mittel: 0.05, band: Object.freeze([0.03, 0.08]), nie: 0.1 }),
            besiegter: Object.freeze({ mittel: 0.14, band: Object.freeze([0.1, 0.2]) }),
            // „Flucht statt Tod“: der Besiegte verliert die Schlacht durch Flucht — mehr seiner Leute fliehen und entkommen, als
            // fallen (Krentz: das Verhältnis Tote ↔ Überlebende des Besiegten ≈ 1 : 6); vernichtet (keiner entkommt) wird nie
            // mehr als ein Gefecht von zwanzig (ANGENOMMEN: die Tafel kennt keine Vernichtung einer Hopliten-Phalanx)
            fluchtStattTod: 2,
            vernichtung: 0.05,
            // die Sprossen der Leiter (Meisterkarte 2, die Richter-Schwellen, wörtlich): krieg#3 „Höhe gewinnt ≥ 65 % bei gleicher
            // Stärke“ (je 50: die Seite am Hang hält, die andere steigt) · krieg#4 „Flankenangriff → Bruch ≥ 70 %“ (je 50: fünf der
            // anderen Seite stehen in der Flanke)
            hoehe: 0.65,
            flanke: 0.7,
        }),
        // DER BRUCH (Clark 1954; FM 105-5 Maneuver Control, 1964 — Bataillon): der Angreifer weicht um 20 %, der Verteidiger um
        // 40 % Ausfall. Die Schwelle eines Kämpfers: das Mittel seiner Rolle × (1 ± streuung) aus seinem Samen (ANGENOMMEN ± 50 %:
        // die Dupuy-Schule findet Brüche weit unter der Zahl — der Mut des Einzelnen streut).
        bruch: Object.freeze({ angreifer: 0.2, verteidiger: 0.4, streuung: 0.5 }),
        // DIE FORMATION: die Linie mit `abstandM` je Mann (Polybios 18.29: der Phalangit auf 3 Fuß ≈ 0,9 m in geschlossener
        // Ordnung; ANGENOMMEN 1,0 m), die Seiten `fernM` voneinander (ANGENOMMEN: sie stehen in Rufweite und gehen an)
        formation: Object.freeze({ abstandM: 1.0, fernM: 12 }),
        // DER LEIB: gehen 1,3 m/s (Bohannon & Andrews 2011, Mittel der Erwachsenen 1,34 m/s), laufen 3,0 m/s (ANGENOMMEN: der
        // Trab unter Last, Knapik 2004: Märsche mit Last 1,3–1,8 m/s, kurzer Lauf das Doppelte), die Reichweite der Klinge 1,5 m
        // (die Armlänge 0,7 m + Klinge 0,8 m, ANGENOMMEN)
        leib: Object.freeze({ gehV: 1.3, laufV: 3.0, reichM: 1.5 }),
        // DER HIEB (Lanchester 1916, das lineare Gesetz des Nahkampfs: jeder ficht EINEN Gegner, der Abrieb je Paar): `rate` Treffer
        // je Sekunde und Paar, geteilt nach der Kraft (Bradley–Terry, wie der Zweikampf des Leibs: koerper `spielKampf`); ein
        // Treffer in der Front tötet mit `todFront`, sonst verwundet er (der Mann fällt aus); der Fliehende wehrt nicht — der
        // Verfolger trifft ihn mit `jagdMal` × der Rate, und er stirbt mit `todFlucht` (ANGENOMMEN, an der Lehre geeicht:
        // gate:gefecht trägt die Zahl vorher ↔ nachher)
        hieb: Object.freeze({ rate: 0.02, todFront: 0.6, jagdMal: 1, todFlucht: 0.3 }),
        // DIE FLUCHT: der Fliehende wendet `wendeS` (er steht, dreht und läuft), ist er `sicherM` vom nächsten stehenden Feind,
        // ist er entkommen; der Sieger verfolgt `jagdS` (die Hopliten verfolgten nicht weit — Hanson 1989, Kap. 15; ANGENOMMEN 8 s)
        flucht: Object.freeze({ wendeS: 1.0, sicherM: 25, jagdS: 4 }),
        // DAS GELÄNDE (krieg#3, 10² Scharmützel — „Höhe gewinnt“): wer bergab ficht, ficht stärker — die Kraft × (1 + `vorteil` ×
        // der Hang zwischen den beiden über `hangVoll`, gekappt auf ±1); `vorteil` 0,3 nach Dupuy 1979 (Numbers, Predictions and War,
        // die Gelände-Faktoren des QJM: der Verteidiger im welligen Gelände ≈ 1,3), `hangVoll` 0,25 (14°, ANGENOMMEN: der volle
        // Vorteil, wo der Angreifer gegen den Hang steigt)
        gelaende: Object.freeze({ vorteil: 0.3, hangVoll: 0.25 }),
        // DIE FLANKE (krieg#4, 10³ Feldschlacht — „Formationen halten und brechen“): die Linie blickt nach vorn; ein stehender Feind
        // in `naheM` hinter der Linie seiner Schultern (der Bogen `bogenGrad` um seinen Blick: der Nachbar-Kampf ist keine Flanke) halbiert die Schwelle des Kämpfers (`schwelleMal`), sein Hieb
        // trifft ungedeckt (`hiebMal`) — ANGENOMMEN: die Lehre der Linie seit Leuktra 371 v. Chr. (die schräge Schlachtordnung),
        // gate:gefecht misst den Bruch der umfassten Seite gegen das Soll der Leiter
        flanke: Object.freeze({ naheM: 3, bogenGrad: 180, schwelleMal: 0.5, hiebMal: 2 }),
        // DAS ENDE: höchstens `maxS` Sekunden Welt-Uhr (ein Gefecht von 10 je Seite dauert Minuten, keine Stunde)
        ende: Object.freeze({ maxS: 600, dt: 0.1 }),
    });

    // DER STROM eines Gefechts: samen-core `salzStrom` (je Salz ein Teilsystem) — die Aufstellung und der Kampf ziehen getrennt
    const SALZ_AUF = 0x4746,
        SALZ_KAMPF = 0x4b41;

    // DIE AUFSTELLUNG: `seiten` = [{ n, kraft, rolle, haelt, flanke, lagen }, { … }] — je Seite die Zahl der Kämpfer, ihre Kraft (1 =
    // das Band der Guten, ein Wert je Seite oder je Kämpfer), ihre Rolle (der Bruch), ob sie ihre Stellung hält (sie geht nicht an,
    // sie empfängt) und wie viele ihrer Kämpfer in der Flanke des Feinds stehen (eine Kolonne neben seinem Flügel, der Blick auf ihn).
    // Stellt die Welt die Kämpfer (der Wirt: die Leiber, wo sie stehen), trägt `lagen` je Kämpfer { x, z } — der Blick dann zur
    // Mitte der anderen Seite.
    // Die Seite 0 steht bei z = −fernM/2 mit der Front nach +z, die Seite 1 gegenüber; `opt.hoehe(x, z)` ist das Gelände (m).
    function gefechtAufstellung(seed, seiten, opt) {
        if (!Array.isArray(seiten) || seiten.length !== 2) throw new Error("gefechtAufstellung: zwei Seiten (" + seiten + ") — fail-closed");
        const G = GEFECHT_GESETZ,
            r = SC.salzStrom(seed >>> 0, SALZ_AUF),
            K = [];
        for (let s = 0; s < 2; s++) {
            const sd = seiten[s],
                n = sd && sd.n;
            if (!(n >= 1) || n !== Math.floor(n)) throw new Error("gefechtAufstellung: die Seite " + s + " ohne Kämpfer (" + n + ") — fail-closed");
            const mitte = G.bruch[sd.rolle],
                fl = sd.flanke || 0,
                vorn = n - fl,
                feind = seiten[1 - s] && seiten[1 - s].n - (seiten[1 - s].flanke || 0);
            if (!(fl >= 0 && fl < n) || fl !== Math.floor(fl)) throw new Error("gefechtAufstellung: die Flanke der Seite " + s + " (" + fl + ") — fail-closed");
            if (sd.lagen && (sd.lagen.length !== n || fl)) throw new Error("gefechtAufstellung: die Lagen der Seite " + s + " (" + sd.lagen.length + " für " + n + ", Flanke " + fl + ") — fail-closed"); // prettier-ignore
            if (!(mitte > 0)) throw new Error("gefechtAufstellung: die Rolle „" + sd.rolle + "“ trägt keinen Bruch (GEFECHT_GESETZ.bruch) — fail-closed");
            for (let i = 0; i < n; i++) {
                const kraft = Array.isArray(sd.kraft) ? sd.kraft[i] : sd.kraft;
                if (!(kraft > 0)) throw new Error("gefechtAufstellung: die Kraft des Kämpfers " + s + ":" + i + " fehlt (" + kraft + ") — fail-closed");
                const z0 = (s === 0 ? -1 : 1) * (G.formation.fernM / 2),
                    inFlanke = i >= vorn,
                    j = i - vorn;
                const lg = sd.lagen && sd.lagen[i];
                if (lg && !(Number.isFinite(lg.x) && Number.isFinite(lg.z))) throw new Error("gefechtAufstellung: die Lage des Kämpfers " + s + ":" + i + " — fail-closed"); // prettier-ignore
                K.push({
                    i: K.length,
                    seite: s,
                    welt: !!lg,
                    // die Front in Linie; die Flanke als Kolonne neben dem rechten Flügel des Feinds, der Blick auf ihn (−x)
                    x: lg ? lg.x : inFlanke ? ((feind - 1) / 2) * G.formation.abstandM + 2 * G.leib.reichM : (i - (vorn - 1) / 2) * G.formation.abstandM, // prettier-ignore
                    z: lg ? lg.z : inFlanke ? -z0 + (j - (fl - 1) / 2) * G.formation.abstandM : z0,
                    blick: inFlanke ? [-1, 0] : [0, s === 0 ? 1 : -1],
                    haelt: !!sd.haelt,
                    kraft,
                    schwelle: mitte * (1 + G.bruch.streuung * (2 * r() - 1)),
                    zustand: STEHT,
                    seit: 0,
                    ziel: -1,
                });
            }
        }
        // der Blick der gestellten Kämpfer: zur Mitte der anderen Seite
        for (const k of K) {
            if (!k.welt) continue;
            const f = K.filter((x) => x.seite !== k.seite),
                dx = f.reduce((a, x) => a + x.x, 0) / f.length - k.x,
                dz = f.reduce((a, x) => a + x.z, 0) / f.length - k.z,
                d = Math.hypot(dx, dz) || 1;
            k.blick = [dx / d, dz / d];
        }
        const hoehe = opt && opt.hoehe;
        if (hoehe != null && typeof hoehe !== "function") throw new Error("gefechtAufstellung: das Gelände ist keine Funktion (" + hoehe + ") — fail-closed");
        return { t: 0, k: K, n: [seiten[0].n, seiten[1].n], r: SC.salzStrom(seed >>> 0, SALZ_KAMPF), ende: null, hoehe: hoehe || null };
    }

    // der Ausfall einer Seite, wie ihr Kämpfer ihn sieht: wer nicht mehr steht (gefallen, verwundet, geflohen)
    function ausfall(G, s) {
        let a = 0;
        for (const k of G.k) if (k.seite === s && k.zustand !== STEHT) a++;
        return a / G.n[s];
    }

    // steht der Feind f vor dem Blick des Kämpfers k (im Bogen `bogenGrad`)?
    function vonVorn(k, f) {
        const dx = f.x - k.x,
            dz = f.z - k.z,
            d = Math.hypot(dx, dz) || 1;
        return (dx * k.blick[0] + dz * k.blick[1]) / d >= Math.cos(((GEFECHT_GESETZ.flanke.bogenGrad / 2) * Math.PI) / 180);
    }
    // ist der Kämpfer k umfasst: ein stehender Feind in `naheM` außerhalb seines Bogens
    function flankiert(G, k) {
        for (const f of G.k) if (f.seite !== k.seite && f.zustand === STEHT && Math.hypot(f.x - k.x, f.z - k.z) <= GEFECHT_GESETZ.flanke.naheM && !vonVorn(k, f)) return true; // prettier-ignore
        return false;
    }
    // der Hang zwischen k und f: der Faktor der Kraft für k (bergab > 1, bergauf < 1; ohne Gelände 1)
    function hang(G, k, f) {
        if (!G.hoehe) return 1;
        const W = GEFECHT_GESETZ.gelaende,
            d = Math.hypot(f.x - k.x, f.z - k.z) || 1,
            h = (G.hoehe(k.x, k.z) - G.hoehe(f.x, f.z)) / d / W.hangVoll;
        return 1 + W.vorteil * Math.max(-1, Math.min(1, h));
    }

    // EIN SCHRITT des Gefechts (dt Sekunden): 1) die Moral — wer den Ausfall seiner Seite über seiner Schwelle sieht, flieht;
    // 2) das Ziel — der Stehende ficht den nächsten stehenden Feind, ohne ihn verfolgt er den nächsten Fliehenden (bis `jagdS`);
    // 3) der Gang — zum Ziel bis auf die Reichweite, der Fliehende nach der Wende vom Feind fort; 4) der Hieb je Paar in Reichweite.
    function gefechtSchritt(G, dt) {
        if (G.ende) return G;
        const GG = GEFECHT_GESETZ,
            L = GG.leib,
            K = G.k;
        G.t += dt;
        const a = [ausfall(G, 0), ausfall(G, 1)];
        for (const k of K) if (k.zustand === STEHT && a[k.seite] > k.schwelle * (flankiert(G, k) ? GG.flanke.schwelleMal : 1)) ((k.zustand = FLIEHT), (k.seit = G.t)); // prettier-ignore
        // das Ziel und der Gang
        for (const k of K) {
            if (k.zustand === FLIEHT) {
                let dn = Infinity;
                for (const f of K) if (f.seite !== k.seite && f.zustand === STEHT) dn = Math.min(dn, Math.hypot(f.x - k.x, f.z - k.z));
                if (dn >= GG.flucht.sicherM) {
                    k.zustand = ENTKOMMEN;
                    continue;
                }
                if (G.t - k.seit >= GG.flucht.wendeS) k.z += (k.seite === 0 ? -1 : 1) * L.laufV * dt;
                continue;
            }
            if (k.zustand !== STEHT) continue;
            let best = -1,
                bd = Infinity,
                jagd = false;
            for (const f of K) {
                if (f.seite === k.seite) continue;
                const d = Math.hypot(f.x - k.x, f.z - k.z);
                if (f.zustand === STEHT && (jagd || d < bd)) ((best = f.i), (bd = d), (jagd = false));
                else if (f.zustand === FLIEHT && best < 0 && G.t - f.seit <= GG.flucht.jagdS && d < bd) ((best = f.i), (bd = d), (jagd = true));
            }
            k.ziel = best;
            if (best < 0 || bd <= L.reichM || (k.haelt && !jagd)) continue;
            const f = K[best],
                v = (jagd ? L.laufV : L.gehV) * dt,
                s = Math.min(v, bd - L.reichM * 0.9) / bd;
            k.x += (f.x - k.x) * s;
            k.z += (f.z - k.z) * s;
        }
        // der Hieb: jeder Stehende trifft sein Ziel in Reichweite — im Paar nach der Kraft geteilt, den Fliehenden ungedeckt
        const H = GG.hieb,
            fallen = [];
        for (const k of K) {
            if (k.zustand !== STEHT || k.ziel < 0) continue;
            const f = K[k.ziel];
            if (f.zustand !== STEHT && f.zustand !== FLIEHT) continue;
            if (Math.hypot(f.x - k.x, f.z - k.z) > L.reichM) continue;
            const flieht = f.zustand === FLIEHT,
                ka = k.kraft * hang(G, k, f),
                kf = f.kraft * hang(G, f, k),
                lam = H.rate * (flieht ? H.jagdMal : ((2 * ka) / (ka + kf)) * (vonVorn(f, k) ? 1 : GG.flanke.hiebMal));
            if (G.r() < 1 - Math.exp(-lam * dt)) fallen.push([f, G.r() < (flieht ? H.todFlucht : H.todFront) ? TOT : WUND]);
        }
        for (const [f, z] of fallen) if (f.zustand === STEHT || f.zustand === FLIEHT) f.zustand = z;
        // das Ende: eine Seite steht nicht mehr, und keiner flieht mehr in Reichweite der Jagd — oder die Uhr läuft ab
        const steht = [0, 0];
        let flieht = 0;
        for (const k of K) {
            if (k.zustand === STEHT) steht[k.seite]++;
            if (k.zustand === FLIEHT && G.t - k.seit <= GG.flucht.jagdS) flieht++;
        }
        // (weichen beide Seiten zugleich, endet das Gefecht ohne Sieger — „beide“: es kommt vor, die Linse zählt es)
        if ((steht[0] === 0 || steht[1] === 0) && flieht === 0) G.ende = steht[0] + steht[1] > 0 ? { sieger: steht[0] > 0 ? 0 : 1, durch: "flucht" } : { sieger: -1, durch: "beide" }; // prettier-ignore
        else if (G.t >= GG.ende.maxS) G.ende = { sieger: -1, durch: "zeit" };
        // wen die Jagd nicht mehr erreicht, der ist entkommen
        if (G.ende) for (const k of K) if (k.zustand === FLIEHT) k.zustand = ENTKOMMEN;
        return G;
    }

    // DIE AKTE eines Gefechts: je Seite die Zahl in jedem Zustand und der Anteil der Toten
    function gefechtAkte(G) {
        const je = [0, 1].map((s) => {
            const z = { steht: 0, flieht: 0, wund: 0, tot: 0, entkommen: 0 };
            for (const k of G.k) if (k.seite === s) z[ZUSTAND[k.zustand]]++;
            z.n = G.n[s];
            z.totAnteil = z.tot / z.n;
            return z;
        });
        return { sieger: G.ende ? G.ende.sieger : null, durch: G.ende ? G.ende.durch : null, dauerS: G.t, seiten: je };
    }

    // DAS GEFECHT BIS ZUM ENDE (opt.dt: der Schritt, ohne: GEFECHT_GESETZ.ende.dt)
    function gefechtLauf(seed, seiten, opt) {
        const dt = (opt && opt.dt) || GEFECHT_GESETZ.ende.dt,
            G = gefechtAufstellung(seed, seiten, opt);
        while (!G.ende) gefechtSchritt(G, dt);
        return gefechtAkte(G);
    }

    // DIE LINSE (die Lehre): über viele Akten das Mittel der Toten des Siegers und des Besiegten gegen das Band der Profis, das
    // Verhältnis der Überlebenden (geflohen, entkommen, verwundet) zu den Toten des Besiegten, der Anteil der Vernichtungen
    // (der Besiegte ohne einen Entkommenen) und der Gefechte, die die Uhr beendet. → { zahlen, rot: [Sätze] }
    function gefechtLinse(akten) {
        const L = GEFECHT_GESETZ.lehre,
            ent = akten.filter((a) => a.sieger === 0 || a.sieger === 1);
        let [ts, tb, lebt, tot, vern, nie] = [0, 0, 0, 0, 0, 0];
        for (const a of ent) {
            const S = a.seiten[a.sieger],
                B = a.seiten[1 - a.sieger];
            ts += S.totAnteil;
            tb += B.totAnteil;
            lebt += B.n - B.tot;
            tot += B.tot;
            if (B.entkommen + B.flieht === 0) vern++;
            if (S.totAnteil > L.sieger.nie) nie++;
        }
        const n = Math.max(1, ent.length),
            z = { gefechte: akten.length, entschieden: ent.length, sieger: ts / n, besiegter: tb / n, fluchtStattTod: lebt / Math.max(1, tot), vernichtung: vern / n, siegerUeberNie: nie / n }; // prettier-ignore
        const rot = [],
            aus = (v, b) => !(v >= b[0] && v <= b[1]),
            p = (v) => (100 * v).toFixed(1) + " %";
        const uhr = akten.filter((a) => a.durch === "zeit").length;
        z.beide = akten.filter((a) => a.durch === "beide").length / Math.max(1, akten.length);
        if (uhr) rot.push("gefecht.ende " + uhr + " von " + akten.length + " Gefechten endet an der Uhr, nicht an der Flucht");
        if (aus(z.sieger, L.sieger.band)) rot.push("gefecht.sieger " + p(z.sieger) + " Tote außerhalb [" + L.sieger.band.map(p) + "] (Krentz 1985: im Mittel ≈ 5 %)");
        if (aus(z.besiegter, L.besiegter.band)) rot.push("gefecht.besiegter " + p(z.besiegter) + " Tote außerhalb [" + L.besiegter.band.map(p) + "] (Krentz 1985: im Mittel ≈ 14 %)");
        if (!(z.fluchtStattTod >= L.fluchtStattTod)) rot.push("gefecht.flucht " + z.fluchtStattTod.toFixed(2) + " Überlebende je Toter des Besiegten < " + L.fluchtStattTod + ": er stirbt, statt zu fliehen");
        if (z.vernichtung > L.vernichtung) rot.push("gefecht.vernichtung " + p(z.vernichtung) + " der Gefechte ohne einen Entkommenen > " + p(L.vernichtung));
        return { zahlen: z, rot };
    }

    root.__gefechtCore = Object.freeze({
        GEFECHT_GESETZ: GEFECHT_GESETZ,
        ZUSTAND: ZUSTAND,
        gefechtAufstellung: gefechtAufstellung,
        gefechtSchritt: gefechtSchritt,
        gefechtAkte: gefechtAkte,
        gefechtLauf: gefechtLauf,
        gefechtLinse: gefechtLinse,
        VERSION: VERSION,
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt
    });
})(typeof self !== "undefined" ? self : globalThis);
