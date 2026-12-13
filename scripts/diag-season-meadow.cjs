#!/usr/bin/env node
// diag-season-meadow.cjs — DIE FARBE DES JAHRS. Jeder Foundry-Körper und jede Karte ist Golden-Sommer
// gebacken (die Transport-Schale nagelt season "summer"); das Jahr färbt über die EINE Uniform `uSeasonMul` nach dem
// Studio-Gesetz (seine Gestalt — das Laub fällt, `uLaubPraesenz` über den Jahres-Ecken — prüft gate:fluss W2b am echten
// Laub der Welt). Diese Linse beweist (Node, die geladene Klasse — D3c: am Lauf, nie am Quelltext; das Studio-Orakel F1a
// stand am Text der Shell und fiel):
//   F0  EINE QUELLE: der Stamm liest das SAISON_GESETZ des Kerns (foundry-core, `__terrainCore`), eine Kern-Stützstelle
//       ändert die Welt;
//   F1  `_saisonMul(phase)`: Sommer-Mitte exakt ×1, Herbst und Winter deutlich verschieden;
//   F2  keine Paletten-Literale in der Shell (die dritte Palette im Stamm, `_seasonTint`, bewacht gate:fluss S5b);
//   F3  `_tickSeason` fährt die Uniform aus `_saisonMul` (kein Neubau) und bestellt jede gelegte Karte einer anderen Stufe
//       des Jahrs neu (`_karteJahrTakt`), nie je Bild.
// JEDE STUFE LIEST DAS JAHR (w21-laub-jahr-fern, Befund des Schöpfers: im Winter wich das Laub nah, Karte und Ferne blieben voll):
//   F4  die Karte backt im Jahr (`_karteJahr`, der Eingang ihres Bakes `_karteWeltBacken`): Sommer ×1, Winter in der Präsenz
//       und Tönung des EINEN Gesetzes;
//   F5  die Ferne (phyto-core `kroneImJahr`, ihre Leser Ring, Boden, Feld und Kamm `_kammKroneSaison`): Sommer exakt, das Laub
//       deckt im Winter ≤ 0,3, die Nadel steht ungetönt.
//   F6  der Halm im Jahr (phyto-core `halmImJahr`, w26): Fläche und Fläche von oben × ha, der Stoff (`_halmImJahr`) und das Labor
//       (`halmJahrGlsl`) lesen das Gesetz, kein Leser staucht nur y.
//   F7  die Phänologie je Art (leben.pflanzen.jahreslauf#2, phyto-core PHAENO_GESETZ): der Kalender des Spiels JE ART
//       (`_saisonPraesenz(phase, o, art)`, die erste Woche nach der kahlen Krone, in der Laub oder die eigene Blüte der Art ≥ 0,5
//       steht) folgt der Reihe des Phänologie-Netzes (DWD 1991–2020: Hasel, Erle, Birke, Buche, Eiche) mit Rang ≥ 0,8, und der Stoff
//       liest das Gesetz je Art (`_jahrLage`: `laubImJahr` über dem Stoff-Wert `userData.jahrArt`; die Gestalt reicht ihre Art,
//       `_foundryBuildGroup` über `_phaenoArtVon`). Bis jahreslauf#2 trug jede Art EINE Kurve: Rang 0.
//   node scripts/diag-season-meadow.cjs [--selftest]          (npm run gate:season-meadow)
"use strict";
const { selbsttestEnde, wandEnde, SELBSTTEST, stammLib, ROOT: root } = require("./lib/welt-boot.cjs");

const { AnazhRealm: A, ctx } = stammLib.ladeKlasse(root);
// die Absenzen über den EINEN Helfer (stammLib.fehlt, kommentarfrei); `o.shell` die Wandlung der Shell im Selbsttest
const SHELL = "worlds/terrain/phytogenesis.js";

// o.welt(phase) → {r,g,b} (die Methode der Klasse), o.mul: der Leser, den `_tickSeason` ruft (Selbsttest: gebrochen)
function pruefe(o) {
    const aus = [];
    const pruef = (name, ok, detail) => aus.push([name, !!ok, detail || ""]);
    const SG = ctx.SAISON_GESETZ;
    const herbst = (ph) => JSON.stringify(o.welt(ph));
    const vor = herbst(0.625);
    const alt = SG && SG.stuetzen[2].ti;
    if (SG) SG.stuetzen[2].ti = 0xa0602a;
    const folgt = herbst(0.625) !== vor;
    if (SG) SG.stuetzen[2].ti = alt;
    pruef(
        "F0 der Stamm liest das SAISON_GESETZ des Kerns",
        SG && ctx.__terrainCore.SAISON_GESETZ === SG && A._saisonGesetz() === SG && folgt
    );
    const werte = {};
    for (const [n, ph] of Object.entries({ spring: 0.125, summer: 0.375, autumn: 0.625, winter: 0.875 })) werte[n] = o.welt(ph);
    const d = (x, y) => (x && y ? Math.abs(x.r - y.r) + Math.abs(x.g - y.g) + Math.abs(x.b - y.b) : 0);
    pruef(
        "F1 Sommer ×1, Herbst und Winter verschieden",
        werte.summer && d(werte.summer, { r: 1, g: 1, b: 1 }) < 1e-12 && d(werte.autumn, werte.summer) > 0.3 && d(werte.winter, werte.summer) > 0.3,
        Object.entries(werte)
            .map(([n, c]) => `${n} (${c.r.toFixed(2)},${c.g.toFixed(2)},${c.b.toFixed(2)})`)
            .join(" · ")
    );
    pruef(
        "F2a keine Paletten-Literale in der Shell",
        stammLib.fehlt(null, /0x6a9a3e|0xb0702a|0x6e6650/, { datei: SHELL, wandel: o.shell }),
        stammLib.fehlt.wo
    );
    // die Sommer-Karten a, b backen im Herbst neu, c trägt seine Stufe (8), d ist nicht gelegt; der zweite Takt ruht
    const z = (key, jahr, gebacken = 1) => [key, { key, jahr, gebacken }];
    const w = Object.assign(Object.create(A.prototype), { _kartenAtlas: { zellen: new Map([z("a", 0), z("b", 4), z("c", 8), z("d", 0, 0)]) }, _impostorBakeQueue: [], _schneeTakt() {}, _pegelTakt() {}, _karteJahrPraesenz() {} }); // prettier-ignore
    w.state = { seasonPhase: 0.625, autoSeason: false, logBuffer: [] };
    const u = { uSeasonMul: { value: { r: 1, g: 1, b: 1 } } };
    w._ensureSeasonUniforms = () => (w.state.seasonUniforms = u);
    if (o.mul) w._saisonMul = o.mul;
    if (o.takt) w._karteJahrTakt = o.takt;
    A.prototype._tickSeason.call(w);
    A.prototype._tickSeason.call(w);
    pruef(
        "F3 _tickSeason tönt und bestellt die Karten",
        d(u.uSeasonMul.value, o.welt(0.625)) < 1e-12 && d(u.uSeasonMul.value, { r: 1, g: 1, b: 1 }) > 0.3 && w.state.season === "autumn" && w._impostorBakeQueue + "" === "a,b", // prettier-ignore
        JSON.stringify(u.uSeasonMul.value) + w._impostorBakeQueue
    );
    // die Karte (`_karteJahr`) und die Ferne (phyto-core `kroneImJahr`, der Kamm `_kammKroneSaison`) im Winter der Welt
    const W = Object.assign(Object.create(A.prototype), { state: { seasonPhase: 0.875 } });
    const wi = (o.karteJahr || A.prototype._karteJahr).call(W, 0.875);
    const pw = SG.stuetzen[3].pr;
    pruef("F4 die Karte backt im Jahr", wi.praesenz.x === pw && d(wi.mul, o.welt(0.875)) < 1e-12, wi.praesenz.x);
    const kr = (...x) => (o.krone || ctx.__phytoCore.kroneImJahr)(ctx.__phytoCore.WIND_ZAHLEN, ...x);
    const [so, la, na] = [kr(1, 1, 3, 2, 1, 1, 2, 0, 1), kr(pw, 2, 3, 2, 1, 1, 2, 0, 1), kr(pw, 2, 3, 0, 0, 0, 0, 0, 1)];
    const ecke = { setXYZ() {}, setX: (i, v) => (ecke[i] = v) };
    const art = { laub: [[1, 1, 1], [1, 1, 1]], wirft: [1, 0], rinde: [[1, 1, 1], [1, 1, 1]], herbst: [[1, 1, 1], [1, 1, 1]], stuetze: [1, 1, 1] }; // prettier-ignore
    (o.kamm || A.prototype._kammKroneSaison).call(W, { laub: art, mesh: { geometry: { userData: { kammArt: [0, 1] }, attributes: { color: ecke, aDeckt: ecke } } } }); // prettier-ignore
    pruef(
        "F5 die Ferne liest das Jahr",
        so.farbe === 3 && so.deckung === 1 && la.deckung <= 0.3 && na.farbe === 3 && na.deckung === 1 && ecke[0] <= 0.3 && ecke[1] === 1, // prettier-ignore
        [la.deckung, ecke[0], ecke[1]]
    );
    // F6 DER HALM IM JAHR (w26-winter-fichte, vegetation.K5#2): `ha` ist der Anteil der Sommer-LÄNGE (phyto-core `halmImJahr`) — an
    // den zwei Kanten einer Zeile eines geneigten Halms (Mitte m, Breite ±w quer zu seiner Ebene, die Normale in ihr) kürzt die
    // Mitte auf ha · m, die Breite bleibt (die Fläche fällt genau mit ha), die Ähre kürzt als Ganzes, der Sommer ist exakt; der Stoff
    // der Welt (`_halmImJahr`, Gras-Stoff und Ferne) und das Labor (`halmJahrGlsl` = WIND_GLSL) lesen das Gesetz, kein Leser
    // staucht nur y (bis w26: Fläche 0,44, von oben 1,00 — LAI 2–10 m Winter 0,567 × Sommer, Radeon 87537d3f)
    const [PC, ha] = [ctx.__phytoCore, SG.stuetzen[3].ha];
    const J = (h, ae = 0) => Object.values((o.halm || PC.halmImJahr)(PC.WIND_ZAHLEN, h, 0.3, 0.9, 0.04, -0.95, 0, ae)).map((q, i) => (q / [0.3, 0.9, 0.04][i]).toFixed(9)); // prettier-ignore
    pruef(
        "F6 der Halm kürzt seine Länge",
        [J(ha), J(ha, 1)] + "" === [ha, ha, 1, ha, ha, ha].map((q) => q.toFixed(9)) + "" && ["_halmFerne", "_foundryTreeMaterial"].every((g) => !stammLib.fehlt(g, /_halmImJahr\(/, { wandel: o.stamm })) // prettier-ignore
    );
    // F7 DIE PHÄNOLOGIE JE ART (jahreslauf#2): der Kalender JE ART gegen die Reihe des Netzes, der Stoff liest das Gesetz je Art
    const REIHE = ["busch_hazel", "baum_erle", "baum_birke", "baum_buche", "baum_eiche"];
    const Wj = Object.assign(Object.create(A.prototype), { state: { seasonPhase: 0.375 } });
    const praes = o.praesenz || A.prototype._saisonPraesenz;
    const kurve = (art) => Array.from({ length: 52 }, (_, i) => { const q = praes.call(Wj, i / 52, {}, art); return [q.x, q.y]; }); // prettier-ignore
    const bestand = kurve(undefined);
    const kal = REIHE.map((a) => {
        const k = kurve(a);
        const eigen = k.some((q, i) => Math.abs(q[1] - bestand[i][1]) > 1e-6);
        const x = k.map((q) => q[0]);
        const tief = x.indexOf(Math.min(...x));
        for (let s = 1; s <= 52; s++) { const i = (tief + s) % 52; if (x[i] >= 0.5 || (eigen && k[i][1] >= 0.5)) return i; } // prettier-ignore
        return 99;
    });
    const rk = (v) => v.map((q) => v.filter((p) => p < q).length + (v.filter((p) => p === q).length - 1) / 2);
    const pear = (a, b) => { const n = a.length, ma = a.reduce((s, q) => s + q, 0) / n, mb = b.reduce((s, q) => s + q, 0) / n; let ab = 0, aa = 0, bb = 0; for (let i = 0; i < n; i++) { ab += (a[i] - ma) * (b[i] - mb); aa += (a[i] - ma) ** 2; bb += (b[i] - mb) ** 2; } return aa > 0 && bb > 0 ? ab / Math.sqrt(aa * bb) : 0; }; // prettier-ignore
    const rang = pear(rk(kal), rk(REIHE.map((_, i) => i)));
    const stoff = !stammLib.fehlt("_jahrLage", /laubImJahr\([\s\S]*userData\.jahrArt|userData\.jahrArt[\s\S]*laubImJahr\(/, { wandel: o.stamm }) && !stammLib.fehlt("_foundryBuildGroup", /_phaenoArtVon\(/, { wandel: o.stamm }); // prettier-ignore
    pruef("F7 die Phänologie je Art", rang >= 0.8 && stoff, "Kalender (Woche) " + REIHE.map((a, i) => a + " " + kal[i]).join(" · ") + " · Rang " + rang.toFixed(3) + (stoff ? "" : " · der Stoff liest die Art nicht")); // prettier-ignore
    // F8 DIE WIESE TÖNT NUR IHR GRÜN (himmel-buch-1, `_saisonTon`, SAISON_GESETZ `stroh`): das Sommer-Laub c = s · bau trägt im Herbst
    // und Winter GENAU c ⊙ mul, die Ähre (`stroh` × 1,15, die hellste Ecke des Grases) steht wie im Sommer und ihre Albedo ≤ 1; der
    // Gras-Stoff (`_foundryTreeMaterial`) liest das Gesetz, die Ähre des Kerns (`seedCol`, `seedTan`) liest `stroh`. Täter vorher:
    // jede Gras-Ecke × mul — die Ähre im Herbst bei Albedo R 1,48 (die glühende Wiese unter Decke, Küste 0,5, Radeon 42048540).
    const lin = (hex) => [16, 8, 0].map((s) => { const v = ((hex >> s) & 255) / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); // prettier-ignore
    const ton = (c, ph) => { const m = o.welt(ph); return (o.ton || A._saisonTon)(ctx.__phytoCore.WIND_ZAHLEN, c, [m.r, m.g, m.b]); }; // prettier-ignore
    const laub = lin(SG.bau).map((q) => q * 0.6);
    const aehre = lin(SG.stroh).map((q) => q * 1.15);
    const fehlerLaub = Math.max(...[0.625, 0.875].flatMap((ph) => { const m = o.welt(ph), t = ton(laub, ph); return [m.r, m.g, m.b].map((q, i) => Math.abs(t[i] - laub[i] * q)); })); // prettier-ignore
    const hAehre = ton(aehre, 0.625);
    const kern = o.kern || null; // die Wandlung des Kerns im Selbsttest — der Helfer liest die Datei selbst
    const kernLiest = !stammLib.fehlt(null, /vegFarbe\(P\.seedTan \|\| SAISON_GESETZ\.stroh\)/, { datei: "foundry-core.js", wandel: kern }) && !stammLib.fehlt(null, /seedTan: SAISON_GESETZ\.stroh/, { datei: "foundry-core.js", wandel: kern }); // prettier-ignore
    const stoffLiest = !stammLib.fehlt("_foundryTreeMaterial", /_saisonTon\(/, { wandel: o.stamm });
    pruef(
        "F8 die Wiese tönt nur ihr Grün",
        fehlerLaub < 1e-12 && Math.max(...hAehre) <= 1 && hAehre.every((q, i) => Math.abs(q - aehre[i]) < 1e-12) && kernLiest && stoffLiest, // prettier-ignore
        `Laub ×mul Fehler ${fehlerLaub.toExponential(1)} · Ähre Herbst ${hAehre.map((q) => q.toFixed(3)).join(",")} (Sommer ${aehre.map((q) => q.toFixed(3)).join(",")})` + (kernLiest ? "" : " · der Kern trägt die Ähre als Literal") + (stoffLiest ? "" : " · der Gras-Stoff tönt ohne `_saisonTon`") // prettier-ignore
    );
    // F9 DER HERBST JE ART (jahreslauf#2, phyto-core HERBST_GESETZ): jede Art des PHAENO_GESETZ trägt in der Mitte des Herbsts IHR
    // gebackenes Blatt (Sommer-Tönung und `leafCol` der Art, linear, wie der Bäcker) × ihre Tönung, und dessen CIELAB-Buntton h° liegt
    // in IHREM Band (die Birke wird nie rot, die Buche kupfer, die Erle wirft grün); die gelben Arten (h 80–100°) werden heller (L*
    // über ihrem Sommer-Blatt im Band `gelbHell`, Turk. J. Agric. Food Sci. Technol.
    // 2026: +12,5 … +13,9); keine zwei Arten tragen denselben Ton (ΔE*ab ≥ 10); die Tönung je Art ist die des Bestands + Gewicht ×
    // Versatz (`herbstImJahr`, die Zahl des Stoffs) über das ganze Jahr; der Sommer ist ×1; der Stoff (`_foundryTreeMaterial`) liest
    // das Gesetz über den Stoff-Wert der Art, `_tickSeason` fährt `uHerbst`, die Karte backt den Herbst ihrer Stufe. Täter vorher:
    // EIN Ton für jede Art (die Herbst-Stütze 0xb0702a, h 67,7°: Birke, Hasel, Erle, Eiche außer Band). → der Täter beim Namen
    const HG = o.herbstGesetz || PC.HERBST_GESETZ;
    const lab = (c) => { const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116); const X = (0.4124 * c[0] + 0.3576 * c[1] + 0.1805 * c[2]) / 0.95047, Y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], Z = (0.0193 * c[0] + 0.1192 * c[1] + 0.9505 * c[2]) / 1.08883; const L = 116 * f(Y) - 16, a = 500 * (f(X) - f(Y)), b = 200 * (f(Y) - f(Z)); return [L, a, b, ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360]; }; // prettier-ignore
    const mulArt = (ph, art) => (o.mulArt || ((p, a) => A.prototype._saisonMul.call(null, p, {}, a)))(ph, art);
    // DAS GEBACKENE BLATT DER ART (die Bänder gelten an ihm, nie am Ton allein): der Bäcker (foundry-core `_blattTint`) mischt die
    // Sommer-Tönung zum Akzent um den Wurf ×a (im Mittel a/2) und dann zu `leafCol` der Art (ihr Phänotyp `artPhaenotyp` über
    // dem Rezept, PRESETS) um s (Strauch) bzw. b — linear (vegFarbe); a, s, b und die Nadel sind EIN Gesetz (phyto-core LAUB_MISCHUNG,
    // `laubGebacken` das Mittel des Blatts): die Linse prüft, dass der Bäcker es liest (fehlt die Zeile: rot), und rechnet mit ihm.
    const kernText = (o.kern || ((t) => t))(require("fs").readFileSync(require("path").join(root, "foundry-core.js"), "utf8"));
    const bm = /_lm = _atl\.LAUB_MISCHUNG;[\s\S]*?\.lerp\(lc2, _blattTon\([^)]*\) \* _lm\.akzent\)\s*\.lerp\(vegFarbe\(P\.leafCol\), P\.kind === "shrub" \? _lm\.strauch : _lm\.art\)/.test(kernText) && kernText.split("vegFarbe(_lm.nadel).lerp(lc, _lm.nadelTi)").length === 3; // prettier-ignore
    const PRE = require("vm").runInContext("PRESETS", ctx);
    const blatt = (art) => {
        const r = PRE[HG.arten[art].rezept];
        const ph = r && PC.artPhaenotyp(r.s, r);
        if (!bm || !ph) return null;
        return PC.laubGebacken(ph, SG);
    };
    const herbstTon = (art) => { const m = mulArt(0.625, art), c = blatt(art); return c && [lab(c.map((q, i) => q * [m.r, m.g, m.b][i])), lab(c)]; }; // prettier-ignore
    const fehl = [];
    const tone = {};
    if (!bm) fehl.push("der Bäcker mischt Blatt oder Nadel nicht nach dem Gesetz (foundry-core `_blattTint` ohne phyto-core LAUB_MISCHUNG) — das Blatt der Linse misst nichts"); // prettier-ignore
    for (const art of REIHE) {
        const z = HG.arten[art];
        if (!z) { fehl.push(`${art} ohne Zeile des Herbsts`); continue; } // prettier-ignore
        const tt = herbstTon(art);
        if (!tt) { fehl.push(`${art}: kein gebackenes Blatt (Rezept ${z.rezept})`); continue; } // prettier-ignore
        const t = (tone[art] = tt[0]);
        if (!(t[3] >= z.band[0] && t[3] <= z.band[1])) fehl.push(`${art} h ${t[3].toFixed(1)}° außer [${z.band}]`);
        const gelb = z.band[0] >= 80 && z.band[1] <= 100;
        const dL = t[0] - tt[1][0];
        if (gelb && !(dL >= HG.gelbHell[0] && dL <= HG.gelbHell[1])) fehl.push(`${art} L* +${dL.toFixed(1)} außer [${HG.gelbHell}]`); // prettier-ignore
        const s = mulArt(0.375, art);
        if (Math.abs(s.r - 1) + Math.abs(s.g - 1) + Math.abs(s.b - 1) > 1e-12) fehl.push(`${art} im Sommer nicht ×1`);
        for (let i = 0; i < 52; i++) {
            const ph = i / 52, m = mulArt(ph, art), b0 = WELT(ph), w = A._herbstGewicht(ph), v = (o.versatz || PC.herbstVersatz)(art, SG); // prettier-ignore
            const st = [b0.r, b0.g, b0.b].map((q, k) => Math.min(SG.mulMax, Math.max(SG.mulMin, PC.herbstImJahr(PC.WIND_ZAHLEN, q, w, v[k])))); // prettier-ignore
            if (Math.abs(st[0] - m.r) + Math.abs(st[1] - m.g) + Math.abs(st[2] - m.b) > 1e-9) { fehl.push(`${art} Woche ${i}: der Stoff (Bestand + Gewicht × Versatz) ≠ die CPU`); break; } // prettier-ignore
        }
    }
    const arten9 = Object.keys(tone);
    for (let i = 0; i < arten9.length; i++)
        for (let j = i + 1; j < arten9.length; j++) {
            const [p, q] = [tone[arten9[i]], tone[arten9[j]]];
            const dE = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
            if (dE < 10) fehl.push(`${arten9[i]} und ${arten9[j]} tragen denselben Herbst (ΔE ${dE.toFixed(1)})`);
        }
    const stoffHerbst = !stammLib.fehlt("_foundryTreeMaterial", /herbstImJahr\([\s\S]*userData\.herbstArt/, { wandel: o.stamm }) && !stammLib.fehlt("_foundryTreeMaterial", /herbstVersatz\(jahrArt/, { wandel: o.stamm }) && !stammLib.fehlt("_tickSeason", /uHerbst\.value = AnazhRealm\._herbstGewicht\(/, { wandel: o.stamm }) && !stammLib.fehlt("_karteWeltBacken", /su && su\.uHerbst\b/, { wandel: o.stamm }); // prettier-ignore
    if (!stoffHerbst) fehl.push("der Stoff, der Takt oder der Bake der Karte liest den Herbst der Art nicht");
    pruef("F9 der Herbst je Art", fehl.length === 0, fehl.length ? fehl.join(" · ") : arten9.map((a) => `${a} h ${tone[a][3].toFixed(1)}° L* ${tone[a][0].toFixed(1)}`).join(" · ")); // prettier-ignore
    // F10 DER HERBST JE ART IN DER FERNE (jahreslauf#2): jede Wald-Art der Ferne (`_fernJahrArten`, die fünf des Fern-Fadens) tönt
    // als reiner Bestand im Dach (phyto-core `kroneJahrTeile` → `kroneImJahr`, die Zahlen von Ring, Boden und Feld) und in der
    // Kamm-Krone (`_kroneImJahrJe`) in JEDER Woche dieselbe Zahl wie die Krone mit der Tönung IHRER Art (`_saisonMul` mit Art), ihr
    // Herbst-Ton (Laub der Ferne × Tönung) liegt in ihrem Band; die Leser tragen den Herbst (Faden, Ring-Stoff, Karte, Feld). Täter
    // vorher: das Dach tönte jede Art mit dem Bestand (Eiche fern h 109,8° statt 72–90°). Dazu ΔE*ab nah↔fern am Übergang je Art
    // (das gebackene Blatt × Tönung gegen das Laub der Ferne × ihre Tönung): der Herbst-Sprung höchstens der des Sommers + JND.
    const Z = PC.WIND_ZAHLEN, holz = PC.KRONE_JAHR.holz, Wf = Object.assign(Object.create(A.prototype), { state: { seasonPhase: 0.625 } }); // prettier-ignore
    const FJ = (o.fernArten || ((w) => A.prototype._fernJahrArten.call(w)))(Wf);
    const FL = (o.fernLaub || ((w) => A.prototype._fernLaubLinear.call(w)))(Wf);
    const FUENF = ["baum_kiefer", "baum_tanne", "baum_eiche", "baum_birke", "baum_erle"];
    const Sh = PC.herbstStuetze(SG);
    const kS = A.FERN_FARBE.kronenSchatten;
    const f10 = [], f10d = [];
    const dE = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    const JND = 2.3; // die Schwelle der Wahrnehmung ΔE*ab (Mahy et al. 1994, Color Res. Appl. 19(2): Radius 2,3) — der Herbst legt keinen sichtbaren Sprung auf den des Sommers
    const KL = (o.kammLaub || ((w, a) => A.prototype._kammKroneLaub.call(w, a)))(Wf, FUENF);
    for (let i = 0; i < 5; i++) {
        const art = FUENF[i];
        if (!FJ.wirft[i] || !HG.arten[art]) continue;
        const g = FUENF.map((_, q) => (q === i ? 1 : 0));
        const T = (o.jahrTeile || PC.kroneJahrTeile)(g, FL, FJ, kS, new Float64Array(PC.KRONE_JAHR.teile));
        const K = [0, 1, 2].map((c) => FL[i][c] * kS);
        const fern = (ph, p, mitRinde) => { const S = WELT(ph), w = A._herbstGewicht(ph); return [S.r, S.g, S.b].map((s, c) => PC.kroneImJahr(Z, p, s, K[c], T[c], T[3], mitRinde ? T[4 + c] : 0, T[7 + c], w, Sh[c]).farbe); }; // prettier-ignore
        const soll = (ph, p, mitRinde) => { const S = mulArt(ph, art); return [S.r, S.g, S.b].map((s, c) => K[c] + T[c] * (p * s - 1) + (mitRinde ? T[4 + c] * (1 - p) * holz : 0)); }; // prettier-ignore
        let wo = -1;
        for (let k = 0; k < 52 && wo < 0; k++) {
            const ph = k / 52, p = praes.call(Wj, ph, {}).x, a = fern(ph, p, true), b = soll(ph, p, true); // prettier-ignore
            if (a.some((q, c) => Math.abs(q - b[c]) > 1e-9 * Math.max(1, Math.abs(b[c])))) wo = k;
        }
        if (wo >= 0) f10.push(`${art}: das Dach tönt in Woche ${wo} nicht im Herbst seiner Art`);
        const kj = A.prototype._kroneImJahrJe.call(Wf, KL, Object.assign(WELT(0.625), { p: 1, w: A._herbstGewicht(0.625) }))[i];
        const ks = soll(0.625, 1, false);
        if (kj.slice(0, 3).some((q, c) => Math.abs(q - ks[c]) > 1e-9)) f10.push(`${art}: die Kamm-Krone tönt nicht im Herbst ihrer Art`); // prettier-ignore
        const tf = lab(fern(0.625, 1, false)), z = HG.arten[art];
        if (!(tf[3] >= z.band[0] && tf[3] <= z.band[1])) f10.push(`${art} fern h ${tf[3].toFixed(1)}° außer [${z.band}]`);
        const bl = blatt(art);
        if (bl) {
            const m = mulArt(0.625, art), nah = lab(bl.map((q, c) => q * [m.r, m.g, m.b][c] * kS));
            const [dH, dS] = [dE(nah, tf), dE(lab(bl.map((q) => q * kS)), lab(K))];
            if (dH > dS + JND) f10.push(`${art}: der Sprung nah→fern im Herbst ΔE ${dH.toFixed(1)} > Sommer ${dS.toFixed(1)} + ${JND}`);
            f10d.push(`${art} fern h ${tf[3].toFixed(1)}° nah ${nah[3].toFixed(1)}° ΔE ${dH.toFixed(1)} (Sommer ${dS.toFixed(1)})`); // prettier-ignore
        }
    }
    // DER SOMMER DER FERNE IST DER DER NÄHE (erleben.bild.ferne#1): je Wald-Art der Ferne das Laub des Fern-Fadens (`_fernLaubLinear`)
    // und der Kamm-Krone (`_kammKroneLaub`) gegen das gebackene Blatt der Nähe (`laubGebacken`, das Gesetz, das der Bäcker liest), beide
    // × die Selbstbeschattung: ΔE*ab ≤ JND. Täter vorher: die Ferne trug `leafCol` roh — Erle 9,9, Birke 2,2, Eiche 1,7.
    const f10s = [];
    for (let i = 0; i < 5; i++) {
        const a = Wf._phytoArt(FUENF[i]), ph = a && PC.artPhaenotyp(a.rec.s, a.rec); // prettier-ignore
        if (!ph) { f10.push(`${FUENF[i]}: kein Phänotyp`); continue; } // prettier-ignore
        const nah = lab(PC.laubGebacken(ph, SG).map((q) => q * kS));
        const [dF, dK] = [dE(nah, lab(FL[i].map((q) => q * kS))), dE(nah, lab(KL.laub[i]))];
        if (dF > JND || dK > JND) f10.push(`${FUENF[i]}: im Sommer fern ΔE ${dF.toFixed(1)} (Kamm ${dK.toFixed(1)}) neben dem Blatt nah > ${JND}`); // prettier-ignore
        f10s.push(`${FUENF[i].slice(5)} ${dF.toFixed(1)}`);
    }
    f10d.push(`Sommer nah↔fern ΔE ${f10s.join(" · ")}`);
    const stammLiest = !stammLib.fehlt("_fernKroneNahMisch", /herbst,\s*su\.uHerbst,/, { wandel: o.stamm }) && !stammLib.fehlt("_fernRingSchreibe", /aHerbst\.setXYZ\(li, j\[7\], j\[8\], j\[9\]\)/, { wandel: o.stamm }) && !stammLib.fehlt("_fernKroneNahTakt", /k\.herbst\.set\(antwort\.herbst\)/, { wandel: o.stamm }) && !stammLib.fehlt("_feldPassMal", /herbst,\s*augeY/, { wandel: o.stamm }); // prettier-ignore
    // (erst der Stamm, dann der Faden: der Helfer merkt EINEN Text)
    const fernLiest = !stammLib.fehlt(null, /core\.kroneJahrTeile\(w, L, J, S, jahr\)/, { datei: "voxel-worker.js", wandel: o.worker }) && !stammLib.fehlt(null, /tj\[7 \+ c\], msg\.herbst, Sh\[c\]/, { datei: "voxel-worker.js", wandel: o.worker }) && !stammLib.fehlt(null, /herbst\[o\] = sRGB\(tj\[7\]\)/, { datei: "voxel-worker.js", wandel: o.worker }); // prettier-ignore
    if (!fernLiest) f10.push("der Fern-Faden trägt den Herbst der Art nicht (Teile, Feld oder Karte)");
    if (!stammLiest) f10.push("Ring-Stoff, Ring, Karte oder Feld lesen den Herbst der Art nicht");
    pruef("F10 der Herbst je Art in der Ferne", f10.length === 0, (f10.length ? f10.join(" · ") + " | " : "") + f10d.join(" · ")); // prettier-ignore
    // F11 DIE FOLGE DER WIESE (jahreslauf#3): die Blüte einer Art ohne Zeile ist ein Ereignis der Wärme — die Deckung über das Jahr
    // (halbe Wochen) beginnt am Vollfrühling (DWD 1991–2020 Apfelblüte Tag 116 ≈ GTS 395 K, Band 300–500 K), gipfelt im Frühsommer
    // (Holunder Tag 147, Band 550–1000 K), schweigt vor dem Vegetationsbeginn (GTS 200 K) und ab der Mitte des Herbstes; der Nerv
    // `_bluehFolgeHaelt` feuert auf der provozierten Blüte; der Stoff liest dasselbe Gesetz je Instanz, die lineare Stütze `bl` ist tot.
    // Täter vorher: `bl` 0,85/0,12/0/0 — die halbe Blüte Woche 9 nach der Wintermitte (GTS ≈ 20 K), im Juli noch 0,12.
    const Ww = Object.assign(Object.create(A.prototype), { state: { seasonPhase: 0.375 } });
    const wmelde = [];
    Ww._bruchMelden = (m) => wmelde.push(m);
    const wring = (v) => ((v % 1) + 1) % 1;
    const wkurve = [];
    for (let k = 0; k < 104; k++) {
        const ph = wring(0.875 + k / 104);
        wkurve.push({ k, g: Ww._laubJahr(ph).g, y: praes.call(Ww, ph, {}, "wiese_ohne_zeile").y, ph });
    }
    const f11 = [];
    const wan = wkurve.find((q) => q.y >= 0.05);
    const wgipfel = wkurve.reduce((m, q) => (q.y > m.y ? q : m), wkurve[0]);
    const wfrueh = wkurve.filter((q) => q.g < 200 && q.y > 0.005);
    const wspaet = wkurve.filter((q) => wring(q.ph - 0.625) < 0.25 && q.y > 0.005);
    if (!wan || wan.g < 300 || wan.g > 500) f11.push(`Beginn bei GTS ${wan ? wan.g.toFixed(0) : "–"} K außer [300, 500]`);
    if (wgipfel.g < 550 || wgipfel.g > 1000) f11.push(`Gipfel bei GTS ${wgipfel.g.toFixed(0)} K außer [550, 1000]`);
    if (wfrueh.length) f11.push(`${wfrueh.length} halbe Wochen blühen vor GTS 200`);
    if (wspaet.length) f11.push(`${wspaet.length} halbe Wochen blühen nach der Mitte des Herbstes`);
    if (wmelde.length) f11.push(`der Nerv feuerte im Lauf: ${wmelde[0]}`);
    const wnerv = [A._bluehFolgeHaelt(100, 0.3), A._bluehFolgeHaelt(400, 0.3), A._bluehFolgeHaelt(600, 0.9)];
    if (!wnerv[0] || wnerv[1] || !wnerv[2]) f11.push(`der Nerv: früh ${!!wnerv[0]} · im Band ${!!wnerv[1]} · über voll ${!!wnerv[2]}`);
    if (SG.stuetzen.some((s) => "bl" in s)) f11.push("die lineare Stütze bl lebt im SAISON_GESETZ");
    if (stammLib.fehlt("_jahrLage", /bluehImJahr\(A, J\.x, -1, wiese\)/, { wandel: o.stamm })) f11.push("der Stoff liest die Folge der Wiese nicht (`_jahrLage`)"); // prettier-ignore
    const wtag = (q) => Math.round(wring(q.ph - 0.875) * 365 - 10);
    const wwo = (q) => `Tag ${wtag(q)} GTS ${q.g.toFixed(0)} y ${q.y.toFixed(3)}`;
    const wsieben = [0.125, 0.375, 0.5, 0.625].map((p) => wkurve[Math.round(wring(p - 0.875) * 104) % 104]).map(wwo).join(" · ");
    pruef("F11 die Folge der Wiese", f11.length === 0, (f11.length ? f11.join(" · ") + " | " : "") + `Beginn ${wan ? wwo(wan) : "–"} · Gipfel ${wwo(wgipfel)} · ${wsieben}`); // prettier-ignore
    return aus;
}
const WELT = (ph) => A.prototype._saisonMul.call(null, ph, {});

const { errs, check } = require("./lib/welt-boot.cjs").pruefer();
if (SELBSTTEST) {
    console.log("=== SAISON-FARBE — SELBST-TEST ===");
    const roh = (o, wer) => pruefe(Object.assign({ welt: WELT }, o)).find((g) => g[0].startsWith(wer))[1] === false;
    check("Selbst-Test 1: ohne Phasen-Versatz → F1 rot", roh({ welt: (ph) => WELT(ph + 0.125) }, "F1"));
    check("Selbst-Test 2: eigenes Gesetz → F0 rot", roh({ welt: (ph) => (ph === 0.625 ? { r: 1.2, g: 0.9, b: 0.7 } : WELT(ph)) }, "F0"));
    check(
        "Selbst-Test 3: Paletten-Kopie → F2a rot",
        // ankerfrei (huelle8 8.12.: die Saison-Tönung der Shell fiel mit dem Labor-Wald, die Absenz F2a bleibt)
        roh({ shell: (t) => t + "\nconst seq = [{ ti: 0x6a9a3e }];\n" }, "F2a")
    );
    check("Selbst-Test 5: ohne Leser → F3 rot", roh({ mul: () => null }, "F3"));
    // die Brüche des Befunds (w21): der Takt bestellt nie, die Karte backt Sommer, Ferne und Kamm tragen nur Farbe
    check("Selbst-Test 6: Takt bestellt nie → F3 rot", roh({ takt() {} }, "F3"));
    check("Selbst-Test 7: Karte backt Sommer → F4 rot", roh({ karteJahr: () => ({ praesenz: { x: 1 } }) }, "F4"));
    check("Selbst-Test 8: Ferne ohne Präsenz → F5 rot", roh({ krone: (Z, p, S, K) => ({ farbe: K, deckung: 1 }) }, "F5"));
    check("Selbst-Test 9: Kamm färbt nur → F5 rot", roh({ kamm() {} }, "F5"));
    // die Brüche des Befunds (w26): das Gesetz und die Ferne stauchen nur y (das Labor liest das Gesetz über WIND_GLSL, `halmJahrGlsl`)
    check("Selbst-Test 10: Gesetz → F6 rot", roh({ halm: (Z, h, x, y, z) => ({ x, y: y * h, z }) }, "F6"));
    check("Selbst-Test 11: Ferne → F6 rot", roh({ stamm: (s) => s.replace("jahr = this._halmImJahr(T,", "jahr = (") }, "F6"));
    // der Täter von jahreslauf#2: EINE Kurve für jede Art (die Art fällt), der Stoff liest die Präsenz ohne Art
    check("Selbst-Test 12: eine Kurve für jede Art → F7 rot", roh({ praesenz(ph, out) { return A.prototype._saisonPraesenz.call(this, ph, out); } }, "F7")); // prettier-ignore
    check("Selbst-Test 13: Stoff ohne Art → F7 rot", roh({ stamm: (s) => s.replace('this._stoffWert(T, "userData.jahrArt", "vec2")', "T.vec2(376, -1)") }, "F7")); // prettier-ignore
    // der Täter der glühenden Wiese (himmel-buch-1): jede Gras-Ecke × mul, der Stoff ohne das Gesetz, die Ähre als Literal im Kern
    check("Selbst-Test 14: jede Ecke × mul → F8 rot", roh({ ton: (Z, c, m) => c.map((q, i) => Z.mul(q, m[i])) }, "F8"));
    check("Selbst-Test 15: Stoff ohne Gesetz → F8 rot", roh({ stamm: (s) => s.replace("AnazhRealm._saisonTon(", "AnazhRealm._saisonTonAlt(") }, "F8")); // prettier-ignore
    check("Selbst-Test 16: Ähre als Literal → F8 rot", roh({ kern: (t) => t.replace("P.seedTan || SAISON_GESETZ.stroh", "P.seedTan || 0xc8b27a") }, "F8")); // prettier-ignore
    // der Täter von jahreslauf#2 (Herbst): EIN Ton für jede Art, der Stoff tönt ohne die Art, die Karte backt ohne ihren Herbst
    check("Selbst-Test 17: ein Herbst für jede Art → F9 rot", roh({ mulArt: (ph) => WELT(ph) }, "F9"));
    check("Selbst-Test 18: Stoff ohne Herbst der Art → F9 rot", roh({ stamm: (s) => s.replace(".herbstImJahr(", ".herbstImJahrAlt(") }, "F9")); // prettier-ignore
    check("Selbst-Test 19: Karte ohne Herbst → F9 rot", roh({ stamm: (s) => s.replace("su && su.uHerbst,", "su && su.uHerbstAlt,") }, "F9")); // prettier-ignore
    // der Täter am Blatt (05.12.): die Tönung der Art als Roh-Quotient (ton ÷ bau, die Rechnung der Stütze) — am gebackenen Blatt
    // stand die Eiche bei h 113°, die Buche bei 103°; und der Bäcker ohne die Mischung, die die Linse liest
    const PC0 = ctx.__phytoCore, SG0 = ctx.SAISON_GESETZ, k8 = (h, s) => ((h >> s) & 255) / 255;
    const rohV = (art, SG) => [16, 8, 0].map((s) => (k8(PC0.HERBST_GESETZ.arten[art].ton, s) - k8(SG.stuetzen[2].ti, s)) / k8(SG.bau, s)); // prettier-ignore
    const rohQ = (ph, art) => { const m = WELT(ph), w = A._herbstGewicht(ph), v = rohV(art, SG0), c = (q, i) => Math.min(SG0.mulMax, Math.max(SG0.mulMin, q + w * v[i])); return { r: c(m.r, 0), g: c(m.g, 1), b: c(m.b, 2) }; }; // prettier-ignore
    check("Selbst-Test 20: Ton der Art roh ÷ bau → F9 rot", roh({ mulArt: rohQ, versatz: rohV }, "F9"));
    check("Selbst-Test 21: Bäcker ohne die Mischung der Art → F9 rot", roh({ kern: (t) => t.replace('.lerp(vegFarbe(P.leafCol), P.kind === "shrub" ? _lm.strauch : _lm.art)', ".lerp(vegFarbe(P.leafCol), 0.45)") }, "F9")); // prettier-ignore
    // der Täter von jahreslauf#3: die Wiese blüht linear zwischen den Stützen (bl 0,85 · 0,12 · 0 · 0), der Stoff ohne die Folge
    const blAlt = [0.85, 0.12, 0, 0];
    const linear = function (ph, out) { const L = A._saisonLage(ph), i = L.SG.stuetzen.indexOf(L.a), j = L.SG.stuetzen.indexOf(L.b); out.y = blAlt[i] + (blAlt[j] - blAlt[i]) * L.k; out.x = 1; return out; }; // prettier-ignore
    check("Selbst-Test 28: die Wiese blüht linear (bl) → F11 rot", roh({ praesenz: linear }, "F11"));
    check("Selbst-Test 29: Stoff ohne die Folge → F11 rot", roh({ stamm: (s) => s.replace("P.bluehImJahr(A, J.x, -1, wiese)", "P.bluehImJahr(A, J.x, art.y)") }, "F11")); // prettier-ignore
    // der Täter der Ferne (jahreslauf#2): das Dach tönt jede Art mit dem Bestand (der Herbst der Art fehlt im Jahr der Arten), der
    // Faden rechnet die Teile ohne die Art, der Ring-Stoff, das Feld oder die Karte lesen den Herbst nicht, die Kamm-Krone tönt den Bestand
    const ohneArt = (J) => Object.assign({}, J, { herbst: J.herbst.map(() => J.stuetze.slice()) });
    check("Selbst-Test 22: Ferne ohne Art-Versatz → F10 rot", roh({ fernArten: (w) => ohneArt(A.prototype._fernJahrArten.call(w)) }, "F10")); // prettier-ignore
    check("Selbst-Test 23: Teile ohne Herbst → F10 rot", roh({ jahrTeile: (g, L, J, s, out) => PC0.kroneJahrTeile(g, L, ohneArt(J), s, out) }, "F10")); // prettier-ignore
    check("Selbst-Test 24: Feld ohne Herbst → F10 rot", roh({ worker: (t) => t.replace("tj[7 + c], msg.herbst, Sh[c]", "tj[c] * Sh[c], 0, Sh[c]") }, "F10")); // prettier-ignore
    check("Selbst-Test 25: Ring-Stoff ohne Herbst → F10 rot", roh({ stamm: (s) => s.replace(/herbst,(\s*)su\.uHerbst,/,"laub.rgb,$1su.uHerbst,") }, "F10")); // prettier-ignore
    // der Täter des Sommers der Ferne (ferne#1): der Fern-Faden trägt `leafCol` roh, nie das gebackene Blatt
    const rohLaub = (w) => ["baum_kiefer", "baum_tanne", "baum_eiche", "baum_birke", "baum_erle"].map((sp) => { const a = w._phytoArt(sp), d = PC0.artPhaenotyp(a.rec.s, a.rec); return [16, 8, 0].map((s) => { const v = ((d.leafCol >> s) & 255) / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); }); // prettier-ignore
    check("Selbst-Test 27: Ferne mit leafCol roh → F10 rot", roh({ fernLaub: rohLaub }, "F10"));
    check("Selbst-Test 26: Kamm ohne Art-Versatz → F10 rot", roh({ kammLaub: (w, a) => ohneArt(A.prototype._kammKroneLaub.call(w, a)) }, "F10")); // prettier-ignore
    selbsttestEnde(errs, "die Jahres-Linse feuert.");
    process.exit(0);
}
console.log("=== DAS JAHR DER WELT ===");
for (const [n, ok, d] of pruefe({ welt: WELT })) check(n, ok, d);
wandEnde(errs, "das Jahr der Welt ist das des Studios.");
