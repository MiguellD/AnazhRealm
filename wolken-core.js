// AnazhRealm — wolken-core.js: DAS GESETZ DER WOLKE (planet.wetter.wolken, 1.12.2026).
//
// Jede Wolke entsteht aus FEUCHTE, HEBUNG und STABILITÄT. Das Buch trägt das Gesetz als reine Funktionen: der Taupunkt aus
// Temperatur und relativer Feuchte (Magnus, `taupunkt`), die Basis der Haufenwolke am Hebungs-Kondensations-Niveau (Espy, `lcl`),
// die Tiefe der durchmischten Grenzschicht aus der Erwärmung des Tags (`mischTiefe`), die Haufenwolke des Tags (`konvektion`),
// die Gattung der WMO (`gattung`) und die Wolke am Ort (`wolkeAm`: Gattung, Stockwerk, Basis, Gipfel, Deckung). Das Buch liest
// keine Welt: der Wirt reicht die Temperatur (gelaende-core `temperaturAus` — DIE EINE Temperatur samt ihrem Tagesgang, nie ein
// Zwilling hier), die Feuchte und die Front (phyto-core `wetterAt`), die Sonne und die Schicht-Deckung des Worts.
// Der EINE Anschluss im Stamm ist `_wolkenAmOrt` (stamm/bild-himmel.js) — die Kuppel liest seine Deckung (`cloudCover`).
//
// DIE BÄNDER (LEHREN, die äußeren Zahlen):
// • Basis der Haufenwolke z_b = 125 m je K Taupunkt-Differenz (Espy 1836; AMS Glossary of Meteorology „lifting condensation
//   level“: ≈ 122–125 m/K) — eine Differenz von 8 K trägt die Basis auf 1 000 m.
// • Taupunkt nach Magnus mit den Konstanten von Alduchov & Eskridge 1996 (J. Appl. Meteor. 35, 601–609): a 17,625, b 243,04 °C —
//   20 °C bei 50 % → 9,26 °C.
// • Die Grenzschicht wächst am Tag mit der Wärme, die der Boden seit Sonnenaufgang an die Luft gab (Einschluss mit Einmischung,
//   Tennekes 1973, J. Atmos. Sci. 30, 558–567; Stull 1988, An Introduction to Boundary Layer Meteorology, §11.2):
//   h² = 2·(1 + 2A)·∫H dt / (ρc_p·γθ), A 0,2 (der eingemischte Anteil), ρc_p 1 200 J/(m³·K), γθ 4 K/km über der Grenzschicht
//   (3–5 K/km) — am Nachmittag 1–2 km über Land. Der fühlbare Wärmefluss H folgt der Sonnenhöhe: 400 W/m² je Einheit sin h (am
//   Mittag 100–400 W/m² über trockenem Land, Stull 1988 Abb. 1.11); die Sonnenhöhe aus Breite φ und Deklination δ der Bahn,
//   sin h = sin φ·sin δ + cos φ·cos δ·cos H, über den Tag geschlossen integriert.
// • Thermik trägt nur, solange die Sonne heizt: der Fluss folgt der Sonnenhöhe, die Wolkendecke schattet ihn (Kasten & Czeplak 1980,
//   Solar Energy 24, 177–189: G/G0 = 1 − 0,75·N^3,4).
// • Die Haufenwolke des Schönwetters deckt 10–40 % des Himmels (Berg & Kassianov 2008, J. Geophys. Res. 113 D24: flache Cu über den
//   Southern Great Plains, mittlere Deckung ≈ 0,2–0,3) — `cuMax` 0,4 ist die obere Kante, sobald die Grenzschicht das LCL um
//   `cuSpanneM` überragt.
// • Der Tagesgang der Konvektions-Wolke über Land gipfelt am Nachmittag (Warren, Hahn & London 1986/1988, NCAR TN-273/317: Cumulus
//   über Land mit dem Maximum 14–17 Uhr Ortszeit) — das Buch schreibt die Stunde nicht vor: sie folgt aus ΔT(t) − LCL(t) und der
//   Sonne; der Selbsttest misst sie.
// • Die Stockwerke (WMO International Cloud Atlas 2017, mittlere Breiten): tief 0–2 km (St, Sc, Cu, Cb), mittel 2–7 km (Ac, As, Ns),
//   hoch 5–13 km (Ci, Cc, Cs). Die Folge vor der Warmfront Ci → Cs → As → Ns (Bjerknes & Solberg 1922, „Life cycle of cyclones“).
// ANGENOMMEN (ohne äußere Zahl, benannt): die relative Feuchte am Morgen aus der Feuchte-Welle der Front (`rfMin` 0,5 bei
// trockenster Luft, 1 im Nebel); die Labilität als Lage der Front zwischen ihren Stufen bewölkt → Sturm; der Gipfel der Haufenwolke
// `dickeM` · (1 + 8·labil) über ihrer Basis; die Grenze der Front-Folge `vorlauf` 0,2 Stufen vor „bewölkt“.
//
// GESETZ-KERN (studio-vertrag §9): STUDIO_VERTRAG = 1 und FUNKTION = 1 — keine Rezepte, keine Gestalt, kein Welt-Zustand.
(function (root) {
    "use strict";

    const VERSION = 1;

    const WOLKE = Object.freeze({
        espyMJeK: 125,
        magnus: Object.freeze({ a: 17.625, b: 243.04 }),
        gammaThetaKJeM: 0.004,
        rhoCp: 1200,
        einmischung: 0.2,
        waermeJeSonneW: 400,
        schatten: Object.freeze({ a: 0.75, n: 3.4 }),
        sonneVoll: 0.5, // sin 30°: ab dieser Sonnenhöhe trägt die Thermik voll
        cuMax: 0.4,
        cuSpanneM: 500,
        dickeM: 1000,
        cbGipfelM: 8000,
        rfMin: 0.5,
        vorlauf: 0.2,
        stockwerk: Object.freeze({ tief: [0, 2000], mittel: [2000, 7000], hoch: [5000, 13000] }),
    });

    // DIE ZEHN GATTUNGEN (WMO International Cloud Atlas 2017): Kürzel → Stockwerk und die Basis, die das Buch ihnen gibt, wo sie
    // nicht aus dem LCL folgt (m über Grund)
    const GATTUNGEN = Object.freeze({
        Ci: Object.freeze({ name: "Cirrus", stockwerk: "hoch", basisM: 8000, dickeM: 1500 }),
        Cc: Object.freeze({ name: "Cirrocumulus", stockwerk: "hoch", basisM: 7000, dickeM: 500 }),
        Cs: Object.freeze({ name: "Cirrostratus", stockwerk: "hoch", basisM: 7000, dickeM: 1500 }),
        Ac: Object.freeze({ name: "Altocumulus", stockwerk: "mittel", basisM: 3500, dickeM: 800 }),
        As: Object.freeze({ name: "Altostratus", stockwerk: "mittel", basisM: 3000, dickeM: 2000 }),
        Ns: Object.freeze({ name: "Nimbostratus", stockwerk: "mittel", basisM: 800, dickeM: 4000 }),
        Sc: Object.freeze({ name: "Stratocumulus", stockwerk: "tief", basisM: 900, dickeM: 500 }),
        St: Object.freeze({ name: "Stratus", stockwerk: "tief", basisM: 200, dickeM: 300 }),
        Cu: Object.freeze({ name: "Cumulus", stockwerk: "tief", basisM: null, dickeM: null }),
        Cb: Object.freeze({ name: "Cumulonimbus", stockwerk: "tief", basisM: null, dickeM: null }),
    });

    const LEHREN = Object.freeze([
        Object.freeze({ lehre: "espy", min: 980, max: 1020, quelle: "Espy 1836 / AMS Glossary LCL: 8 K Taupunkt-Differenz → 1 000 m" }),
        Object.freeze({ lehre: "magnus", min: 9.06, max: 9.46, quelle: "Alduchov & Eskridge 1996: 20 °C, 50 % → 9,26 °C" }),
        Object.freeze({ lehre: "grenzschicht", min: 1000, max: 2000, quelle: "Stull 1988 §11: die Grenzschicht am Nachmittag über Land 1–2 km" }),
        Object.freeze({ lehre: "deckungCu", min: 0.1, max: 0.4, quelle: "Berg & Kassianov 2008: Schönwetter-Cumulus deckt 10–40 %" }),
        Object.freeze({ lehre: "gipfelStunde", min: 14, max: 17, quelle: "Warren, Hahn & London 1986/1988: Cumulus über Land gipfelt 14–17 Uhr" }),
        Object.freeze({ lehre: "schatten", min: 0.24, max: 0.26, quelle: "Kasten & Czeplak 1980: bedeckt (N = 1) → 25 % der Einstrahlung" }),
    ]);

    function endlich(name, x) {
        if (!Number.isFinite(x)) throw new Error("wolken-core: " + name + " ist keine endliche Zahl (" + x + ")");
        return x;
    }

    // DER TAUPUNKT (°C) zu Temperatur tC (°C) und relativer Feuchte rf (0 … 1] — Magnus, Alduchov & Eskridge 1996
    function taupunkt(tC, rf, W = WOLKE) {
        endlich("die Temperatur", tC);
        if (!(rf > 0 && rf <= 1)) throw new Error("wolken-core taupunkt: die relative Feuchte liegt nicht in (0, 1] (" + rf + ")");
        const { a, b } = W.magnus;
        const g = Math.log(rf) + (a * tC) / (b + tC);
        return (b * g) / (a - g);
    }
    // DAS HEBUNGS-KONDENSATIONS-NIVEAU (m über Grund): 125 m je K Taupunkt-Differenz (Espy)
    function lcl(tC, tdC, W = WOLKE) {
        return W.espyMJeK * Math.max(0, endlich("die Temperatur", tC) - endlich("der Taupunkt", tdC));
    }
    // DIE SONNE DES TAGS zur Stunde h (Ortszeit der Sonne, Mittag 12): sin der Höhe aus Breite und Deklination (rad)
    function sonneSin(h, breite, dekl) {
        return Math.sin(breite) * Math.sin(dekl) + Math.cos(breite) * Math.cos(dekl) * Math.cos((2 * Math.PI * (endlich("die Stunde", h) - 12)) / 24);
    }
    // DIE WÄRME DES TAGS (J/m²): ∫ H dt von Sonnenaufgang bis zur Stunde h, H = waermeJeSonneW · max(0, sin h) — geschlossen
    // (sin h = a + b·cos ω(t − 12), ω = 2π/24 je Stunde); vor dem Aufgang 0, nach dem Untergang die Wärme des ganzen Tags
    function waermeTag(h, breite, dekl, W = WOLKE) {
        const a = Math.sin(breite) * Math.sin(dekl),
            b = Math.cos(breite) * Math.cos(dekl),
            w = (2 * Math.PI) / 24;
        if (!(b > 1e-9) || a >= b) return Math.max(0, a) * Math.max(0, h) * 3600 * W.waermeJeSonneW; // Pol-Tag oder -Nacht
        if (a <= -b) return 0;
        const H0 = Math.acos(-a / b) / w; // der halbe Tag in Stunden
        const t0 = 12 - H0,
            t1 = Math.min(h, 12 + H0);
        if (t1 <= t0) return 0;
        const F = (t) => a * t + (b / w) * Math.sin(w * (t - 12));
        return (F(t1) - F(t0)) * 3600 * W.waermeJeSonneW;
    }
    // DIE TIEFE DER DURCHMISCHTEN GRENZSCHICHT (m) aus der Wärme des Tags (Einschluss mit Einmischung, Tennekes 1973)
    function mischTiefe(Q, W = WOLKE) {
        return Math.sqrt((2 * (1 + 2 * W.einmischung) * Math.max(0, endlich("die Wärme des Tags", Q))) / (W.rhoCp * W.gammaThetaKJeM));
    }
    // DER SCHATTEN DER DECKE: der Anteil der Einstrahlung unter der Deckung N (Kasten & Czeplak)
    function schatten(N, W = WOLKE) {
        const n = Math.max(0, Math.min(1, endlich("die Deckung", N)));
        return 1 - W.schatten.a * Math.pow(n, W.schatten.n);
    }
    // DIE HAUFENWOLKE DES TAGS: die Grenzschicht `mischM` überragt das LCL `lclM`, die Sonne (sin der Höhe `sonne`, unter der
    // Schicht-Decke `schicht`) heizt — Deckung 0 … cuMax
    function konvektion(mischM, lclM, sonne, schicht, W = WOLKE) {
        const ueber = Math.max(0, Math.min(1, (endlich("die Grenzschicht", mischM) - endlich("das LCL", lclM)) / W.cuSpanneM));
        const heiz = Math.max(0, Math.min(1, endlich("die Sonne", sonne) / W.sonneVoll)) * schatten(schicht, W);
        return W.cuMax * ueber * heiz;
    }

    // DIE GATTUNG (WMO) aus Hebung, Feuchte und Stabilität: `q` die Lage der Front zwischen ihren Stufen (< 0 vor „bewölkt“,
    // 0 … 1 bewölkt → Regen, ≥ 1 Regen), `labil` 0 … 1 (die Front zwischen bewölkt und Sturm), `block` 0 … 1 (das stehende Hoch,
    // die Absink-Inversion), `nebel` (die Feuchte trägt den Nebel), `cu` und `schicht` die Deckungen der Haufen- und der Schicht-Wolke
    function gattung(g) {
        const { q, labil, block, nebel, cu, schicht, cuGipfelM, regen, feuchte } = g;
        if (regen > 0) return labil >= 0.7 || cuGipfelM >= WOLKE.cbGipfelM ? "Cb" : "Ns";
        if (cu > 0 && cu >= schicht * 0.5) return cuGipfelM >= WOLKE.cbGipfelM ? "Cb" : block >= 0.5 ? "Sc" : "Cu";
        if (nebel) return "St";
        if (q < -WOLKE.vorlauf) return block >= 0.5 ? "Sc" : "Ci";
        if (q < 0) return q >= -WOLKE.vorlauf / 2 ? "Cs" : feuchte >= 0.7 ? "Cc" : "Ci";
        if (q < 1) return block >= 0.5 ? "Sc" : labil > 0.3 ? "Ac" : "As";
        return labil >= 0.7 ? "Cb" : "Ns";
    }

    // DIE WOLKE AM ORT. Der Wirt reicht:
    //   tC      die Temperatur der Luft am Boden jetzt (°C) — gelaende-core `temperaturAus` zur Stunde der Sonne
    //   tMinC   dieselbe Funktion am Minimum des Tags (die Stunde gegenüber ihrem Gipfel)
    //   feuchte die Feuchte-Welle der Front (phyto-core `wetterAt`, 0 … 1); `nebel` ihre Stufe des Nebels
    //   front   die Stärke der Front (`wetterAt`), `stufen` ihre Stufen { bewoelkt, regen, sturm } (WIND_FELD.front.stufen)
    //   block   das stehende Hoch (`wetterAt`, 0 … 1)
    //   regen   der Regen des Felds am Ort (0 … 1+)
    //   stunde  die Stunde der Sonne (Ortszeit, Mittag 12), `breite` und `dekl` die Bahn der Sonne (rad, welt-licht `sonnenBahn`)
    //   schicht die Deckung der Schicht-Wolke des Worts (die Achse des Wetters, welt-licht `WOLKEN_SCHICHT.deckung`)
    function wolkeAm(e, W = WOLKE) {
        for (const k of ["tC", "tMinC", "feuchte", "nebel", "front", "block", "regen", "stunde", "breite", "dekl", "schicht"]) endlich(k, e[k]);
        const S = e.stufen;
        if (!S || ![S.bewoelkt, S.regen, S.sturm].every(Number.isFinite)) throw new Error("wolken-core wolkeAm: die Stufen der Front fehlen");
        const rf = W.rfMin + (1 - W.rfMin) * Math.max(0, Math.min(1, e.feuchte));
        const tdC = Math.min(taupunkt(e.tMinC, rf, W), e.tMinC);
        const lclM = lcl(e.tC, tdC, W);
        const sonne = sonneSin(e.stunde, e.breite, e.dekl);
        const mischM = mischTiefe(waermeTag(e.stunde, e.breite, e.dekl, W) * schatten(e.schicht, W), W);
        const labil = Math.max(0, Math.min(1, (e.front - S.bewoelkt) / (S.sturm - S.bewoelkt)));
        const q = (e.front - S.bewoelkt) / (S.regen - S.bewoelkt);
        const cu = konvektion(mischM, lclM, sonne, e.schicht, W);
        const cuGipfelM = cu > 0 ? lclM + W.dickeM * (1 + 8 * labil) : 0;
        const nebel = e.feuchte >= e.nebel && sonne < WOLKE.sonneVoll;
        const g = gattung({ q, labil, block: e.block, nebel, cu, schicht: e.schicht, cuGipfelM, regen: e.regen, feuchte: e.feuchte });
        const G = GATTUNGEN[g];
        const basisM = G.basisM === null ? lclM : G.basisM;
        const topM = G.dickeM === null ? Math.max(cuGipfelM, basisM + WOLKE.dickeM) : basisM + G.dickeM;
        const deckung = 1 - (1 - Math.max(0, Math.min(1, e.schicht))) * (1 - cu);
        // die relative Feuchte JETZT (brand1): der Dampf der Luft (sein Taupunkt) gegen die Sättigung bei der Temperatur der Stunde —
        // e_s(T_d) / e_s(T) nach Magnus; am Minimum der Nacht steht sie bei `rf`, am Nachmittag fällt sie (Leser: die Feuchte des
        // toten Brennstoffs, `_brandFeuchte`)
        const { a, b } = W.magnus;
        const rfJetzt = Math.min(1, Math.exp((a * tdC) / (b + tdC) - (a * e.tC) / (b + e.tC)));
        return { gattung: g, name: G.name, stockwerk: G.stockwerk, deckung, cu, schicht: e.schicht, basisM, topM, lclM, mischM, sonne, stunde: e.stunde, taupunktC: tdC, rf, rfJetzt, tC: e.tC, labil, q };
    }

    // DER TAG DER SCHÖNWETTER-WOLKE (Prüfstand des Selbsttests und der Bühne): je Stunde die Wolke unter einer Kosinus-Welle der
    // Temperatur (Minimum `tMin`, Amplitude `amp`, Gipfel `gipfelH`) und der Sonne einer Tagundnachtgleiche auf der Breite `breite`
    function schoenwetterTag(o = {}, W = WOLKE) {
        const { tMin = 12, amp = 5, gipfelH = 15, breite = 50, feuchte = 0.5, schicht = 0.12, front = -1, block = 0 } = o;
        const stufen = o.stufen || { bewoelkt: 0, regen: 0.5, sturm: 1 };
        const aus = [];
        for (let h = 0; h < 24; h += o.schrittH || 0.25) {
            const tC = tMin + amp + amp * Math.cos((2 * Math.PI * (h - gipfelH)) / 24);
            const b = (breite * Math.PI) / 180;
            const x = wolkeAm({ tC, tMinC: tMin, feuchte, nebel: 1.01, front, stufen, block, regen: 0, stunde: h, breite: b, dekl: o.dekl || 0, schicht }, W);
            aus.push(Object.assign({ stunde: h, tC, abstandK: tC - x.taupunktC }, x));
        }
        return aus;
    }

    // DIE REGLER DER PRÜFBÜHNE (worlds/wolken/studio.js, `?studio=wolken`): die Eingänge des Gesetzes als Zeilen (Einheit, Bereich,
    // Schritt, Standard, Gesetz) — die Bühne baut jede Zeile aus ihnen und rechnet den Tag mit `buehnenTag`; ihre Namen und Gruppen
    // sind Bedienung, kein Gesetz (studio-vertrag §9). `gradient` ist γθ über der Grenzschicht (die Stabilität der freien Luft).
    const WOLKEN_REGLER = Object.freeze(
        [
            { id: "feuchte", einheit: "", min: 0, max: 1, step: 0.01, def: 0.5, gruppe: "luft", law: "rF = 0,5 + 0,5·Feuchte → Taupunkt (Magnus) → Basis 125 m je K (Espy)" },
            { id: "tMin", einheit: "°C", min: -10, max: 30, step: 0.5, def: 12, gruppe: "luft", law: "das Minimum der Temperatur; der Taupunkt hält sich über Nacht an ihm" },
            { id: "amp", einheit: "K", min: 0, max: 12, step: 0.25, def: 5, gruppe: "luft", law: "die halbe Erwärmung des Tags: T = tMin + amp·(1 + cos(2π(h − 15)/24))" },
            { id: "gradient", einheit: "K/km", min: 1, max: 9, step: 0.25, def: 4, gruppe: "stabil", law: "γθ über der Grenzschicht (3–5 K/km, Stull 1988): stabiler → flachere Grenzschicht (Tennekes 1973)" },
            { id: "block", einheit: "", min: 0, max: 1, step: 0.01, def: 0, gruppe: "stabil", law: "das stehende Hoch: die Absink-Inversion breitet die Haufen zu Stratocumulus" },
            { id: "front", einheit: "", min: -1, max: 1.5, step: 0.01, def: -1, gruppe: "hebung", law: "die Hebung der Front: Ci → Cs → As → Ns (Bjerknes & Solberg 1922), über „Sturm“ labil → Cb" },
            { id: "schicht", einheit: "", min: 0, max: 1, step: 0.01, def: 0.12, gruppe: "hebung", law: "die Schicht-Decke des Worts; sie schattet die Sonne (Kasten & Czeplak 1980)" },
            { id: "breite", einheit: "°", min: 0, max: 70, step: 1, def: 50, gruppe: "ort", law: "die Breite: die Sonne des Tags heizt die Grenzschicht (sin h)" },
            { id: "stunde", einheit: "h", min: 0, max: 24, step: 0.25, def: 15, gruppe: "ort", law: "die Stunde der Sonne — die Wolke am Ort jetzt" },
        ].map(Object.freeze)
    );
    // DER TAG DER BÜHNE: die Werte der Regler (je `WOLKEN_REGLER`-id) → der Tag je Viertelstunde und die Wolke zur `stunde`
    function buehnenTag(werte) {
        const v = {};
        for (const R of WOLKEN_REGLER) {
            const x = werte && werte[R.id] !== undefined ? werte[R.id] : R.def;
            v[R.id] = Math.max(R.min, Math.min(R.max, endlich("der Regler " + R.id, x)));
        }
        const W = Object.assign({}, WOLKE, { gammaThetaKJeM: v.gradient / 1000 });
        const o = { tMin: v.tMin, amp: v.amp, breite: v.breite, feuchte: v.feuchte, schicht: v.schicht, front: v.front, block: v.block };
        const tag = schoenwetterTag(o, W);
        const h = v.stunde % 24;
        const tC = v.tMin + v.amp + v.amp * Math.cos((2 * Math.PI * (h - 15)) / 24);
        const st = { bewoelkt: 0, regen: 0.5, sturm: 1 };
        const x = wolkeAm({ tC, tMinC: v.tMin, feuchte: v.feuchte, nebel: 1.01, front: v.front, stufen: st, block: v.block, regen: 0, stunde: h, breite: (v.breite * Math.PI) / 180, dekl: 0, schicht: v.schicht }, W);
        const gipfel = tag.reduce((a, y) => (y.cu > a.cu ? y : a));
        return { werte: v, tag, jetzt: Object.assign({ tC, abstandK: tC - x.taupunktC }, x), gipfel: gipfel.cu > 0 ? gipfel.stunde : null };
    }

    // ═══ DAS GLIED LUFT (luft1 9.12.; Schöpfer 9.12.: die EINE Licht-Kette Quelle → Luft → Fläche → Auge) ═══
    // Die Durchlässigkeit der Luft je Kanal ist EINE Funktion des Mediums: T(s, λ) = e^{−β(λ)·s}. Die Welt (bild-himmel `_luftBeta`,
    // `_luftSpektrum`, `_luftSichtM`, der Nerv an `_dayNightApplyLuft`) und jedes Studio lesen NUR diese Funktionen. `G` ist das
    // Atmosphären-Gesetz der Welt (foundry-core `ATMO_GESETZ`, je Welt mit ihrer Rayleigh-Tiefe: `luft`, `wellenNm`, `mieAngstroem`,
    // `rayleighTiefe`), `erde` die Rayleigh-Tiefe der Erde (der Bezug der Welt-Luft; ohne sie gilt die Erde).
    // RAYLEIGH nach Hansen & Travis 1974 (Space Sci. Rev. 16:527; Teillet 1990 Gl. 7): τ_R = 0,008569 λ⁻⁴ (1 + 0,0113 λ⁻² + 0,00013 λ⁻⁴),
    // λ in µm — τ 0,041 / 0,097 / 0,243 bei 680 / 550 / 440 nm, verankert an β_R(550) = `luft.betaRayleigh` (Bucholtz 1995: 1,16·10⁻⁵/m).
    // Bis hier las das Spektrum der Ferne die Rayleigh-Tiefe über 8 km (rot 5,5·10⁻⁶ statt 4,9·10⁻⁶/m, grün 1,25·10⁻⁵ statt 1,16·10⁻⁵):
    // zwei Rayleigh-Gesetze in einer Ferne, das Spektrum grün 1,0046 statt 1.
    function rayleighKanal(G, lambdaNm, erde) {
        const f = (um) => {
            const q = 1 / (um * um);
            return q * q * (1 + 0.0113 * q + 0.00013 * q * q);
        };
        const j = G.wellenNm.indexOf(lambdaNm);
        const i = j < 0 ? 1 : j;
        const welt = erde ? G.rayleighTiefe[i] / erde[i] : 1;
        return (welt * G.luft.betaRayleigh * f(lambdaNm / 1000)) / f(0.55);
    }
    // β (1/m, 550 nm) aus dem Wetter-Feld f ({ fog, rain }): die Last je Einheit Dunst und Regen aus den ZWEI beobachtbaren Ankern — die
    // klare Sicht `sichtKlarM` beim Feld `klar`, die Sturm-Sicht `sichtSturmM` beim Feld `sturm` (Koschmieder 1924: β = −ln(kontrast)/V).
    // Ein neues Wetter-Wort erbt seine Luft aus seinem Feld, kein Regler.
    function luftWetter(G, f, klar, sturm) {
        const L = G.luft;
        const K = -Math.log(L.kontrast);
        const dunst = (K / L.sichtKlarM - L.betaRayleigh) / klar.fog;
        const regen = (K / L.sichtSturmM - L.betaRayleigh - sturm.fog * dunst) / sturm.rain;
        return L.betaRayleigh + Math.max(0, f.fog) * dunst + Math.max(0, f.rain) * regen;
    }
    // das Medium bei β (1/m, 550 nm): bis zur klaren Luft Dunst (Aerosol nach Ångström), darüber Tropfen (Nebel, Regen: groß gegen λ,
    // neutral) — dieselbe Teilung wie foundry-core `ATMO_RECHNUNG.medium` (w28-licht-regen)
    function luftMedium(G, beta) {
        const L = G.luft;
        const mie = Math.max(0, beta - L.betaRayleigh);
        const dunst = Math.min(mie, Math.max(0, -Math.log(L.kontrast) / L.sichtKlarM - L.betaRayleigh));
        return { beta: L.betaRayleigh + mie, dunst, tropfen: mie - dunst };
    }
    // β (1/m) des Mediums bei λ (nm): Rayleigh + Dunst · (λ/550)^−α + Tropfen
    function luftBeta(G, medium, lambdaNm, erde) {
        return rayleighKanal(G, lambdaNm, erde) + medium.dunst * Math.pow(lambdaNm / 550, -G.mieAngstroem) + medium.tropfen;
    }
    // der Durchlass eines Wegs s (m) bei β (1/m): Beer-Lambert
    const luftDurchlass = (beta, s) => Math.exp(-beta * s);
    // die Sichtweite (m) bei β(550): Koschmieder V = −ln(kontrast)/β
    const sichtweite = (G, beta) => -Math.log(G.luft.kontrast) / beta;
    // DER NERV DER FERNE (O(1)): der Durchlass, den das Bild trägt (Tbild je Kanal), gegen den des Gesetzes (Tsoll) — außerhalb des
    // Bands der Sprosse erleben.bild.ferne#1 (T/T_soll 0,8–1,2) der erste Kanal mit seinem Verhältnis, sonst null
    const FERNE_BAND = Object.freeze([0.8, 1.2]);
    function ferneTraegtLuft(Tbild, Tsoll) {
        for (let c = 0; c < 3; c++) {
            const q = Tbild[c] / Tsoll[c];
            if (!(q >= FERNE_BAND[0] && q <= FERNE_BAND[1])) return { kanal: c, q };
        }
        return null;
    }
    // DIE TAFEL DER FERNE (erleben.bild.ferne#1): je Wetter-Feld (Wort → { fog, rain }) an V/4, V/2, V der Restkontrast je Kanal, den das
    // Bild trägt (`bild(wort)` → { beta, spektrum }), gegen e^{−β(λ)s} des Gesetzes → { lo, hi } des Verhältnisses über alle Posen und
    // `ferne` = min(V Bild ÷ V Gesetz, Kehrwert) bei 550 nm
    function ferneTafel(G, felder, klar, sturm, bild, erde) {
        const out = { lo: Infinity, hi: -Infinity, ferne: Infinity, posen: 0 };
        for (const w of Object.keys(felder)) {
            const M = luftMedium(G, luftWetter(G, felder[w], klar, sturm));
            const V = sichtweite(G, M.beta);
            const b = bild(w);
            const vb = sichtweite(G, b.beta * b.spektrum[1]);
            out.ferne = Math.min(out.ferne, vb / V, V / vb);
            for (const k of [0.25, 0.5, 1]) {
                for (let c = 0; c < 3; c++) {
                    const q = luftDurchlass(b.beta * b.spektrum[c], k * V) / luftDurchlass(luftBeta(G, M, G.wellenNm[c], erde), k * V);
                    out.lo = Math.min(out.lo, q);
                    out.hi = Math.max(out.hi, q);
                }
                out.posen++;
            }
        }
        return out;
    }
    // der Selbsttest des Nervs: die Luft des Gesetzes lässt ihn still (klar, Sturm); ein β, das beim klaren Tag einfriert, während der
    // Sturm kommt, und ein NaN lassen ihn feuern → die Liste der Fehler (leer = grün)
    function ferneProbe(G, klar, sturm) {
        const T = (beta, sp, s) => [0, 1, 2].map((c) => luftDurchlass(beta * sp[c], s));
        const soll = (f) => {
            const M = luftMedium(G, luftWetter(G, f, klar, sturm));
            return { M, V: sichtweite(G, M.beta), sp: G.wellenNm.map((l) => luftBeta(G, M, l) / M.beta) };
        };
        const [k, s] = [soll(klar), soll(sturm)];
        const Ts = T(s.M.beta, s.sp, s.V);
        const f = [];
        if (ferneTraegtLuft(T(k.M.beta, k.sp, k.V), T(k.M.beta, k.sp, k.V)) !== null) f.push("klare Luft feuert");
        if (ferneTraegtLuft(T(s.M.beta, s.sp, s.V), Ts) !== null) f.push("Sturm-Luft feuert");
        if (ferneTraegtLuft(T(k.M.beta, k.sp, s.V), Ts) === null) f.push("β eingefroren beim klaren Tag im Sturm still");
        if (ferneTraegtLuft(T(NaN, s.sp, s.V), Ts) === null) f.push("β NaN still");
        return f;
    }
    // DIE TIEFE EINES WEGS DURCH DIE SCHICHTEN DER LUFT (werkzeug2 11.12., B14d; Hillaire 2020 „Sky Atmosphere“: Rayleigh H 8 km, Mie 1,2 km,
    // je Art getrennt; U.S. Standard Atmosphere 1976 / Bucholtz 1995: H_R ≈ 8 km): je Art i ihre Dichte e^{−(y−y0)/H_i}; längs der Geraden
    // vom Auge (yA) zum Punkt (yP, Weg d) τ = Σ β_i·d·e^{−(yA−y0)/H_i}·(1 − e^{−k})/k, k = (yP − yA)/H_i (k → 0: 1 − k/2). Bis hier trug die
    // Ferne die GANZE Extinktion mit der Höhe des Dunsts (1 km): aus 10 km an den Boden in 211 km τ 1,52 statt 2,67 — der dunkle Boden schien
    // zu 22 % durch. `schichten` = [[β (1/m am Bezug y0), H (m)], …]
    // DER WEG HÄNGT DURCH (werkzeug2 12.12., B14e; Chapman 1931, Schüler 2012 „Chapman grazing incidence“): auf der Kugel liegt die Gerade vom
    // Auge zum Punkt in der Höhe über dem Meer nicht linear, sie hängt um f(1−f)·c durch, c = w²/(2R) (w waagrecht) — `bogen` = 1/(2R).
    // Höhe(f) = yA + f·(yP − yA − c) + f²·c; je Art ∫₀¹ e^{−(Höhe−y0)/H} df geschlossen über erf. Aus 10 km an die Kimm (357 km) trug die
    // Gerade die Dichte von 10 km bis ans Ende: τ_R 1,2 statt ≈ 6, der dunkle Boden schien unter der Kimm zu 30 % durch (Studio kimm 0,87)
    const erfcx = (x) => {
        // e^{x²}·erfc(x), x ≥ 0: Abramowitz & Stegun 7.1.26 (|ε| ≤ 1,5·10⁻⁷ in erfc) bis 2,5, darüber die Reihe 1/(x√π)·(1 − 1/2x² + 3/4x⁴ − 15/8x⁶)
        if (x > 2.5) {
            const i = 1 / (x * x);
            return (1 - i / 2 + 0.75 * i * i - 1.875 * i * i * i) / (x * Math.sqrt(Math.PI));
        }
        const t = 1 / (1 + 0.3275911 * x);
        return t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
    };
    const erfPos = (x) => (x >= 0 ? 1 - erfcx(x) * Math.exp(-x * x) : erfcx(-x) * Math.exp(-x * x) - 1);
    // ∫₀¹ e^{E − p·f − q·f²} df, q ≥ 0 (E die Dichte am Auge im Exponenten) — stabil: liegt der Scheitel außerhalb, trägt erfcx; innen erf.
    // q < 10⁻³ (unter 4 km im Dunst, 10 km in der Rayleigh-Luft): die Gerade, um q/3 gemindert (|ε| ≤ 3·10⁻⁴) — dieselbe Rechnung wie
    // die Luft der Stoffe (bild-himmel `schicht`, float32: erf kleiner Argumente verlöre dort seine Stellen)
    function haengIntegral(E, p, q) {
        if (Math.abs(q) < 1e-3) return Math.exp(E) * (Math.abs(p) < 1e-3 ? 1 - p / 2 : -Math.expm1(-p) / p) * (1 - q / 3);
        const s = Math.sqrt(q);
        const u0 = p / (2 * s),
            u1 = s + u0;
        const k = Math.sqrt(Math.PI) / (2 * s);
        const ende = E - p - q; // −(yP − y0)/H: die Dichte am Punkt
        if (u0 >= 0) return k * (Math.exp(E) * erfcx(u0) - Math.exp(ende) * erfcx(u1));
        if (u1 <= 0) return k * (Math.exp(ende) * erfcx(-u1) - Math.exp(E) * erfcx(-u0));
        return k * Math.exp(Math.min(E + u0 * u0, 80)) * (erfPos(u1) - erfPos(u0));
    }
    function luftTiefe(schichten, yA, yP, d, y0 = 0, bogen = 0, w = d) {
        const c = w * w * bogen;
        let tau = 0;
        for (const [b, H] of schichten) tau += b * d * haengIntegral(-(yA - y0) / H, (yP - yA - c) / H, c / H);
        return tau;
    }
    // der Anteil der Rayleigh-Streuung an β(λ) des Mediums (0..1): die Teilung, mit der die Ferne je Art ihre Skalenhöhe trägt
    const rayleighAnteil = (G, medium, lambdaNm, erde) => rayleighKanal(G, lambdaNm, erde) / luftBeta(G, medium, lambdaNm, erde);
    // DER NERV DER TEILUNG (O(1), wo die Welt die Teilung setzt): jeder Anteil liegt in 0..1, und der Rayleigh-Teil im Grün (Anteil × β·s)
    // ist β_R des Gesetzes bei 550 nm (Bucholtz 1995: 1,16·10⁻⁵/m; ± 1 %) — eine Teilung, die beim klaren Tag einfriert, während der
    // Sturm kommt, ein Anteil von Hand, ein NaN reißen ihn → der Grund, sonst null
    function teilungHaelt(G, beta, spektrum, anteil, erde) {
        for (let c = 0; c < 3; c++) if (!(anteil[c] >= 0 && anteil[c] <= 1)) return `Anteil ${"RGB"[c]} ${anteil[c]} außerhalb 0..1`;
        const soll = rayleighKanal(G, G.wellenNm[1], erde);
        const q = (anteil[1] * beta * spektrum[1]) / soll;
        return q >= 0.99 && q <= 1.01 ? null : `Rayleigh grün ${(q * soll).toExponential(3)} gegen ${soll.toExponential(3)} /m (×${q.toFixed(3)})`; // prettier-ignore
    }
    // der Selbsttest: die Teilung des Gesetzes lässt ihn still (klar, Sturm); die Teilung des klaren Tags im Sturm und ein NaN feuern;
    // die Wache am Boden (Auge 2 m, Ziel gleich hoch in 1 und 10 km) weicht von β·d um ≤ 1 % ab → die Liste der Fehler (leer = grün)
    function teilungProbe(G, klar, sturm) {
        const teil = (f) => {
            const M = luftMedium(G, luftWetter(G, f, klar, sturm));
            const b = G.wellenNm.map((l) => luftBeta(G, M, l));
            return { beta: M.beta, sp: b.map((x) => x / M.beta), a: G.wellenNm.map((l) => rayleighAnteil(G, M, l)) };
        };
        const [k, s] = [teil(klar), teil(sturm)];
        const f = [];
        if (teilungHaelt(G, k.beta, k.sp, k.a) !== null) f.push("klare Teilung feuert");
        if (teilungHaelt(G, s.beta, s.sp, s.a) !== null) f.push("Sturm-Teilung feuert");
        if (teilungHaelt(G, s.beta, s.sp, k.a) === null) f.push("Teilung des klaren Tags im Sturm still");
        if (teilungHaelt(G, k.beta, k.sp, [NaN, k.a[1], k.a[2]]) === null) f.push("Anteil NaN still");
        const bR = k.beta * k.sp[1] * k.a[1];
        const lagen = [[bR, G.rayleighH], [k.beta * k.sp[1] - bR, G.luft.skalenHoeheM]];
        for (const d of [1000, 10000]) {
            const q = luftTiefe(lagen, 2, 2, d) / (k.beta * k.sp[1] * d);
            if (!(Math.abs(q - 1) <= 0.01)) f.push(`Wache ${d} m: τ/βd ${q.toFixed(4)}`);
        }
        return f;
    }
    // DER NERV DER FERNE IN DER SPALTE (werkzeug2 11.12., B14e; Hillaire 2020: τ = ∫β(y)ds, je Schicht e^{−(y−y0)/H}): von EINEM Auge
    // trägt ein ferner Punkt, der nicht höher liegt als ein naher, nie weniger Luft — der nahe Boden trägt nie mehr Luft als der ferne.
    // `punkte` = Treffer [[x, y, z], …], `auge` [x, y, z]; je Paar (fern weiter UND nicht höher als 1 m über nah) muss τ steigen → der
    // Grund am ersten Riss, sonst null. O(Punkte); der Punkt liegt, wo das Bild ihn setzt
    // `bogen` = 1/(2R): der Weg hängt durch und trägt nie weniger Luft als die Gerade auf der Höhe (er sinkt nur) — ein Bogen mit
    // falschem Vorzeichen oder ein Weg, der sich hebt, reißt ihn
    function ferneMonotonHaelt(schichten, auge, punkte, y0 = 0, bogen = 0) {
        let vor = null;
        for (const p of punkte) {
            const d = Math.hypot(p[0] - auge[0], p[1] - auge[1], p[2] - auge[2]);
            const tau = luftTiefe(schichten, auge[1], p[1], d, y0, bogen, Math.hypot(p[0] - auge[0], p[2] - auge[2]));
            if (!Number.isFinite(tau) || tau < 0) return `τ ${tau} in ${(d / 1000).toFixed(1)} km`;
            const gerade = bogen === 0 ? tau : luftTiefe(schichten, auge[1], p[1], d, y0);
            if (tau < gerade * (1 - 1e-6)) return `${(d / 1000).toFixed(1)} km: der Weg hebt sich, τ ${tau.toFixed(4)} < Gerade ${gerade.toFixed(4)}`; // prettier-ignore
            if (vor && d > vor.d && p[1] <= vor.y + 1 && tau < vor.tau * (1 - 1e-6))
                return `${(d / 1000).toFixed(1)} km trägt τ ${tau.toFixed(4)} < ${vor.tau.toFixed(4)} in ${(vor.d / 1000).toFixed(1)} km`; // prettier-ignore
            if (!vor || d > vor.d) vor = { d, y: p[1], tau };
        }
        return null;
    }
    // der Selbsttest: aus 100 m, 1 km und 10 km auf flachen Boden an 12 · 16 · 25 · 50 · 100 km still; ein Anteil −1 (der Dunst wird
    // negativ) und ein NaN feuern → die Liste der Fehler (leer = grün)
    function ferneMonotonProbe(G, klar, sturm) {
        const M = luftMedium(G, luftWetter(G, klar, klar, sturm));
        const b = luftBeta(G, M, G.wellenNm[1]);
        const a = rayleighAnteil(G, M, G.wellenNm[1]);
        const lagen = (q) => [[b * q, G.rayleighH], [b * (1 - q), G.luft.skalenHoeheM]];
        const spalte = (h) => [12, 16, 25, 50, 100].map((km) => [-Math.sqrt(Math.max(0, km * km * 1e6 - h * h)), 0, 0]);
        const f = [];
        for (const h of [100, 1000, 10000]) if (ferneMonotonHaelt(lagen(a), [0, h, 0], spalte(h)) !== null) f.push(`Gesetz aus ${h} m feuert`);
        if (ferneMonotonHaelt(lagen(-1), [0, 10000, 0], spalte(10000)) === null) f.push("Anteil -1 still");
        if (ferneMonotonHaelt([[NaN, 8000]], [0, 10000, 0], spalte(10000)) === null) f.push("NaN still");
        // auf der Kugel (R 6 371 km, der Boden auf seiner Höhe 0 im gehobenen Rahmen) bis an die Kimm: aus 100 m, 1 km, 3 km, 10 km
        // still, der hängende Weg = die Summe über 2 000 Abschnitte ± 0,5 %; ein Bogen −1/2R (der Weg hebt sich) feuert
        const bogen = 0.5 / 6371000;
        const kugel = (h) => [12, 16, 25, 50, 100, 200, 300, 357].filter((km) => km * 1000 < Math.sqrt(2 * 6371000 * h)).map((km) => [-km * 1000, 0, 0]); // prettier-ignore
        for (const h of [100, 1000, 3000, 10000]) {
            if (ferneMonotonHaelt(lagen(a), [0, h, 0], kugel(h), 0, bogen) !== null) f.push(`Kugel aus ${h} m feuert`);
            for (const [w] of kugel(h)) {
                const c = w * w * bogen;
                let sum = 0;
                for (let i = 0; i < 2000; i++) {
                    const t = (i + 0.5) / 2000;
                    for (const [bj, H] of lagen(a)) sum += bj * Math.exp(-(h + t * (-h - c) + t * t * c) / H) / 2000;
                }
                const d = Math.hypot(w, h);
                const q = luftTiefe(lagen(a), h, 0, d, 0, bogen, -w) / (sum * d);
                if (!(Math.abs(q - 1) <= 0.005)) f.push(`hängender Weg aus ${h} m in ${-w / 1000} km: ×${q.toFixed(4)} der Summe`);
            }
        }
        if (ferneMonotonHaelt(lagen(a), [0, 10000, 0], kugel(10000), 0, -bogen) === null) f.push("Bogen −1/2R still");
        return f;
    }
    // DER ANTEIL DER LUFT UNTER DER DECKE (werkzeug2 12.12., B14e; Bohren 1987: unter der Decke streut die Luft das Licht ihrer
    // Unterseite, darüber das des klaren Himmels; Hillaire 2020 je Schicht e^{−(y−y0)/H}): der Teil der optischen Tiefe der Geraden
    // vom Auge (yA) zum Punkt (yP), der unter der Decke (yD) liegt — je Schicht die Säule H·(e^{−(lo−y0)/H} − e^{−(hi−y0)/H}), gemischt
    // wie die Dichte (`a` = Anteil der ersten Schicht). Beide unter der Decke 1, beide darüber 0; ein Weg, flacher als 1 m, gilt als
    // 1 m dick (die Grenze stetig, ohne Sprung). Bis hier las die Luft aus 10 km über der Decke unter der Kimm das Licht der Unterseite
    // (Y 0,218 rosa-grau statt 0,298 des Himmels an der Kimm) — die Kuppel kannte das Auge über der Decke, die Luft der Stoffe nicht
    function deckAnteil(schichten, yA, yP, yD, y0 = 0) {
        const lo = Math.min(yA, yP);
        const hi = Math.max(yA, yP, lo + 1);
        const m = Math.min(Math.max(yD, lo), hi);
        let unten = 0,
            ganz = 0;
        for (const [w, H] of schichten) {
            const e = (y) => Math.exp(-(y - y0) / H);
            unten += w * H * (e(lo) - e(m));
            ganz += w * H * (e(lo) - e(hi));
        }
        return ganz > 0 ? unten / ganz : yD > lo ? 1 : 0;
    }
    // DER NERV DER DECKE (O(1), wo die Luft ihr Licht wählt): der Anteil liegt in 0..1, ist 1, wenn Auge und Punkt unter der Decke
    // liegen, und 0, wenn beide darüber — ein Anteil, der das Auge über der Decke unter die Decke legt (der Bruch bis B14e: 1 aus
    // 10 km), oder ein NaN reißen ihn → der Grund, sonst null
    function deckHaelt(anteil, yA, yP, yD) {
        if (!(anteil >= 0 && anteil <= 1)) return `Anteil ${anteil} außerhalb 0..1`;
        if (yA <= yD && yP <= yD && anteil < 1 - 1e-9) return `Auge ${yA} m und Punkt ${yP} m unter der Decke ${yD} m, Anteil ${anteil}`;
        if (yA >= yD + 1 && yP >= yD + 1 && anteil > 1e-9) return `Auge ${yA} m und Punkt ${yP} m über der Decke ${yD} m, Anteil ${anteil}`;
        return null;
    }
    // der Selbsttest: Auge 2 m an den Boden in 16 km 1 (die Wache), aus 10 km über der Decke 800 m an den Boden in 0..1 und < 0,5
    // (die dichte Luft liegt unten, Mie 1,2 km), aus 10 km an einen Punkt in 5 km 0; der alte Anteil 1 aus 10 km und ein NaN feuern
    function deckProbe() {
        const lagen = [[0.4, 8000], [0.6, 1200]]; // Hillaire 2020: H_R 8 km, H_M 1,2 km
        const f = [];
        const fall = (yA, yP, yD) => [deckAnteil(lagen, yA, yP, yD), yA, yP, yD];
        const [wache, hoch, oben] = [fall(2, 0, 802), fall(10000, 0, 800), fall(10000, 5000, 800)];
        if (deckHaelt(...wache) !== null || wache[0] !== 1) f.push(`Wache 2 m: ${wache[0]}`);
        if (deckHaelt(...hoch) !== null || !(hoch[0] > 0.1 && hoch[0] < 0.5)) f.push(`aus 10 km an den Boden: ${hoch[0]}`);
        if (deckHaelt(...oben) !== null || oben[0] !== 0) f.push(`aus 10 km in 5 km: ${oben[0]}`);
        if (deckHaelt(1, 10000, 5000, 800) === null) f.push("Anteil 1 über der Decke still");
        if (deckHaelt(NaN, 2, 0, 802) === null) f.push("NaN still");
        return f;
    }
    const LUFT_GLIED = Object.freeze({ rayleighKanal, luftWetter, luftMedium, luftBeta, luftDurchlass, sichtweite, FERNE_BAND, ferneTraegtLuft, ferneTafel, ferneProbe, luftTiefe, haengIntegral, rayleighAnteil, teilungHaelt, teilungProbe, ferneMonotonHaelt, ferneMonotonProbe, deckAnteil, deckHaelt, deckProbe }); // prettier-ignore

    function selbsttest(W = WOLKE) {
        const bruch = [];
        const band = (lehre, x) => {
            const L = LEHREN.find((l) => l.lehre === lehre);
            if (!(x >= L.min && x <= L.max)) bruch.push(lehre + ": " + x + " außerhalb [" + L.min + ", " + L.max + "] (" + L.quelle + ")");
        };
        for (const x of deckProbe()) bruch.push("deck: " + x);
        band("espy", lcl(18, 10, W));
        band("magnus", taupunkt(20, 0.5, W));
        band("schatten", schatten(1, W));
        const tag = (o) =>
            schoenwetterTag(Object.assign({}, o)).map((x) => {
                const b = (50 * Math.PI) / 180,
                    m = mischTiefe(waermeTag(x.stunde, b, 0, W) * schatten(x.schicht, W), W);
                return Object.assign(x, { mischM: m, cu: konvektion(m, x.lclM, sonneSin(x.stunde, b, 0), x.schicht, W) });
            });
        const T = tag({});
        const gipfel = T.reduce((a, x) => (x.cu > a.cu ? x : a));
        band("gipfelStunde", gipfel.stunde);
        band("deckungCu", gipfel.cu);
        band("grenzschicht", T.find((x) => x.stunde === 15).mischM);
        if (T.some((x) => x.stunde < 6 && x.cu > 0)) bruch.push("konvektion: Haufenwolke in der Nacht (die Thermik trägt ohne Sonne)");
        if (!(tag({ feuchte: 0.9 }).reduce((s, x) => s + x.cu, 0) > tag({ feuchte: 0.1 }).reduce((s, x) => s + x.cu, 0)))
            bruch.push("konvektion: feuchte Luft trägt nicht mehr Haufenwolke als trockene (das LCL folgt dem Taupunkt nicht)");
        // die zehn Gattungen: jede ist erreichbar über Hebung, Feuchte und Stabilität
        const st = { bewoelkt: 0, regen: 0.5, sturm: 1 };
        const fall = (front, o = {}) => wolkeAm(Object.assign({ tC: 20, tMinC: 12, feuchte: 0.5, nebel: 1.01, front, stufen: st, block: 0, regen: 0, stunde: 2, breite: 0.87, dekl: 0, schicht: 0.5 }, o)).gattung; // prettier-ignore
        const tags = { stunde: 15, schicht: 0.12, tC: 22, feuchte: 0.8 };
        const da = new Set([
            fall(-0.5), fall(-0.05), fall(-0.07, { feuchte: 0.8 }), fall(0.4), fall(0.2), fall(0.2, { block: 1 }),
            fall(-0.5, { feuchte: 1, nebel: 0.9 }), fall(0.3, { regen: 0.6 }), fall(0.9, { regen: 1 }),
            fall(-0.5, tags), fall(0.9, tags),
        ]);
        // die Bühne rechnet DASSELBE Gesetz: der Standard ihrer Regler ist der Schönwetter-Tag, eine stabilere freie Luft (γθ 8 statt
        // 4 K/km) hält die Grenzschicht flacher und trägt weniger Haufen
        const B0 = buehnenTag({}),
            B8 = buehnenTag({ gradient: 8 });
        const summe = (t) => t.reduce((s, x) => s + x.cu, 0);
        if (Math.abs(summe(B0.tag) - summe(T)) > 1e-9) bruch.push("buehne: der Standard der Regler ist nicht der Schönwetter-Tag");
        if (!(summe(B8.tag) < summe(B0.tag))) bruch.push("buehne: die stabile Luft (γθ 8 K/km) trägt nicht weniger Haufen als 4 K/km");
        if (da.size !== 10) bruch.push("gattung: " + da.size + " von 10 Gattungen erreichbar (" + [...da].join(" ") + ")");
        return bruch;
    }

    // WOLKEN-ANFANG — der KERN des freien Entwurfs artifacts/entwurf/wolken/index.html WORTGLEICH, 18 Namen; geschrieben
    // von `werkbank entwurf einbau wolken` (scripts/lib/entwurf-saug.cjs), NIE von Hand ändern — der Beweis zahlengleich im selben Ruf.
    // prettier-ignore
    const WOLKEN = (function () {
        /* =====================================================================================
           WOLKEN — eine Wolke ist kondensierter Wasserdampf: Luft steigt, kühlt trockenadiabatisch,
           erreicht im Hebungskondensationsniveau die Sättigung und wird zu Milliarden Tröpfchen,
           die das Licht fast verlustfrei, aber stark vorwärts streuen.
           Alles hier folgt aus wenigen Größen (P). Eine andere Wolkenart ist ein anderer Wert.
           ===================================================================================== */
        const FORMS = {
          'Cumulus humilis':      {T:22, Td:14, depth:450,  cov:0.30, cell:1900, N:350, fad:0.70, shear:0.10},
          'Cumulus mediocris':    {T:25, Td:14, depth:1500, cov:0.52, cell:3600, N:300, fad:0.50, shear:0.18},
          'Cumulus congestus':    {T:28, Td:18, depth:4200, cov:0.36, cell:5200, N:250, fad:0.35, shear:0.08},
          'Stratocumulus':        {T:14, Td:11, depth:420,  cov:0.86, cell:1500, N:120, fad:0.85, shear:0.30},
          'Altocumulus (4,2 km)': {T:20, Td:12, depth:320,  cov:0.62, cell:850,  N:100, fad:0.90, shear:0.40, base:4200},
          'Cumulus maritim':      {T:21, Td:17, depth:1300, cov:0.40, cell:2600, N:60,  fad:0.50, shear:0.18},
        };
        const P = Object.assign({form:'Cumulus mediocris', base:0, sunEl:21, sunAz:56, haze:8.5, yaw:150, exposure:10, camH:40, pitch:15, fov:52, windU:6.5, windV:1.8},
          FORMS['Cumulus mediocris']);

        // ---------- Gesetze, die auf der CPU einmal gerechnet werden -------------------------------
        const RE = 6371000, RHO_W = 1000, GAMMA_L = 2.0e-6;   // Γ_l: adiabatischer LWC-Anstieg ≈ 2 g m⁻³ km⁻¹
        const lcl = (T, Td) => 125 * (T - Td);                // Espy: Hebungskondensationsniveau [m]
        // Extinktion aus Mikrophysik: σ = 1.5·LWC/(ρw·r),  r = (3·LWC/(4π N ρw))^(1/3)  ⇒  σ = K·z^(2/3)
        const sigmaK = (N, fad) => 1.5 * Math.cbrt(4 * Math.PI * N * 1e6 / 3) * Math.pow(RHO_W, -2 / 3) * Math.pow(fad * GAMMA_L, 2 / 3);
        const dropletDiam = (z, N, fad) => 2 * 1.08 * Math.cbrt(3 * fad * GAMMA_L * z / (4 * Math.PI * N * 1e6 * RHO_W)) * 1e6; // µm, r_eff≈1.08 r_vol
        // Mie-Phase der Tröpfchen, angenähert aus dem Durchmesser d (Jendersie & d'Eon 2023, HG + Draine)
        function phaseParams(d) {
          d = Math.min(50, Math.max(5, d));
          const gHG = Math.exp(-0.0990567 / (d - 1.67154));
          const gD = Math.exp(-2.20679 / (d + 3.91029) - 0.428934);
          const a = Math.exp(3.62489 - 8.29288 / (d + 5.52825));
          const wD = Math.exp(-0.599085 / (d - 0.641583) - 0.665888);
          const gDm = gD * (1 + a * (3 + 2 * gD * gD) / 5) / (1 + a * (1 + 2 * gD * gD) / 3);
          return {gHG, gD, a, wD, g: (1 - wD) * gHG + wD * gDm};
        }
        // Atmosphäre (Bruneton/Hillaire): Rayleigh, Mie (Dunst der Grenzschicht), Ozon
        const BR = [5.802e-6, 13.558e-6, 33.1e-6], BO = [0.650e-6, 1.881e-6, 0.085e-6];
        const betaM = () => 3.996e-6 * P.haze;
        function odJS(h0, dir) {        // optische Dicke zur Atmosphärenoberkante (Strahl entlang dir)
          const od = [0, 0, 0]; const n = 400, tmax = 300000 / Math.max(dir[1], 0.02);
          let prev = 0;
          for (let i = 1; i <= n; i++) {
            const u = i / n, t = tmax * u * u, dt = t - prev, tm = 0.5 * (t + prev); prev = t;
            const x = dir[0] * tm, y = h0 + dir[1] * tm, z = dir[2] * tm;
            const h = y + (x * x + z * z) / (2 * RE); if (h < 0) return [1e4, 1e4, 1e4];
            const dR = Math.exp(-h / 8000), dM = Math.exp(-h / 1200), dO = Math.max(0, 1 - Math.abs(h - 25000) / 15000);
            for (let c = 0; c < 3; c++) od[c] += (BR[c] * dR + betaM() / 0.9 * dM + BO[c] * dO) * dt;
          }
          return od;
        }
        function sunDir() {
          const e = P.sunEl * Math.PI / 180, a = (P.sunAz + P.yaw) * Math.PI / 180;
          return [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)];
        }

        // ---------- die Form: die Wolkenart und der Himmel sind die Parameter ----------
        const PARAMETER = [
          { name: 'form', wert: P.form, bereich: Object.keys(FORMS), quelle: 'Wolkenart: T, Td [°C], Tiefe [m], Bedeckung, Zelle [m], N [cm-3], fad, Scherung' },
          { name: 'sunEl', wert: P.sunEl, bereich: [-5, 90], quelle: 'Sonnenhoehe [Grad]' },
          { name: 'sunAz', wert: P.sunAz, bereich: [0, 360], quelle: 'Sonnenazimut [Grad]' },
          { name: 'haze', wert: P.haze, bereich: [0, 40], quelle: 'Dunst: Vielfaches der Mie-Extinktion 3,996e-6 /m (Bruneton 2017)' },
        ];
        function derive(p) {
          Object.assign(P, p);
          const zb = P.base > 0 ? P.base : lcl(P.T, P.Td), K = sigmaK(P.N, P.fad);
          const dD = dropletDiam(P.depth * 0.5, P.N, P.fad), ph = phaseParams(dD), sd = sunDir();
          const odC = odJS(zb + P.depth * 0.5, sd), odG = odJS(0, sd);
          return {zb, K, dD, ph, sd, sunC: odC.map(v => Math.exp(-v)), sunG: odG.map(v => Math.exp(-v)),
            sigTop: K * Math.pow(P.depth, 2 / 3), vis: 3.912 / (BR[1] + betaM() / 0.9) / 1000};
        }
        // naehe stuft nichts: die Wolke ist ein Feld im Shader, die CPU rechnet ihre Gesetze einmal
        function build(p, naehe = 1) {
          const d = derive(p);
          return { abgeleitet: d, himmel: { uSun: d.sd, uH: P.camH, uGM: 0.76, uMS: 1.45 } };
        }
        function lehren(p) {
          const d = derive(p);
          return [
            { name: 'Troepfchen-Durchmesser Wolkenmitte [µm]', soll: [8, 34], ist: d.dD, quelle: 'Miles, Verlinde, Clothiaux 2000: r_eff 4-17 µm in Wasserwolken' },
            { name: 'Asymmetrie g der Mie-Phase', soll: [0.80, 0.90], ist: d.ph.g, quelle: 'Hansen & Travis 1974: g = 0,85-0,87 fuer Wolkentroepfchen im Sichtbaren' },
          ].map(l => ({ ...l, ok: l.ist >= l.soll[0] && l.ist <= l.soll[1] }));
        }
        return { FORMS, P, RE, lcl, sigmaK, dropletDiam, phaseParams, BR, betaM, odJS, sunDir, PARAMETER, derive, build, lehren, RHO_W, GAMMA_L, BO };
    })();
    // WOLKEN-ENDE
    root.__wolkenCore = Object.freeze({
        ENTWURF: {
            wolken: { ns: "WOLKEN", buehne: "worlds/wolken/entwurf-wolken.js" },
        },
        WOLKEN: WOLKEN,
        WOLKE,
        GATTUNGEN,
        LEHREN,
        taupunkt,
        lcl,
        mischTiefe,
        schatten,
        konvektion,
        gattung,
        wolkeAm,
        schoenwetterTag,
        WOLKEN_REGLER,
        buehnenTag,
        selbsttest,
        LUFT_GLIED,
        VERSION,
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt
    });
})(typeof self !== "undefined" ? self : globalThis);
