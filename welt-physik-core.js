/*
 * welt-physik-core.js — DAS BUCH DER WELT-PHYSIK: die Konstanten einer Welt als FUNKTION ihrer Schwere und ihrer Saat.
 *
 * Gesetz-Kern (docs/studio-vertrag.md §9): reine Funktionen, keine Rezepte, keine Gestalt, keine Regler. Eingabe ist das, was
 * das Gesetz der Welt trägt (die Schwere `g` in m/s², die Saat der Welt); Ausgabe ist die Physik, die JEDER Bauplan liest:
 * der Körper des Planeten (Masse, Radius, Fluchtgeschwindigkeit), sein Stern (Klasse, Temperatur, Leuchtkraft, Spektrum),
 * die Bahn (Abstand, Einstrahlung, Gezeiten-Bindung), die Luft (Druck, Dichte, Säule, ob sie hält), die Temperatur, das
 * Lösungsmittel des Lebens und das Tempo des Lebens (Arrhenius). Die Zufälle sind Γ5-Ströme der Saat (samen-core
 * `samenHash(saat + ":" + achse)`): eine neue Achse verschiebt keine andere.
 *
 * DER FIXPUNKT ERDE: eine Welt mit der Schwere der Erde (9,81 m/s²) IST die Erde — ihre Eingaben (Stern der Sonne, Einstrahlung
 * 1, 1 atm) gehen durch DIESELBEN Formeln (`ERDE`), keine Konstanten-Tafel daneben. Jede andere Schwere liest die Saat.
 *
 * Die Bänder (je Zahl ihre äußere Quelle):
 *   Masse–Radius   felsige Planeten R/R⊕ = (M/M⊕)^(1/3,7) (Zeng, Sasselov & Jacobsen 2016, ApJ 819:127, Erd-Aufbau 0,1–20 M⊕)
 *                  → g ∝ M/R²: M = γ^(1/(1−2/3,7)), R = γ^((1/3,7)/(1−2/3,7)); γ 0,12–3,96 deckt 0,01–20 M⊕.
 *   Sterne         Anteile im Umkreis 10 pc, F–M (RECONS, Henry et al. 2018: M 75 %, K 12 %, G 7 %, F 3 %), renormiert;
 *                  T_eff je Klasse (Pecaut & Mamajek 2013, ApJS 208:9): F 6 000–7 200 K, G 5 300–6 000, K 3 900–5 300, M 2 300–3 900;
 *                  Masse aus T_eff auf der Hauptreihe T ∝ M^0,6, L = M⁴ (M > 0,43 M☉) bzw. 0,23·M^2,3 (Duric 2004).
 *   Einstrahlung   log₁₀ S gleichverteilt in [−2; 0,3] (Kältewelten bis zur inneren Kante der bewohnbaren Zone, Kopparapu 2013: 1,1).
 *   Gezeiten       Bindungs-Radius r_T = 0,027·(P₀·t/Q)^(1/6)·M☉^(1/3) AE, P₀ 13,5 h, t 4,5·10⁹ a, Q 100 (Kasting et al. 1993).
 *   Luft           die kosmische Küste (Zahnle & Catling 2017, ApJ 843:122): I ∝ v_esc⁴, Mars liegt auf der Linie
 *                  (v₀ 6,17 km/s bei S 1); die Röntgen-UV-Last je Klasse (M 30 · K 3 · G 1 · F 0,8 — Ribas et al. 2005, Shkolnik &
 *                  Barman 2014); der Druck p/p⊕ = γ² (Säule ∝ M/R², Inventar ∝ M) × 10^(0,5·z) (Streuung der Inventare: Venus/Erde
 *                  2 dex, Mars/Erde −2,2 dex), über der Küste weich (glatt 0 … 0,5 dex).
 *   Temperatur     T_gl = 278,6 K · S^¼ · (1 − A)^¼, A 0,3; Treibhaus ΔT = ΔT⊕·(p/p⊕)^0,6 (Erde 33 K, Venus 92 bar ≈ 500 K).
 *   Dichte         ρ = p·μ/(R·T), μ 0,02897 kg/mol (N₂–O₂), über 10 bar 0,044 (CO₂, Venus).
 *   Lösungsmittel  flüssig zwischen Tripelpunkt und Siedepunkt (Clausius–Clapeyron): Wasser 273,15 K / 611 Pa / 40,65 kJ/mol,
 *                  Ammoniak 195,4 K / 6 060 Pa / 23,35 kJ/mol, Methan 90,7 K / 11 700 Pa / 8,19 kJ/mol (NIST WebBook); kälter
 *                  als Wasser ohne flüssiges Lösungsmittel: der Eis-Ozean (Europa, Enceladus — Hussmann et al. 2006).
 *   Tempo          Arrhenius-Boltzmann e^(−E/kT), E 0,65 eV (Gillooly et al. 2001, Science 293:2248) → Q10 ≈ 2,4 bei 288 K;
 *                  das Leben im Eis-Ozean lebt am Schmelzpunkt (273,15 K).
 *   Flug           Mindestleistung des Fliegens P ∝ (m·g)^(3/2)/√ρ (Pennycuick 2008, Modelling the Flying Bird): die Gunst
 *                  des Flugs gegen die Erde (ρ/ρ⊕)^½·(g⊕/g)^(3/2).
 *   Statur         Leib unter Dauer-Schwere: Masse ∝ g^(−¼) (Hühner unter 2,5 g −20 %, Smith & Burton 1973, Aviat Space Environ
 *                  Med), Höhe ∝ Masse^(⅓) → g^(−1/12); der Knochen-Querschnitt A ∝ g^0,8 (Biewener 2005, J Exp Biol 208:1665).
 */
(function (root) {
    "use strict";
    const VERSION = 1;
    const G_ERDE = 9.81;
    const K_EV = 8.617333262e-5; // Boltzmann, eV/K
    const R_GAS = 8.314462618; // J/(mol·K)
    const P_ERDE = 101325; // Pa
    const V_ERDE = 11.186; // km/s, Fluchtgeschwindigkeit der Erde
    const R_ERDE_KM = 6371;

    const KOERPER = Object.freeze({ masseRadiusExp: 1 / 3.7, gMin: 0.12, gMax: 3.96 });
    const STERN = Object.freeze({
        // Klasse: Anteil (F–M, renormiert), T_eff-Band (K), Röntgen-UV-Last gegen die Sonne
        klassen: Object.freeze([
            Object.freeze({ klasse: "M", anteil: 0.75 / 0.97, teff: [2300, 3900], xuv: 30 }),
            Object.freeze({ klasse: "K", anteil: 0.12 / 0.97, teff: [3900, 5300], xuv: 3 }),
            Object.freeze({ klasse: "G", anteil: 0.07 / 0.97, teff: [5300, 6000], xuv: 1 }),
            Object.freeze({ klasse: "F", anteil: 0.03 / 0.97, teff: [6000, 7200], xuv: 0.8 }),
        ]),
        sonneK: 5772,
        tempMasseExp: 0.6,
        wienNmK: 2.897771955e6,
    });
    const BAHN = Object.freeze({ logSMin: -2, logSMax: 0.3, bindungAE: 0.027 * Math.pow((13.5 * 4.5e9) / 100, 1 / 6) });
    const LUFT = Object.freeze({ kuesteV0: 6.17, streuDex: 0.5, weichDex: 0.5, maxBar: 100, mu: 0.02897, muDick: 0.044, dickBar: 10 });
    const WAERME = Object.freeze({ albedo: 0.3, treibhausExp: 0.6, gleichK: 278.6 });
    const LOESUNG = Object.freeze({
        // Reihenfolge = Vorrang: das erste flüssige Lösungsmittel trägt das Leben
        wasser: Object.freeze({ tripelK: 273.15, tripelPa: 611.657, siedeK: 373.15, verdampfJ: 40650 }),
        ammoniak: Object.freeze({ tripelK: 195.4, tripelPa: 6060, siedeK: 239.82, verdampfJ: 23350 }),
        methan: Object.freeze({ tripelK: 90.69, tripelPa: 11696, siedeK: 111.67, verdampfJ: 8190 }),
    });
    const TEMPO = Object.freeze({ energieEV: 0.65, eisOzeanK: 273.15 });
    const STATUR = Object.freeze({ masseExp: -0.25, hoeheExp: -1 / 12, querExp: 0.8 });

    function samenAchse(saat, achse) {
        const S = root.__samenCore;
        if (!S || typeof S.samenHash !== "function") throw new Error("welt-physik: samen-core fehlt (samenHash)");
        return (S.samenHash(String(saat) + ":welt-physik:" + achse) >>> 0) / 4294967296;
    }
    // die Normale aus zwei Strömen (Box–Muller), je Achse ihr eigenes Paar
    function samenNormale(saat, achse) {
        const u = Math.max(1e-12, samenAchse(saat, achse + "-u"));
        const v = samenAchse(saat, achse + "-v");
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    }
    function glatt(a, b, x) {
        let t = (x - a) / (b - a);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        return t * t * (3 - 2 * t);
    }

    // DER KÖRPER aus der Schwere (Zeng et al. 2016): γ = g/g⊕ → { masseErde, radiusKm, vFluchtKmS }
    function koerperAusSchwere(g) {
        if (!(typeof g === "number" && Number.isFinite(g))) throw new Error("welt-physik: g ist keine Zahl (" + g + ")");
        const gamma = g / G_ERDE;
        if (!(gamma >= KOERPER.gMin && gamma <= KOERPER.gMax))
            throw new Error("welt-physik: g " + g + " m/s² liegt außerhalb der felsigen Planeten (" + KOERPER.gMin + "–" + KOERPER.gMax + " g⊕)");
        const a = KOERPER.masseRadiusExp;
        const masse = Math.pow(gamma, 1 / (1 - 2 * a));
        const radius = Math.pow(masse, a);
        return { g, gRel: gamma, masseErde: masse, radiusKm: radius * R_ERDE_KM, vFluchtKmS: V_ERDE * Math.sqrt(gamma * radius) };
    }

    // DER STERN aus der Saat: Klasse nach Anteil, T_eff im Band, Masse und Leuchtkraft der Hauptreihe
    function sternAusTeff(klasse, teffK, xuv) {
        const masse = Math.pow(teffK / STERN.sonneK, 1 / STERN.tempMasseExp);
        const leucht = masse > 0.43 ? Math.pow(masse, 4) : 0.23 * Math.pow(masse, 2.3);
        return { klasse, teffK, masseSonne: masse, leuchtkraft: leucht, xuv, spektrumNm: STERN.wienNmK / teffK };
    }
    function sternDerSaat(saat) {
        const u = samenAchse(saat, "stern");
        let summe = 0;
        let K = STERN.klassen[STERN.klassen.length - 1];
        for (const k of STERN.klassen) {
            summe += k.anteil;
            if (u < summe) {
                K = k;
                break;
            }
        }
        const t = K.teff[0] + samenAchse(saat, "teff") * (K.teff[1] - K.teff[0]);
        return sternAusTeff(K.klasse, t, K.xuv);
    }

    function siedeK(L, pa) {
        return 1 / (1 / L.siedeK - (R_GAS * Math.log(pa / P_ERDE)) / L.verdampfJ);
    }
    // DAS LÖSUNGSMITTEL: das erste, das bei T und p flüssig ist; sonst der Eis-Ozean (kälter als Wasser), sonst keins
    function loesungsmittel(T, pa) {
        for (const name of Object.keys(LOESUNG)) {
            const L = LOESUNG[name];
            if (pa >= L.tripelPa && T >= L.tripelK && T < siedeK(L, pa)) return name;
        }
        return T < LOESUNG.wasser.tripelK ? "eis-ozean" : "keins";
    }
    // DAS TEMPO DES LEBENS gegen die Erde (Arrhenius): e^(E/k·(1/T⊕ − 1/T)); Q10 bei T
    function tempoBei(T) {
        const e = TEMPO.energieEV / K_EV;
        return { tempo: Math.exp(e * (1 / ERDE_T - 1 / T)), q10: Math.exp((e * 10) / (T * (T + 10))) };
    }
    const ERDE_T = 288.15;

    // DIE PHYSIK aus den Eingaben (Körper, Stern, Einstrahlung S, Druck gegen die Erde): dieselbe Rechnung für die Erde und jede Saat
    function physikAus(koerper, stern, S, pRel, treibhausErde) {
        const abstandAE = Math.sqrt(stern.leuchtkraft / S);
        const bindung = BAHN.bindungAE * Math.pow(stern.masseSonne, 1 / 3);
        const pa = pRel * P_ERDE;
        const gleichK = WAERME.gleichK * Math.pow(S, 0.25) * Math.pow(1 - WAERME.albedo, 0.25);
        const treibhausK = pRel > 0 ? treibhausErde * Math.pow(pRel, WAERME.treibhausExp) : 0;
        const T = gleichK + treibhausK;
        const mu = pa > LUFT.dickBar * 1e5 ? LUFT.muDick : LUFT.mu;
        const dichte = (pa * mu) / (R_GAS * T);
        const loesung = loesungsmittel(T, pa);
        const lebenK = loesung === "eis-ozean" ? TEMPO.eisOzeanK : T;
        const t = loesung === "keins" ? { tempo: 0, q10: NaN } : tempoBei(lebenK);
        return {
            VERSION,
            g: koerper.g,
            koerper: Object.freeze({ gRel: koerper.gRel, masseErde: koerper.masseErde, radiusKm: koerper.radiusKm, vFluchtKmS: koerper.vFluchtKmS }),
            stern: Object.freeze(stern),
            bahn: Object.freeze({ abstandAE, sternFluss: S, gebunden: abstandAE < bindung, bindungAE: bindung }),
            luft: Object.freeze({ druckBar: pa / 1e5, druckRel: pRel, dichte, saeule: pRel / koerper.gRel, molMasse: mu }),
            temperatur: Object.freeze({ gleichgewichtK: gleichK, treibhausK, oberflaecheK: T }),
            loesung,
            leben: Object.freeze({ temperaturK: lebenK, tempo: t.tempo, q10: t.q10 }),
        };
    }

    const SONNE = Object.freeze(sternAusTeff("G", STERN.sonneK, 1));
    // der Treibhaus-Anker: die Erde trägt 288,15 K bei S 1 und 1 atm (ΔT⊕ = 288,15 − T_gl(1) ≈ 33 K)
    const TREIBHAUS_ERDE = ERDE_T - WAERME.gleichK * Math.pow(1 - WAERME.albedo, 0.25);
    const ERDE = Object.freeze(physikAus(koerperAusSchwere(G_ERDE), SONNE, 1, 1, TREIBHAUS_ERDE));

    // DIE PHYSIK EINER WELT: { g (m/s², > 0), saat } → die Physik. Die Schwere der Erde IST die Erde (der Fixpunkt).
    function weltPhysik(eingabe) {
        if (!eingabe || typeof eingabe !== "object") throw new Error("welt-physik: keine Eingabe");
        const g = eingabe.g;
        if (g === G_ERDE) return ERDE;
        const koerper = koerperAusSchwere(g);
        const saat = eingabe.saat;
        if (typeof saat !== "string" || !saat) throw new Error("welt-physik: eine fremde Schwere (" + g + " m/s²) ohne Saat");
        const stern = sternDerSaat(saat);
        const S = Math.pow(10, BAHN.logSMin + samenAchse(saat, "fluss") * (BAHN.logSMax - BAHN.logSMin));
        const x = Math.log10(Math.pow(koerper.vFluchtKmS / LUFT.kuesteV0, 4) / (S * stern.xuv));
        const haelt = glatt(0, LUFT.weichDex, x);
        const pRel = Math.min(LUFT.maxBar / 1.01325, koerper.gRel * koerper.gRel * Math.pow(10, LUFT.streuDex * samenNormale(saat, "luft")) * haelt);
        return Object.freeze(physikAus(koerper, stern, S, pRel, TREIBHAUS_ERDE));
    }

    // DIE GUNST DES FLUGS gegen die Erde (Pennycuick): (ρ/ρ⊕)^½ · (g⊕/g)^(3/2); ohne Luft 0
    function flugGunst(physik) {
        if (!(physik.luft.dichte > 0)) return 0;
        return Math.sqrt(physik.luft.dichte / ERDE.luft.dichte) * Math.pow(G_ERDE / physik.g, 1.5);
    }
    // DIE STATUR unter der Schwere gegen die Erde: { masse, hoehe, quer } als Faktoren
    function statur(g) {
        const gamma = g / G_ERDE;
        return { masse: Math.pow(gamma, STATUR.masseExp), hoehe: Math.pow(gamma, STATUR.hoeheExp), quer: Math.pow(gamma, STATUR.querExp) };
    }
    // DIE STUFE EINER WELT als Körper des Planet-Gesetzes (planet-core `planetPlan`, voxel-worker `KOERPER_FELDER`): null die Erde
    function planetKoerper(physik) {
        if (physik === ERDE) return null;
        const k = { radiusKm: physik.koerper.radiusKm, g: physik.g, sternFluss: physik.bahn.sternFluss };
        if (physik.bahn.gebunden) k.gebunden = true;
        return k;
    }

    const api = Object.freeze({
        STUDIO_VERTRAG: 1,
        FUNKTION: 1,
        VERSION,
        G_ERDE,
        KOERPER,
        STERN,
        BAHN,
        LUFT,
        WAERME,
        LOESUNG,
        TEMPO,
        STATUR,
        ERDE,
        weltPhysik,
        koerperAusSchwere,
        loesungsmittel,
        flugGunst,
        statur,
        planetKoerper,
    });
    root.__weltPhysikCore = api;
    if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof self !== "undefined" ? self : globalThis);
