// AnazhRealm — foundry-core.js: DER STUDIO-GENERATOR-KERN (DAS NEUE KLEID, P2 Kern-Split).
// Klassisches Script (KEINE IIFE) — die Top-Level-Symbole bleiben global, geladen VOR
// worlds/terrain/phytogenesis.js (Shell) + im Foundry-Worker (importScripts) VOR phytogenesis.
// DER KERN REIST HEISS (giesserei1 9.12., Klasse „ein Kern reist nur kalt“): am Kopf steht nur, was ein zweites Laden neu
// bindet — `function` und `var`, nie `const` · `let` · `class` (ECMA-262 2015 §15.1.8 GlobalDeclarationInstantiation: eine
// lexikalische Neu-Deklaration wirft SyntaxError, 0 erlaubt; Erlang/OTP Code Loading: 2 Fassungen je Modul, gerufen über den
// Namen des Moduls). Was ein ANDERES Buch liest, liest es aus dem Namensraum `__terrainCore` (unten), nie am nackten Namen;
// die Probe der Kerne (scripts/lib/kern-heiss.cjs) hält es im Schub. Bis hier trug der Kopf 22 `const`, und jede Änderung an
// Pflanzen, Luft oder Gießerei lud die Welt kalt (zug1 b918ede2, FUND a0ec1d0787); jetzt tauscht er heiß wie jeder andere Kern.
// Verschoben (nicht kopiert) aus phytogenesis.js via scripts/move-to-foundry-core.cjs; die
// Wuchs-/Asset-Mathematik lebt hier, phytogenesis.js ist die Display-/Welt-/UI-Shell + der
// GL-Bäcker. THREE/__phytoCore sind zur Laufzeit global (Ladereihenfolge; das Verschmelzen ist phyto-core, kein Addon).

// DER STROM (Welle SAMEN): mulberry32 lebt EINMAL — im Samen-Kern (samen-core.js `__samenCore`, die erste Zeile des
// Manifests), gelesen je Ruf am globalen Namen (die Lese-Spur der Platte sieht ihn). Der globale Name bleibt den Lesern dieses
// klassischen Skripts (foundry-bruecke.js, worlds/terrain/phytogenesis.js); fehlt der Samen-Kern, bricht der Ruf beim Namen.
function mulberry32(a) {
    const S = self.__samenCore;
    if (!S) throw new Error("foundry-core: der Samen-Kern fehlt (samen-core.js lädt vor jedem Kern)");
    return S.mulberry32(a);
}

// DER STROM EINES SAMENS (samen-core `samenStromRoh`, das LCG der Welt) ab einem fertigen uint32-Start — derselbe Bruch beim Namen.
function samenRoh(s) {
    const S = self.__samenCore;
    if (!S) throw new Error("foundry-core: der Samen-Kern fehlt (samen-core.js lädt vor jedem Kern)");
    return S.samenStromRoh(s);
}

// DER ORTS-ZUFALL und die Ströme mit eigener Alt-Formel (samen-core `samenOrt.<art>`, `haarStrom`) — der Kern würfelt nichts selbst
// (einheit5: Totholz, Locke, Ton-Start, Stummel, Blatt-Ton und die Strähnen zogen byte-gleich in den Samen-Kern); derselbe Bruch beim Namen.
function samenKern() {
    const S = self.__samenCore;
    if (!S) throw new Error("foundry-core: der Samen-Kern fehlt (samen-core.js lädt vor jedem Kern)");
    return S;
}

function nearestFib(x) {
    let best = FIB[0],
        bd = 1e9;
    for (const f of FIB) {
        const d = Math.abs(f - x);
        if (d < bd) {
            bd = d;
            best = f;
        }
    }
    return best;
}

function vrot(vec, axis, ang) {
    const k = vnorm(axis),
        c = Math.cos(ang),
        s = Math.sin(ang),
        d = vdot(k, vec);
    const cr = vcross(k, vec);
    return [
        vec[0] * c + cr[0] * s + k[0] * d * (1 - c),
        vec[1] * c + cr[1] * s + k[1] * d * (1 - c),
        vec[2] * c + cr[2] * s + k[2] * d * (1 - c),
    ];
}

function perp(d) {
    const a = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    return vnorm(vcross(d, a));
}

function fbm3(p, oct, lac, gain, off) {
    let f = 1,
        a = 0.5,
        sum = 0,
        nrm = 0;
    for (let i = 0; i < oct; i++) {
        sum += a * simplex3(p[0] * f + off, p[1] * f + off * 1.7, p[2] * f + off * 2.3);
        nrm += a;
        a *= gain;
        f *= lac;
    }
    return sum / nrm;
}

var WIND = {
    uTime: { value: 0 },
    uWindStrength: { value: 0.0 },
    uWindDir: { value: new THREE.Vector3(1, 0, 0.35).normalize() },
    uGust: { value: 1.0 },
    // der Baum der Einzel-Ansicht (K19): Vorlagen-Höhe · Schlankheit δ · Welt-Skala — der Bestand trägt sie je Klon (aWindB)
    uWindBaum: { value: new THREE.Vector3(1, 0, 1) },
};

var SEASON = {
    uLeafPresence: { value: 1.0 },
    uBloom: { value: 1.0 },
    uSeasonMul: { value: new THREE.Color(1, 1, 1) },
    uHalm: { value: 1.0 }, // die Gestalt des Halms im Jahr (SAISON_GESETZ `ha`)
};

// DIE BODEN-PALETTE des Terrain-Studios — die EINE Boden-Farbe von Labor UND Welt. Jeder Wert ist eine
// sRGB-ABSICHT (FARB-GESETZ): der Leser dekodiert linear (die Welt in `AnazhRealm.BODEN_FARBE`, das Labor
// ueber THREE.Color). Lineare Albedo Y in Klammern, gegen die gemessene Natur:
//   lit      Waldboden = Laubstreu/Humus unter dem Kronendach (0,11; Laubstreu 0,08-0,15) — bis 05.10. ein
//            dunkles Moos-Gruen 0x2c3621 (0,033): der Studio-Waldkern lag schwarz, die Welt trug ihn nie
//   mead     Wiesen-Grund (0,11) · dirt Pfad-Erde (0,07) · rock Fels, warm-grau (0,13) · wet nasser Grund (0,045)
//   sand     Strand (0,48)
// Die Welt-Klassen, die das Labor nicht kennt (das Labor ignoriert sie, must-ignore):
//   schnee   Neuschnee auf der Prominenz (0,86) · basalt Glut-Gestein, die Glut traegt das Emissiv (0,04)
//   magie    der Magie-AKZENT (Flecken in Magie-Regionen, nie Grundfarbe) (0,15)
//   sediment der Seegrund unter Wasser, Schlick (0,15) · flechte die Flechten-Patina auf feuchtem Stein (0,19)
//   wueste   der kahle Grund des heißen, trockenen Orts, Ocker-Sand (0,40; Wüsten-Albedo 0,35-0,45) — die Reise liest ihn
//            (gelaende-core `kahlGrund`); die Wiesen-Wache (g − (r+b)/2) liest ihn als nicht-grün (−0,026), anders als den
//            Strand-Sand (+0,040): auf ihm steht kein Halm
//   eis      das blanke Eis des Sees ohne Schnee (0,255): im Band des gemessenen Seeeises (Bolsenga 1969, Große Seen: klares
//            Eis 0,10, Schnee-Eis 0,46) — der Körper des tragenden Eises, wo das Gesetz des Schnees (`schnee` am Versatz der
//            Welt) keine Decke hält; die Decke selbst ist `schnee` (stamm `_wasserBlick`)
var PORTAL_GROUND = {
    lit: 0x735a3c,
    mead: 0x55632f,
    dirt: 0x5c4a33,
    rock: 0x6b6258,
    wet: 0x33402a,
    sand: 0xc9b791,
    schnee: 0xebedff,
    basalt: 0x523026,
    magie: 0x7a58b8,
    sediment: 0x7a6a52,
    flechte: 0x6b8057,
    // die Asche eines Brands (stoffe.K2#2, der Boden-Stoff der Welt): verkohlte Halme und Streu, linear Y 0,052 (verbrannte
    // Wiese 0,04–0,08, Jin & Roy 2005)
    asche: 0x45403a,
    wueste: 0xd0a26a,
    // die erstarrte Lava (stoffe.K3-2, die Kruste im Boden-Stoff der Welt): Basaltglas der Pahoehoe-Kruste, fast neutral,
    // linear Y 0,055 (frische Basalt-Ströme 0,05–0,08) — `basalt` oben ist das Glut-Gestein des Felds (rotbraun, Y 0,04)
    kruste: 0x45423f,
    eis: 0x7f8c96,
};

var PORTAL_SKY = {
    top: 0x6a9ed0, // Mittags-Himmel-Top (weiches Dunst-Blau)
    sun: 0xfff2d9, // Mittags-Sonnenfarbe (warm, = uSunCol (1,0.95,0.85))
};

// W9 — DAS HIMMEL-GESETZ: das Wolken-Feld des Terrain-Studios als ZAHLEN.
// EINE Quelle, zwei Leser: das Studio-GLSL (phytogenesis) injiziert sie in
// seinen Shader-Text, der Welt-Dome (createGalaxySkybox, TSL) liest sie beim
// Bau. Deck-Technik ist Leser-Sache (GLSL vs TSL), die VERTEILUNG ist Gesetz.
// var (nicht const): reist als globalThis.HIMMEL_GESETZ zum Stamm-Leser.
// prettier-ignore
var HIMMEL_GESETZ = {
    projY: 0.16,               // Himmelsebenen-Projektion sp = dir.xz/(dir.y+projY)
    s1: 1.6, s2: 3.7,          // die zwei Feld-Abtastungen (grob/fein)
    drift: [0.02, 0.014],      // Drift dr = uTime*(x,y); Feld 2 läuft -drift*drift2
    drift2: 1.6,
    dens: [0.54, 0.42, 0.8, 0.3], // smoothstep(a-cov*b, c-cov*d, n*mixN0+n2*mixN1)
    mixN: [0.7, 0.3],
    hor: [0.015, 0.2],         // Wolken klingen zum Horizont aus
    litGrau: [0.62, 0.65, 0.71],  // grau → sonnenbeschienen: mix(grau, sun*k0+k1, sa*litSa)
    litSonne: [1.15, 0.15], litSa: 0.65,
    bedeckt: [0.34, 0.36, 0.42], bedecktK: 0.55, // bedeckt → dunkler/grauer
    edge: [0.5, 0.4, 0.6],     // weiche Ränder: smoothstep(0,e0,n2)*e1+e2
    deck: 0.92,                // finaler Misch-Anteil
    fbm: { okt: 5, lac: 2.03, off: 1.7 }, // Value-Noise-fbm der Vorlage
    grad: { up: 0.55, dn: 0.5, hazeY: 2.2 }, // Vertikal-Gradient (pow-Kurven + Haze-Fenster)
};

// W10 — DAS WASSER-OBERFLÄCHEN-GESETZ: der Teich/Bach/Meer-Look des Terrain-
// Studios als ZAHLEN. EINE Quelle, zwei Leser: das Studio-GLSL (mkWaterMat +
// Unterwasser-Nebel) injiziert ALLE Zeilen, das Welt-Hydro-Material (TSL)
// liest die adoptierte Teilmenge (Beer-Lambert-Farben · Schlick-Fresnel ·
// Himmel-Spiegelung · Licht-Schattierung · Sonnen-Spec · Schaum-Farbe); die
// auditierten Welt-Systeme (Tiefenpuffer-Ufer · Schaum-Verschmelzen · Alpha-
// Kante, V18.14–.374) bleiben Welt-Sache. Die Spiegel-TEXTUR bleibt Studio-
// Sache (Perf-Entscheid: die Welt spiegelt den Himmel über Fresnel, keine
// Planar-RT — ultraguss-plan U8).
// prettier-ignore
var WASSER_GESETZ = {
    wK: [6.5, 2.0, 1.2],       // Beer-Lambert-Absorption
    flach: 0.13, tief: 0.85,   // shallowC=exp(-wK*flach), deepC=exp(-wK*tief)
    wellen: { k0: 0.17, a0: 1.5, om0: 0.55, L: 2.2, g: 0.6, disp: 1.4832, ky: 1.13, omy: 0.9, okt: 4, adv: 1.2 },
    amp: [0.16, 0.4], wind: [0.7, 0.9], // Normal-Amplitude: mix(a0,a1,depth)*(w0+w1*wind)
    fresnel: [0.02, 0.98, 5.0],         // Schlick: f0 + f1*(1-ndv)^f2
    spiegel: { dim: 0.68, verzerr: 0.13 }, // Himmel-Fallback mix(sky, sky*dim, upY); UV-Verzerrung
    licht: [0.86, 0.18, 0.08],          // outc *= (l0 + l1*diff + l2*whgt)
    spec: [120.0, 1.35],                // Sonnen-Glitzer pow(...,s0)*s1
    alpha: [0.55, 0.95, 0.32, 0.06],    // mix(a0,a1,depth)+fres*a2; Auslauf smoothstep(0,a3,depth)
    schaum: { ufer: 0.26, kammA: 1.8, kammB: 2.7, sinF: 4.0, sinT: 2.8, kamm: 0.6, max: 0.85, farbe: [0.93, 0.96, 0.98], deck: 0.95,
        // w28-wasser-sicht (rein additiv) — DIE WEISSKAPPE: der Anteil der See, den brechende Kaemme decken, folgt dem Wind in 10 m
        // Hoehe (U, m/s): W = monahan[0] * U^monahan[1] (Monahan & O'Muircheartaigh 1980; U 5 m/s 0,1 %, 10 m/s 1 %, 15 m/s 4 %).
        // Die Welt legt ihn auf die hoechsten Stellen der Duenung: ueber der Schwelle q der normierten Hoehe h = Duenung / (0,5 *
        // Summe duenung) liegt der Anteil W — q(s) = quantil[0] + quantil[1]*s + quantil[2]*s^2 mit s = sqrt(-ln W), gerechnet an der
        // Verteilung der Duenung dieses Gesetzes (welle.duenung, drei Oktaven Wertrauschen; 0,0005 <= W <= 0,3 auf 3 % genau).
        weisskappe: { monahan: [3.84e-6, 3.41], quantil: [-0.5372, 0.7494, -0.0996] } },
    koerperStreu: 0.1,                  // Rueckstreuung b_b (1/m) des Wasser-Koerpers (Binnensee 0,01-0,2): R = 0,33*b_b/(wK+b_b) (Welt-Leser; das Studio-GLSL liest sie nicht)
    // w12-unterwasser (rein additiv) — DER WASSER-KOERPER JE ART in 1/m, je Kanal R G B (der Leser UNTER Wasser: Welt und Studio; das GLSL liest ihn nicht).
    // wK oben ist eine Look-Zahl ueber der NORMIERTEN Tiefe depth01 des Studio-Spiegels (a3d4f188), keine Absorption je Meter.
    // kd = der Abfall des Tageslichts mit der Tiefe (Poole & Atkins 1929: kd ~ 1,7 / Secchi-Tiefe; reines Wasser rot 0,35, gruen 0,06, blau 0,02 /m,
    // Pope & Fry 1997; geloestes Organisches hebt blau), c = die Strahl-Schwaechung, die Sicht (Zaneveld & Pegau 2003: waagrecht ~4,8/c).
    // see = stehendes klares Wasser (See, Teich, Meer: Secchi ~8 m, Sicht ~8 m); fluss = Schwebstoff der Stroemung (Secchi ~1,3 m, Sicht ~1,5 m).
    // w13-bach-klar (additiv): bach = der kleine Lauf bei Basis-Abfluss (Wiesen- und Gebirgsbach, Einzugsgebiet < 100 km²): kaum Plankton
    // und Schwebstoff, Secchi tiefer als sein Bett, schwarze Scheibe ~24 m (Davies-Colley & Smith 2001: klare Baeche c(550) 0,2-0,5 /m);
    // je Kanal reines Wasser (Pope & Fry 1997) + wenig Geloestes (blau) + Partikel b_p ~0,1 /m, kd ~ (a + b_b) / 0,85 — klarer als der
    // See (dessen Plankton), der Fluss am trübsten. WELCHE Zeile ein Wasser traegt, urteilt EIN Gesetz: gelaende-core `gewaesserArt`.
    // front-stoff (planet.wasser.tiefsee#1): DER SEE TRAEGT SEIN PLANKTON — c = a + b je Kanal, a ~ 0,85 kd, die Streuung der Partikel
    // b(550) 0,34 /m (Kirk 2011: klare Seen 0,2-0,5 /m) mit 550/Lambda (rot 650, blau 450 nm) — die Sicht des Sees (Koschmieder,
    // `_luftSichtM`) 8,3 m an der Secchi-Referenz des klaren Sees (~8 m). Bis hier trug er c(550) 0,25 (b ~0,1 /m: die Partikel des
    // Bachs) und sah 15,6 m weit, doppelt so weit wie seine Secchi-Tiefe.
    // unter-wasser (additiv): Welt und Studio lesen diese Zeile nicht mehr — das Medium je Gewaesser-Typ ist EIN Gesetz (gelaende-core
    // `gewaesserOptik` ueber der Stoff-Zeile des Wassers, schmiede `STOFF_GESETZ.medium`); sie bleibt fuer die Station k2-leben (ihr Leser
    // `koerper[art]`), bis der Kandidat (cloud-post/unter-wasser-station) sie abloest.
    koerper: { see: { kd: [0.45, 0.15, 0.3], c: [0.67, 0.47, 0.67] }, fluss: { kd: [2.0, 1.3, 1.7], c: [4.0, 3.5, 3.8] }, bach: { kd: [0.4, 0.1, 0.19], c: [0.45, 0.2, 0.3] } },
    // K2 (rein additiv) — DIE WELLE DER WELT (Welt-Leser; das Studio-GLSL liest sie nicht): der Hub des Hydro-Stoffs. Duenung der
    // offenen See (drei Rausch-Oktaven je +-0,5, Gewichte duenung) und Kraeuseln ((Rausch + oktave*Rausch - mitte) * kraeusel *
    // Kraeusel-Staerke <= kraeuselDecke); phase (s) = die Fluss-Phase einer advektierten Lage des Wasser-Bilds.
    // A12-n1 (rein additiv): treiber = was das Kraeuseln treibt, t0 * Stroemungs-Anteil + t1 * Wind (0 ruhig ... 1 Sturm) -
    // der stille See kraeuselt allein im Wind, der Fluss wirbelt auch in der Flaute; die Duenung traegt weiter `wind`.
    welle: { duenung: [1.4, 0.7, 0.34], oktave: 0.4, mitte: 0.7, kraeusel: 2.2, kraeuselDecke: 1, phase: 4, treiber: [0.7, 0.9],
        // w28-wasser-sicht (rein additiv): die Frequenzen (1/m) der drei Oktaven der Duenung zu ihren Hoehen `duenung` — der Welt-Stoff
        // (oceanSwell) und die Kurve der Weisskappe (schaum.weisskappe.quantil) lesen dieselbe Zeile
        frequenz: [0.05, 0.12, 0.23] },
};

// DAS REGEN-GESETZ (Welle L, rein additiv): EIN Regen fuer Labor und Welt — fallende Schlieren in einem Kasten um das
// Auge, vom Wind getrieben, die Deckung aus der Regen-Staerke des Wetters. Die Zahlen sind die des Terrain-Labors
// (phytogenesis.js REGEN liest sie seit Welle L von hier); die Welt liest sie ueber den Gesetz-Strom (terrain:).
// `breite` braucht nur die Welt: sie zeichnet Flaechen (WebGPU kennt keine breiten Linien, ein Punkt ist 1 Pixel),
// das Labor eine 1-px-Linie.
// prettier-ignore
var REGEN_GESETZ = {
    anzahl: 7200,              // Schlieren im Kasten — Tropfen x Schlieren-Laenge deckt wie vor der Belichtung (1600 x 0,8 m)
    raum: [54, 30, 54],        // m — Breite x Hoehe x Tiefe des Kastens; das Auge in seiner Mitte
    belichtung: 1 / 60,        // s — die Belichtung des Auges: die Schliere ist fall x belichtung lang (6,5 m/s: 11 cm)
    fall: 6.5,                 // m/s — der Median-Tropfen 2 mm (Marshall & Palmer 1948) faellt 6,49 m/s (Gunn & Kinzer 1949; 5 mm 9,1, wetter.K2 ≤ 9,2)
    drift: 7,                  // m/s je Wind-Einheit (der Wind mindestens 0,1)
    farbe: 0xbcd2e2,           // sRGB
    deckung: 0.07,             // hoechste Deckung = Regen-Staerke * deckung: ein Tropfen deckt ein Pixel tau ≤ 1,18 ms von T = 16,7 ms (Garg & Nayar 2004: tau/T ≤ 0,07, fast durchsichtig); vorher 0,72
    breite: 0.012,             // m — Breite einer Schliere (Welt)
    minPixel: 1.25,            // px — schmaler zeichnet die Welt keine Schliere; sie deckt dann anteilig (breite / Pixel-Breite)
};

// ZWILLINGS-ABSCHIED (18.07., rein additiv) — DER TERRAIN-GESETZ-NAMENSRAUM:
// die Welt-Look-Gesetze des Terrain-Studios als EIN Namensraum-Block, damit
// der EINE Gesetz-Strom (AnazhRealm.Gesetz("terrain:…") via GESETZ_KERNE)
// sie erreicht und die Kern-Pflicht-Wand den Ausfall meldet. var (nicht
// const): reist als globalThis.__terrainCore zum Stamm-Leser — dieselbe
// Klasse wie HIMMEL_GESETZ/WASSER_GESETZ selbst.
// V18.491.235 Lab Terrain MC-Berg; Host none (BERG_VIS).
// CAVE stays Lab-derived from MTN/BERG; COAST_D/SEA_LEVEL stay Lab-local this pulse.
// var (nicht const): reist als globalThis.BERG_GESETZ zum Studio-Leser — wie HIMMEL/WASSER.
// prettier-ignore
var BERG_GESETZ = { x: -42, z: -30, R: 20, H: 22, Rtun: 3.2 };
var BERG_VIS = { lab: "mc-volume", host: "none" };

// V18.491.236 Lab Terrain island radius + sea plane; Host none (INSEL_VIS).
// Do NOT Fake-align with WASSER_GESETZ look numbers.
// var (nicht const): reist als globalThis.INSEL_GESETZ zum Studio-Leser — wie HIMMEL/BERG.
// prettier-ignore
var INSEL_GESETZ = { coastD: 74.0, seaLevel: -3.0 };
var INSEL_VIS = { lab: "coast-74", host: "none" };

// V18.491.237 Lab Terrain Wald Astung/LOD/Lichtung; Host none (WALD_VIS).
// FIB dead-array stays Lab-local (unused — do NOT hoist). BERG/INSEL/HIMMEL/WASSER untouched.
// var (nicht const): reist als globalThis.WALD_GESETZ zum Studio-Leser — wie HIMMEL/BERG/INSEL.
// prettier-ignore
var WALD_GESETZ = {
    flod: 0,
    glade: 22,
    crownBase: { eiche: 0.42, fichte: 0.3, birke: 0.42, weide: 0.4, tanne: 0.3, mammut: 0.46 }
};
var WALD_VIS = { lab: "astung-glade", host: "none" };

// V18.491.239 Lab Terrain 12m tile/cell; Host none (KACHEL_VIS).
// var (nicht const): reist als globalThis.KACHEL_GESETZ zum Studio-Leser — wie HIMMEL/BERG/INSEL/WALD.
// prettier-ignore
var KACHEL_GESETZ = { size: 12 };
var KACHEL_VIS = { lab: "tile-12", host: "none" };

// V18.527 — DAS SAISON-GESETZ: die Jahres-Stuetzstellen des Terrain-Studios als ZAHLEN (vorher Literale in
// phytogenesis.js seasonColors / _seasonBuiltTint / Impostor-GLSL). EINE Quelle, zwei Leser: der Studio-Wald
// (seasonColors -> Laub-Toenung, Praesenz, Bluete; uSeasonMul im Laub- und Karten-Shader) und die Welt (jeder
// Welt-Koerper ist Sommer gebacken, das Jahr traegt uSeasonMul = clamp(ti(t) / bau, mulMin, mulMax) je Kanal,
// die Karte folgt zu kartenGewicht). t: 0 Fruehling / .25 Sommer / .5 Herbst / .75 Winter, linear im Ring.
// var (nicht const): reist als globalThis.SAISON_GESETZ zum Studio-Leser — wie HIMMEL/WASSER.
// prettier-ignore
var SAISON_GESETZ = {
    stuetzen: [
        { ti: 0x6a9a3e, ac: 0x88b450, pr: 0.72, bl: 0.85, ha: 0.7 },
        { ti: 0x4f7a30, ac: 0x6f9a3a, pr: 1.0, bl: 0.12, ha: 1.0 },
        { ti: 0xb0702a, ac: 0xd2922f, pr: 0.55, bl: 0.0, ha: 0.8 },
        { ti: 0x6e6650, ac: 0x847c64, pr: 0.06, bl: 0.0, ha: 0.35 },
    ],
    bau: 0x4f7a30,       // die Toenung, mit der ein Koerper gebacken ist (Sommer, setSeasonColors("summer"))
    // himmel-buch-1 (02.12.) — DAS TOTE GLIED (NPV): die Farbe der abgestorbenen Pflanze, Aehre und Stroh des Grases (emitGrass
    // `seedCol`, der Gras-Phaenotyp `seedTan` lesen DIESE Zahl). Die Welt toent im Jahr nur den GRUENEN Anteil einer Ecke: ihre
    // Farbe entmischt in zwei Glieder (lineare Entmischung GV/NPV, Roberts u. a. 1993; Asner & Heidebrecht 2002), gruen = `bau`,
    // tot = `stroh` (`_saisonTon`). Bis dahin trug jede Gras-Ecke das Mul des Sommer-Laubs: die Aehre stand im Herbst bei
    // Albedo R 1,48 (> 1, sRGB 255·182·122, R/B 7,6 — die gluehende Wiese unter Decke, Kueste 0,5), jetzt 0,664 (213·190·130).
    stroh: 0xc8b27a,
    mulMin: 0.25, mulMax: 4.0,
    kartenGewicht: 0.8,  // die Karte folgt der Saison zu 80 % (Impostor-Shader mix(1, uSeasonMul, 0.8))
    // vegetation.K5 (30.10., additiv) — DIE PRAESENZ DES JAHRS: `pr` zieht jedes Blatt (aType typ.laub), `bl` jede Bluete
    // (typ.bluete) auf seine Mitte (injectWind: transformed = mix(aCenter, transformed, pres)), Labor UND Welt (`_jahrLage`);
    // Rinde 0, Nadel 2 und der Halm ausserhalb des Gras-Stoffs (Schilf) stehen. Die Karte hebt ihre Alpha-Schwelle um
    // (1 - pr) * karteSchwelle (der Studio-Impostor, die Welt-Karte) — die gebackene Karte ist Sommer (volle Krone).
    // vegetation.K5#2 (05.11., additiv) — DIE GESTALT DES HALMS: `ha` kuerzt jeden Halm des Grases (der Gras-Stoff, Halm 4)
    // laengs seiner Achse um seinen Fuss auf diesen Anteil seiner Laenge, die Breite bleibt, VOR dem Wind (w26: phyto-core
    // `halmImJahr` — injectWind `halmJahrGlsl`; die Welt: der Gras-Stoff und `_halmFerne` ueber `_halmImJahr`, die Schale ihre
    // Hoehe; bis w26 staute jeder Leser nur y). Die Wiese waechst im Fruehling nach (0,7 der Sommer-
    // Hoehe), steht im Sommer ganz (1 — jeder Koerper bleibt byte-gleich), ist im Herbst gemaeht und vergilbt (0,8) und
    // liegt im Winter abgestorben und vom Schnee gedrueckt (0,35): die Halm-Flaeche und mit ihr der LAI fallen etwa linear
    // mit der Hoehe. Bis dahin stand die Winter-Wiese so hoch wie im Sommer (LAI 2–10 m Winter 1,058 × Sommer, Radeon 8ef49bef).
    // w14-wiese-saum (06.11., additiv) — DER HALM (`halm`, emitGrass): seine Mitte (aCenter) ist der Fuss des Halms am Boden, die
    // der Aehre der Fuss ihres Staengels in der Hoehe seiner Spitze (y > 0 die Marke der Aehre, geboren in emitGrass seit
    // w26-winter-fichte-2; bis dahin die Spitze selbst); das Jahr zieht ihn nie, die Ferne der Welt streckt das Bueschel um diese
    // Mitten (`_halmFerne`: der Halm quer, die Aehre wandert nur). Bis dahin stand die 4 als Ziffer im Gras.
    typ: { laub: 1, bluete: 3, halm: 4 },
    karteSchwelle: 0.5,
};

var __terrainCore = { HIMMEL_GESETZ: HIMMEL_GESETZ, WASSER_GESETZ: WASSER_GESETZ, REGEN_GESETZ: REGEN_GESETZ, BERG_GESETZ: BERG_GESETZ, BERG_VIS: BERG_VIS, INSEL_GESETZ: INSEL_GESETZ, INSEL_VIS: INSEL_VIS, WALD_GESETZ: WALD_GESETZ, WALD_VIS: WALD_VIS, KACHEL_GESETZ: KACHEL_GESETZ, KACHEL_VIS: KACHEL_VIS, SAISON_GESETZ: SAISON_GESETZ };

// D3 (15.10., rein additiv) — DAS ATMOSPHAEREN-GESETZ nach Hillaire (EGSR 2020, "A Scalable and Production Ready Sky and
// Atmosphere Rendering Technique", CGF 39(4)), die EINE Quelle fuer Welt UND Labor (phytogenesis): die Rayleigh-TIEFE je
// Kanal (Zenit, Meereshoehe), die EINE Luft (Koschmieder-Anker, ihr Aerosol: beta = -ln(kontrast)/sichtKlarM - betaRayleigh,
// Skalenhoehe skalenHoeheM), die Hoehen, die Phase, die Einfach-Albedo des Aerosols, das Ozon-Zelt, die Radien
// (Bruneton/Hillaire-Erde) und der Mond unter dem Horizont. Den Boden (die gemessene Welt-Albedo) traegt der Leser.
// prettier-ignore
var ATMO_GESETZ = {
    erdeM: 6360e3, randM: 6460e3,  // Radius des Bodens / des Rands der Atmosphaere
    rayleighH: 8000,               // Skalenhoehe der Rayleigh-Dichte (m)
    rayleighTiefe: [0.044, 0.1, 0.23], // optische Tiefe Meereshoehe/Zenit je Kanal (Bucholtz 1995): blau streut ~5x rot
    wellenNm: [680, 550, 440],     // die Wellenlaenge je Kanal (rot/gruen/blau), an der Rayleigh-Tiefe und Aerosol gelten
    // DAS AEROSOL GEMESSEN (w4-ferne-blau): Henyey-Greenstein-Asymmetrie g und Angstroem-Exponent alpha des kontinentalen
    // Dunsts (AERONET, Dubovik et al. 2002, J. Atmos. Sci. 59:590; Tomsk g 0,72 -> 0,60 ueber 340-1020 nm; Europa im Sommer
    // alpha 1,2-1,4) — bis dahin g 0,8 (die Vorgabe von Bruneton 2017) und ein graues Aerosol (alpha 0): die Ferne trug kein
    // Blau mit der Weglaenge, die Sonnenseite 1,17
    mieG: 0.7,                     // Henyey-Greenstein-Asymmetrie des Aerosols bei 550 nm
    mieAngstroem: 1.3,             // beta_Aerosol(lambda) = beta_550 * (lambda / 550 nm)^-alpha, der Anker bleibt Koschmieder bei 550 nm
    mieAlbedo: 0.9,                // Einfach-Streualbedo des Aerosols (Streuung / Extinktion)
    // DAS ZELT DES OZONS (Hillaire 2020: Gipfel 25 km, halbe Breite 15 km); die Absorption je Kanal trägt der Planet (planet-core
    // `ozonKanal`, σ(λ) Serdyuchenko 2014 über die Antwort der Kanäle), welt-licht `luftGesetz` legt sie in das Gesetz der Luft —
    // die Hand-Zahl am Punkt 680/550/440 nm fiel ohne Leser (giesserei1 9.12., himmel1 ea78c807)
    ozon: { mitteM: 25000, halbM: 15000 },
    // DIE LUFT (V18.530): beobachtbare Sichtweiten — ein klarer Sommertag traegt Gelaende-Silhouetten 20 km weit, Starkregen
    // 1,5 km; reine Luft = Rayleigh bei 550 nm auf Meereshoehe (1,16e-5/m); der Dunst sitzt in der Grenzschicht (1 km)
    // DIE SICHT DER LUFTMASSE (C3): sichtKlarM ist die gealterte, kontinental-truebe Luft (Hoch nach Tagen, Warmsektor, Block);
    // die frische maritim-polare Luft hinter der Kaltfront traegt sichtPolarM (Koschmieder 1924 V = 3,912/beta; WMO-No. 8 2018
    // Kap. 9: MOR > 70 km; arktisch-rein bis 240 km, Rayleigh-Grenze ~300 km). Ihr Alter misst die Lage des Durchzugs (phyto
    // WETTER_LAGE.folge): frisch ab der Rueckseite (frischLage), polar bis polarBis, gealtert bis gealtertBis, trueb bis truebBis,
    // danach waescht die Kaltfront aus; der Block altert sie sofort. ln V in Stufen (stufe): das Gesetz der Luft wechselt selten.
    luft: { sichtKlarM: 20000, sichtSturmM: 1500, betaRayleigh: 1.16e-5, kontrast: 0.02, skalenHoeheM: 1000,
        luftmasse: { sichtPolarM: 150000, frischLage: 0.65, polarBis: 0.15, gealtertBis: 0.575, truebBis: 0.925, stufe: 0.25 } },
    // unter dem Horizont: der Farbton wandert ueber nacht.skala (sin Hoehe) zum Mond-Hue (Purkinje 0x9fb8dc), die Menge zu nacht.lum.
    // DAS STERNEN-LICHT (D3-2): der Nachthimmel leuchtet selbst (Airglow und das Licht der Sterne) aus einer Schicht glutHoeheM
    // ueber dem Boden; himmel = seine Leuchtdichte im Zenit (linear, Welt-Einheiten, in der Eichung der Nacht auf dem Deckel 1,0,
    // wie der Mond): der Nacht-Anker der Gelaende-Welt 0x0a1326 (roh, wie die Luft der Welt ihn las) x 1,3 = 0x0d1931, geeicht
    // an der Nacht vor D3 (Wiese, Uhr 0,76-0,80 und Mitternacht nicht dunkler). Schraeg gesehen heller (van Rhijn), durch
    // dieselbe Luft gedaempft wie jeder Strahl; es leuchtet im Mass der Grenzgroesse (sichtbar, wie die Sterne erscheinen)
    nacht: { skala: 0.16, lum: 0.06, mond: [0x9f / 255, 0xb8 / 255, 0xdc / 255], himmel: [0x0d / 255, 0x19 / 255, 0x31 / 255], glutHoeheM: 90000 },
    durchlassSchritte: 40,         // Marsch-Schritte des Durchlasses (Sonne auf der CPU UND die Transmittance-Tafel)
};
__terrainCore.ATMO_GESETZ = ATMO_GESETZ;
// DIE RECHNUNG des Gesetzes (rein, THREE-frei; Einheiten km und 1/km wie Hillaire) — die Welt (`_atmoSonne`, die Tafeln) und
// das Labor (phytogenesis `atmosphere`) rufen DIESELBEN Funktionen. medium: das Medium bei der Extinktion der Luft
// betaLuft (1/m bei 550 nm; das Aerosol ist ihr Anteil ueber dem Rayleigh, je Kanal nach Angstroem: mieExt/mieSca sind
// rgb) und dem Boden albedo. durchlass: rgb von der Hoehe h (km ueber dem Bezug) laengs cos Zenit mu bis zum Rand, N
// Schritte; trifft der Strahl den Boden, ist es der Erdschatten (0).
// sonne: e = sin(Hoehe); col = Farbton (unter dem Horizont zum Mond), lum = hellster Kanal — col*lum IST der Durchlass.
var ATMO_RECHNUNG = {
    // das Ozon je Kanal (1/m am Gipfel des Zelts) — nur aus dem Gesetz der Luft, das der Planet füllt (welt-licht `luftGesetz`);
    // ein Gesetz ohne sie bricht beim Namen, nie ein Ton ohne Ursache in der Kette
    ozonJeKanal: function (G) {
        var a = G.ozon && G.ozon.absorption;
        if (!a || a.length !== 3) throw new Error("ATMO_RECHNUNG.medium: das Ozon je Kanal fehlt — das Gesetz der Luft trägt es vom Planeten (welt-licht luftGesetz, planet-core ozonKanal)"); // prettier-ignore
        return a;
    },
    betaKlar: function (G) {
        return -Math.log(G.luft.kontrast) / G.luft.sichtKlarM;
    },
    // DIE KLARE SICHT DER LUFTMASSE (m): eine reine Funktion der Lage des Durchzugs (wetterAt `lage`, 0..1) und des Blocks (0..1)
    // ueber dem Gesetz K (sichtKlarM = trueb, luftmasse.sichtPolarM = frisch). Die truebe Luft ist byte-genau sichtKlarM.
    sichtDerLuftmasse: function (K, lage, block) {
        var L = K.luft, M = L.luftmasse;
        var s = (((lage - M.frischLage) % 1) + 1) % 1;
        var a = s <= M.polarBis ? 1 : s <= M.gealtertBis ? 1 - (s - M.polarBis) / (M.gealtertBis - M.polarBis) : s <= M.truebBis ? 0 : (s - M.truebBis) / (1 - M.truebBis); // prettier-ignore
        a *= 1 - Math.min(1, Math.max(0, block || 0));
        return L.sichtKlarM * Math.exp(Math.round((a * Math.log(M.sichtPolarM / L.sichtKlarM)) / M.stufe) * M.stufe);
    },
    // DER NERV DER SICHT (O(1), am Wert, den das Gesetz setzt): V liegt im Band der Luftmassen (trueb .. frisch, je eine halbe
    // Stufe) und unter der Rayleigh-Grenze -ln(kontrast)/betaRayleigh (reine Luft kann nicht weiter tragen; Koschmieder 1924).
    sichtHaelt: function (K, V) {
        var L = K.luft, M = L.luftmasse, h = Math.exp(M.stufe / 2);
        return Number.isFinite(V) && V >= L.sichtKlarM / h && V <= Math.min(M.sichtPolarM * h, -Math.log(L.kontrast) / L.betaRayleigh); // prettier-ignore
    },
    medium: function (G, betaLuft, albedo) {
        var HR = G.rayleighH / 1000;
        var mie = Math.max(0, betaLuft - G.luft.betaRayleigh) * 1000;
        var t = G.rayleighTiefe;
        // DER TROPFEN IST KEIN DUNST (w28-licht-regen): bis zur klaren Luft (betaKlar) ist das Aerosol Dunst — fein, nach
        // Angstroem blau staerker, mieAlbedo. Was das Wetter darueber legt (Nebel, Regen), sind Wassertropfen, gross gegen
        // die Wellenlaenge: spektral neutral, ohne Absorption (Albedo 1). Bis hier trug der Sturm 1,5 km Sicht als Dunst —
        // er roetete Sonne und Wolke (Himmels-Saettigung Sturm/klar 1,45 statt <= 0,5).
        var dunst = Math.min(mie, Math.max(0, ATMO_RECHNUNG.betaKlar(G) - G.luft.betaRayleigh) * 1000);
        var tropfen = mie - dunst;
        var ext = G.wellenNm.map(function (l) {
            return dunst * Math.pow(l / 550, -G.mieAngstroem) + tropfen;
        });
        var sca = G.wellenNm.map(function (l) {
            return dunst * Math.pow(l / 550, -G.mieAngstroem) * G.mieAlbedo + tropfen;
        });
        return {
            RG: G.erdeM / 1000,
            RT: G.randM / 1000,
            HR: HR,
            betaR: [t[0] / HR, t[1] / HR, t[2] / HR],
            HM: G.luft.skalenHoeheM / 1000,
            mieExt: ext,
            mieSca: sca,
            g: G.mieG,
            ozon: ATMO_RECHNUNG.ozonJeKanal(G).map(function (x) {
                return x * 1000;
            }),
            ozonMitte: G.ozon.mitteM / 1000,
            ozonHalb: G.ozon.halbM / 1000,
            albedo: albedo || null,
        };
    },
    durchlass: function (M, h, mu, N, out) {
        var r = M.RG + Math.max(0, h);
        var dB = r * r * (mu * mu - 1) + M.RG * M.RG;
        if (mu < 0 && dB >= 0) {
            out[0] = out[1] = out[2] = 0;
            return out;
        }
        var d = -r * mu + Math.sqrt(Math.max(0, r * r * (mu * mu - 1) + M.RT * M.RT));
        var dt = d / N;
        var t0 = 0,
            t1 = 0,
            t2 = 0;
        for (var s = 0; s < N; s++) {
            var t = (s + 0.5) * dt;
            var hi = Math.max(0, Math.sqrt(t * t + 2 * r * mu * t + r * r) - M.RG);
            var dR = Math.exp(-hi / M.HR);
            var dM = Math.exp(-hi / M.HM);
            var dO = Math.max(0, 1 - Math.abs(hi - M.ozonMitte) / M.ozonHalb);
            t0 += (M.betaR[0] * dR + M.mieExt[0] * dM + M.ozon[0] * dO) * dt;
            t1 += (M.betaR[1] * dR + M.mieExt[1] * dM + M.ozon[1] * dO) * dt;
            t2 += (M.betaR[2] * dR + M.mieExt[2] * dM + M.ozon[2] * dO) * dt;
        }
        out[0] = Math.exp(-t0);
        out[1] = Math.exp(-t1);
        out[2] = Math.exp(-t2);
        return out;
    },
    sonne: function (G, M, h, e, N, T) {
        ATMO_RECHNUNG.durchlass(M, h, e, N, T);
        var mx = Math.max(T[0], T[1], T[2], 1e-4);
        var n = G.nacht;
        var night = Math.max(0, Math.min(1, -e / n.skala));
        return {
            col: {
                r: T[0] / mx + (n.mond[0] - T[0] / mx) * night,
                g: T[1] / mx + (n.mond[1] - T[1] / mx) * night,
                b: T[2] / mx + (n.mond[2] - T[2] / mx) * night,
            },
            lum: mx * (1.0 - night) + n.lum * night,
            day: Math.max(0, Math.min(1, e)),
        };
    },
};
__terrainCore.ATMO_RECHNUNG = ATMO_RECHNUNG;

// DER STUDIO-VERTRAG (docs/studio-vertrag.md §4 G4.3) — die EINE Versions-
// Semantik des Manifests: erhöht NUR bei einem Bruch der MUSS-Blöcke
// (REZEPTE/BUILD); SOLL/DARF-Blöcke wachsen unter v1 (must-ignore trägt sie).
// Jeder Studio-Kern deklariert sie; `gate:studio-vertrag` validiert.
var STUDIO_VERTRAG = 1;

var PORTAL_RENDER_CONFIG = {
    // Sichtweite (Dunst) — der Wald-Regime-Anker: fog.near = sight*fogNearMul, fog.far = sight, camera.far = sight+camFarPad.
    sight: 120,
    fogNearMul: 0.35,
    camFarPad: 20,
    // Baum-LOD — die Schwellen <d0 = L0 volle Geometrie, d0..d1 = L1 mittel, >d1 = L2 Billboard legt das Gesetz des Wechsels am
    // Auge (`baumBaenderAmAuge` aus `LOD_AUGE`, Zeile `tree`: 12/26 m am Schirm des Solls, 1080 Zeilen bei 75°) — für Welt UND
    // Labor; hier stehen nur die Bänder in Metern am Schirm des Solls: `fade`/`fade0` = die Dither-Crossfade-Baender; `hyst`
    // = die Membership-Hysterese (M); `ref` = die Referenz-Sichthoehe (uLodRef). Bis einheit5 standen hier d0 12 / d1 26 als
    // eigene Distanzen des Labors.
    // kindStages (08.07.) — DIE STUFEN-WAHRHEIT JE ART ALS DATEN (die eine Quelle fuer den
    // Studio-Wald UND jeden Empfaenger): welche buildInstance-Stufen eine Art TRAEGT und
    // NUTZT. Baeume und seit Welle 6 der Strauch die volle Kaskade (0/1 + Billboard-Atlas jenseits d1; die zwei
    // Strauch-Gitter fahren das Rezept 1 — `stufenRezept`, im Labor wie in der Welt —, budget.shrub); Gras
    // ZWEISTUFIG (nah = reiche Stufe, fern = die breiten-/formkompensierte billige — die
    // Rezepte tragen die Kompensation: Gras K=5/3 Halme mit wMul 1.7/4.6); Fels EINSTUFIG
    // (Kleinst-Deko — eine Distanz-Stufe waere Deko ohne Wert), die Blume seit 04.10. [0, 2]
    // (die Nah-Streu traegt sie zu Hunderten). Der Wald waehlt nah = stages[0], fern = stages[letzte]; Empfaenger clampen
    // ihre Distanz-Wahl auf die naechste verfuegbare Stufe.
    // Die Distanzen sind die der Welt (S7, 05.10.): der Host-Umweg LOD_TRI_BUDGET_MUL (Studio 20/40 → Welt 12/26) ist
    // gefallen, das Studio traegt die gemessenen Werte selbst (Lehre 19). In EINER Welt (Radeon 890M, Mess-Wiese,
    // ABAB 4x8 s) kostete 20/40 gegen 12/26 mit der neuen Nahkrone Frame p50 41,9 statt 33,5 ms, GPU p50 8,05 statt
    // 7,72 ms, und das Band wurde ROT: Busch 163k → 763k Dreiecke (die Strauch-L1 bis 40 m), Haus-L1 +20 Befehle,
    // Fichten-L0 bis 73 m (Wand 64 m). Labor und Welt lesen dieselben Zahlen.
    lod: {
        fade: 8,
        fade0: 4,
        ref: 12.0,
        hyst: 3.4,
        // K2 (rein additiv) — DIE BLATT-KAPPE: die Laub-Sichthöhe (m Welt) der Stufen-Wahl ist höchstens blattKappe (das Labor
        // rechnet sie in Template-Einheiten blattKappe / (SCALE · TREE_SCALE_MUL), die Welt liest sie als LOD_DISTANCES.leafVisCap).
        blattKappe: 24,
        // Der Waldboden (04.10.): Farn · Schilf · Gestrüpp · Totholz sind ZWEISTUFIG — L0 die Armlänge (die Nah-Streu
        // dient sie im Armlängen-Kreis), L1 der Rest des Nah-Rings; eine Karte tragen sie nicht (jenseits trägt die
        // Boden-Farbe). Die Blume wird zweistufig [0, 2]: ihre L2 (Blütenkopf als Kugel, ~270 Dreiecke) war seit
        // jeher gebaut, nur nie deklariert — die Nah-Streu dient sie jenseits der Armlänge statt der L0 (~2 500).
        kindStages: {
            tree: [0, 1, 2],
            shrub: [0, 1, 2],
            grass: [1, 2],
            flower: [0, 2],
            rock: [0],
            fern: [0, 1],
            reed: [0, 1],
            brush: [0, 1],
            deadwood: [0, 1],
            coral: [0, 1],
        },
        // DAS BUDGET je Art × Stufe (Studio-Vertrag B2c, 04.10.): was eine GELIEFERTE Stufe kosten darf, als
        // DATEN neben ihrer Stufen-Wahrheit — fuer JEDE deklarierte Stufe JEDER Art eine Zeile:
        //   tris     = Obergrenze der Dreiecke je Instanz (gebaut ueber die echte Bruecke, ueber alle Samen);
        //   draws    = Obergrenze der Sippen je Instanz (Host-Verschmelz-Regel: Stoff × Attribut-Form × Index) =
        //              Draws je Instanz-Gruppe und Pass;
        //   schatten = die Stufe, deren Gestalt den Schatten wirft (L0-Baum wirft seine L1), oder false; die Karte wirft
        //              sich selbst (w14-lod-sprung: ohne Wurf fiel der Schatten des Baums am Wechsel L1 -> Karte vom Boden,
        //              lod.K4 Radeon am Dorf -44 462 Luma ueber 7 474 px, ohne Kaskaden-Schatten -5 209);
        //   karte    = die Stufe IST die Karte des EINEN Bäckers (die Welt backt sie aus L1, `_karteWeltBacken`; das
        //              Labor zeigt ihre Bytes; beim Host das Gitter der Karte) — die L2-Geometrie wird dort nicht geliefert (gate:studio-vertrag haelt
        //              karte ⇔ KIND_POLICY.impostor des Hosts).
        // Herleitung aus dem Profi-Band (680k Dreiecke je Frame ueber alle Paesse, spec/profiband/haushalt.json
        // `band`; Mess-Wiese V18.526: 5,1 M, davon Pflanzen nah/mittel 3,3 M — Baum-L1 trug 39,5k bei
        // Fichte, 47,1k beim Strauch, mehr als die Fichte): die L1-Zeilen sind OBERGRENZEN, gegen die gebaut ist
        // (tree[1] 10k: Nadel-Karten + jeder 2. Ring + Primaer-Wurzeln + schlanke Trauer-Klinge; shrub[0] 12k:
        // Reisig-Schnitt) — die gebaute Geometrie fiel auf sie, nicht sie auf die Geometrie. tree[0] (W5/S7, das
        // Nahbild bis d0): aus dem Haushalt Baum L0/L1+Werfer 150k (W5 rechnete 14 L0-Baeume bei 20 m: 10 714 je
        // Baum); das Soll-Bild (Cluster-Karten an ihrem Traeger, Weiden-Straehnen entlang der Peitsche, Stamm und
        // Starkaeste ganz) braucht hoechstens 17,6k (Tanne s2) — die Zeile steht offen bei 18 000, der Haushalt
        // verschiebt sich um das L0-Band (docs/studio-vertrag.md B2c). DER HAUSHALT AM BILD (wuchs2, 5.12.): die Dreiecks-Zeilen
        // tree[0] und tree[1] sind keine Zahl je Stufe mehr, sondern die Pixel ihres größten Bilds × der Dichte des Schirms
        // (`LOD_AUGE.haushalt`, `__baumHaushalt`) — bis wuchs2 fest 12 000 / 2 900. flower und rock stehen als gemessene Huelle ueber 17 Samen; ihr Band-Schnitt ist offen
        // (Leiter same.preis.takt). Konsum: gate:asset-contract (die Wand baut jede Stufe — Goldens, Samen 7 und jede
        // Gestalt der Welt — und nennt den Taeter), gate:studio-vertrag B2c (Vollstaendigkeit, Monotonie: tris faellt
        // je Stufe streng, draws steigt nie). Die Kosten-Regler der Kronen wohnen in ihrer Zeile: blattKarte (Kante der
        // Laub-Karte in Blatt-Groessen; nur tree[0] — w10-lod: die Laub-Krone der L1 IST die der L0, ihre Karte kostet 2
        // Dreiecke; Wedel und Straehne tragen die Kosten ihrer Art und bleiben je Stufe), lagen · geruest · wedel (S3, docs/studio-vertrag.md B2c „Die Kronen-Kosten";
        // wedel.holz und straehne.holz: der Holz-Anteil an der Farbe von Wedel und Straehne, geeicht an der Kronenfarbe der
        // Karten von V18.536; wedel.spalte: die groesste Breite einer Wedel-Karte in Stueck-Laengen, L2 15.10.), straehne (Trauer L0 und L1: Kartenbreite in Blattlaengen, Stuecke je Peitsche —
        // 05.10.: die schlanke Trauer-Klinge der L1 ist gefallen, sie las als Papier-Streifen), rinde (L0: ast/reisig in
        // trunkR — ohne Traeger faellt der Strang), boden (tree[0], jede Stufe liest dieselbe Zahl: tiefstes Laub in
        // Baumhoehen), deckung (tree[1]: das Band, in dem die gebaute L1-Krone die
        // L0-Krone desselben Baums bedeckt; gate:asset-contract misst es als BILD-Deckung an gebauten L0/L1-Paaren — 24
        // gerasterte Ansichten, kronen-linse —; dazu haelt jede Stufe und ihre Karte je Blick-Hebung das Bild von V18.536,
        // Wand D gegen spec/asset-contract/v1/bild-tafel.json),
        // wurf (tree[1], W6 05.10.: der Wurf-Teil — Rinden-Straenge ab durchmesserM Welt-Durchmesser werfen, feinere,
        // Totast-Stummel und Wurzeln nur im Bild; 0,17 m = der Kaskaden-Texel k0 der Welt, AnazhRealm.SCHATTEN_KASKADE.texelM[0],
        // gate:foundry-crossfade haelt beide Zahlen gleich).
        // DIE FERNFORM je Art (`fernform`, B2c 04.10.; nie `fern` — das ist der Name der Farn-Art): was die Art jenseits
        // der Nah-Grenze des Wirts IST (AnazhRealm.ANALOG_NAH_M, 64 m; diesseits traegt ihr Mesh) — "karte" = ihre Karten-Stufe
        // (Baum, Strauch: das gebackene Billboard), "gesetz" = ihr Satz im Welt-March (Blume, Fels: die Passung der
        // Studio-Gestalt als Primitive, 0 Draws; der Fels aus seinen einzelnen Steinen), "boden" = keine Geometrie,
        // die Boden-Funktion trägt die Farbe (Gras: die Studio-Wiese endet nah, jenseits zeichnet der Boden). Kein
        // Builder liest sie (keine Mesh-Byte-Wirkung); der Host-Zellen-Chokepoint liest sie VOR jedem Mesh-Zug —
        // eine Fern-Zelle fragt nie ein geklemmtes L0 an (gate:streu-fern).
        budget: {
            tree: {
                0: {
                    get tris() {
                        return __baumHaushalt(0);
                    },
                    draws: 2,
                    schatten: 1,
                    lagen: 16,
                    blattKarte: 4.0,
                    geruest: 0.1,
                    wedel: { ab: 0.35, teile: 1, breite: 1.65, nadel: 0.016, rand: 0.5, winkel: 40, spalte: 1.25, holz: 0.15 },
                    straehne: { teile: 2, breite: 0.72, holz: 0 },
                    rinde: { ast: 0.4, reisig: 0.1 },
                    boden: 0.02,
                },
                1: {
                    get tris() {
                        return __baumHaushalt(1);
                    },
                    draws: 2,
                    schatten: 1,
                    // DIE L1 IST DER WUCHS AM BILD (wuchs3): Quote 0,35, Gerüst 0,25, Vorhang 0,6, eigener Wedel und eigene Strähne
                    // und ringToleranz 0,001 fielen — die L1 trägt den Kanon (tree[0]) am Detail ihres größten Bilds (782 px).
                    deckung: [0.8, 1.15],
                    wurf: { durchmesserM: 0.17, teil: "schatten", lagen: 12, tris: 1200 },
                    // DIE L1 AM AUGE (omen-auge): der Wirt reicht das Detail des Eintrags (`ov.__d`, die Bildhöhe seiner Sichthöhe,
                    // stamm `_augeEinheit`) — höchstens das größte Bild der Stufe (`__baumDetail`)
                    amBild: true,
                },
                2: { tris: 2, draws: 1, schatten: 2, karte: true },
                fernform: "karte",
            },
            // Der Strauch (05.10.): seine L1 traegt Karten aus dem EINEN Atlas (blattKarte = Kante in Blatt-Groessen, an der
            // Bild-Deckung der Klingen von gestern geeicht: kronen-linse 0,95–0,98 ueber die Samen 1/7/12345) und das Reisig
            // bis schnitt·trunkR (der Radius-Schnitt, vorher 0,15), unter rute·trunkR als Vierkant auf jedem 3. Ring (der
            // Name `reisig` meinte in tree[0].rinde eine Ring-Duennung — der Schnitt heisst seit der Integration `schnitt`) — die Karten geben die
            // Dreiecke der Klingen (8 820 → 630) an die Ruten zurueck (Strauch-L1 11 572 → 7 442, Samen 7). Zweiter Schnitt
            // (05.10., Blatt-Mass): das Atlas-Blatt ist halb so lang — die Karte waechst (2,1 → 3,0), nur der Anteil
            // dichte.laub der Blattstellen traegt eine (315 → 142 Karten): Hasel-Blatt 0,036 → 0,051 m, Bild-Deckung 1,10.
            // DIE STRAUCH-KETTE (Welle 6, 05.10., Lehre 19): die eine Gitter-Stufe trug das Reisig von 0 bis 26 m — 93 % ihrer
            // Dreiecke (Samen 1: 8 328 Rinde + 284 Karten), an der Mess-Wiese 7 Straeucher auf 9–29 m, je 8 612 Dreiecke im
            // Hauptbild UND in der Kaskade (121k gegen das Band 40k). Jetzt zwei Gitter-Stufen nach dem Rezept der Stufe 1:
            // shrub[0] die Nah-Stufe (bis d0 12 m) — die alte Stufe Byte fuer Byte, ihre Zeile traegt die KRONE (Kante und
            // Dichte der Karten) fuer beide; shrub[1] die Mittel-Stufe (12–26 m) — dieselben Karten, das Holz erst ab
            // schnitt 0,35·trunkR (Welt ~1,9 cm: auf 12 m misst ein Pixel 1,7 cm, das duennere Reisig liegt darunter und
            // hinter der Blatt-Masse), jeder Strang ausser dem Stamm-Kern (rute 0,99) Vierkant auf jedem 3. Ring: Samen 1
            // 8 612 → 1 020 Dreiecke, Samen 7 7 096 → 1 040. Beide werfen die Mittel-Stufe (schatten 1: die Nah-Stufe wirft
            // ihren Zwilling wie der L0-Baum); das Dither-Band zwischen ihnen tauscht nur das Holz.
            // DER HAUSHALT DES STRAUCHS (wuchs3): der Strauch wechselt an den Masken des Baums (`_stufenSchirm`, Zeile tree), seine
            // Dreiecks-Zeile ist dieselbe Funktion des Bilds (`LOD_AUGE.haushalt`) — bis wuchs3 fest 12 000 / 1 100.
            shrub: {
                0: {
                    get tris() {
                        return __baumHaushalt(0);
                    },
                    draws: 2,
                    schatten: 1,
                    blattKarte: 3.0,
                    dichte: { laub: 0.45 },
                    schnitt: 0.05,
                    rute: 0.15,
                },
                1: {
                    get tris() {
                        return __baumHaushalt(1);
                    },
                    draws: 2,
                    schatten: 1,
                    schnitt: 0.35,
                    rute: 0.99,
                },
                2: { tris: 2, draws: 1, schatten: 2, karte: true },
                fernform: "karte",
            },
            // DAS GRAS (S3 08.10., aus dem Haushalt abgeleitet): die Nah-Wiese der Welt darf an der Mess-Wiese höchstens
            // 57 066 Dreiecke zeichnen (die Ratsche des Profi-Bands, Haushalt 80 000 je Blick; Ist V18.536: 84 336 =
            // L1 37 800 + L2 46 536 aus 1 188/1 560 und 162/228 je Büschel) — die Zeilen sind gegen dieses Band gebaut,
            // nicht an der Gestalt abgelesen (bis dahin die gemessene Hülle 1 700/320). L1 (0–5 m) ≤ 1 220: Halme 5
            // Segmente wie zuvor, die Rispe 6 Grannen × 2 Segmente (936/1 200, Hülle 17 Samen 888–1 212 — der Federbusch);
            // L2 (5–14 m) ≤ 130: die Rispe EINE Granne (96/118, der helle Saum). Die Halme bleiben byte-gleich (Halm-Fläche
            // 2,702 / 3,770 m²). Jede Stufe tastet DIESELBE Granne ab (emitGrass: die Kurve in 3 Segmenten, die Stufe nimmt
            // Punkte auf ihr) — eine neu integrierte 2-Segment-Granne nickte kaum und las an 3 m als V/Möwe.
            // Die L1-Zeile stand im Plan bei 1 000 (Rispe 3 × 2) und steigt offen: die Wiesen-Linse (Wind-Uhr gepinnt,
            // swiftshader, -809/-903) misst den Halm-Kontrast fern/Armlänge an der Basis (7 × 3) 14,04/8,22, an 4 × 2
            // (neu integriert) 12,39/7,06, an 4 × 3 12,70/7,27, an 6 × 2 abgetastet 13,61/7,97 — der Kontrast trägt die
            // Zahl der Grannen; 6 × 2 kostet 24 Dreiecke je Rispe wie 4 × 3, an der Mess-Wiese 51 432 → 54 994
            // (Ratsche 57 066; 8 Blicke höchstens 67 598 ≤ 80 000).
            // `rispe` ist der Kosten-Regler der Stufe (emitGrass liest ihn): grannen × segmente (1..3) je Rispe und die
            // Breite der Granne in Einheiten der alten. Die Breite ist an der BILD-Deckung geeicht (echte GPU, Mess-Wiese,
            // 8 Blicke, Wind-Uhr gepinnt, Ährchen-Anteil der Pixel 2,5–3,5 m voraus): 6 × 2 bei 1,1 zeigt 3,07 % gegen
            // 3,20 % der Basis (flächen-treu 1,09); L2 bei 2,65 im Band 6–9 m 3,11 % gegen 3,19 %.
            // DER HALM-TEPPICH (K56, 14.10.): der Büschel deckt seine Raster-Zelle (TEPPICH_REICH), die Dreiecke wandern
            // von der Rispe in die Halme — L1 Halme 3 Segmente, 0,8 der Labor-Zahl, Rispe 4 × 1 bei 1,6 (862/1 000, vorher
            // 1 188); die Nah-Wiese an der Wiese −278/−1038 74,1k → 74,8k Dreiecke, Halm-Deckung des Bodens 0,230 → 0,460.
            // DIE GRASNARBE (K70): die Rispe der L1 ist EINE nickende Ähre (1 × 2 Segmente, tastet die Kurve ab) statt vier
            // gestreckter Grannen (4 × 1), die aus 2–5 m als helle V-Zeichen über der Narbe standen; 8 → 4 Dreiecke je Rispe
            // (L1 798/990 → 702/858 an den zwei Vorlagen) — die Dreiecke tragen die Narbe, die das Bodenlicht der stehenden
            // Kronen dichter wirft (`_bodenLichtFeld`).
            // DIE ÄHRE AUS DEM GRAS-GESETZ (w4-wiese-nah, HALM_GESETZ.aehre): `aehre` ist der Kosten-Regler der Stufe — Ährchen
            // je Ähre (je ein Dreieck an der Spindel) und die Segmente des Stängels. L1 6 Ährchen bei 2 Stängel-Segmenten kostet
            // je Ähre 10 Dreiecke wie Stängel 3 + Rispe 2 × 2 zuvor (702/858 an den zwei Vorlagen, byte-gleich in der Zahl);
            // L2 2 Ährchen am geraden Stängel wie die 1 × 1-Rispe. Die Breite des Ährchens ist die des Gesetzes, nie ein
            // Stufen-Faktor (die 3,2- und 2,65-fache Granne las aus 1 m als Papier-Viereck, aus Third als Fähnchen).
            grass: {
                1: { tris: 1000, draws: 1, schatten: false, aehre: { aehrchen: 6, staengel: 2 } },
                2: { tris: 130, draws: 1, schatten: false, aehre: { aehrchen: 2, staengel: 1 } },
                fernform: "boden",
            },
            flower: {
                0: { tris: 3600, draws: 2, schatten: 0 },
                2: { tris: 380, draws: 2, schatten: false },
                fernform: "gesetz",
            },
            rock: { 0: { tris: 1300, draws: 1, schatten: 0 }, fernform: "gesetz" },
            // DER WALDBODEN (04.10.) — gegen den Haushalt gebaut (Nah-Streu 9 Befehle / 40k Dreiecke an der Mess-Wiese,
            // wellen-plan W0): L0 dient die Nah-Streu der Welt nur im Armlängen-Kreis (wenige Instanzen, das Nahbild),
            // die leichte Stufe im Rest des Rings; sie aggregiert (Wedel als EIN gezacktes Band, Schilf-Rispe als EIN
            // Band, Gestrüpp-Büschel als Raute, n·s²) und trägt EINEN Stoff (ein Befehl je Gestalt), die Nah-Streu wirft
            // nicht (schatten false). Die Zeilen sind die gemessene Hülle über 17 Samen (echte Brücke).
            // Jenseits des Nah-Rings trägt der Boden ihre Farbe: fernform "boden" (keine Geometrie, keine Karte).
            fern: {
                0: { tris: 3800, draws: 1, schatten: false },
                1: { tris: 150, draws: 1, schatten: false },
                fernform: "boden",
            },
            reed: {
                0: { tris: 2200, draws: 1, schatten: false },
                1: { tris: 300, draws: 1, schatten: false },
                fernform: "boden",
            },
            brush: {
                0: { tris: 3700, draws: 2, schatten: false },
                // L1 je Zweig ein Blatt (A2): bis 12 Ruten × (12 Rinde + 7 Zweige × 3) = 396
                1: { tris: 400, draws: 1, schatten: false },
                fernform: "boden",
            },
            deadwood: {
                0: { tris: 5400, draws: 1, schatten: false },
                1: { tris: 640, draws: 1, schatten: false },
                fernform: "boden",
            },
            // die Koralle (Riff im Bild): L0 die Äste als fünfseitige Röhren bzw. die Kuppel 24 × 10, L1 dreiseitig über jeden
            // zweiten Knoten bzw. 12 × 4 (eine Kuppel von Metern steht auf Schritt-Abstand in L1: 8 × 3 war ein Achteck); die Tafel
            // und die Weichkoralle Stiel + Scheibe (L0 24 Strahlen, die Tafel mit ihren Ästchen; L1 10), der Schutt seine Bruchstücke
            // (L0 vierseitig, L1 die Hälfte dreiseitig) — sie steht (kein Wiegen) und lebt nur unter Wasser
            coral: {
                0: { tris: 2600, draws: 1, schatten: false },
                1: { tris: 600, draws: 1, schatten: false },
                fernform: "boden",
            },
            // DIE GESTALTEN je Art (04.10.): wie viele verschiedene Individuen (Samen) eine Art in der Welt traegt —
            // die Zahlen, mit denen der Studio-Wald pflanzt (buildForest liest sie, Welt-Varianten-Wahl ebenso);
            // jede Gestalt ist ein Satz Koerper L0/L1 + EINE Karte. '*' = jede Art ohne eigene Zeile. Eine
            // Aenderung hier ist ein Wald-Re-Roll (der Studio-Wald zieht je Gestalt einen RNG()-Wurf). gras 2 = die zwei
            // Halm-Vorlagen des Studio-Walds (grassT) = die zwei Studio-Vorlagen der Nah-Wiese.
            // Der Waldboden (04.10.): die Nah-Streu zeichnet je Gestalt × Stufe × Stoff EINEN Befehl — zwei Gestalten
            // tragen die Massen-Arten (Farn · Schilf · Blume, der Klon fiele im Teppich auf), eine die amorphen und
            // seltenen (Gestrüpp · Totholz · Stumpf · Geröll · Karst); '*' = 16 hätte jede Art 16-fach gezeichnet.
            // buche 2 wie die Laubbäume, die sie ersetzt. Die Erle 1 (landmarken-9 8): sie steht in der Nische, die bis
            // landmarken-9 7 die Weide für sie trug (der nasse Saum, `_waldDart` baum_erle), und erbt deren Zahl — mit 2 trug sie
            // 2 Bestand-Gestalten und den Solitär (`_solitaerVon`), drei Körper je Stufe, die der Cache ohne Leser räumt und der
            // Faden neu baut (Fall-Wächter, 2 Kerne allein: 77 Aufträge · 232 s Worker gegen 1 · 12 s der Weide; die Probe
            // 610 s → 772 s, mit 1 Gestalt 631 s). Die Gattung trennt ihre Gestalt (Höhe, Schaft, Eikegel), nicht die Zahl
            // ihrer Individuen; die Krone (FOREST_PACK.crown erle 3,65 m statt der Weide 5,65 m) trägt ihr Maß und ihren Bestand.
            gestalten: {
                eiche: 2,
                fichte: 2,
                birke: 2,
                tanne: 2,
                kiefer: 2,
                erle: 1,
                weide: 1,
                mammut: 1,
                strauch: 1,
                gras: 2,
                buche: 2,
                karst: 1,
                totholz: 1,
                farn: 2,
                schilf: 2,
                gestruepp: 1,
                koralle_ast: 2,
                koralle_kuppel: 2,
                koralle_tafel: 2,
                weichkoralle: 2,
                korallenschutt: 2,
                totstamm: 1,
                stumpf: 1,
                wiederbewaldung: 1,
                weidenroeschen: 2,
                blume: 2,
                geroell: 1,
                "*": 16,
            },
        },
    },
    // Wald-Dichte (plantForest): variabel-radius Poisson, Zell-Raster `cell` m, Packung `pack` (Zentren
    // >= pack*(Ti+Tj) = Kronen-Schuechternheit), Kandidaten `dartsPerM2` (darts = R^2 * dartsPerM2). Die
    // Kronen-Radien je Art traegt EINE Tafel: phyto-core FOREST_PACK.crown, die gewachsene Krone (T2).
    density: {
        cell: 12,
        pack: 1.16,
        dartsPerM2: 1.2,
    },
    // Understory — der Raster-Abstand (m) je Schicht ueber den aktiven Radius: Gras dicht, Blumen mittel,
    // Buesche weit. AnazhRealm pflanzt dieselbe Wiese/Blumen/Buesche im selben Radius.
    understory: { grassStep: 0.72, flowerStep: 2.4, bushStep: 4.4 },
    // PLATZIERUNG — DIE DRITTE SCHNITTSTELLE DES NERVENSYSTEMS (Schoepfer: "wenn ich ein neues
    // Asset in der Vorlagedatei erstelle, wird automatisch erkannt wie oft es platziert wird").
    // Die Template->Welt-Uebersetzung lebte VERTEILT (lokale SCALE-Tabelle im phytogenesis-Wald +
    // hartkodierte Spiegel in AnazhRealm) — jetzt lebt sie HIER, EINMAL, editierbar: der Studio-
    // Wald liest sie selbst UND die get-render-config-Bruecke reicht sie AnazhRealm. Ein neuer
    // Preset-Eintrag in PRESETS + eine scale-Zeile hier = beide Welten platzieren ihn (Blueprint +
    // LODs folgen automatisch ueber get-recipes/buildInstance).
    //   scale        = Welt-Skala je Preset (die Templates sind klein gebaut, ~4m-Baum);
    //   treeScaleMul = der Wald-Zusatzfaktor NUR fuer Baeume (der 0.82 des Vorlagen-Walds);
    //   rarity       = Streu-Seltenheit 0..1 je Fels-/Kristall-Art (die Vorlage streut Kristalle
    //                  fast nie -> 0.05; AnazhRealms Formationen folgen diesem Regler).
    placement: {
        treeScaleMul: 0.82,
        scale: {
            gras: 0.24,
            blume: 0.27,
            strauch: 0.332,
            findling: 0.4,
            zacken: 0.34,
            basalt: 0.42,
            sediment: 0.4,
            kristalle: 0.15,
            birke: 4.03,
            eiche: 4.16,
            weide: 2.75,
            tanne: 4.26,
            fichte: 4.85,
            kiefer: 4.85,
            erle: 4.03,
            mammut: 4.31,
            buche: 4.0,
            karst: 2.4,
            totholz: 3.4,
            // Der Waldboden wird in Welt-Metern gebaut (Skala 1).
            farn: 1,
            schilf: 1,
            gestruepp: 1,
            koralle_ast: 1,
            koralle_kuppel: 1,
            koralle_tafel: 1,
            weichkoralle: 1,
            korallenschutt: 1,
            totstamm: 1,
            stumpf: 1,
            wiederbewaldung: 1,
            weidenroeschen: 1,
        },
        rarity: { kristalle: 0.05, basalt: 0.3, sediment: 0.35, findling: 0.6, zacken: 0.6 },
        // DAS BODEN-GESETZ (Waldboden 04.10.): wo jede Boden-Art wächst — EINE Zeile je Art, der EINE Auswerter
        // `__phytoCore.bodenGewicht` (Labor-Wald und Nah-Streu der Welt). ring = nah (die Nah-Streu der Welt und
        // der Boden des Labor-Walds) · wald (der Baum-Weg: das Labor pflanzt die Art mit dieser Zeile; die Welt setzt
        // stehendes Totholz nicht — Integration 05.10., die Genese-Zeile blieb gefallen); dichte = Pflanzen je 100 m²
        // bei vollem Gewicht; skala = [min, max]; hang = höchste
        // Neigung |∇h|; die Bänder [a, b, c, d] (Trapez): licht = Kronen-Licht 0..1 (Farn im Schatten, Blume im
        // Saum), feucht = Boden-Feuchte 0..1 (0 = gewöhnlicher Boden, 1 = Ufer/Niederung), ufer = m über dem Wasser
        // (negativ = Flachwasser — der Schilfgürtel steht im Wasser), fels = Steinigkeit 0..1. feuchtLicht = wie weit
        // Feuchte die Licht-Grenze einer Schatten-Art hebt (der Farn steht im feuchten Saum auch heller); weite = wie
        // weit die Nah-Streu der Welt die Art trägt (m, kleine Arten enden früher; ohne Zeile der ganze Nah-Ring).
        // labor: false = das Labor trägt die Art mit seinen eigenen Boden-Schichten (Blumen · Kies). leben = der Gewinn je
        // Einheit des Leben-Overlays am Ort (feld.K5: die gepflegte Wiese blüht auf, die abgeäste verliert ihre Blumen).
        boden: {
            // der Farn (vegetation.K3, w16-wald-innen): 36 je 100 m² decken bei vollem Gewicht 1 − e^(−0,36 · 1,15 m²) = 34 %
            // (Grundfläche der L0 r 0,6 m) — die Krautschicht des Buchenwalds 50–60 % (REF spec/abnahme/real-mischwald.json);
            // der Boden 0–2 m deckt im Mischwald (Stand ≥ 0,4, Wald-Gesetz flach) 0,051 → 0,291: unter dem geschlossenen Bestand
            // fällt das Licht am Boden 0,84 → 0,57, der Schatten-Farn wächst unter den Kronen
            farn: {
                ring: "nah",
                dichte: 36,
                skala: [0.75, 1.25],
                hang: 0.95,
                licht: [0.04, 0.16, 0.42, 0.72],
                feuchtLicht: 0.3,
            },
            gestruepp: {
                ring: "nah",
                dichte: 2.5,
                skala: [0.7, 1.3],
                hang: 1.0,
                licht: [0.22, 0.42, 0.82, 1.02],
                feucht: [-1, -0.5, 0.55, 0.88],
            },
            blume: {
                ring: "nah",
                dichte: 6,
                skala: [0.7, 1.3],
                hang: 0.8,
                weite: 18,
                licht: [0.4, 0.7, 1.5, 2],
                leben: 2,
                labor: false,
            },
            schilf: {
                ring: "nah",
                dichte: 40,
                skala: [0.8, 1.2],
                hang: 0.5,
                ufer: [-0.6, -0.3, 0.3, 0.9],
                licht: [0.25, 0.55, 1.5, 2],
            },
            totstamm: {
                ring: "nah",
                dichte: 0.5,
                skala: [0.7, 1.3],
                hang: 0.55,
                licht: [-1, -0.5, 0.45, 0.8],
            },
            stumpf: {
                ring: "nah",
                dichte: 0.4,
                skala: [0.75, 1.25],
                hang: 0.8,
                licht: [-1, -0.5, 0.6, 0.9],
            },
            // der Jungwuchs der Brandfläche (A139): 28 Horste zu 7 Sämlingen je 100 m² = 20 000/ha bei voller Deckung
            // (SUKZESSION.PIONIER_SOLL, Kashian et al. 2004); er steht nur in der Narbe (brand = der Kanal von SUKZESSION.pionier)
            wiederbewaldung: {
                ring: "nah",
                dichte: 28,
                skala: [0.8, 1.2],
                hang: 0.9,
                weite: 40,
                brand: "pionier",
                labor: false,
            },
            // das Weidenröschen zwischen den Sämlingen (A139): nach Jahren im Brand bis 40 Stängel je 100 m² in Trupps,
            // dicht ab Jahr 1, weichend unter den Pionieren (brand = der Kanal weidenroeschen von SUKZESSION.pionier)
            weidenroeschen: {
                ring: "nah",
                dichte: 40,
                skala: [0.6, 1.4],
                hang: 0.9,
                weite: 40,
                brand: "weidenroeschen",
                labor: false,
            },
            totholz: {
                ring: "wald",
                dichte: 0.06,
                skala: [0.85, 1.15],
                hang: 0.7,
                licht: [-1, -0.5, 0.5, 0.85],
            },
            // DIE KORALLE (karte2.leben.wasser.rhythmen#4 im Bild): die Riff-Bildner leben untergetaucht (`wasser`), wo das Riff
            // des Planeten steht (`riff`: die Deckung des Riffs der Welt gegen das volle Riff, phyto RIFF_GESETZ — außerhalb des
            // Riff-Gürtels 0) und das Licht am Bett trägt (`bettLicht`: der Anteil des Lichts der Oberfläche am Grund, e^(−Kd·z)
            // aus der Optik des Wassers am Ort). DIE GRENZE DES LICHTS: Riffe wachsen, solange der Grund ≥ 250 µE m⁻² s⁻¹ PAR
            // erhält (Kleypas 1997, Paleoceanography 12:533, `Imin`) — gegen ≈ 2 000 µE am Mittag der Oberfläche ein Anteil von
            // 0,125; die verzweigte Acropora steht im hellen Flachen (Anteil ≥ 0,25), die massive Kuppel (Porites) bis an die Grenze.
            // Nie trockenfallend: ufer bis −0,4 m.
            // DIE BRANDUNG (`brandung`, m/s): die größte Geschwindigkeit des Wassers am Grund im Sturm des Orts (u.brandung, gelaende-
            // core `seegangBett`: die Streichlänge des Orts, lineare Wellentheorie, das Brechen bei 0,78 der Tiefe). Eine Kolonie fällt,
            // wo die Spannung an ihrem Fuß die Festigkeit des Grunds übersteigt: u_grenz = √(σ_Grund / MPS) (Madin 2005, Diss. JCU,
            // Gl. 5.1; MPS die größte Spannung je Geschwindigkeit², nur von der Gestalt). Die MPS der mittleren Kolonie auf Lizard
            // Island: die Tafel (Acropora hyacinthus) 9,1 · die korymbose Acropora (A. gemmifera) 4,6 · die submassive (A. palifera)
            // 1,5 kN s² m⁻⁴; die Tafeln reichten bis an die Schwelle des größten Sturms (Madin & Connolly 2006, Nature 444:477), das
            // Maximum am Riffdach in 37 Jahren 3,6 m/s — die Kante der Tafel. Je Gestalt dieselbe Festigkeit: die Kante wächst mit
            // √(9,1/MPS) — die Acropora 5,1 m/s; die massive Kuppel fällt nicht (Gestalt-Index ≤ 4,5 fiel in 37 Jahren nie, erst der
            // Zyklon von 8–10 m/s). Die Kante ist ein weiches Band (die Hälfte der Kolonien fällt an ihr): von 0,7 bis 1,0 der Kante.
            // DIE TIEFE (bettLicht): die Acropora und die Tafel im hellen Flachen (der Riff-Hang oben), die Kuppel bis an die Grenze,
            // die Weichkoralle im Dämmer (die Terrasse von 20 m: Porites und Weichkorallen, Palmyra, PMC4949480) — im grellen Flachen
            // weicht sie. Der Schutt (die Bruchstücke toter Äste, mit Algen-Rasen) liegt, wo das Riff steht, bis an die Grenze des Lichts.
            // DIE DICHTE: das volle Riff (`riff` 1, RIFF_GESETZ.traegt 0,5 Deckung) deckt den Grund zur Hälfte, je Kolonie ihre
            // Grundfläche — die Acropora 32 × 0,95 m², die Kuppel 9 × 1,3 m², die Tafel 6 × 0,95 m², die Weichkoralle 6 × 0,2 m²
            // (49 m² je 100 m²); der Schutt 12 Flecken je 100 m² (je ⌀ ≈ 1 m: ein Zehntel des Grunds).
            koralle_ast: {
                ring: "nah",
                dichte: 32,
                skala: [0.7, 1.5],
                hang: 1.2,
                weite: 16,
                ufer: [-400, -300, -0.8, -0.4],
                wasser: true,
                riff: true,
                bettLicht: [0.18, 0.3, 2, 3],
                brandung: [-2, -1, 3.6, 5.1],
                labor: false,
            },
            koralle_kuppel: {
                ring: "nah",
                dichte: 9,
                skala: [0.5, 1.3],
                hang: 1.2,
                weite: 16,
                ufer: [-400, -300, -0.8, -0.4],
                wasser: true,
                riff: true,
                bettLicht: [0.09, 0.15, 2, 3],
                labor: false,
            },
            koralle_tafel: {
                ring: "nah",
                dichte: 6,
                skala: [0.6, 1.4],
                hang: 0.8,
                weite: 16,
                ufer: [-400, -300, -1.2, -0.8],
                wasser: true,
                riff: true,
                bettLicht: [0.15, 0.25, 2, 3],
                brandung: [-2, -1, 2.5, 3.6],
                labor: false,
            },
            weichkoralle: {
                ring: "nah",
                dichte: 6,
                skala: [0.7, 1.4],
                hang: 1.2,
                weite: 16,
                ufer: [-400, -300, -1.2, -0.8],
                wasser: true,
                riff: true,
                bettLicht: [0.05, 0.09, 0.35, 0.6],
                brandung: [-2, -1, 2.5, 3.6],
                labor: false,
            },
            korallenschutt: {
                ring: "nah",
                dichte: 12,
                skala: [0.7, 1.3],
                hang: 1.4,
                weite: 16,
                ufer: [-400, -300, -0.8, -0.4],
                wasser: true,
                riff: true,
                bettLicht: [0.09, 0.15, 2, 3],
                labor: false,
            },
            geroell: {
                ring: "nah",
                dichte: 1,
                skala: [0.18, 0.4],
                hang: 1.4,
                weite: 12,
                fels: [0.46, 0.62, 1.5, 2],
                labor: false,
            },
        },
    },
    // DER BÄCKER-SPEC („Drähte statt Kopien" 08.07., Studio-Vertrag B2): das Atlas-Rezept des
    // 8-Winkel-Impostors als DATEN — Blickwinkel + Zell-Maße. Der EINE Bäcker (der Welt-Renderer,
    // `_karteWeltBacken`, pipeline.K2) liest sie; wer die Fern-Karten-Auflösung ändert,
    // ändert sie HIER, nirgends sonst.
    // DIE HEBUNGS-RINGE (lod.K3, additiv): die Blick-Hebungen der Welt-Karte in Grad, aufsteigend — je Hebung ein Ring
    // der `views` Peilungen in derselben Schicht; der Ring 0° in voller Zelle, jeder andere in 1/ringTeiler je Achse
    // (DIE ATLAS-DIÄT: ¼ der Zellfläche, ringTeiler Ansichten je Zeile). Das Labor zeigt den Ring 0°.
    impostor: { views: 8, cellW: 128, cellH: 256, hebungen: [-20, 0, 40, 80], ringTeiler: 2 },
};

// DIE HALM-BIEGUNG des Labors (Gras, Blumen-Stiel): der Halm kippt starr um seinen Fuß. Der Baum liest sie nicht mehr
// (K19: `baumWindGlsl`); die Wiese der Welt liest ihr eigenes Gesetz (`_windSwayOffset`).
function halmBiegung(foliage) {
    return (
        "vec2 _wd=normalize(uWindDir.xz+vec2(1e-4));\nfloat _travel=dot(_wd,_iw)*0.030 - uTime*1.15;\nfloat _gust=(0.55+0.45*sin(_travel)+0.16*sin(_travel*0.5+1.3))*uGust;\nfloat _theta=clamp(_sw*uWindStrength*_gust*0.9,-1.5,1.5);\nfloat _R=max(transformed.y,0.0);\nfloat _cc=cos(_theta),_ss=sin(_theta);\n#ifdef USE_INSTANCING\n vec3 _ix=normalize(instanceMatrix[0].xyz); vec3 _iz=normalize(instanceMatrix[2].xyz);\n vec2 _wdL=vec2(dot(vec3(_wd.x,0.0,_wd.y),_ix),dot(vec3(_wd.x,0.0,_wd.y),_iz));\n#else\n vec2 _wdL=_wd;\n#endif\ntransformed.x+=_wdL.x*(_R*_ss);\ntransformed.z+=_wdL.y*(_R*_ss);\ntransformed.y-=_R*(1.0-_cc);\n" +
        (foliage
            ? "float _fl=sin(_travel*3.1+_ph*0.8)+0.6*sin(_travel*5.7+_ph*2.3); transformed+=normal*_fl*0.05*min(uWindStrength*1.7,1.9)*(_sw*0.35+0.55); transformed.x+=_wdL.x*_fl*0.035*(_sw*0.4+0.4); transformed.z+=_wdL.y*_fl*0.035*(_sw*0.4+0.4);\n"
            : "")
    );
}
// DER WIND DES BAUMS IM LABOR (K19): derselbe Term wie Rinde und Laub der Welt (phyto-core `windAusschlag`, hier über der
// GLSL-Algebra WIND_GLSL) — Stamm, Ast und Blatt je mit ihrer Frequenz, die Last aus der Wind-Zeile (uWindStrength: 0,06
// ruhig · 1 Sturm), die wandernde Böe aus WIND_GESETZ.boe, f0 = kF · δ / H mit H = Vorlagen-Höhe × Welt-Skala. Der
// Bestand trägt Höhe und δ je Klon (aWindB, `windStempel` in phytogenesis), die Einzel-Ansicht als Uniform (uWindBaum).
// Ein Klon ohne Stempel steht still (sichtbar, nie ein geratener Wert).
function baumWindGlsl(foliage) {
    const PC = self.__phytoCore,
        W = PC.WIND_GESETZ,
        B = W.boe,
        G = PC.WIND_GLSL;
    const e = {
        t: "uTime",
        U: "uWindStrength",
        g: "_wG",
        f0: "_wF0",
        H: "_wHm",
        zeta: "_wZeta",
        rho: "_wRho",
        phi: "_wPhi",
        psi: "_wPsi",
    };
    const w = self.__phytoCore.windAusschlag(G, e, foliage);
    return (
        "#ifdef USE_INSTANCING\n float _wHt=max(aWindB.x,1e-3); float _wDl=aWindB.y; float _wSk=_isy; float _wAn=step(0.001,aWindB.x); vec3 _wPw=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz; vec3 _ix=normalize(instanceMatrix[0].xyz); vec3 _iz=normalize(instanceMatrix[2].xyz);\n#else\n float _wHt=max(uWindBaum.x,1e-3); float _wDl=uWindBaum.y; float _wSk=max(uWindBaum.z,1e-3); float _wAn=1.0; vec3 _wPw=(modelMatrix*vec4(transformed,1.0)).xyz; vec3 _ix=vec3(1.0,0.0,0.0); vec3 _iz=vec3(0.0,0.0,1.0);\n#endif\n" +
        "vec2 _wd=normalize(uWindDir.xz+vec2(1e-4)); vec2 _wdL=vec2(dot(vec3(_wd.x,0.0,_wd.y),_ix),dot(vec3(_wd.x,0.0,_wd.y),_iz));\n" +
        // das Labor weht im Sturm (U = 1): die Böe zieht mit ihrem Tempo (phyto-core `boeTempo`, Taylor), ω = k · U_c
        "float _wHm=max(_wHt*_wSk,0.5); float _wOrt=dot(_wPw.xz,_wd); float _wG=sin(uTime*" +
        G.k(B.k * PC.boeTempo(1)) +
        "-_wOrt*" +
        G.k(B.k) +
        ")*" +
        G.k(B.amp) +
        "+" +
        G.k(B.mitte) +
        "; float _wF0=_wDl*" +
        G.k(W.kF) +
        "/_wHm; float _wZeta=transformed.y/_wHt; float _wRho=length(transformed.xz)/_wHt; float _wPhi=-_wOrt*" +
        G.k(B.k) +
        "; float _wPsi=(transformed.x*1.7+transformed.y*0.9+transformed.z*1.3)/_wHt*6.2832;\n" +
        "float _wQ=" +
        w.quer +
        "*_wAn/_wSk; float _wHo=" +
        w.hoch +
        "*_wAn/_wSk;\ntransformed.x+=_wdL.x*_wQ; transformed.z+=_wdL.y*_wQ; transformed.y+=_wHo;\n" +
        (foliage ? "transformed+=normalize(normal)*(" + w.flattern + "*_wAn/_wSk);\n" : "")
    );
}
// DER HALM IM JAHR IM LABOR (w26-winter-fichte, additiv): derselbe Term wie der Gras-Stoff der Welt (phyto-core `halmImJahr`,
// hier über der GLSL-Algebra WIND_GLSL) — der Halm kürzt sich längs seiner Achse um seinen Fuß (aCenter x/z, y 0), Höhe und
// Neigung × uHalm, die Breite bleibt; die Ähre (aCenter y > 0, der Fuß ihres Stängels, geboren in emitGrass) kürzt als
// Ganzes. Bis w26 staute das Labor nur y (`transformed.y *= uHalm`).
function halmJahrGlsl() {
    const PC = self.__phytoCore;
    const J = PC.halmImJahr(PC.WIND_GLSL, "_hHa", "_hO.x", "_hO.y", "_hO.z", "objectNormal.x", "objectNormal.z", "_hAe");
    return (
        "{float _hHa=clamp(uHalm,0.0,1.0); vec3 _hF=vec3(aCenter.x,0.0,aCenter.z); vec3 _hO=transformed-_hF; float _hAe=step(0.0001,aCenter.y);\n" +
        "transformed=_hF+vec3(" + J.x + "," + J.y + "," + J.z + ");}\n"
    );
}
// `krone` (K68-N1): das Laub einer Krone (emitTreeRezept: Karte, Klinge, Nadel) trägt die Normale der Krone (phyto-core
// kronenNormalen) und liest sie FLIP-FREI — die doppelseitige Rückseite kehrte sie nach innen (die Welt: `_laubStoffNormale`).
function injectWind(mat, foliage, isGrass, baum, krone) {
    mat.onBeforeCompile = function (sh) {
        sh.uniforms.uTime = WIND.uTime;
        if (baum) sh.uniforms.uWindBaum = WIND.uWindBaum;
        sh.uniforms.uWindStrength = WIND.uWindStrength;
        sh.uniforms.uWindDir = WIND.uWindDir;
        sh.uniforms.uGust = WIND.uGust;
        sh.uniforms.uLeafPresence = SEASON.uLeafPresence;
        sh.uniforms.uBloom = SEASON.uBloom;
        sh.uniforms.uSeasonMul = SEASON.uSeasonMul;
        if (isGrass) sh.uniforms.uHalm = SEASON.uHalm;
        sh.uniforms.uLodMaskOn = _lodU.uLodMaskOn;
        sh.uniforms.uLodRef = _lodU.uLodRef;
        sh.uniforms.uDitherT = _lodU.uDitherT;
        for (const u of ["uLodD0", "uLodD1", "uLodFade", "uLodFade0"]) sh.uniforms[u] = _lodU[u];
        sh.vertexShader = sh.vertexShader.replace(
            "#include <common>",
            "#include <common>\nattribute vec3 aWind;\nattribute vec3 aCenter;\nattribute float aType;\nattribute float aLodLevel;\nattribute float aH0;\nattribute float aH0L;\nuniform float uTime,uWindStrength,uGust,uLeafPresence,uBloom,uLodRef;\nuniform vec3 uWindDir;\nvarying float vLod;\nvarying float vLodD;\nvarying float vLodDL;" +
                (baum ? "\nattribute vec2 aWindB;\nuniform vec3 uWindBaum;" : "") +
                (foliage
                    ? "\nvarying float vSeasW;\nvarying vec3 vTintI;" +
                      (isGrass ? "\nattribute vec3 aTintI;\nvarying vec2 vHalmUv;" : "")
                    : "") +
                (isGrass ? "\nuniform float uHalm;" : "")
        ); // FIX v27: vTintI = Per-Instanz-Farbvarianz. FIX v30: aH0L = BLATT-Sichthoehe (bei grossen Baeumen gekappt) -> Laub-LOD folgt der ABSOLUTEN Distanz, Skelett-LOD weiter der Baumgroesse. Ein 30cm-Blatt ist bei 80m unsichtbar klein, egal wie gross sein Baum ist.
        sh.vertexShader = sh.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\nfloat wT=aType;\n" +
                (foliage ? "vSeasW=(wT==" + SAISON_GESETZ.typ.laub.toFixed(1) + "||wT==" + SAISON_GESETZ.typ.bluete.toFixed(1) + ")?1.0:0.0;\n" : "") +
                "float pres=(wT==" + SAISON_GESETZ.typ.laub.toFixed(1) + ")?uLeafPresence:(wT==" + SAISON_GESETZ.typ.bluete.toFixed(1) + "?uBloom:1.0);\ntransformed=mix(aCenter,transformed,clamp(pres,0.0,1.0));\nfloat _sw=aWind.x,_ph=aWind.y,_om=aWind.z;\n" +
                // die Gestalt des Halms im Jahr (SAISON_GESETZ `ha`): der Halm kuerzt sich um seinen Fuss (`halmJahrGlsl`), VOR dem Wind
                (isGrass ? halmJahrGlsl() : "") +
                "#ifdef USE_INSTANCING\n vec2 _iw=instanceMatrix[3].xz;\n#else\n vec2 _iw=vec2(0.0);\n#endif\n" +
                "vLod=aLodLevel;\n#ifdef USE_INSTANCING\n float _isy=length(instanceMatrix[1].xyz); float _cd=length(cameraPosition.xz-_iw); float _lk=(aH0>0.001)?min(uLodRef/(aH0*_isy),1.0):1.0; vLodD=_cd*_lk; float _lkL=(aH0L>0.001)?min(uLodRef/(aH0L*_isy),1.0):1.0; vLodDL=_cd*_lkL;\n#else\n vLodD=length(cameraPosition.xz-_iw); vLodDL=vLodD;\n#endif\n" +
                (foliage
                    ? isGrass
                        ? "vTintI=aTintI;\nvHalmUv=uv;\n"
                        : "#ifdef USE_INSTANCING\n{float _th=fract(sin(dot(_iw,vec2(127.1,311.7)))*43758.5453);float _th2=fract(sin(dot(_iw,vec2(269.5,183.3)))*43758.5453);float _lu=(_th-0.5)*0.22,_hu=(_th2-0.5)*0.18;vTintI=vec3(_lu+_hu*0.6,_lu,_lu-_hu*0.6);}\n#else\n vTintI=vec3(0.0);\n#endif\n"
                    : "") /* FIX v27: Baum-Tint aus hash(Weltposition) — identisch fuer L0/L1 UND das Billboard (gleicher Hash im Impostor-Shader) -> die Kronenfarbe eines Baums bleibt ueber alle LOD-Stufen konstant; kompaktierungssicher; Studio (non-instanced) exakt neutral */ +
                (baum ? baumWindGlsl(foliage) : halmBiegung(foliage)) +
                (isGrass
                    ? "float _gd=distance(cameraPosition.xz,_iw); transformed=mix(aCenter,transformed,1.0-smoothstep(44.0,58.0,_gd));\n"
                    : "")
        ); // Gras-LOD: schrumpft mit Distanz weich in den Boden (kein Pop)
        sh.fragmentShader = sh.fragmentShader.replace(
            "void main() {",
            "uniform float uLodMaskOn; uniform float uDitherT; uniform float uLodD0,uLodD1,uLodFade,uLodFade0; varying float vLod; varying float vLodD; varying float vLodDL;\nvoid main() {\n if(uLodMaskOn>0.5 && vLod>0.5){ float _dh=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715)))+uDitherT);" +
                // die Bänder am Auge als Uniforms (foundry-bruecke `lodAmAuge`, foundry-core `baumBaenderAmAuge`) — nie gebacken
                " float _f1=clamp((vLodD-(uLodD1-uLodFade))/uLodFade,0.0,1.0);" +
                " float _f0=clamp((vLodDL-(uLodD0-uLodFade0))/uLodFade0,0.0,1.0);" +
                " float _f1o=clamp(_f1*2.0-1.0,0.0,1.0);" +
                (foliage
                    ? " if(vLod<1.5){ if(clamp(_f0*2.0-1.0,0.0,1.0)>=_dh)discard; } else { if(min(_f0*2.0,1.0)<_dh)discard; if(_f1o>=_dh)discard; } }"
                    : " if(vLod<1.5){ if(_f0>=_dh)discard; } else { if(_f0<_dh)discard; if(_f1o>=_dh)discard; } }")
        );
        /* FIX v37: LAUB = UEBERLAPPENDE RAMPEN statt Partition (Nutzer-Vorschlag = Profi-Muster fuer Stufen mit
         KONSTRUKTIV verschiedener Abdeckung): die neue Stufe ist bei Bandmitte VOLL da (rein: min(2f,1)), die alte
         weicht erst danach (raus: max(2f-1,0)) -> Deckung = Vereinigung >= Maximum, nie durchschaubar; Doppelung
         loest der Tiefentest (opak+AlphaTest). RINDE bleibt PARTITION: L0/L1-Zylinder liegen deckungsgleich bei
         verschiedener Tessellation — Union hiesse Z-Fighting auf jedem Stamm im Band. Fern-Ausblendung (_f1o)
         ueberall verzoegert: das Billboard liegt tiefen-versetzt dahinter, Union ist dort fight-frei. */
        if (foliage) {
            sh.uniforms.uStructDepth = _folDepthU.uStructDepth;
            sh.uniforms.uHalfRes = _folDepthU.uHalfRes;
            sh.uniforms.uFolEnable = _folDepthU.uFolEnable;
            sh.fragmentShader = sh.fragmentShader.replace(
                "void main() {",
                "uniform sampler2D uStructDepth; uniform vec2 uHalfRes; uniform float uFolEnable;\nuniform vec3 uSeasonMul; varying float vSeasW; varying vec3 vTintI;\nvoid main() {\n if(uFolEnable>0.5){ float _sd=texture2D(uStructDepth, gl_FragCoord.xy/uHalfRes).x; if(gl_FragCoord.z > _sd+0.0006) discard; }"
            ); // Laub hinter Struktur wird verdeckt (Halb-Aufloesungs-Pass)
            sh.fragmentShader = sh.fragmentShader.replace(
                "#include <color_fragment>",
                "#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(1.0),uSeasonMul,vSeasW);\ndiffuseColor.rgb*=clamp(vec3(1.0)+vTintI,0.0,2.0);"
            ); // SAISON OHNE REBUILD + FIX v27: Per-Instanz-Tint (Baum: Positions-Hash; Gras: Licht x Feuchte x Jitter) -> kein Teppich-/Klon-Look mehr
            // DAS LAUB-LICHT (K19, phyto-core `laubDurchlass`): jedes direkte Licht trägt nach der Physik des Stoffs den
            // Durchlass des Blatts — die Rückseite eines besonnten Blatts leuchtet mit Albedo × tau × max(−N·L, 0) und der
            // Vorwärts-Keule; Licht-Farbe und Schatten aus der Licht-Kette (directLight.color), dieselbe Lambert-Normierung
            // wie RE_Direct_Physical. Derselbe Term ist der Laub-Stoff der Welt; die Fresnel-Aufhellung des Laubs ist gefallen.
            // DER HALM (w4-wiese-nah, HALM_GESETZ) liest dasselbe Laub-Licht (der Halm ist ein dünnes Blatt, nie eine Nadel) und
            // dazu je Pixel seinen Querschnitt, seine Adern und seine Narbe aus vHalmUv — dieselben Terme wie der Welt-Stoff
            // (`_halmStoff`), hier über der GLSL-Algebra; der Fresnel-Saum des Grases (rim 2,5/4,0) ist gefallen.
            const PC = self.__phytoCore,
                G = PC.WIND_GLSL,
                LL = PC.LAUB_LICHT;
            const term = PC.laubDurchlass(G, "_nl", "_vl", "_nadel");
            sh.fragmentShader = sh.fragmentShader.replace(
                "#include <lights_physical_pars_fragment>",
                "#include <lights_physical_pars_fragment>\n" +
                    (isGrass ? "varying vec2 vHalmUv;\n" : "") +
                    "void RE_Direct_Laub( const in IncidentLight directLight0, const in GeometricContext geometry, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {\n IncidentLight directLight = directLight0;\n" +
                    (isGrass
                        ? " vec3 _oben = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );\n directLight.color *= " +
                          PC.halmNarbe(G, "vHalmUv.y", "dot( directLight.direction, _oben )").direkt +
                          ";\n"
                        : "") +
                    " RE_Direct_Physical( directLight, geometry, material, reflectedLight );\n float _nl = dot( geometry.normal, directLight.direction );\n float _vl = -dot( geometry.viewDir, directLight.direction );\n" +
                    (isGrass
                        ? " float _nadel = 0.0;\n"
                        : "#ifdef USE_UV\n float _nadel = step( " +
                          LL.nadelAbU.toFixed(4) +
                          ", vUv.x );\n#else\n float _nadel = 0.0;\n#endif\n") +
                    " vec3 _irr = directLight.color * " +
                    term +
                    ";\n#ifndef PHYSICALLY_CORRECT_LIGHTS\n _irr *= PI;\n#endif\n reflectedLight.directDiffuse += _irr * RECIPROCAL_PI * material.diffuseColor;\n}\n#undef RE_Direct\n#define RE_Direct RE_Direct_Laub"
            );
            if (isGrass) {
                sh.fragmentShader = sh.fragmentShader
                    .replace("void main() {", "void main() {\n float _hfw = fwidth( vHalmUv.x );")
                    .replace(
                        "#include <color_fragment>",
                        "#include <color_fragment>\ndiffuseColor.rgb *= " + PC.halmAder(G, "vHalmUv.x", "_hfw") + ";"
                    )
                    .replace(
                        "#include <normal_fragment_maps>",
                        "#include <normal_fragment_maps>\n{ vec3 _n0 = normalize( vNormal ); vec3 _q = cross( normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ), _n0 ); float _ql = length( _q ); vec3 _t = _q / max( _ql, 1e-4 ) * smoothstep( 0.02, 0.12, _ql ); normal = normalize( _n0 - _t * " +
                            PC.halmQuer(G, "vHalmUv.x", "_hfw") +
                            " ) * faceDirection; }"
                    )
                    .replace(
                        "#include <aomap_fragment>",
                        "#include <aomap_fragment>\n{ float _hh = " +
                            PC.halmNarbe(G, "vHalmUv.y", "1.0").himmel +
                            "; reflectedLight.indirectDiffuse *= _hh; reflectedLight.indirectSpecular *= _hh; }"
                    );
            }
            // DIE BLATT-UNTERSEITE (phyto-core BLATT_UNTERSEITE, 05.10.): die gesehene FLÄCHE nach unten gewandt (K68-N1: die
            // Fläche aus den Ableitungen, zum Auge gewandt — nie die Licht-Normale, die an der Krone die Krone ist) → heller
            // und matter. Laub und Blüte, nie Gras; dieselben Zahlen liest der Laub-Stoff der Welt (`_laubUnterseite`).
            // DIE KRONE FLIP-FREI (K68-N1): nach normal_fragment_begin trägt `normal` wieder die Normale der Krone ohne Seite.
            if (!isGrass) {
                const BU = self.__phytoCore.BLATT_UNTERSEITE;
                if (krone)
                    sh.fragmentShader = sh.fragmentShader.replace(
                        "#include <normal_fragment_begin>",
                        "#include <normal_fragment_begin>\n#ifndef FLAT_SHADED\n normal = normalize( vNormal );\n#endif"
                    );
                sh.fragmentShader = sh.fragmentShader.replace(
                    "#include <normal_fragment_maps>",
                    "#include <normal_fragment_maps>\n{ float _ny=dot(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),normalize((viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz)); float _uw=clamp(0.5-_ny*" +
                        BU.steil.toFixed(3) +
                        ",0.0,1.0); float _ul=dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)); diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,vec3(_ul)," +
                        BU.grau.toFixed(3) +
                        ")*" +
                        BU.hell.toFixed(3) +
                        ",_uw); }"
                );
            }
        }
    };
    mat.customProgramCacheKey = function () {
        return (
            "wind_" +
            (foliage ? (isGrass ? "grass_halm" : "fol_v10seite" + (krone ? "_krone" : "")) : "bark") +
            "_v9overlap"
        );
    };
    return mat;
}

function __mkCanvas(w, h) {
    if (typeof document !== "undefined") {
        const c = document.createElement("canvas");
        if (w) c.width = w;
        if (h) c.height = h;
        return c;
    }
    return new OffscreenCanvas(w || 1, h || 1);
}

function makeBarkNormal() {
    const N = 512,
        c = __mkCanvas();
    c.width = c.height = N;
    // DIE CPU-LEINWAND (B3a): die Normale ist ein fertiges Bild aus dem Speicher — auf der GPU-Leinwand wartete ihr
    // putImageData im Studio-Faden auf den GPU-Prozess (Radeon kalt 2,27 s je Faden, vor dem Buch). Dieselben Bytes.
    const x = c.getContext("2d", { willReadFrequently: true });
    const img = x.createImageData(N, N);
    const h = new Float32Array(N * N);
    let s = mulberry32(99);
    // DIE SCHREIB-REGEL DES FLOAT32ARRAY (K60-2, Byte-Beweis): ein Index, der keine ganze Zahl ist, schreibt nichts (die
    // Spezifikation verwirft ihn, sein Lesen ist undefined) — die Kerne laufen ab -w bzw. -r, und eine gebrochene Breite
    // trifft so keinen Texel. Bis K60-2 nahm jeder solche Zugriff den langsamen Pfad der Eigenschafts-Namen: 1,3 s je Faden
    // allein, 2,0–3,1 s, wenn die acht Studio-Fäden beim Start zugleich rechneten (Radeon kalt, vor dem Buch und vor jeder
    // Karte). Jetzt fragt jeder Zugriff zuerst, ob er schreibt — dieselben Bytes (sha 039367ab31640d7f, 1 048 576 Bytes).
    // Von den 1 181 630 Kern-Zugriffen der Saat 99 schreibt keiner: die Rinde trägt allein ihr Rauschen. Die Kerne auf ganze
    // Texel zu legen, ändert das Bild — ein Re-Mint, der Vertrags-Akt des Studios.
    const ganz = (k) => k === Math.floor(k);
    for (let i = 0; i < 300; i++) {
        const cx = s() * N,
            w = 1 + s() * 3.5,
            dep = 0.6 + s() * 0.7; // vertikale Hauptfissuren
        for (let y = 0; y < N; y++) {
            const wob = Math.sin(y * 0.05 + i) * 4 + Math.sin(y * 0.013 + i * 2.1) * 7;
            const px = Math.floor(cx + wob);
            for (let d = -w; d <= w; d++) {
                const xx = (((px + d) % N) + N) % N;
                const k = y * N + xx;
                if (ganz(k)) h[k] -= Math.exp(-(d * d) / (w * w)) * dep;
            }
        }
    }
    for (let i = 0; i < 95; i++) {
        const cy = s() * N,
            len = N * (0.2 + s() * 0.5),
            x0 = s() * N,
            w = 0.8 + s() * 2.0,
            dep = 0.5 + s() * 0.6; // horizontale Querrisse -> Platten
        for (let t = 0; t < len; t++) {
            const wob = Math.sin(t * 0.06 + i) * 3;
            const yy = Math.floor(cy + wob),
                xx = ((Math.floor(x0 + t) % N) + N) % N;
            for (let d = -w; d <= w; d++) {
                const y2 = (((yy + d) % N) + N) % N;
                const k = y2 * N + xx;
                if (ganz(k)) h[k] -= Math.exp(-(d * d) / (w * w)) * dep;
            }
        }
    }
    for (let i = 0; i < 1500; i++) {
        const px = Math.floor(s() * N),
            py = Math.floor(s() * N),
            r = 2 + s() * 5,
            amp = (s() - 0.5) * 0.55; // Knubbel/Rauheit
        for (let dy = -r; dy <= r; dy++)
            for (let dx = -r; dx <= r; dx++) {
                const xx = (((px + dx) % N) + N) % N,
                    yy = (((py + dy) % N) + N) % N;
                const k = yy * N + xx;
                if (ganz(k)) h[k] += Math.exp(-(dx * dx + dy * dy) / (r * r)) * amp;
            }
    }
    for (let i = 0; i < h.length; i++) h[i] += (s() - 0.5) * 0.18;
    const G = 6.5; // staerkerer Gradient -> tiefere Normalen
    for (let y = 0; y < N; y++)
        for (let xx = 0; xx < N; xx++) {
            const dx = (h[y * N + ((xx + 1) % N)] - h[y * N + ((xx - 1 + N) % N)]) * G;
            const dy = (h[((y + 1) % N) * N + xx] - h[((y - 1 + N) % N) * N + xx]) * G;
            const l = Math.sqrt(dx * dx + dy * dy + 1);
            const p = (y * N + xx) * 4;
            img.data[p] = ((dx / l) * 0.5 + 0.5) * 255;
            img.data[p + 1] = ((dy / l) * 0.5 + 0.5) * 255;
            img.data[p + 2] = (1 / l) * 255;
            img.data[p + 3] = 255;
        }
    x.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 7);
    return t;
}

function buildMaterials() {
    if (!barkNormalTex) barkNormalTex = makeBarkNormal();
    barkMat = injectWind(
        new THREE.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.93,
            metalness: 0,
            normalMap: barkNormalTex,
            normalScale: new THREE.Vector2(0.85, 0.85),
        }),
        false,
        false,
        true
    );
    barkMatBirch = injectWind(
        new THREE.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.74,
            metalness: 0,
            normalMap: barkNormalTex,
            normalScale: new THREE.Vector2(0.1, 0.1),
        }),
        false,
        false,
        true
    );
    foliageMat = injectWind(
        new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0, side: THREE.DoubleSide }),
        true,
        false,
        true
    );
    // DAS KLINGEN-LAUB DER KRONE (K68-N1): Klinge und Nadel eines Baums und Strauchs tragen die Normale der Krone — ihr Stoff
    // liest sie flip-frei; Farn, Blüte, Schilf und Gestrüpp (foliageMat) tragen ihre eigene Fläche und lesen die Seite.
    foliageMatKrone = injectWind(
        new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0, side: THREE.DoubleSide }),
        true,
        false,
        true,
        true
    );
    foliageMatTex = injectWind(
        new THREE.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.62,
            metalness: 0,
            side: THREE.DoubleSide,
            alphaTest: 0.5,
        }),
        true,
        false,
        true,
        true
    ); // FIX v31: MULTI-BLATT-KARTEN — ein Quad traegt ~6 GEMALTE Blaetter aus _leafAtlas (map wird nach dem Malen gesetzt). map haelt den WERT um sein Mittel `wert` (bakeLeafAtlasBild; color = 1/wert teilt ihn heraus), die Artfarbe kommt wie ueberall aus vertexColors -> Saison/Tint-Pipeline unveraendert. 28 Dreiecke je Blatt werden 2 je ~6 Blaetter (Faktor ~14 im Mittelfeld).
    // DER HALM (HALM_GESETZ, w4-wiese-nah): die Cuticula als Rauheit, der Himmel ganz — die Tiefe der Narbe verdeckt ihn
    // (`halmNarbe`, uv.y); bis dahin trug jeder Halm 18 % des Himmels, die Spitze im Licht wie der Fuß im Grund.
    grassMat = injectWind(
        new THREE.MeshStandardMaterial({
            vertexColors: true,
            roughness: self.__phytoCore.HALM_GESETZ.rauheit,
            metalness: 0,
            side: THREE.DoubleSide,
        }),
        true,
        true
    );
    stemMat = injectWind(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0 }), false);
    // DER SCHATTEN-STOFF (S3, 09.10.): der Schatten-Teil der Baum-L1 (`teil: "schatten"`, aDeckt) wirft nur in der Welt (der
    // Wirt zeichnet ihn mit EINEM Schatten-Stoff in den Kaskaden) — im Labor ist er unsichtbar, die Stufe wirft dort selbst.
    schattenMat = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide, alphaTest: 0.5 });
}

function weldNormals(geo, eps) {
    // EINE HAUT: mittelt Normalen ueber raeumlich zusammenfallende Vertices verschiedener Teilstuecke -> keine harte Kante Wurzel/Ast<->Stamm
    const pos = geo.attributes.position,
        n = pos.count;
    geo.computeVertexNormals();
    const nrm = geo.attributes.normal;
    const map = new Map(),
        q = (v) => Math.round(v / eps);
    for (let i = 0; i < n; i++) {
        const k = q(pos.getX(i)) + "|" + q(pos.getY(i)) + "|" + q(pos.getZ(i));
        let e = map.get(k);
        if (!e) {
            e = { x: 0, y: 0, z: 0, idx: [] };
            map.set(k, e);
        }
        e.x += nrm.getX(i);
        e.y += nrm.getY(i);
        e.z += nrm.getZ(i);
        e.idx.push(i);
    }
    for (const e of map.values()) {
        if (e.idx.length < 2) continue;
        const l = Math.hypot(e.x, e.y, e.z) || 1,
            x = e.x / l,
            y = e.y / l,
            z = e.z / l;
        for (const i of e.idx) nrm.setXYZ(i, x, y, z);
    }
    nrm.needsUpdate = true;
}

function addMerged(geos, mat, weld) {
    if (!geos || !geos.length) return;
    let merged = null;
    try {
        merged = __phytoCore.geoVerschmelzen(geos);
    } catch (e) {
        merged = null;
    }
    if (!merged) return;
    if (weld) weldNormals(merged, 0.04);
    const m = new THREE.Mesh(merged, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    subject.add(m);
    return m;
}

function pushSegment(arr, p0, p1, r0, r1, radial, sway0, sway1, phase, omega, col0, col1, type, barkTex) {
    const dir = vsub(p1, p0);
    const len = Math.hypot(dir[0], dir[1], dir[2]);
    if (len < 1e-5) return;
    const d = [dir[0] / len, dir[1] / len, dir[2] / len];
    const g = new THREE.CylinderGeometry(r1, r0, len, radial, 1, true);
    g.translate(0, len / 2, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(d[0], d[1], d[2])
    );
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q));
    g.translate(p0[0], p0[1], p0[2]);
    const pos = g.attributes.position,
        n = pos.count;
    const aw = new Float32Array(n * 3),
        ac = new Float32Array(n * 3),
        at = new Float32Array(n),
        cl = new Float32Array(n * 3);
    const mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2];
    const bu = barkTex ? perp(d) : null,
        bv = barkTex ? vnorm(vcross(d, bu)) : null,
        ns = barkTex ? Math.max(6, Math.round((r0 + r1) * 0.5 * 42)) : 0;
    for (let i = 0; i < n; i++) {
        const vx = pos.getX(i),
            vy = pos.getY(i),
            vz = pos.getZ(i);
        const f = clamp(((vx - p0[0]) * d[0] + (vy - p0[1]) * d[1] + (vz - p0[2]) * d[2]) / len, 0, 1);
        const sv = sway0 + (sway1 - sway0) * f;
        aw[i * 3] = sv;
        aw[i * 3 + 1] = sv * 1.5 + vx * 0.6 + vz * 0.6;
        aw[i * 3 + 2] = clamp(2.6 - sv * 1.6, 0.5, 2.6);
        ac[i * 3] = mid[0];
        ac[i * 3 + 1] = mid[1];
        ac[i * 3 + 2] = mid[2];
        at[i] = type;
        let cr = lerp(col0.r, col1.r, f),
            cg = lerp(col0.g, col1.g, f),
            cb = lerp(col0.b, col1.b, f);
        if (barkTex) {
            const ox = vx - p0[0],
                oy = vy - p0[1],
                oz = vz - p0[2];
            const au = ox * bu[0] + oy * bu[1] + oz * bu[2],
                av = ox * bv[0] + oy * bv[1] + oz * bv[2];
            const ang = Math.atan2(av, au);
            const fr = 0.5 + 0.5 * Math.sin(ang * ns + Math.sin(f * 8.0 + ang) * 1.1);
            const nz = Math.abs(Math.sin((vx * 12.9 + vy * 7.8 + vz * 3.3) * 43.7));
            const mB = (0.6 + 0.4 * fr) * (0.84 + 0.16 * nz);
            cr *= mB;
            cg *= mB;
            cb *= mB;
        }
        cl[i * 3] = cr;
        cl[i * 3 + 1] = cg;
        cl[i * 3 + 2] = cb;
    }
    g.setAttribute("aWind", new THREE.BufferAttribute(aw, 3));
    g.setAttribute("aCenter", new THREE.BufferAttribute(ac, 3));
    g.setAttribute("aType", new THREE.BufferAttribute(at, 1));
    g.setAttribute("color", new THREE.BufferAttribute(cl, 3));
    arr.push(g);
}

// `bluete` (05.10.): { grund: [r, g, b] linear, grundBis, biegen } — das Blütenblatt (phyto-core BLUETEN_BLATT); ohne byte-gleich.
function pushLeaf(arr, center, dirOut, up, scale, lp, color, type, sway, phase, omega, cup, bluete) {
    // DER GETEILTE SAMEN: die 30-Vert-Superformel-Blatt-KLINGE (Kontur + Quer-Mulde) lebt in
    // phyto-core.js (buildLeafBlades) — dieselbe EINE Quelle, die AnazhRealm liest. Die Geometrie-
    // REZEPTUR ist geteilt (identische superR-Kontur, cup, 14 Segmente, Basis). Der Kern liefert nur
    // Geometrie (die Welt trägt kein Wind-Attribut — ihr Wind liest die Gestalt); die Vorlagen-Attribute
    // aWind/aCenter/aType hängt der Wrapper HIER an. Dazu eine sub-mikron Float-Noise (≤1 ULP, ~1e-6 m;
    // buildLeafBlades' Additions-Reihenfolge + Math.hypot = AnazhRealms eingefrorene Arithmetik) →
    // pixel-identisch, kein Look-Change. Alle gewachsenen dir sind unit → das dir-Normalisieren ist ein No-op.
    const __core = typeof self !== "undefined" && self.__phytoCore;
    if (__core && typeof __core.buildLeafBlades === "function") {
        const _r = __core.buildLeafBlades(
            [{ pos: center, dir: dirOut, up: up, scale: scale, needle: false }],
            bluete
                ? {
                      leafColor: [color.r, color.g, color.b],
                      scale: 1,
                      cup: cup,
                      leafShape: lp,
                      grund: bluete.grund,
                      grundBis: bluete.grundBis,
                      biegen: bluete.biegen,
                  }
                : { leafColor: [color.r, color.g, color.b], scale: 1, cup: cup, leafShape: lp }
        );
        if (_r && _r.count) {
            const g = new THREE.BufferGeometry();
            const nV = _r.positions.length / 3;
            g.setAttribute("position", new THREE.Float32BufferAttribute(_r.positions, 3));
            g.setAttribute("normal", new THREE.Float32BufferAttribute(_r.normals, 3));
            g.setAttribute("uv", new THREE.Float32BufferAttribute(_r.uvs, 2));
            g.setAttribute("color", new THREE.Float32BufferAttribute(_r.colors, 3));
            const aw = new Float32Array(nV * 3),
                ac = new Float32Array(nV * 3),
                at = new Float32Array(nV);
            const _lph = sway * 1.5 + center[0] * 0.6 + center[2] * 0.6,
                _lom = clamp(2.6 - sway * 1.6, 0.5, 2.6);
            for (let i = 0; i < nV; i++) {
                aw[i * 3] = sway;
                aw[i * 3 + 1] = _lph;
                aw[i * 3 + 2] = _lom;
                ac[i * 3] = center[0];
                ac[i * 3 + 1] = center[1];
                ac[i * 3 + 2] = center[2];
                at[i] = type;
            }
            g.setAttribute("aWind", new THREE.BufferAttribute(aw, 3));
            g.setAttribute("aCenter", new THREE.BufferAttribute(ac, 3));
            g.setAttribute("aType", new THREE.BufferAttribute(at, 1));
            g.setIndex(Array.from(_r.indices));
            arr.push(g);
            return;
        }
    }
    // Ohne Samen kein stiller Inline-Zwilling (die alte 14-Segment-Kopie kannte keine schlanke Klinge): lauter Bruch.
    throw new Error("[phyto] pushLeaf: __phytoCore.buildLeafBlades fehlt (der Samen ist Pflicht)");
}

function pushNeedle(arr, base, dir, len, color, sway, phase, omega) {
    const r = len * 0.05;
    pushSegment(
        arr,
        base,
        vadd(base, vscl(vnorm(dir), len)),
        r,
        r * 0.12,
        4,
        sway,
        sway,
        phase,
        omega,
        color,
        color,
        2
    );
}

// DIE STRAEHNE (S7, Trauer-L0): eine Peitsche mit ihren Blaettern als Karten-Kette aus dem EINEN Blatt-Atlas.
// `pts` = die gewachsene Peitschen-Bahn (Ansatz zuerst; ihre Biegung ist das Gravitations-Gesetz des Wuchses: je Segment
// zur Lotrechten), `lang` = die Blattlaenge — die letzte Blattreihe haengt sie lotrecht unter die Spitze —, `halb` = die
// halbe Kartenbreite. Die Bahn endet unter `bodenY` am Durchstosspunkt (nie unter dem Boden) und wird nach Bogenlaenge
// in `teile` Stuecke geteilt; je Stueck zwei gekreuzte Karten (quer tangential um den Stamm und radial), entlang des
// Stuecks gestreckt, je Ende um ein Zehntel ueberlappend: die Kette beginnt am Peitschen-Ansatz (dem Traeger-Lauf). Die
// Zelle `zelle` (Kern `kern`) ist eine Breitblatt-Zelle (05.10.): der Blatt-Zweig HAENGT — sein Ansatz (der untere
// Leinwand-Rand des Kerns) liegt am oberen Ende des Stuecks, seine Spitze unten; laengs gestreckt lesen seine Blaetter
// als die schmalen haengenden Weidenblaetter an ihren Zweiglein. (Vorher die untere Haelfte der Nadel-Zelle — seit die
// Nadel-Zelle benadelte Zweiglein traegt, hingen dort Farn-Wedel; danach die Grossblatt-Zelle — runde Hasel-Blaetter an
// der Weide.) `zelle` ist die Weiden-Zelle (BLATT_ATLAS_WEIDE, Integration 05.10.: lanzettliche Blaetter an der
// haengenden Rute), Kern wie die Baum-Zweige.
// Farbe/Wind aus dem Blatt des Stuecks; aType 1 (Laub: die Saison-Praesenz zieht jede Karte auf ihre Mitte — im Winter
// traegt die Trauer-L0 wie ihre L1 keine Peitsche), der Wedel der Konifere aType 2 (Nadel: er steht im Jahr).
function pushStraehne(arr, pts, lang, halb, blaetter, farben, bodenY, teile, zelle, kern, nurQuer) {
    const n = pts.length;
    if (n < 2) return;
    const ende = pts[n - 1];
    const voll = lang > 0 ? pts.concat([[ende[0], ende[1] - lang, ende[2]]]) : pts;
    const bahn = [];
    for (let i = 0; i < voll.length; i++) {
        const p = voll[i];
        if (p[1] >= bodenY) {
            bahn.push(p);
            continue;
        }
        if (i > 0) {
            const q = voll[i - 1],
                t = (q[1] - bodenY) / Math.max(1e-9, q[1] - p[1]);
            bahn.push([q[0] + (p[0] - q[0]) * t, bodenY, q[2] + (p[2] - q[2]) * t]);
        }
        break;
    }
    if (bahn.length < 2) return;
    const sA = [0];
    for (let i = 1; i < bahn.length; i++) sA.push(sA[i - 1] + vlen(vsub(bahn[i], bahn[i - 1])));
    const L = sA[sA.length - 1];
    if (!(L > 1e-6)) return;
    const an = (x) => {
        let i = 1;
        while (i < sA.length - 1 && sA[i] < x) i++;
        const t = (x - sA[i - 1]) / Math.max(1e-12, sA[i] - sA[i - 1]);
        return vadd(bahn[i - 1], vscl(vsub(bahn[i], bahn[i - 1]), Math.max(0, Math.min(1, t))));
    };
    let hx = pts[0][0],
        hz = pts[0][2];
    if (Math.hypot(hx, hz) < 1e-6) {
        hx = ende[0] - pts[0][0];
        hz = ende[2] - pts[0][2];
    }
    const hl = Math.hypot(hx, hz) || 1;
    const tang = [-hz / hl, 0, hx / hl],
        radial = [hx / hl, 0, hz / hl];
    const u0 = (c) => c * 0.25 + 0.125 * (1 - kern);
    const v0 = 0.5 * (1 - kern);
    const corner = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
    ];
    const K = Math.max(1, teile);
    for (let k = 0; k < K; k++) {
        const s0 = Math.max(0, (k - 0.1) * (L / K)),
            s1 = Math.min(L, (k + 1.1) * (L / K));
        const T = an(s0),
            B = an(s1);
        const ax = vsub(B, T),
            al = vlen(ax);
        if (!(al > 1e-6)) continue;
        const e1 = vscl(ax, 1 / al),
            mitte = vscl(vadd(T, B), 0.5);
        const bi = Math.max(0, Math.min(blaetter.length - 1, Math.floor(((k + 0.5) / K) * blaetter.length))),
            bl = blaetter[bi],
            fc = farben[bi];
        // Die zwei Karten kreuzen um die Bahn: die Strähne (Zahl `halb`) quer zum Stamm und senkrecht dazu; der Wedel
        // (Form `{ breiten, winkel }`) um ±winkel aus der Lotrechten — so liest die Flaschenbürste von der Seite wie die
        // Nadel-Wolke, die sie trägt; je steiler die Bahn, desto weiter öffnet das Kreuz (lotrecht: 90°). Der Schatten-Teil
        // (`nurQuer`) trägt die flache Karte.
        const wedel = typeof halb !== "number";
        let q1;
        if (wedel) q1 = perp(e1);
        else {
            const d1 = tang[0] * e1[0] + tang[1] * e1[1] + tang[2] * e1[2];
            q1 = [tang[0] - e1[0] * d1, tang[1] - e1[1] * d1, tang[2] - e1[2] * d1];
            q1 = vlen(q1) < 1e-5 ? perp(e1) : vnorm(q1);
        }
        const q2 = vnorm(vcross(e1, q1));
        const hq = wedel ? halb.breiten[k] : halb;
        if (!(hq > 0)) continue;
        let karten;
        if (nurQuer) karten = [Math.abs(q1[1]) <= Math.abs(q2[1]) ? q1 : q2];
        else if (wedel) {
            const phi = halb.winkel + (Math.PI / 4 - halb.winkel) * Math.abs(e1[1]),
                c = Math.cos(phi),
                sn = Math.sin(phi);
            karten = [vnorm(vadd(vscl(q2, c), vscl(q1, sn))), vnorm(vsub(vscl(q2, c), vscl(q1, sn)))];
        } else karten = [q1, q2];
        // DIE SPALTEN DES WEDELS (L2, 15.10.): ein Stück, dessen Nadel-Wolke breiter reicht als `spalte` × seine Länge, trägt
        // die Zelle in M Spalten nebeneinander — jede Karte höchstens so breit wie `spalte` × lang, die Zelle nie quer
        // gestreckt. Befund: die Koniferen-L0 trug Karten 2,3–6,5 × so breit wie lang (L1 bis 3,5–5,5 ×), die Zweiglein der
        // Zelle lasen quer gezogen als lange gerade Striche — die Laub-Kante der Mess-Wiese 0,33. Der Schatten-Teil trägt die Hülle.
        const M = wedel && !nurQuer ? Math.max(1, Math.ceil((2 * hq) / (halb.spalte * al) - 1e-9)) : 1;
        const hs = hq / M;
        for (const q of karten)
            for (let j = 0; j < M; j++) {
                const nrm = vnorm(vcross(q, e1)).map((c) => (Math.abs(c) < 1e-9 ? 0 : c));
                const mj = M > 1 ? vadd(mitte, vscl(q, (2 * j + 1 - M) * hs)) : mitte;
                const pos = [],
                    nor = [],
                    col = [],
                    uvs = [],
                    aw = [],
                    ac = [],
                    at = [];
                for (let i = 0; i < 4; i++) {
                    const cx = corner[i][0] * hs,
                        cy = corner[i][1] * al * 0.5;
                    pos.push(
                        mj[0] + q[0] * cx + e1[0] * cy,
                        mj[1] + q[1] * cx + e1[1] * cy,
                        mj[2] + q[2] * cx + e1[2] * cy
                    );
                    nor.push(nrm[0], nrm[1], nrm[2]);
                    col.push(fc.r, fc.g, fc.b);
                    // v laeuft entlang der Kette (oben = der Zweig-Ansatz v0, unten = die Spitze v0 + kern), u quer — der
                    // Kern-Ausschnitt der Zelle wie die Laub-Karte
                    uvs.push(i === 0 || i === 3 ? u0(zelle) : u0(zelle) + 0.25 * kern, i < 2 ? v0 : v0 + kern);
                    aw.push(bl.sway, bl.phase, bl.omega);
                    ac.push(mitte[0], mitte[1], mitte[2]);
                    // w21-laub-jahr-fern: der Wedel ist NADEL (Typ 2 wie pushNeedle) — er steht im Jahr und toent nicht
                    // (SAISON_GESETZ: "Nadel 2 steht"); die Straehne der Trauer ist Laub (1). Bis w21 trug der Wedel 1: die
                    // Konifere stand im Winter kahl (Fichte L0 Bild-Deckung 0,06 des Sommers), im Herbst orange.
                    at.push(wedel ? 2 : 1);
                }
                const g = new THREE.BufferGeometry();
                g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
                g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
                g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
                g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
                g.setAttribute("aWind", new THREE.Float32BufferAttribute(aw, 3));
                g.setAttribute("aCenter", new THREE.Float32BufferAttribute(ac, 3));
                g.setAttribute("aType", new THREE.Float32BufferAttribute(at, 1));
                g.setIndex([0, 1, 2, 0, 2, 3]);
                arr.push(g);
            }
    }
}

function bakeLeafAtlas() {
    if (_leafAtlas) return;
    // DER GETEILTE SAMEN: der Blatt-Atlas lebt in phyto-core.js (bakeLeafAtlasCanvas malt, bakeLeafAtlasBild mippt) — EIN Maler, EIN Layout
    // fuer Studio, Foundry-Worker und Host (Zelle 0 Baum-Zweig, 1 Weiden-Zweig, 2 Grossblatt-Zweig, 3 Nadel-Zweiglein; die Karten
    // routen ueber BLATT_ATLAS_BREIT/BLATT_ATLAS_GROSS/BLATT_ATLAS_NADEL). Der Worker hat kein document — er malt in eine OffscreenCanvas.
    // Ohne Samen kein stiller Inline-Zwilling (der alte Inline-Maler mit vier Breitblatt-Zellen ist gefallen).
    // Die TEXTUR ist das Atlas-Bild des Kerns (W5, bakeLeafAtlasBild): blutend, Zell-Mittel gleich, deckungstreue
    // Mips, Zeilen in Textur-Ordnung — der Stoff teilt die Atlas-Farbe durch `wert` (FARB-GESETZ: die Karten-Albedo
    // ist im Mittel die Vertex-Farbe, wie die Klinge).
    const __core = typeof self !== "undefined" && self.__phytoCore;
    if (!__core || typeof __core.bakeLeafAtlasBild !== "function")
        throw new Error("[phyto] bakeLeafAtlas: __phytoCore.bakeLeafAtlasBild fehlt (der Samen ist Pflicht)");
    const doc = typeof document !== "undefined" ? document : { createElement: () => __mkCanvas(1, 1) };
    const bild = __core.bakeLeafAtlasBild(doc);
    if (!bild) throw new Error("[phyto] bakeLeafAtlas: der Maler lieferte keine Leinwand");
    _leafAtlas = new THREE.DataTexture(bild.daten, bild.breite, bild.hoehe, THREE.RGBAFormat);
    _leafAtlas.mipmaps = bild.mips;
    _leafAtlas.generateMipmaps = false;
    _leafAtlas.minFilter = THREE.LinearMipmapLinearFilter;
    _leafAtlas.magFilter = THREE.LinearFilter;
    _leafAtlas.anisotropy = 8;
    if (THREE.sRGBEncoding !== undefined) _leafAtlas.encoding = THREE.sRGBEncoding;
    _leafAtlas.needsUpdate = true;
    foliageMatTex.map = _leafAtlas;
    foliageMatTex.color.setRGB(1 / bild.wert[0], 1 / bild.wert[1], 1 / bild.wert[2]);
    foliageMatTex.needsUpdate = true;
}

function pushLeafClusterQuad(arr, pos, dir, up, scale, color, sway, phase, omega, cell, nadel) {
    // DER GETEILTE SAMEN: die Blatt-Karten-GEOMETRIE (Quad + UV/Normale) lebt in phyto-core.js
    // (buildFoliageQuads) — dieselbe EINE Quelle, die AnazhRealm liest. Die Geometrie ist byte-
    // identisch; der Kern liefert nur Geometrie (phase dreht das Quad), die Vorlagen-Attribute
    // aWind/aCenter/aType hängt der Wrapper HIER an (der Kern bleibt
    // rein). opts.cell routet die exakte Atlas-Zelle. Die Laub-Karte schneidet der Kern auf den Breitblatt-Kern
    // (BLATT_ATLAS_BREIT); die Nadel-Karte (nadel = true) traegt die ganze Nadel-Zelle (BLATT_ATLAS_NADEL), ihre
    // Kante kommt fertig in scale. Ohne Samen kein stiller Inline-Zwilling: lauter Bruch.
    const __core = typeof self !== "undefined" && self.__phytoCore;
    if (__core && typeof __core.buildFoliageQuads === "function") {
        const _r = __core.buildFoliageQuads(
            [{ pos: pos, dir: dir, up: up, scale: scale, phase: phase, needle: !!nadel }],
            {
                leafColor: [color.r, color.g, color.b],
                scale: 1,
                needleScale: 1,
                cell: cell,
                kern: __core.BLATT_ATLAS_BREIT.kern,
            }
        );
        if (_r && _r.count) {
            const g = new THREE.BufferGeometry();
            g.setAttribute("position", new THREE.Float32BufferAttribute(_r.positions, 3));
            g.setAttribute("normal", new THREE.Float32BufferAttribute(_r.normals, 3));
            g.setAttribute("uv", new THREE.Float32BufferAttribute(_r.uvs, 2));
            g.setAttribute("color", new THREE.Float32BufferAttribute(_r.colors, 3));
            const W = new Float32Array(12),
                CT = new Float32Array(12),
                T = new Float32Array(4);
            for (let i = 0; i < 4; i++) {
                W[i * 3] = sway;
                W[i * 3 + 1] = phase;
                W[i * 3 + 2] = omega;
                CT[i * 3] = pos[0];
                CT[i * 3 + 1] = pos[1];
                CT[i * 3 + 2] = pos[2];
                T[i] = 1;
            }
            g.setAttribute("aWind", new THREE.Float32BufferAttribute(W, 3));
            g.setAttribute("aCenter", new THREE.Float32BufferAttribute(CT, 3));
            g.setAttribute("aType", new THREE.Float32BufferAttribute(T, 1));
            g.setIndex(Array.from(_r.indices));
            arr.push(g);
            return;
        }
    }
    throw new Error("[phyto] pushLeafClusterQuad: __phytoCore.buildFoliageQuads fehlt (der Samen ist Pflicht)");
}

function growTreeNodes(P) {
    return __wuchsDerStufe(P, typeof __lod === "undefined" ? 0 : __lod, rnd);
}
// Der Wuchs eines Rezepts `stufe` aus dem Strom `zufall` (K20: rein, ohne Studio-Globale — der Bau liest ihn über
// growTreeNodes, der gefühlte Baum über skelettDerGestalt).
function __wuchsDerStufe(P, stufe, zufall) {
    // DER GETEILTE SAMEN: die Baum-Wuchs-Mathematik (da Vinci Δ · McMahon · Apikaldominanz ·
    // Gravitropismus · Phyllotaxis · Whorls) lebt in phyto-core.js (growSkeleton) — DIESELBE
    // Quelle, die AnazhRealm (Main + Voxel-Worker) liest. Ein Edit am Wuchs-Gesetz fliesst hier
    // UND in AnazhRealm. Byte-treue Delegation: growSkeleton ist die reine Form dieser Funktion
    // (seq statt Modul-rnd), gleiche Rückgabe {segs,leaves,trunkR,height,runMeta}, gleiches
    // Blatt-Budget/count-Cap. Das LOD-Budget (__lod × window.PHYTO_LEAFBUDGET) reist als
    // P.leafBudget hinein; die zwei Seiteneffekte (P._trunkR/_D, downstream von Wurzel/Rinde
    // gelesen) werden aus dem Ergebnis gesetzt. P6 (EIN WUCHS): der alte ~275-Zeilen-Inline-Bau ist
    // GESCHNITTEN (Gesetz #0) — es gibt KEINE Parallel-Kopie der Wuchs-Mathematik mehr; fehlt der Kern
    // (Ladefehler), gibt es ein graceful-leeres Ergebnis statt einer driftenden Kopie.
    var __core = typeof self !== "undefined" && self.__phytoCore;
    if (__core && typeof __core.growSkeleton === "function") {
        // Baum-L1 traegt das Blatt-Budget der L0 (20000 statt 9000): die L1-Krone ist eine Teilmenge der L0-Blaetter
        // (Stride _lf), so haengt ihre Deckung nie davon ab, ob eine Art die Kappe erreicht (Fichte/Tanne taten es).
        const __gsLBl = stufe;
        // Der Strauch hat kein Rezept 0 (`stufenRezept`): seine Zeile nennt nur die Rezepte 1 und 2 — fehlt das Budget
        // des Rezepts, bricht der Bau laut (kein stiller Rueckfall auf das Kern-Budget 20 000).
        const __gsLB =
            (globalThis.PHYTO_LEAFBUDGET && globalThis.PHYTO_LEAFBUDGET[__gsLBl]) ||
            (P.kind === "shrub" ? { 1: 1500, 2: 1400 } : [20000, 20000, 7000])[__gsLBl];
        if (!(__gsLB > 0)) throw new Error("[phyto] Blatt-Budget fehlt: " + P.kind + " Rezept " + __gsLBl);
        const __gsR = __core.growSkeleton(Object.assign({}, P, { leafBudget: __gsLB }), zufall);
        if (__gsR && __gsR.segs && __gsR.segs.length) {
            P._trunkR = __gsR.trunkR;
            P._D = 2 * __gsR.trunkR;
            P._schaftHub = __gsR.schaftHub; // der Hub des Schafts (K20), der Beipack `__mass` trägt ihn zum Wirt
            return __gsR;
        }
    }
    // Kein Kern (oder leeres Ergebnis) -> graceful leer; die Gates (portal-boot/foundry-warm) fangen
    // einen fehlenden Kern sofort (leere Assets -> rot). Der Aufrufer prueft segs.length.
    P._trunkR = P._trunkR || 0.1;
    P._D = 2 * P._trunkR;
    return { segs: [], leaves: [], trunkR: P._trunkR, height: P.height, runMeta: {} };
}

function pushJointSphere(arr, pos, r, col, sway, type) {
    // fuellt Naehte/Astachseln, schwingt wie pushSegment; `type` der Typ des Jahrs (ohne: 0, die Rinde steht)
    const g = new THREE.SphereGeometry(r, 6, 4);
    g.translate(pos[0], pos[1], pos[2]);
    const ps = g.attributes.position,
        n = ps.count;
    const aw = new Float32Array(n * 3),
        ac = new Float32Array(n * 3),
        at = new Float32Array(n),
        cl = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
        const vx = ps.getX(i),
            vy = ps.getY(i),
            vz = ps.getZ(i);
        const sv = sway;
        aw[i * 3] = sv;
        aw[i * 3 + 1] = sv * 1.5 + vx * 0.6 + vz * 0.6;
        aw[i * 3 + 2] = clamp(2.6 - sv * 1.6, 0.5, 2.6);
        ac[i * 3] = pos[0];
        ac[i * 3 + 1] = pos[1];
        ac[i * 3 + 2] = pos[2];
        at[i] = type || 0;
        cl[i * 3] = col.r;
        cl[i * 3 + 1] = col.g;
        cl[i * 3 + 2] = col.b;
    }
    g.setAttribute("aWind", new THREE.BufferAttribute(aw, 3));
    g.setAttribute("aCenter", new THREE.BufferAttribute(ac, 3));
    g.setAttribute("aType", new THREE.BufferAttribute(at, 1));
    g.setAttribute("color", new THREE.BufferAttribute(cl, 3));
    arr.push(g);
}

// DER WURZEL-ANLAUF (K20, 13.10.): an der Oberfläche läuft die Primär-Wurzel nur im Anlauf des Stamms (`stammRadien`
// Stamm-Radien um die Achse) — dort flacht sie ab und folgt dem Boden; jenseits taucht sie ab (`abtauchen`, die Neigung je
// Schritt wie über dem Boden, verdoppelt). Befund (Werkbank, Radeon, Strahl auf den Strich): die dünnen dunklen Striche am
// Boden neben den Stammfüßen waren die Tannen-Wurzel `f:tanne|1|1` — 4,6 m vom Fuß 0,58 m unter der Vorlagen-Ebene, der
// Hang zum Wasser 2,1 m tiefer, also 1,5 m über dem Ufer. Die Reichweite misst an der Baum-Höhe (0,3 H · spread), der
// Querschnitt am Stamm: mit dem Welt-Maß (H/D 70–89) lief die Wurzel 0,37 H flach (Tanne 9,5 m, Mammut 17 m) und trat auf
// jedem Hang über 9–15 % aus dem Boden.
var WURZEL_ANLAUF = { stammRadien: 3, abtauchen: 1.2 };
function growRoot(strands, pos, dir, radius, len, depth, P, rt) {
    rt = rt || { dive: 0.6, wob: 0.4, nb: 2 };
    if (depth > 4 || radius < P._trunkR * 0.05 || len < 0.1) return;
    const STEPS = depth === 0 ? 8 : 5;
    let p = pos.slice(),
        d = vnorm(dir.slice());
    const rings = [{ c: p.slice(), r: radius, sway: 0, depth: 1 }];
    let seekT = rnd() * 6.28;
    const anlaufR = P._trunkR * WURZEL_ANLAUF.stammRadien;
    for (let i = 0; i < STEPS; i++) {
        const f = i / STEPS;
        const imAnlauf = p[0] * p[0] + p[2] * p[2] < anlaufR * anlaufR;
        let vb;
        if (depth === 0) {
            vb = p[1] > P._trunkR * 0.16 ? 0.55 : imAnlauf ? lerp(0.1, rt.dive, f) : WURZEL_ANLAUF.abtauchen;
        } else vb = 0.3 + depth * 0.12; // arttypische Abtauchtiefe (Flach- vs Tiefwurzler)
        d = vnorm(vadd(d, [0, -vb * 0.5, 0]));
        if (depth === 0 && imAnlauf && p[1] < P._trunkR * 0.16) {
            d[1] *= 0.45;
            d = vnorm(d);
        } // an der Oberflaeche abflachen -> folgt dem Boden
        if (depth === 0) {
            const ro = Math.hypot(p[0], p[2]) || 1e-6;
            d = vnorm(vadd(d, vscl([p[0] / ro, 0, p[2] / ro], 0.14)));
        } // auswaerts, weg vom Stamm
        seekT += rrange(0.5, 1.1);
        const lat = perp(d);
        d = vnorm(vadd(d, vscl(lat, Math.sin(seekT) * rt.wob * (0.35 + 0.65 * f)))); // arttypischer Maeander
        d = vnorm(vadd(d, [(rnd() - 0.5) * 0.14, (rnd() - 0.5) * 0.09, (rnd() - 0.5) * 0.14])); // organische Stoerung
        p = vadd(p, vscl(d, (len / STEPS) * rrange(0.82, 1.18)));
        rings.push({ c: p.slice(), r: lerp(radius, radius * 0.5, f), sway: 0, depth: 1 });
    }
    strands.push({ ringe: rings, tiefe: depth });
    const endR = rings[rings.length - 1].r,
        area = Math.pow(endR, P.delta);
    const nb = depth < 2 && rnd() < 0.72 ? rt.nb : rnd() < 0.4 ? 1 : 0; // arttypische Verzweigung
    for (let b = 0; b < nb; b++) {
        const cr = Math.pow(area / Math.max(1, nb), 1 / P.delta);
        const side = vrot(perp(d), d, rnd() * 6.28);
        const cdir = vnorm(vadd(vscl(d, 0.55), vscl(side, rrange(0.4, 0.85))));
        growRoot(strands, rings[rings.length - 1].c, cdir, cr, len * 0.72, depth + 1, P, rt);
    }
}

// DIE WURZEL AM BILD (wuchs3): `d` das Detail des Baus (`__baumBild`, Bildpunkte je Baumhöhe; Infinity = der Kanon). Die
// Verzweigung der Wurzel (Tiefe > 0) liegt im Boden — der Baum und der Strauch bauen sie nie (bis wuchs3 nur L0 und L1: die
// L2 trug sie); die Bahn jedes Strangs trägt die Ringe mit mehr als 1 px Versatz (`__ringBahn`, Toleranz H ÷ d — bis wuchs3
// jeder 2. Ring in L1 und Baum-L0, alle in der L2), die Radial-Teilung folgt dem Bild des Strangs (`__roehreAmBild`).
function emitRoots(P, d) {
    if (!P.roots || !P._trunkR) return;
    // Chambers & Mast 2005 (Ponderosa-Brand-Snags): der verbrannte Schaft bricht am Fuß, seine Wurzeln bleiben im Boden — die
    // kahle Stange (Totholz mit Ast-Rest < 1) trägt keine Wurzel über dem Boden, stehend wie liegend (kein Teller)
    if (P.tot && (P.totAst ?? 1) < 1) return;
    if (!(d > 0)) throw new Error("[phyto] emitRoots: das Detail d fehlt (__baumBild)");
    const strands = [];
    // arttypische Wurzelarchitektur: ang=Anlaufwinkel, spread=Reichweite, dive=Abtauchtiefe, nb=Verzweigung, wob=Maeander
    const RT = {
        oak: { ang: -0.34, spread: 1.22, dive: 0.66, nb: 2, wob: 0.46 },
        sequoia: { ang: -0.3, spread: 0.94, dive: 0.52, nb: 2, wob: 0.3 },
        conifer: { ang: -0.17, spread: 1.08, dive: 0.38, nb: 1, wob: 0.4 },
        birch: { ang: -0.21, spread: 0.8, dive: 0.5, nb: 1, wob: 0.52 },
        willow: { ang: -0.14, spread: 1.38, dive: 0.42, nb: 2, wob: 0.58 },
        smooth: { ang: -0.3, spread: 0.78, dive: 0.58, nb: 1, wob: 0.42 },
    };
    const rt = RT[P.barkType] || RT.oak;
    const nR = Math.round(P.roots);
    const rR = P._trunkR * Math.sqrt(1.5 / nR); // da Vinci/Pipe: Wurzel-Querschnitte ~ Stammbasis
    for (let i = 0; i < nR; i++) {
        const a = (P._bphase || 0) + (i / nR) * 6.2831;
        const sp = [Math.cos(a) * P._trunkR * 0.6, P._trunkR * 0.34, Math.sin(a) * P._trunkR * 0.6]; // startet TIEF im Flarefuss -> volle Ueberlappung, KEIN Spalt; tritt am Grat aus
        const dir = vnorm([Math.cos(a), rt.ang + rrange(-0.06, 0.06), Math.sin(a)]);
        growRoot(strands, sp, dir, rR * rrange(0.92, 1.14), P.height * 0.3 * rt.spread, 0, P, rt);
    }
    const geos = [];
    const colA = new THREE.Color(P.barkA).multiplyScalar(0.72),
        colB = new THREE.Color(P.barkB).multiplyScalar(0.58);
    const baum = P.kind === "tree",
        tol = P.height / d; // ein Bildpunkt in Vorlagen-Einheiten
    for (const st of strands) {
        // Gewachsen wird das ganze Wurzelwerk (derselbe rnd()-Strom, FIX v35), gebaut nur die Primär-Stränge (H4, W5): die
        // Verzweigungen liegen im Boden.
        // Verzweigungen liegen im Boden. Ein Stumpf (Totholz) zeigt sie, solange ihr Durchmesser am Fuß ≥ 1 px trägt.
        if (st.tiefe > 0 && (baum || P.kind === "shrub" || 2 * st.ringe[0].r < tol)) continue;
        const R = st.ringe;
        let ringe = __ringBahn(R, tol);
        const L0Baum = baum;
        // Die Baum-L0 (S7): ohne ihre Verzweigungen endete der Primaerstrang stumpf ueber dem Boden (eine
        // Schnittflaeche von halbem Wurzel-Radius) — er laeuft in seiner Richtung weiter und taucht ab: zwei Ringe je eine
        // Segmentlaenge weiter, erst auf ein Drittel seiner Hoehe, dann ganz unter den Boden. Nie steigt sie dabei (K20,
        // WURZEL_ANLAUF): das Ende der abgetauchten Wurzel liegt tief, ihre Ringe stiegen von dort zurueck auf ein Drittel
        // der Tiefe und traten am Hang aus (Fichte-L0 auf 20 % Hang sichtbar bis 6,4 m) — unter dem Boden bleibt die
        // Fortsetzung in der Tiefe ihres Endes; ueber dem Boden ist sie die alte.
        if (L0Baum && R.length > 1) {
            const a = R[R.length - 2],
                b = R[R.length - 1],
                d = vsub(b.c, a.c);
            ringe = ringe.concat([
                { c: [b.c[0] + d[0], Math.min(b.c[1] * 0.35, b.c[1]), b.c[2] + d[2]], r: b.r * 0.8, sway: 0, depth: 1 },
                { c: [b.c[0] + 2 * d[0], Math.min(-1.2 * b.r, b.c[1] - 1.2 * b.r), b.c[2] + 2 * d[2]], r: b.r * 0.5, sway: 0, depth: 1 },
            ]);
        }
        // die Radial-Teilung am Bild des Strangs (bis wuchs3 die Baum-L1 fest in der Teilung der L2)
        buildTube(geos, ringe, P, colA, colB, P._trunkR, undefined, undefined, __roehreAmBild(ringe[0].r, d, P.height)); // Wurzel tritt aus dem Strebepfeiler-Wulst aus -> fliessender Uebergang, keine Fuge noetig
    }
    // Die Birken-Wurzel traegt den Birken-Rinden-Stoff (S3, 09.10.): sonst waere sie die dritte Sippe der Birke (barkMat neben
    // barkMatBirch: ein Befehl mehr je Gestalt und Pass) — in jedem Detail (bis wuchs3 die L2 im fremden Stoff).
    return addMerged(geos, P.barkType === "birch" && P.kind === "tree" ? barkMatBirch : barkMat);
}

// U2b (V18.467) — DAS RINDEN-GESETZ WOHNT IM PFLANZEN-GESETZBUCH: vn2/fbm2
// (Rinden-Rauschen), barkProfile (Arten-Tabelle) und die Tube-Form sind
// VERBATIM nach phyto-core gewandert (Byte-Beweis diag:foundry-parity 720/720);
// hier lebt nur noch die Delegation — das Geometrie-Vokabular des Wirts wird
// injiziert, __lod reist als Parameter. phyto-core lädt in JEDEM Regime vor
// foundry-core (Manifest-Ordnung · index.html) — fehlt es, spricht der Wurf
// LAUT statt still zu zwillingen.
function __rindenGesetz() {
    const g = typeof globalThis !== "undefined" ? globalThis : self;
    const pc = g.__phytoCore;
    if (!pc || typeof pc.buildTubeGesetz !== "function")
        throw new Error("RINDEN-GESETZ fehlt: phyto-core (U2b) ist nicht geladen");
    return pc;
}
function fbm2(x, y) {
    return __rindenGesetz().fbm2(x, y);
}

// `lodRoehre` (W5): die Roehren-Aufloesung eines Strangs, wenn sie von der Bau-Stufe abweicht (die L0 baut duenne
// Aeste mit der Radial-Teilung der L1, Reisig mit der der L2) — ohne: die Bau-Stufe.
function buildTube(geos, rings, P, barkBase, barkTip, trunkR, noFlute, barkThick, lodRoehre) {
    return __rindenGesetz().buildTubeGesetz(
        { perp: perp, vcross: vcross, vlen: vlen, vnorm: vnorm, vsub: vsub, clamp: clamp, lerp: lerp, THREE: THREE },
        geos,
        rings,
        P,
        barkBase,
        barkTip,
        trunkR,
        noFlute,
        barkThick,
        lodRoehre !== undefined ? lodRoehre : typeof __lod !== "undefined" ? __lod : undefined
    );
}
// DIE TEILUNG AM BILD (wuchs3): die Radial-Teilung (`lodRoehre` des Rinden-Gesetzes) eines Strangs vom Radius r (Vorlagen-
// Einheiten) am Detail d (Bildpunkte je Baumhöhe H): die Vierkant-Teilung (2: ≥ 4 Seiten), solange ihre Sehne am Bild höchstens
// ½ px vom Kreis abweicht (r·(1 − cos 45°) ≤ ½ px, r ≤ 1,7 px — Luebke et al. 2003, das Pixel-Gesetz der Röhre in phyto-core
// rechnet dieselbe ½ px), sonst die volle mit Furche und Zeile. Gemessen (Foundry-Gitter, Silhouette am Wechsel 704 px): die
// Teilung der Stufe 1 trägt die Furchen und Birken-Zeilen anders (Birke 4 px, Eiche 2 px), die Vierkant-Teilung bis 3,4 px
// Radius 2 px an der Kiefer — bei ½ px Sehne bleibt jeder Baum ≤ 1 px.
function __roehreAmBild(r, d, H) {
    return (r * d * (1 - Math.SQRT1_2)) / H <= 0.5 ? 2 : 0;
}
// DIE EINE NAHT VON DER STUFE ZUM BILD (wuchs3, Schöpfer 5.12.: „wer näher herangeht, muss mehr Detail sehen“): der Bau einer
// Stufe des Baums (und des Strauchs, der an den Masken des Baums wechselt) ist der Wuchs am Detail d = LOD_AUGE.detail — die
// Bildhöhe, die er in dieser Stufe höchstens trägt (L1 782 px, L2 361 px am Schirm 1080; die erste Stufe Infinity, der Kanon).
// Jede Form-Regel in emitTree/emitRoots liest d, keine die Stufe: ein Teil fällt, wenn sein Bild unter 1 px liegt.
function __baumBild(stufe) {
    return LOD_AUGE.detail(LOD_AUGE.tafel(), "tree", stufe);
}
// DAS DETAIL DES EINTRAGS (omen-auge): reicht der Wirt das Bild des Baums an seinem Ort (`P.__d`, Bildpunkte seiner Höhe, stamm
// `_augeOv`), wächst er an ihm — nie über dem größten Bild seiner Stufe (`__baumBild`); ohne `__d` das Bild der Stufe
function __baumDetail(stufe, dWirt) {
    const d = __baumBild(stufe);
    return dWirt > 0 ? Math.min(d, dWirt) : d;
}
// DIE BAHN DER L1 (W6, 05.10.): ein Ast der Mittelfeld-Stufe traegt nur die Ringe, die seine Bahn im Bild zeigen. Ein
// Ring faellt, wenn Mitte UND Radius hoechstens `tol` (Vorlagen-Einheiten) von der Strecke zwischen seinen bleibenden
// Nachbarn abweichen (Douglas-Peucker auf Mitte und Radius; Erst- und Letzt-Ring, Fuss- und Zeilen-Ringe bleiben).
// Die Toleranz liest das Budget (tree[1].ringToleranz, in Baumhoehen): 0,001 H = 0,7 px an der L1-Nahkante (ein Baum ab
// lodRef Hoehe betritt die L1 bei Distanz = Hoehe, 1080 Zeilen bei 75 Grad Sichtfeld = 704 px je Baumhoehe). Befund
// (Mess-Wiese, werkbank band 05.10.): die Nadel-Aeste der Tanne trugen 42 x 100 Dreiecke auf geraden Bahnen — 59 % der
// L1. Kein rnd()-Zug: der Wuchs und jeder Strom bleiben die von L0 (FIX v35).
// `festUnter` (K20, Höhe in Vorlagen-Einheiten): Ringe darunter bleiben alle — der Stamm unter dem Kronenraum trägt sein
// Rinden-Bild, im Kronenraum nur seine Bahn.
// DER BAHN AM BILD (wuchs3): das Gesetz ist phyto-core `bahnAmBild` (Douglas-Peucker auf Mitte und Radius, `tol` = ein Bildpunkt
// in Vorlagen-Einheiten, Baumhöhe ÷ d); bis wuchs3 stand es hier als Zwilling. Fest bleiben Fuß-, Zeilen-Ringe und — unter
// `festUnter` — der Stamm unter der Krone (sein Rinden-Bild).
function __ringBahn(R, tol, festUnter) {
    if (!(tol > 0) || R.length <= 2) return R;
    const pts = R.map((q, i) => ({ x: q.c[0], y: q.c[1], z: q.c[2], r: q.r, i }));
    const fest = (i) => R[i].fuss || R[i].zeile !== undefined || (festUnter !== undefined && R[i].c[1] < festUnter);
    return self.__phytoCore.bahnAmBild(pts, tol, fest).map((p) => R[p.i]);
}
// DIE LAGEN-WAHL (S3, 09.10.): die Blattstellen einer Baum-Krone, deren Karten (Kante `kante` Blatt-Groessen) die Zeile
// `lagen` halten — phyto-core `kronenLagen` schaetzt die Lagen der vollen Krone (gerastert, 8 Ansichten, 64 px), die
// Stufe traegt den Anteil f im Index-Stride (gleichmaessig ueber die Krone, kein rnd(): FIX v35). Die Wahl ist
// GESCHLOSSEN (T2, 16.10.): sie beginnt bei f = LAGEN_RESERVE·lagen / Schaetzung, schaetzt die gewaehlte Krone mit
// demselben Raster nach und korrigiert f (× LAGEN_ZIEL·lagen / Schaetzung), bis die Schaetzung die Zeile haelt — sie
// liefert die groesste haltende Wahl. Befund: die schmale Bestandskrone (Hub der Krone, BESTAND) traegt mit dem Anteil f
// 1,1–1,3 × f × die volle (die offene Wahl mit Reserve riss die Wand: Eiche/Buche L0 16,1–17,0 > 16, L1 13,0–14,7 > 13);
// die Schaetzung liegt 2–13 % ueber der Wand (kronen-linse, 24 Ansichten, H/120 — 16 Laub-Goldens), die Wahl haelt also
// auch dort. Die Peitschen der Trauer-Krone waehlen offen (LAGEN_RESERVE, unten).
var LAGEN_RESERVE = 0.82;
var LAGEN_ZIEL = 0.97;
var LAGEN_SCHRITTE = 6;
function __lagenWahl(blaetter, kante, lagen) {
    if (blaetter.length <= 3) return blaetter;
    const PC = self.__phytoCore,
        kern = PC.BLATT_ATLAS_BREIT.kern;
    const voll = PC.kronenLagen(blaetter, kante, kern, 64);
    if (!(voll > lagen)) return blaetter;
    const wahl = (f) => {
        const keep = Math.max(3, Math.round(blaetter.length * f)),
            st = blaetter.length / keep,
            K = [];
        for (let t = 0; t < keep; t++) K.push(blaetter[Math.floor(t * st)]);
        return K;
    };
    let f = (LAGEN_RESERVE * lagen) / voll,
        best = null,
        bestL = 0;
    for (let i = 0; !best || (i < LAGEN_SCHRITTE && bestL < LAGEN_ZIEL * lagen); i++) {
        const K = wahl(f),
            l = PC.kronenLagen(K, kante, kern, 64);
        if (l <= lagen && (!best || K.length > best.length)) {
            best = K;
            bestL = l;
        }
        if (K.length <= 3) return best || K;
        f = Math.min(1, (f * LAGEN_ZIEL * lagen) / l);
    }
    return best;
}
// Die Bahn eines Strangs bis zum Anteil `ab` ihrer Bogenlaenge (der Nadel-Ast der L0: Roehre bis `wedel.ab`) — die Ringe
// davor und ein Ring genau an der Grenze (Mitte und Schwung linear); dort läuft die Röhre spitz aus (`BAHN_SPITZE` ihres
// Radius — Gegenprüfung R1: der offene Ring las auf 3 m als abgesägter Stumpf), der Wedel trägt den Ast weiter.
var BAHN_SPITZE = 0.15;
function __bahnBis(R, ab) {
    if (!(ab > 0) || R.length < 2) return [];
    const s = [0];
    for (let i = 1; i < R.length; i++) s.push(s[i - 1] + vlen(vsub(R[i].c, R[i - 1].c)));
    const ziel = s[s.length - 1] * ab;
    const aus = [R[0]];
    for (let i = 1; i < R.length; i++) {
        if (s[i] < ziel) {
            aus.push(R[i]);
            continue;
        }
        const t = (ziel - s[i - 1]) / Math.max(1e-12, s[i] - s[i - 1]),
            a = R[i - 1],
            b = R[i];
        aus.push({
            c: [a.c[0] + (b.c[0] - a.c[0]) * t, a.c[1] + (b.c[1] - a.c[1]) * t, a.c[2] + (b.c[2] - a.c[2]) * t],
            r: (a.r + (b.r - a.r) * t) * BAHN_SPITZE,
            sway: a.sway + (b.sway - a.sway) * t,
            depth: a.depth,
        });
        break;
    }
    return aus;
}
// DIE BAHN DES LEITTRIEB-WEDELS: der Leittrieb trägt seinen Wedel nur, wo er benadelt ist (der Stamm darunter ist Röhre)
// — die Bahn beginnt am Bahn-Punkt nächst der untersten Nadel. Befund (Gegenprüfung R1): mit den Nadeln der Äste fielen
// die des Leittriebs, die Spitze stand kahl (Höhe der Krone −2,5 bis −4 %).
function __leitBahn(pts, blaetter) {
    const n = pts.length;
    let iMin = n - 2;
    for (const l of blaetter) {
        let best = Infinity,
            bi = n - 2;
        for (let i = 0; i < n; i++) {
            const dd = vlen(vsub(l.pos, pts[i]));
            if (dd < best) (best = dd), (bi = i);
        }
        if (bi < iMin) iMin = bi;
    }
    return pts.slice(Math.max(0, Math.min(iMin, n - 2)));
}
// DIE BREITEN EINES WEDELS (S3, Gegenprüfung R1): die Bahn des Nadel-Asts in `K` gleich lange Stücke geteilt, je Stück
// die Hülle seiner Nadel-Wolke an der Stück-Mitte s: max über die Nadeln (Abstand d zur Bahn + `rand` × Nadel-Größe
// `scale` − |s − s_Nadel|) — eine Nadel trägt den Wedel unter 45° um ihre Stelle (das Zweiglein, an dem sie sitzt, läuft
// schräg zur Spitze). Die Wolke ist rund um den Ast
// (Flaschenbürste: quer waagrecht und lotrecht gleich weit, gemessen an Tanne und Fichte); ihre Hülle fällt vom Ansatz
// zur Spitze — jedes Stück trägt seine Breite. Befund: EINE Breite je Ast (das obere Viertel der ganzen Wolke) ab
// `wedel.ab` der Bahn liess das innere Drittel jedes Asts kahl, die Seitenansicht der Koniferen-L0 deckte 0,80–0,91 ihres
// Bilds von V18.536.
function __wedelBreiten(pts, blaetter, K, rand, ab) {
    const sA = [0];
    for (let i = 1; i < pts.length; i++) sA.push(sA[i - 1] + vlen(vsub(pts[i], pts[i - 1])));
    const L = sA[sA.length - 1],
        h = new Array(K).fill(0);
    if (!(L > 1e-9)) return h;
    for (const l of blaetter) {
        let best = Infinity,
            bs = 0;
        for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1],
                ab = vsub(pts[i], a),
                L2 = ab[0] * ab[0] + ab[1] * ab[1] + ab[2] * ab[2];
            const t = L2 > 0 ? Math.max(0, Math.min(1, ((l.pos[0] - a[0]) * ab[0] + (l.pos[1] - a[1]) * ab[1] + (l.pos[2] - a[2]) * ab[2]) / L2)) : 0;
            const d = vlen(vsub(l.pos, vadd(a, vscl(ab, t))));
            if (d < best) {
                best = d;
                bs = sA[i - 1] + t * (sA[i] - sA[i - 1]);
            }
        }
        const r = best + rand * l.scale;
        for (let k = 0; k < K; k++) {
            const w = r - Math.abs(((k + 0.5) / K) * L - bs);
            if (w > h[k]) h[k] = w;
        }
    }
    // DIE KETTE: vom Ende der Röhre (`ab` der Bahn; ohne `ab` — der Leittrieb, sein Stamm ist Röhre — von der ersten Nadel)
    // bis zur Spitze der Bahn trägt jedes Stück eine Karte, mindestens den Saum (`rand` × mittlere Nadel-Größe): ein Stück
    // ohne Karte risse die Kette, die Stücke dahinter schwebten (die Bahn des Asts ist dort nur das Bild der Zelle; 4–46
    // schwebende Karten je Koniferen-L0), und die kahle Ast-Spitze trug V18.536 als Röhre (die L1 verlor ihre Seitenansicht).
    let a = -1;
    for (let k = 0; k < K && a < 0; k++) if (h[k] > 0) a = k;
    if (a < 0) return h;
    if (ab != null) a = Math.min(K - 1, Math.floor(ab * K));
    let sc = 0;
    for (const l of blaetter) sc += l.scale;
    const saum = (rand * sc) / blaetter.length;
    for (let k = a; k < K; k++) if (h[k] < saum) h[k] = saum;
    return h;
}
// DIE STUFEN-ABBILDUNG (Welle 6): EINE Bedeutung je Bau-Stufe, fuer das Labor (`build()`, Knopf L0/L1/L2) wie fuer die
// Welt (`buildInstance`) — welches REZEPT die Stufe faehrt; was Strauch-Nah- und -Mittel-Stufe trennt, ist ihre Holz-Zeile
// budget.shrub[Stufe]. Das Gesetz wohnt seit K24 EINMAL in phyto-core (`stufenRezept`, gelesen auch von `treeParams`);
// dieser Name bleibt der Delegat fuer emitTree (Wuchs, Wurzeln, Rinde, Krone). Fail-closed: ohne Gesetzbuch kein Rezept.
function stufenRezept(kind, stufe) {
    const core = typeof self !== "undefined" && self.__phytoCore;
    if (!core || typeof core.stufenRezept !== "function")
        throw new Error("phyto-core fehlt — das Stufen-Rezept wohnt im Gesetzbuch (Ladereihenfolge)");
    return core.stufenRezept(kind, stufe);
}
// Der Baum- und Strauch-Bau: die Bau-Stufe `__lod` wird fuer den ganzen Bau zum Rezept (Wuchs, Wurzeln und Rinde lesen
// `__lod`), die Stufe selbst reist als Zeile mit; danach steht `__lod` wieder auf der Stufe (der Labor-Knopf bleibt).
function emitTree(P) {
    const stufe = __lod;
    __lod = stufenRezept(P.kind, stufe);
    try {
        return emitTreeRezept(P, stufe);
    } finally {
        __lod = stufe;
    }
}
function emitTreeRezept(P, stufe) {
    const nodes = growTreeNodes(P);
    if (P.tot) __totholzSchnitt(nodes, P, SEED); // Totholz: Krone gebrochen, Reisig ab, kein Laub (nach dem Wuchs)
    /* FIX v35: LOD = ABLEITUNG AUS L0. Ein Same -> EIN Individuum: das Skelett waechst bei JEDER Stufe identisch
     (gleicher RNG-Strom), niedrigere Stufen entstehen deterministisch daraus — Zweige unter der Radius-Schwelle
     fallen aus der Geometrie (das ist Pipe-Modell-treu: duenn = jung = fern unsichtbar), Blaetter werden per
     Index-Stride ausgeduennt (rng-frei, dieselbe Technik wie das Budget). Stamm, Winkel, Windphasen und Farben
     sind jetzt ueber L0/L1/L2 UND das Billboard dasselbe Individuum. */
    // Der Radius-Schnitt der L1 (H2/H5, nach dem Wuchs): Laub 0,05·trunkR; Konifere und Trauerwuchs 0,08 (ihre
    // duennen Aeste liegen unter den Nadel-Karten bzw. hinter dem Blatt-Vorhang); der Strauch liest seinen Schnitt aus
    // dem Budget (shrub[<Stufe>].schnitt, 05.10.: das Reisig unter der Blatt-Masse IST sein Nahbild — die Karten-Krone
    // gibt die Dreiecke der Klingen an die Ruten zurück). Die L2 bleibt, wie sie war.
    // Unter shrub[<Stufe>].rute·trunkR ist der Strang Reisig: Vierkant-Roehre (die Radial-Teilung der L2) auf jedem 3. Ring.
    // DIE STRAUCH-KETTE (Welle 6): beide Gitter-Stufen fahren das Rezept 1 (`stufenRezept`), die Holz-Zeile ist die Stufe
    // (0 = die Nah-Stufe, 1 = die Mittel-Stufe — im Labor wie in der Welt); die Krone (Kante und Dichte der Karten) liest
    // jede aus shrub[0]: dieselben Karten in beiden.
    // DER WUCHS AM BILD (wuchs3): der Bau ist EINE Funktion des Details d (`__baumBild`: die Bildhöhe des Baums in dieser
    // Stufe, Infinity = der Kanon) — `_pxR` die Bildpunkte je Vorlagen-Einheit. Jede Regel unten liest d: ein Strang bleibt,
    // solange sein Durchmesser am Fuß ≥ 1 px trägt (phyto-core `wuchsAnfang` über der EINEN Reihe `wuchsReihe`) oder ein
    // Blatt an ihm hängt, seine Bahn trägt die Ringe mit mehr als 1 px Versatz (`bahnAmBild`), seine Röhre die Teilung mit
    // ≤ 1 px Sehne (`__roehreAmBild`), die Krone jedes Blatt über dem Pixel (`blattAmBild`). Was die KARTE trägt (der belaubte
    // Zweig ihres Atlas-Bilds unter `geruest`·trunkR, beim Strauch `schnitt`), baut keine Röhre — in jedem d dieselbe Zahl, so
    // ist der Bau bei kleinem d ein Anfang des Baus bei großem (verschachtelt, Hoppe 1996). Bis wuchs3 lasen 29 Stellen hier
    // die Stufe (`__lod`): die L1 schnitt jeden Ast unter 0,25·trunkR (6–14 px an ihrer Nahkante), dünnte jeden 2. Ring, trug
    // eigene Wedel, die L2 eigene Nadeln und Klingen — jeder Wechsel tauschte Teile, die das Bild noch trug.
    const PC = self.__phytoCore;
    const d = __baumDetail(stufe, P.__d),
        // die Höhe, die das Bild trägt: der höchste Punkt des gewachsenen Gerüsts (der gebrochene Totbaum ist kürzer als sein Wuchs)
        _H = nodes.segs.reduce((m, s) => Math.max(m, s.p0[1], s.p1[1]), 0) || nodes.height,
        _tol = _H / d; // ein Bildpunkt in Vorlagen-Einheiten (0 im Kanon)
    const _zeile = (PORTAL_RENDER_CONFIG.lod.budget[P.kind] || {})[stufe] || {};
    // das Blatt im Maß des Kanons: phyto-core `treeParams` misst das Blatt je Stufe (`_ls`, die alte Aggregation) — der Baum
    // rechnet es zurück, seine Krone (Karte, Wedel, Strähne) ist in jedem d dieselbe (w10-lod: bis wuchs3 nur die Laub-L1)
    // (die Nadel wächst ohne `_ls` — ihr Maß ist in jeder Stufe das des Kanons: Kiefer L0 und L1 Σ 3 343)
    if (P.kind === "tree" && P._ls > 0 && P._ls !== 1)
        nodes.leaves = nodes.leaves.map((l) => (l.needle ? l : Object.assign({}, l, { scale: l.scale / P._ls })));
    const _strauchRute = P.kind === "shrub";
    const _bSK = _strauchRute ? PORTAL_RENDER_CONFIG.lod.budget.shrub[0] : null;
    if (
        _strauchRute &&
        !(
            _bSK &&
            _bSK.schnitt > 0 &&
            _bSK.blattKarte > 0 &&
            _bSK.dichte &&
            _bSK.dichte.laub > 0 &&
            _bSK.dichte.laub <= 1
        )
    )
        throw new Error("[phyto] lod.budget.shrub[0].schnitt/blattKarte/dichte fehlt (schnitt > 0)");
    // DIE TRAUER-KRONE (05.10., w10-lod): ihre Peitschen sind Straehnen — die Bahn jeder belaubten Peitsche wird VOR dem
    // Strang-Schnitt festgehalten (die Peitsche ist duenner als der Schnitt und faellt aus der Rinde; ihre Straehne haengt an
    // der Bahn). Befund (Blick-Tour V18.530, Bild 01): schlanke Klingen lasen auf 12–26 m als Papier-Streifen.
    const _trauer = (P.trop || 0) >= 0.55;
    const _trauerBaum = P.kind === "tree" && _trauer;
    const _bahnL1 = new Map();
    if (_trauerBaum) {
        const belaubt = new Set(nodes.leaves.map((l) => l.run));
        // dazu der Zweig, an dessen Spitze die Peitsche waechst (S3: er ist Teil ihrer Straehne)
        for (const r of Array.from(belaubt)) if (nodes.runMeta[r] && nodes.runMeta[r].parentRun >= 0) belaubt.add(nodes.runMeta[r].parentRun);
        for (const s of nodes.segs)
            if (belaubt.has(s.runId)) {
                if (!_bahnL1.has(s.runId)) _bahnL1.set(s.runId, []);
                _bahnL1.get(s.runId).push(s);
            }
    }
    // DIE ZEILE DER KRONE (S3, 09.10.; wuchs3: EINE für jedes d) — Gerüst, Lagen, Karten-Kante, Wedel, Strähne und Rinde
    // stehen in tree[0]; die Stufe trägt nur, was der Wirt von ihr liefert (der Wurf-Teil, tree[1].wurf). Fehlt ein Feld,
    // bricht der Bau laut.
    const _baumStufe = P.kind === "tree";
    const _b0 = PORTAL_RENDER_CONFIG.lod.budget.tree[0];
    const _bz0 = _baumStufe ? _b0 : null;
    if (_baumStufe && !(_b0.geruest > 0 && _b0.geruest < 1 && _b0.lagen > 0))
        throw new Error("[phyto] lod.budget.tree[0].geruest / lagen fehlt (0 < geruest < 1, lagen > 0)");
    // DIE NADEL-ÄSTE ALS WEDEL (S3 S2, 09.10., tree[Stufe].wedel): ein Nadel-Ast der Konifere — jeder Seitenast des Stamm-
    // Leittriebs (Quirl) — IST sein Wedel. Befund (Späher S3, Kern 78d66a63): die Koniferen-L0 trug 78–80 % Rinde — jeder
    // Nadel-Ast eine Röhre, an jedem seiner Zweiglein eine Röhre (Tanne 413 Zweiglein × 12 Dreiecke) unter einer
    // radialen Nadel-Spray je Nadelstelle (das „kugelige Büschel auf 15–20 m", W5). Jetzt: der Ast bis `ab` seiner Bahn
    // eine Röhre (L0; die L1 `ab` 0: der ganze Ast ist Wedel), danach EINE Strähne entlang der gewachsenen Bahn aus der
    // Wedel-Zelle des Atlas (pushStraehne — dasselbe Organ wie die Trauer-Peitsche), `teile` Stücke, gekreuzt (flach
    // und quer: der Wedel liest von oben UND von der Seite), breit wie die Nadeln des Asts reichen × `breite`. Alles, was
    // am Ast wächst (Zweiglein, Nadeln), ist der Wedel — es fällt aus der Geometrie, Farbe und Wind der Nadeln trägt die
    // Strähne. Die Bahn wird VOR dem Radius-Schnitt gelesen (die Nadel-Äste sind dünner als das Gerüst der L1).
    const _wedel = _baumStufe && P.conifer ? _bz0.wedel : null;
    if (
        _baumStufe &&
        P.conifer &&
        !(
            _wedel &&
            _wedel.ab >= 0 &&
            _wedel.ab < 1 &&
            _wedel.teile >= 1 &&
            _wedel.breite > 0 &&
            _wedel.nadel > 0 &&
            _wedel.rand >= 0 &&
            _wedel.winkel > 0 &&
            _wedel.winkel < 45 &&
            _wedel.spalte > 0 &&
            _wedel.holz >= 0 &&
            _wedel.holz < 1
        )
    )
        throw new Error("[phyto] lod.budget.tree[0].wedel fehlt ({ab, teile, breite, nadel, rand, 0 < winkel < 45, spalte > 0, 0 <= holz < 1})");
    const _skWedel = __weltSkalaArt(CURRENT); // die Welt-Skala der Art (wie der Wald pflanzt) — das Nadel-Mass des Wedels
    const _aeste = new Map(), // Kopf-Lauf des Nadel-Asts → { kette: [Läufe der Haupt-Bahn], blaetter: [], pfad: [Punkte] }
        _astVon = new Map(); // jeder Lauf eines Nadel-Asts → sein Kopf
    if (_wedel) {
        const M = nodes.runMeta,
            kinder = new Map();
        for (const k in M) {
            const p = M[k].parentRun;
            if (!kinder.has(p)) kinder.set(p, []);
            kinder.get(p).push(+k);
        }
        const segVon = new Map();
        for (const s of nodes.segs) {
            if (!segVon.has(s.runId)) segVon.set(s.runId, []);
            segVon.get(s.runId).push(s);
        }
        // Die Fortsetzung eines Laufs ist die der Röhre (`leadChild` im Röhren-Zug): der letzte Leit-Lauf in Wuchs-Reihenfolge —
        // Bahn des Wedels und Röhre sind derselbe Strang.
        const fort = {};
        for (const rid of segVon.keys()) if (M[rid] && M[rid].isLead && M[rid].parentRun >= 0) fort[M[rid].parentRun] = rid;
        const stamm = new Set([0]),
            offen = [0];
        while (offen.length) {
            const r = offen.pop();
            for (const c of kinder.get(r) || []) if (M[c].isLead && !stamm.has(c)) stamm.add(c), offen.push(c);
        }
        for (const s of stamm)
            for (const k of kinder.get(s) || []) {
                if (M[k].isLead) continue;
                const kette = [k];
                for (let r = k; fort[r] !== undefined; r = fort[r]) kette.push(fort[r]);
                _aeste.set(k, { kette, blaetter: [], pfad: null });
                const q = [k];
                while (q.length) {
                    const r = q.pop();
                    _astVon.set(r, k);
                    for (const c of kinder.get(r) || []) q.push(c);
                }
            }
        // DER LEITTRIEB (Gegenprüfung R1): die Nadeln am Stamm (die junge Spitze) tragen seinen Wedel entlang der Leit-Bahn —
        // ohne ihn fielen sie mit den Nadeln der Äste, die Spitze stand kahl (Höhe der Krone −2,5 bis −4 %). Schlüssel -1:
        // er ist kein Seitenast (die Röhre des Stamms bleibt, wie sie ist).
        const leit = [0];
        for (let r = 0; fort[r] !== undefined; r = fort[r]) leit.push(fort[r]);
        _aeste.set(-1, { kette: leit, blaetter: [], pfad: null });
        for (const [k, A] of _aeste) {
            const sg = [];
            for (const r of A.kette) for (const s of segVon.get(r) || []) sg.push(s);
            A.pfad = sg.length ? [sg[0].p0].concat(sg.map((s) => s.p1)) : [];
            A.segs = sg;
        }
        for (const l of nodes.leaves) {
            const k = _astVon.get(l.run);
            if (k !== undefined) _aeste.get(k).blaetter.push(l);
            else if (stamm.has(l.run)) _aeste.get(-1).blaetter.push(l);
        }
        for (const [k, A] of _aeste) if (A.pfad.length < 2 || !A.blaetter.length) _aeste.delete(k);
    }
    // DIE RÖHRE DES NADEL-ASTS AM BILD (wuchs3): bis `wedel.ab` seiner Bahn trägt ein Nadel-Ast seine Röhre, solange sein
    // Durchmesser am Fuß ≥ 1 px trägt — darunter ist er ganz Wedel (bis wuchs3 die Stufe: L0 `ab` 0,35, L1 0).
    const _wedelAb = (k) => {
        const A = _aeste.get(k);
        return A && A.segs.length && (2 * A.segs[0].r0 * d) / _H >= 1 ? _wedel.ab : 0;
    };
    // DER STRANG AM BILD (wuchs3, phyto-core `wuchsReihe` · `wuchsAnfang`): die Läufe in der EINEN Reihe nach ihrem Radius am
    // Fuß (geschlossen unter den Eltern — kein Ast ohne Träger), am Detail d steht ihr Anfang: jeder Lauf, dessen Durchmesser am
    // Fuß ≥ 1 px trägt; in ihm fällt das Stück, das ganz unter dem Pixel liegt (die Spitze). Bis wuchs3 die Stufe: die L1 ab
    // 0,25·trunkR (die Trauer 0,6, das Totholz der Pixel an 704 px), die L2 ab 0,13, die L0 alles — gemessen am Bild: die L1
    // schnitt Äste von 6–14 px Durchmesser an ihrer Nahkante.
    if (d < Infinity) {
        const fussR = new Map();
        for (const s of nodes.segs) if (!fussR.has(s.runId)) fussR.set(s.runId, s.r0);
        const laeufe = Array.from(fussR.keys())
            .sort((a, b) => a - b)
            .map((id) => {
                const m = nodes.runMeta[id];
                return { id, w: fussR.get(id), eltern: m && m.parentRun >= 0 && fussR.has(m.parentRun) ? m.parentRun : null };
            });
        const bleibt = new Set(PC.wuchsReihe(laeufe).slice(0, PC.wuchsAnfang(laeufe, d, _H)));
        nodes.segs = nodes.segs.filter((s) => bleibt.has(s.runId)); // der Lauf bleibt ganz: seine Spitze verjüngt sich im Bild
    }
    // DIE NAHKRONE L0 (W5 04.10., S7 05.10.) und DIE MITTEL-KRONE L1 (S3 09.10.) — Studio-Budget tree[0]/tree[1], NACH dem
    // Wuchs: kein rnd()-Zug, FIX v35. Nur Baeume (P.kind === "tree"; der Strauch faehrt das Rezept 1 — `stufenRezept` —,
    // jede neue Art erbt die Baum-Krone nicht still):
    //  - DIE LAGEN-WAHL (S3): Laub-Karten aus dem EINEN Blatt-Atlas (Breitblatt-Zellen) auf so vielen Blattstellen, dass die
    //    Krone die Zeile `lagen` haelt (`__lagenWahl`: phyto-core `kronenLagen` schaetzt die Lagen der vollen Krone, die
    //    Stufe traegt den groessten Anteil im Index-Stride, dessen Krone die Zeile haelt — geschlossen nachgeschaetzt).
    //    Befund (Kern V18.536, kronen-linse 24 Ansichten): die Laub-L0 trug 35–72 Quad-Lagen je Kronen-Pixel (jede Lage
    //    alpha-getestet und schattiert, 65 % ihrer Fragmente verworfen), die L1 24–47 — der Blatt-Stride `dichte.laub`
    //    war nur gegen die saettigende binaere Deckung geeicht. Die ZWEIG-WAHL (der Anteil der Laeufe traegt alle seine
    //    Blaetter) ballte die Karten: bei 15–28 Lagen deckte die Eiche-L0 nur 0,74–0,86 ihres Bilds von V18.536 (Kern-
    //    Messung 09.10.); die gleichmaessige Lagen-Wahl haelt 13,7–15,7 Lagen bei 0,945–1,077. Kante `blattKarte`
    //    (Blatt-Groessen) an der L0-Deckungs-Tafel geeicht (gate:asset-contract D0);
    //  - DAS GERUEST (S3): die L0 baut keinen Strang unter `geruest`·trunkR — das Atlas-Bild IST ein belaubter Zweig, die
    //    Karte traegt ihn (die L1 schneidet ihr Geruest schon im Radius-Schnitt, oben);
    //  - die Konifere: ihre Nadel-Aeste sind Wedel (oben, `_aeste`) — keine Nadel-Karte;
    //  - der Trauerwuchs: je Peitsche EINE Straehne (pushStraehne) entlang ihrer gewachsenen Bahn;
    //  - DER TRAEGER (L0): jede Karte und Straehne haengt an ihrem Lauf (`run` des Blatts) — er und jeder Vorfahr werden
    //    gebaut, ein Strang unter `rinde.ast`·trunkR ohne Traeger faellt ganz (kein kahler Stock, keine schwebende Karte:
    //    der Pruefer sah Fichte 656/1406, Mammut 541/905 Karten ohne Zweig, die Weiden-Straehnen ohne Peitsche);
    //  - die Rinde (L0): unter `rinde.ast`·trunkR jeder 2. Ring, unter `rinde.reisig`·trunkR jeder 3. (mindestens Erst und
    //    Letzt), beide in der Radial-Teilung der L1; Stamm und Starkaeste bleiben ganz (Fuss, Gabel-Kugeln); die
    //    Wurzel-Primaerstraenge tauchen ab (emitRoots).
    // (wuchs3: jede dieser Regeln gilt in JEDEM d — sie sind Gesetz der Karte, nicht der Stufe; die Ring-Dünnung der Rinde
    // ist die Bahn am Bild, unten.)
    const _laubKrone = _baumStufe && !P.conifer && !_trauer;
    let _rz = null;
    if (_baumStufe) {
        _rz = _b0.rinde;
        if (!_rz || !(_rz.ast > 0) || !(_rz.reisig > 0) || !(_rz.reisig < _rz.ast))
            throw new Error("[phyto] lod.budget.tree[0].rinde fehlt (ast > reisig > 0)");
        if (
            _trauer &&
            (!(_b0.boden > 0) ||
                !_b0.straehne ||
                !(_b0.straehne.breite > 0) ||
                !(_b0.straehne.teile >= 1) ||
                !(_b0.straehne.holz >= 0 && _b0.straehne.holz < 1))
        )
            throw new Error("[phyto] lod.budget.tree[0].boden/straehne fehlt");
    }
    // Die Trauer-Krone baut keine Einzel-Klinge: jede Peitsche (der Lauf, an dem growSkeleton ihre Blaetter
    // haengt — `run`) wird EINE Straehne entlang ihrer gewachsenen Bahn. Die Straehnen-Wahl ist die Peitschen-Wahl.
    const _peitschen = new Map();
    if (_trauerBaum) {
        for (const l of nodes.leaves) {
            if (!_peitschen.has(l.run)) _peitschen.set(l.run, []);
            _peitschen.get(l.run).push(l);
        }
    }
    // DIE LAUB-KRONE IST EINE (w10-lod): die L1 trägt die Krone der L0 Karte für Karte — dieselben Blattstellen im Maß der L0
    // (das Blatt-Maß der Stufe `_ls` zurückgerechnet, der Wuchs ist derselbe Strom), dieselbe Lagen-Wahl und Kante aus tree[0],
    // dieselbe Zelle und Farbe; sie dünnt nur ihr Holz (geruest). Die Karte kostet 2 Dreiecke (Eiche 147), das Holz trägt die
    // Stufe. Bis hier wählte die L1 eigene, doppelt so große Karten auf 13 Lagen: ihr Umriss bestand aus ANDEREN Karten —
    // lod.K5 headless (Bau-Fehler, 12 m, 1920 × 1080) Eiche 1,94 → 0,03 px, Birke, Buche ≤ 0,04, Karst 0,17.
    if (_laubKrone) {
        if (!(_b0.blattKarte > 0)) throw new Error("[phyto] lod.budget.tree[0].blattKarte fehlt");
        nodes.leaves = __lagenWahl(nodes.leaves, _b0.blattKarte, _b0.lagen); // das Maß des Kanons (oben)
    } else if (_wedel) nodes.leaves = []; // die Nadeln reisen im Wedel (Farbe und Wind der Strähne)
    else {
        // Der Strauch traegt in seinen Gitter-Stufen nur den Anteil shrub[0].dichte.laub der Blattstellen als Karte
        // (05.10.: die Karte misst blattKarte Blatt-Groessen — das Blatt des Atlas ist halb so lang wie gestern, die Karte
        // waechst, ihre Zahl faellt bei gleicher Bild-Deckung; Welle 6: die Kronen-Zeile shrub[0] fuer Nah- und Mittel-Stufe).
        const lfP = P._lf != null ? P._lf : 1;
        const lfL = _baumStufe ? 1 : _strauchRute ? lfP * _bSK.dichte.laub : lfP;
        if (lfL < 1 && nodes.leaves.length > 3) {
            const L = nodes.leaves,
                keep = Math.max(3, Math.round(L.length * lfL)),
                st = L.length / keep,
                K = [];
            for (let t = 0; t < keep; t++) K.push(L[Math.floor(t * st)]);
            nodes.leaves = K;
        }
    }
    // DIE PEITSCHEN-WAHL (S3, 09.10.): die Trauer-Krone haelt ihre Zeile `lagen` wie die Laub-Krone — alle Peitschen
    // probehalber als Straehne gelegt liefern die Lagen der vollen Krone (phyto-core `quadLagen`), die Stufe traegt den
    // Anteil LAGEN_RESERVE·lagen / Schaetzung der Peitschen im Index-Stride; jede andere faellt mit ihrem Traeger.
    // Befund (kronen-linse, Kern V18.536): die Weiden-L1 trug 13,2–21,7 Lagen (Zeile 12), die L0 bis 17,5.
    // DER ENDZWEIG GEHOERT ZUR STRAEHNE (S3): die Peitsche waechst an der Spitze eines Endzweigs (unter 0,063·trunkR — die
    // Abbruch-Schwelle des Wuchses), der nur sie traegt; seine Bahn ist der Anfang ihrer Straehne, eine Roehre baut er
    // nicht. Befund (Weide-L0, Kern V18.536): 187 Endzweige × 12 Dreiecke trugen je eine Straehne.
    const _peitschenBahn = new Map(),
        _peitschenEltern = new Set(),
        _wurfPeitschen = new Set();
    if (_trauerBaum) {
        const eltern = new Map();
        for (const w of _peitschen.keys()) {
            const p = nodes.runMeta[w] ? nodes.runMeta[w].parentRun : -1;
            if (p >= 0) eltern.set(w, p);
        }
        const bahn = (r) => _bahnL1.get(r) || []; // die Bahn von vor dem Strang-Schnitt (in jedem d dieselbe)
        for (const [w, Lw] of _peitschen) {
            const sg = bahn(eltern.has(w) ? eltern.get(w) : -1).concat(bahn(w));
            if (!sg.length || !Lw.length) continue;
            let Lm = 0;
            for (const l of Lw) Lm += l.scale;
            _peitschenBahn.set(w, { pts: [sg[0].p0].concat(sg.map((x) => x.p1)), Lm: Lm / Lw.length }); // das Blatt-Maß des Kanons (oben)
        }
        if (_peitschenBahn.size > 3) {
            const _st = _b0.straehne,
                PC = self.__phytoCore,
                probe = [];
            for (const [w, B] of _peitschenBahn) {
                const Lw = _peitschen.get(w);
                pushStraehne(probe, B.pts, B.Lm, _st.breite * B.Lm, Lw, Lw.map(() => ({ r: 0, g: 0, b: 0 })), nodes.height * _b0.boden, _st.teile, PC.BLATT_ATLAS_WEIDE.zelle, PC.BLATT_ATLAS_BREIT.kern);
            }
            const pos = new Float32Array(probe.length * 12);
            probe.forEach((g, i) => pos.set(g.attributes.position.array, i * 12));
            const voll = PC.quadLagen(pos, probe.length, 64);
            const f = voll > 0 ? Math.min(1, (LAGEN_RESERVE * _b0.lagen) / voll) : 1; // EIN Lagen-Maß der Krone (w10-lod)
            if (f < 1) {
                const W = Array.from(_peitschenBahn.keys()),
                    keep = Math.max(3, Math.round(W.length * f)),
                    st = W.length / keep,
                    K = new Set();
                for (let t = 0; t < keep; t++) K.add(W[Math.floor(t * st)]);
                for (const w of W) if (!K.has(w)) _peitschenBahn.delete(w);
            }
        }
        for (const w of Array.from(_peitschen.keys())) if (!_peitschenBahn.has(w)) _peitschen.delete(w);
        for (const w of _peitschen.keys()) if (eltern.has(w)) _peitschenEltern.add(eltern.get(w));
        // der Wurf der Trauer-L1 hält wurf.lagen wie die Karten der Laub-Krone (`_wurfBlatt`): der Anteil wurf.lagen/lagen der
        // Peitschen mit der Reserve der Lagen-Wahl, im Index-Stride
        if (_zeile.wurf) {
            const W = Array.from(_peitschen.keys()),
                n = Math.max(3, Math.round((W.length * LAGEN_RESERVE * _zeile.wurf.lagen) / _b0.lagen));
            for (let t = 0; t < n && t < W.length; t++) _wurfPeitschen.add(W[Math.floor((t * W.length) / n)]);
        }
    }
    // DER TRAEGER (S7): jede gehaltene Karte bzw. Straehne haengt an ihrem Lauf — er und jeder Vorfahr bis zum Stamm
    // werden gebaut; ein duenner Strang ohne Traeger-Lauf faellt ganz (kein kahler Stock, keine schwebende Karte).
    const _traeger = new Set();
    if (_baumStufe) {
        const mark = (r) => {
            while (r != null && r >= 0 && !_traeger.has(r)) {
                _traeger.add(r);
                r = nodes.runMeta[r] ? nodes.runMeta[r].parentRun : -1;
            }
        };
        if (_trauer) for (const w of _peitschen.keys()) mark(w);
        else for (const l of nodes.leaves) mark(l.run);
    }
    const barkGeos = [],
        folGeos = [];
    // DER SCHATTEN-TEIL DER L1 (S3 S4, 09.10. — DAS EINE WURF-GESETZ, tree[1].wurf): die Mittel-Stufe liefert ihren Wurf als
    // EIGENES Teil `teil: "schatten"` — das Geruest ab wurf.durchmesserM Welt-Durchmesser (der Kaskaden-Texel k0 der Welt)
    // als Dreikant (Rinden-Gesetz `lodIn` 3) und die Karten bzw. Straehnen der Krone auf wurf.lagen Lagen (dieselben
    // Stellen wie das Bild: eine Teilmenge der L1-Karten), verschmolzen zu EINEM Gitter mit dem Attribut `aDeckt` (Rinde 1,
    // Karte 0 — der Wirt zeichnet es mit EINEM Schatten-Stoff: Alpha = max(aDeckt, Atlas-Alpha), nur in den Kaskaden).
    // Befund (Mess-Wiese, werkbank band V18.536): die Baum-Werfer trugen k0 125 490 / k1 18 616 Dreiecke in 22 Befehlen —
    // je Gestalt der Vorsatz der L1-Rinde (Eiche 2 894–4 096, Tanne 4 062–4 640) UND die ganze Krone (Lagen 24–47) in je
    // zwei Stoffen; der drawRange-Vorsatz (`__wurf`) ist gefallen.
    // (wuchs3) Der Wurf-Teil ist eine LIEFERUNG der Stufe, nicht ihre Form: die Zeile der Stufe trägt ihn (tree[1].wurf, die
    // Stufe, die der Wirt werfen lässt) — sein Gesetz (Kaskaden-Texel, Lagen) ist in jedem d dasselbe.
    const _wurf1 = P.kind === "tree" && _zeile.wurf ? _zeile.wurf : null;
    if (_wurf1 && !(_wurf1.durchmesserM > 0 && _wurf1.teil === "schatten" && _wurf1.lagen > 0))
        throw new Error("[phyto] lod.budget.tree[" + stufe + "].wurf fehlt ({durchmesserM, teil: \"schatten\", lagen})");
    const _skW = _wurf1 ? __weltSkalaArt(CURRENT) : 0; // die Welt-Skala der Art (wie der Wald pflanzt)
    if (_wurf1 && !(_skW > 0)) throw new Error("[phyto] placement.scale." + CURRENT + " fehlt (Schatten-Teil der L1)");
    const _wurfR = _wurf1 ? _wurf1.durchmesserM / (2 * _skW) : 0; // der Radius-Schnitt in Vorlagen-Einheiten
    const _wurfRinge = []; // die Bahnen der werfenden Straenge (Ringe nach Bahn-Toleranz)
    const barkBase = new THREE.Color(P.barkA),
        barkTip = new THREE.Color(P.barkB);
    const flare = P.flare || 0,
        fh = nodes.height * 0.14,
        ffR = (y) =>
            1 + flare * 0.85 * Math.exp(-Math.max(0, y) / fh) + flare * 0.5 * Math.exp(-Math.max(0, y) / (fh * 0.35));
    const meta = nodes.runMeta,
        runs = new Map();
    for (const s of nodes.segs) {
        if (!runs.has(s.runId)) runs.set(s.runId, []);
        runs.get(s.runId).push(s);
    }
    const leadChild = {};
    for (const rid of runs.keys()) {
        const mm = meta[rid];
        if (mm && mm.isLead && mm.parentRun >= 0) leadChild[mm.parentRun] = rid;
    }
    // GABEL-GESETZ (V18.501): ein Kind waechst vom Segment-Ende AUF der Mutter-Achse — seine Gelenk-Kugel
    // (1,5 r) liegt im Mutter-Ast, solange das Kind deutlich duenner ist. Eine Naht zu fuellen gibt es nur
    // an der GABEL (r_Kind ≥ 0,8 r_Mutter). Gemessen (CPU-Raster, 7 Arten × Stufen × 1–12-fach): ohne die
    // verdeckten Kugeln mittlere Abweichung 0,0000, hoechstens 27 von 536 000 Pixeln; Strauch L1 69k → 45k.
    const __mutterRing = (s0) => {
        const mm = meta[s0.runId],
            par = mm && mm.parentRun >= 0 ? runs.get(mm.parentRun) : null;
        if (!par) return 0;
        let best = null,
            bd = Infinity;
        for (const ps of par) {
            const dx = ps.p1[0] - s0.p0[0],
                dy = ps.p1[1] - s0.p0[1],
                dz = ps.p1[2] - s0.p0[2],
                d = dx * dx + dy * dy + dz * dz;
            if (d < bd) {
                bd = d;
                best = ps;
            }
        }
        return best && bd <= 1e-10 ? best.r1 * ffR(best.p1[1]) : 0;
    };
    function strandRings(head) {
        let rid = head,
            rings = [],
            first = true;
        while (rid !== undefined && runs.has(rid)) {
            const sl = runs.get(rid),
                s0 = sl[0];
            if (first) {
                rings.push({ c: s0.p0, r: s0.r0 * ffR(s0.p0[1]), sway: s0.sway0, depth: s0.depth });
                first = false;
            }
            for (const s of sl) rings.push({ c: s.p1, r: s.r1 * ffR(s.p1[1]), sway: s.sway1, depth: s.depth });
            rid = leadChild[rid];
            if (_peitschenEltern.has(rid)) break; // der Endzweig der Peitsche ist ihre Straehne
        }
        // (wuchs3) Die Ringe dünnt die Bahn am Bild (unten, `__ringBahn` mit 1 px) — bis wuchs3 die Stufe: die L1 jeden 2.
        // Ring, die L0 unter `rinde.ast`·trunkR jeden 2., unter `reisig` jeden 3., das Strauch-Reisig jeden 3.
        return rings;
    }
    // DIE BAHN AM BILD (W6 05.10., wuchs3): ein Ring eines Asts fällt, wenn Mitte und Radius höchstens einen Bildpunkt
    // (Baumhöhe ÷ d) von der Strecke seiner Nachbarn abweichen (bis wuchs3 die Zeile tree[1].ringToleranz 0,001 Baumhöhen,
    // nur in der L1, die L0 jeden 2./3. Ring dünner Äste). Der STAMM (thick > 0,6 im Rinden-Gesetz) behält jeden Ring: seine
    // Ringe tragen das Rinden-Bild (Platten, Furchen, Moos, Narben — das Gitter-Gesetz blendet die Furche mit dem Ring-Abstand
    // in ihr Mittel); gemessen trug die Bahn im Kronenraum (K20) den Umriss der Weide 4 px neben ihre L0. Im Kanon (d = ∞)
    // bleibt jeder Ring.
    const _ringTol1 = _tol;
    for (const rid of runs.keys()) {
        const mm = meta[rid];
        if (mm && mm.isLead) continue;
        if (_trauerBaum && (_peitschen.has(rid) || _peitschenEltern.has(rid))) continue; // die Peitsche (und ihr Endzweig) ist ihre Straehne (unten)
        // der Nadel-Ast: was an ihm waechst, ist sein Wedel; er selbst ist bis `ab` Roehre, solange sein Fuß am Bild trägt
        if (_wedel && _astVon.has(rid) && !(_aeste.has(rid) && _wedelAb(rid) > 0)) continue;
        // DER TRÄGER (S7) — auch das Totholz (w28-nadel-stufe: ohne Krone trägt keine Karte den feinen Strang, er fällt unter
        // `rinde.ast` in jedem d gleich)
        if (_baumStufe && !P.conifer && runs.get(rid)[0].r0 < nodes.trunkR * _rz.ast && !_traeger.has(rid)) continue;
        if (_laubKrone && runs.get(rid)[0].r0 < nodes.trunkR * _b0.geruest) continue; // die Karte trägt ihn (ihr Atlas-Zweig)
        let rings = strandRings(rid);
        if (_ringTol1 > 0 && rings[0].r - nodes.trunkR * 0.12 <= nodes.trunkR * 0.88 * 0.6) rings = __ringBahn(rings, _ringTol1);
        if (_wedel && _aeste.has(rid)) rings = __bahnBis(rings, _wedelAb(rid));
        if (rings.length < 2) continue;
        const baseRing = rings[0];
        const _roehre = __roehreAmBild(baseRing.r, d, _H); // die Teilung am Bild des Strangs
        if (rings.length > 1 && baseRing.c[1] < nodes.height * 0.04 && baseRing.r > nodes.trunkR * 0.6) {
            // Stammfuss: Buttress in den Boden fuehren (absenken, verjuengen, schliessen) — die Ringe tragen `fuss`, das Rinden-Gesetz liest den Strang-Radius darueber
            const R0 = baseRing.r,
                cx = baseRing.c[0],
                cz = baseRing.c[2],
                bd = Math.min(R0 * 0.85, nodes.trunkR * 1.7);
            rings = [
                { c: [cx, -bd, cz], r: R0 * 0.1, sway: 0, depth: baseRing.depth, fuss: true },
                { c: [cx, -bd * 0.5, cz], r: R0 * 0.52, sway: 0, depth: baseRing.depth, fuss: true },
                { c: [cx, -bd * 0.18, cz], r: R0 * 0.84, sway: 0, depth: baseRing.depth, fuss: true },
            ].concat(rings);
        }
        buildTube(barkGeos, rings, P, barkBase, barkTip, nodes.trunkR, undefined, undefined, _roehre);
        if (_wurfR > 0 && baseRing.r >= _wurfR) _wurfRinge.push(rings);
        const s0 = runs.get(rid)[0];
        const rMutter = s0.depth > 0 ? __mutterRing(s0) : 0;
        if (s0.depth > 0 && baseRing.r > nodes.trunkR * 0.035 && !(rMutter > 0 && baseRing.r < rMutter * 0.8)) {
            const cc = barkBase
                .clone()
                .lerp(barkTip, clamp(s0.p0[1] / nodes.height, 0, 1) * 0.5 + (s0.depth / Math.max(1, P.maxDepth)) * 0.3);
            pushJointSphere(barkGeos, s0.p0, baseRing.r * 1.5, cc, s0.sway0);
        }
    }
    {
        // TOTE AESTE: kurze graue Stummel am unteren Stamm, wo die Schattenaeste abstarben — echte Segment-Hoehen, dicker Stamm (depth ist unzuverlaessig)
        const ys = nodes.segs.map((s) => s.p1[1]),
            yTop = Math.max.apply(null, ys),
            yBot = Math.min.apply(null, ys),
            span = Math.max(0.1, yTop - yBot);
        const stubLo = yBot + span * 0.14,
            stubHi = yBot + span * 0.52;
        const deadA = new THREE.Color(P.barkA).multiplyScalar(0.72),
            deadB = new THREE.Color(P.barkB).multiplyScalar(0.72); // STAMMrinde, nur abgedunkelt (tot) — kein graues Fremdmaterial
        const stummelZ = samenKern().samenOrt.stummel,
            dh = (p) => stummelZ(p[0], p[1], p[2]);
        // Die Stummel-Maße sind am Stamm der FORM bemessen (phyto-core trunkForm): der schlanke Stamm des Welt-Maßes (K20)
        // zieht sie mit (ein Stummel von 3,5 cm Vorlage stand dicker als der Stamm).
        const stummel = nodes.trunkForm > 0 ? nodes.trunkR / nodes.trunkForm : 1;
        let stubN = 0;
        for (const sg of nodes.segs) {
            const h = sg.p0[1];
            if (sg.r0 < nodes.trunkR * 0.4) continue; // nur am dicken Stamm
            if (h < stubLo || h > stubHi) continue;
            if (dh(sg.p0) > 0.22 || stubN >= 6) continue;
            stubN++;
            const ang = dh([sg.p1[0] + 0.3, sg.p0[1], sg.p1[2] - 0.2]) * 6.2831,
                down = -0.2 - 0.55 * dh(sg.p1);
            const odir = vnorm([Math.cos(ang), down, Math.sin(ang)]);
            const baseR = Math.max(0.035 * stummel, sg.r0 * (0.16 + 0.1 * dh(sg.p0))),
                L = baseR * (6 + 8 * dh(sg.p1));
            const start = vadd(sg.p0, vscl(odir, sg.r0 * 0.6));
            const NST = 4,
                stubRings = [];
            for (let i = 0; i <= NST; i++) {
                const f = i / NST,
                    c = vadd(start, vscl(odir, L * f));
                c[1] -= L * f * f * 0.4; // tot -> haengt ab
                stubRings.push({
                    c,
                    r: i === NST ? Math.max(0.01 * stummel, baseR * 0.05) : baseR * (1 - f * 0.72),
                    sway: sg.sway0 * (1 - f),
                    depth: 1,
                });
            }
            buildTube(barkGeos, stubRings, P, deadA, deadB, nodes.trunkR, true, 0.85, __roehreAmBild(baseR, d, _H)); // STAMM-Oberflaeche, keine Floete, schliesst im Punkt — die Teilung am Bild (wuchs3)
        }
    }
    const lc = vegFarbe(seasonTint),
        lc2 = vegFarbe(seasonAccent);
    // DIE L1-KRONE (FIX v31/v32, H5 04.10.): Laub traegt L1 als KARTEN aus dem EINEN Atlas (Breitblatt-Zellen); der
    // Trauerwuchs (Weide, trop ≥ 0,55) traegt seit 05.10. auch in der L1 Straehnen aus dem Atlas (tree[1].straehne,
    // unten) — die schlanke Klinge las als Papier-Streifen; die Konifere (S3) ihre Wedel. Der Strauch (05.10.): sein
    // Rezept 1 traegt Nah- und Mittel-Stufe (`stufenRezept`) — es trug Klingen, die L1-Aggregation (Blatt ×2,05, 21 % der
    // Stellen) machte daraus breite Papier-Streifen (Blick-Tour 01). Jetzt traegt er Karten aus dem EINEN Atlas wie jede
    // Laub-Krone, Kante shrub[0].blattKarte (gemessen an der Bild-Deckung der Klingen).
    const _strauchKarte = _strauchRute;
    const useTexL = _laubKrone || _strauchKarte;
    // Die Karten-GEOMETRIE liest nur den Steckbrief des Kerns (Zellen, Kern), nie das Atlas-BILD: sie wird immer gebaut.
    // Das Bild braucht nur, wer zeichnet — das Labor (Haupt-Thread) hier, der Foundry-Worker erst, wenn er eine Karte
    // baeckt (__replyBakeImpostor). Fehlt der Maler, wirft bakeLeafAtlas laut (kein Rueckfall auf Klingen: die L0 hatte
    // dort halbkahle Kronen aus der Karten-Ausduennung).
    if ((useTexL || _wedel || _trauerBaum) && !_leafAtlas && globalThis.__PHYTO_FOUNDRY !== true) bakeLeafAtlas();
    // DIE LEISE KONSOLE (08.07.): die per-Bau-INFO-Zeile flutete den Boot (~112 Zeilen)
    // und ertraenkte echte Signale — nur noch hinter dem Debug-Flag (__phytoDebug).
    if (globalThis.__phytoDebug)
        console.log(
            "[phyto] Bau am Bild d=" +
                d +
                ": " +
                (useTexL ? "Multi-Blatt-KARTEN" : _wedel ? "Nadel-WEDEL" : _trauerBaum ? "Trauerwuchs-STRAEHNEN" : "GEOMETRIE")
        );
    const folGeosTex = [];
    const wurfKarten = []; // die Karten des Schatten-Teils (L1, S4)
    let _lq = 0;
    // Kante und Zelle der Krone liest das BUDGET (PORTAL_RENDER_CONFIG.lod.budget.tree[Stufe] bzw. shrub[0]) und den
    // Atlas-Steckbrief des Kerns — fehlt eins, ist das ein Vertragsbruch, kein stiller Rueckfall auf ein Literal.
    const _atl = self.__phytoCore;
    const _blattKarte = useTexL ? (_strauchKarte ? _bSK.blattKarte : _b0.blattKarte) : 0;
    if (useTexL && !(_blattKarte > 0))
        throw new Error("[phyto] lod.budget." + (_strauchKarte ? "shrub[0]" : "tree[0]") + ".blattKarte fehlt");
    // Die Schatten-Karten (L1, S4): eine Teilmenge der L1-Karten, die wurf.lagen Lagen haelt (dieselbe Lagen-Wahl).
    const _wurfBlatt = _wurf1 && _laubKrone ? new Set(__lagenWahl(nodes.leaves, _blattKarte, _wurf1.lagen)) : null;
    const _blattTon = samenKern().samenOrt.blatt;
    // die Mischung des Blatts ist EIN Gesetz (phyto-core LAUB_MISCHUNG): die Ferne trägt sein Mittel (`laubGebacken`, ferne#1)
    const _lm = _atl.LAUB_MISCHUNG;
    const _blattTint = (l) => {
        // FIX v35: Tint = hash(Blattposition) — dasselbe Blatt hat in JEDER LOD-Stufe dieselbe Farbe (samen-core `samenOrt.blatt`)
        return lc
            .clone()
            .lerp(lc2, _blattTon(l.pos[0], l.pos[1], l.pos[2]) * _lm.akzent)
            .lerp(vegFarbe(P.leafCol), P.kind === "shrub" ? _lm.strauch : _lm.art);
    };
    // DIE PARTIEN DER KRONE (T2): die Laubkrone (Baum, keine Konifere, kein Trauer-Vorhang) lichtet je Ast-Partie — jede
    // Laub-Geometrie traegt die Partie ihres Blatts (phyto-core kronenPartien) in die Normale der Krone (unten).
    const _partieVon = P.kind === "tree" && !P.conifer && !_trauer ? _atl.kronenPartien(nodes.runMeta) : null;
    const _partie = new Map();
    // Die Trauer-Krone trägt keine Klinge: ihre Blaetter reisen in den Straehnen (unten).
    // DIE NADEL AM BILD (wuchs3, phyto-core `blattAmBild`; der Baum trägt Wedel, die Nadel bleibt dem Kraut ohne Krone): über
    // dem Pixel jede Nadel in ihrem Maß, darunter der Flächen-Erhalt (Cook & Halstead 2007) — bis wuchs3 die L2 fest × 2,6.
    let _nadelN = 0,
        _nadelM = 0;
    for (const l of nodes.leaves) if (l.needle) (_nadelN++, (_nadelM += l.scale));
    const _nadelK = _nadelN ? PC.blattAmBild(_nadelN, _nadelM / _nadelN, d, _H).k : 1;
    for (const l of _trauerBaum ? [] : nodes.leaves) {
        const _g0 = folGeos.length,
            _t0 = folGeosTex.length;
        if (l.needle) {
            const col = vegFarbe(_lm.nadel).lerp(lc, _lm.nadelTi);
            pushNeedle(folGeos, l.pos, l.dir, l.scale * _nadelK, col, l.sway, l.phase, l.omega);
        } else {
            const tint = _blattTint(l);
            if (useTexL) {
                // Das Blatt-Mass der Art: der Strauch liest die Grossblatt-Zelle (seine Karte ist klein), der Baum
                // seine Baum-Zweige im Wechsel (05.10.).
                const zelle = _strauchKarte ? _atl.BLATT_ATLAS_GROSS.zelle : _lq++ % _atl.BLATT_ATLAS_BREIT.zellen;
                pushLeafClusterQuad(
                    folGeosTex,
                    l.pos,
                    l.dir,
                    l.up,
                    l.scale * _blattKarte,
                    tint,
                    l.sway,
                    l.phase,
                    l.omega,
                    zelle
                );
                if (_wurfBlatt && _wurfBlatt.has(l))
                    pushLeafClusterQuad(
                        wurfKarten,
                        l.pos,
                        l.dir,
                        l.up,
                        l.scale * _blattKarte,
                        tint,
                        l.sway,
                        l.phase,
                        l.omega,
                        zelle
                    );
            } // FIX v32: ALLE Blattstellen, 2 statt 28 Dreiecke. Die Kante kommt aus dem Budget.
            else {
                const lp = P.leafShape;
                pushLeaf(folGeos, l.pos, l.dir, l.up, l.scale, lp, tint, 1, l.sway, l.phase, l.omega, 0.5);
            }
        }
        if (_partieVon) {
            const p = _partieVon(l.run);
            for (let k = _g0; k < folGeos.length; k++) _partie.set(folGeos[k], p);
            for (let k = _t0; k < folGeosTex.length; k++) _partie.set(folGeosTex[k], p);
        }
    }
    // DIE TRAUER-STRAEHNE der L0 (S7) und der L1 (05.10.): jede gehaltene Peitsche wird EINE Karten-Kette entlang ihrer
    // gewachsenen Bahn (pushStraehne) — Breite `straehne.breite` Blattlaengen, `straehne.teile` Stuecke (die Zeile der
    // Stufe: tree[0] bzw. tree[1]), nie unter `boden`·Baumhoehe. Die L1 liest die Bahn von vor dem Radius-Schnitt; ihr
    // Schatten-Teil traegt dieselben Straehnen (beide Karten: die haengende Straehne steht lotrecht, eine allein wuerfe
    // mittags nur ihre Kante).
    // DIE FARBE VON WEDEL UND STRÄHNE (Gegenprüfung R1; FARB-GESETZ: die Karten-Albedo ist im Mittel die Farbe dessen, was die
    // Karte trägt): der Wedel trägt den Nadel-Ast, die Strähne der L1 die Peitsche samt ihrem Ast — Laub UND Holz.
    // `wedel.holz` / `straehne.holz` ist der Anteil des Holzes an ihrem Mittel
    // (die Rinde des Baums: das Mittel der Vertex-Farben seiner Röhren, Furchen und Flechten inbegriffen), geeicht an der
    // Kronenfarbe der Karten von V18.536 (Bild-Tafel, ΔE76 ≤ 2). Befund: ohne Holz trug die Koniferen-Karte 16 % Rinden-
    // Texel statt 28–31 % — in der Wedel-Zelle deckt die Nadel ihr Holz zu 99,9 % (Holz-Probe am Maler) —, die Karten
    // waren um ΔE 2,4–5,2 heller und grüner.
    const _rm = [0, 0, 0];
    let _rn = 0;
    if (_wedel || _trauerBaum)
        for (const g of barkGeos) {
            const c = g.attributes.color;
            if (!c) continue;
            for (let i = 0; i < c.count; i++) {
                _rm[0] += c.array[i * 3];
                _rm[1] += c.array[i * 3 + 1];
                _rm[2] += c.array[i * 3 + 2];
            }
            _rn += c.count;
        }
    const _rindeMittel = _rn ? new THREE.Color(_rm[0] / _rn, _rm[1] / _rn, _rm[2] / _rn) : null;
    if (_trauerBaum) {
        const _bodenY = nodes.height * _b0.boden;
        const _st = _b0.straehne;
        for (const [w, Lw] of _peitschen) {
            const { pts, Lm } = _peitschenBahn.get(w);
            const farben = Lw.map((l) => {
                const c = lc
                    .clone()
                    .lerp(lc2, _blattTon(l.pos[0], l.pos[1], l.pos[2]) * _lm.akzent)
                    .lerp(vegFarbe(P.leafCol), _lm.art);
                return _rindeMittel ? c.lerp(_rindeMittel, _st.holz) : c;
            });
            for (const ziel of _wurfPeitschen.has(w) ? [folGeosTex, wurfKarten] : [folGeosTex])
                pushStraehne(
                    ziel,
                    pts,
                    Lm,
                    _st.breite * Lm,
                    Lw,
                    farben,
                    _bodenY,
                    _st.teile,
                    _atl.BLATT_ATLAS_WEIDE.zelle,
                    _atl.BLATT_ATLAS_BREIT.kern
                );
        }
    }
    // DER WEDEL (S3 S2, Gegenprüfung R1): jeder Nadel-Ast — und der Leittrieb mit seinen Nadeln (die Spitze) — wird EINE
    // Strähne aus der Wedel-Zelle entlang seiner ganzen gewachsenen Bahn, je Stück so breit, wie die Nadel-Wolke dort reicht
    // (`__wedelBreiten` × `wedel.breite`, die Kette vom Röhren-Ende bis zur Spitze), nie unter `boden`·Baumhoehe; Farbe und
    // Wind tragen seine Nadeln. Die Röhre der L0 (bis `wedel.ab`) läuft im Wedel spitz aus. Die zwei Karten je Stück
    // kreuzen um die Bahn, ±`wedel.winkel` aus der Lotrechten (die Nadel-Wolke ist rund um den Ast); der Schatten-Teil (L1)
    // trägt je Stück die waagrechte. L2 (15.10.): das Kreuz öffnet auf ±40° — bei ±10°/±5° stand jede Karte von unten auf der
    // Kante und las als Strich (der Spieler sieht die Krone von unten); ein Stück breiter als `wedel.spalte` × lang trägt die
    // Zelle in Spalten (pushStraehne), nie quer gestreckt.
    if (_wedel) {
        const _bodenY = nodes.height * _b0.boden;
        const nadelFarbe = vegFarbe(_lm.nadel).lerp(lc, _lm.nadelTi);
        const fWedel = _rindeMittel ? nadelFarbe.clone().lerp(_rindeMittel, _wedel.holz) : nadelFarbe;
        // DAS NADEL-MASS DES WEDELS: jedes Stück trägt die ganze Wedel-Zelle — so viele Stücke, dass ihre Nadel
        // (WEDEL_ZWEIG.nadel px der Zelle) in der Welt höchstens `wedel.nadel` m misst (die Natur: 1,5–3 cm). DER WEDEL IST EINER
        // (wuchs3, wie die Laub-Krone seit w10-lod): ein Stück misst 0,91 m (Zelle 512 px, Nadel 9 px), seine Breite folgt der
        // Nadel-Wolke mit Steigung 1 — ein Stück anderer Länge versetzt den Umriss um die halbe Stück-Länge (an der Nahkante der
        // L1 bis 28 px). Bis wuchs3 trug die L1 eigene Stücke (Nadel 4,5 cm, Breite 2,03, Rand 0,3): Sprung Kiefer 10,7 px.
        const stueckM = (_wedel.nadel * _atl.BLATT_ATLAS_ZELLE) / (_atl.WEDEL_ZWEIG.nadel * _atl.BLATT_ATLAS_WEDEL.kern);
        for (const [k, A] of _aeste) {
            const leit = A === _aeste.get(-1);
            const pts = leit ? __leitBahn(A.pfad, A.blaetter) : A.pfad;
            let bahnL = 0;
            for (let i = 1; i < pts.length; i++) bahnL += vlen(vsub(pts[i], pts[i - 1]));
            const teile = Math.max(_wedel.teile, Math.ceil((bahnL * _skWedel) / stueckM));
            // die Kette des Wedels beginnt in jedem d am Röhren-Ende des Kanons (`wedel.ab`): der Wedel ist einer
            const h = __wedelBreiten(pts, A.blaetter, teile, _wedel.rand, leit ? null : _wedel.ab).map((x) => x * _wedel.breite);
            // Der Wedel des Leittriebs wächst aus dem Stamm: ein Stück, das nicht über die Röhre reicht, läge in ihr (die
            // Mammut-Spitze ist 0,68 dick, ihre Nadeln sitzen in ihr).
            if (leit) {
                let rS = 0;
                for (const s of A.segs) if (s.p1[1] >= pts[0][1] - 1e-9) rS = Math.max(rS, s.r0, s.r1);
                for (let k = 0; k < h.length; k++) if (h[k] <= rS) h[k] = 0;
            }
            if (!h.some((x) => x > 0)) continue;
            const farben = A.blaetter.map(() => fWedel);
            const form = { breiten: h, winkel: (_wedel.winkel * Math.PI) / 180, spalte: _wedel.spalte };
            for (const [ziel, nurQuer] of _wurf1 ? [[folGeosTex, false], [wurfKarten, true]] : [[folGeosTex, false]])
                pushStraehne(
                    ziel,
                    pts,
                    0,
                    form,
                    A.blaetter,
                    farben,
                    _bodenY,
                    teile,
                    _atl.BLATT_ATLAS_WEDEL.zelle,
                    _atl.BLATT_ATLAS_WEDEL.kern,
                    nurQuer
                );
        }
    }
    // DER BODEN (S7): keine Karte einer Krone reicht unter den Boden der Vorlage — eine solche Karte faellt (die Krone
    // haengt nie in die Erde; der Pruefer sah die Weiden-Straehnen unter dem Boden-Rand, die Birke senkte haengende
    // Karten bis 0,37 unter y = 0). In JEDER Stufe und im Schatten-Teil (w24-strauch-saum): bis dahin galt es nur der
    // Baum-L0 — die L1, aus der die Karte backt, und der Strauch (Krone ab Grund, Rezept 1 auch nah) hingen ihr Laub bis
    // 27 % der Hoehe in die Erde, Boden und Rahmen der Karte schnitten es als Gerade (laub-kante: die Sohle des Strauchs
    // auf dem Weg 0,345, Radeon 02611cdf).
    for (const karten of [folGeosTex, wurfKarten])
        for (let i = karten.length - 1; i >= 0; i--) {
            const p = karten[i].attributes.position.array;
            for (let k = 1; k < p.length; k += 3)
                if (p[k] < 0) {
                    karten.splice(i, 1);
                    break;
                }
        }
    if (P.tot) {
        // Die Bruch-Stellen schließen mit einem Splitterkranz, die Borke vergraut und blättert (eigener Hash-Strom).
        const hz = mulberry32(((Math.floor(SEED) ^ 0x5b1d) + 1) >>> 0),
            splitter = [];
        for (let i = 0; i < 12; i++) splitter.push(hz());
        for (const b of nodes.brueche || [])
            __holzEnde(barkGeos, b.p, b.d, b.r, P, splitter, false, vegFarbe(0x8a7a62), vegFarbe(0x9a8e7e));
        __totholzRinde(barkGeos, nodes, P);
    }
    // DAS KÄTZCHEN (jahreslauf#3, phyto-core KAETZCHEN_GESETZ): die Kätzchenblüher (Hasel, Erle, Birke) hängen an jedem gewählten
    // Trieb ihre Kätzchen — Ecken vom Typ der Blüte, die Mitte ihr Ansatz: das Jahr zieht sie über die Blüte ihrer Art
    // (`bluehImJahr`) aus dem Trieb und wieder hinein, außerhalb der Blüte stehen sie im Ansatz (kein Bildpunkt). Sie reisen im
    // Teil der Rinde (die Rinde lebt über ihre Ecken-Farbe, Rauheit 0,93 — kein neuer Draw: die Zeile tree[0] trägt 2), Nah-
    // und Mittel-Stufe. Jeder Wurf (Wahl des Triebs, Streuung, Länge) kommt aus dem EIGENEN Samen-Strom des Baums (Lehre 7,
    // das Muster des Totholz-Stroms oben): der Haupt-Strom bleibt unberührt, jeder andere Teil byte-gleich, und kein Wurf hängt
    // an der Lage des Triebs (ein Sinus-Hash der Lage hob die Drift seines Wuchses um 10^7 — PLATTFORM-PROBE v1, pow 2 → 5,
    // cos 1 → 5). Die Streuung ist ein Rechteck aus zwei Würfen, keine Transzendente. DAS KÄTZCHEN AM BILD (wuchs3): es hängt,
    // solange seine Länge einen Bildpunkt deckt (Detail d), an dem Anteil des Kanons (`teil[0]`); der Fächer eines Triebs (`je`)
    // steht, solange seine Streuung einen Bildpunkt trägt — bis wuchs3 las es die Stufe (L1 15 % der Triebe, L2 keins).
    {
        const z = !P.tot ? self.__phytoCore.kaetzchenArt(CURRENT) : null;
        if (z) {
            const K = self.__phytoCore.KAETZCHEN_GESETZ;
            const sk = __weltSkalaArt(CURRENT);
            const len = z.laenge / sk,
                r0 = (z.dicke * 0.5) / sk;
            const lenPx = (len * d) / _H,
                col = vegFarbe(z.farbe),
                teil = lenPx >= 1 ? z.teil[0] : 0,
                je = lenPx * K.streuung >= 1 ? z.je : 1;
            const kz = mulberry32(((Math.floor(SEED) ^ 0x6b47) + 5) >>> 0);
            for (const l of nodes.leaves) {
                if (!(kz() < teil)) continue;
                for (let k = 0; k < je; k++) {
                    const ox = (kz() * 2 - 1) * K.streuung,
                        oz = (kz() * 2 - 1) * K.streuung;
                    const d = vnorm([l.dir[0] * K.neigung + ox, -1 + l.dir[1] * K.neigung, l.dir[2] * K.neigung + oz]);
                    const p0 = [l.pos[0] + ox * len * k, l.pos[1], l.pos[2] + oz * len * k];
                    const p1 = vadd(p0, vscl(d, len * (0.8 + 0.4 * kz())));
                    const n0 = barkGeos.length;
                    pushSegment(barkGeos, p0, p1, r0, r0 * K.spitze, K.seiten, l.sway, l.sway, l.phase, l.omega, col, col, SAISON_GESETZ.typ.bluete);
                    if (barkGeos.length === n0) continue;
                    const ac = barkGeos[n0].attributes.aCenter.array;
                    for (let i = 0; i < ac.length; i += 3) {
                        ac[i] = p0[0];
                        ac[i + 1] = p0[1];
                        ac[i + 2] = p0[2];
                    }
                }
            }
        }
    }
    addMerged(barkGeos, P.barkType === "birch" ? barkMatBirch : barkMat); // KEIN Weld -> eigene Normalen, kein verschmierter Blob am Fuss
    emitRoots(P, d); // Wurzeln zurueck (hochgeladene Version: emitRoots, Farbe barkA*0.72/barkB*0.58, aus dem Flarefuss)
    // DIE NORMALE DER KRONE (K68): Klingen, Nadeln, Karten und Wedel der Krone lichten mit dem Kronen-Ellipsoid (phyto-core
    // kronenNormalen) — EINE Krone ueber alle Laub-Teile, damit L0 (Klinge), L1 (Karte) und die gebackene Karte (L2, aus der
    // L1) dieselbe Licht- und Schattenseite tragen; die Laubkrone je Ast-Partie (T2, `_partie`), jede Partie ihr Ellipsoid.
    {
        const _kn = [...folGeos, ...folGeosTex].filter((g) => g.attributes && g.attributes.normal && g.attributes.position);
        if (_kn.length)
            self.__phytoCore.kronenNormalen(
                _kn.map((g) => ({ pos: g.attributes.position.array, nor: g.attributes.normal.array, partie: _partie.get(g) }))
            );
    }
    addMerged(folGeos, foliageMatKrone);
    if (folGeosTex.length) addMerged(folGeosTex, foliageMatTex); // FIX v31: Cluster-Quads als eigenes Submesh (eigener Attributsatz mit uv) — Studio UND Wald, da buildInstance den subject-Sink tauscht
    if (_wurf1) {
        // DER SCHATTEN-TEIL: das Geruest als Dreikant (aDeckt 1) und die Schatten-Karten (aDeckt 0) — EIN Gitter, EIN Stoff.
        const teile = [];
        for (const r of _wurfRinge) buildTube(teile, r, P, barkBase, barkTip, nodes.trunkR, true, undefined, 3);
        const nRinde = teile.length;
        for (const g of wurfKarten) teile.push(g);
        teile.forEach((g, i) => {
            g.setAttribute("aDeckt", new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(i < nRinde ? 1 : 0), 1));
            if (!g.attributes.uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
        });
        const ws = addMerged(teile, schattenMat);
        if (ws) {
            ws.userData.__teil = "schatten";
            ws.castShadow = true;
            ws.receiveShadow = false;
        }
    }
    return nodes;
}

// DIE STUFE TRÄGT IHRE ZEILE (pipeline.K3, B2c — auch am Rand jedes Reglers): die Blüte zählt Röhrenblüten aus der
// Kopf-Fläche (headR² · 900), Blütenblätter aus der Fülle und Köpfe aus der Blüten-Zahl; trägt der Bau mehr Dreiecke als
// die Zeile seiner Stufe, fällt dieses Detail um das Verhältnis (buildInstance baut neu, höchstens vier Mal) — die Röhren-
// und Blütenblätter je Kopf, fern (die L2 trägt je Kopf nur seine Kugel) die Zahl der Köpfe. 1 = das Lab-Maß, byte-gleich.
var __blueteDetail = 1;
function emitFlower(P) {
    const stemGeos = [],
        folGeos = [];
    const H = P.height,
        stemR = H * 0.018,
        hs = P.windGain;
    let prev = [0, 0, 0],
        d = [0, 1, 0];
    const NS = __lod === 0 ? 10 : __lod === 1 ? 6 : 3;
    const la = rnd() * 6.28,
        bendDir = [Math.cos(la), 0, Math.sin(la)];
    const stemPts = [];
    for (let i = 0; i <= NS; i++) {
        const f = i / NS;
        d = vnorm(vadd([0, 1, 0], vscl(bendDir, 0.18 * f * f)));
        stemPts.push({ p: prev.slice(), d: d.slice() });
        if (i < NS) {
            const p2 = vadd(prev, vscl(d, H / NS)),
                f2 = (i + 1) / NS,
                sw0 = Math.pow(f, 1.6) * hs,
                sw1 = Math.pow(f2, 1.6) * hs;
            pushSegment(
                stemGeos,
                prev,
                p2,
                stemR * (1 - f * 0.3),
                stemR * (1 - (f + 1 / NS) * 0.3),
                6,
                sw0,
                sw1,
                1.0,
                0.9,
                vegFarbe(0x3c6a24),
                vegFarbe(0x4f7a2e),
                0
            );
            prev = p2;
        }
    }
    const top = prev,
        tdir = d,
        petalCol = vegFarbe(P.flowerCol),
        hsTop = hs;
    const bloom = (pos, bdir, headR, plen, prich, hsw) => {
        // Korbblueten-Einheit (Vogel-Spirale + Fibonacci-Petalen). DER KORB IST BLUETE (saison-am-laub): Scheibe, Roehren und die
        // Kugel der L2 tragen den Typ der Bluete (SAISON_GESETZ.typ.bluete) wie jedes Bluetenblatt — das Jahr zieht den ganzen Korb
        // mit `bl` auf seine Mitte (injectWind, die Welt `_jahrLage`). Bis dahin trugen sie Typ 0 und standen das Jahr hindurch:
        // die L2 einer Blume war im Winter eine volle Kugel der Bluetenfarbe (100 % ihrer Laub-Flaeche stand), L0/L1 7–9 %.
        const hr = perp(bdir),
            u2 = vnorm(vcross(hr, bdir));
        if (__lod === 2) {
            pushJointSphere(folGeos, vadd(pos, vscl(bdir, headR * 0.35)), headR * 1.15, petalCol, hsw, SAISON_GESETZ.typ.bluete);
            return;
        }
        pushSegment(
            stemGeos,
            vadd(pos, vscl(bdir, -H * 0.02)),
            vadd(pos, vscl(bdir, H * 0.02)),
            headR * 0.7,
            headR * 0.7,
            10,
            hsw,
            hsw,
            1,
            1,
            vegFarbe(0x5a4a20),
            vegFarbe(0x6a5a28),
            0
        );
        pushJointSphere(
            folGeos,
            vadd(pos, vscl(bdir, -headR * 0.35)),
            headR * 0.74,
            vegFarbe(0x6a5a28).lerp(petalCol, 0.12),
            hsw,
            SAISON_GESETZ.typ.bluete
        );
        const ff = __lod === 0 ? 1 : 0.4,
            NF = Math.round(headR * headR * 900 * ff * __blueteDetail),
            cc = headR / Math.sqrt(Math.max(1, NF));
        for (let n = 0; n < NF; n++) {
            const th = n * GOLDEN,
                r = cc * Math.sqrt(n);
            const fp = vadd(
                vadd(vadd(pos, vscl(hr, Math.cos(th) * r)), vscl(u2, Math.sin(th) * r)),
                vscl(bdir, H * 0.005)
            );
            const col = vegFarbe(0x6a4a18).lerp(vegFarbe(0xc88a20), r / headR);
            pushSegment(
                folGeos,
                fp,
                vadd(fp, vscl(bdir, H * 0.012)),
                headR * 0.05,
                headR * 0.01,
                4,
                hsw,
                hsw,
                1,
                1.4,
                col,
                col,
                SAISON_GESETZ.typ.bluete
            );
        }
        let np = nearestFib(lerp(8, 18, prich));
        if (__lod > 0) np = nearestFib(np * (__lod === 1 ? 0.7 : 0.42));
        if (__blueteDetail < 1) np = Math.max(3, nearestFib(np * __blueteDetail));
        // DAS BLÜTENBLATT (phyto-core BLUETEN_BLATT): Grund, Rückbiegung, je Blatt gewürfelt aus dem Ort. DER GRUND IST DAS SAFTMAL
        // (phyto-core `bluetenSaftmal`, wahrnehmung#3): die Farbe, die der Biene am Rand am stärksten leuchtet — die Vogelblume trägt
        // keins (ihr Grund ist ihre Farbe). Linear aus der linearen Blütenfarbe (pc aus vegFarbe).
        const BB = self.__phytoCore.BLUETEN_BLATT;
        const pc = petalCol.clone().lerp(vegFarbe(seasonTint), 0.08);
        const bl = {
            grund: self.__phytoCore.bluetenSaftmal([pc.r, pc.g, pc.b]).grund,
            grundBis: BB.grundBis,
            biegen: BB.biegen,
        };
        for (let i = 0; i < np; i++) {
            const a = (i / np) * 6.28,
                out = vnorm(vadd(vscl(hr, Math.cos(a)), vscl(u2, Math.sin(a))));
            const w = (k) => 2 * fbm2(i * 3.17 + k * 1.93, a * 5.1 + pos[0] * 7.3 + pos[2] * 3.7) - 1; // ±1, ortsfest
            const base = vadd(pos, vscl(out, headR * 0.58)),
                pdir = vnorm(vadd(out, vscl(bdir, 0.4 * (1 + BB.neigung * w(0)))));
            // Drehung um die eigene Achse: up = bdir·cos t + (pdir × bdir)·sin t (Reihe bis t^5, |t| ≤ 0,4).
            const t = BB.drehung * w(1),
                t2 = t * t,
                ct = 1 - t2 / 2 + (t2 * t2) / 24,
                st = t * (1 - t2 / 6 + (t2 * t2) / 120);
            const up = vnorm(vadd(vscl(bdir, ct), vscl(vnorm(vcross(pdir, bdir)), st)));
            pushLeaf(
                folGeos,
                base,
                pdir,
                up,
                plen * (1 + BB.laenge * w(2)),
                P.petalShape,
                pc,
                3,
                hsw,
                a,
                1.3,
                0.45,
                bl
            );
        }
    };
    if (P.infl === "single") {
        bloom(top, tdir, P.headR, P.petalLen, P.petalRich, hsTop);
    } else if (P.infl === "umbel") {
        // Dolde: Bluetchen auf Stielen vom Scheitel
        const n = __lod === 2 && __blueteDetail < 1 ? Math.max(1, Math.round(P.bloomCount * __blueteDetail)) : P.bloomCount;
        for (let k = 0; k < n; k++) {
            const aa = (k / n) * 6.2831 + rnd() * 0.22,
                sd = vnorm([Math.cos(aa) * 0.78, 0.64, Math.sin(aa) * 0.78]),
                slen = H * 0.3 * rrange(0.82, 1.18),
                sp = vadd(top, vscl(sd, slen));
            pushSegment(
                stemGeos,
                top,
                sp,
                stemR * 0.5,
                stemR * 0.4,
                5,
                hsTop,
                hsTop * 1.1,
                1,
                1,
                vegFarbe(0x3c6a24),
                vegFarbe(0x4f7a2e),
                0
            );
            bloom(sp, vnorm(vadd(sd, [0, 0.42, 0])), P.headR, P.petalLen, P.petalRich, hsTop * 1.1);
        }
    } else {
        // Aehre: Bluetchen spiralig die obere Haelfte hinauf
        const n = __lod === 2 && __blueteDetail < 1 ? Math.max(1, Math.round(P.bloomCount * __blueteDetail)) : P.bloomCount;
        for (let k = 0; k < n; k++) {
            const ff = 0.5 + 0.48 * (n > 1 ? k / (n - 1) : 0),
                idx = Math.min(NS, Math.round(ff * NS)),
                seg = stemPts[idx];
            const aa = k * GOLDEN,
                hr = perp(seg.d),
                u2 = vnorm(vcross(hr, seg.d)),
                out = vnorm(vadd(vscl(hr, Math.cos(aa)), vscl(u2, Math.sin(aa))));
            const bp = vadd(seg.p, vscl(out, P.headR * 0.5));
            bloom(
                bp,
                vnorm(vadd(out, [0, 0.5, 0])),
                P.headR * 0.9,
                P.petalLen * 0.9,
                P.petalRich * 0.7,
                Math.pow(ff, 1.6) * hs
            );
        }
    }
    const nLv = __lod === 2 ? 0 : 2 + Math.floor(rnd() * 2);
    for (let i = 0; i < nLv; i++) {
        const ff = 0.3 + 0.4 * (nLv > 1 ? i / (nLv - 1) : 0),
            sp = [bendDir[0] * 0.05 * H * ff * ff, H * ff, bendDir[2] * 0.05 * H * ff * ff],
            aa = rnd() * 6.28,
            lo = vnorm([Math.cos(aa) * 0.55, 0.95, Math.sin(aa) * 0.55]),
            swl = Math.pow(ff, 1.6) * hs;
        pushLeaf(
            folGeos,
            sp,
            lo,
            [0, 1, 0],
            P.petalLen * 0.85,
            SHAPE.lance,
            vegFarbe(seasonTint).lerp(vegFarbe(seasonAccent), 0.4),
            1,
            swl,
            aa,
            0.7,
            0.4
        );
    }
    addMerged(stemGeos, stemMat);
    addMerged(folGeos, foliageMat);
    return { height: H };
}

// Die Halm-Spitze: der Saison-Akzent nach dem Farb-Gesetz, linear um GRAS_SPITZE_HELL aufgehellt (emitGrass). Der
// Stamm liest DIESELBE Zahl fuer die Halme seiner Boden-Wiese (`AnazhRealm.GRAS_SPITZE`, terrain:GRAS_SPITZE_HELL).
var GRAS_SPITZE_HELL = 1.08;
// Der Halm-Teppich (K56): Reichweite des Büschels in Einheiten des Understory-Rasters (deriveParamsPlant, Art grass).
var TEPPICH_REICH = 0.7;
// DIE WIESEN-FARBE (W1, 16.10.): die Streuung der Wiese als EIN Gesetz für Labor und Welt. (a) je HALM (emitGrass, Vertex-
// Farbe) aus einem EIGENEN Γ5-Strom (SEED ^ 0x3c6e) — der Gestalt-Strom bleibt byte-gleich: Helligkeit, Farbton gelb- ↔
// blaugrün, trockene Halme, strohige Spitzen; (b) je BÜSCHEL der Tint `wiesenTint` (Labor `aTintI`, Welt Instanz-Farbe).
var WIESEN_FARBE = Object.freeze({
    halm: Object.freeze({ hell: [0.72, 1.28], ton: 1.0, trockenAnteil: 0.3, trocken: [0.4, 0.9], spitze: 0.8, stroh: 0.62 }),
});
// DIE GRASNARBE ALS GESELLSCHAFT (A2, 16.10.): die Farbe eines Büschels ist die seiner ART und seines ALTERS an seinem Ort,
// nie ein Rauschen. Die Narbe der Frischwiese (Arrhenatherion) mischt ihre Gräser nach dem Standort — je Art eine Glocke um
// ihre Zeigerwerte (Ellenberg et al. 2001: L Licht 1–9, F Feuchte 1–12), der Ort liest L = 1 + 8·Licht und F = 5 + 4·Feuchte.
// `f` ist der Faktor der Art je Kanal auf die Halm-Farbe (linear; die Mischung der offenen Wiese bleibt im Mittel neutral, die
// Eichung der Halm-Albedo hält): Glatthafer gelbgrün, Knaulgras blaugrün bereift, Honiggras graugrün behaart, Rotschwingel
// dunkel mit rötlichem Grund, Gemeines Rispengras hellgrün im feuchten Halbschatten. Das ALTER: trockene, sonnige Orte tragen
// mehr vergilbte Halme (`alter`: der Faktor des voll vergilbten Büschels, `anteil` sein höchster Anteil).
var WIESEN_ARTEN = Object.freeze({
    arten: Object.freeze([
        Object.freeze({ art: "glatthafer", L: 8, F: 5, f: [1.3, 1.02, 0.74] }),
        Object.freeze({ art: "knaulgras", L: 7, F: 5, f: [0.76, 0.98, 1.32] }),
        Object.freeze({ art: "honiggras", L: 7, F: 6, f: [1.1, 1.02, 1.1] }),
        Object.freeze({ art: "rotschwingel", L: 8, F: 4, f: [1.06, 0.88, 0.8] }),
        Object.freeze({ art: "rispengras", L: 6, F: 7, f: [0.92, 1.08, 0.92] }),
    ]),
    breite: Object.freeze({ L: 2, F: 1.5 }),
    alter: Object.freeze({ f: [1.38, 1.06, 0.52], anteil: 0.45 }),
});
var WIESEN_GEWICHT = new Float64Array(WIESEN_ARTEN.arten.length); // die Mischung des Orts (je Ruf neu, ohne Allokation)
// Der Tint eines Büschels am Welt-Ort (x, z) bei Licht `lit` (1 = offene Wiese) und Feuchte `wet` (0..1): seine Art aus der
// Mischung des Orts und sein Alter, beide aus dem Γ5-Strom SEINES Orts (dasselbe Büschel trägt bei jedem Besuch dieselbe Art);
// darüber der Standort des Labor-Tints FIX v27 — Schatten dunkler, hell + trocken wärmeres Oliv, Nässe kühles Grün —, das
// Licht um die offene Wiese zentriert. Schreibt je Kanal den Faktor in [0, 2] auf die Halm-Farbe nach aus[o..o+2], gibt `aus`.
function wiesenTint(x, z, lit, wet, aus, o) {
    const cl = (v, a, b) => Math.max(a, Math.min(b, v));
    const WA = WIESEN_ARTEN,
        A = WA.arten,
        w = mulberry32(((Math.floor(x * 256) * 73856093) ^ (Math.floor(z * 256) * 19349663) ^ 0x3c6e5a17) >>> 0);
    const Lz = 1 + 8 * cl(lit, 0, 1),
        Fz = 5 + 4 * cl(wet, 0, 1);
    const g = WIESEN_GEWICHT;
    let summe = 0;
    for (let i = 0; i < A.length; i++)
        summe += g[i] = Math.exp(-0.5 * (((Lz - A[i].L) / WA.breite.L) ** 2 + ((Fz - A[i].F) / WA.breite.F) ** 2));
    let u = w() * summe,
        k = 0;
    while (k < A.length - 1 && u >= g[k]) u -= g[k++];
    const tr = cl(lit, 0, 1) * (1 - cl(wet, 0, 1)),
        alt = w(),
        s = tr * alt * alt * WA.alter.anteil;
    const val = (lit - 1) * 0.45,
        warm = (cl(lit * 0.5 + (1 - wet) * 0.5, 0, 1) - 0.5) * 0.24;
    const f = A[k].f,
        af = WA.alter.f;
    aus[o] = cl((1 + val + warm) * f[0] * (1 + (af[0] - 1) * s), 0, 2);
    aus[o + 1] = cl((1 + val + warm * 0.35) * f[1] * (1 + (af[1] - 1) * s), 0, 2);
    aus[o + 2] = cl((1 + val - warm * 0.8 + (wet - 0.5) * 0.12) * f[2] * (1 + (af[2] - 1) * s), 0, 2);
    return aus;
}
// DER TINT DES ORTS IM MITTEL (w28-wiese-schale, rein additiv): der Erwartungswert von `wiesenTint` über die Ziehung des Orts —
// die Arten nach ihrer Mischung (dieselben Glocken), das Alter mit E[alt²] = 1/3. Der Grund der Wiese trägt ihn: er ist die
// Fläche, die kein einzelnes Büschel zieht, sondern der Bestand.
function wiesenTintMittel(lit, wet, aus, o) {
    const cl = (v, a, b) => Math.max(a, Math.min(b, v));
    const WA = WIESEN_ARTEN,
        A = WA.arten;
    const Lz = 1 + 8 * cl(lit, 0, 1),
        Fz = 5 + 4 * cl(wet, 0, 1);
    let summe = 0;
    const m = [0, 0, 0];
    for (let i = 0; i < A.length; i++) {
        const g = Math.exp(-0.5 * (((Lz - A[i].L) / WA.breite.L) ** 2 + ((Fz - A[i].F) / WA.breite.F) ** 2));
        summe += g;
        for (let c = 0; c < 3; c++) m[c] += g * A[i].f[c];
    }
    const s = (cl(lit, 0, 1) * (1 - cl(wet, 0, 1)) * WA.alter.anteil) / 3;
    const val = (lit - 1) * 0.45,
        warm = (cl(lit * 0.5 + (1 - wet) * 0.5, 0, 1) - 0.5) * 0.24;
    const af = WA.alter.f;
    aus[o] = cl(((1 + val + warm) * m[0] * (1 + (af[0] - 1) * s)) / summe, 0, 2);
    aus[o + 1] = cl(((1 + val + warm * 0.35) * m[1] * (1 + (af[1] - 1) * s)) / summe, 0, 2);
    aus[o + 2] = cl(((1 + val - warm * 0.8 + (wet - 0.5) * 0.12) * m[2] * (1 + (af[2] - 1) * s)) / summe, 0, 2);
    return aus;
}
/* GROUND-COVER-GESETZ: aus Licht x Feuchte x Substrat x Störung wächst die Bodenschicht (W1: aus dem Labor in den Kern — das
   Labor pflanzt danach, die Nah-Wiese der Welt wirft ihre Büschel gegen `grass`; td = Abstand zum Pfad) */
function groundCover(L, m, rk, td) {
    const clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
        sstep = (a, b, x) => {
            const t = clamp((x - a) / (b - a), 0, 1);
            return t * t * (3 - 2 * t);
        };
    if (td < 3.0) return { grass: 0, flower: 0, shrub: 0, pebble: 0.2, bare: 1 }; // breiter gepflegter Pfad: nackte Erde, sichtbarer Weg
    const edge = td < 3.4 ? 0.55 : 0.3;
    const meadow = clamp(L * 1.08 - rk * 0.85 + m * 0.22, 0, 1); // hell+feucht+nicht steinig = Wiese
    return {
        grass: clamp(meadow * 1.12, 0, 1), // TEPPICH in Lichtungen
        flower: sstep(0.4, 0.7, L) * (1 - rk) * edge, // Saum/Sonne
        shrub: Math.exp(-((L - 0.4) * (L - 0.4)) / (2 * 0.16 * 0.16)) * (1 - rk) * 0.42, // Halbschatten
        pebble: clamp(rk * 1.05 - L * 0.15, 0, 1) * 0.3, // FIX v27: steinige Flecken, aber sparsam (0.55->0.30) -> kein Konfetti-Rauschen
        bare: 0,
    };
}
// DIE HALM-STUFEN (w28-halm-trieb): je gelieferte Stufe der Anteil der Füße an der Labor-Zahl und die STÜTZEN, an denen sie
// die Mittellinie jedes Blatts ihres Triebs abtastet (phyto-core HALM_GESETZ.trieb · `halmLinie`; je Blatt des Triebs eine
// Liste von Bogen-Anteilen 0 … 1, die letzte Stütze ist die Spitze — EINE Ecke). Ein Blatt ohne Stützen zeichnet die Stufe
// nicht. Die Blatt-FLÄCHE des Büschels ist Gesetz (`trieb.flaeche` je Fuß) und verteilt sich auf die gezeichneten Blätter:
// die Stufe trägt die Fläche über ihre Blätter, nie über die Breite eines Einzel-Halms.
// `triebe`: der Anteil der Blatt-Füße, die ihren Trieb zeichnen (jeder Fuß wirft, die gezeichneten teilen die Fläche aller) —
// die L1 hält damit ihre Dreiecke: der Trieb aus Bogen-Blatt (drei Abschnitte, 5 Dreiecke) und zwei jungen Blättern (je 1)
// kostet 7, der Schritt-Halm kostete 5. Zwei Innen-Ecken statt einer: der Bogen liest als Bogen, nie als Knick (eine
// Innen-Ecke trug 22° im Median und bis 59°; jetzt 12,5–13,9° und bis 39°). Die Stützen des Bogen-Blatts teilen die Drehung der
// Sehnen gleich: (s1 + s2)² = 1 + s2.
// Die L2 tastet DENSELBEN Trieb am gröbsten ab: das Bogen-Blatt als EIN Dreieck auf seiner Sehne — seine Spitze steht, wo die
// der L1 steht. Ihre Breite folgt aus Fläche ÷ Dreiecke (121–133 mm; bis hier 138–152): schmaler wird sie nur mit mehr
// Dreiecken (ihre Budget-Zeile trüge das Doppelte, die Ratsche des Profi-Bands nicht).
// Bis w28-halm-trieb trug die Stufe `breite` (L1 × 3,0, L2 aus der Flächen-Gleichung × 12,65 bei fester Halm-Zahl): der Halm
// war ein Flächen-Träger, keine Gestalt — L1 33–37 mm breit, Schlankheit 10,3–10,8, Bogen 5° (Samen-Befund 12.11., 3552f058).
var HALM_STUFEN = Object.freeze({
    0: Object.freeze({ anteil: 1, triebe: 1, stuetzen: [[0, 0.2, 0.4, 0.6, 0.8, 1], [0, 0.6, 1], [0, 0.6, 1]] }),
    1: Object.freeze({ anteil: 0.92, triebe: 5 / 7, stuetzen: [[0, 0.54, 0.8, 1], [0, 1], [0, 1]] }),
    2: Object.freeze({ anteil: 0.333, triebe: 1, stuetzen: [[0, 1]] }),
});
// Die Fläche eines linealen Blatts der Breite 1 und der Länge 1 (Breite 1 − s^spitze, HALM_GESETZ) über seinen Stützen: je
// Abschnitt ein Trapez, der letzte endet in der Spitze (Breite 0 — EIN Dreieck). [0, 1]: 0,5 · drei gleiche Teile: 0,763.
function __halmProfil(st, spitze) {
    let a = 0;
    for (let j = 0; j + 1 < st.length; j++) a += ((st[j + 1] - st[j]) * (2 - Math.pow(st[j], spitze) - Math.pow(st[j + 1], spitze))) / 2;
    return a;
}
// DIE GRASNARBE (K70, Soll-Tafel boden-nah: eine Wiese zeigt aus Augenhöhe ihren Grund erst unter dem Fuß, Grasland-LAI
// 1,71): die Deckung ist die Blatt-Fläche je Boden-Fläche, und die Stufe trägt sie, nicht die Dreiecks-Zahl. Der Halm
// WURZELT im Boden (bis K70 begann er eine Segment-Länge darüber: L1/L2 ein Drittel des Halms Luft am Grund), und jede
// Stufe trägt die Fläche des Büschels über die Blätter ihrer Triebe (`HALM_STUFEN`, w28-halm-trieb): die Fernstufe L2 ein
// gerades Blatt je Fuß (ein Dreieck auf der Sehne des Bogen-Blatts).
// DER HALM IST EIN GESETZ (w4-wiese-nah, phyto-core HALM_GESETZ): LINEAL und SPITZ — parallele Ränder, die Breite
// 1 − f^spitze (bis dahin 1 − 0,86·f³: die Spitze stand 14 % breit, auf Armlänge ein schräger Messer-Schnitt) —, seine
// Mittellinie ein Gesetz in Halm-Koordinaten (`halmLinie`), der Querschnitt gekielt und die Adern im Stoff (uv.x zählt quer in
// Adern, die Mittel-Rippe bei 0),
// die Narbe über jeder Ecke (uv.y: die Blatt-Fläche des Büschels über ihrer Höhe je Fläche seiner Raster-Zelle, das Licht in
// der Tiefe liest der Stoff, `halmNarbe`), und die Ähre wächst aus demselben Gesetz (unten).
function emitGrass(P) {
    const geos = [];
    const HG = self.__phytoCore.HALM_GESETZ,
        TR = HG.trieb,
        linie = self.__phytoCore.halmLinie;
    const HS = HALM_STUFEN[__lod];
    if (!HS) throw new Error("[phyto] HALM_STUFEN[" + __lod + "] fehlt — die Stufe des Grases ohne Halm-Zeile");
    const lf = HS.anteil;
    const N = Math.max(3, Math.round(lerp(50, 150, P.density) * lf));
    const baseCol = vegFarbe(seasonTint).multiplyScalar(0.6),
        tipCol = vegFarbe(seasonAccent).multiplyScalar(GRAS_SPITZE_HELL);
    const seedCol = vegFarbe(P.seedTan || SAISON_GESETZ.stroh);
    const SH = P.seedHead || 0;
    // Die Stufe der Ähre: Ährchen je Ähre und Segmente des Stängels aus ihrer Budget-Zeile (`lod.budget.grass[stufe].aehre`),
    // die Labor-Stufe L0 die volle Zahl des Gesetzes. Die Welt-Skala des Grases trägt die Adern in Metern.
    const ZA = __lod === 0 ? { aehrchen: HG.aehre.aehrchen, staengel: 7 } : PORTAL_RENDER_CONFIG.lod.budget.grass[__lod].aehre;
    if (!(ZA && Number.isInteger(ZA.aehrchen) && ZA.aehrchen >= 1 && ZA.aehrchen <= HG.aehre.aehrchen && Number.isInteger(ZA.staengel) && ZA.staengel >= 1 && ZA.staengel <= 7))
        throw new Error("[phyto] lod.budget.grass[" + __lod + "].aehre fehlt (aehrchen 1.." + HG.aehre.aehrchen + ", staengel 1..7)");
    const S = PORTAL_RENDER_CONFIG.placement.scale.gras;
    // der Stängel der Ähre tastet seine Linie in gleichen Teilen ab (die Segmente seiner Budget-Zeile)
    const stStaengel = Array.from({ length: ZA.staengel + 1 }, (_, j) => j / ZA.staengel);
    // DIE WIESEN-FARBE je Halm (W1): eigener Strom, fünf Würfe je Halm, gezogen vor jeder Zeile
    const WH = WIESEN_FARBE.halm,
        farbStrom = mulberry32(((Math.floor(SEED) ^ 0x3c6e) + 7) >>> 0),
        stroh = seedCol.clone().multiplyScalar(WH.stroh);
    // DER TRIEB je Fuß (w28-halm-trieb): eigener Strom, vier Würfe je Blatt des Gesetzes (Länge, Fächer, Neigung, Bogen),
    // gezogen vor jeder Stütze — jede Stufe ist dasselbe Individuum, und der Strom der Füße, Längen und Ähren bleibt der alte.
    const triebStrom = mulberry32(((Math.floor(SEED) ^ 0x7e1b) + 11) >>> 0);
    // ERST DIE WÜRFE jedes Fußes (alle Ströme in ihrer Reihe: Farbe, Fuß, Trieb, Ähre), DANN die Geometrie: die Fläche des
    // Büschels ist die Summe über ALLE Füße, die gezeichneten Triebe teilen sie.
    const AE = HG.aehre,
        AKV = 3,
        NawVoll = __lod === 0 ? 11 : __lod === 1 ? 7 : 4;
    const fuesse = [];
    let blattFuesse = 0,
        flaecheAlle = 0,
        flaecheGezeichnet = 0;
    for (let i = 0; i < N; i++) {
        const hl = WH.hell[0] + (WH.hell[1] - WH.hell[0]) * farbStrom(),
            ton = (farbStrom() - 0.5) * WH.ton;
        const tw = farbStrom(),
            tg = farbStrom();
        const trk = tw < WH.trockenAnteil ? WH.trocken[0] + (WH.trocken[1] - WH.trocken[0]) * tg : 0,
            spz = Math.pow(farbStrom(), 2) * WH.spitze;
        const a = i * GOLDEN,
            rr = Math.sqrt(i / N) * P.clump;
        const bx = Math.cos(a) * rr,
            bz = Math.sin(a) * rr;
        const isCulm = SH > 0 && rnd() < SH * 0.5; // Teil der Halme -> Aehrenstaengel
        const L = P.bladeLen * (isCulm ? rrange(1.25, 1.6) : rrange(0.6, 1.15)),
            wWurf = rrange(0.8, 1.1);
        const lean = rrange(0.1, 0.4),
            la = rnd() * 6.28;
        // die Blätter des Triebs, wie die Stufe sie zeichnet: [Richtung, θ0, Θ, Länge, relative Breite, Stützen, Platz]
        const blaetter = [];
        TR.blaetter.forEach((B, b) => {
            const k = [triebStrom(), triebStrom(), triebStrom(), triebStrom()],
                st = isCulm ? null : HS.stuetzen[b];
            if (!st) return;
            blaetter.push([
                la + (b ? (b % 2 ? 1 : -1) * (TR.faecher[0] + TR.faecher[1] * k[1]) * Math.ceil(b / 2) : 0),
                Math.max(0.03, lean * B.neigung + (k[2] - 0.5) * TR.neigungWurf),
                P.droop * lerp(B.bogen[0], B.bogen[1], Math.pow(k[3], TR.bogenWurf)),
                L * lerp(B.laenge[0], B.laenge[1], k[0]),
                B.breit,
                st,
                b,
            ]);
        });
        if (isCulm) blaetter.push([la, lean, P.droop * TR.staengel.bogen, L, 1, stStaengel, 0]);
        const wurf = [];
        if (isCulm) for (let k = 0; k < NawVoll; k++) wurf.push(rnd(), rrange(0.14, 0.28));
        // die Fläche des Fußes nach dem Gesetz (Labor-Einheiten²); der Blatt-Fuß zeichnet seinen Trieb nach dem Anteil der Stufe
        const flaeche = (P.bladeW * wWurf * L * (isCulm ? TR.staengel.flaeche : TR.flaeche)) / lf,
            zeichnet = isCulm || Math.floor((blattFuesse + 1) * HS.triebe + 1e-9) > Math.floor(blattFuesse * HS.triebe + 1e-9);
        if (!isCulm) {
            blattFuesse++;
            flaecheAlle += flaeche;
            if (zeichnet) flaecheGezeichnet += flaeche;
        }
        if (zeichnet) fuesse.push({ i, hl, ton, trk, spz, bx, bz, isCulm, L, la, blaetter, wurf, flaeche });
    }
    if (!(flaecheGezeichnet > 0)) throw new Error("[phyto] HALM_STUFEN[" + __lod + "].triebe: kein Blatt-Fuß zeichnet seinen Trieb");
    for (const { i, hl, ton, trk, spz, bx, bz, isCulm, L, la, blaetter, wurf, flaeche } of fuesse) {
        // die Breite aus der Fläche: Σ Blatt-Länge × Profil × relative Breite × w0 = die Fläche des Fußes (die gezeichneten
        // Blatt-Füße tragen die Fläche aller)
        let nenner = 0;
        for (const B of blaetter) nenner += B[3] * B[4] * __halmProfil(B[5], HG.spitze);
        const w0 = (flaeche * (isCulm ? 1 : flaecheAlle / flaecheGezeichnet)) / nenner;
        let tip = null,
            ort = null;
        for (const [lb, th0, TH, Lb, breit, st, b] of blaetter) {
            const w = w0 * breit,
                ex = [Math.cos(lb), 0, Math.sin(lb)],
                rt = [-Math.sin(lb), 0, Math.cos(lb)],
                fx = bx + ex[0] * TR.fuss * b,
                fz = bz + ex[2] * TR.fuss * b;
            // die Mittellinie des Blatts: der Ort bei Bogen-Anteil s (auch über die Spitze hinaus: die Spindel der Ähre)
            ort = (s) => {
                const [q, h, th] = linie(th0, TH, s);
                return [[fx + ex[0] * q * Lb, h * Lb, fz + ex[2] * q * Lb], [ex[0] * Math.sin(th), Math.cos(th), ex[2] * Math.sin(th)]];
            };
            // die Adern des Blatts an seinem Fuß (quer, `aderM` in der Welt-Skala) — u läuft von −nv/2 bis +nv/2
            const nv = (w * S) / HG.aderM,
                K = st.length - 1,
                positions = [],
                idx = [],
                uvs = [],
                sway = [],
                ctr = [],
                typ = [],
                col = [];
            for (let s = 0; s <= K; s++) {
                const f = st[s],
                    p = ort(f)[0];
                tip = p;
                const halfW = w * (1 - Math.pow(f, HG.spitze)) * 0.5;
                // die Spitze ist EINE Ecke (die Breite 0): die Mittel-Rippe (u = 0) läuft in sie, das letzte Segment ist ein Dreieck
                if (s < K) {
                    const cl = vadd(p, vscl(rt, -halfW)),
                        cr = vadd(p, vscl(rt, halfW));
                    positions.push(cl[0], cl[1], cl[2], cr[0], cr[1], cr[2]);
                    uvs.push(-nv / 2, 0, nv / 2, 0); // uv.y: die Narbe, nach dem Büschel (unten)
                } else {
                    positions.push(p[0], p[1], p[2]);
                    uvs.push(0, 0);
                }
                const c = baseCol.clone().lerp(tipCol, f);
                c.r *= hl * (1 + ton);
                c.g *= hl;
                c.b *= hl * (1 - ton * 1.2);
                const sf = f < 0.55 ? 0 : ((f - 0.55) / 0.45) * ((f - 0.55) / 0.45) * (3 - (2 * (f - 0.55)) / 0.45);
                c.lerp(stroh, Math.min(1, Math.max(trk * (0.4 + 0.6 * f), spz * sf)));
                for (let q = 0; q < (s < K ? 2 : 1); q++) {
                    const sw = Math.pow(f, 1.4) * P.windGain;
                    sway.push(sw, lb * 1.3 + i, 1.1 + 0.5 * (1 - f));
                    ctr.push(bx, 0, bz);
                    typ.push(SAISON_GESETZ.typ.halm);
                    col.push(c.r, c.g, c.b);
                }
            }
            for (let s = 0; s < K; s++) {
                const a0 = s * 2,
                    b0 = s * 2 + 1,
                    a1 = s * 2 + 2,
                    b1 = s * 2 + 3;
                if (s < K - 1) idx.push(a0, b0, a1, b0, b1, a1);
                else idx.push(a0, b0, a1);
            }
            const g = new THREE.BufferGeometry();
            g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
            g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
            g.setIndex(idx);
            g.computeVertexNormals();
            g.setAttribute("aWind", new THREE.Float32BufferAttribute(sway, 3));
            g.setAttribute("aCenter", new THREE.Float32BufferAttribute(ctr, 3));
            g.setAttribute("aType", new THREE.Float32BufferAttribute(typ, 1));
            g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
            geos.push(g);
        }
        if (isCulm) {
            // DIE ÄHRE WÄCHST AUS DEM GRAS-GESETZ (w4-wiese-nah, HALM_GESETZ.aehre): der Stängel geht über seine Spitze als
            // SPINDEL weiter — dieselbe Mittellinie (`halmLinie`, nun über s = 1 hinaus), an AKV Stützen abgetastet, jede Stufe
            // liest dieselbe Kurve —, und an ihr sitzen die ÄHRCHEN wechselständig in zwei Zeilen (je zweites um `drehung` um die
            // Spindel gedreht: die Ähre ist nie eben), jedes um `winkel` von der Spindel abgespreizt und so lang, dass sie sich
            // decken. Die Stufe zeichnet `aehrchen` von ihnen (Budget-Zeile); sie werden länger, je weniger es sind, ihre Breite
            // bleibt die des Gesetzes (die volle Zahl): die Ähre behält ihren Umriss, nie ein breites Fähnchen. Bis dahin trug der
            // Stängel eine „Rispe": 1 Granne × 2 Segmente in 3,2-facher Breite (L1), aus 1 m ein oranges Papier-Viereck, aus
            // Third ein gelbes Fähnchen. STROM-ERHALT: die Würfe der Grannen (`NawVoll` × Winkel und Länge) sind gezogen wie
            // zuvor — jedes Individuum, seine Halme und jede folgende Ähre bleiben dieselben; die Länge der Ähre ist die der
            // ersten Granne, die übrigen Würfe tönen die Ährchen.
            // die Ährchen der Stufe decken die Spindel von ihrem Fuß bis zu ihrem Ende (das letzte endet dort, in jeder Stufe)
            const awl = L * wurf[1],
                n = ZA.aehrchen,
                laeng = awl * Math.min(1, AE.laenge / n),
                breit = (awl / AE.aehrchen) * AE.laenge * AE.breite;
            // Die Spindel: AKV Stützen über s = 1 hinaus auf der Linie des Stängels (Punkte sp, Richtungen sd)
            const sp = [tip.slice()],
                sd = [];
            for (let s2 = 1; s2 <= AKV; s2++) {
                const [q, d] = ort(1 + (awl / L) * (s2 / AKV));
                sd.push(d);
                sp.push(q);
            }
            const spindel = (t) => {
                const x = Math.min(AKV - 1e-6, t * AKV),
                    j = Math.floor(x);
                return [vadd(sp[j], vscl(vsub(sp[j + 1], sp[j]), x - j)), sd[j]];
            };
            const seite0 = [-Math.sin(la), 0, Math.cos(la)],
                pg = [],
                pi = [],
                pc = [],
                pw = [],
                pct = [],
                pty = [],
                pu = [];
            const swT = P.windGain * 1.15;
            for (let e = 0; e < n; e++) {
                const t = n > 1 ? (e * (1 - laeng / awl)) / (n - 1) : 0,
                    [B, T] = spindel(t),
                    s = e % 2 ? -1 : 1;
                const Sv = vscl(vrot(seite0, T, s * AE.drehung), s),
                    Ax = vnorm(vadd(vscl(T, Math.cos(AE.winkel)), vscl(Sv, Math.sin(AE.winkel))));
                const Q = vnorm(vsub(Sv, vscl(Ax, vdot(Sv, Ax)))),
                    E = vadd(B, vscl(Ax, laeng)),
                    W = vadd(vadd(B, vscl(Ax, laeng * 0.42)), vscl(Q, breit));
                // die Wicklung so, dass die Breiten-Richtung des Stoffs (Y × n) nach außen zeigt: u wächst zum Rand des Ährchens
                const nn = vcross(vsub(W, B), vsub(E, B)),
                    aussen = vdot(vcross([0, 1, 0], nn), Q) >= 0,
                    v0 = pg.length / 3;
                pg.push(B[0], B[1], B[2], W[0], W[1], W[2], E[0], E[1], E[2]);
                pi.push(v0, aussen ? v0 + 1 : v0 + 2, aussen ? v0 + 2 : v0 + 1);
                pu.push(0, 0, (breit * S) / HG.aderM, 0, 0, 0);
                const cc = seedCol.clone().multiplyScalar((0.85 + 0.3 * t) * (0.92 + 0.16 * wurf[(2 + e) % wurf.length]));
                // DER ANKER DER ÄHRE (w26-winter-fichte-2): der Fuß ihres Stängels (bx, bz) in der Höhe seiner Spitze — geboren,
                // wo die Ähre entsteht; jeder Leser (Gras-Stoff, Ferne, Labor) kürzt bzw. spreizt sie um diesen Fuß, keiner sucht
                // ihn nach. Bis w26-winter-fichte trug sie die Spitze (tip), der Wirt verlegte sie je Lieferung per Float-Schlüssel
                // (`halmAehrenFuss`) und warf an jedem Halm-Typ ohne Ähre (Schilf: 748 Würfe je Fernwald-Lauf).
                for (let q = 0; q < 3; q++) {
                    pc.push(cc.r, cc.g, cc.b);
                    pw.push(swT, la * 1.3 + i, 1.0);
                    pct.push(bx, tip[1], bz);
                    pty.push(SAISON_GESETZ.typ.halm);
                }
            }
            const gp = new THREE.BufferGeometry();
            gp.setAttribute("position", new THREE.Float32BufferAttribute(pg, 3));
            gp.setIndex(pi);
            gp.computeVertexNormals();
            gp.setAttribute("uv", new THREE.Float32BufferAttribute(pu, 2));
            gp.setAttribute("color", new THREE.Float32BufferAttribute(pc, 3));
            gp.setAttribute("aWind", new THREE.Float32BufferAttribute(pw, 3));
            gp.setAttribute("aCenter", new THREE.Float32BufferAttribute(pct, 3));
            gp.setAttribute("aType", new THREE.Float32BufferAttribute(pty, 1));
            geos.push(gp);
        }
    }
    __halmNarbe(geos, S / PORTAL_RENDER_CONFIG.understory.grassStep);
    addMerged(geos, grassMat);
    return { height: P.bladeLen * 1.2 };
}

// DIE NARBE DES BÜSCHELS (HALM_GESETZ, uv.y je Ecke): die einseitige Blatt-Fläche des Büschels ÜBER der Höhe der Ecke je Fläche
// seiner Raster-Zelle (die Wiese pflanzt je Zelle einen Büschel, `understory.grassStep`; `k` = Welt-Skala / Raster, die Vorlage
// in Zell-Kanten) — 0 an der höchsten Ähre, am Fuß der Blatt-Flächen-Index des Büschels. Das Licht in ihrer Tiefe rechnet der
// Stoff des Halms (`halmNarbe`: Monsi & Saeki, Campbell). Jedes Dreieck zählt mit seinem Schwerpunkt.
function __halmNarbe(geos, k) {
    const dreiecke = [];
    for (const g of geos) {
        const p = g.attributes.position.array,
            I = g.index.array;
        for (let t = 0; t < I.length; t += 3) {
            const a = I[t] * 3,
                b = I[t + 1] * 3,
                c = I[t + 2] * 3;
            const n = vcross([p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]], [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]]);
            dreiecke.push([(p[a + 1] + p[b + 1] + p[c + 1]) / 3, 0.5 * Math.hypot(n[0], n[1], n[2])]);
        }
    }
    dreiecke.sort((x, y) => y[0] - x[0]);
    const hoehen = dreiecke.map((d) => d[0]),
        ueber = [0];
    for (const d of dreiecke) ueber.push(ueber[ueber.length - 1] + d[1] * k * k);
    for (const g of geos) {
        const p = g.attributes.position.array,
            uv = g.attributes.uv.array;
        for (let v = 0; v < p.length / 3; v++) {
            // die Zahl der Dreiecke über der Ecke (die Höhen fallen): binäre Suche
            let lo = 0,
                hi = hoehen.length;
            while (lo < hi) {
                const m = (lo + hi) >> 1;
                if (hoehen[m] > p[v * 3 + 1]) lo = m + 1;
                else hi = m;
            }
            uv[v * 2 + 1] = ueber[lo];
        }
        g.attributes.uv.needsUpdate = true;
    }
}

// ════════════════════════════════════════════════════════════════════════════
// DER WALDBODEN (04.10.) — Farn · Schilf · Gestrüpp · Totholz als Studio-Gesetze. Ein Wald liest sich real an
// seinem Boden: gefiederte Farne im feuchten Schatten, ein Schilfgürtel am Ufer, bogiges Gestrüpp am Saum,
// liegende Stämme und Stümpfe. Jede Art wächst aus den fünf Reglern wie jede Pflanze (deriveParamsWaldboden),
// ihre Gestalt ist EIN Skelett je Same (alle rnd()-Würfe VOR der Tessellierung — L0 und L1 sind dasselbe
// Individuum, FIX-v35-Gesetz), die Stufen unterscheiden nur die Auflösung. Die Bänder (Wedel, Fiedern, Halme,
// Blätter) sammelt EIN Puffer je Stoff statt tausender Einzel-Geometrien — dasselbe Attribut-Vokabular wie
// pushSegment (aWind · aCenter · aType · color), damit Labor-Wind und Saison wirken wie bei jeder Pflanze.
// ════════════════════════════════════════════════════════════════════════════
function __bandSammler() {
    return { p: [], c: [], uv: [], w: [], ct: [], t: [], i: [], n: 0 };
}
function __bandVert(S, p, col, u, v, sway, ctr, typ) {
    S.p.push(p[0], p[1], p[2]);
    S.c.push(col.r, col.g, col.b);
    S.uv.push(u, v);
    S.w.push(sway, sway * 1.5 + p[0] * 0.6 + p[2] * 0.6, clamp(2.6 - sway * 1.6, 0.5, 2.6));
    S.ct.push(ctr[0], ctr[1], ctr[2]);
    S.t.push(typ);
    return S.n++;
}
// Ein Band aus Reihen gleicher Punktzahl (2 = Klinge, 3 = Klinge mit Mittelrippe); eine Reihe mit EINEM Punkt
// ist die Spitze (Fächer). reihen[k] = { pts, col, v, sway } — trägt die Reihe `cols` (je Punkt eine Farbe), gilt sie statt col.
function __band(S, reihen, ctr, typ) {
    let vor = null;
    for (let k = 0; k < reihen.length; k++) {
        const R = reihen[k],
            idx = [];
        for (let q = 0; q < R.pts.length; q++)
            idx.push(__bandVert(S, R.pts[q], R.cols ? R.cols[q] : R.col, R.pts.length > 1 ? q / (R.pts.length - 1) : 0.5, R.v, R.sway, ctr, typ));
        if (vor) {
            if (idx.length === 1) for (let q = 0; q + 1 < vor.length; q++) S.i.push(vor[q], vor[q + 1], idx[0]);
            else for (let q = 0; q + 1 < idx.length; q++) S.i.push(vor[q], vor[q + 1], idx[q + 1], vor[q], idx[q + 1], idx[q]);
        }
        vor = idx;
    }
}
// Ein dünnes Rohr (Stiel, Halm, Rute) entlang einer Polylinie: `rad` Seiten, Radius r(f), Farbe col(f).
function __rohr(S, pts, rad, rf, colf, swayf, typ) {
    const n = pts.length;
    if (n < 2) return;
    let u = null,
        vor = null;
    for (let i = 0; i < n; i++) {
        const d = vnorm(vsub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]));
        if (!u) u = perp(d);
        else {
            const du = vdot(u, d);
            u = vnorm(vsub(u, vscl(d, du)));
        }
        const v = vnorm(vcross(d, u)),
            f = i / (n - 1),
            r = rf(f),
            col = colf(f),
            sw = swayf(f),
            idx = [];
        for (let j = 0; j < rad; j++) {
            const a = (j / rad) * 6.2831853;
            const p = vadd(pts[i], vadd(vscl(u, Math.cos(a) * r), vscl(v, Math.sin(a) * r)));
            idx.push(__bandVert(S, p, col, j / rad, f, sw, pts[i], typ));
        }
        if (vor)
            for (let j = 0; j < rad; j++) {
                const j1 = (j + 1) % rad;
                S.i.push(vor[j], vor[j1], idx[j1], vor[j], idx[j1], idx[j]);
            }
        vor = idx;
    }
}
function __bandAdd(S, mat) {
    if (!S.n) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(S.p, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(S.uv, 2));
    g.setIndex(S.i);
    g.computeVertexNormals();
    g.setAttribute("aWind", new THREE.Float32BufferAttribute(S.w, 3));
    g.setAttribute("aCenter", new THREE.Float32BufferAttribute(S.ct, 3));
    g.setAttribute("aType", new THREE.Float32BufferAttribute(S.t, 1));
    g.setAttribute("color", new THREE.Float32BufferAttribute(S.c, 3));
    const m = new THREE.Mesh(g, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    subject.add(m);
}
// Punkt auf einer Polylinie bei Bogen-Anteil t ∈ [0,1] → { p, d } (Ort + Tangente).
function __polyBei(pts, t) {
    const n = pts.length - 1,
        x = clamp(t, 0, 1) * n,
        i = Math.min(n - 1, Math.floor(x)),
        f = x - i;
    return { p: vlerp(pts[i], pts[i + 1], f), d: vnorm(vsub(pts[i + 1], pts[i])) };
}

// DER FARN (Dryopteris-Gesetz): ein Trichter aus gefiederten Wedeln. Der Stiel steigt aus dem Wurzelstock,
// biegt sich bogig nach außen und nickt zur Spitze (Gravitropismus `nicken`); die Fiedern stehen wechselständig,
// ihre Länge folgt der lanzettlichen Spreite (kurz am Grund, am längsten im unteren Drittel, spitz zur Spitze),
// jede Fieder ist eine gesägte Klinge. In der Mitte stehen junge Wedel als eingerollte Bischofsstäbe. L1: der
// Wedel ist EIN gezacktes Band (die Silhouette der Spreite), die Bischofsstäbe fallen unter den Pixel.
function emitFern(P) {
    const S = __bandSammler();
    const W = [];
    // SKELETT (alle Würfe, jede Stufe gleich)
    for (let k = 0; k < P.wedel; k++) {
        const az = k * GOLDEN + P._ph + rrange(-0.3, 0.3),
            L = P.wedelLen * rrange(0.72, 1.12),
            tilt = clamp(P.neigung + rrange(-0.12, 0.18) + (k % 3) * 0.05, 0.1, 1.35),
            alt = rnd(),
            schief = rrange(-0.12, 0.12);
        const out = [Math.cos(az), 0, Math.sin(az)];
        let d = vnorm([out[0] * Math.sin(tilt), Math.cos(tilt), out[2] * Math.sin(tilt)]);
        let p = [out[0] * 0.025, 0, out[2] * 0.025];
        const NS = 10,
            pts = [p.slice()];
        for (let i = 1; i <= NS; i++) {
            const f = i / NS;
            d = vnorm(vadd(d, [out[0] * 0.05, -P.nicken * 0.2 * f, out[2] * 0.05]));
            p = vadd(p, vscl(d, L / NS));
            pts.push(p.slice());
        }
        const fj = [];
        for (let j = 0; j < P.fiedern * 2; j++) fj.push([rrange(0.85, 1.12), rrange(-0.08, 0.08)]);
        W.push({ pts, L, alt, schief, fj });
    }
    const K = [];
    for (let k = 0; k < P.krummstab; k++)
        K.push({ az: rnd() * 6.2831853, h: rrange(0.12, 0.26) * P.wedelLen, r: rrange(0.025, 0.04) * P.wedelLen });
    // TESSELLIERUNG
    const c0 = vegFarbe(P.farbe).multiplyScalar(0.62),
        c1 = vegFarbe(P.farbe),
        c2 = vegFarbe(P.spitze),
        welk = vegFarbe(0x8a8040),
        stielA = vegFarbe(0x3a2e1c),
        stielB = vegFarbe(0x56692c);
    const up = [0, 1, 0];
    for (const w of W) {
        const sh = 0.86 + 0.2 * w.alt,
            welkT = w.alt > 0.82 ? (w.alt - 0.82) * 2.2 : 0;
        const sideAt = (t) => {
            const e = __polyBei(w.pts, t);
            let s = vnorm(vcross(e.d, up));
            s = vnorm(vadd(s, vscl(up, w.schief)));
            return { p: e.p, d: e.d, s, n: vnorm(vcross(s, e.d)) };
        };
        // Stiel (Rhachis): L0 Rohr mit 3 Seiten, L1 ein dünnes Band
        if (__lod === 0)
            __rohr(
                S,
                w.pts,
                3,
                (f) => w.L * lerp(0.009, 0.002, f),
                (f) => stielA.clone().lerp(stielB, Math.min(1, f * 2.2)),
                (f) => Math.pow(f, 1.4) * P.windGain,
                1
            );
        const t0 = P.stiel,
            nP = P.fiedern;
        if (__lod === 0) {
            // jede Fieder eine gesägte Klinge: 5 Reihen (Grund · 3 Zähne · Spitze)
            for (let j = 0; j < nP * 2; j++) {
                const sgn = j % 2 ? -1 : 1,
                    t = t0 + (1 - t0) * ((Math.floor(j / 2) + (j % 2) * 0.45 + 0.3) / nP),
                    tp = (t - t0) / (1 - t0),
                    prof = Math.pow(Math.sin(Math.PI * Math.pow(tp, 0.62)), 0.85),
                    lp = P.fiederLen * w.L * (0.16 + 0.84 * prof) * w.fj[j][0];
                if (lp < 0.004) continue;
                const e = sideAt(t);
                const dir = vnorm(
                    vadd(vadd(vscl(e.s, sgn * 0.82), vscl(e.d, 0.5)), vscl(e.n, -0.12 + w.fj[j][1]))
                );
                const wv = vnorm(vcross(e.n, dir)),
                    wb = lp * P.fiederBreit;
                const reihen = [];
                const B = [0.55, 1.0, 0.72, 0.62, 0];
                for (let q = 0; q < 5; q++) {
                    const s = q / 4,
                        hw = 0.5 * wb * B[q] * (1 - s * 0.55),
                        c = vadd(vadd(e.p, vscl(dir, lp * s)), vscl(e.n, -lp * 0.18 * s * s)),
                        col = c0.clone().lerp(c1, 0.35 + 0.65 * s).lerp(c2, s * s * 0.55).multiplyScalar(sh);
                    if (welkT > 0) col.lerp(welk, welkT * s);
                    const sw = Math.pow(t, 1.4) * P.windGain + s * 0.25;
                    reihen.push({
                        pts: q === 4 ? [c] : [vsub(c, vscl(wv, hw)), vadd(c, vscl(wv, hw))],
                        col,
                        v: s,
                        sway: sw,
                    });
                }
                __band(S, reihen, e.p, 1);
            }
        } else {
            // L1: der Wedel als EIN Band — die Silhouette der Spreite in K1 Reihen (je Reihe drei Fieder-Paare
            // aggregiert, abwechselnd Spitze und Bucht): ~13 Dreiecke je Wedel statt einer Klinge je Fieder.
            const reihen = [];
            const e0 = sideAt(t0 * 0.35);
            reihen.push({ pts: [vsub(e0.p, vscl(e0.s, 0.004)), vadd(e0.p, vscl(e0.s, 0.004))], col: stielA, v: 0, sway: 0 });
            const K1 = Math.max(4, Math.round(nP / 3));
            for (let j = 0; j <= K1; j++) {
                const t = t0 + (1 - t0) * (j / K1),
                    tp = j / K1,
                    prof = Math.pow(Math.sin(Math.PI * Math.pow(tp, 0.62)), 0.85),
                    lp = P.fiederLen * w.L * (0.16 + 0.84 * prof) * (j % 2 ? 0.22 : 1.0); // tiefe Buchten bis nahe der Rhachis: die Silhouette liest gefiedert, nicht gelappt
                const e = sideAt(t);
                const fw = vnorm(vadd(vscl(e.d, 0.32), vscl(e.n, -0.08)));
                const col = c0.clone().lerp(c1, 0.5 + 0.5 * tp).lerp(c2, tp * 0.4).multiplyScalar(sh);
                if (welkT > 0) col.lerp(welk, welkT * tp);
                if (j === K1) {
                    reihen.push({ pts: [e.p], col, v: 1, sway: P.windGain });
                    break;
                }
                reihen.push({
                    pts: [
                        vadd(vsub(e.p, vscl(e.s, lp * 0.82)), vscl(fw, lp)),
                        vadd(vadd(e.p, vscl(e.s, lp * 0.82)), vscl(fw, lp)),
                    ],
                    col,
                    v: tp,
                    sway: Math.pow(t, 1.4) * P.windGain,
                });
            }
            __band(S, reihen, w.pts[0], 1);
        }
    }
    // Die jungen Wedel: ein steiler Stiel, der in eine Spirale mündet (L0)
    if (__lod === 0) {
        const fuzz = vegFarbe(0x6a5a32);
        for (const kr of K) {
            const out = [Math.cos(kr.az), 0, Math.sin(kr.az)],
                pts = [];
            for (let i = 0; i <= 5; i++) pts.push([out[0] * 0.02 * i, (kr.h * i) / 5, out[2] * 0.02 * i]);
            const top = pts[5],
                side = vnorm(vcross(out, [0, 1, 0]));
            for (let i = 1; i <= 9; i++) {
                const a = (i / 9) * 5.2,
                    rr = kr.r * (1 - i / 11);
                pts.push(vadd(top, vadd(vscl(out, Math.sin(a) * rr), [0, (Math.cos(a) - 1) * -rr * 0.2 + Math.sin(a * 0.5) * rr, 0])));
            }
            __rohr(
                S,
                pts,
                4,
                (f) => P.wedelLen * lerp(0.009, 0.006, f) * (f > 0.4 ? 1.6 : 1),
                (f) => stielB.clone().lerp(fuzz, f),
                () => 0.1,
                1
            );
        }
    }
    __bandAdd(S, foliageMat);
    return { height: P.wedelLen };
}

// DAS SCHILF (Phragmites-Gesetz): ein Horst aus Halmen, jeder Halm ein schlankes Rohr mit wechselständigen,
// bogig überhängenden Blättern und einer nickenden Rispe; alle Rispen wehen zur selben Seite (die Wind-Fahne
// des Standorts). Vorjährige Halme stehen braun und blattlos dazwischen. L1 aggregiert: der Halm 3-seitig in zwei
// Gliedern, zwei breite Blätter, die Rispe als EIN breites Band (Wahrnehmung ~ n·s²) — ~21 Dreiecke je Halm.
function emitSchilf(P) {
    const S = __bandSammler();
    const fahne = [Math.cos(P.fahne), 0, Math.sin(P.fahne)];
    const H = [];
    for (let k = 0; k < P.halme + P.alt; k++) {
        const a = rnd() * 6.2831853,
            rr = Math.sqrt(rnd()) * P.horst,
            alt = k >= P.halme,
            h = P.hoehe * rrange(0.72, 1.08) * (alt ? 0.8 : 1),
            lean = [rrange(-1, 1) * P.neigung + Math.cos(a) * 0.06, 1, rrange(-1, 1) * P.neigung + Math.sin(a) * 0.06],
            bl = [];
        for (let b = 0; b < P.blaetter; b++) bl.push([rrange(0.85, 1.15), rrange(-0.5, 0.5), rnd()]);
        const ri = [];
        for (let b = 0; b < 12; b++) ri.push([rrange(0.7, 1.15), rrange(-0.35, 0.35)]);
        H.push({ base: [Math.cos(a) * rr, 0, Math.sin(a) * rr], h, lean: vnorm(lean), alt, bl, ri, ph: rnd() * 6.28 });
    }
    const gA = vegFarbe(0x46602a),
        gB = vegFarbe(P.farbe),
        braun = vegFarbe(0x8a7650),
        braunD = vegFarbe(0x6a5a3e),
        rA = vegFarbe(P.rispe),
        rB = vegFarbe(0x9a8a70);
    const L0 = __lod === 0;
    for (const hm of H) {
        const NS = L0 ? 7 : 2,
            pts = [];
        let p = hm.base.slice(),
            d = hm.lean.slice();
        for (let i = 0; i <= NS; i++) {
            pts.push(p.slice());
            const f = i / NS;
            d = vnorm(vadd(d, vscl(fahne, 0.06 * f * f)));
            p = vadd(p, vscl(d, hm.h / NS));
        }
        const colH = (f) => (hm.alt ? braunD.clone().lerp(braun, f) : gA.clone().lerp(gB, f));
        __rohr(S, pts, 3, (f) => lerp(0.0075, 0.0035, f), colH, (f) => Math.pow(f, 1.5) * P.windGain, 4);
        // Blätter (vorjährige Halme: keine)
        if (!hm.alt) {
            const nb = L0 ? hm.bl.length : Math.min(2, hm.bl.length);
            for (let b = 0; b < nb; b++) {
                const bi = L0 ? b : Math.floor(((b + 0.5) / nb) * hm.bl.length),
                    j = hm.bl[bi],
                    t = 0.14 + 0.62 * (bi / Math.max(1, hm.bl.length - 1)),
                    e = __polyBei(pts, t),
                    az = hm.ph + bi * 3.0 + j[1],
                    out = [Math.cos(az), 0, Math.sin(az)],
                    len = P.hoehe * 0.2 * j[0],
                    K = L0 ? 5 : 2,
                    reihen = [];
                let q = e.p.slice(),
                    dd = vnorm(vadd(vscl(e.d, 0.82), vscl(out, 0.58)));
                for (let s = 0; s <= K; s++) {
                    const f = s / K,
                        tw = 0.6 * f * (j[2] - 0.5),
                        wv0 = vnorm(vcross(dd, [0, 1, 0])),
                        wv = vnorm(vadd(vscl(wv0, Math.cos(tw)), vscl(vcross(dd, wv0), Math.sin(tw)))),
                        hw = (L0 ? 0.012 : 0.022) * (1 - f * 0.85),
                        col = gA.clone().lerp(gB, 0.4 + 0.6 * f).lerp(braun, f * f * 0.25),
                        sw = Math.pow(t, 1.5) * P.windGain + f * 0.4;
                    reihen.push({ pts: s === K ? [q] : [vsub(q, vscl(wv, hw)), vadd(q, vscl(wv, hw))], col, v: f, sway: sw });
                    dd = vnorm(vadd(dd, [out[0] * 0.18, -0.34 * f, out[2] * 0.18]));
                    q = vadd(q, vscl(dd, len / K));
                }
                __band(S, reihen, e.p, 1);
            }
        }
        // Die Rispe: Haupt-Achse nickt zur Fahne, Seiten-Äste hängen federig
        const top = pts[pts.length - 1],
            rl = P.rispeLen * hm.h * (hm.alt ? 0.75 : 1),
            nR = L0 ? hm.ri.length : 1;
        for (let b = 0; b < nR; b++) {
            const bi = L0 ? b : 4,
                j = hm.ri[bi],
                t = b / nR,
                start = vadd(top, vscl(hm.lean, -rl * 0.55 * t)),
                az = hm.ph + bi * 2.4,
                dd0 = vnorm(vadd(vadd(vscl(fahne, 0.7), [Math.cos(az) * 0.4, 0.5, Math.sin(az) * 0.4]), [0, j[1], 0])),
                len = rl * j[0] * (1 - t * 0.5),
                K = L0 ? 3 : 2,
                reihen = [];
            let q = start.slice(),
                dd = dd0;
            for (let s = 0; s <= K; s++) {
                const f = s / K,
                    wv = vnorm(vcross(dd, [0, 1, 0])),
                    hw = (L0 ? 0.016 : 0.08) * (1 - f * 0.6),
                    col = (hm.alt ? rB.clone() : rA.clone().lerp(rB, f * 0.5)).multiplyScalar(0.9 + 0.2 * j[0]);
                reihen.push({
                    pts: s === K ? [q] : [vsub(q, vscl(wv, hw)), vadd(q, vscl(wv, hw))],
                    col,
                    v: f,
                    sway: P.windGain * 1.2,
                });
                dd = vnorm(vadd(dd, [0, -0.45, 0]));
                q = vadd(q, vscl(dd, len / K));
            }
            __band(S, reihen, top, 4);
        }
    }
    __bandAdd(S, foliageMat);
    return { height: P.hoehe };
}

// DAS GESTRÜPP (Brombeer-/Schlehen-Gesetz): bogige Ruten aus dem Wurzelstock, die sich überneigen und mit der
// Spitze zum Boden streben; an ihnen kurze Seitenzweige mit kleinen Blättern, dicht wie Reisig. L0: Ruten als
// Rohre, jedes Blatt eine gesägte Klinge (Rinde + Laub); L1 trägt EINEN Stoff (das Laub, ein Befehl): die Ruten
// grob in zwei Gliedern, je zwei Seitenzweige EIN Blatt-Büschel als Raute (Fläche ≈ die L0-Blätter, n·s²).
function emitGestruepp(P) {
    const SR = __bandSammler(),
        SL = __bandSammler();
    const R = [];
    for (let k = 0; k < P.ruten; k++) {
        const az = k * GOLDEN + rrange(-0.4, 0.4),
            el = rrange(0.95, 1.35),
            len = P.hoehe * rrange(1.0, 1.5),
            base = [rrange(-0.08, 0.08), 0, rrange(-0.08, 0.08)],
            z = [];
        for (let j = 0; j < P.zweige; j++) {
            const bl = [];
            for (let b = 0; b < 4; b++) bl.push([rrange(0.8, 1.2), rrange(-0.6, 0.6), rnd()]);
            z.push({ t: rrange(0.25, 0.95), az: rnd() * 6.2831853, len: P.hoehe * rrange(0.1, 0.24), bl });
        }
        R.push({ az, el, len, base, z });
    }
    const bA = vegFarbe(P.barkA),
        bB = vegFarbe(P.barkB),
        lA = vegFarbe(P.leafCol),
        lB = vegFarbe(0x5a7a32),
        rot = vegFarbe(0x7a3a22);
    const L0 = __lod === 0;
    const blatt = (pos, dir, len, j) => {
        const n0 = vnorm(vcross(dir, [0, 1, 0])),
            nrm = vnorm(vcross(n0, dir)),
            wv = vnorm(vcross(nrm, dir)),
            col = lA.clone().lerp(lB, j[2] * 0.6);
        if (j[2] > 0.9) col.lerp(rot, 0.6);
        const B = [0.3, 0.92, 1.0, 0.7, 0];
        const reihen = [];
        for (let q = 0; q < 5; q++) {
            const s = q / 4,
                c = vadd(vadd(pos, vscl(dir, len * s)), vscl(nrm, -len * 0.15 * s * s)),
                hw = len * 0.3 * B[q];
            reihen.push({
                pts: q === 4 ? [c] : [vsub(c, vscl(wv, hw)), vadd(c, vscl(wv, hw))],
                col: col.clone().multiplyScalar(0.85 + 0.25 * s),
                v: s,
                sway: P.windGain * 0.8,
            });
        }
        __band(SL, reihen, pos, 1);
    };
    for (const r of R) {
        const out = [Math.cos(r.az), 0, Math.sin(r.az)],
            NS = L0 ? 8 : 2,
            pts = [];
        let p = r.base.slice(),
            d = vnorm([out[0] * Math.cos(r.el), Math.sin(r.el), out[2] * Math.cos(r.el)]);
        for (let i = 0; i <= NS; i++) {
            pts.push(p.slice());
            const f = i / NS;
            d = vnorm(vadd(d, [out[0] * 0.05, -P.bogen * 0.7 * f, out[2] * 0.05]));
            p = vadd(p, vscl(d, r.len / NS));
            if (p[1] < 0.02) p[1] = 0.02;
        }
        __rohr(
            L0 ? SR : SL,
            pts,
            L0 ? 4 : 3,
            (f) => lerp(0.011, 0.0035, f),
            (f) => bA.clone().lerp(bB, f),
            (f) => Math.pow(f, 1.3) * P.windGain,
            0
        );
        for (let zi = 0; zi < r.z.length; zi++) {
            const z = r.z[zi];
            const e = __polyBei(pts, z.t),
                zo = [Math.cos(z.az), 0.55, Math.sin(z.az)],
                zd = vnorm(vadd(vscl(e.d, 0.55), vscl(vnorm(zo), 0.7))),
                zEnd = vadd(e.p, vscl(zd, z.len));
            if (L0) {
                __rohr(
                    SR,
                    [e.p, vadd(e.p, vscl(zd, z.len * 0.5)), zEnd],
                    3,
                    (f) => lerp(0.004, 0.0018, f),
                    (f) => bB.clone().lerp(bA, f * 0.3),
                    () => P.windGain * 0.6,
                    0
                );
                const nb = Math.max(3, Math.round(z.bl.length * P.blattDichte + 0.6));
                for (let b = 0; b < nb && b < z.bl.length; b++) {
                    const j = z.bl[b],
                        pos = vlerp(e.p, zEnd, 0.35 + 0.65 * (b / Math.max(1, nb - 1))),
                        dd = vnorm(vadd(vadd(zd, [Math.cos(z.az + j[1] * 3) * 0.8, 0.2, Math.sin(z.az + j[1] * 3) * 0.8]), [0, j[1] * 0.3, 0]));
                    blatt(pos, dd, P.blatt * j[0], j);
                }
            } else {
                // L1 (A2, 16.10.): je Zweig EIN Blatt — Grund schmal, Bauch breit, Spitze (3 Dreiecke) — in Richtung, Farbe und
                // Hängen seines mittleren L0-Blatts (dieselben Würfe z.bl), so groß wie die drei L0-Blätter des Zweigs zusammen
                // (Fläche 0,34·l² = 1,25·Blatt², l = 1,92·Blatt). Bis A2 trug L1 je ZWEI Zweige EINE Raute (Kante 2·Zweig, im Mittel
                // 2,4-mal die L0-Fläche, waagrecht gespannt): jenseits der Armlänge 3,5 m stand sie als große flache Blatt-Raute
                // vorn im Bild (Augen-Befund boden-nah, Soll-Tafel 16.10.).
                const j = z.bl[1],
                    dir = vnorm(vadd(vadd(zd, [Math.cos(z.az + j[1] * 3) * 0.8, 0.2, Math.sin(z.az + j[1] * 3) * 0.8]), [0, j[1] * 0.3, 0])),
                    len = P.blatt * j[0] * 1.92,
                    pos = vlerp(e.p, zEnd, 0.5),
                    nrm = vnorm(vcross(vnorm(vcross(dir, [0, 1, 0])), dir)),
                    wv = vnorm(vcross(nrm, dir)),
                    cc = lA.clone().lerp(lB, j[2] * 0.6),
                    sw = P.windGain * 0.8;
                if (j[2] > 0.9) cc.lerp(rot, 0.6);
                __band(
                    SL,
                    [0, 0.45, 1].map((s, q) => {
                        const c = vadd(vadd(pos, vscl(dir, len * s)), vscl(nrm, -len * 0.15 * s * s)),
                            hw = len * 0.3 * [0.3, 1, 0][q];
                        return { pts: q === 2 ? [c] : [vsub(c, vscl(wv, hw)), vadd(c, vscl(wv, hw))], col: cc.clone().multiplyScalar(0.85 + 0.25 * s), v: s, sway: sw };
                    }),
                    pos,
                    1
                );
            }
        }
    }
    __bandAdd(SR, barkMat);
    __bandAdd(SL, foliageMat);
    return { height: P.hoehe };
}

// DAS TOTHOLZ (liegender Stamm · Stumpf): das Rinden-Gesetz (buildTube) trägt die Borke, die Zersetzung
// schreibt sich in die Farbe — vergraute Borke, abgeplatzte Flecken mit blankem Holz, Moos auf der Oberseite —,
// die Enden sind gebrochen (Splitter) oder gesägt (Jahresringe), Aststummel ragen aus dem Stamm, Baumschwämme
// sitzen an der Flanke. Fern: dasselbe Holz, so fein, wie das Bild es trägt (Detail d aus LOD_AUGE, wuchs3).
function __holzEnde(geos, c, d, r, P, rnd12, gesaegt, colInnen, colRand) {
    // Ein Stamm-Ende: gesägt = flache Scheibe mit Jahresringen, sonst ein Splitterkranz (rnd12: 12 vorab gewürfelte
    // Splitter-Längen ∈ [0,1], dieselben auf jeder Stufe).
    const S = __bandSammler(),
        u = perp(d),
        v = vnorm(vcross(d, u));
    // der Splitterkranz ist Umriss (12 Splitter in jedem Detail: bis wuchs3 trug die L1 6 — der gebrochene Totbaum sprang
    // an seiner Krone 7 px), die Jahresringe sind vier Scheiben (48 Dreiecke)
    const N = 12,
        mitte = __bandVert(S, vadd(c, vscl(d, gesaegt ? 0 : r * 0.25 * rnd12[0])), colInnen, 0.5, 0.5, 0, c, 0);
    const ringe = gesaegt ? 4 : 1;
    let vor = null;
    for (let k = 1; k <= ringe; k++) {
        const fr = k / ringe,
            idx = [];
        for (let j = 0; j < N; j++) {
            const a = (j / N) * 6.2831853,
                sp = gesaegt ? 0 : r * 0.55 * rnd12[(j * 12) / N] * (1 - (j % 2) * 0.6),
                rr = r * fr * 0.97,
                p = vadd(vadd(c, vadd(vscl(u, Math.cos(a) * rr), vscl(v, Math.sin(a) * rr))), vscl(d, sp));
            const col = gesaegt
                ? colInnen.clone().lerp(colRand, fr * 0.6).multiplyScalar(k % 2 ? 1.0 : 0.7)
                : colRand.clone().lerp(colInnen, 0.4 + 0.6 * rnd12[(j * 7) % 12]);
            idx.push(__bandVert(S, p, col, j / N, fr, 0, c, 0));
        }
        for (let j = 0; j < N; j++) {
            const j1 = (j + 1) % N;
            if (!vor) S.i.push(mitte, idx[j], idx[j1]);
            else S.i.push(vor[j], idx[j], idx[j1], vor[j], idx[j1], vor[j1]);
        }
        vor = idx;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(S.p, 3));
    g.setIndex(S.i);
    g.computeVertexNormals();
    g.setAttribute("aWind", new THREE.Float32BufferAttribute(S.w, 3));
    g.setAttribute("aCenter", new THREE.Float32BufferAttribute(S.ct, 3));
    g.setAttribute("aType", new THREE.Float32BufferAttribute(S.t, 1));
    g.setAttribute("color", new THREE.Float32BufferAttribute(S.c, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(S.uv, 2));
    geos.push(g);
}
// DAS GESETZ DES ZERFALLS (leben.oeko.zerfall#3): die Gestalt des toten Holzes ist eine FUNKTION seiner Jahre seit dem Fall und
// seines Klimas — EINE Quelle; Rinde, Moos, Schwamm, Stummel, Einsinken und Ammenstamm lesen die Stufe k ∈ [1, 5] (`zerfallZeichen`).
// Die Masse schwindet exponentiell, m(t) = e^(−λt): λ = 0,054/a am Buchen-Stamm (Herrmann, Kahl & Bauhus 2015, Forest Ecosyst.
// 2:27); der Stamm über 10 cm ist nach ~35 a zerfallen (Müller-Using & Bartsch 2009, Eur. J. For. Res. 128:287) — m(35 a) = 0,15
// ist der Eintritt in die Klasse 5; das Klima über Q10 = 2,4 je 10 °C (Chambers et al. 2000, Oecologia 122:380, 20 Studien) um
// das Jahresmittel der Messung (8 °C). Die Klassen nach Maser et al. 1979 / Hunter 1990: 1 Rinde ganz, Zweige · 2 Rinde lose, hart ·
// 3 Rinde in Resten, auf dem Grund · 4 ohne Rinde, weich, oval · 5 Mulm, eingesunken; das Moos deckt mit der Klasse, die Konsole
// des Zunderschwamms fruchtet am harten Holz der Klassen 2–3, Sämlinge keimen auf dem Ammenstamm der Klassen 4–5.
var ZERFALL_GESETZ = Object.freeze({
    lambda: 0.054, // 1/a, die Masse-Konstante des Buchen-Stamms am Bezugs-Klima (Herrmann et al. 2015)
    jahreVoll: 35, // a bis zur Klasse 5 am Bezugs-Klima (Müller-Using & Bartsch 2009)
    tBezug: 8, // °C, das Jahresmittel der Messung
    q10: 2.4, // je 10 °C (Chambers et al. 2000)
    stehendJahre: 22, // a vom Tod zum Fall im Mittel (Storaunet & Rolstad 2002) — die Jahre des stehenden Stamms
    // DIE HOLZART: λ der liegenden Stämme je Art (1/a). Buche: Herrmann et al. 2015; Birke, Fichte, Kiefer, Lärche: das Mittel der
    // Regionen bei Yatskov, Harmon & Krankina 2003 (Can. J. For. Res. 33:1211 — Betula pendula 0,042–0,078, Picea 0,026–0,049, Pinus
    // sylvestris 0,027–0,044, Larix 0,015–0,031; ohne Wirkung der Temperatur zwischen den Regionen). Eine Art ohne eigene Messung
    // trägt das Mittel ihrer Gruppe (laub: Buche + Birke, nadel: Fichte + Kiefer) — beim Namen, nie still (`zerfallHolz`).
    holz: Object.freeze({ buche: 0.054, birke: 0.059, fichte: 0.034, kiefer: 0.036, laerche: 0.023, laub: 0.056, nadel: 0.035 }),
    nadel: Object.freeze(["fichte", "tanne", "kiefer", "laerche", "mammut", "karst", "zeder", "eibe", "douglasie"]),
});
// die Zeile der Holzart einer Art (der Name des Baums, `baum_` fällt): die eigene Messung, sonst die Gruppe
function zerfallHolz(art) {
    const Z = ZERFALL_GESETZ,
        a = String(art || "").replace(/^baum_/, "");
    if (!a) throw new Error("foundry-core: zerfallHolz ohne Art (die Holzart des Totholzes, Kern-Pflicht)");
    return Object.hasOwn(Z.holz, a) ? a : Z.nadel.includes(a) ? "nadel" : "laub";
}
// λ am Klima (Jahresmittel °C; ohne Zahl das Bezugs-Klima) und an der Holzart (die Zeile von `zerfallHolz`)
function zerfallLambda(klimaT, holz) {
    const Z = ZERFALL_GESETZ,
        l = Z.holz[holz];
    if (!(l > 0)) throw new Error(`foundry-core: ZERFALL_GESETZ.holz trägt „${holz}“ nicht (die Holzart des Totholzes)`);
    return l * Math.pow(Z.q10, ((klimaT == null ? Z.tBezug : klimaT) - Z.tBezug) / 10);
}
// die Jahre bis zur Klasse 5 an Klima und Holzart (dieselbe Rest-Masse wie die Buche am Bezug nach 35 a)
function zerfallJahreVoll(klimaT, holz) {
    return (ZERFALL_GESETZ.jahreVoll * ZERFALL_GESETZ.lambda) / zerfallLambda(klimaT, holz);
}
// die Stufe k ∈ [1, 5]: der Masse-Verlust gegen den Verlust beim Eintritt in die Klasse 5
function zerfallStufe(jahre, klimaT, holz) {
    const Z = ZERFALL_GESETZ,
        mEnde = Math.exp(-Z.lambda * Z.jahreVoll),
        m = Math.exp(-zerfallLambda(klimaT, holz) * Math.max(0, jahre || 0));
    return 1 + 4 * clamp((1 - m) / (1 - mEnde), 0, 1);
}
// DIE ZEICHEN DER STUFE (je in [0, 1]) — was der Bau liest; die Schwellen sind die Grenzen der Klassen oben
function zerfallZeichen(k) {
    const s = clamp((k - 1) / 4, 0, 1);
    return {
        k,
        grau: 0.05 + 0.33 * s, // die Borke vergraut
        rinde: clamp((3.6 - k) / 2.6, 0, 1), // der Anteil der Borke: ganz (1) → Reste (3) → keine (4)
        moos: clamp((k - 1.6) / 2.4, 0, 1), // die Deckung des Mooses, ab Klasse 4 bis an die Flanken
        weich: clamp((k - 3) / 2, 0, 1), // die Braunfäule: das Holz dunkelt, sackt (oval) und bröckelt
        schwamm: clamp(1 - Math.abs(k - 2.8) / 1.1, 0, 1), // die Konsolen fruchten an hartem, rindenlosem Holz
        stummel: clamp((3.1 - k) / 1.4, 0, 1), // die Aststummel brechen ab
        senke: s, // der Stamm sinkt in den Grund
        saemling: clamp((k - 3.6) / 1.4, 0, 1), // der Ammenstamm trägt Sämlinge
    };
}
// Die Zersetzung als Farbe (die Zeichen `Z` der Stufe): vergraut, blankes Holz, wo die Borke fiel (morsch-braun, wenn weich),
// Moos dort, wo die Fläche nach oben schaut — am Stamm mit der Klasse bis an die Flanken. Der Ton des Mooses ist der EINE der
// Welt: das Fels-Gesetz (gelaende-core `FELS.moos`, linear, Y 0,095 — derselbe am Sims, auf der Erde und am Feldstein). Die
// WURZEL (`wurzel`) trägt Moos nach ihrer Lage, nie nach der Klasse allein: nur auf der Oberseite (die Flanke bleibt) und nur an
// der Oberfläche des Grunds (ganz bis ±0,05 m, keins jenseits ±0,2 m — darüber trocknet sie, darunter ist kein Licht); ihre freien
// Flanken werden morsch.
function __holzZerfall(g, Z, seed, wurzel) {
    const pos = g.attributes.position,
        col = g.attributes.color;
    if (!pos || !col) return;
    const GK = typeof self !== "undefined" ? self.__gelaendeCore : null;
    if (!GK || !GK.FELS || !GK.FELS.moos) throw new Error("foundry-core: gelaende-core FELS.moos fehlt (der Ton des Mooses, Kern-Pflicht)");
    g.computeVertexNormals();
    const nor = g.attributes.normal,
        grau = new THREE.Color(0x4e4a42),
        lGrau = 0.3 * grau.r + 0.59 * grau.g + 0.11 * grau.b,
        holz = vegFarbe(0x9a8a72).lerp(vegFarbe(0x5c4230), Z.weich),
        moos = new THREE.Color(GK.FELS.moos[0], GK.FELS.moos[1], GK.FELS.moos[2]),
        schwelle = 0.75 - 1.4 * (1 - Z.rinde),
        nyAb = wurzel ? 0.3 : 0.25 - 0.5 * Z.moos;
    for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i),
            y = pos.getY(i),
            z = pos.getZ(i);
        const c = new THREE.Color(col.getX(i), col.getY(i), col.getZ(i));
        const l = 0.3 * c.r + 0.59 * c.g + 0.11 * c.b;
        c.lerp(grau.clone().multiplyScalar(l / lGrau), Z.grau);
        const fleck = simplex3(x * 3.1 + seed, y * 3.1, z * 3.1);
        if (fleck > schwelle) c.lerp(holz, clamp((fleck - schwelle) * 3, 0, 0.85));
        const ny = nor.getY(i);
        if (ny > nyAb) {
            const mf = simplex3(x * 1.7 + 11, y * 1.7 + seed, z * 1.7) * 0.5 + 0.5,
                lage = wurzel ? 1 - clamp((Math.abs(y) - 0.05) / 0.15, 0, 1) : 1;
            c.lerp(moos, clamp((ny - nyAb) * (1.6 + 2 * Z.moos), 0, 1) * clamp(mf * 1.4 - 0.2 + 0.5 * Z.moos, 0, 1) * 0.95 * Z.moos * lage);
        }
        col.setXYZ(i, c.r, c.g, c.b);
    }
    col.needsUpdate = true;
}
// Ein Sämling auf dem Ammenstamm: ein Stämmchen und `etagen` hängende Nadel-Sterne, Höhe `h` über dem Fuß `c`.
function __saemling(geos, c, h, etagen, drehung) {
    const S = __bandSammler(),
        stiel = vegFarbe(0x6a5038),
        nadel = vegFarbe(0x3e6a2a),
        spitze = vegFarbe(0x5a8a34),
        rs = 0.006 + h * 0.02;
    const fuss = [],
        kopf = [];
    for (let j = 0; j < 3; j++) {
        const a = drehung + (j / 3) * 6.2831853;
        fuss.push(__bandVert(S, vadd(c, [Math.cos(a) * rs, 0, Math.sin(a) * rs]), stiel, j / 3, 0, 0, c, 0));
        kopf.push(__bandVert(S, vadd(c, [Math.cos(a) * rs * 0.3, h, Math.sin(a) * rs * 0.3]), stiel, j / 3, 1, 0, c, 0));
    }
    for (let j = 0; j < 3; j++) S.i.push(fuss[j], kopf[j], kopf[(j + 1) % 3], fuss[j], kopf[(j + 1) % 3], fuss[(j + 1) % 3]);
    // DIE KRONE ALS KÖRPER (A139): die junge Kiefer trägt die Krone bis zum Boden, einen Quirl je Jahr, Breite ≈ 0,6 · Höhe
    // (Lotan & Critchfield 1990, Pinus contorta; Turner et al. 2004: 0,4–5,7 m nach 24 J) — je Quirl ein Kegel mit Unterseite,
    // der in den nächsten greift (vorher je Etage ein flacher, einseitiger Fünfstern: die Blatt-Karte auf dem Stiel)
    const unter = vegFarbe(0x2a4a1e),
        yb = h * 0.1,
        n = etagen,
        dy = (h - yb) / n;
    for (let e = 0; e < n; e++) {
        const f = e / n,
            y0 = yb + dy * e,
            y1 = Math.min(h, y0 + dy * (n === 1 ? 1 : 1.7)),
            r = h * 0.3 * Math.pow(1 - f, 0.85),
            m = __bandVert(S, vadd(c, [0, y1, 0]), spitze, 0.5, (y1 / h), 0, c, 0),
            b = __bandVert(S, vadd(c, [0, y0 + (y1 - y0) * 0.2, 0]), unter, 0.5, f, 0, c, 0),
            o = [];
        for (let j = 0; j < 6; j++) {
            const a = drehung + e * 0.52 + (j / 6) * 6.2831853,
                rj = r * (0.82 + 0.18 * ((j * 7 + e * 3) % 5) / 4);
            o.push(__bandVert(S, vadd(c, [Math.cos(a) * rj, y0, Math.sin(a) * rj]), nadel, j / 6, f, 0, c, 0));
        }
        for (let j = 0; j < 6; j++) S.i.push(m, o[(j + 1) % 6], o[j], b, o[j], o[(j + 1) % 6]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(S.p, 3));
    g.setIndex(S.i);
    g.computeVertexNormals();
    g.setAttribute("aWind", new THREE.Float32BufferAttribute(S.w, 3));
    g.setAttribute("aCenter", new THREE.Float32BufferAttribute(S.ct, 3));
    g.setAttribute("aType", new THREE.Float32BufferAttribute(S.t, 1));
    g.setAttribute("color", new THREE.Float32BufferAttribute(S.c, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(S.uv, 2));
    geos.push(g);
}
// Ein Baumschwamm: ein halbrunder Konsolen-Fächer an der Flanke (Ober- und Unterseite).
function __schwamm(geos, c, out, r) {
    const S = __bandSammler(),
        up = [0, 1, 0],
        s = vnorm(vcross(up, out)),
        top = vegFarbe(0x9a8060),
        rand = vegFarbe(0xc8b896),
        unten = vegFarbe(0xb8a88a);
    const m0 = __bandVert(S, vadd(c, [0, r * 0.12, 0]), top, 0.5, 0, 0, c, 0),
        m1 = __bandVert(S, vsub(c, [0, r * 0.05, 0]), unten, 0.5, 0, 0, c, 0),
        o = [],
        uu = [];
    for (let j = 0; j <= 6; j++) {
        const a = (j / 6) * Math.PI,
            p = vadd(c, vadd(vscl(s, Math.cos(a) * r), vscl(out, Math.sin(a) * r * 0.75)));
        o.push(__bandVert(S, vadd(p, [0, -r * 0.04, 0]), rand, j / 6, 1, 0, c, 0));
        uu.push(__bandVert(S, vadd(p, [0, -r * 0.1, 0]), unten, j / 6, 1, 0, c, 0));
    }
    for (let j = 0; j < 6; j++) {
        S.i.push(m0, o[j + 1], o[j]);
        S.i.push(m1, uu[j], uu[j + 1]);
        S.i.push(o[j], o[j + 1], uu[j + 1], o[j], uu[j + 1], uu[j]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(S.p, 3));
    g.setIndex(S.i);
    g.computeVertexNormals();
    g.setAttribute("aWind", new THREE.Float32BufferAttribute(S.w, 3));
    g.setAttribute("aCenter", new THREE.Float32BufferAttribute(S.ct, 3));
    g.setAttribute("aType", new THREE.Float32BufferAttribute(S.t, 1));
    g.setAttribute("color", new THREE.Float32BufferAttribute(S.c, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(S.uv, 2));
    geos.push(g);
}
function emitTotholz(P) {
    const geos = [];
    const bA = new THREE.Color(P.barkA),
        bB = new THREE.Color(P.barkB),
        innen = vegFarbe(0x6e604c),
        rand = vegFarbe(0x9a8a70);
    // DAS TOTHOLZ AM BILD (wuchs3): EIN Detail d aus dem Auge (LOD_AUGE, wie der Baum); der Stamm trägt im Kanon alle Ringe, die
    // Bahn am Bild (Fehler ≤ 1 Bildpunkt = Größe ÷ d) dünnt sie, die Röhre teilt sich, solange ihre Sehne über ½ px liegt, und
    // ein Stummel oder Schwamm bleibt, solange er einen Bildpunkt deckt (Karis 2021: Fehler < 1 px; vorher L0 10/7 Ringe,
    // L1 4/3 und ein Stummel: Sprung 4/7 px).
    const d = __baumBild(__lod);
    const amBild = (w, gr) => (w * d) / gr >= 1;
    const vok = { perp, vcross, vlen, vnorm, vsub, clamp, lerp, THREE };
    const rnd12 = (n) => {
        const a = [];
        for (let i = 0; i < n; i++) a.push(rnd());
        return a;
    };
    // DIE STUFE DES ZERFALLS aus den Jahren seit dem Fall und dem Klima (ZERFALL_GESETZ) — jede Zeile unten liest ihre Zeichen;
    // der rnd()-Strom zieht in jeder Stufe dieselben Zahlen (alle Stummel, alle Konsolen): derselbe Stamm altert, nie ein anderer.
    // Die Sämlinge ziehen aus ihrem eigenen Salz-Strom (samen-core `salzStrom`), der Strom des Stamms bleibt unberührt.
    const Z = zerfallZeichen(zerfallStufe(P.jahre, P.klimaT, zerfallHolz(P.holz))),
        sR = self.__samenCore.salzStrom(Math.floor(SEED), 0x7a5e),
        nSaem = Math.round(5 * Z.saemling);
    const zeige = (n, a) => Math.round(n * a - 1e-9);
    if (P.form === "jungwuchs") {
        // Der Jungwuchs der Brandfläche (A139, phyto-wald SUKZESSION.pionier): ein Horst aus 7 Sämlingen (`__saemling`, dasselbe
        // Gesetz wie der Sämling auf dem Ammenstamm) zu 1 m Endhöhe; die Welt skaliert ihn mit der Höhe der Pioniere im Jahr
        for (let i = 0; i < 7; i++) {
            const a = rnd() * 6.2831853,
                q = Math.sqrt(rnd()) * 0.55,
                hs = 0.6 + 0.4 * rnd(),
                dr = rnd() * 6.2831853;
            if (amBild(hs, 1.2)) __saemling(geos, [Math.cos(a) * q, 0, Math.sin(a) * q], hs, amBild(0.3 * hs, 1.2) ? 5 : 1, dr);
        }
        addMerged(geos, barkMat);
        return { height: 1 };
    }
    if (P.form === "stumpf") {
        // Der Stumpf: Wurzelanlauf mit Brettwurzel-Furchen (das Rinden-Gesetz, `_bphase`), Kappe gesägt oder gebrochen; weich
        // bröckelt die Kappe (die Höhe sinkt mit der Braunfäule)
        const h = P.hoehe * (1 - 0.4 * Z.weich),
            r = P.radius,
            Pt = Object.assign({}, P, { height: Math.max(h, 0.6), maxDepth: 1 }),
            gr = Math.max(h, 2 * r);
        const kopf = rnd12(12),
            schwamm = [];
        for (let i = 0; i < P.pilze; i++) schwamm.push([rnd() * 6.2831853, rrange(0.25, 0.8), rrange(0.6, 1.1)]);
        schwamm.length = zeige(schwamm.length, Z.schwamm);
        const M = 7;
        let rings = [];
        rings.push({ c: [0, -r * 0.5, 0], r: r * 0.55, sway: 0, depth: 0, fuss: true });
        for (let i = 0; i <= M; i++) {
            const f = i / M,
                y = h * f;
            rings.push({ c: [0, y, 0], r: r * (1 + P.flare * 0.85 * Math.exp(-y / (h * 0.45 + 0.05))), sway: 0, depth: 0 });
        }
        rings = __ringBahn(rings, gr / d);
        __rindenGesetz().buildTubeGesetz(vok, geos, rings, Pt, bA, bB, r, false, undefined, __roehreAmBild(r, d, gr));
        __holzEnde(geos, [0, h, 0], [0, 1, 0], r * 0.98, P, kopf, P.saege, innen, rand);
        for (const s of schwamm) if (amBild(r * 0.9 * s[2], gr)) __schwamm(geos, [Math.cos(s[0]) * r * 1.02, h * s[1], Math.sin(s[0]) * r * 1.02], [Math.cos(s[0]), 0, Math.sin(s[0])], r * 0.45 * s[2]);
        for (const g of geos) __holzZerfall(g, Z, P._bphase);
        // der Ammen-Stubben: die Sämlinge auf der Kappe (je Stufe dieselben Orte, ihre Zahl aus der Klasse; am Bild jeder, der einen Bildpunkt deckt, drei Etagen, solange ihr Abstand ihn deckt)
        for (let i = 0; i < 5; i++) {
            const a = sR() * 6.2831853,
                ds = Math.sqrt(sR()) * r * 0.7,
                hs = (0.12 + 0.35 * sR()) * (0.4 + 0.6 * Z.saemling),
                dr = sR() * 6.2831853;
            if (i < nSaem && amBild(hs, gr)) __saemling(geos, [Math.cos(a) * ds, h, Math.sin(a) * ds], hs, amBild(0.3 * hs, gr) ? 3 : 1, dr);
        }
        addMerged(geos, barkMat);
        // Die Wurzeln laufen aus dem Fuß in den Boden — das Wurzel-Gesetz des Baums (emitRoots), gemessen an der
        // Höhe des Baums, der hier stand.
        const Pw = Object.assign({}, P, { height: r * 10, _trunkR: r, roots: P.roots, barkA: P.barkA, barkB: P.barkB });
        const wurzeln = emitRoots(Pw, d);
        if (wurzeln && wurzeln.geometry) __holzZerfall(wurzeln.geometry, Z, P._bphase, true); // die Wurzeln zerfallen mit dem Stumpf, ihr Moos folgt der Lage
        return { height: h };
    }
    // Der liegende Stamm: leicht gebogen, verjüngt, Wurzelende mit Anlauf; frisch liegt er auf seinen Stummeln (Klasse 1), mit
    // der Klasse sinkt er in den Grund (das Individuum trägt seine Senke `senke`, die Klasse 5 sinkt um 0,15 r tiefer)
    const Lg = P.laenge,
        r = P.radius,
        Pt = Object.assign({}, P, { height: Lg, maxDepth: 1 }),
        gr = Math.max(Lg, 2 * r);
    const bogen = rrange(-0.35, 0.35),
        senke = rrange(0.15, 0.32) * (0.35 + 0.65 * Z.senke) + 0.15 * Z.senke,
        kopfA = rnd12(12),
        kopfB = rnd12(12),
        st = [],
        schwamm = [];
    for (let i = 0; i < P.stummel; i++) st.push([rrange(0.2, 0.85), rrange(-1.2, 1.2), rrange(0.25, 0.7), rrange(0.18, 0.32)]);
    for (let i = 0; i < P.pilze; i++) schwamm.push([rrange(0.15, 0.85), rnd() < 0.5 ? -1 : 1, rrange(0.6, 1.1)]);
    st.length = zeige(st.length, Z.stummel);
    schwamm.length = zeige(schwamm.length, Z.schwamm);
    const M = 10;
    let rings = [];
    const axis = (f) => [(f - 0.5) * Lg, r * (1 - senke) - Math.sin(Math.PI * f) * r * 0.12, Math.sin(Math.PI * f) * bogen * Lg * 0.08];
    for (let i = 0; i <= M; i++) {
        const f = i / M;
        rings.push({ c: axis(f), r: r * lerp(1.18, 0.74, f) * (f < 0.08 ? 1.12 : 1), sway: 0, depth: 0 });
    }
    rings = __ringBahn(rings, gr / d);
    __rindenGesetz().buildTubeGesetz(vok, geos, rings, Pt, bA, bB, r, true, 1, __roehreAmBild(r, d, gr));
    const dA = vnorm(vsub(axis(0), axis(0.05))),
        dB = vnorm(vsub(axis(1), axis(0.95)));
    __holzEnde(geos, axis(0), dA, r * 1.3, P, kopfA, false, innen, rand);
    __holzEnde(geos, axis(1), dB, r * 0.73, P, kopfB, false, innen, rand);
    // Aststummel: jeder, der einen Bildpunkt deckt
    for (let k = 0; k < st.length; k++) {
        const s = st[k],
            c = axis(s[0]),
            rr = r * lerp(1.18, 0.74, s[0]),
            out = vnorm([0, Math.cos(s[1]), Math.sin(s[1])]),
            len = r * 2.2 * s[2] + 0.1,
            sr = rr * s[3];
        if (!amBild(2 * sr, gr)) continue;
        const sRings = [];
        for (let i = 0; i <= 3; i++) {
            const f = i / 3;
            sRings.push({ c: vadd(c, vscl(out, rr * 0.7 + len * f)), r: sr * (1 - f * 0.55), sway: 0, depth: 1 });
        }
        __rindenGesetz().buildTubeGesetz(vok, geos, sRings, Pt, bA, bB, r, true, 0.85, __roehreAmBild(sr, d, gr));
        __holzEnde(geos, sRings[3].c, out, sr * 0.45, P, kopfA, false, innen, rand);
    }
    for (const s of schwamm) {
        const c = axis(s[0]),
            rr = r * lerp(1.18, 0.74, s[0]);
        if (!amBild(rr * s[2], gr)) continue;
        __schwamm(geos, vadd(c, [0, -rr * 0.15, s[1] * rr * 0.98]), [0, 0, s[1]], rr * 0.5 * s[2]);
    }
    for (const g of geos) __holzZerfall(g, Z, P._bphase);
    // weich sackt der Stamm (Klasse 4–5 „oval“): die Höhe über dem Grund schrumpft bis auf 0,78
    const oval = 1 - 0.22 * Z.weich;
    if (oval < 1)
        for (const g of geos) {
            const p = g.attributes.position;
            for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * oval);
            g.computeVertexNormals();
        }
    // der Ammenstamm: die Sämlinge auf dem Rücken (je Stufe dieselben Orte, ihre Zahl aus der Klasse; am Bild jeder, der einen Bildpunkt deckt, drei Etagen, solange ihr Abstand ihn deckt)
    for (let i = 0; i < 5; i++) {
        const f = 0.15 + 0.7 * sR(),
            q = (sR() - 0.5) * 0.8,
            hs = (0.12 + 0.35 * sR()) * (0.4 + 0.6 * Z.saemling),
            dr = sR() * 6.2831853;
        if (i >= nSaem || !amBild(hs, gr)) continue;
        const c = axis(f),
            rr = r * lerp(1.18, 0.74, f);
        __saemling(geos, [c[0], (c[1] + rr * Math.sqrt(1 - q * q)) * oval, c[2] + q * rr], hs, amBild(0.3 * hs, gr) ? 3 : 1, dr);
    }
    addMerged(geos, barkMat);
    return { height: r * 2 };
}

// DIE KORALLE (Riff im Bild): die ACROPORA wächst aus ihren Spitzen — je Knoten (`glied`) neigt sich die Spitze zum Licht
// (nach oben) und teilt sich mit der Chance `teilung`, aber nur, wenn die neue Spitze von jeder anderen `abstand` hält (der
// Raum der Polypen: die Äste wachsen nie ineinander — das Gesetz des Raums im akkretiven Wuchs, Kaandorp 1994); sie wächst, bis
// der Ast den Radius der Kolonie erreicht. Die Spitze ist hell (die jungen Axial-Koralliten), der Stamm braun. Die PORITES ist
// eine gewölbte Kuppel mit `buckel` Wölbungen. Alle Würfe vor der Tessellierung (L0 und L1 sind dieselbe Kolonie); sie wiegt nie.
// DIE FLECKEN DES GEWEBES: die Dichte der Zooxanthellen schwankt über die Kolonie (helle und dunkle Flecken von Zentimetern
// bis Dezimetern) — drei Wellen zufälliger Richtung und Länge (24–70 cm), je Punkt der Fläche ein Wert in [−1, 1]
function __korallFleck() {
    const w = [];
    for (let k = 0; k < 3; k++) w.push([rrange(-1, 1), rrange(-1, 1), rrange(-1, 1), rrange(9, 26), rnd() * 6.2831853]);
    return (p) => w.reduce((s, q) => s + Math.sin((p[0] * q[0] + p[1] * q[1] + p[2] * q[2]) * q[3] + q[4]), 0) / 3;
}
function emitKoralle(P) {
    const S = __bandSammler();
    const L0 = __lod === 0;
    const braun = vegFarbe(P.farbe),
        hell = vegFarbe(P.spitze),
        rand = P.cp != null ? vegFarbe(P.cp) : vegFarbe(P.spitze); // die wachsenden Teile: die CP der Morphe (Spitze, Rand, Knolle)
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, envMapIntensity: 0.4 });
    if (P.form === "kuppel") {
        const R = P.radius,
            H = P.hoehe * R,
            B = [];
        for (let k = 0; k < P.buckel; k++) {
            const a = rnd() * 6.2831853,
                t = rrange(0.15, 1.2);
            B.push([Math.cos(a) * Math.sin(t), Math.cos(t), Math.sin(a) * Math.sin(t), rrange(0.08, 0.18)]);
        }
        // die Knollen (Porites lobata): kleine, steile Wölbungen über der Kuppel — der Wuchs steht an ihren Kuppen hell
        const Q = [];
        for (let k = 0; k < P.knollen; k++) {
            const a = rnd() * 6.2831853,
                t = rrange(0.1, 1.3);
            Q.push([Math.cos(a) * Math.sin(t), Math.cos(t), Math.sin(a) * Math.sin(t), rrange(0.035, 0.07)]);
        }
        const fleck = __korallFleck(),
            basis = vegFarbe(0x5e604a); // der Algen-Rasen auf totem Skelett (die Basis der Kuppel): graugrün
        const K = L0 ? 24 : 16,
            N = L0 ? 10 : 6,
            reihen = [];
        for (let i = 0; i <= N; i++) {
            const t = (i / N) * 1.5707963,
                pts = [];
            let col = null;
            // der Ring läuft von +x nach −z (wie `__rohr`): das Band (`__band`) wickelt dann gegen den Uhrzeiger von außen — die
            // Flächen zeigen nach außen (bis hier lief er nach +z: jede Fläche zeigte ins Innere, die Kuppel stand als dunkles Achteck)
            const cols = [];
            for (let j = 0; j <= K; j++) {
                const a = ((j % K) / K) * 6.2831853,
                    n = i === N ? [0, 1, 0] : [Math.cos(a) * Math.cos(t), Math.sin(t), -Math.sin(a) * Math.cos(t)];
                let w = 1,
                    kn = 0;
                for (const b of B) w += b[3] * Math.max(0, n[0] * b[0] + n[1] * b[1] + n[2] * b[2]) ** 3;
                for (const q of Q) kn += q[3] * Math.max(0, n[0] * q[0] + n[1] * q[1] + n[2] * q[2]) ** 24;
                w += kn;
                const p = [n[0] * R * w, n[1] * H * w - 0.04 * R, n[2] * R * w];
                pts.push(p);
                const c = braun.clone().lerp(hell, clamp(0.2 + 0.45 * (i / N) + 0.22 * fleck(p), 0, 1));
                if (P.cp != null) c.lerp(rand, clamp(9 * kn + 0.35 * (i / N) * (i / N), 0, 0.85));
                // der Fuß: die tote Basis der Kolonie trägt den Algen-Rasen (graugrün) — die Kante zum Sand
                if (i === 0) c.lerp(basis, 0.7);
                cols.push(c);
                if (i === N) break;
            }
            col = cols[0];
            reihen.push({ pts, col, cols, v: i / N, sway: 0 });
        }
        __band(S, reihen, [0, 0, 0], 1);
        __bandAdd(S, mat);
        return { height: H };
    }
    // DIE TAFEL und DIE WEICHKORALLE: der Stiel trägt die Scheibe. EIN Band läuft unter der Scheibe vom Stiel zum Rand (die Fläche
    // zeigt nach unten), über die Kante hinauf und oben vom Rand zur Mitte (nach oben) — die Ringe laufen von +x nach −z wie in
    // der Kuppel. Der Rand trägt seine Lappen (Tafel) bzw. Falten (Weichkoralle: der Rand wogt auf und ab), er hebt sich zur
    // Kante; die Tafel trägt oben ihre aufrechten Ästchen (L0).
    if (P.form === "tafel" || P.form === "weich") {
        const weich = P.form === "weich",
            fleck = __korallFleck(),
            R = P.radius,
            h0 = P.stiel,
            sR = weich ? P.stielR * R : P.stielR,
            dicke = weich ? P.dicke * R : P.dicke,
            K = L0 ? 24 : 10,
            NU = L0 ? 3 : 1,
            NT = L0 ? 5 : 2,
            ph = rnd() * 6.2831853,
            reihen = [];
        const rand = (a) => 1 + P.lappenA * Math.sin(P.lappen * a + ph) + 0.03 * Math.sin(2.3 * P.lappen * a + 2 * ph);
        const auf = (f, a) => P.hebung * R * f * f + (weich ? 0.5 * P.hebung * R * f * f * Math.sin(P.lappen * a + ph) : 0);
        const unten = weich ? hell.clone() : braun.clone().multiplyScalar(0.72);
        const ring = (rf, yf, colf) => {
            const pts = [],
                cols = [];
            for (let j = 0; j <= K; j++) {
                const a = ((j % K) / K) * 6.2831853,
                    r = rf(a),
                    p = [Math.cos(a) * r, yf(a), -Math.sin(a) * r];
                pts.push(p);
                cols.push(colf(p, a));
            }
            return { pts, col: cols[0], cols, sway: 0 };
        };
        for (let i = 0; i <= NU; i++) {
            const f = i / NU,
                r0 = sR / R;
            reihen.push(
                Object.assign(
                    ring(
                        (a) => R * rand(a) * lerp(r0, 1, f),
                        (a) => h0 - dicke * (1 - 0.6 * f) + auf(lerp(r0, 1, f), a),
                        (p) => unten.clone().lerp(braun, weich ? 0 : 0.2 * f).offsetHSL(0, 0, 0.03 * fleck(p))
                    ),
                    { v: 0.2 * f }
                )
            );
        }
        for (let i = 0; i <= NT; i++) {
            const f = 1 - i / NT;
            if (f === 0) {
                reihen.push({ pts: [[0, h0, 0]], col: braun.clone(), v: 1, sway: 0 });
                break;
            }
            reihen.push(
                Object.assign(
                    ring(
                        (a) => R * rand(a) * f,
                        (a) => h0 + auf(f, a),
                        (p) => braun.clone().lerp(weich ? hell : rand, clamp((weich ? 0.05 : 0.1) + (weich ? 0 : clamp((f - 0.82) / 0.18, 0, 1) * 0.8) + 0.25 * fleck(p), 0, 1))
                    ),
                    { v: 0.3 + 0.7 * (1 - f) }
                )
            );
        }
        __band(S, reihen, [0, 0, 0], 1);
        // der Stiel: Tafel kurz und kräftig (braun), Weichkoralle breit und glatt (cremeweiß), er läuft unter die Scheibe
        const sc = weich ? hell : braun.clone().multiplyScalar(0.8);
        __rohr(
            S,
            [
                [0, 0, 0],
                [0, h0 * 0.55, 0],
                [0, h0 - dicke * 0.5, 0],
            ],
            L0 ? 6 : 3,
            (f) => sR * (weich ? lerp(0.85, 1, f) : lerp(1.4, 1, f)),
            () => sc,
            () => 0,
            1
        );
        // die Ästchen der Tafel: kurze aufrechte Zweige über der Platte (die Axial-Koralliten der Spitzen hell)
        if (!weich && L0)
            for (let k = 0; k < P.zweige; k++) {
                const a = rnd() * 6.2831853,
                    f = Math.sqrt(rnd()) * 0.9,
                    r = R * rand(a) * f,
                    y = h0 + auf(f, a),
                    l = rrange(0.02, 0.05),
                    x = Math.cos(a) * r,
                    z = -Math.sin(a) * r;
                __rohr(
                    S,
                    [
                        [x, y - 0.005, z],
                        [x + rrange(-0.006, 0.006), y + l, z + rrange(-0.006, 0.006)],
                    ],
                    3,
                    () => 0.006,
                    (t) => braun.clone().lerp(rand, 0.3 + 0.6 * t),
                    () => 0,
                    1
                );
            }
        __bandAdd(S, mat);
        return { height: h0 + P.hebung * R * (weich ? 1.5 : 1) };
    }
    // DER SCHUTT: die Bruchstücke toter Äste liegen auf dem Fleck (je eins ein gebogenes Rohr, manches mit seinem Seitenast);
    // das tote Skelett grauweiß, der Algen-Rasen auf ihm in Flecken braungrün
    if (P.form === "schutt") {
        const fleck = __korallFleck(),
            n = L0 ? P.stuecke : Math.ceil(P.stuecke / 2);
        for (let k = 0; k < n; k++) {
            const a = rnd() * 6.2831853,
                rr = Math.sqrt(rnd()) * P.radius,
                b = rnd() * 6.2831853,
                l = rrange(0.06, 0.2),
                r = rrange(0.007, 0.014),
                c = [Math.cos(a) * rr, r, Math.sin(a) * rr],
                d = [Math.cos(b) * l * 0.5, 0, Math.sin(b) * l * 0.5],
                knick = [rrange(-0.25, 0.25) * l, rrange(0, 0.4) * r, rrange(-0.25, 0.25) * l],
                pts = L0 ? [vsub(c, d), vadd(c, knick), vadd(c, d)] : [vsub(c, d), vadd(c, d)];
            const colf = (f) => {
                const p = f < 0.5 ? pts[0] : pts[pts.length - 1];
                return braun.clone().lerp(hell, clamp(0.5 + 0.7 * fleck(p), 0, 1));
            };
            __rohr(S, pts, L0 ? 4 : 3, () => r, colf, () => 0, 1);
            if (L0 && rnd() < 0.4) {
                const m = vadd(c, vscl(knick, 0.5)),
                    e = rrange(0.3, 0.6) * l,
                    s = b + (rnd() < 0.5 ? 1 : -1) * rrange(0.5, 1.1);
                __rohr(S, [m, [m[0] + Math.cos(s) * e, m[1] + rrange(0, 0.5) * r, m[2] + Math.sin(s) * e]], 3, () => r * 0.75, colf, () => 0, 1);
            }
        }
        __bandAdd(S, mat);
        return { height: 0.03 };
    }
    // DIE ACROPORA: Spitzen wachsen Knoten um Knoten; jede trägt ihre Polylinie
    const R = P.radius,
        Hmax = P.hoehe * R,
        aeste = [],
        aktiv = [];
    for (let k = 0; k < P.aeste; k++) {
        const a = (k / P.aeste) * 6.2831853 + rrange(-0.3, 0.3),
            t = rrange(0.45, 0.95);
        const ast = { pts: [[0, 0, 0]], d: [Math.cos(a) * Math.sin(t), Math.cos(t), Math.sin(a) * Math.sin(t)], tiefe: 0 };
        aeste.push(ast);
        aktiv.push(ast);
    }
    const spitze = (ast) => ast.pts[ast.pts.length - 1];
    for (let schritt = 0; schritt < 80 && aktiv.length; schritt++) {
        for (let q = aktiv.length - 1; q >= 0; q--) {
            const ast = aktiv[q],
                p = spitze(ast);
            ast.d = vnorm(vadd(ast.d, [rrange(-0.12, 0.12), 0.1, rrange(-0.12, 0.12)]));
            const n = vadd(p, vscl(ast.d, P.glied));
            if (Math.hypot(n[0], n[2]) > R || n[1] > Hmax) {
                aktiv.splice(q, 1);
                continue;
            }
            ast.pts.push(n);
            if (rnd() < P.teilung) {
                const achse = perp(ast.d),
                    dd = vnorm(vrot(ast.d, vrot(achse, ast.d, rnd() * 6.2831853), rrange(0.4, 0.7))),
                    np = vadd(n, vscl(dd, P.glied));
                let frei = true;
                for (const o of aeste) {
                    const s = spitze(o);
                    if (o !== ast && Math.hypot(s[0] - np[0], s[1] - np[1], s[2] - np[2]) < P.abstand) frei = false;
                }
                if (frei) {
                    const kind = { pts: [n, np], d: dd, tiefe: ast.tiefe + 1 };
                    aeste.push(kind);
                    aktiv.push(kind);
                }
            }
        }
    }
    // die Röhren: L0 fünfseitig über jeden Knoten, L1 dreiseitig über jeden zweiten; der Ast verjüngt sich zur Spitze nie unter astR
    for (const ast of aeste) {
        const pts = L0 ? ast.pts : ast.pts.filter((_, i) => i % 2 === 0 || i === ast.pts.length - 1);
        if (pts.length < 2) continue;
        const r0 = P.astR * (1.6 - Math.min(0.5, 0.1 * ast.tiefe));
        __rohr(
            S,
            pts,
            L0 ? 5 : 3,
            (f) => lerp(r0, P.astR, f),
            (f) => braun.clone().lerp(rand, clamp((f - 0.7) / 0.3, 0, 1)),
            () => 0,
            1
        );
    }
    __bandAdd(S, mat);
    return { height: Hmax };
}

// DIE GESTALT-TAFEL DES WALDBODENS: kind → Emitter. buildInstance UND das Labor (`build`) lesen dieselbe Tafel.
var WALDBODEN_EMIT = { fern: emitFern, reed: emitSchilf, brush: emitGestruepp, deadwood: emitTotholz, coral: emitKoralle };

// Das Totholz eines stehenden Baums (P.tot): die Krone ist gebrochen (der Stamm endet in der Bruch-Höhe in einem
// Splitterkranz), das Feinreisig ist abgefallen, kein Laub. Läuft NACH dem Wuchs — das Skelett und der rnd()-Strom
// sind die eines lebenden Baums derselben Art (FIX v35), die Stufen schneiden dasselbe Individuum.
function __totholzSchnitt(nodes, P, seed) {
    // DER SCHNITT TRÄGT SEINE VEKTOR-HELFER SELBST (Integration K20 × K16): er läuft auch im Haupt-Thread — der gefühlte
    // Baum (`skelettDerGestalt` ← `_baumGestaltTeile` ← `_populateBlockerAABBs` ← `spawnArchitecture`) —, wo keine Shell
    // (phytogenesis.js) die Vektor-Globalen stellt: jeder baum_totholz warf dort „vlen is not defined" (gate:brennglas-takt,
    // gate:phyto-core „Skelett im Haupt-Thread"). Dieselbe Mathematik wie die Shell (so wächst auch phyto-core
    // `growSkeleton`) — im Worker bit-gleich.
    const lerp = (a, b, t) => a + (b - a) * t,
        clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
        vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
        vadd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
        vscl = (a, s) => [a[0] * s, a[1] * s, a[2] * s],
        vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
        vlen = (a) => Math.hypot(a[0], a[1], a[2]),
        vnorm = (a) => {
            const l = vlen(a) || 1e-9;
            return [a[0] / l, a[1] / l, a[2] / l];
        },
        vlerp = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    const hB = nodes.height * P.totBruch,
        rMin = (nodes.trunkR || 0.1) * 0.16,
        totZ = samenKern().samenOrt.totholz,
        hsh = (k, n) => totZ(Math.floor(seed), k, n);
    const laeufe = new Map();
    for (const sg of nodes.segs) {
        if (Math.max(sg.r0, sg.r1) < rMin) continue;
        const k = sg.runId != null ? sg.runId : -1;
        if (!laeufe.has(k)) laeufe.set(k, []);
        laeufe.get(k).push(sg);
    }
    const reihe = [...laeufe.entries()].sort((x, y) => x[1][0].depth - y[1][0].depth);
    // der Ast-Rest P.totAst (0..1, ohne Prägung 1): der Brand-Stamm verliert seine Äste — Thomas et al. 1979 (USDA Handb. 553,
    // Zerfalls-Klassen): ab Klasse 3 (≈ 5–10 a) „few limbs, no fine branches“; der liegende Stamm ist der Schaft allein
    const astRest = P.totAst == null ? 1 : P.totAst;
    // der Schaft ist die Kette der Leit-Läufe ab der Wurzel (dieselbe Regel wie phyto-core `istStamm`): unter einem Ast-Rest < 1
    // bleibt er ganz und gerade wie der Lauf 0 — nur die Seiten-Äste fallen
    const M = nodes.runMeta || {},
        stammMemo = new Map();
    const istSchaft = (k) => {
        if (stammMemo.has(k)) return stammMemo.get(k);
        const m = M[k];
        stammMemo.set(k, false);
        const v = !m || m.parentRun < 0 || (m.isLead && istSchaft(m.parentRun));
        stammMemo.set(k, v);
        return v;
    };
    const out = [],
        brueche = [];
    const haengt = (p) => {
        for (const q of out) {
            const d = vsub(q.p1, q.p0),
                L2 = Math.max(1e-9, vdot(d, d)),
                t = clamp(vdot(vsub(p, q.p0), d) / L2, 0, 1),
                c = vadd(q.p0, vscl(d, t));
            if (vlen(vsub(p, c)) <= Math.max(q.r0, q.r1) * 1.6 + 0.03) return true;
        }
        return false;
    };
    for (const [k, lauf] of reihe) {
        const tief = astRest < 1 && istSchaft(k) ? 0 : lauf[0].depth;
        if (tief > 0 && (!(astRest > 0) || !haengt(lauf[0].p0))) continue;
        let gesamt = 0;
        for (const sg of lauf) gesamt += vlen(vsub(sg.p1, sg.p0));
        const h = tief === 0 ? hB : hB * (0.72 + 0.6 * hsh(k, 1));
        const lMax = tief === 0 ? Infinity : gesamt * astRest * (tief >= 2 ? 0.25 + 0.55 * hsh(k, 2) : 0.55 + 0.45 * hsh(k, 2));
        let weg = 0;
        for (const sg of lauf) {
            if (sg.p0[1] >= h) break;
            const len = vlen(vsub(sg.p1, sg.p0));
            const tH = sg.p1[1] > h ? (h - sg.p0[1]) / Math.max(1e-6, sg.p1[1] - sg.p0[1]) : 1;
            const tL = weg + len > lMax ? (lMax - weg) / Math.max(1e-6, len) : 1;
            const t = Math.min(tH, tL);
            if (t < 1) {
                if (t <= 0.02) break;
                const c = Object.assign({}, sg, { p1: vlerp(sg.p0, sg.p1, t), r1: lerp(sg.r0, sg.r1, t) });
                out.push(c);
                brueche.push({ p: c.p1, d: vnorm(vsub(sg.p1, sg.p0)), r: c.r1 });
                break;
            }
            out.push(sg);
            weg += len;
        }
    }
    nodes.segs = out;
    nodes.leaves = [];
    nodes.brueche = brueche;
}
// Die Borke des Totholzes: vergraut, in Platten abgeblättert (blankes Holz darunter), dazu einzelne lose
// Rinden-Schuppen, die vom Stamm abstehen (eigener Hash-Strom — der rnd()-Strom bleibt der des Baums).
function __totholzRinde(barkGeos, nodes, P) {
    // der stehende Stamm altert nach demselben Gesetz (ZERFALL_GESETZ): seine Jahre seit dem Tod gleichverteilt bis zum Mittel
    // seines Falls (Storaunet & Rolstad 2002: 22 a), aus dem eigenen Salz-Strom — der Strom des Baums bleibt unberührt
    const Z = zerfallZeichen(zerfallStufe(self.__samenCore.salzStrom(Math.floor(SEED), 0x7a5f)() * ZERFALL_GESETZ.stehendJahre, P.klimaT, "buche"));
    for (const g of barkGeos) __holzZerfall(g, Z, P._bphase || 0);
    // die Schuppen der Borke trägt auch die L1 (w28-nadel-stufe): sie stehen vom Stamm ab und sind ein Teil seines Umrisses
    if (__lod > 1) return;
    const hr = mulberry32(((Math.floor(SEED) ^ 0x7a11) + 3) >>> 0),
        stamm = nodes.segs.filter((s) => s.depth === 0);
    if (!stamm.length) return;
    const S = __bandSammler(),
        aussen = vegFarbe(P.barkA),
        innen = vegFarbe(0x9a8a72);
    for (let k = 0; k < 14; k++) {
        const s = stamm[Math.floor(hr() * stamm.length)],
            f = hr(),
            c = vlerp(s.p0, s.p1, f),
            r = lerp(s.r0, s.r1, f),
            d = vnorm(vsub(s.p1, s.p0)),
            a = hr() * 6.2831853,
            u = perp(d),
            v = vnorm(vcross(d, u)),
            out = vnorm(vadd(vscl(u, Math.cos(a)), vscl(v, Math.sin(a)))),
            side = vnorm(vcross(d, out)),
            w = r * (0.5 + hr() * 0.6),
            hgt = r * (1.2 + hr() * 1.6),
            reihen = [];
        for (let q = 0; q <= 3; q++) {
            const t = q / 3,
                lift = r * 0.06 + t * t * r * 0.35,
                m = vadd(vadd(c, vscl(out, r * 1.02 + lift)), vscl(d, hgt * (t - 0.5)));
            reihen.push({
                pts: [vsub(m, vscl(side, w * 0.5)), m, vadd(m, vscl(side, w * 0.5))],
                col: aussen.clone().lerp(innen, t * 0.4),
                v: t,
                sway: 0,
            });
        }
        __band(S, reihen, c, 0);
    }
    if (S.n) {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(S.p, 3));
        g.setIndex(S.i);
        g.computeVertexNormals();
        g.setAttribute("aWind", new THREE.Float32BufferAttribute(S.w, 3));
        g.setAttribute("aCenter", new THREE.Float32BufferAttribute(S.ct, 3));
        g.setAttribute("aType", new THREE.Float32BufferAttribute(S.t, 1));
        g.setAttribute("color", new THREE.Float32BufferAttribute(S.c, 3));
        g.setAttribute("uv", new THREE.Float32BufferAttribute(S.uv, 2));
        barkGeos.push(g);
    }
}

function ridged(p, oct, off) {
    let f = 1,
        a = 0.5,
        s = 0,
        nrm = 0;
    for (let i = 0; i < oct; i++) {
        const v = 1 - Math.abs(simplex3(p[0] * f + off, p[1] * f + off * 1.7, p[2] * f + off * 2.3));
        s += a * v * v;
        nrm += a;
        a *= 0.5;
        f *= 2.0;
    }
    return s / nrm;
}

// DER FELS-STOFF DER GESTALTEN (K17): das EINE Gesetz des Felsens (gelaende-core `felsNetz` — Bänke nach Höhe und
// Einfallen, Korn, die Verwitterungsrinde an konvexen Kanten aus der Krümmung, Mulden dunkel, Flechte und Moos) färbt
// jedes Fels-Netz der Foundry; Welt-Boden und Gelände-Studio lesen dasselbe Gesetz. Die Töne der Gestalt (rockA · rockB ·
// rockC) sind sRGB-Absichten (FARB-GESETZ), ihr linearer Wert ist Grundton, dunkle Lage und helle Bank — bis K17 lasen
// sie sich roh (Felszacken Y 0,50, die Natur ≤ 0,30).
function felsStoffNetz(P, g) {
    const GK = typeof self !== "undefined" ? self.__gelaendeCore : null;
    if (!GK || typeof GK.felsNetz !== "function" || typeof GK.felsBasis !== "function")
        throw new Error("foundry-core: gelaende-core felsNetz fehlt (Kern-Pflicht, cores.manifest.json)");
    const B = GK.felsBasis(vegFarbe(P.rockA).toArray(), vegFarbe(P.rockB).toArray(), vegFarbe(P.rockC).toArray());
    if (!g.attributes.normal) g.computeVertexNormals();
    const pos = g.attributes.position,
        nor = g.attributes.normal,
        n = pos.count;
    const C = new Float32Array(n * 3);
    GK.felsNetz(B, pos.array, nor.array, g.index ? g.index.array : null, n, { himmel: 1, feucht: 0.3 }, C);
    g.setAttribute("color", new THREE.BufferAttribute(C, 3));
    return g;
}

function buildBoulder(P) {
    // DER GETEILTE SAMEN: die Fels-GESTALT lebt in phyto-core.js (buildBoulderGeometry) — dieselbe EINE Quelle, die
    // AnazhRealm liest; detail+1, weil phyto-core intern (detail-1) rechnet. Der STOFF ist das Fels-Gesetz
    // (`felsStoffNetz`). Ohne den Samen bricht der Bau laut (bis K17 baute ein Inline-Zwilling Gestalt und Farbe nach).
    var __core = typeof self !== "undefined" && self.__phytoCore;
    if (!__core || typeof __core.buildBoulderGeometry !== "function")
        throw new Error("foundry-core: phyto-core buildBoulderGeometry fehlt (Kern-Pflicht)");
    var __d = Math.max(1, (P.detail || 6) - 3 - __lod * 2);
    var __g = __core.buildBoulderGeometry(
        THREE,
        simplex3,
        {
            elong: P.elong,
            sph: P.sph,
            round: P.round,
            rough: P.rough,
            strat: P.strat,
            seed: P.seed,
            detail: __d + 1,
            size: P.size,
            withColor: false,
        },
        rnd
    );
    if (!__g) throw new Error("foundry-core: buildBoulderGeometry lieferte kein Netz");
    return felsStoffNetz(P, __g);
}

function clipPolygon(poly, a, b) {
    const out = [];
    const nx = b[0] - a[0],
        nz = b[1] - a[1],
        mx = (a[0] + b[0]) / 2,
        mz = (a[1] + b[1]) / 2;
    const side = (pt) => (pt[0] - mx) * nx + (pt[1] - mz) * nz;
    for (let i = 0; i < poly.length; i++) {
        const cur = poly[i],
            prv = poly[(i + poly.length - 1) % poly.length];
        const sc = side(cur),
            sp = side(prv);
        if (sc < 0) {
            if (sp >= 0) {
                const t = sp / (sp - sc);
                out.push([prv[0] + (cur[0] - prv[0]) * t, prv[1] + (cur[1] - prv[1]) * t]);
            }
            out.push(cur);
        } else if (sp < 0) {
            const t = sp / (sp - sc);
            out.push([prv[0] + (cur[0] - prv[0]) * t, prv[1] + (cur[1] - prv[1]) * t]);
        }
    }
    return out;
}

function emitColumns(P) {
    const cellMul = P.amtMul || 1,
        ncells = Math.max(8, Math.round(P.cells * cellMul)),
        R = P.fieldR * Math.sqrt(cellMul),
        geos = []; // amtMul: ANZAHL skaliert, Durchmesser konstant (R~sqrt -> sp invariant)
    const BB = R * 1.5,
        boxP = [
            [-BB, -BB],
            [BB, -BB],
            [BB, BB],
            [-BB, BB],
        ],
        Rk = R * 0.82; // ganze Zellen, Rand folgt Zellkanten (Wabe)
    let seeds = [];
    const sp = (R / Math.sqrt(ncells)) * 1.95,
        dyh = sp * 0.866;
    let row = 0;
    for (let y = -R - sp; y <= R + sp; y += dyh) {
        const xo = (row & 1) * sp * 0.5;
        for (let x = -R - sp; x <= R + sp; x += sp) {
            const px = x + xo + (rnd() - 0.5) * sp * 0.1,
                pz = y + (rnd() - 0.5) * sp * 0.1;
            if (px * px + pz * pz <= R * R) seeds.push([px, pz]);
        }
        row++;
    }
    const N = seeds.length;
    for (let it = 0; it < 1; it++) {
        // 1 Lloyd -> saubere Sechsecke
        const cells = seeds.map(() => null);
        for (let i = 0; i < N; i++) {
            let poly = boxP.map((q) => q.slice());
            for (let j = 0; j < N; j++) {
                if (j === i) continue;
                poly = clipPolygon(poly, seeds[i], seeds[j]);
                if (poly.length < 3) break;
            }
            cells[i] = poly;
        }
        seeds = cells.map((poly, i) => {
            if (!poly || poly.length < 3) return seeds[i];
            let cx = 0,
                cz = 0;
            for (const q of poly) {
                cx += q[0];
                cz += q[1];
            }
            return [cx / poly.length, cz / poly.length];
        });
    }
    for (let i = 0; i < N; i++) {
        if (seeds[i][0] * seeds[i][0] + seeds[i][1] * seeds[i][1] > Rk * Rk) continue; // nur innere Zellen -> Zellkanten-Rand
        let poly = boxP.map((q) => q.slice());
        for (let j = 0; j < N; j++) {
            if (j === i) continue;
            poly = clipPolygon(poly, seeds[i], seeds[j]);
            if (poly.length < 3) break;
        }
        if (poly.length < 3) continue;
        let cx = 0,
            cz = 0;
        for (const q of poly) {
            cx += q[0];
            cz += q[1];
        }
        cx /= poly.length;
        cz /= poly.length;
        const dC = Math.hypot(cx, cz) / R,
            hF = clamp(0.82 + 0.3 * fbm2(cx * 0.55 + 5, cz * 0.55), 0.55, 1.0),
            broken = rnd() < 0.12 ? rrange(0.45, 0.7) : 1.0,
            h = P.colH * (1 - dC * 0.16) * hF * broken * rrange(0.95, 1.05),
            M = poly.length;
        const positions = [],
            idx = [];
        let vb = 0;
        const topY = poly.map(() => h + (rnd() - 0.5) * P.colH * 0.06);
        for (let s = 0; s < M; s++) {
            const q0 = poly[s],
                q1 = poly[(s + 1) % M],
                t0 = topY[s],
                t1 = topY[(s + 1) % M];
            const b0 = [q0[0], 0, q0[1]],
                b1 = [q1[0], 0, q1[1]],
                u0 = [q0[0], t0, q0[1]],
                u1 = [q1[0], t1, q1[1]];
            positions.push(b0[0], b0[1], b0[2], b1[0], b1[1], b1[2], u1[0], u1[1], u1[2], u0[0], u0[1], u0[2]);
            idx.push(vb, vb + 1, vb + 2, vb, vb + 2, vb + 3);
            vb += 4;
        }
        const capStart = vb;
        // DER KOPF DER SÄULE trägt die Rundung (huelle10, die Zeile `round` des Felses): gegen die Ableitung des Rezepts (`P.basis`)
        // wölbt ein gerundeter Fels den Kopf um 0,3 Zellabstände je Einheit (die Verwitterung der Kante, „ball-and-socket“), ein
        // eckiger senkt ihn zur Schüssel — ohne Zug steht der Kopf wie bis hier
        const kopf = P.basis ? sp * 0.3 * (P.round - P.basis.round) : 0;
        positions.push(cx, h + P.colH * 0.03 + kopf, cz);
        vb++;
        for (let s = 0; s < M; s++) {
            const q = poly[s];
            positions.push(q[0], topY[s], q[1]);
            vb++;
        }
        for (let s = 0; s < M; s++) idx.push(capStart, capStart + 1 + s, capStart + 1 + ((s + 1) % M));
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        g.setIndex(idx);
        g.computeVertexNormals();
        geos.push(g);
    }
    let merged = null;
    try {
        merged = __phytoCore.geoVerschmelzen(geos);
    } catch (e) {}
    if (merged) {
        felsStoffNetz(P, merged); // der Stoff der Säulen ist das Fels-Gesetz (K17)
        const mat = new THREE.MeshStandardMaterial({
            vertexColors: true,
            roughness: P.matRough,
            metalness: 0.04,
            flatShading: true,
            envMapIntensity: 0.5,
            side: THREE.DoubleSide,
        });
        const m = new THREE.Mesh(merged, mat);
        if (P.tilt) m.rotation.z = P.tilt;
        subject.add(m);
    }
    return { bbox: true };
}

function emitScree(P) {
    const _cm = P.amtMul || 1,
        spread = Math.sqrt(_cm),
        fR = P.fieldR * spread,
        heapH = fR * 0.55; // amtMul: ANZAHL Schutt skaliert, Flaeche ~sqrt -> Einzelstein konstant
    for (let i = 0, _NC = Math.round(P.count * _cm * (__lod === 0 ? 0.6 : __lod === 1 ? 0.4 : 0.22)); i < _NC; i++) {
        const a = rnd() * 6.28,
            rr = Math.pow(rnd(), 0.5) * fR;
        const sz = lerp(P.size * 0.5, P.size * 0.16, Math.pow(rr / fR, 0.7)) * rrange(0.8, 1.2); // gross unten/aussen, Einzelgroesse unabh. von amtMul
        const y = (1 - rr / fR) * heapH * rrange(0.7, 1.0); // Kegel (Schuettwinkel)
        const sub = {
            size: sz,
            detail: 3,
            sph: P.sph,
            elong: P.elong,
            round: P.round,
            rough: P.rough,
            strat: P.strat * 0.4,
            rockA: P.rockA,
            rockB: P.rockB,
            rockC: P.rockC,
            speckle: P.speckle,
            seed: P.seed + i * 3.13,
        };
        const geo = buildBoulder(sub);
        const mat = new THREE.MeshStandardMaterial({
            vertexColors: true,
            roughness: P.matRough,
            metalness: 0.02,
            flatShading: P.round < 0.5,
            envMapIntensity: 0.5,
        });
        const m = new THREE.Mesh(geo, mat);
        m.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr);
        m.rotation.set(rnd() * 6.28, rnd() * 6.28, rnd() * 6.28);
        subject.add(m);
    }
    return { bbox: true };
}

function pushCrystal(geos, base, dir, len, rad, cB, cT, termFrac = 0.3) {
    // DER GETEILTE SAMEN: das Kristall-Prisma lebt in phyto-core.js (buildCrystalPointGeometry) —
    // dieselbe EINE Quelle, die AnazhRealm liest. Das kanonische y-aufrechte Prisma (bottomCap:false
    // = Vorlage-treu, kein Boden-Deckel) wird von y-up nach `dir` orientiert (Quaternion) + so
    // verschoben, dass der Fuss bei `base` liegt (Apex bei base+len·dir). Prisma-FORM (Länge/Schulter
    // shF=0.70/Radius/Facetten/Farbe Fuss→Spitze) ist identisch zur Vorlage; nur die azimutale
    // Facetten-Ausrichtung um die Achse folgt dem Quaternion statt perp(d) — ein 6-zähliger Spin
    // um die Eigenachse = derselbe Kristall (jeder ist ohnehin zufällig gedreht). cB/cT sind
    // [r,g,b] 0..1 → hex. Fallback → Inline.
    const _core = typeof self !== "undefined" && self.__phytoCore;
    if (_core && typeof _core.buildCrystalPointGeometry === "function") {
        const _hx = (c) => (Math.round(c[0] * 255) << 16) | (Math.round(c[1] * 255) << 8) | Math.round(c[2] * 255);
        const geo = _core.buildCrystalPointGeometry(THREE, {
            facets: 6,
            rX: rad,
            rZ: rad,
            length: len,
            termFrac: termFrac,
            shoulderScale: 0.9,
            angleOffset: 0.26,
            bottomCap: false,
            withColor: true,
            colBase: _hx(cB),
            colTip: _hx(cT),
        });
        if (geo) {
            const _d = new THREE.Vector3(dir[0], dir[1], dir[2]).normalize();
            // r128-BufferGeometry hat KEIN applyQuaternion (nur applyMatrix4) — die Rotation als
            // Matrix4 anwenden (sonst TypeError -> 0 Kristall-Geometrie, im Portal UND im Foundry).
            geo.applyMatrix4(
                new THREE.Matrix4().makeRotationFromQuaternion(
                    new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), _d)
                )
            );
            geo.translate(base[0] + _d.x * len * 0.5, base[1] + _d.y * len * 0.5, base[2] + _d.z * len * 0.5);
            geos.push(geo);
            return;
        }
    }
    const d = vnorm(dir),
        u = perp(d),
        v = vnorm(vcross(d, u)),
        M = 6,
        shF = 1 - termFrac;
    const ringAt = (t, rr) => {
        const c = vadd(base, vscl(d, len * t)),
            a = [];
        for (let k = 0; k < M; k++) {
            const an = (k / M) * 6.2831 + 0.26;
            a.push(vadd(vadd(c, vscl(u, Math.cos(an) * rr)), vscl(v, Math.sin(an) * rr)));
        }
        return a;
    };
    const b = ringAt(0, rad),
        sh = ringAt(shF, rad * 0.9),
        apex = vadd(base, vscl(d, len));
    const pos = [],
        idx = [],
        cols = [];
    let vb = 0;
    for (let k = 0; k < M; k++) {
        const k2 = (k + 1) % M;
        pos.push(
            b[k][0],
            b[k][1],
            b[k][2],
            b[k2][0],
            b[k2][1],
            b[k2][2],
            sh[k2][0],
            sh[k2][1],
            sh[k2][2],
            sh[k][0],
            sh[k][1],
            sh[k][2]
        );
        idx.push(vb, vb + 1, vb + 2, vb, vb + 2, vb + 3);
        for (let q = 0; q < 4; q++) cols.push(cB[0], cB[1], cB[2]);
        vb += 4;
    }
    const ai = vb;
    pos.push(apex[0], apex[1], apex[2]);
    cols.push(cT[0], cT[1], cT[2]);
    vb++;
    const ss = vb;
    for (let k = 0; k < M; k++) {
        pos.push(sh[k][0], sh[k][1], sh[k][2]);
        cols.push(cT[0], cT[1], cT[2]);
        vb++;
    }
    for (let k = 0; k < M; k++) idx.push(ai, ss + k, ss + ((k + 1) % M));
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    geos.push(g);
}

function emitCrystals(P) {
    const cm = P.amtMul || 1,
        spread = Math.sqrt(cm),
        N = Math.max(4, Math.round((P.count || 18) * cm)),
        geos = [];
    const cB = vegFarbe(P.rockA).toArray(), // FARB-GESETZ (K17): die Töne des Kristalls sind sRGB-Absichten
        cT = vegFarbe(P.rockC).toArray(),
        dk = vegFarbe(P.rockB).toArray(); // amtMul: ANZAHL skaliert, Cluster-Flaeche ~sqrt -> Einzelkristall konstant
    // DIE ACHSEN AM KRISTALL (huelle10, die Zeilen des Felses gegen die Ableitung des Rezepts `P.basis`): die Streckung längt jedes
    // Prisma bei gleichem Radius (colH der Ableitung, 1,9 → 3,2), die Rundung stumpft die Spitze (Anteil der Pyramide 0,3 → 0,06 …
    // 0,5), die Schichtung zoniert die Spitze zum Ton des Fußes — ohne Zug derselbe Kristall wie bis hier
    const b = P.basis,
        streck = b ? P.colH / b.colH : 1,
        spitze = b ? clamp(0.3 * (1 - 1.1 * (P.round - b.round)), 0.06, 0.5) : 0.3,
        zs = b ? clamp(P.strat - b.strat, 0, 1) : 0,
        zone = zs ? cT.map((c, i) => c + (dk[i] - c) * zs) : cT;
    const baseGeo = __phytoCore.eckenVerschmelzen(new THREE.IcosahedronGeometry(P.size * 0.42 * spread, 1));
    baseGeo.deleteAttribute("uv");
    const bp = baseGeo.attributes.position;
    for (let i = 0; i < bp.count; i++) {
        bp.setY(i, Math.min(bp.getY(i), P.size * 0.1 * spread));
    }
    const bcol = [];
    for (let i = 0; i < bp.count; i++) bcol.push(dk[0], dk[1], dk[2]);
    baseGeo.setAttribute("color", new THREE.Float32BufferAttribute(bcol, 3));
    baseGeo.computeVertexNormals();
    geos.push(baseGeo);
    for (let i = 0; i < N; i++) {
        const a = rnd() * 6.2831,
            tilt = rrange(0.0, 0.85);
        const dir = [Math.sin(tilt) * Math.cos(a), Math.cos(tilt), Math.sin(tilt) * Math.sin(a)];
        const rr = rrange(0, P.size * 0.45 * spread),
            base = [Math.cos(a) * rr, P.size * 0.04 + rrange(0, P.size * 0.07), Math.sin(a) * rr];
        const len = P.size * rrange(0.42, 1.25) * streck,
            rad = (len / streck) * rrange(0.1, 0.19);
        pushCrystal(geos, base, dir, len, rad, cB, zone, spitze);
    }
    let merged = null;
    try {
        merged = __phytoCore.geoVerschmelzen(geos);
    } catch (e) {
        console.error("crystal merge", e.message);
    }
    if (merged) {
        const mat = new THREE.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.16,
            metalness: 0.28,
            flatShading: true,
            envMapIntensity: 0.95,
        });
        subject.add(new THREE.Mesh(merged, mat));
    }
    return { bbox: true };
}

function emitRock(P) {
    if (P.kind === "columns") return emitColumns(P);
    if (P.kind === "scree") return emitScree(P);
    if (P.kind === "crystal") return emitCrystals(P);
    const geo = buildBoulder(P);
    const mat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: P.matRough,
        metalness: 0.02,
        flatShading: P.round < 0.45,
        envMapIntensity: 0.5,
    });
    const m = new THREE.Mesh(geo, mat);
    subject.add(m);
    return { bbox: true };
}

var SHAPE = {
    oak: { m: 9, n1: 0.7, n2: 0.6, n3: 0.6, a: 1, b: 1, wsc: 0.42 }, // gelappt
    ovate: { m: 2, n1: 1.0, n2: 1.0, n3: 1.0, a: 1, b: 1, wsc: 0.4 }, // eiförmig
    lance: { m: 2, n1: 1.0, n2: 1.0, n3: 1.0, a: 1, b: 1, wsc: 0.18 }, // lanzettlich (Weide)
    petal: { m: 2, n1: 1.0, n2: 1.0, n3: 1.0, a: 1, b: 1, wsc: 0.28 },
};

var PRESETS = {
    eiche: {
        kind: "tree",
        panel: "plant",
        s: { api: 0.3, delta: 2.3, slim: 0.45, trop: -0.15, leaf: 0.6 },
        ph: { hoeheM: 15.55, krone: "eiche" }, // Welt-Maß (K20): Stieleiche im Bestand (Altbestand 15–35 m); der Stamm folgt aus der Krone (phyto-core STAMM_KRONE)
    },
    fichte: {
        kind: "tree",
        panel: "plant",
        s: { api: 0.92, delta: 2.05, slim: 0.72, trop: 0.1, leaf: 0.7 },
        ph: { hoeheM: 26.2, krone: "fichte" }, // Welt-Maß (K20): Fichte im Bestand (Altbestand 30–50 m)
    },
    birke: {
        kind: "tree",
        panel: "plant",
        s: { api: 0.55, delta: 2.2, slim: 0.78, trop: 0.42, leaf: 0.42 },
        ph: { hoeheM: 13, krone: "birke" }, // Welt-Maß (K20): Birke, der Pionier (Altbestand 15–25 m); der Stamm folgt aus der Krone
    },
    weide: {
        kind: "tree",
        panel: "plant",
        s: { api: 0.3, delta: 2.3, slim: 0.55, trop: 0.9, leaf: 0.8 },
        ph: { hoeheM: 7, solitaer: 1 }, // Welt-Maß (K20): die Trauerweide am Wasser: Solitär ihrer Art; der Stamm folgt aus der Krone
    },
    mammut: {
        kind: "tree",
        panel: "plant",
        s: { api: 0.95, delta: 2.35, slim: 0.18, trop: 0.05, leaf: 0.88 },
        ph: { hoeheM: 39.9, krone: "mammut" }, // Welt-Maß (K20): der Mammutbaum, Solitär-Riese: gedrungen
    },
    tanne: {
        kind: "tree",
        panel: "plant",
        s: { api: 0.9, delta: 2.1, slim: 0.74, trop: 0.05, leaf: 0.78 },
        ph: { hoeheM: 26.9, krone: "tanne" }, // Welt-Maß (K20): Weißtanne im Bestand (30–50 m)
    },
    // DIE GATTUNG TRÄGT IHRE GESTALT (landmarken-9, leben.pflanzen.arten#1): bis hier zeichnete die Welt ihre Kiefer als Fichte und
    // ihre Erle als Trauerweide (stamm STREU_NAMEN) — im Blind-Test der Gattung (Radeon, main 0318bc05) las man 4 von 7 Kiefern als
    // Tanne, 4 von 7 Erlen als Hasel. Je Gattung das trennende Merkmal als Maß mit Quelle — das Band des Koordinators
    // (leben.pflanzen.arten#1, 29.11.: European Atlas of Forest Tree Species 2016 [ATL],
    // Tallo-Datenbank Jucker et al. 2022 [TALLO, Europa, Q25·Median·Q75], Gort et al. 2010 Tab. IV [GORT]); Pretzsch 2009 für die
    // Form des Kronen-Mantels (die Exponenten UNGEPRÜFT).
    // Die Waldkiefer (Pinus sylvestris): die Lichtbaumart astet sich früh ab — kahler Schaft, oben rot-orange, unten braun-grau
    // tief rissig [ATL]; der Kronenansatz bei 0,57–0,62 der Höhe, die Kronenlänge 0,38–0,43 (`kroneBestand` 0,4) [GORT]; die
    // Kronenbreite ÷ Höhe 0,16 · 0,21 · 0,29 [TALLO] (Krone 3,2 m auf 23,4 m: 0,27), h ÷ d 55 · 74 · 93 [TALLO] (schlank 70);
    // gewölbt statt spitz (`krone: "kiefer"`, der Mantel ein Paraboloid: FOREST_PACK.kronenForm), Äste 36–44° ab der Senkrechten
    // [GORT] (trop < 0, kaum hängend), Nadeln paarig 5–7 cm, blau- bis graugrün [ATL]. Höhe im Mittel 23–27 m [ATL].
    kiefer: {
        kind: "tree",
        panel: "plant",
        s: { api: 0.8, delta: 2.15, slim: 0.62, trop: -0.12, leaf: 0.58 },
        ph: {
            hoeheM: 23.4,
            krone: "kiefer",
            kroneBestand: 0.4,
            barkA: 0x5a4434,
            barkB: 0xb0663a,
            leafCol: 0x41603e,
        },
    },
    // Die Schwarzerle (Alnus glutinosa): der Baum, einstämmig 10–25 m [ATL] — die Hasel ist Strauch 4–8 m, mehrstämmig, Krone
    // breit wie halb so hoch (Kronenbreite ÷ Höhe 0,53) [ATL, TALLO]: Höhe und Stammzahl trennen sie, nicht das Blatt. Der Stamm
    // geht durch bis in den Wipfel (monopodial: api über der Schwelle des Leittriebs 0,62, unter der Konifere 0,72), die Krone
    // schmal eiförmig (Kronenbreite ÷ Höhe 0,20 · 0,27 · 0,36 [TALLO, n 13]; gewachsen 0,37 am Rand, h ÷ d 65 gegen
    // 67 · 86 · 113), die Äste aufsteigend (trop ≈ 0, nie hängend wie die Weide), das Blatt verkehrt-eiförmig 4–10 cm,
    // dunkelgrün [ATL], die Borke jung braun-glatt, alt dunkel-rissig [ATL].
    erle: {
        kind: "tree",
        panel: "plant",
        s: { api: 0.68, delta: 2.25, slim: 0.6, trop: 0.04, leaf: 0.66 },
        ph: {
            hoeheM: 19.5,
            krone: "erle",
            barkType: "oak",
            barkA: 0x34302c,
            barkB: 0x504a42,
            leafCol: 0x2f5626,
            leafShape: { m: 2, n1: 1.0, n2: 1.0, n3: 1.0, a: 1, b: 1, wsc: 0.5 }, // das rundliche Blatt (breiter als die Eiform 0,4)
        },
    },
    strauch: {
        kind: "shrub",
        panel: "plant",
        s: { api: 0.1, delta: 2.4, slim: 0.3, trop: -0.05, leaf: 0.8 },
    },
    blume: {
        kind: "flower",
        panel: "plant",
        s: { api: 0.5, delta: 2.3, slim: 0.5, trop: 0.0, leaf: 0.55 },
        fx: { flowerCol: 0xf2efe6, petalShape: "petal" },
    },
    // DAS WEIDENRÖSCHEN der Brandfläche (A139): Chamaenerion angustifolium, 0,5–2 m, endständige Traube magenta-rosa Blüten
    // zu 2–3 cm — die Ähre (api ≥ 0,66), schlank (slim 0,2 → 1,0 m in Welt-Metern), Blüte 0xc4489a statt des Wurfs der Saat
    weidenroeschen: {
        kind: "flower",
        panel: "plant",
        s: { api: 0.8, delta: 2.3, slim: 0.2, trop: 0.0, leaf: 0.45 },
        fx: { flowerCol: 0xc4489a, bluete: 0xc4489a, petalShape: "petal" },
    },
    gras: { kind: "grass", panel: "plant", s: { api: 0.5, delta: 2.3, slim: 0.5, trop: 0.2, leaf: 0.7 }, fx: {} },
    findling: {
        kind: "rock",
        panel: "rock",
        s: { sph: 0.66, elong: 0.22, rnd: 0.42, rgh: 0.55, str: 0.1, gen: 0.55 },
        fx: {
            // FELS-HUELLEN JE GESTALT (Leben-Schau 2, 09.10.; vorher EINE Huelle je Art, gemessen ueber 4 Varianten): je
            // Gestalt 1..V (lod.budget.gestalten) die Huelle ihrer Studio-Gestalt LOD 0 im Vorlagen-Raum [x0, x1, y1, z0, z1]
            // (+5 %, Boden y 0) - der Welt-Blocker liest die Zeile seiner Gestalt in der Welt-Skala, gate:kollision-bild
            // misst sie gegen das gezeichnete Werk. Nur der Wirt liest sie (die Gestalt selbst baut sie nie).
            huellen: [
                [-2.17, 1.94, 1.38, -1.71, 1.55],
                [-2.27, 2.37, 1.36, -1.67, 1.62],
                [-2.43, 1.8, 1.61, -2.06, 1.96],
                [-2.15, 1.99, 1.64, -1.64, 1.62],
                [-2.13, 2.69, 1.78, -1.88, 1.82],
                [-2.01, 2.17, 1.54, -1.7, 1.69],
                [-2.1, 2.35, 1.52, -1.66, 1.61],
                [-2.18, 2.49, 1.61, -1.74, 1.59],
                [-2.07, 2.22, 1.59, -1.77, 1.76],
                [-1.97, 2.1, 1.41, -1.65, 1.66],
                [-2.42, 2.47, 1.85, -2.03, 2.12],
                [-2.55, 2.58, 1.75, -1.99, 1.97],
                [-2.17, 2.23, 1.53, -1.44, 1.58],
                [-2.59, 2.56, 1.67, -2.06, 2.23],
                [-2.54, 2.65, 1.86, -2.02, 2.21],
                [-2.49, 2.44, 1.77, -1.85, 2.1],
            ],
            rkind: "boulder",
            size: 1.6,
            rockA: 0x8a8278,
            rockB: 0x4a463e,
            rockC: 0x9a9286,
            speckle: true,
            matRough: 0.85,
            detail: 6,
        },
    },
    basalt: {
        kind: "rock",
        panel: "rock",
        s: { sph: 0.5, elong: 0.3, rnd: 0.3, rgh: 0.4, str: 0.2, gen: 0.32 },
        fx: {
            // FELS-HUELLEN JE GESTALT (Leben-Schau 2, 09.10.; vorher EINE Huelle je Art, gemessen ueber 4 Varianten): je
            // Gestalt 1..V (lod.budget.gestalten) die Huelle ihrer Studio-Gestalt LOD 0 im Vorlagen-Raum [x0, x1, y1, z0, z1]
            // (+5 %, Boden y 0) - der Welt-Blocker liest die Zeile seiner Gestalt in der Welt-Skala, gate:kollision-bild
            // misst sie gegen das gezeichnete Werk. Nur der Wirt liest sie (die Gestalt selbst baut sie nie).
            huellen: [
                [-1.83, 1.86, 4.54, -1.58, 1.87],
                [-1.81, 1.84, 4.56, -1.56, 1.79],
                [-1.81, 1.84, 4.72, -1.57, 1.88],
                [-1.91, 1.87, 4.57, -1.58, 1.87],
                [-1.82, 1.86, 4.57, -1.57, 1.8],
                [-1.79, 1.84, 4.48, -1.57, 1.78],
                [-1.79, 1.84, 4.61, -1.56, 1.88],
                [-1.86, 1.85, 4.52, -1.57, 1.8],
                [-1.85, 1.83, 4.63, -1.57, 1.87],
                [-1.8, 1.84, 4.5, -1.56, 1.87],
                [-1.75, 1.86, 4.54, -1.57, 1.86],
                [-1.83, 1.84, 4.56, -1.57, 1.8],
                [-1.82, 1.85, 4.64, -1.56, 1.89],
                [-1.79, 1.61, 4.6, -1.57, 1.79],
                [-1.88, 1.84, 4.45, -1.57, 1.89],
                [-1.88, 1.87, 4.66, -1.57, 1.89],
            ],
            rkind: "columns",
            rockA: 0x33363a,
            rockB: 0x202327,
            rockC: 0x515a50,
            fieldR: 1.85,
            cells: 80,
            colH: 2.5,
            tilt: 0.03,
            matRough: 0.8,
        },
    },
    sediment: {
        kind: "rock",
        panel: "rock",
        s: { sph: 0.3, elong: 0.4, rnd: 0.3, rgh: 0.5, str: 0.85, gen: 0.6 },
        fx: {
            // FELS-HUELLEN JE GESTALT (Leben-Schau 2, 09.10.; vorher EINE Huelle je Art, gemessen ueber 4 Varianten): je
            // Gestalt 1..V (lod.budget.gestalten) die Huelle ihrer Studio-Gestalt LOD 0 im Vorlagen-Raum [x0, x1, y1, z0, z1]
            // (+5 %, Boden y 0) - der Welt-Blocker liest die Zeile seiner Gestalt in der Welt-Skala, gate:kollision-bild
            // misst sie gegen das gezeichnete Werk. Nur der Wirt liest sie (die Gestalt selbst baut sie nie).
            huellen: [
                [-2.04, 2.01, 1.01, -1.44, 1.38],
                [-2.19, 2.17, 1.03, -1.41, 1.4],
                [-2.37, 2.3, 1.19, -1.66, 1.66],
                [-2.37, 2.27, 1.08, -1.51, 1.46],
                [-2.57, 2.49, 1.22, -1.72, 1.65],
                [-2.12, 2.03, 0.94, -1.5, 1.45],
                [-2.21, 2.2, 0.98, -1.46, 1.41],
                [-2.39, 2.41, 1.09, -1.51, 1.49],
                [-2.19, 2.17, 1.03, -1.58, 1.59],
                [-2, 1.99, 1.07, -1.5, 1.51],
                [-2.57, 2.59, 1.2, -1.83, 1.84],
                [-2.56, 2.51, 1.1, -1.72, 1.8],
                [-2.34, 2.28, 0.95, -1.39, 1.46],
                [-2.45, 2.43, 1.25, -1.83, 1.89],
                [-2.76, 2.69, 1.15, -1.83, 1.94],
                [-2.52, 2.47, 1.03, -1.69, 1.79],
            ],
            rkind: "boulder",
            size: 1.9,
            rockA: 0xb09870,
            rockB: 0x70583a,
            rockC: 0xc8b48a,
            speckle: false,
            matRough: 0.9,
            detail: 6,
        },
    },
    zacken: {
        kind: "rock",
        panel: "rock",
        s: { sph: 0.4, elong: 0.6, rnd: 0.12, rgh: 0.6, str: 0.1, gen: 0.55 },
        fx: {
            // FELS-HUELLEN JE GESTALT (Leben-Schau 2, 09.10.; vorher EINE Huelle je Art, gemessen ueber 4 Varianten): je
            // Gestalt 1..V (lod.budget.gestalten) die Huelle ihrer Studio-Gestalt LOD 0 im Vorlagen-Raum [x0, x1, y1, z0, z1]
            // (+5 %, Boden y 0) - der Welt-Blocker liest die Zeile seiner Gestalt in der Welt-Skala, gate:kollision-bild
            // misst sie gegen das gezeichnete Werk. Nur der Wirt liest sie (die Gestalt selbst baut sie nie).
            huellen: [
                [-1.96, 2.03, 1.11, -1.38, 1.38],
                [-2.58, 1.23, 1.07, -1.34, 1.3],
                [-2.59, 1.84, 1.29, -1.57, 1.64],
                [-2.47, 1.75, 1.12, -1.33, 1.36],
                [-2.07, 2.57, 1.3, -1.56, 1.55],
                [-2.19, 2.15, 1.12, -1.33, 1.32],
                [-2.24, 2.43, 1.11, -1.31, 1.3],
                [-2.15, 2.84, 1.19, -1.44, 1.26],
                [-1.84, 2.55, 1.17, -1.36, 1.41],
                [-2, 2.58, 1.04, -1.2, 1.37],
                [-2.39, 2.71, 1.33, -1.59, 1.67],
                [-2.82, 3.07, 1.31, -1.58, 1.69],
                [-2.35, 2.43, 1.23, -1.15, 1.38],
                [-2.22, 2.01, 1.2, -1.57, 1.72],
                [-1.74, 3.07, 1.41, -1.54, 1.78],
                [-1.78, 2.75, 1.31, -1.46, 1.65],
            ],
            rkind: "boulder",
            size: 1.7,
            rockA: 0x6a6660,
            rockB: 0x363430,
            rockC: 0x7a7670,
            speckle: true,
            matRough: 0.8,
            detail: 6,
        },
    },
    geroell: {
        kind: "rock",
        panel: "rock",
        s: { sph: 0.45, elong: 0.4, rnd: 0.25, rgh: 0.55, str: 0.1, gen: 0.85 },
        fx: {
            // FELS-HUELLEN JE GESTALT (Leben-Schau 2, 09.10.; vorher EINE Huelle je Art, gemessen ueber 4 Varianten): je
            // Gestalt 1..V (lod.budget.gestalten) die Huelle ihrer Studio-Gestalt LOD 0 im Vorlagen-Raum [x0, x1, y1, z0, z1]
            // (+5 %, Boden y 0) - der Welt-Blocker liest die Zeile seiner Gestalt in der Welt-Skala, gate:kollision-bild
            // misst sie gegen das gezeichnete Werk. Nur der Wirt liest sie (die Gestalt selbst baut sie nie).
            huellen: [
                [-1.58, 1.65, 1.82, -2, 2.1],
            ],
            rkind: "scree",
            size: 1.8,
            rockA: 0x7a7268,
            rockB: 0x403a32,
            rockC: 0x8a8278,
            speckle: true,
            count: 26,
            fieldR: 1.8,
            matRough: 0.85,
        },
    },
    kristalle: {
        kind: "rock",
        panel: "rock",
        s: { sph: 0.5, elong: 0.5, rnd: 0.3, rgh: 0.4, str: 0.1, gen: 0.1 },
        fx: {
            // FELS-HUELLEN JE GESTALT (Leben-Schau 2, 09.10.; vorher EINE Huelle je Art, gemessen ueber 4 Varianten): je
            // Gestalt 1..V (lod.budget.gestalten) die Huelle ihrer Studio-Gestalt LOD 0 im Vorlagen-Raum [x0, x1, y1, z0, z1]
            // (+5 %, Boden y 0) - der Welt-Blocker liest die Zeile seiner Gestalt in der Welt-Skala, gate:kollision-bild
            // misst sie gegen das gezeichnete Werk. Nur der Wirt liest sie (die Gestalt selbst baut sie nie).
            huellen: [
                [-1.47, 1.29, 3.16, -1.77, 2.18],
                [-2.26, 2.87, 3.11, -2.02, 1.43],
                [-2.19, 2.16, 3.27, -2.88, 1.88],
                [-2.7, 2.18, 2.87, -2.19, 1.66],
                [-1.29, 1.47, 3.22, -2.04, 2.18],
                [-1.98, 3.22, 3.06, -2.44, 1.76],
                [-2.43, 1.58, 2.88, -2.01, 2.3],
                [-1.13, 2.44, 3, -2.52, 2.2],
                [-3.08, 2.03, 3.11, -2.14, 2.13],
                [-1.92, 1, 2.87, -1.4, 0.92],
                [-1.81, 1.3, 2.98, -1.32, 0.96],
                [-1.42, 1.85, 2.91, -1.22, 1.84],
                [-1.53, 1.18, 2.79, -1.87, 1.57],
                [-2.13, 1.58, 3.07, -2.68, 1.67],
                [-1.85, 1.66, 2.48, -1.5, 2.08],
                [-2.45, 1.21, 3.34, -1.44, 1.73],
            ],
            rkind: "crystal",
            size: 2.4,
            count: 20,
            rockA: 0x8a5ac8,
            rockB: 0x342c3c,
            rockC: 0xc8b0e8,
            matRough: 0.16,
        },
    },
    // ═══ DER WALDBODEN (04.10.) — die Arten unter und zwischen den Bäumen (Gestalt: WALDBODEN_EMIT) ═══
    farn: {
        kind: "fern",
        panel: "plant",
        s: { api: 0.55, delta: 2.3, slim: 0.5, trop: 0.4, leaf: 0.62 },
        fx: { leafCol: 0x3f6f2a, tipCol: 0x7aa244 },
    },
    schilf: {
        kind: "reed",
        panel: "plant",
        s: { api: 0.75, delta: 2.3, slim: 0.55, trop: 0.25, leaf: 0.6 },
        fx: { leafCol: 0x5e7e36, rispeCol: 0x6a4a40 },
    },
    gestruepp: {
        kind: "brush",
        panel: "plant",
        s: { api: 0.3, delta: 2.4, slim: 0.45, trop: 0.55, leaf: 0.6 },
        fx: { barkA: 0x5a3a30, barkB: 0x6e4e3e, leafCol: 0x355626 },
    },
    totstamm: {
        kind: "deadwood",
        panel: "plant",
        s: { api: 0.5, delta: 2.3, slim: 0.5, trop: 0.3, leaf: 0.5 },
        fx: { form: "liegend", barkA: 0x3c3226, barkB: 0x5c5244 },
    },
    // DIE KORALLEN (Riff im Bild): die verzweigte Acropora — braun von den Zooxanthellen, die wachsenden Spitzen hell (die
    // Axial-Koralliten tragen noch keine Algen) — und die massive Kuppel der Porites (gelbbraun)
    koralle_ast: {
        kind: "coral",
        panel: "plant",
        s: { api: 0.55, delta: 2.3, slim: 0.5, trop: 0.4, leaf: 0.5 },
        fx: { form: "ast", farbe: 0x7a5a3c, spitze: 0xd8cbbd, cp: [0xd06a9c, 0x8a5aa8, 0x5a7ac8] },
    },
    koralle_kuppel: {
        kind: "coral",
        panel: "plant",
        s: { api: 0.5, delta: 2.3, slim: 0.5, trop: 0.4, leaf: 0.5 },
        fx: { form: "kuppel", farbe: 0x9a7a4c, spitze: 0xb89a68, cp: [0x8a5aa8, 0xc87a9a] },
    },
    // die Tafel-Acropora (A. hyacinthus): braun, der wachsende Rand und die Spitzen der Ästchen hell
    koralle_tafel: {
        kind: "coral",
        panel: "plant",
        s: { api: 0.5, delta: 2.3, slim: 0.5, trop: 0.4, leaf: 0.5 },
        fx: { form: "tafel", farbe: 0x7e6444, spitze: 0xd2c4a6, cp: [0x8a5aa8, 0x5a7ac8] },
    },
    // die Weichkoralle (Sarcophyton): das Capitulum oliv-gelbbraun (die ausgestreckten Polypen), der Stiel cremeweiß
    weichkoralle: {
        kind: "coral",
        panel: "plant",
        s: { api: 0.5, delta: 2.3, slim: 0.5, trop: 0.4, leaf: 0.5 },
        fx: { form: "weich", farbe: 0x8c8250, spitze: 0xd6ccb2 },
    },
    // der Korallenschutt: das tote Skelett grauweiß, der Algen-Rasen auf ihm braungrün
    korallenschutt: {
        kind: "coral",
        panel: "plant",
        s: { api: 0.5, delta: 2.3, slim: 0.5, trop: 0.4, leaf: 0.5 },
        fx: { form: "schutt", farbe: 0xbab2a2, spitze: 0x6a6646 },
    },
    stumpf: {
        kind: "deadwood",
        panel: "plant",
        s: { api: 0.5, delta: 2.3, slim: 0.4, trop: 0.2, leaf: 0.55 },
        fx: { form: "stumpf", barkA: 0x3a2c1e, barkB: 0x5a4a38 },
    },
    // der Jungwuchs der Brandfläche (A139): ein Horst von Kiefern-Sämlingen, nur in der Narbe eines Brands (Boden-Zeile `brand`)
    wiederbewaldung: {
        kind: "deadwood",
        panel: "plant",
        s: { api: 0.5, delta: 2.3, slim: 0.5, trop: 0.2, leaf: 0.5 },
        fx: { form: "jungwuchs", barkA: 0x6a5038, barkB: 0x6a5038 },
    },
    // Die Buche: glatte graue Rinde, ganzrandiges Blatt, breite Kuppel (die Mammut-Nische des Wald-Generators heißt
    // seit 04.10. baum_mammut — baum_buche ist die Buche). Buche · Karst · Totholz tragen place none: Buche und Karst
    // setzt die Welt über ihre bestehenden Nischen (Genese · Streu-Krone), das stehende Totholz nur der Labor-Wald
    // (Boden-Zeile ring "wald"), kein zusätzlicher Auto-Hain.
    buche: {
        kind: "tree",
        panel: "plant",
        s: { api: 0.4, delta: 2.25, slim: 0.6, trop: 0.05, leaf: 0.75 },
        fx: { place: { mode: "none" } }, // die Pflanz-Regel; Rinde, Laub, Nadel und Krone sind der Phänotyp (phyto-core artPhaenotyp)
        ph: {
            barkType: "smooth",
            barkA: 0x6c6a62,
            barkB: 0x8e8a80,
            leafCol: 0x4c7d2a,
            leafShape: { m: 4.1, n1: 0.91, n2: 0.865, n3: 0.865, a: 1, b: 1, wsc: 0.36 }, // das ganzrandig-wellige Ovalblatt (Eichen-Gesetz bei Lappung 0,3)
            roots: 6,
            flare: 0.24,
            hoeheM: 23.55,
            krone: "buche", // die Zeile der Kronen-Tafel: ihr Mantel im Bestand (phyto-core laubMantel)
            // Welt-Maß (K20): Buche im Bestand (Altbestand 30–45 m); der Stamm folgt aus der Krone
        },
    },
    // Der Karst-Baum: knorrig, gedrungen, mit mächtigem Wurzelanlauf an der Klippe.
    karst: {
        kind: "tree",
        panel: "plant",
        s: { api: 0.28, delta: 2.4, slim: 0.14, trop: -0.4, leaf: 0.36 },
        fx: { place: { mode: "none" } }, // die Pflanz-Regel; Rinde, Laub, Nadel und Krone sind der Phänotyp (phyto-core artPhaenotyp)
        ph: { flare: 0.9, roots: 5, leafCol: 0x3e6626, barkA: 0x3b3128, barkB: 0x5f5444, hoeheM: 8.5, solitaer: 1 }, // Welt-Maß (K20): Klippen-Solitär; der Stamm folgt aus der Krone
    },
    // Das stehende Totholz: ein abgestorbener Laubbaum — gebrochene Krone, kein Reisig, kein Laub, vergraute Borke.
    totholz: {
        kind: "tree",
        panel: "plant",
        // DIE STANGE (landmarken-9, leben.pflanzen.arten#1): der Dürrständer ist ein Schaft-Baum, der im Bestand starb — der
        // durchgehende Stamm (api über der Leittrieb-Schwelle 0,62, schlank) mit kurzen Ast-Stummeln unter dem Bruch; bis hier trug
        // er die Regler der Eiche (api 0,3, gegabelte Kuppel), sein Rest nach dem Bruch stand gedrungen und knorrig wie der
        // Karst-Baum (Blind-Test der Gattung: 5 von 9 als Karst-Baum gelesen).
        s: { api: 0.68, delta: 2.3, slim: 0.72, trop: -0.15, leaf: 0.6 },
        fx: { place: { mode: "none" } }, // die Pflanz-Regel; Rinde, Laub, Nadel und Krone sind der Phänotyp (phyto-core artPhaenotyp)
        ph: { tot: 1, barkType: "oak", barkA: 0x46423a, barkB: 0x6e685c }, // die Borke des Laubholzes (schlank > 0,66 trüge die der Birke)
    },
};

// DAS BYTE-RASTER AM AUSGANG (K20, der Re-Mint des Kerns; das Muster porta-core/fachwerk-core ausRaster): jede Zahl, die
// buildInstance liefert, liegt auf einem Gitter, das kein letztes Bit erreicht — Attribute 2^-12, Normalen 2^-14, Lage
// und Maß 2^-16, Drehung 2^-20; −0 → 0. Befund (spec/asset-contract/plattform-ratsche.json, Satz v1): sin/cos/hypot ±1
// ULP kippten 18–29 der 43 Probe-Fälle, jede Zahl des Baums hängt an ihnen. Die Stoffe teilt der Kern über alle Bauten
// — sie bleiben unberührt (ihre Farben tragen die Paletten-Bytes, die Bäume die Vertex-Farben).
function __rasterZahl(x, q) {
    return Math.round(x * q) / q + 0;
}
function __ausRaster(g) {
    g.traverse(function (o) {
        o.position.set(__rasterZahl(o.position.x, 65536), __rasterZahl(o.position.y, 65536), __rasterZahl(o.position.z, 65536));
        o.scale.set(__rasterZahl(o.scale.x, 65536), __rasterZahl(o.scale.y, 65536), __rasterZahl(o.scale.z, 65536));
        const q = o.quaternion;
        q.set(__rasterZahl(q.x, 1048576), __rasterZahl(q.y, 1048576), __rasterZahl(q.z, 1048576), __rasterZahl(q.w, 1048576));
        if (o.geometry && o.geometry.attributes) {
            const A = o.geometry.attributes;
            for (const name in A) {
                const s = name === "normal" ? 16384 : 4096,
                    arr = A[name].array;
                for (let k = 0; k < arr.length; k++) arr[k] = __rasterZahl(arr[k], s);
            }
        }
    });
}

// DIE WELT-SKALA EINER ART (wie der Wald pflanzt, placement): Meter je Vorlagen-Einheit — Skala 1 baut in Welt-Metern,
// unter 1 bleibt sie (Gras, Fels), darüber trägt der Baum den Wald-Faktor treeScaleMul. Die EINE Formel für jeden Leser
// im Kern (Wedel-Nadel, Schatten-Teil, das Welt-Maß des Wuchses).
function __weltSkalaArt(id) {
    const sc = PORTAL_RENDER_CONFIG.placement.scale[id];
    return sc === 1 ? 1 : sc < 1 ? sc : sc * PORTAL_RENDER_CONFIG.placement.treeScaleMul;
}
// DIE BESTAND-GESTALTEN EINER ART (lod.budget.gestalten: die Zeile der Art, sonst '*', wie der Wirt sie zählt) — die Ableitung
// liest daraus ihren Solitär (phyto-core `treeParams`, `solitaerGestalt`: der Same V+1 wächst frei).
function __gestaltenArt(id) {
    const G = PORTAL_RENDER_CONFIG.lod.budget.gestalten;
    return Number.isInteger(G[id]) && G[id] >= 1 ? G[id] : G["*"];
}

// DIE FARBE DER BLÜTE einer Saat (sRGB-Zahl): der erste Wurf des Individuen-Stroms der Saat (deriveParamsPlant zieht ihn ebenso als
// ersten) in der Palette `BLUETEN_FARBEN` — Leser: die Ableitung der Blume und der Nerv des Saftmals (Stamm `_saftmalSprosse`).
var BLUETEN_FARBEN = Object.freeze([0xf2efe6, 0xf2c62a, 0xd83a2e, 0xe87ab0, 0x9a5ac8, 0xee8a30, 0x6a8ad8, 0xf0e24a]);
function bluetenFarbe(seed) {
    const IR = mulberry32(((Math.floor(seed) + 1) * 2246822519) >>> 0);
    return BLUETEN_FARBEN[Math.floor(IR() * BLUETEN_FARBEN.length)];
}
function deriveParamsPlant(pre, alter) {
    // die Dials aus dem Dial-Kontext des Wirts (`__dials`): im Bau die Preset-Dials, im Labor das Regler-Objekt der Hülle (K47)
    const _D = __dials;
    const api = _D.api,
        delta = _D.delta,
        slim = _D.slim,
        trop = _D.trop,
        leaf = _D.leaf;
    const fx = pre.fx;
    const IR = mulberry32(((Math.floor(SEED) + 1) * 2246822519) >>> 0);
    const J = (a) => 1 + (IR() - 0.5) * 2 * a,
        O = (a) => (IR() - 0.5) * 2 * a; // Individuum pro Saat
    if (pre.kind === "flower") {
        const fcSaat = BLUETEN_FARBEN[Math.floor(IR() * BLUETEN_FARBEN.length)]; // Bluetenfarbe pro Saat (bluetenFarbe)
        const fc = fx.bluete ?? fcSaat; // die Art mit eigener Blüte (Weidenröschen) trägt sie, der Wurf bleibt im Strom
        const infl = api < 0.34 ? "single" : api < 0.66 ? "umbel" : "spike"; // Apikaldominanz -> Bluetenstand
        return {
            kind: "flower",
            height: lerp(0.8, 1.9, slim) * J(0.15),
            headR: infl === "single" ? 0.17 : 0.072,
            petalRich: clamp(leaf * J(0.12), 0, 1),
            petalLen: lerp(0.22, 0.4, leaf) * (infl === "single" ? 1 : 0.75),
            petalShape: SHAPE[fx.petalShape],
            flowerCol: fc,
            windGain: 0.28,
            infl,
            bloomCount: infl === "umbel" ? 3 + Math.floor(IR() * 5) : infl === "spike" ? 6 + Math.floor(IR() * 6) : 1,
        };
    }
    if (pre.kind === "grass") {
        const fine = clamp(api, 0, 1); // api: breitblaettrig(0) -> feinhalmig(1)
        return {
            kind: "grass",
            // K70: der Halm wurzelt (emitGrass) — 1,35 × die Länge hält die Höhe der Narbe (vorher schwebte L1/L2 ein Drittel
            // über dem Grund) und füllt sie bis zum Boden.
            bladeLen: lerp(0.74, 2.7, slim) * J(0.16),
            bladeW: lerp(0.1, 0.035, fine) * J(0.15),
            density: clamp(leaf * J(0.2), 0.06, 1),
            // DER HALM-TEPPICH (K56): der Büschel deckt seine Zelle des Understory-Rasters — Radius in der Welt
            // grassStep · TEPPICH_REICH · Skala, die Nachbarn überlappen. Vorher 0,35–0,72 (0,15 m Welt): Büschel auf
            // glattem Grün, Halm-Deckung des Bodens im Ego-Bild 0,23. Kostet kein Dreieck.
            clump: ((PORTAL_RENDER_CONFIG.understory.grassStep * TEPPICH_REICH) / PORTAL_RENDER_CONFIG.placement.scale.gras) * lerp(0.9, 1.1, leaf),
            droop: clamp(0.35 + trop * 0.7, 0.04, 1.35),
            seedHead: clamp((leaf - 0.32) * 1.5, 0, 1),
            seedTan: SAISON_GESETZ.stroh,
            windGain: 1.3,
        }; // Belaubung -> Aehren/Rispen, Gravitropismus -> Fontaene
    }
    if (WALDBODEN_EMIT[pre.kind]) return deriveParamsWaldboden(pre, { api, delta, slim, trop, leaf }, IR, J, O);
    // tree / shrub — DIE EINE ABLEITUNG (K24): der Baum-Zweig ist das Gesetz `treeParams` (phyto-core) — Regler, Saat,
    // Bau-Stufe, die Phänotyp-Zeile der Art (`pre.ph`) und die Welt-Skala, mit der der Wald sie pflanzt (das Welt-Maß, K20). Hier lebt keine eigene Ableitung mehr (der Zwilling setzte
    // keinen Quirl-Abstand und trug eine eigene Stufen-Tafel). Fail-closed: ohne Gesetzbuch kein Baum.
    const core = typeof self !== "undefined" && self.__phytoCore;
    if (!core || typeof core.treeParams !== "function")
        throw new Error("phyto-core fehlt — die Baum-Ableitung wohnt im Gesetzbuch (Ladereihenfolge)");
    return core.treeParams({ api, delta, slim, trop, leaf }, SEED, __lod, pre, __weltSkalaArt(CURRENT), alter, __gestaltenArt(CURRENT));
}

// Die Regler des Waldbodens → die Gestalt-Parameter je Art (api · delta · slim · trop · leaf wie jede Pflanze).
function deriveParamsWaldboden(pre, d, IR, J, O) {
    const fx = pre.fx || {};
    if (pre.kind === "fern")
        return {
            kind: "fern",
            wedel: Math.max(4, Math.round(lerp(6, 12, d.leaf) * J(0.15))), // ausgewachsene Wedel
            krummstab: 1 + Math.floor(IR() * 3), // junge, eingerollte Wedel in der Mitte
            wedelLen: lerp(0.55, 1.15, d.slim) * J(0.14), // Wedel-Länge (m)
            stiel: lerp(0.16, 0.3, 1 - d.leaf), // Stiel-Anteil ohne Fiedern
            neigung: lerp(0.8, 0.28, d.api) + O(0.06), // Stiel gegen die Senkrechte (rad): hoher Apikal = Trichter
            nicken: clamp(0.3 + d.trop * 0.9, 0.08, 1.2), // Gravitropismus: wie stark der Wedel überhängt
            fiedern: Math.round(lerp(13, 21, d.leaf)), // Fieder-Paare je Wedel
            fiederLen: lerp(0.17, 0.25, d.leaf) * J(0.1), // längste Fieder relativ zur Wedel-Länge
            fiederBreit: lerp(0.22, 0.32, 1 - d.slim), // Fieder-Breite relativ zur Fieder-Länge
            farbe: fx.leafCol,
            spitze: fx.tipCol,
            windGain: 0.7,
            _ph: IR() * 6.2831,
        };
    if (pre.kind === "reed")
        return {
            kind: "reed",
            halme: Math.max(5, Math.round(lerp(7, 15, d.leaf) * J(0.15))),
            alt: Math.floor(IR() * 3), // vorjährige, braune Halme
            hoehe: lerp(1.5, 2.7, d.slim) * J(0.12),
            horst: lerp(0.12, 0.34, 1 - d.api), // Horst-Radius (m)
            blaetter: Math.round(lerp(4, 7, d.leaf)),
            rispeLen: lerp(0.14, 0.24, d.leaf), // Rispen-Länge relativ zur Halmhöhe
            neigung: lerp(0.16, 0.04, d.api), // Streuung der Halm-Neigung
            fahne: IR() * 6.2831, // die Wind-Seite des Standorts: alle Rispen nicken dorthin
            farbe: fx.leafCol,
            rispe: fx.rispeCol,
            windGain: 1.2,
        };
    if (pre.kind === "brush")
        return {
            kind: "brush",
            ruten: Math.max(6, Math.round(lerp(8, 12, d.leaf) * J(0.15))), // bogige Ruten aus dem Wurzelstock
            hoehe: lerp(0.55, 1.0, d.slim) * J(0.12),
            bogen: clamp(0.6 + d.trop * 0.9, 0.3, 1.4), // wie stark die Ruten überhängen
            zweige: Math.round(lerp(5, 8, d.leaf)), // Seitenzweige je Rute
            blatt: lerp(0.05, 0.085, d.leaf) * J(0.1), // Blattlänge (m)
            blattDichte: d.leaf,
            barkA: fx.barkA,
            barkB: fx.barkB,
            leafCol: fx.leafCol,
            windGain: 0.6,
        };
    // DIE KORALLE: die Kolonie wächst aus ihren Spitzen — die Acropora (fx.form "ast") verlängert ihre Äste ≈ 10 cm im Jahr, die
    // Porites (fx.form "kuppel") ≈ 1 cm (Pratchett et al. 2015, Oceanogr. Mar. Biol. 53:215: die verzweigten Acroporiden am
    // schnellsten, die massiven am langsamsten); ihr Alter aus dem Individuum, ihr Maß (⌀ ≈ 2 × Alter × Wuchs bzw. Wuchs der Kuppel)
    if (pre.kind === "coral") {
        // DIE TAFEL (Acropora hyacinthus): eine waagrechte Platte verwachsener Äste auf kurzem Stiel, oben die aufrechten Ästchen;
        // ihr Rand wächst 6–12 cm im Jahr (Pratchett 2015, Oceanogr. Mar. Biol. 53) — Radius ≈ 0,12 m × Alter. DIE WEICHKORALLE
        // (Sarcophyton): der glatte Stiel und die Scheibe (Capitulum) mit gefaltetem Rand. DER SCHUTT: Bruchstücke toter Äste
        // (2–20 cm) auf einem Fleck, die Sturm und Fraß vom Riff brechen.
        if (fx.form === "tafel" || fx.form === "weich" || fx.form === "schutt") {
            const alter = lerp(3, 7, d.slim) * J(0.2);
            const tafel = fx.form === "tafel",
                weich = fx.form === "weich";
            return {
                kind: "coral",
                form: fx.form,
                radius: tafel ? 0.12 * alter : weich ? lerp(0.15, 0.35, d.slim) * J(0.15) : lerp(0.35, 0.6, d.slim) * J(0.15),
                stiel: tafel ? lerp(0.15, 0.3, d.api) * J(0.15) : lerp(0.12, 0.25, d.api) * J(0.15), // m: die Höhe der Scheibe
                stielR: tafel ? 0.06 * J(0.2) : 0.35, // Tafel: m; Weichkoralle: Anteil am Radius
                dicke: tafel ? 0.035 : 0.06, // Tafel: m; Weichkoralle: Anteil am Radius (das Capitulum ist fleischig)
                hebung: tafel ? 0.05 : 0.12, // der Rand hebt sich um diesen Anteil des Radius
                lappen: 4 + Math.floor(IR() * 5), // die Lappen des Rands (Tafel) bzw. die Falten (Weichkoralle)
                lappenA: tafel ? 0.06 : 0.1,
                zweige: tafel ? 40 + Math.floor(IR() * 30) : 0, // die aufrechten Ästchen der Tafel (L0)
                stuecke: 7 + Math.floor(IR() * 7), // die Bruchstücke des Schutts (L0; L1 die Hälfte)
                farbe: fx.farbe,
                spitze: fx.spitze,
                cp: fx.cp && IR() < 0.5 ? fx.cp[Math.floor(IR() * fx.cp.length)] : null, // die Farbmorphe (s. u.)
                windGain: 0,
            };
        }
        const ast = fx.form !== "kuppel";
        const alter = lerp(4, 7, d.slim) * J(0.2); // Jahre
        return {
            kind: "coral",
            form: ast ? "ast" : "kuppel",
            radius: ast ? 0.1 * alter : lerp(0.45, 0.75, d.slim) * J(0.15), // m: die Äste reichen Wuchs × Alter
            hoehe: ast ? lerp(0.45, 0.7, d.api) : lerp(0.5, 0.75, d.api), // Höhe ÷ Radius
            astR: 0.009 * J(0.15), // Ast-Radius an der Spitze (m): Acropora-Äste ≈ 1,5–2 cm stark
            glied: 0.05, // ein Knoten je 5 cm Ast
            abstand: 0.055, // die Spitzen halten Abstand (der Raum der Polypen: kein Ast wächst in den Nachbarn)
            teilung: lerp(0.28, 0.42, d.leaf), // die Chance einer Spitze, sich je Knoten zu teilen
            aeste: Math.max(4, Math.round(lerp(5, 9, d.leaf) * J(0.2))),
            buckel: 3 + Math.floor(IR() * 4), // die Wölbungen der Kuppel
            knollen: 8 + Math.floor(IR() * 7), // die Knollen der Porites (P. lobata: die Kuppel trägt Knollen von Dezimetern)
            farbe: fx.farbe,
            spitze: fx.spitze,
            // DIE FARBMORPHE (Bollati et al. 2022, eLife 11:e73521; D'Angelo et al. 2012): die Farbe der Riff-Koralle ist das Braun
            // der Symbionten (Peridinin-Chlorophyll) und die GFP-artigen Pigmente des Wirts — die Chromoproteine (CP: pink mit dem
            // Maximum der Absorption bei 565 nm, purpur, blau) sammeln sich, wo die Symbionten dünn stehen: an den wachsenden
            // Spitzen der verzweigten, am Rand der Platten-Korallen, an den Graten; sie stehen im hellen Flachen (vom blauen Licht
            // geschaltet). Die Farbe ist ein Polymorphismus der Art (Morphe: der braune und der mit purpurnem Rand) — je Gestalt
            // trägt die Hälfte eine CP-Morphe (der Anteil der Morphen ohne Zahl der Quelle: ½), ihr Ton aus der Liste der Art `fx.cp`
            // (die Farbe, die die Absorption übrig lässt: 565 nm → pink, ~585 → purpur, ~610 → blau).
            cp: fx.cp && IR() < 0.5 ? fx.cp[Math.floor(IR() * fx.cp.length)] : null,
            windGain: 0,
        };
    }
    // deadwood: liegender Stamm oder Stumpf (fx.form); sein Zerfall ist das Gesetz seiner Jahre seit dem Fall am Klima
    // (ZERFALL_GESETZ, gelesen in emitTotholz) — das Individuum trägt seine Jahre gleichverteilt über die Liegezeit bis zur
    // Klasse 5 (ein Bestand mit stetem Eintrag hält jedes Alter gleich oft), die Werkstatt setzt sie als Regler `jahre`
    // die Holzart: das Totholz des Bodens ist Buche (die Messung des Gesetzes); der Stumpf einer Tat trägt die Art seines Baums (ov `holz`)
    const klimaT = ZERFALL_GESETZ.tBezug,
        holz = "buche";
    return {
        kind: "deadwood",
        form: fx.form === "stumpf" || fx.form === "jungwuchs" ? fx.form : "liegend",
        laenge: lerp(2.4, 6.0, d.slim) * J(0.15),
        hoehe: lerp(0.28, 0.85, d.slim) * J(0.15),
        radius: lerp(0.12, 0.34, d.leaf) * J(0.15),
        jahre: IR() * zerfallJahreVoll(klimaT, holz),
        klimaT,
        holz,
        saege: IR() < 0.5, // Stumpf: gesägt (Jahresringe) oder gebrochen (Splitter)
        stummel: 2 + Math.floor(IR() * 3),
        pilze: 2 + Math.floor(IR() * 3), // die Konsolen, die das Holz trägt (je Klasse fruchtet ihr Anteil)
        barkA: fx.barkA,
        barkB: fx.barkB,
        barkType: "oak",
        flare: 0.55,
        roots: 5,
        delta: d.delta,
        maxDepth: 1,
        _bphase: IR() * 6.2831,
        windGain: 0,
    };
}

// Die Mischung zweier Paletten-Hex — renderer-frei, die Arithmetik der Golden-Stufen (three r128 `Color.setHex · lerp ·
// getHex`: je Kanal Byte/255, linear gemischt, ×255 ganzzahlig ABGESCHNITTEN): r184 rundet in getHex, die Engine wechselt
// nie das Gesetz des Kerns (w5-pipeline, findling-s7-L0 Farbe).
function lerpHex(a, b, t) {
    t = clamp(t, 0, 1);
    a = Math.floor(a);
    b = Math.floor(b);
    const k = (s) => {
        const x = ((a >> s) & 255) / 255;
        return x + (((b >> s) & 255) / 255 - x) * t;
    };
    return ((255 * k(16)) << 16) ^ ((255 * k(8)) << 8) ^ ((255 * k(0)) << 0);
}

// DAS FARB-GESETZ DER VEGETATION (V18.506): ein Paletten-Hex ist eine sRGB-ABSICHT (Farbwähler,
// wie im Kreatur-Bäcker unten und in jeder farb-verwalteten Pipeline) — die Albedo ist sein linearer
// Wert. r128 las Hex ROH: Laub, Nadel, Halm, Stiel und Blüte lagen so 3–5× über der Natur (Zensus
// 01.10.: Laub 0,31–0,53 · Gras-Büschel 0,47 · Stiel 0,38, real 0,06–0,16; das Boden-Gras der Welt
// 0,085). Dekodiert: Eiche 0,16 · Nadel 0,09 · Stiel 0,12 · Blüte 0,49. Gelesen wird beim BACKEN (wo
// die Palette zur Vertex-Farbe wird) — Labor, Welt, Karte und Fern-Fit tragen dieselben Bytes; die
// Paletten selbst bleiben die Absicht. Rinde und Fachwerk liegen roh im Band; der Fels liest seit K17 das Fels-Gesetz (`felsStoffNetz`).
function vegFarbe(c) {
    const x = c && c.isColor ? c.clone() : new THREE.Color(c);
    return x.convertSRGBToLinear();
}

function rockPhenotype(gen, sph, elong, round, rough, strat, IR) {
    // GENESE-ACHSE: kristallin -> saeulig -> massiv -> klastisch -> die Sorte als Region im Raum
    let rkind;
    if (gen < 0.2) rkind = "crystal";
    else if (gen < 0.44) rkind = "columns";
    else if (gen < 0.74) rkind = "boulder";
    else rkind = "scree";
    const O = (a) => (IR() - 0.5) * 2 * a;
    let rockA, rockB, rockC, size, detail, speckle, matRough, fieldR, cells, colH, tilt, count;
    if (rkind === "crystal") {
        const CP = [
            [0x8a5ac8, 0x342c3c, 0xc8b0e8],
            [0xc6c6da, 0x3a3a44, 0xf0f0f8],
            [0xd0a030, 0x3a3020, 0xf0d878],
            [0xce8aa6, 0x3a2a30, 0xf0c8d8],
            [0x6a5a62, 0x2a242a, 0xa89aa2],
            [0x36a06e, 0x203028, 0x96dcb2],
        ];
        const c = CP[Math.floor(IR() * CP.length)];
        rockA = c[0];
        rockB = c[1];
        rockC = c[2];
        size = lerp(1.9, 2.8, sph);
        count = Math.round(lerp(12, 26, rough + 0.15));
        colH = lerp(1.9, 3.2, elong);
        matRough = 0.16;
    } else if (rkind === "columns") {
        rockA = lerpHex(0x33363a, 0x44413a, strat);
        rockB = 0x202327;
        rockC = lerpHex(0x515a50, 0x5a564a, strat);
        fieldR = lerp(1.45, 1.9, sph);
        cells = Math.round(lerp(40, 82, rough));
        colH = lerp(3.8, 5.2, elong);
        tilt = 0.025 + O(0.015);
        matRough = 0.8;
    } else if (rkind === "boulder") {
        rockA = lerpHex(0x8a8278, 0xb09870, strat);
        rockB = lerpHex(0x46423a, 0x70583a, strat);
        rockC = lerpHex(0x9a9286, 0xc8b48a, strat); // grau(Granit)->braun(Sediment)
        size = lerp(1.5, 2.0, sph);
        detail = 6;
        speckle = strat < 0.45;
        matRough = lerp(0.8, 0.92, rough);
    } else {
        rockA = 0x7a7268;
        rockB = 0x403a32;
        rockC = 0x8a8278;
        size = lerp(1.6, 2.0, sph);
        count = Math.round(lerp(18, 34, rough));
        fieldR = 1.8;
        speckle = true;
        matRough = 0.85;
    }
    return {
        rkind,
        rockA,
        rockB,
        rockC,
        size: size || 1.6,
        detail: detail || 6,
        speckle: !!speckle,
        matRough: matRough || 0.85,
        fieldR,
        cells,
        colH,
        tilt: tilt || 0,
        count,
    };
}

function deriveParamsRock(pre) {
    const _D = __dials; // der Dial-Kontext des Wirts (siehe deriveParamsPlant)
    const gen = _D.gen,
        sph = _D.sph,
        elong = _D.elong,
        round = _D.rnd,
        rough = _D.rgh,
        strat = _D.str;
    const IR = mulberry32(((Math.floor(SEED) + 7) * 2246822519) >>> 0);
    const J = (a) => 1 + (IR() - 0.5) * 2 * a,
        O = (a) => (IR() - 0.5) * 2 * a;
    const ph = rockPhenotype(gen, sph, elong, round, rough, strat, IR);
    return {
        kind: ph.rkind,
        gen: gen, // die Achse der Sorte als Feld (huelle10, die Zeile `gen` des Felses) — kein Emitter liest sie, die Sorte trägt `kind`
        rockA: ph.rockA,
        rockC: ph.rockC,
        rockB: ph.rockB,
        sph: clamp(sph + O(0.1), 0, 1),
        elong: clamp(elong + O(0.1), 0, 1),
        round: clamp(round + O(0.1), 0, 1),
        rough: clamp(rough + O(0.1), 0, 1),
        strat: clamp(strat + O(0.06), 0, 1),
        seed: SEED * 0.001 + 1.3,
        size: ph.size * J(0.12),
        detail: ph.detail,
        speckle: ph.speckle,
        matRough: ph.matRough,
        fieldR: ph.fieldR,
        cells: ph.cells,
        colH: ph.colH,
        tilt: ph.tilt,
        count: ph.count,
    };
}

function setSeasonColors(s) {
    curSeason = s;
    if (s === "spring") {
        seasonTint = new THREE.Color(0x6fae3a);
        seasonAccent = new THREE.Color(0x9ece5a);
        presenceTarget = 1;
        bloomTarget = 1;
    } else if (s === "summer") {
        seasonTint = new THREE.Color(0x4f7a30);
        seasonAccent = new THREE.Color(0x6f9a3a);
        presenceTarget = 1;
        bloomTarget = 1;
    } else if (s === "autumn") {
        seasonTint = new THREE.Color(0xc8842a);
        seasonAccent = new THREE.Color(0xd8a83a);
        presenceTarget = 1;
        bloomTarget = 0.45;
    } else {
        seasonTint = new THREE.Color(0x8a7a5a);
        seasonAccent = new THREE.Color(0x9a8a6a);
        presenceTarget = 0.05;
        bloomTarget = 0.1;
    }
}

// B8 — DER STAMMBAUM (Studio-Vertrag B8, studios.K5, rein additiv): wie das Buch sich und seine Arten nennt. Die Brücke
// reicht die Tafel je Kern im Umschlag (`stammbaum`), der Wirt leitet daraus den EINEN Baum Studio → Bereich → Teil ab
// (`_stammbaum`) — die Werkstatt-Bibliothek und der Wort-Katalog der KI lesen ihn, kein Wirt nennt eine Art beim Namen.
var STAMMBAUM = {
    studio: "Phytogenesis & Lithos",
    arten: {
        tree: "Bäume",
        shrub: "Sträucher",
        flower: "Blumen",
        grass: "Gras",
        rock: "Stein",
        fern: "Farne",
        reed: "Schilf",
        brush: "Gestrüpp",
        deadwood: "Stämme und Stümpfe",
        coral: "Korallen",
    },
};

// ERFINDER-WELLE (Katalysator §2 B4, „regelbar, alle Assets") — DIE REGLER-TABELLEN DER
// PFLANZEN-DOMAENEN: die ov-Reise existiert in buildInstance seit je (Object.assign(P, ov)
// NACH deriveParams*), diese Tabellen machen sie SICHTBAR (die Werkstatt rendert ihre
// Slider AUS diesen Daten). Die ids sind ECHTE P-Felder des jeweiligen emit-Pfads —
// kein Fantasie-Regler. Ohne ov bleibt jeder Bau byte-identisch (Goldens unberuehrt).
var PARAMS_BY_KIND = {
    flower: [
        { id: "height", lab: "Stängel-Höhe", min: 0.4, max: 2.4, step: 0.01, def: 1.35, grp: "Blüte" },
        { id: "headR", lab: "Blütenkopf", min: 0.03, max: 0.3, step: 0.005, def: 0.17, grp: "Blüte" },
        { id: "petalLen", lab: "Blatt-Länge", min: 0.08, max: 0.6, step: 0.01, def: 0.31, grp: "Blüte" },
        { id: "petalRich", lab: "Blütenfülle", min: 0, max: 1, step: 0.01, def: 0.55, grp: "Blüte" },
        { id: "bloomCount", lab: "Blüten-Zahl", min: 1, max: 12, step: 1, def: 1, grp: "Blüte" },
    ],
    grass: [
        { id: "bladeLen", lab: "Halm-Länge", min: 0.2, max: 1.8, step: 0.01, def: 0.95, grp: "Halm" },
        { id: "bladeW", lab: "Halm-Breite", min: 0.02, max: 0.14, step: 0.002, def: 0.07, grp: "Halm" },
        { id: "density", lab: "Dichte", min: 0.06, max: 1, step: 0.01, def: 0.7, grp: "Halm" },
        { id: "droop", lab: "Neigung", min: 0.04, max: 1.35, step: 0.01, def: 0.5, grp: "Halm" },
    ],
    // DAS TOTHOLZ (leben.oeko.zerfall#3): die Jahre seit dem Fall und das Klima sind die Eingänge des ZERFALL_GESETZ —
    // Rinde, Moos, Konsolen, Stummel, Einsinken und Sämlinge folgen der Klasse, die beide ergeben
    deadwood: [
        { id: "jahre", lab: "Jahre seit dem Fall", min: 0, max: 60, step: 1, def: 10, law: "m = e^(−λt), λ 0,054/a (Buche, Herrmann et al. 2015) — Klasse 5 nach 35 a (Müller-Using & Bartsch 2009)", grp: "Zerfall" },
        { id: "klimaT", lab: "Jahresmittel °C", min: -2, max: 26, step: 0.5, def: 8, law: "λ × 2,4^((T − 8 °C)/10) — Q10 2,4 (Chambers et al. 2000)", grp: "Zerfall" },
    ],
    // DER BAUM (studios.K1, „EINE Regler-Tafel für alle Studios"): die Gesetz-Felder des Skeletts, wie die Ableitung `treeParams`
    // (phyto-core) sie aus Reglern, Saat und Phänotyp der Art setzt — die fünf Achsen-Zeilen (apical · slim · delta · trop · leafD)
    // sind Dials der Ableitung (`zeilenGepraegt`, B9: jedes Feld folgt), die drei Feld-Zeilen ersetzen ihr Feld NACH ihr; jede
    // startet am Wert der Art (`zeilenStart`), gelesen von `growSkeleton` und den Bau-Stufen; jedes Feld ist stufen-gleich (Blatt-Maß `leafSize` und
    // Wurzeln `roots` tragen den Faktor ihrer Stufe und sind darum keine Zeile). Die Spanne jeder Zeile ist die der echten Arten
    // (Quelle in `law`), nie die eines Budgets: das Budget je Stufe ist das Schirm-Gesetz (lod.budget.tree = LOD_AUGE.haushalt,
    // 0,33 Dreiecke je Pixel × zeilen², L0 384 912) und hält jeden Rand (Eiche slim 1: 17 158 = 4,5 %). Höhe und Stammzahl sind
    // keine Zeile: das Welt-Maß (hoeheM) trägt die Höhe, eine zweite Stammachse verdoppelt den Baum (32 780).
    tree: [
        { id: "apical", lab: "Apikaldominanz", min: 0, max: 1, step: 0.01, def: 0.5, law: "Leittrieb gegen Verzweigung — über 0,62 Quirle und Leittrieb (Nadelbaum), darunter die Laubkrone", grp: "Wuchs" },
        { id: "slim", lab: "Schlankheit", min: 0, max: 1, step: 0.01, def: 0.5, law: "H = k·D^(2/3) — McMahon, die elastische Knickgrenze (k 13 → 22)", grp: "Wuchs" },
        { id: "delta", lab: "Verästelung Δ", min: 2, max: 2.42, step: 0.01, def: 2.2, law: "r_Stamm^Δ = Σ r_Ast^Δ — da Vinci / Pipe-Modell; gemessen 1,89–2,32 ± 0,10 (Eucalyptus 2,32, Quercus 2,25; arXiv 2009.10310, Eloy 2011)", grp: "Wuchs" },
        { id: "trop", lab: "Gravitropismus", min: -0.5, max: 0.9, step: 0.01, def: -0.14, law: "Sollwinkel zur Vertikalen — aufrecht (−) bis hängend (+): der Sollwinkel der Hängeform reicht bis 180° (Digby & Firn 1995; Salix babylonica, Betula pendula)", grp: "Wuchs" },
        { id: "crownBase", lab: "Kronenansatz", min: 0, max: 0.7, step: 0.01, def: 0.45, law: "Selbst-Astung: unter diesem Anteil der Höhe sterben die Schattenäste", grp: "Krone" },
        { id: "leafD", lab: "Belaubung", min: 0.05, max: 1, step: 0.01, def: 0.6, law: "Blattdichte je Trieb (Corner-Regel: Axialkonformität)", grp: "Krone" },
        { id: "whorlSpacing", lab: "Quirl-Abstand", min: 0.03, max: 0.16, step: 0.005, def: 0.12, law: "Abstand der Astquirle als Anteil der Höhe (Nadelbaum: ein Quirl je Jahrestrieb, Fichte 10–20 cm je Jahr jung, im Altbaum 0,03 der Höhe; Neimane 2016)", grp: "Krone" },
        { id: "flare", lab: "Stammfuß", min: 0, max: 1.2, step: 0.01, def: 0.3, law: "Wurzelanlauf: der Stamm weitet sich zum Boden (Strebepfeiler)", grp: "Stamm" },
    ],
    // DER FELS (huelle10 8.12., Schöpfer 7.12.: „welche regler nur in gewissen studios definiert … heben wir alle aufs selbe niveau“):
    // die sechs Achsen der Ableitung (`deriveParamsRock` → `rockPhenotype`), bis huelle8 die Dials des r128-Labors (DIAL_ZEILEN.rock),
    // seitdem ohne Zeile — die sechs Fels-Rezepte des terrain standen ohne Regler. Jede ist ein P-Feld; ein Zug verschiebt die Achse
    // des Rezepts auf seinen Wert, und die Ableitung rechnet jedes Feld der Art neu (`zeilenGepraegt`): Säulen-Feld, Höhe, Zellen,
    // Töne, Größe und Zahl der Kristalle folgen der Hand, nicht nur die Felder, die der Findling selbst liest.
    rock: [
        { id: "gen", lab: "Genese", min: 0, max: 1, step: 0.01, def: 0.55, law: "kristallin < 0,2 ≤ säulig < 0,44 ≤ massiv < 0,74 ≤ klastisch — die Achse wählt die Sorte (rockPhenotype)", grp: "Fels" },
        { id: "sph", lab: "Sphärizität", min: 0, max: 1, step: 0.01, def: 0.5, law: "Zingg 1935 c/b — plattig (0) bis kugelig (1); Säulen: Feld-Radius 1,45 → 1,9 m, Kristalle: Größe 1,9 → 2,8", grp: "Fels" },
        { id: "elong", lab: "Streckung", min: 0, max: 1, step: 0.01, def: 0.3, law: "Zingg 1935 b/a — gedrungen bis stängelig; Säulen 3,8 → 5,2 m hoch, Kristalle länger je Radius", grp: "Fels" },
        { id: "round", lab: "Rundung", min: 0, max: 1, step: 0.01, def: 0.35, law: "Wadell 1932 — eckig (gebrochen) bis gerundet (transportiert); Säulen wölben den Kopf, Kristalle stumpfen die Spitze", grp: "Fels" },
        { id: "rough", lab: "Rauheit", min: 0, max: 1, step: 0.01, def: 0.5, law: "fraktale Oberfläche (fBm) — Säulen: 40 → 82 Zellen im Feld (Abstand ∝ 1/Front, Goehring et al. 2009 PNAS, Lava Pe 0,3 ± 0,2), Kristalle: 12 → 26", grp: "Fels" },
        { id: "strat", lab: "Schichtung", min: 0, max: 1, step: 0.01, def: 0.15, law: "Sediment-Bänderung und Simse; Säulen grau → braun, Kristalle zonieren die Spitze zum Fuß", grp: "Fels" },
    ],
};
// DIE ACHSEN DER WÄHLSCHEIBE (huelle10 der Fels, B9 der Baum): die Zeile der Regler-Tafel ↔ der Dial des Rezepts (`pre.s`), den
// die Ableitung liest (`deriveParamsRock` · phyto-core `treeParams`). Eine Zeile ohne Achse (crownBase · whorlSpacing · flare) ist
// ein Feld des Phänotyps und ersetzt es nach der Ableitung.
var REGLER_ACHSE = {
    rock: [
        ["gen", "gen"],
        ["sph", "sph"],
        ["elong", "elong"],
        ["round", "rnd"],
        ["rough", "rgh"],
        ["strat", "str"],
    ],
    // apical bleibt Feld (ersetzt P.apical): als Dial kippt die Laubart unter 0,25 in den Busch (40 634 Dreiecke) und über 0,62
    // in einen leeren Bau (0) — die Ränder der Zeile hält nur das Feld im Budget (gate:regler-wirkt STUFEN)
    tree: [
        ["slim", "slim"],
        ["delta", "delta"],
        ["trop", "trop"],
        ["leafD", "leaf"],
    ],
};
function __achsenDerArt(pre) {
    return pre.panel === "rock" ? REGLER_ACHSE.rock : pre.kind === "tree" || pre.kind === "shrub" ? REGLER_ACHSE.tree : null;
}
// DIE PRÄGUNG IM RAUM DER WÄHLSCHEIBE (B9; Regan & Hamstra 1992: das Auge trennt Seitenverhältnisse ab 2–5 % — ein Zug, der beim
// ersten Griff um mehr springt, ist kein Regler): der Wert einer Achsen-Zeile IST ihr Dial; zieht die Hand eine (ov), leitet der
// Kern mit dem gezogenen Dial NEU ab — jedes Feld der Art folgt (Kronenansatz, Anlauf, Wurzeln, Tiefe und Wind aus `slim`; das
// Feld der Säulen, die Zahl der Kristalle) —, danach ersetzen die Feld-Zeilen ihr Feld (`__praegeP`). `P.basis` ist die Ableitung
// des Rezepts: die Emitter, die eine Achse unmittelbar lesen (der Kopf der Säule, die Spitze des Kristalls), messen den Zug an
// ihr. Ein ov gleich dem Dial des Rezepts (der Start der Zeile, `zeilenStart`) baut byte-gleich mit dem Bau ohne ov.
function zeilenGepraegt(pre, ov, ableitung) {
    const A = __achsenDerArt(pre),
        S = pre.s;
    const zug = A && ov ? A.filter(([id, dial]) => typeof ov[id] === "number" && Math.abs(ov[id] - S[dial]) > 1e-9) : [];
    if (!zug.length) return __praegeP(ableitung(S), ov, A);
    const D = Object.assign({}, S);
    for (const [id, dial] of zug) D[dial] = ov[id];
    const P = ableitung(D);
    P.basis = ableitung(S);
    return __praegeP(P, ov, A);
}
// DER START JEDER ZEILE (B9): der Wert der Art, von dem die Hand zieht — die Achse ihr Dial, das Feld sein Phänotyp (phyto-core
// `artPhaenotyp`, saat-frei). Reist im Buch (`book[id].start`, foundry-bruecke), die Werkstatt setzt jeden Regler darauf.
function zeilenStart(presetId) {
    const pre = PRESETS[presetId],
        A = pre && pre.s ? __achsenDerArt(pre) : null;
    if (!A) return null;
    const st = {};
    for (const [id, dial] of A) if (typeof pre.s[dial] === "number") st[id] = pre.s[dial];
    if (A === REGLER_ACHSE.tree && typeof pre.s.api === "number") st.apical = pre.s.api;
    const core = typeof self !== "undefined" && self.__phytoCore;
    if (A === REGLER_ACHSE.tree && core && typeof core.artPhaenotyp === "function") {
        const ph = core.artPhaenotyp(pre.s, pre);
        for (const k of ["crownBase", "whorlSpacing", "flare"]) if (typeof ph[k] === "number") st[k] = ph[k];
    }
    return st;
}
// DER NERV DES STARTS (B9): eine Zeile, deren Start außerhalb ihrer Spanne liegt, springt beim ersten Griff auf den Rand — O(1)
// je Zeile, wenn die Werkstatt die Tafel zeichnet; still (null) bis zum Bruch, dann der Satz für `_bruchMelden` mit Zeile, Start und
// Spanne (Täter: die Spanne der Zeile in PARAMS_BY_KIND).
function zeilenStartHaelt(presetId, st, zeilen) {
    if (!st || !Array.isArray(zeilen)) return null;
    for (const z of zeilen) {
        const v = st[z.id];
        if (typeof v === "number" && (v < z.min - 1e-9 || v > z.max + 1e-9))
            return `REGLER: ${presetId}.${z.id} startet bei ${v.toFixed(3)} außerhalb ${z.min}–${z.max} — der erste Griff springt auf den Rand (Regan & Hamstra 1992: ab 2–5 % sichtbar) · Täter foundry-core PARAMS_BY_KIND (B9)`;
    }
    return null;
}
// DER NERV DER RINDE (B9; Carpentier, Giguère & Gaudreault 2018, BarkNet: die Rinde allein nennt die Art zu 97,81 % je Baum): ein
// Zug an einer Achsen-Zeile formt den Baum, er wechselt nie seine Art — die Rinde der gezogenen Dials ist die der Art (phyto-core
// `rindeDerArt`). Zwei Phänotypen, saat-frei, O(1) je Ruhe der Hand; still (null) bis zum Bruch, dann der Satz für `_bruchMelden`.
function zugRindeHaelt(presetId, ov) {
    const pre = PRESETS[presetId],
        A = pre && pre.s ? __achsenDerArt(pre) : null,
        core = typeof self !== "undefined" && self.__phytoCore;
    if (A !== REGLER_ACHSE.tree || !ov || !core || typeof core.artPhaenotyp !== "function") return null;
    const D = Object.assign({}, pre.s);
    for (const [id, dial] of A) if (typeof ov[id] === "number") D[dial] = ov[id];
    const art = core.artPhaenotyp(pre.s, pre).barkType,
        zug = core.artPhaenotyp(D, pre).barkType;
    if (art === zug) return null;
    const an = A.filter(([, dial]) => D[dial] !== pre.s[dial]).map(([id, dial]) => `${id} ${pre.s[dial]} → ${D[dial]}`);
    return `RINDE: ${presetId} wechselt am Zug (${an.join(", ")}) die Rinde ${art} → ${zug} — die Rinde trägt die Art (Carpentier et al. 2018: 97,81 % je Baum) · Täter phyto-core artPhaenotyp (B9)`;
}
// DIE PRÄGUNG AUF DEN P-VEKTOR (stoffe.K5#2, w13-jung-gestalt) — der EINE Weg eines `ov` in die Parameter, für den Körper
// (buildInstance) wie für den gefühlten Baum (skelettDerGestalt): jeder Schlüssel ersetzt sein Feld NACH der Ableitung (die
// Regler der Werkstatt, die Wald-Overrides), das Alter nie — `ov.alter` ist der Eingang der Ableitung (phyto-core
// `treeParams(…, alter)`: Tiefe, Kronenansatz, Anlauf, Blatt und der Schaft der Jugend aus EINER Hand), kein Feld. Bis
// w13-jung-gestalt schrieb die Prägung `P.alter` ein zweites Mal: ein Wuchs ohne die Jugend der Ableitung trug ihren Schaft
// doch (die Mutante der Sukzession [9, 2 928] statt [9, 2 933] Glieder, gate:stand-takt --brand; gate:phyto-core „Jugend").
function __praegeP(P, ov, achsen) {
    if (ov) for (const k of Object.keys(ov)) if (k !== "alter" && !(achsen && achsen.some((a) => a[0] === k))) P[k] = ov[k];
    return P;
}
// die Ableitung der Pflanze an einem Dial-Satz (der Dial-Kontext des Wirts, `__dials`, wie im Bau)
function __pflanzeAus(pre, alter) {
    return (D) => {
        const sD = __dials;
        __dials = D;
        try {
            return deriveParamsPlant(pre, alter);
        } finally {
            __dials = sD;
        }
    };
}
function buildInstance(presetId, seed, lod, ov) {
    const sS = subject,
        sSeed = SEED,
        sCur = CURRENT,
        sLod = __lod,
        sRock = __rockKind,
        sRNG = RNG,
        sDials = __dials;
    __lod = lod; // die Bau-Stufe, wie der Labor-Knopf sie setzt — ihr Rezept waehlt `stufenRezept` (EINE Bedeutung)
    SEED = seed;
    CURRENT = presetId;
    RNG = mulberry32(Math.floor(seed) >>> 0);
    __dials =
        (PRESETS[presetId] && PRESETS[presetId].s) ||
        null; /* Wald baut IMMER aus kanonischen Preset-Dials -- nicht aus dem, was das Studio-Panel zufaellig zeigt */
    const g = new THREE.Group();
    subject = g;
    try {
        const pre = PRESETS[presetId];
        if (pre.panel === "rock") {
            const P = zeilenGepraegt(pre, ov, (D) => {
                const sD = __dials;
                __dials = D;
                try {
                    return deriveParamsRock(pre);
                } finally {
                    __dials = sD;
                }
            });
            __rockKind = P.kind;
            emitRock(P);
        } else {
            // die Jugend-Gestalt (stoffe.K5#2) reist als Prägung `ov.alter` in die EINE Ableitung (phyto-core `treeParams`)
            const P = zeilenGepraegt(pre, ov, __pflanzeAus(pre, ov ? ov.alter : undefined)); // Regler der Werkstatt, Wald-Overrides (crownBase)
            if (P.kind === "flower") {
                const zeile = (PORTAL_RENDER_CONFIG.lod.budget.flower[lod] || {}).tris;
                try {
                    for (let versuch = 0; ; versuch++) {
                        emitFlower(P);
                        let n = 0;
                        g.traverse((o) => {
                            if (o.isMesh) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
                        });
                        if (!(n > zeile) || versuch === 4) break;
                        for (const c of g.children.slice()) {
                            g.remove(c);
                            if (c.geometry) c.geometry.dispose();
                        }
                        __blueteDetail *= Math.min(0.97, zeile / n);
                        RNG = mulberry32(Math.floor(seed) >>> 0); // derselbe Strom wie beim ersten Bau
                        __praegeP(Object.assign(P, deriveParamsPlant(pre)), ov);
                    }
                } finally {
                    __blueteDetail = 1;
                }
            }
            else if (P.kind === "grass") emitGrass(P);
            else if (WALDBODEN_EMIT[P.kind]) WALDBODEN_EMIT[P.kind](P);
            else if (P.kind === "tree" && lod <= 1) {
                // DIE STUFE HÄLT IHRE ZEILE (w28-stamm-krone): die Seiten-Zahl der Röhre folgt dem Budget, nie dem Radius. Das
                // Rinden-Gesetz gibt dem dickeren Stamm aus der Krone mehr Furchen und mit ihnen mehr Seiten (phyto-core
                // buildTubeGesetz) — steht die Stufe damit über ihrer Zeile
                // (`lod.budget.tree[stufe].tris`, ohne den Schatten-Teil: er trägt seine eigene), baut sie neu mit dem Detail
                // `P._roehreDetail` (jede Röhre trägt Seiten × Detail, nie unter fünf). Befund: die Birke trug an der L1 bei
                // apical 1 ihren Stamm mit 11 statt 10 Seiten über rund 90 Ringe — 2 968 Dreiecke gegen die Zeile 2 900
                // (gate:regler-wirkt). Derselbe Strom, derselbe Wuchs; ein Baum unter seiner Zeile baut einmal, byte-gleich.
                const zeile = (PORTAL_RENDER_CONFIG.lod.budget.tree[lod] || {}).tris;
                for (let versuch = 0, Pv = P; ; versuch++) {
                    emitTree(Pv);
                    let n = 0;
                    g.traverse((o) => {
                        if (o.isMesh && o.userData.__teil !== "schatten")
                            n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
                    });
                    if (!(n > zeile) || versuch === 4) {
                        if (Pv !== P) Object.assign(P, Pv);
                        break;
                    }
                    for (const c of g.children.slice()) {
                        g.remove(c);
                        if (c.geometry) c.geometry.dispose();
                    }
                    const detail = (Pv._roehreDetail || 1) * Math.min(0.97, zeile / n);
                    RNG = mulberry32(Math.floor(seed) >>> 0); // derselbe Strom wie beim ersten Bau
                    Pv = zeilenGepraegt(pre, ov, __pflanzeAus(pre, ov ? ov.alter : undefined));
                    Pv._roehreDetail = detail;
                }
            } else emitTree(P); // (der Grammatik-Beipack fuer den Analog-Satz fiel 05.10. — fern ist der Baum seine Karte)
            // DAS MASS DES BAUMS (K20, Beipack `__mass`, must-ignore): der Hub, um den der Schaft die Krone trägt (phyto-core
            // schaftHub, Vorlagen-Einheiten auf dem Byte-Raster). Der Wirt misst die Sichthöhe der SSE-Stufenwahl ohne ihn: das
            // Detail, das eine Stufe vereinfacht, ist die Krone, und sie wuchs in der Form-Höhe (der Hub kostete 7 Befehle).
            if (Number.isFinite(P._schaftHub)) g.userData.__mass = { schaftHub: __rasterZahl(P._schaftHub, 65536) };
        }
    } catch (e) {
        console.warn("Instanz", presetId, e);
    }
    g.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(g);
    if (isFinite(box.min.y) && box.min.y > 0.002) g.position.y -= box.min.y;
    __ausRaster(g);
    g.updateMatrixWorld(true);
    subject = sS;
    SEED = sSeed;
    CURRENT = sCur;
    __lod = sLod;
    __rockKind = sRock;
    RNG = sRNG;
    __dials = sDials;
    return g;
}

// DAS SKELETT DER GESTALT (K20, rein additiv): der Wuchs eines Baums oder Strauchs, wie buildInstance ihn für
// (presetId, seed, lod, ov) wächst — dieselben kanonischen Regler, derselbe Same und Strom (RNG = mulberry32(seed)),
// dieselbe Ableitung samt Prägung, dasselbe Stufen-Rezept und Blatt-Budget, der Totholz-Schnitt —, ohne Geometrie.
// Der Stamm liest es für den gefühlten Baum (Kollision): er IST der gezeichnete, nie ein zweites Individuum.
// Rückgabe { P, nodes } (nodes = growTreeNodes: segs · leaves · trunkR · runMeta · schaftHub), null für jede andere Art.
function skelettDerGestalt(presetId, seed, lod, ov) {
    const pre = PRESETS[presetId];
    if (!pre || (pre.kind !== "tree" && pre.kind !== "shrub")) return null;
    const core = typeof self !== "undefined" && self.__phytoCore;
    if (!core || typeof core.treeParams !== "function" || typeof core.stufenRezept !== "function")
        throw new Error("phyto-core fehlt — das Skelett der Gestalt wohnt im Gesetzbuch (Ladereihenfolge)");
    // dieselbe Prägung wie der gezeichnete Baum: die Achsen-Zeilen sind Dials der Ableitung (`zeilenGepraegt`, B9)
    const P = zeilenGepraegt(pre, ov, (d) =>
        core.treeParams(
            { api: d.api, delta: d.delta, slim: d.slim, trop: d.trop, leaf: d.leaf },
            seed,
            lod,
            pre,
            __weltSkalaArt(presetId),
            ov ? ov.alter : undefined,
            __gestaltenArt(presetId)
        )
    );
    const nodes = __wuchsDerStufe(P, core.stufenRezept(P.kind, lod), mulberry32(Math.floor(seed) >>> 0));
    if (P.tot) __totholzSchnitt(nodes, P, seed);
    return { P, nodes };
}
__terrainCore.skelettDerGestalt = skelettDerGestalt;

// ════════════════════════════════════════════════════════════════════════════
// DIE EINE PIPE (V18.458) — DER GATTUNGS-BÄCKER-TISCH.
// Ein MESHFREI-Kern (Vertrag §8: er liefert GESETZE, keine Gestalt) wird von der
// PIPE gebacken: der Dispatch in der Foundry-Shell schlägt hier nach
// (BAKERS_BY_KIND[preset.kind]) statt einem Kern-buildInstance — tabellengetrieben
// (M8), kein Kern-spezifisches Literal, tetrapoda-core bleibt THREE-frei.
// Derselbe Bäcker läuft im Worker UND auf dem Stamm-Main-Thread — beide auf three r184 (w5-pipeline: der Faden lädt
// die Engine der Welt), EIN Gesetz, zwei Scheduler.
// ════════════════════════════════════════════════════════════════════════════

// Indizierter Merge (pos+nor+idx, Offsets verschoben) — bewusst pur (kein
// BufferGeometryUtils: r128 heißt mergeBufferGeometries, r184 mergeGeometries —
// die Pipe darf nicht an einer Namens-Drift der Addons hängen).
function __tierMergeGeos(geos, fuell) {
    let nv = 0,
        ni = 0,
        mitFarbe = 0;
    for (const g of geos) {
        nv += g.attributes.position.count;
        ni += g.index ? g.index.count : g.attributes.position.count;
        if (g.attributes.color) mitFarbe++;
    }
    // DIE FARBE REIST MIT (Welle 5): trägt ein Teil des Eimers Vertex-Farben (das Fell-Muster der Tiere, der Wurzel→
    // Spitze-Verlauf der Haar-Strähnen), füllen die übrigen mit der Stoff-Farbe (fuell, linear). Vorher fielen die
    // Farben beim Verschmelzen still: die Strähnen des Menschen verloren ihren Lab-Verlauf.
    if (mitFarbe && mitFarbe !== geos.length && !fuell) throw new Error("GELENK-GUSS: Farbe an " + mitFarbe + " von " + geos.length + " Teilen, keine Füll-Farbe");
    // DIE BINDUNG REIST MIT (S3): ein geskinnter Eimer (die gelenkige Grobstufe: Haut + starr gebundene Teile, Gewicht 1)
    // verschmilzt mit seinen Gewichten — jeder Teil zeigt auf dieselbe Bone-Ordnung.
    const mitHaut = geos.every((g) => g.attributes.skinIndex && g.attributes.skinWeight);
    // DER TON REIST MIT (mensch.K4): trägt jeder Teil des Eimers seinen Ton je Ecke (koerper `menschTon`), trägt ihn die Hülle
    const mitTon = geos.every((g) => g.attributes.aTon);
    // DAS KLEID REIST MIT (lebenszyklus#2): trägt ein Teil die Lage des Kleids (die Haut des Kitzes), tragen die übrigen Stärke 0
    const mitKleid = geos.some((g) => g.attributes.aKleid);
    const kleid = mitKleid ? new Float32Array(nv * 4) : null;
    const pos = new Float32Array(nv * 3);
    const nor = new Float32Array(nv * 3);
    const col = mitFarbe ? new Float32Array(nv * 3) : null;
    const ton = mitTon ? new Float32Array(nv) : null;
    const sIx = mitHaut ? new Float32Array(nv * 4) : null;
    const sGw = mitHaut ? new Float32Array(nv * 4) : null;
    const idx = new Uint32Array(ni);
    let vo = 0,
        io = 0;
    for (const g of geos) {
        pos.set(g.attributes.position.array, vo * 3);
        nor.set(g.attributes.normal.array, vo * 3);
        const c = g.attributes.position.count;
        if (col && g.attributes.color) col.set(g.attributes.color.array, vo * 3);
        else if (col) for (let i = 0; i < c; i++) col.set(fuell, (vo + i) * 3);
        if (ton) ton.set(g.attributes.aTon.array, vo);
        if (kleid && g.attributes.aKleid) kleid.set(g.attributes.aKleid.array, vo * 4);
        if (mitHaut) {
            sIx.set(g.attributes.skinIndex.array, vo * 4);
            sGw.set(g.attributes.skinWeight.array, vo * 4);
        }
        if (g.index) {
            const ia = g.index.array;
            for (let i = 0; i < ia.length; i++) idx[io + i] = ia[i] + vo;
            io += ia.length;
        } else {
            for (let i = 0; i < c; i++) idx[io + i] = vo + i;
            io += c;
        }
        vo += c;
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    out.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    if (col) out.setAttribute("color", new THREE.BufferAttribute(col, 3));
    if (ton) out.setAttribute("aTon", new THREE.BufferAttribute(ton, 1));
    if (kleid) out.setAttribute("aKleid", new THREE.BufferAttribute(kleid, 4));
    if (mitHaut) {
        out.setAttribute("skinIndex", new THREE.BufferAttribute(sIx, 4));
        out.setAttribute("skinWeight", new THREE.BufferAttribute(sGw, 4));
    }
    out.setIndex(new THREE.BufferAttribute(idx, 1));
    return out;
}
// DAS FELL-MUSTER IM OFEN (Welle 5): tetrapoda fellFarbe (sRGB je Ort und Gelenk) → linear (FARB-GESETZ). gelenke(i)
// liefert je Vertex [[Gelenk-Name, Gewicht], …] — die Haut mischt über ihre Bone-Gewichte, starre Teile tragen eins.
function __tierLin(c) {
    const f = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
    return [f(c[0] / 255), f(c[1] / 255), f(c[2] / 255)];
}
function __tierMusterFarben(kern, P, M, pa, gelenke, matrix) {
    const n = pa.count;
    const out = new Float32Array(n * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
        v.fromBufferAttribute(pa, i);
        if (matrix) v.applyMatrix4(matrix);
        let r = 0,
            g = 0,
            b = 0,
            w = 0;
        for (const [name, gw] of gelenke(i)) {
            if (!(gw > 0)) continue;
            const c = kern.fellFarbe(P, M, v.x, v.y, v.z, name);
            r += gw * c[0];
            g += gw * c[1];
            b += gw * c[2];
            w += gw;
        }
        const lc = __tierLin([r / w, g / w, b / w]);
        out[i * 3] = lc[0];
        out[i * 3 + 1] = lc[1];
        out[i * 3 + 2] = lc[2];
    }
    return out;
}
// DAS KLEID DES KITZES JE ECKE (Karte 2 lebenszyklus#2): die Lage im Raster der Flecken (tetrapoda `kleidLage` → aKleid.xyz) und die
// Stärke des Kleids über die Gelenk-Gewichte (`fellKleid` → aKleid.w) — den Fleck rechnet der Stoff je Pixel (`kleidFeld`), nie die
// Ecken-Farbe. null ohne Kleid: kein anderes Tier trägt das Attribut (die Goldens bleiben byte-gleich).
function __tierKleidLagen(kern, P, M, pa, gelenke, matrix) {
    if (!(P && P.jungKleid > 0)) return null;
    if (!kern || typeof kern.kleidLage !== "function" || typeof kern.fellKleid !== "function")
        throw new Error("TIER-KLEID: das Kitz trägt ein Kleid, der Kern kein kleidLage/fellKleid");
    const n = pa.count;
    const out = new Float32Array(n * 4);
    const v = new THREE.Vector3();
    let traegt = false;
    for (let i = 0; i < n; i++) {
        v.fromBufferAttribute(pa, i);
        if (matrix) v.applyMatrix4(matrix);
        let s = 0,
            w = 0;
        for (const [name, gw] of gelenke(i)) {
            if (!(gw > 0)) continue;
            s += gw * kern.fellKleid(P, name);
            w += gw;
        }
        const L = kern.kleidLage(P, M, v.x, v.y, v.z);
        out[i * 4] = L[0];
        out[i * 4 + 1] = L[1];
        out[i * 4 + 2] = L[2];
        out[i * 4 + 3] = w > 0 ? s / w : 0;
        if (out[i * 4 + 3] > 0) traegt = true;
    }
    return traegt ? out : null;
}
// Die Gelenk-Gewichte einer geskinnten Hülle (Index → Name über die Bone-Ordnung).
function __tierHautGelenke(geo, skinJoints) {
    const si = geo.attributes.skinIndex.array,
        sw = geo.attributes.skinWeight.array;
    return (i) => [0, 1, 2, 3].map((k) => [skinJoints[si[i * 4 + k]], sw[i * 4 + k]]);
}

// Ein Strähnen-BLOCK aus einer Streu-Spec (die Haar-Streu des Menschen; deterministischer LCG, nie
// Math.random — Welt-Substanz-Gesetz): n Strähnen über dem Ellipsoid
// (Lab-Mathe verbatim: phi/theta-Streu, Richtungs-Jitter, Längen-Quantisierung),
// Kreuz-Quads mit WURZEL→SPITZE-Farbverlauf als Vertex-Daten (der Lab-Shader
// mischte fast-schwarz→Ton über aStrandY — hier reist es als Farbe, kein Shader).
// DIE LIEGENDE STRÄHNE (haar.K2, koerper HAAR_STRICH — eine Schalen-Zeile mit `liegt` [Höhe der Wurzel, Höhe der Spitze]): die
// Strähne wurzelt auf der Schale (gleich dicht je Fläche) und LIEGT auf ihr — EIN Band (zwei Dreiecke) von der Wurzel zur Spitze,
// die Breite quer zur Sehne in der Fläche. Die Spitze sucht der Strich in zwei Schritten über die Wölbung: je Schritt ein halbes
// l in die Richtung davor, zurück auf die Schale getragen (vom Zentrum aus). Der Strich der Wurzel ist die
// Zeile `d` (Streuung × `streu`) in der Fläche, an Seite und Hinterkopf mit der Schwere (`faellt`). Die Normale kippt quer zur
// Kante (`rund`, rad: die Strähne ist rund). Ihr Ton: die Locke (`locke` [Zahl je Umlauf, ±], der Sektor ihres Azimuts) × die
// Strähne (`ton` ±, ein eigener Strom — die Lage der Strähnen bleibt die des alten Stroms), die Wurzel auf `wurzel` (Vorgabe 0,12).
// Bis haar.K2 stand jede Strähne als Kreuz-Karte in `d` von der Schale ab: vorn tauchte sie in die Kappe, hinten stand sie dem
// Blick entgegen — das Bild zeigte das Raster der Kappe (die Kopf-Haut) statt Strähnen.
function __streuGeo(row, seed, tonRGB, zone) {
    // die Lage der Strähnen zieht der Strom der Strähnen (samen-core `haarStrom`, Alt-Formel ANSI-C-LCG), der Ton der Strom der Welt
    // (`samenStromRoh`, E1) ab dem Ton-Start (`samenOrt.haarTon`) — byte-gleich den Formeln, die hier standen (einheit5)
    const S = samenKern(),
        rnd = S.haarStrom(seed >>> 0 || 1);
    const rndTon = samenRoh(S.samenOrt.haarTon(seed));
    const pos = [];
    const col = [];
    const idx = [];
    const q = new THREE.Quaternion();
    const AB = new THREE.Vector3(0, -1, 0);
    const d = new THREE.Vector3();
    const v = new THREE.Vector3();
    const wz = row.wurzel != null ? row.wurzel : 0.12;
    const tonJ = row.ton > 0 ? row.ton : 0;
    const rootC = [tonRGB[0] * wz, tonRGB[1] * wz, tonRGB[2] * wz];
    // V18.462 — ZEILEN-ARTEN (Frisuren-Gesetz): "streu" = Kalotten-Schale
    // (Default, RNG-Reihenfolge UNVERÄNDERT — die Fell-Streu ist eingefroren),
    // + `radial:1` (Richtung = Schalen-Normale, afro), "quaste" = Punkt-Büschel
    // mit Box-Streuung (Zopf), "knoten" = volle Kugel-Schale radial (Dutt).
    // `lj` = Längen-Streuung (Default 0.015 wie bisher).
    const art = row.art === "quaste" || row.art === "knoten" ? row.art : "streu";
    const lj = row.lj != null ? row.lj : 0.015;
    const liegt = art === "streu" && !row.radial && Array.isArray(row.liegt) ? row.liegt : null;
    const streu = row.streu != null ? row.streu : 1;
    const rund = row.rund != null ? row.rund : 0;
    const faellt = row.faellt != null ? row.faellt : 0;
    const lk = Array.isArray(row.locke) && row.locke[0] >= 1 ? row.locke : null;
    const nor = [];
    // die Schale der liegenden Strähne: Halbachsen, ein Punkt zurück auf sie (vom Zentrum) samt Normale, das Rückgrat — nur die
    // liegende Zeile trägt eine Schale (`r`, `sc`); die Quaste (Zopf) trägt ihre Box, ohne Schale brach ihr Guss (zopf L0: TypeError,
    // der Bewohner mit Zopf fiel aus dem Dorf, und die Werkbank wartete am Dorf bis zur Frist: gate:licht-weg:echt, gate:naesse:echt)
    const ax = liegt ? row.r * row.sc[0] : 0,
        ay = liegt ? row.r * row.sc[1] : 0,
        az = liegt ? row.r * row.sc[2] : 0;
    const auf = (p, nn) => {
        const x = (p.x - row.c[0]) / ax,
            y = (p.y - row.c[1]) / ay,
            z = (p.z - row.c[2]) / az;
        const k = 1 / Math.sqrt(x * x + y * y + z * z);
        p.set(row.c[0] + x * k * ax, row.c[1] + y * k * ay, row.c[2] + z * k * az);
        nn.set((x * k) / ax, (y * k) / ay, (z * k) / az).normalize();
    };
    const R = liegt ? [0, 1, 2].map(() => ({ p: new THREE.Vector3(), n: new THREE.Vector3(), f: new THREE.Vector3() })) : null;
    const tang = (f, n) => f.addScaledVector(n, -f.dot(n));
    let sN = 0;
    for (let j = 0; j < row.n; j++) {
        const phi = rnd() * Math.PI;
        const theta = rnd() * Math.PI * 2;
        const jx = (rnd() - 0.5) * 0.4;
        const jy = (rnd() - 0.5) * 0.3;
        const jz = (rnd() - 0.5) * 0.4;
        const qr = rnd();
        let px, py, pz;
        if (liegt) {
            // die Wurzeln gleich dicht auf der Fläche (cos φ gleichverteilt aus demselben Zug), nie gehäuft am Scheitel, bis unter den
            // Äquator der Schale — wo die Haut sie verdeckt, entscheidet ihr Feld (`haut`, unten)
            const cph = 1 - (2 * phi) / Math.PI;
            if (cph < -0.5) continue;
            const sph = Math.sqrt(Math.max(0, 1 - cph * cph));
            const l = Math.round((row.l + qr * lj) / 0.004) * 0.004;
            if (l <= 0) continue;
            // DIE LOCKE (`locke` [Zahl je Umlauf, Ton ±]): Strähnen mit benachbarter Wurzel kleben zur Locke und teilen ihren Ton —
            // die Locke ist der Sektor ihres Azimuts (die Meridiane der Schale laufen mit dem Strich: über die Stirn zurück, am
            // Hinterkopf hinab), ihr Ton ein Hash ihrer Nummer; die Strähne streut darin um ±`ton`
            let f = tonJ ? 1 + tonJ * (2 * rndTon() - 1) : 1;
            if (lk) {
                const i = Math.floor((theta / (2 * Math.PI)) * lk[0]) % lk[0];
                f *= 1 + lk[1] * (2 * S.samenOrt.locke(seed, i) - 1);
            }
            const [r0, r1, r2] = R;
            r0.p.set(row.c[0] + ax * sph * Math.cos(theta), row.c[1] + ay * cph, row.c[2] + az * sph * Math.sin(theta));
            auf(r0.p, r0.n);
            // DIE SCHWERE (`faellt`): am Hinterkopf zieht sie den Strich nach unten (mit dem Anteil der Normale nach hinten), an der
            // Seite und über der Stirn nie — dort läuft der Strich zurück (an der Schläfe zog sie ihn als Strich vor das Gesicht)
            const sw = faellt * Math.max(0, -r0.n.z);
            tang(r0.f.set(row.d[0] + jx * streu, row.d[1] + jy * streu - sw, row.d[2] + jz * streu), r0.n);
            if (r0.f.lengthSq() < 1e-8) tang(r0.f.set(0, -1, 0), r0.n);
            r0.f.normalize();
            // je Schritt: der Strich davor, auf die Schale getragen — sie trägt die Strähne bis in den Kopf (dort verdeckt sie die
            // Haut); eine Strähne, die frei fiel, wo die Schale sich unter den Kopf wendet, hing an der Schläfe als Strich vor dem Gesicht
            for (let k = 1; k < 3; k++) {
                const [a, b] = [R[k - 1], R[k]];
                b.p.copy(a.p).addScaledVector(a.f, l / 2);
                auf(b.p, b.n);
                tang(b.f.copy(b.p).sub(a.p), b.n);
                if (b.f.lengthSq() < 1e-8) b.f.copy(a.f);
                b.f.normalize();
            }
            // DIE ZONE DES HAARS (`zone`: trägt die Kopf-Haut dort den Ton der Kappe — die Regel ihrer Farbe, das nächste Primitiv):
            // liegt ein Ende außerhalb, sinkt es auf die Kappe (unter die Haut, die Strähne taucht an der Haarlinie ein); liegen beide
            // außerhalb, fällt die Strähne. Bis hier stach jede Strähne am Rand der Kappe um ihre Höhe aus der Haut (an Schläfe und
            // Stirn Striche vor dem Gesicht), und ein Drittel der Strähnen lag ganz unter ihr
            const unter = (g) => !!zone && !zone(g.p.x, g.p.y, g.p.z);
            const tief = [unter(r0), unter(r2)];
            if (tief[0] && tief[1]) continue;
            // das Band: EIN Glied von der Wurzel zur Spitze (die Wölbung unter ihm trägt ≤ l²/8R, unter der Höhe der Lage), quer
            // zur Sehne in der Fläche je Ende
            const b0 = sN * 4;
            r1.f.copy(r2.p).sub(r0.p);
            for (const [k, g] of [
                [0, r0],
                [1, r2],
            ]) {
                const h = tief[k] ? 0 : liegt[k];
                const w = k === 0 ? row.t * 1.8 : Math.max(0.001, row.t * 0.65);
                v.crossVectors(r1.f, g.n).normalize();
                const cc = k ? tonRGB : rootC;
                for (const s of [-1, 1]) {
                    pos.push(g.p.x + g.n.x * h + v.x * w * s, g.p.y + g.n.y * h + v.y * w * s, g.p.z + g.n.z * h + v.z * w * s);
                    col.push(cc[0] * f, cc[1] * f, cc[2] * f);
                    // DIE RUNDE STRÄHNE (`rund`, rad): die Normale kippt quer zum Strich zur Kante hin, wie die Fläche eines
                    // Zylinders — das Licht läuft quer über jede Strähne
                    nor.push(
                        g.n.x * Math.cos(rund) + v.x * s * Math.sin(rund),
                        g.n.y * Math.cos(rund) + v.y * s * Math.sin(rund),
                        g.n.z * Math.cos(rund) + v.z * s * Math.sin(rund)
                    );
                }
            }
            idx.push(b0, b0 + 1, b0 + 3, b0, b0 + 3, b0 + 2);
            sN++;
            continue;
        }
        if (art === "quaste") {
            px = row.c[0] + (phi / Math.PI - 0.5) * row.box[0];
            py = row.c[1] + (theta / (Math.PI * 2) - 0.5) * row.box[1];
            pz = row.c[2] + (qr - 0.5) * row.box[2];
            d.set(row.d[0] + jx * 0.3, row.d[1] + jy * 0.3, row.d[2] + jz * 0.3).normalize();
        } else if (art === "knoten") {
            const cph = phi / Math.PI - 0.5; // volle Kugel: cos(phi) gleichverteilt
            const sph = Math.sqrt(Math.max(0, 1 - 4 * cph * cph));
            const nx = sph * Math.cos(theta);
            const ny = 2 * cph;
            const nz = sph * Math.sin(theta);
            px = row.c[0] + row.r * row.sc[0] * nx;
            py = row.c[1] + row.r * row.sc[1] * ny;
            pz = row.c[2] + row.r * row.sc[2] * nz;
            d.set(nx + jx * 0.75, ny + jy * 0.75, nz + jz * 0.75).normalize();
        } else {
            if (Math.cos(phi) < -0.05) continue;
            if (row.radial) {
                d.set(Math.sin(phi) * Math.cos(theta) + jx, Math.cos(phi) + jy, Math.sin(phi) * Math.sin(theta) + jz).normalize();
            } else {
                d.set(row.d[0] + jx, row.d[1] + jy, row.d[2] + jz).normalize();
            }
            px = row.r * row.sc[0] * Math.sin(phi) * Math.cos(theta) + row.c[0] - d.x * 0.012;
            py = row.r * row.sc[1] * Math.cos(phi) + row.c[1] - d.y * 0.012;
            pz = row.r * row.sc[2] * Math.sin(phi) * Math.sin(theta) + row.c[2] - d.z * 0.012;
        }
        q.setFromUnitVectors(AB, d);
        const l = Math.round((row.l + qr * lj) / 0.004) * 0.004;
        if (l <= 0) continue;
        const w = row.t * 1.8,
            wt = Math.max(0.001, row.t * 0.65);
        const ecken = [
            [-w, 0, 0, 0],
            [w, 0, 0, 0],
            [wt, -l, 0, 1],
            [-wt, -l, 0, 1],
            [0, 0, -w, 0],
            [0, 0, w, 0],
            [0, -l, wt, 1],
            [0, -l, -wt, 1],
        ];
        const b = sN * 8;
        const f = tonJ ? 1 + tonJ * (2 * rndTon() - 1) : 1;
        for (const e of ecken) {
            v.set(e[0], e[1], e[2]).applyQuaternion(q);
            pos.push(v.x + px, v.y + py, v.z + pz);
            const cc = e[3] ? tonRGB : rootC;
            col.push(cc[0] * f, cc[1] * f, cc[2] * f);
        }
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3, b + 4, b + 5, b + 6, b + 4, b + 6, b + 7);
        sN++;
    }
    if (!sN) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    // die liegende Strähne trägt ihre Normale selbst (die Fläche der Schale, quer gekippt), die Kreuz-Karte die ihrer Dreiecke
    if (liegt) geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    else geo.computeVertexNormals();
    return geo;
}

// AUFS NIVEAU (S3, die gelenkige Grobstufe wirft für die feine): die Laplace-Glättung zieht jede gewölbte Fläche nach
// innen, um so mehr, je gröber das Raster ist (der Schwund wächst mit vox²) — auf dem Raster der Grobstufe (0,04 H) um
// Zentimeter, an den dünnen Läufen bis zur halben Dicke: der Wurf-Umriss der Grobstufe lag beim Wolf 7 % unter dem der
// feinen (IoU 0,92, Lauf und Pfote fehlten). Jede geglättete Ecke kehrt auf die Niveau-Fläche des Felds zurück (Newton
// über das trilineare Feld, Zentral-Gradient, je Schritt höchstens ½ Zelle): die Fläche bleibt glatt und liegt wieder auf
// dem Gesetz, ihre Dreiecke bleiben dieselben.
function __aufsNiveau(verts, f, nx, ny, nz, lo, vox, level) {
    const dy = nx,
        dz = nx * ny;
    for (const p of verts)
        for (let s = 0; s < 3; s++) {
            // das trilineare Feld und sein Gradient in EINEM Zugriff auf die acht Ecken der Zelle
            const gx = Math.min(nx - 1.000001, Math.max(0, (p[0] - lo[0]) / vox)),
                gy = Math.min(ny - 1.000001, Math.max(0, (p[1] - lo[1]) / vox)),
                gz = Math.min(nz - 1.000001, Math.max(0, (p[2] - lo[2]) / vox));
            const i = Math.floor(gx),
                j = Math.floor(gy),
                k = Math.floor(gz);
            const u = gx - i,
                v = gy - j,
                w = gz - k;
            const a = i + nx * (j + ny * k);
            const f000 = f[a],
                f100 = f[a + 1],
                f010 = f[a + dy],
                f110 = f[a + dy + 1],
                f001 = f[a + dz],
                f101 = f[a + dz + 1],
                f011 = f[a + dy + dz],
                f111 = f[a + dy + dz + 1];
            const c00 = f000 + (f100 - f000) * u,
                c10 = f010 + (f110 - f010) * u,
                c01 = f001 + (f101 - f001) * u,
                c11 = f011 + (f111 - f011) * u;
            const c0 = c00 + (c10 - c00) * v,
                c1 = c01 + (c11 - c01) * v;
            const d = c0 + (c1 - c0) * w - level;
            const ex = (((f100 - f000) * (1 - v) + (f110 - f010) * v) * (1 - w) + ((f101 - f001) * (1 - v) + (f111 - f011) * v) * w) / vox,
                ey = ((c10 - c00) * (1 - w) + (c11 - c01) * w) / vox,
                ez = (c1 - c0) / vox;
            const g2 = ex * ex + ey * ey + ez * ez;
            if (!(g2 > 1e-6)) break;
            const lim = (0.5 * vox) / Math.sqrt(g2);
            const t = Math.max(-lim, Math.min(lim, d / g2));
            p[0] -= t * ex;
            p[1] -= t * ey;
            p[2] -= t * ez;
        }
}

// DIE HAUT ZEICHNET IHR FELD (leben.evolution.fremde-physik S1): die Ecke der Surface-Nets liegt im Schwerpunkt der Kanten-Schnitte
// des RASTER-Felds (Gibson 1998, US 6 084 593: der Knoten im Flächen-Würfel, entspannt zur Mitte seiner Nachbarn) — das trilineare
// Raster, die Ecke im Schwerpunkt und die 2× Laplace-Glättung zogen jeden dünnen Lauf nach innen (Lauf-Fläche gegen das Feld bei
// 0,3 g: Wolf −28,7 %, Fuchs −32,2 %; die Steigung über g 1,00 statt 0,82). Ju, Losasso, Schaefer & Warren 2002 (Dual Contouring of
// Hermite Data, Gl. 1) setzen die Ecke ans Minimum von Σ (n_i·(x − p_i))² über die Kanten-Schnitte p_i und ihre Normalen n_i: auf die
// Tangential-Ebenen, an gewölbter Fläche AUSSERHALB. Hier liegt die Fläche im MITTEL auf dem Feld, weder ein- noch umschrieben (ein
// eingeschriebenes n-Eck trägt (n/2π)·sin(2π/n) der Kreisfläche — n = 12 Ecken um den Lauf: −4,5 %): (1) die Ecke auf die Null-Fläche
// des Felds OHNE Raster (`leser`, Newton entlang des Raster-Gradienten, je Schritt ≤ ½ Zelle), (2) der Mittel-Fit: je Dreieck das
// Feld an seinen drei Kanten-Mitten (die Mitten-Regel des Dreiecks, exakt für quadratische Felder), sein Mittel über den Fächer jeder
// Ecke (flächen-gewichtet) rückt die Ecke entlang des Gradienten auf 0. Gemessen am Netz der nahen Haut, 6 Gattungen × 0,3/1/3 g:
// Lauf-Fläche ÷ Feld 1,000 bis 1,009 (vorher 0,678 bis 0,965). Die Dreiecke bleiben dieselben.
// je Ecke ein Newton-Schritt und EIN Fit (4 Lesungen des Felds je Ecke): an allen sechs Gattungen bei 0,3 g +0,1 bis +0,9 % gegen das Feld;
// zwei und zwei (8 Lesungen) lagen kaum näher (Fuchs +0,5 statt +0,6 %) und kosteten das Doppelte
var AUFS_FELD = Object.freeze({ newton: 1, fit: 1 });
function __aufsFeld(verts, faces, f, nx, ny, nz, lo, vox, leser) {
    const nV = verts.length,
        R = { f, nx, ny, nz, lo },
        h = 0.5 * vox;
    const G = new Float64Array(nV * 3),
        gL = new Float64Array(nV);
    for (let i = 0; i < nV; i++) {
        const p = verts[i];
        // die Richtung: der Gradient des Rasters (ohne Lesung des Felds); der Wert: das Feld ohne Raster
        const gx = (__feldWert(R, vox, p[0] + h, p[1], p[2]) - __feldWert(R, vox, p[0] - h, p[1], p[2])) / vox,
            gy = (__feldWert(R, vox, p[0], p[1] + h, p[2]) - __feldWert(R, vox, p[0], p[1] - h, p[2])) / vox,
            gz = (__feldWert(R, vox, p[0], p[1], p[2] + h) - __feldWert(R, vox, p[0], p[1], p[2] - h)) / vox;
        const L = Math.sqrt(gx * gx + gy * gy + gz * gz);
        if (!(L > 1e-6)) continue;
        G[3 * i] = gx / L;
        G[3 * i + 1] = gy / L;
        G[3 * i + 2] = gz / L;
        gL[i] = L;
        for (let s = 0; s < AUFS_FELD.newton; s++) {
            const t = Math.max(-h, Math.min(h, leser(p[0], p[1], p[2]) / L));
            p[0] -= t * G[3 * i];
            p[1] -= t * G[3 * i + 1];
            p[2] -= t * G[3 * i + 2];
        }
    }
    // die Kanten des Netzes (jede EINMAL) und je Dreieck seine drei
    const kante = new Map(),
        kA = [],
        kB = [],
        fk = new Int32Array(faces.length * 3);
    for (let t = 0; t < faces.length; t++)
        for (let m = 0; m < 3; m++) {
            const a = faces[t][m],
                b = faces[t][(m + 1) % 3],
                key = a < b ? a * nV + b : b * nV + a;
            let id = kante.get(key);
            if (id === undefined) {
                id = kA.length;
                kante.set(key, id);
                kA.push(a);
                kB.push(b);
            }
            fk[3 * t + m] = id;
        }
    const fm = new Float64Array(kA.length),
        acc = new Float64Array(nV),
        w = new Float64Array(nV);
    for (let it = 0; it < AUFS_FELD.fit; it++) {
        for (let k = 0; k < kA.length; k++) {
            const a = verts[kA[k]],
                b = verts[kB[k]];
            fm[k] = leser((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
        }
        acc.fill(0);
        w.fill(0);
        for (let t = 0; t < faces.length; t++) {
            const fc = faces[t],
                A = verts[fc[0]],
                B = verts[fc[1]],
                C = verts[fc[2]];
            const ux = B[0] - A[0],
                uy = B[1] - A[1],
                uz = B[2] - A[2],
                vx = C[0] - A[0],
                vy = C[1] - A[1],
                vz = C[2] - A[2];
            const cx = uy * vz - uz * vy,
                cy = uz * vx - ux * vz,
                cz = ux * vy - uy * vx;
            const ar = Math.sqrt(cx * cx + cy * cy + cz * cz),
                m = (fm[fk[3 * t]] + fm[fk[3 * t + 1]] + fm[fk[3 * t + 2]]) / 3;
            for (let e = 0; e < 3; e++) {
                acc[fc[e]] += ar * m;
                w[fc[e]] += ar;
            }
        }
        for (let i = 0; i < nV; i++)
            if (w[i] > 0 && gL[i] > 0) {
                const p = verts[i],
                    t = Math.max(-h, Math.min(h, acc[i] / w[i] / gL[i]));
                p[0] -= t * G[3 * i];
                p[1] -= t * G[3 * i + 1];
                p[2] -= t * G[3 * i + 2];
            }
    }
}

// DER SCHNITT EINER FLÄCHE an der Ebene { n, d } (w21-leib-bau, n·p = d): was auf der Seite `oben` (n·p ≥ d, sonst ≤) liegt,
// bleibt; ein Dreieck über der Ebene wird an ihr geteilt (der Punkt jeder Kante entsteht EINMAL, beide Nachbarn teilen ihn), der
// Umlauf bleibt. Eine Ecke näher als 0,15 Zellen an der Ebene rückt auf sie (keine Splitter-Dreiecke). Der neue Rand liegt GENAU
// auf der Ebene; unbenutzte Ecken fallen. `achse` = { x, z, r }: es fällt nur das Stück jenseits der Ebene, dessen Rand an ihr
// die senkrechte Achse umschließt (sein Ring liegt mit der Mitte näher als r an ihr: der Hals) — jedes andere Stück jenseits der
// Ebene bleibt und hängt über die geteilten Kanten-Punkte am Rest (die Arme der Spreiz-Pose ragen neben dem Hals über die
// Naht). verts [[x, y, z]], faces [[a, b, c]] → { verts, faces }.
function __flaecheSchneiden(verts, faces, ebene, oben, vox, achse) {
    const [nx, ny, nz] = ebene.n,
        d0 = ebene.d;
    const s = (p) => nx * p[0] + ny * p[1] + nz * p[2] - d0;
    const V = verts.map((p) => {
        const e = s(p);
        return Math.abs(e) < 0.15 * vox ? [p[0] - e * nx, p[1] - e * ny, p[2] - e * nz] : p.slice();
    });
    const auf = V.map((p) => Math.abs(s(p)) < 1e-9); // die Ecke liegt auf der Ebene
    const drin = (i) => (oben ? s(V[i]) >= -1e-12 : s(V[i]) <= 1e-12);
    const punkte = new Map();
    const schnitt = (a, b) => {
        // eine Ecke auf der Ebene IST der Punkt ihrer Kanten (sonst läge ein zweiter an ihrer Stelle: entartete Dreiecke am Rand)
        if (auf[a]) return a;
        if (auf[b]) return b;
        const key = a < b ? a + ":" + b : b + ":" + a;
        if (!punkte.has(key)) {
            const A = V[a],
                B = V[b];
            const sa = s(A),
                sb = s(B);
            const t = sa / (sa - sb);
            const P = [A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1]), A[2] + t * (B[2] - A[2])];
            const e = s(P);
            punkte.set(key, V.push([P[0] - e * nx, P[1] - e * ny, P[2] - e * nz]) - 1);
            auf.push(true);
        }
        return punkte.get(key);
    };
    // jedes Dreieck an der Ebene geteilt: F diesseits, J jenseits (beide teilen die Punkte der Kante)
    const F = [],
        J = [];
    for (const fc of faces) {
        const d = fc.map(drin);
        const n = d[0] + d[1] + d[2];
        if (n === 3) F.push(fc);
        else if (n === 0) J.push(fc);
        else if (n === 1) {
            // die einsame Ecke vorn (der Umlauf bleibt): x drin, y und w draußen
            const k = d.indexOf(true);
            const [x, yy, w] = [fc[k], fc[(k + 1) % 3], fc[(k + 2) % 3]];
            const p = schnitt(x, yy),
                q = schnitt(x, w);
            F.push([x, p, q]);
            J.push([p, yy, w], [p, w, q]);
        } else {
            // die einsame Ecke draußen: w; x und yy drin
            const k = d.indexOf(false);
            const [w, x, yy] = [fc[k], fc[(k + 1) % 3], fc[(k + 2) % 3]];
            const p = schnitt(yy, w),
                q = schnitt(w, x);
            F.push([x, yy, p], [x, p, q]);
            J.push([p, w, q]);
        }
    }
    if (achse && J.length) {
        // die Stücke jenseits der Ebene (über ihre Kanten verbunden): es fällt, dessen Ring an der Ebene die Achse umschließt
        const wurzel = J.map((_, i) => i);
        const finde = (i) => {
            while (wurzel[i] !== i) i = wurzel[i] = wurzel[wurzel[i]];
            return i;
        };
        const kante = new Map();
        J.forEach((fc, t) => {
            for (let e = 0; e < 3; e++) {
                const a = fc[e],
                    b = fc[(e + 1) % 3];
                const key = a < b ? a + ":" + b : b + ":" + a;
                if (kante.has(key)) wurzel[finde(t)] = finde(kante.get(key));
                else kante.set(key, t);
            }
        });
        // je Stück die Mitte seiner Ecken an der Ebene (ohne sie: aller Ecken — eine Insel jenseits fällt, wenn sie über der Achse liegt)
        const stueck = new Map();
        J.forEach((fc, t) => {
            const w = finde(t);
            if (!stueck.has(w)) stueck.set(w, { t: [], x: 0, z: 0, n: 0, ax: 0, az: 0, an: 0 });
            const s = stueck.get(w);
            s.t.push(fc);
            for (const i of fc) {
                s.ax += V[i][0];
                s.az += V[i][2];
                s.an++;
                if (auf[i]) {
                    s.x += V[i][0];
                    s.z += V[i][2];
                    s.n++;
                }
            }
        });
        for (const s of stueck.values()) {
            const [mx, mz] = s.n ? [s.x / s.n, s.z / s.n] : [s.ax / s.an, s.az / s.an];
            if (!(Math.hypot(mx - achse.x, mz - achse.z) < achse.r)) F.push(...s.t);
        }
    }
    // ohne entartete Dreiecke (zwei Ecken zusammen: eine Ecke auf der Ebene)
    const G = F.filter((fc) => fc[0] !== fc[1] && fc[1] !== fc[2] && fc[0] !== fc[2]);
    const karte = new Int32Array(V.length).fill(-1);
    const out = [];
    for (const fc of G) for (const i of fc) if (karte[i] < 0) karte[i] = out.push(V[i]) - 1;
    return { verts: out, faces: G.map((fc) => fc.map((i) => karte[i])) };
}

// ── DIE HÜLLEN-MASCHINE DES OFENS (V18.497 — ein Gesetz für Mensch UND Tier): Feld → Surface-Nets
// (koerper-core, verbatim Lab) → Orientierung → 2× Laplace → [aufs Niveau] → CLR-Push → Gelenk-Gewichte → Geometrie.
// Der Aufrufer liefert das FELD (Mensch: Punkt-Splat + Closing · Tier: Primitiv-Füllung); zentren =
// [{j, c, d?}] je Teil-Primitiv (d(v) = eigener Abstand², sonst Zentrums-Abstand), skinJoints = Bone-
// Ordnung (null = ungeskinnte Hülle: die starren Kopf- und Hand-Häute), kandidaten(v) = optionale Vorauswahl der
// zentren, aufsNiveau = die geglätteten Ecken kehren auf die Niveau-Fläche des Felds zurück (__aufsNiveau), schnitt =
// { ebene: { n, d }, oben, achse } die Fläche endet an der Ebene (oben: was über ihr liegt, bleibt) — ihr Rand liegt GENAU auf
// ihr (`__flaecheSchneiden`, w21-leib-bau: die zwei Raster der EINEN Haut treffen sich dort). ──
// DIE HÜLLE IST MANNIGFALTIG (w28-leib-kanon Nummer 4c): Surface-Nets setzt EINE Ecke je Zelle — laufen zwei Blätter der Fläche
// durch dieselbe Zelle (ein dünner Hals des Felds, am Handgelenk), teilen sich vier Flächen eine Kante. Je Ecke ihre Fächer (die
// Flächen um sie, verbunden über Kanten mit genau zwei Flächen): jeder weitere Fächer erhält eine eigene Ecke an derselben Lage —
// die Blätter trennen sich, die Glättung danach führt jedes mit seinen Nachbarn. Bis hier trug die Haut des Mannes zwei solche
// Kanten am Handgelenk; der Kollaps nahm sie je nach Lage der Ecken, eine blieb als Flosse (gate:mensch-anatomie hautMehrfach).
function __huelleMannigfaltig(sn) {
    const V = sn.verts,
        F = sn.faces,
        kanten = new Map(),
        um = Array.from({ length: V.length }, () => []);
    const key = (a, b) => (a < b ? a * 4194304 + b : b * 4194304 + a);
    F.forEach((fc, t) => {
        for (let k = 0; k < 3; k++) {
            const kk = key(fc[k], fc[(k + 1) % 3]);
            kanten.set(kk, (kanten.get(kk) || 0) + 1);
            um[fc[k]].push(t);
        }
    });
    let neu = 0;
    for (let v = 0; v < um.length; v++) {
        const T = um[v];
        if (T.length < 2) continue;
        let nm = false;
        for (const t of T) for (const w of F[t]) if (w !== v && kanten.get(key(v, w)) > 2) nm = true;
        if (!nm) continue;
        // die Fächer um v: zwei Flächen gehören zusammen, wenn sie eine Kante (v, w) mit genau zwei Flächen teilen
        const fach = new Int32Array(T.length).fill(-1);
        let n = 0;
        for (let s = 0; s < T.length; s++) {
            if (fach[s] >= 0) continue;
            fach[s] = n;
            const stapel = [s];
            while (stapel.length) {
                const a = stapel.pop();
                for (let b = 0; b < T.length; b++) {
                    if (fach[b] >= 0) continue;
                    const geteilt = F[T[a]].filter((w) => w !== v && F[T[b]].indexOf(w) >= 0);
                    if (geteilt.some((w) => kanten.get(key(v, w)) === 2)) {
                        fach[b] = n;
                        stapel.push(b);
                    }
                }
            }
            n++;
        }
        for (let f = 1; f < n; f++) {
            const v2 = V.push(V[v].slice()) - 1;
            neu++;
            T.forEach((t, s) => {
                if (fach[s] !== f) return;
                // (die Kanten der Fläche wandern mit: die Zählung bleibt für die Ecken danach wahr)
                for (const w of F[t])
                    if (w !== v) {
                        kanten.set(key(v, w), kanten.get(key(v, w)) - 1);
                        kanten.set(key(v2, w), (kanten.get(key(v2, w)) || 0) + 1);
                    }
                F[t] = F[t].map((w) => (w === v ? v2 : w));
            });
        }
    }
    return neu;
}
function __huelleAusFeld(hk, f, nx, ny, nz, lo, vox, level, clr, zentren, skinJoints, eW, kandidaten, aufsNiveau, schnitt) {
    const sn = hk.surfaceNets(f, nx, ny, nz, level, lo[0], lo[1], lo[2], vox);
    if (!sn.verts.length || !sn.faces.length) return null;
    __huelleMannigfaltig(sn);
    // ORIENTIERUNG pro Hülle (das Lab-Mehrheitsvotum): Nets kann nach
    // INNEN wickeln — FrontSide cullt dann die ganze Hülle (unsichtbar).
    {
        let cx = 0,
            cy = 0,
            cz = 0;
        for (const v of sn.verts) {
            cx += v[0];
            cy += v[1];
            cz += v[2];
        }
        cx /= sn.verts.length;
        cy /= sn.verts.length;
        cz /= sn.verts.length;
        let vote = 0;
        for (const fc of sn.faces) {
            const A = sn.verts[fc[0]],
                Bv = sn.verts[fc[1]],
                C = sn.verts[fc[2]];
            const ux = Bv[0] - A[0],
                uy = Bv[1] - A[1],
                uz = Bv[2] - A[2];
            const vx = C[0] - A[0],
                vy = C[1] - A[1],
                vz = C[2] - A[2];
            const nx2 = uy * vz - uz * vy,
                ny2 = uz * vx - ux * vz,
                nz2 = ux * vy - uy * vx;
            vote += nx2 * (A[0] - cx) + ny2 * (A[1] - cy) + nz2 * (A[2] - cz) > 0 ? 1 : -1;
        }
        if (vote < 0) for (const fc of sn.faces) [fc[1], fc[2]] = [fc[2], fc[1]];
    }
    // 2× Laplace-Glättung (Nachbarn über Kanten):
    for (let it = 0; it < 2; it++) {
        const acc = new Float32Array(sn.verts.length * 3);
        const cnt = new Uint16Array(sn.verts.length);
        for (const fc of sn.faces)
            for (let e = 0; e < 3; e++) {
                const a = fc[e],
                    b = fc[(e + 1) % 3];
                acc[a * 3] += sn.verts[b][0];
                acc[a * 3 + 1] += sn.verts[b][1];
                acc[a * 3 + 2] += sn.verts[b][2];
                cnt[a]++;
                acc[b * 3] += sn.verts[a][0];
                acc[b * 3 + 1] += sn.verts[a][1];
                acc[b * 3 + 2] += sn.verts[a][2];
                cnt[b]++;
            }
        for (let i = 0; i < sn.verts.length; i++)
            if (cnt[i]) {
                const v = sn.verts[i],
                    k = 0.5 / cnt[i];
                v[0] = v[0] * 0.5 + acc[i * 3] * k;
                v[1] = v[1] * 0.5 + acc[i * 3 + 1] * k;
                v[2] = v[2] * 0.5 + acc[i * 3 + 2] * k;
            }
    }
    // aufsNiveau: der Leser des Felds ohne Raster (die Tier-Hülle, `__aufsFeld`) oder true (zurück aufs Raster, `__aufsNiveau`)
    if (typeof aufsNiveau === "function") __aufsFeld(sn.verts, sn.faces, f, nx, ny, nz, lo, vox, aufsNiveau);
    else if (aufsNiveau) __aufsNiveau(sn.verts, f, nx, ny, nz, lo, vox, level);
    if (schnitt) {
        const s = __flaecheSchneiden(sn.verts, sn.faces, schnitt.ebene, schnitt.oben, vox, schnitt.achse);
        sn.verts = s.verts;
        sn.faces = s.faces;
        if (!sn.faces.length) return null;
    }
    // CLR-PUSH: jeden Vertex entlang seiner Flächen-Normale nach AUSSEN
    // (die Vorlagen-Klarheit: Hülle ÜBER den Primitiven, kein Durchstoß).
    if (clr) {
        const VN = new Float32Array(sn.verts.length * 3);
        for (const fc of sn.faces) {
            const A = sn.verts[fc[0]],
                Bv = sn.verts[fc[1]],
                C = sn.verts[fc[2]];
            const ux = Bv[0] - A[0],
                uy = Bv[1] - A[1],
                uz = Bv[2] - A[2];
            const vx = C[0] - A[0],
                vy = C[1] - A[1],
                vz = C[2] - A[2];
            const nx2 = uy * vz - uz * vy,
                ny2 = uz * vx - ux * vz,
                nz2 = ux * vy - uy * vx;
            for (const vi of fc) {
                VN[vi * 3] += nx2;
                VN[vi * 3 + 1] += ny2;
                VN[vi * 3 + 2] += nz2;
            }
        }
        for (let i = 0; i < sn.verts.length; i++) {
            const L = Math.hypot(VN[i * 3], VN[i * 3 + 1], VN[i * 3 + 2]) || 1;
            sn.verts[i][0] += (VN[i * 3] / L) * clr;
            sn.verts[i][1] += (VN[i * 3 + 1] / L) * clr;
            sn.verts[i][2] += (VN[i * 3 + 2] / L) * clr;
        }
    }
    const nV = sn.verts.length;
    const pos = new Float32Array(nV * 3);
    for (let i = 0; i < nV; i++) {
        const v = sn.verts[i];
        pos[i * 3] = v[0];
        pos[i * 3 + 1] = v[1];
        pos[i * 3 + 2] = v[2];
    }
    const { sIdx, sWgt } = skinJoints ? __hautGewichte(sn.verts, zentren, skinJoints, eW, kandidaten) : {};
    const idx = new Uint32Array(sn.faces.length * 3);
    for (let i = 0; i < sn.faces.length; i++) {
        idx[i * 3] = sn.faces[i][0];
        idx[i * 3 + 1] = sn.faces[i][1];
        idx[i * 3 + 2] = sn.faces[i][2];
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    if (skinJoints) {
        geo.setAttribute("skinIndex", new THREE.BufferAttribute(sIdx, 4));
        geo.setAttribute("skinWeight", new THREE.BufferAttribute(sWgt, 4));
    }
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeVertexNormals();
    return geo;
}

// DAS FETT-DEPOT (studios.K1, koerper `fettDepot`): jede Ecke einer Hülle des Menschen um Σ Gewicht × Dicke ihres Gelenks
// (koerper MENSCH_FETT) × die Abweichung des Fetts vom Mittel entlang ihrer Normale — Rumpf und Becken vorn × (1 + bauch · n_z).
// Die Normalen danach frisch (der Stoff aus der Haut hebt entlang ihrer). Ohne Depot (das Mittel) rührt sie nichts an.
function __fettDepot(geo, depot, skinJoints) {
    const pa = geo && geo.attributes.position,
        na = geo && geo.attributes.normal,
        si = geo && geo.attributes.skinIndex,
        sw = geo && geo.attributes.skinWeight;
    if (!depot) return;
    if (!pa || !na || !si || !sw) throw new Error("FETT-DEPOT: die Hülle trägt keine Normale oder keine Gelenk-Gewichte (fail-closed)");
    for (let i = 0; i < pa.count; i++) {
        const s = __fettMass(depot, si.array, sw.array, i, na.getZ(i), skinJoints);
        if (s) pa.setXYZ(i, pa.getX(i) + na.getX(i) * s, pa.getY(i) + na.getY(i) * s, pa.getZ(i) + na.getZ(i) * s);
    }
    geo.computeVertexNormals();
}
// Das Maß des Fett-Depots an der Ecke i (die EINE Rechnung des Depots, `__fettDepot` und der Leib-Raum lesen sie): Σ Gewicht ×
// Dicke ihres Gelenks × (vorn: 1 + bauch · n_z) × die Abweichung vom Mittel; 0 ohne Depot.
function __fettMass(depot, siA, swA, i, nz, skinJoints) {
    if (!depot) return 0;
    let dk = 0;
    for (let k = 0; k < 4; k++) {
        const w = swA[i * 4 + k];
        if (!w) continue;
        const j = skinJoints[siA[i * 4 + k]];
        const g = depot.gelenk[j] || 0;
        dk += w * g * (depot.vorn.includes(j) ? 1 + depot.bauch * Math.max(0, nz) : 1);
    }
    return dk * depot.d;
}

// Gewichte: 1/d⁴ über Teil-Zentren (Lab-Bindung), aggregiert je Gelenk, Top-4 — je Ecke [x, y, z] (die Hüllen-Maschine; der
// Leib der Menge an den Ecken, die sein Kollaps lässt).
function __hautGewichte(verts, zentren, skinJoints, eW, kandidaten) {
    const nV = verts.length;
    const sIdx = new Float32Array(nV * 4);
    const sWgt = new Float32Array(nV * 4);
    for (let i = 0; i < nV; i++) {
        const v = verts[i];
        const jw = {};
        let sum = 0;
        for (const z of kandidaten ? kandidaten(v) : zentren) {
            const dx = v[0] - z.c[0],
                dy = v[1] - z.c[1],
                dz = v[2] - z.c[2];
            const d2 = z.d ? z.d(v) : dx * dx + dy * dy + dz * dz;
            const w = 1 / ((d2 + eW) * (d2 + eW));
            jw[z.j] = (jw[z.j] || 0) + w;
            sum += w;
        }
        const top = Object.keys(jw)
            .map((j) => [skinJoints.indexOf(j), jw[j] / sum])
            .filter((e) => e[0] >= 0 && e[1] > 0.03)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 4);
        let ts = 0;
        for (const t of top) ts += t[1];
        for (let k = 0; k < 4; k++) {
            sIdx[i * 4 + k] = top[k] ? top[k][0] : 0;
            sWgt[i * 4 + k] = top[k] ? top[k][1] / (ts || 1) : 0;
        }
    }
    return { sIdx, sWgt };
}

// DAS VOLUMEN EINER VEREINIGUNG (physik K1, rein additiv): geschlossene Dreiecks-Netze (je ein Feld der Ecken, je drei ein
// Dreieck, in EINEM Rahmen) im Raster h gezählt — je Netz und Strahl längs x die Kreuzungen, innen liegt, was zwischen zweien
// liegt; eine Zelle zählt einmal, gleich wie viele Netze sie decken. Leser: das Volumen des Leibs (`bakeMenschInstance`).
// DAS INNERE EINES ABSTANDS-FELDS (w28-leib-kanon, physik K1): die Punkte des Rasters, an denen das Feld der Haut (sdf: innen
// unter 0) innen liegt, × vox³ — der Leib, wie die Haut ihn zeichnet (`nimm(x, y, z)`: nur diese Punkte zählen).
function __feldInnen(F, vox, nimm) {
    let n = 0;
    for (let k = 0; k < F.nz; k++)
        for (let j = 0; j < F.ny; j++)
            for (let i = 0; i < F.nx; i++)
                if (F.f[i + F.nx * (j + F.ny * k)] < 0 && (!nimm || nimm(F.lo[0] + i * vox, F.lo[1] + j * vox, F.lo[2] + k * vox))) n++;
    return n * vox * vox * vox;
}
function __vereinigungsVolumen(netze, h) {
    const lo = [Infinity, Infinity, Infinity];
    const hi = [-Infinity, -Infinity, -Infinity];
    for (const T of netze)
        for (let i = 0; i < T.length; i += 3)
            for (let k = 0; k < 3; k++) {
                if (T[i + k] < lo[k]) lo[k] = T[i + k];
                if (T[i + k] > hi[k]) hi[k] = T[i + k];
            }
    if (!(hi[0] > lo[0] && hi[1] > lo[1] && hi[2] > lo[2])) return 0;
    const nx = Math.ceil((hi[0] - lo[0]) / h) + 1;
    const ny = Math.ceil((hi[1] - lo[1]) / h) + 1;
    const nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
    const voll = new Uint8Array(nx * ny * nz);
    const zelle = (w, d, n) => Math.min(n - 1, Math.max(0, Math.floor((w - lo[d]) / h)));
    for (const T of netze) {
        const kreuz = new Map();
        for (let t = 0; t + 8 < T.length; t += 9) {
            const ay = T[t + 1], az = T[t + 2], by = T[t + 4], bz = T[t + 5], cy = T[t + 7], cz = T[t + 8];
            const dd = (by - ay) * (cz - az) - (cy - ay) * (bz - az);
            if (Math.abs(dd) < 1e-14) continue;
            const j0 = zelle(Math.min(ay, by, cy), 1, ny), j1 = zelle(Math.max(ay, by, cy), 1, ny);
            const k0 = zelle(Math.min(az, bz, cz), 2, nz), k1 = zelle(Math.max(az, bz, cz), 2, nz);
            for (let j = j0; j <= j1; j++)
                for (let k = k0; k <= k1; k++) {
                    const y = lo[1] + (j + 0.5) * h + 1.1e-7, z = lo[2] + (k + 0.5) * h + 2.3e-7;
                    const u = ((y - ay) * (cz - az) - (cy - ay) * (z - az)) / dd;
                    const v = ((by - ay) * (z - az) - (y - ay) * (bz - az)) / dd;
                    if (u < 0 || v < 0 || u + v > 1) continue;
                    const key = j * nz + k;
                    let L = kreuz.get(key);
                    if (!L) kreuz.set(key, (L = []));
                    L.push(T[t] + u * (T[t + 3] - T[t]) + v * (T[t + 6] - T[t]));
                }
        }
        for (const [key, L] of kreuz) {
            L.sort((p, q) => p - q);
            const j = Math.floor(key / nz), k = key % nz;
            for (let m = 0; m + 1 < L.length; m += 2)
                for (let i = Math.max(0, Math.ceil((L[m] - lo[0]) / h - 0.5)); i <= Math.min(nx - 1, Math.floor((L[m + 1] - lo[0]) / h - 0.5)); i++)
                    voll[i + nx * (j + ny * k)] = 1;
        }
    }
    let n = 0;
    for (let i = 0; i < voll.length; i++) n += voll[i];
    return n * h * h * h;
}

// DER STOFF AUS DER HAUT (K45-2, das Lab-Gesetz `_garmentFromSkin` — „Kleidung wird AUS der Haut extrudiert", in den Ofen
// gezogen): die Region einer Zone ist die Haut, die ihren Teilen näher liegt als jedem anderen Teil — DIE GRENZE ist eine Linie,
// kein Saum aus Dreiecken (w21-leib-bau): je Haut-Ecke φ = d²(nächstes Teil außerhalb) − d²(nächstes Teil der Zone), über die
// Fläche `STOFF_SAUM.glatt` Runden gemittelt (die Knicke der Zellgrenzen runden sich), der Saum ist φ = 0 — jedes Dreieck über
// ihm wird an ihm geteilt (der Punkt jeder Kante EINMAL, Lage, Normale und Gewichte linear). Bis w21-leib-bau wählte der Ofen
// ganze Ecken (Mehrheit, Füllung) und glättete den Saum danach sechsmal: die Treppe der Dreiecke stand als Zacken am Bund und am
// Ärmel, und wo die Glättung den Stoff-Rand von der gezackten Haut-Kante zog, klaffte eine Kerbe bis ins Innere. Der Stoff ist
// die Region, jede Ecke um `dicke` entlang der Haut-Normale gehoben, mit IDENTISCHEN Gewichten. Rückgabe { geo, wahl } (wahl = die
// Haut-Ecken tief unter dem Stoff — in der Zone samt jedem Nachbarn: ihre Dreiecke fallen, die Haut reicht einen Ring unter den
// Saum) oder null.
// `nachLeser`: so viele Runden glättet der Ofen an jedem Saum-Ring den SCHUB des Lesers der Gestalt (koerper leibRelief,
// w28-leib-kanon): der Leser hebt jede Ecke um ihre Lappen und auf ihr Profil — entlang des Saums von Ecke zu Ecke verschieden,
// der Ring wurde wellig (saumUmlauf 4,42 gegen 3). Geglättet wird der Schub, nie die Lage: der Ring davor ist glatt, und ein
// gemittelter Ring zöge sich zusammen (die Haut träte über den Bund).
// DIE SPREIZ-POSE ALS FESTE DREHUNG (w28-leib-kanon Nummer 4c): der Mensch wird mit gehobenen Armen und leicht gespreizten Beinen
// gegossen („bake once in a spread pose"), jede Ecke kehrt per LBS in die Ruhe zurück. Die Spreizung je Gelenk ist eine FESTE Drehung
// um seine z-Achse — ihr cos und sin stehen hier als Zahlen (`w` der Winkel, gate:ofen-contract prüft cos/sin gegen ihn), zur
// Laufzeit ruft sie keine Transzendente. HIN: die lokale Matrix des Gelenks × die feste Drehung. ZURÜCK: je Knoten unter einem
// gespreizten Gelenk J das Delta G_J · Rᵀ · G_J⁻¹ (G_J der Rahmen von J in der Ruhe, Rᵀ die transponierte feste Drehung), sonst die
// Einheit. Bis hier drehte der Ofen `rotation.z += 1,05` (three: Euler → Quaternion über sin/cos des GESAMT-Winkels Ruhe + Spreizung)
// und invertierte die Spreiz-Matrix: das Byte jeder Hülle hing an ±1 ULP von cos und sin des Ruhe-Winkels (Plattform-Probe: die
// Wurzel-Haut, die Stoffe, die Hand; die erste Stelle der Spreiz-Guss und seine Rückkehr).
var SPREIZ_GESETZ = Object.freeze({
    arm1: Object.freeze({ w: 1.05, c: 0.49757104789172696, s: 0.867423225594017 }),
    "arm-1": Object.freeze({ w: -1.05, c: 0.49757104789172696, s: -0.867423225594017 }),
    hip1: Object.freeze({ w: 0.14, c: 0.9902159962126371, s: 0.1395431146442365 }),
    "hip-1": Object.freeze({ w: -0.14, c: 0.9902159962126371, s: -0.1395431146442365 }),
});
// die feste Drehung (oder ihre Transponierte) als Matrix4
function __spreizDreh(sg, transponiert) {
    const s = transponiert ? -sg.s : sg.s;
    return new THREE.Matrix4().set(sg.c, -s, 0, 0, s, sg.c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
}
// DER EINE LESER: `an` true stellt die Spreiz-Pose (jedes Gelenk trägt Ruhe × feste Drehung), false die Ruhe zurück; danach ist die
// Welt-Matrix des Baums neu
function __spreizPose(B, an) {
    for (const jn of Object.keys(SPREIZ_GESETZ)) {
        const nd = B.parts[jn];
        if (!nd) continue;
        if (an) {
            nd.updateMatrix();
            nd.matrix.multiply(__spreizDreh(SPREIZ_GESETZ[jn], false));
            nd.matrixAutoUpdate = false;
        } else nd.matrixAutoUpdate = true;
    }
    B.character.updateMatrixWorld(true);
}
// je Knoten das Delta Spreiz → Ruhe im Raum des Leibs (`invChar`: die Inverse der Welt-Matrix des Leibs), am Baum in der RUHE
function __spreizDelta(B, invChar, nd) {
    for (let c = nd; c && c !== B.character; c = c.parent)
        for (const jn of Object.keys(SPREIZ_GESETZ))
            if (B.parts[jn] === c) {
                const G = new THREE.Matrix4().multiplyMatrices(invChar, c.matrixWorld);
                return G.clone().multiply(__spreizDreh(SPREIZ_GESETZ[jn], true)).multiply(G.invert());
            }
    return new THREE.Matrix4();
}
var STOFF_SAUM = Object.freeze({ glatt: 8, saumGlatt: 2, nachLeser: 6 });
// DER SAUM-RING GLATT: an den Ecken der Kanten, die nur ein Dreieck trägt, der Schub seit `vor` (die Lagen vor dem Leser) je
// Runde auf die Mitte aus sich und seinen Saum-Nachbarn
function __saumRingGlatt(geo, vor, runden) {
    const pos = geo.attributes.position.array,
        idx = geo.index.array,
        m = pos.length / 3;
    const kanten = new Map();
    for (let t = 0; t < idx.length; t += 3)
        for (let e = 0; e < 3; e++) {
            const a = idx[t + e],
                b = idx[t + ((e + 1) % 3)];
            const k = a < b ? a * m + b : b * m + a;
            kanten.set(k, (kanten.get(k) || 0) + 1);
        }
    const saum = new Map();
    for (const [k, z] of kanten) {
        if (z !== 1) continue;
        const a = Math.floor(k / m),
            b = k - a * m;
        if (!saum.has(a)) saum.set(a, []);
        if (!saum.has(b)) saum.set(b, []);
        saum.get(a).push(b);
        saum.get(b).push(a);
    }
    const ecken = [...saum.keys()].sort((a, b) => a - b);
    const schub = new Float64Array(pos.length);
    for (const v of ecken) for (let d = 0; d < 3; d++) schub[v * 3 + d] = pos[v * 3 + d] - vor[v * 3 + d];
    for (let it = 0; it < runden; it++) {
        const neu = new Float64Array(ecken.length * 3);
        ecken.forEach((v, e) => {
            const nb = saum.get(v);
            for (let d = 0; d < 3; d++) {
                let s = schub[v * 3 + d];
                for (const q of nb) s += schub[q * 3 + d];
                neu[e * 3 + d] = s / (nb.length + 1);
            }
        });
        ecken.forEach((v, e) => {
            for (let d = 0; d < 3; d++) schub[v * 3 + d] = neu[e * 3 + d];
        });
    }
    for (const v of ecken) for (let d = 0; d < 3; d++) pos[v * 3 + d] = vor[v * 3 + d] + schub[v * 3 + d];
    return ecken.length;
}
// DER WEITE STOFF SPANNT SICH ÜBER DER GESTALT (w28-leib-nah; der Poncho — `kleidZonen` weite): nach dem Relief-Leser, über der
// Haut, wie die Welt sie zeichnet — 24 Schritte Laplace (λ 0,5) mit der Bedingung, nie näher an der Haut zu liegen als seine
// Hebung (`heb` je Ecke: der Weg von ihrem Punkt der Haut, gemessen längs seiner Richtung): die Mulde füllt sich, die Höhe
// hält; der Saum steht. Ein weiter Stoff zeichnet weder Muskel noch Bauchfalte nach.
function __stoffSpannt(geo, heb) {
    const pos = geo.attributes.position.array,
        I = geo.index.array,
        m = pos.length / 3;
    const kanten = new Map(),
        nb = new Array(m),
        saum = new Uint8Array(m);
    for (let t = 0; t < I.length; t += 3)
        for (let e = 0; e < 3; e++) {
            const a = I[t + e],
                b = I[t + ((e + 1) % 3)];
            const k = a < b ? a * m + b : b * m + a;
            kanten.set(k, (kanten.get(k) || 0) + 1);
            (nb[a] || (nb[a] = new Set())).add(b).add(I[t + ((e + 2) % 3)]);
        }
    for (const [k, z] of kanten) if (z === 1) saum[Math.floor(k / m)] = saum[k - Math.floor(k / m) * m] = 1;
    // die Haut unter jeder Stoff-Ecke (S), die Richtung ihrer Hebung (U) und ihr Betrag (dk)
    const S = new Float32Array(m * 3),
        U = new Float32Array(m * 3),
        dk = new Float32Array(m);
    for (let i = 0; i < m; i++) {
        dk[i] = Math.hypot(heb[i * 3], heb[i * 3 + 1], heb[i * 3 + 2]);
        for (let d = 0; d < 3; d++) {
            S[i * 3 + d] = pos[i * 3 + d] - heb[i * 3 + d];
            U[i * 3 + d] = dk[i] > 0 ? heb[i * 3 + d] / dk[i] : 0;
        }
    }
    const Q = new Float32Array(m * 3);
    for (let it = 0; it < 24; it++) {
        for (let i = 0; i < m; i++) {
            const A = saum[i] ? null : nb[i];
            let qx = pos[i * 3],
                qy = pos[i * 3 + 1],
                qz = pos[i * 3 + 2];
            if (A && A.size) {
                let ax = 0,
                    ay = 0,
                    az = 0;
                for (const j of A) {
                    ax += pos[j * 3];
                    ay += pos[j * 3 + 1];
                    az += pos[j * 3 + 2];
                }
                qx += 0.5 * (ax / A.size - qx);
                qy += 0.5 * (ay / A.size - qy);
                qz += 0.5 * (az / A.size - qz);
                const h = (qx - S[i * 3]) * U[i * 3] + (qy - S[i * 3 + 1]) * U[i * 3 + 1] + (qz - S[i * 3 + 2]) * U[i * 3 + 2];
                if (h < dk[i]) {
                    qx += (dk[i] - h) * U[i * 3];
                    qy += (dk[i] - h) * U[i * 3 + 1];
                    qz += (dk[i] - h) * U[i * 3 + 2];
                }
            }
            Q[i * 3] = qx;
            Q[i * 3 + 1] = qy;
            Q[i * 3 + 2] = qz;
        }
        pos.set(Q);
    }
}
// DIE HAUT UNTER DEM STOFF LIEGT UNTER IHM (mensch-nah, mensch.leib.stoff#1): der Guss zeichnet die Haut nicht, die der Stoff
// ganz deckt (unten, `hautImStoff`) — doch der Rand dieser Maske (die Ecken mit einem Nachbarn außerhalb der Region, der Kragen am
// Hals, der Bund unter dem Saum, wo die Hose zur Haut ausläuft) blieb, wo der Relief-Leser und das Spannen ihn ließen: am Ofen L0
// in der Ruhe 13–20 Haut-Ecken je Same VOR ihrem Stoff (bis 1,8 cm am Hals), in jeder Pose durch ihn. Die Pipelines der Figuren
// (Körper-Maske plus Einziehen der Haut unter der Hülle, wie das „Hide Inner Mesh"/Conform der Charakter-Werkzeuge) schieben nie
// den Stoff hinaus: die verdeckte Haut weicht nach innen. DAS GESETZ: jede Haut-Ecke, deren nächste Stoff-Ecke (Radius `R`, seitlich
// unter `quer`) mit ihr EIN Verformungsfeld teilt (ein gemeinsamer Knochen der Gewichte — die Haut, aus der der Stoff stieg; der
// Arm neben dem Hemd teilt keinen und bleibt) und die weniger als die Lage des Stoffs (`__lage`, seine Dicke) unter ihm liegt,
// rückt längs der Normale des Stoffs auf genau diese Tiefe: Haut und Stoff tragen dieselben Gewichte, die Tiefe reist mit jeder
// Pose. In Körper-Einheiten (1 E ≈ 0,3 m). Antwort: die Zahl der gerückten Ecken.
var HAUT_UNTER_STOFF = Object.freeze({ R: 0.15, quer: 0.06, runden: 3, fluss: [0.8, 0.8, 0.8] });
function __hautUnterStoff(hg, stoffe, ring) {
    const P = hg.attributes.position.array,
        HI = hg.attributes.skinIndex.array,
        HW = hg.attributes.skinWeight.array,
        n = P.length / 3,
        R = HAUT_UNTER_STOFF.R,
        Q2 = HAUT_UNTER_STOFF.quer * HAUT_UNTER_STOFF.quer;
    const best = new Float64Array(n).fill(R * R),
        wer = new Int32Array(n).fill(-1),
        von = new Int32Array(n).fill(-1);
    stoffe.forEach((s, si) => {
        const S = s.geometry.attributes.position.array,
            m = S.length / 3,
            gitter = new Map(),
            zelle = (x, y, z) => Math.floor(x / R) + "," + Math.floor(y / R) + "," + Math.floor(z / R);
        for (let j = 0; j < m; j++) {
            const k = zelle(S[j * 3], S[j * 3 + 1], S[j * 3 + 2]);
            const L = gitter.get(k);
            if (L) L.push(j);
            else gitter.set(k, [j]);
        }
        for (let i = 0; i < n; i++) {
            const x = P[i * 3],
                y = P[i * 3 + 1],
                z = P[i * 3 + 2],
                cx = Math.floor(x / R),
                cy = Math.floor(y / R),
                cz = Math.floor(z / R);
            for (let a = -1; a <= 1; a++)
                for (let b = -1; b <= 1; b++)
                    for (let c = -1; c <= 1; c++) {
                        const L = gitter.get(cx + a + "," + (cy + b) + "," + (cz + c));
                        if (L)
                            for (const j of L) {
                                const ex = S[j * 3] - x,
                                    ey = S[j * 3 + 1] - y,
                                    ez = S[j * 3 + 2] - z,
                                    d2 = ex * ex + ey * ey + ez * ez;
                                if (d2 < best[i]) [best[i], wer[i], von[i]] = [d2, j, si];
                            }
                    }
        }
    });
    // die Ecken des Rings der Naht (Kopf ↔ Leib, `ringLage`) liegen auf der Haut des Kopfs und rücken nie
    const amRing = (i) => {
        if (!ring) return false;
        for (let r = 0; r < ring.length; r += 3)
            if (
                Math.abs(ring[r] - P[i * 3]) +
                    Math.abs(ring[r + 1] - P[i * 3 + 1]) +
                    Math.abs(ring[r + 2] - P[i * 3 + 2]) <
                1e-6
            )
                return true;
        return false;
    };
    let gerueckt = 0;
    for (let i = 0; i < n; i++) {
        if (wer[i] < 0 || amRing(i)) continue;
        const s = stoffe[von[i]],
            ga = s.geometry.attributes,
            j = wer[i];
        let teilt = false;
        for (let k = 0; k < 4 && !teilt; k++)
            if (HW[i * 4 + k] > 0)
                for (let l = 0; l < 4; l++)
                    if (ga.skinWeight.array[j * 4 + l] > 0 && ga.skinIndex.array[j * 4 + l] === HI[i * 4 + k])
                        teilt = true;
        if (!teilt) continue;
        const N = ga.normal.array,
            S = ga.position.array;
        const dx = P[i * 3] - S[j * 3],
            dy = P[i * 3 + 1] - S[j * 3 + 1],
            dz = P[i * 3 + 2] - S[j * 3 + 2];
        const h = dx * N[j * 3] + dy * N[j * 3 + 1] + dz * N[j * 3 + 2];
        const lage = s.userData.__lage || 0;
        if (dx * dx + dy * dy + dz * dz - h * h >= Q2) continue;
        // das Feld des Stoffs: die verdeckte Haut trägt die Gewichte ihrer Stoff-Ecke (der Kollaps vereinfachte beide je für sich,
        // ihre Gewichte liefen auseinander — 1,00 gegen 0,95/0,05 —, und jede Pose zog die Haut durch den Stoff, die in der Ruhe lag)
        for (let c = 0; c < 4; c++)
            [HI[i * 4 + c], HW[i * 4 + c]] = [ga.skinIndex.array[j * 4 + c], ga.skinWeight.array[j * 4 + c]];
        if (h <= -lage) continue;
        const k = -lage - h;
        for (let d = 0; d < 3; d++) P[i * 3 + d] += k * N[j * 3 + d];
        gerueckt++;
    }
    if (gerueckt) {
        hg.attributes.position.needsUpdate = true;
        hg.computeVertexNormals();
    }
    return gerueckt;
}
// DIE HAUT HÄLT DIE PRÜFUNG DES TUCHS (mensch-nah, mensch.leib.stoff#1): der Wirt legt das Tuch in der Ruhe über seine Haut
// (koerper `tuchDrapieren`, TUCH_GESETZ: jede Tuch-Ecke liegt `luftM` über der Halb-Ebene jeder Haut-Ecke im Band um ihre nächste,
// Radius `hautM`) — der Guss lieferte ein Tuch, das sie an 556–758 Ecken je Leib verletzte (Same k2-stoff:3, Ofen L0): die Haut
// der Zeile ist grob (eine Ecke je ~3 cm), die Halb-Ebene einer seitlichen Ecke steht über dem gewölbten Leib (d²/2r ≈ 2 mm bei
// 2,5 cm und 15 cm Radius), und die Lage des Stoffs ist 4,7 mm. Was vier Runden Heben nicht löste, setzte der Rückfall der Falte
// auf eine andere Haut-Ecke — 180 Tuch-Ecken um 1–3,6 cm versetzt, am Kragen, an der Schulter, am Bund: dort lag die Haut vor
// dem Stoff. Dasselbe Gesetz von der anderen Seite: die verdeckte Haut (sie teilt einen Knochen mit der Tuch-Ecke) weicht längs
// IHRER Normale, bis jede Tuch-Ecke ihres Bands die Prüfung mit der Höhe des Rückfalls (1,5 · luftM) hält; das Tuch bleibt die
// Gestalt des Gusses. Gerechnet in Metern wie der Wirt (`skala` = Wurzel-Skala × leibMassstab, die Normale wie `_tuchBind`).
function __hautUnterTuch(hg, stoffe, ring, skala, G) {
    const P = hg.attributes.position.array,
        Nh = hg.attributes.normal.array,
        HI = hg.attributes.skinIndex.array,
        HW = hg.attributes.skinWeight.array,
        n = P.length / 3,
        R = G.hautM,
        ziel = 1.5 * G.luftM;
    const hp = new Float64Array(3 * n),
        hn = new Float64Array(3 * n);
    for (let i = 0; i < n; i++) {
        let l = 0;
        for (let d = 0; d < 3; d++) {
            hp[3 * i + d] = P[3 * i + d] * skala[d];
            hn[3 * i + d] = Nh[3 * i + d] * skala[d];
            l += hn[3 * i + d] * hn[3 * i + d];
        }
        l = Math.sqrt(l) || 1;
        for (let d = 0; d < 3; d++) hn[3 * i + d] /= l;
    }
    const zelle = (x, y, z) => Math.floor(x / R) + "," + Math.floor(y / R) + "," + Math.floor(z / R);
    const gitter = new Map();
    for (let i = 0; i < n; i++) {
        const k = zelle(hp[3 * i], hp[3 * i + 1], hp[3 * i + 2]);
        const L = gitter.get(k);
        if (L) L.push(i);
        else gitter.set(k, [i]);
    }
    const ringe = new Uint8Array(n);
    if (ring)
        for (let i = 0; i < n; i++)
            for (let r = 0; r < ring.length; r += 3) if (Math.abs(ring[r] - P[i * 3]) + Math.abs(ring[r + 1] - P[i * 3 + 1]) + Math.abs(ring[r + 2] - P[i * 3 + 2]) < 1e-6) ringe[i] = 1; // prettier-ignore
    const weg = new Float64Array(n);
    const kand = [];
    const hebe = stoffe.map((s) => new Float64Array(s.geometry.attributes.position.count)),
        hebeN = stoffe.map((s) => new Float64Array(3 * s.geometry.attributes.position.count));
    stoffe.forEach((s, k) => (s.__hebeI = k));
    for (const s of stoffe) {
        const ga = s.geometry.attributes,
            S = ga.position.array,
            SI = ga.skinIndex.array,
            SW = ga.skinWeight.array,
            SN = ga.normal.array;
        for (let j = 0; j < S.length / 3; j++) {
            const x = S[3 * j] * skala[0],
                y = S[3 * j + 1] * skala[1],
                z = S[3 * j + 2] * skala[2],
                cx = Math.floor(x / R),
                cy = Math.floor(y / R),
                cz = Math.floor(z / R);
            kand.length = 0;
            let bd = R * R;
            for (let a = -1; a <= 1; a++)
                for (let b = -1; b <= 1; b++)
                    for (let c = -1; c <= 1; c++) {
                        const L = gitter.get(cx + a + "," + (cy + b) + "," + (cz + c));
                        if (L)
                            for (const i of L) {
                                const ex = hp[3 * i] - x,
                                    ey = hp[3 * i + 1] - y,
                                    ez = hp[3 * i + 2] - z,
                                    d2 = ex * ex + ey * ey + ez * ez;
                                if (d2 >= R * R) continue;
                                kand.push(d2, i);
                                if (d2 < bd) bd = d2;
                            }
                    }
            if (!kand.length) continue;
            const rb = Math.sqrt(bd) + G.bandM,
                rb2 = rb * rb;
            for (let t = 0; t < kand.length; t += 2) {
                const i = kand[t + 1];
                if (kand[t] > rb2) continue;
                const h =
                    (x - hp[3 * i]) * hn[3 * i] +
                    (y - hp[3 * i + 1]) * hn[3 * i + 1] +
                    (z - hp[3 * i + 2]) * hn[3 * i + 2];
                if (h >= G.luftM) continue;
                // die Haut, die nicht weichen kann — die Ecke des Rings (die Naht am Hals trägt die Haut des Kopfs) und die Haut, die
                // nicht zum Stoff blickt (Normale gegen Normale über 60°: der Hals unter dem Kragen, der Rand der Maske; ihr Weg „nach
                // innen" führte hinaus) —, hält die Prüfung von der anderen Seite: der Stoff hebt sich über ihr um eben die Höhe des
                // Rückfalls, ohne ihn (der Wirt setzte die Ecke sonst auf eine andere Haut-Ecke, cm weit)
                const ux = SN[3 * j] * skala[0], uy = SN[3 * j + 1] * skala[1], uz = SN[3 * j + 2] * skala[2]; // prettier-ignore
                const blickt = ux * hn[3 * i] + uy * hn[3 * i + 1] + uz * hn[3 * i + 2] >= 0.5 * Math.sqrt(ux * ux + uy * uy + uz * uz); // prettier-ignore
                if (ringe[i] || !blickt) continue;
                if (ziel - h <= weg[i]) continue;
                let teilt = false;
                for (let k = 0; k < 4 && !teilt; k++) if (HW[i * 4 + k] > 0) for (let l = 0; l < 4; l++) if (SW[j * 4 + l] > 0 && SI[j * 4 + l] === HI[i * 4 + k]) teilt = true; // prettier-ignore
                if (teilt) weg[i] = ziel - h;
            }
        }
    }
    // der Weg ist ein Feld, keine Delle: er fließt über die Kanten der Haut aus (je Runde der Mittel der Nachbarn mal `fluss`,
    // nie kleiner als der eigene) — eine Ecke allein gerückt kippte die Normalen ihres Kranzes, und dessen Halb-Ebenen hoben das Tuch
    const ix = hg.index.array;
    for (let r = 0; r < HAUT_UNTER_STOFF.fluss.length; r++) {
        const sum = new Float64Array(n),
            zahl = new Uint16Array(n);
        for (let t = 0; t < ix.length; t += 3)
            for (let e = 0; e < 3; e++) {
                const a = ix[t + e],
                    b = ix[t + ((e + 1) % 3)];
                sum[a] += weg[b];
                sum[b] += weg[a];
                zahl[a]++;
                zahl[b]++;
            }
        for (let i = 0; i < n; i++)
            if (zahl[i] && !ringe[i]) weg[i] = Math.max(weg[i], (HAUT_UNTER_STOFF.fluss[r] * sum[i]) / zahl[i]);
    }
    let gerueckt = 0;
    for (let i = 0; i < n; i++) {
        if (!(weg[i] > 0)) continue;
        for (let d = 0; d < 3; d++) P[3 * i + d] -= (weg[i] * hn[3 * i + d]) / skala[d];
        gerueckt++;
    }
    stoffe.forEach((s, k) => {
        const S = s.geometry.attributes.position.array;
        let z = 0;
        for (let j = 0; j < hebe[k].length; j++) {
            if (!(hebe[k][j] > 0)) continue;
            for (let d = 0; d < 3; d++) S[3 * j + d] += (hebe[k][j] * hebeN[k][3 * j + d]) / skala[d];
            z++;
        }
        delete s.__hebeI;
        if (!z) return;
        s.geometry.attributes.position.needsUpdate = true;
        s.geometry.computeVertexNormals();
        gerueckt += z;
    });
    if (gerueckt) {
        hg.attributes.position.needsUpdate = true;
        hg.computeVertexNormals();
    }
    return gerueckt;
}
// DIE MASKE DER VERDECKTEN HAUT (mensch-nah, mensch.leib.stoff#1): die Zunft schrumpft die Haut unter der Kleidung nicht, sie
// zeichnet sie nicht — die Körper-Maske der Figuren-Werkzeuge blendet jedes Haut-Dreieck aus, das ein Kleid ganz deckt, die Haut
// endet unter dem Saum. Der Schnitt oben (`hautImStoff`) maskierte nur die Region der Zone samt Nachbarn; an ihrem Rand standen
// Dreiecke, deren drei Ecken unter IHREM Stoff lagen (Achsel, Schulter, Hüfte, Knie — jede Naht zweier Knochen), und ihre Ecken
// gingen in der Pose durch ihn. DAS GESETZ: eine Ecke ist verdeckt, wenn ihre nächste Stoff-Ecke (Radius `R`, seitlich unter
// `quer`) mit ihr einen Knochen teilt und sie unter ihr liegt; ein Dreieck mit drei verdeckten Ecken fällt (der Ring der Naht am
// Hals bleibt), die Ecken ohne Dreieck fallen aus dem Netz (der Wirt prüft das Tuch an jeder Haut-Ecke, eine Ecke ohne Fläche
// trüge eine Null-Normale). Antwort: die Zahl der gefallenen Dreiecke.
// DAS BAND HINTER DEM SAUM: die Maske schneidet nie bis an die OFFENE KANTE des Tuchs (Kante mit EINEM Dreieck, nach Lage
// verschweißt: Hals, Ärmel, Bund, Hosenbein) — das Tuch steht dort um seinen Spalt g über der Haut, und wer in den Saum sieht,
// sähe durch den Spalt ins Leere (der helle Rand am Kragen und an den Ärmeln, mensch-nah 24.11.). Herleitung: ein Blick unter dem
// Winkel α gegen die Haut streift die Kante in der Höhe g und trifft die Haut nach g · cot α; der flachste Blick, unter dem man
// in einen Saum sieht, ist der in Kragen und Ärmel (30° von oben, 30° von unten — darunter deckt das Tuch selbst die Öffnung),
// also hält jede Haut-Ecke unter EINER Lage, die zum Tuch blickt und näher als `band` = (g + 1,5 · luftM) · cot 30° = √3 · (g + 1,5 · luftM) an einer offenen Kante
// liegt, ihr Dreieck. g ist der Spalt der Kanten-Ecke über der Tangential-Ebene ihrer nächsten Haut-Ecke; 1,5 · luftM ist der Weg,
// den die Haut danach unter das Tuch weicht (`__hautUnterTuch`, sein Ziel). Die Zunft schneidet die Körper-Maske ebenso nie bis
// an den Saum.
var HAUT_SAUM = Object.freeze({ cotAlpha: Math.sqrt(3) });
function __saumKanten(s) {
    const S = s.geometry.attributes.position.array,
        ns = S.length / 3,
        kanon = new Int32Array(ns),
        lage = new Map();
    for (let j = 0; j < ns; j++) {
        const k = Math.round(S[3 * j] * 1e5) + "," + Math.round(S[3 * j + 1] * 1e5) + "," + Math.round(S[3 * j + 2] * 1e5);
        const a = lage.get(k);
        if (a === undefined) lage.set(k, (kanon[j] = j));
        else kanon[j] = a;
    }
    const ix = s.geometry.index ? s.geometry.index.array : Uint32Array.from({ length: ns }, (_, j) => j),
        zahl = new Map();
    for (let t = 0; t < ix.length; t += 3)
        for (let e = 0; e < 3; e++) {
            const a = kanon[ix[t + e]],
                b = kanon[ix[t + ((e + 1) % 3)]];
            if (a === b) continue;
            const key = a < b ? a * ns + b : b * ns + a;
            zahl.set(key, (zahl.get(key) || 0) + 1);
        }
    const kanten = [];
    for (const [key, z] of zahl) if (z === 1) kanten.push(Math.floor(key / ns), key % ns);
    return kanten;
}
function __hautMaske(hg, stoffe, ring, skala, G) {
    const P = hg.attributes.position.array,
        HI = hg.attributes.skinIndex.array,
        HW = hg.attributes.skinWeight.array,
        n = P.length / 3,
        R = HAUT_UNTER_STOFF.R,
        Q2 = HAUT_UNTER_STOFF.quer * HAUT_UNTER_STOFF.quer;
    const best = new Float64Array(n).fill(R * R),
        wer = new Int32Array(n).fill(-1),
        von = new Int32Array(n).fill(-1),
        lagen = new Uint8Array(n);
    stoffe.forEach((s, si) => {
        const SN = s.geometry.attributes.normal.array,
            eigen = new Float64Array(n).fill(R * R),
            ej = new Int32Array(n).fill(-1);
        const S = s.geometry.attributes.position.array,
            gitter = new Map(),
            zelle = (x, y, z) => Math.floor(x / R) + "," + Math.floor(y / R) + "," + Math.floor(z / R);
        for (let j = 0; j < S.length / 3; j++) {
            const k = zelle(S[j * 3], S[j * 3 + 1], S[j * 3 + 2]);
            const L = gitter.get(k);
            if (L) L.push(j);
            else gitter.set(k, [j]);
        }
        for (let i = 0; i < n; i++) {
            const cx = Math.floor(P[i * 3] / R),
                cy = Math.floor(P[i * 3 + 1] / R),
                cz = Math.floor(P[i * 3 + 2] / R);
            for (let a = -1; a <= 1; a++)
                for (let b = -1; b <= 1; b++)
                    for (let c = -1; c <= 1; c++) {
                        const L = gitter.get(cx + a + "," + (cy + b) + "," + (cz + c));
                        if (L)
                            for (const j of L) {
                                const ex = S[j * 3] - P[i * 3], ey = S[j * 3 + 1] - P[i * 3 + 1], ez = S[j * 3 + 2] - P[i * 3 + 2], d2 = ex * ex + ey * ey + ez * ez; // prettier-ignore
                                if (d2 < best[i]) [best[i], wer[i], von[i]] = [d2, j, si];
                                if (d2 < eigen[i]) [eigen[i], ej[i]] = [d2, j];
                            }
                    }
        }
        // wie viele Lagen die Ecke decken (unter der Normale der nächsten Ecke JEDES Stoffs, seitlich unter `quer`): hinter einem
        // Saum über einer zweiten Lage (der Bund des Hemds über der Hose) sieht der Blick die zweite Lage, nie die Leere
        for (let i = 0; i < n; i++) {
            const j = ej[i];
            if (j < 0) continue;
            const dx = P[i * 3] - S[j * 3], dy = P[i * 3 + 1] - S[j * 3 + 1], dz = P[i * 3 + 2] - S[j * 3 + 2], h = dx * SN[j * 3] + dy * SN[j * 3 + 1] + dz * SN[j * 3 + 2]; // prettier-ignore
            if (h <= 0 && dx * dx + dy * dy + dz * dz - h * h < Q2) lagen[i]++;
        }
    });
    const verdeckt = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
        if (wer[i] < 0) continue;
        if (ring) {
            let amRing = false;
            for (let r = 0; r < ring.length && !amRing; r += 3) amRing = Math.abs(ring[r] - P[i * 3]) + Math.abs(ring[r + 1] - P[i * 3 + 1]) + Math.abs(ring[r + 2] - P[i * 3 + 2]) < 1e-6; // prettier-ignore
            if (amRing) continue;
        }
        const ga = stoffe[von[i]].geometry.attributes,
            j = wer[i],
            N = ga.normal.array,
            S = ga.position.array;
        let teilt = false;
        for (let k = 0; k < 4 && !teilt; k++) if (HW[i * 4 + k] > 0) for (let l = 0; l < 4; l++) if (ga.skinWeight.array[j * 4 + l] > 0 && ga.skinIndex.array[j * 4 + l] === HI[i * 4 + k]) teilt = true; // prettier-ignore
        if (!teilt) continue;
        const dx = P[i * 3] - S[j * 3],
            dy = P[i * 3 + 1] - S[j * 3 + 1],
            dz = P[i * 3 + 2] - S[j * 3 + 2],
            h = dx * N[j * 3] + dy * N[j * 3 + 1] + dz * N[j * 3 + 2];
        if (h <= 0 && dx * dx + dy * dy + dz * dz - h * h < Q2) verdeckt[i] = 1;
    }
    // das Band hinter jeder offenen Kante (Gesetz oben): je Kanten-Ecke ihr Spalt über der Haut, je Kante das breitere Band;
    // gerechnet in Metern (`skala`), die Haut-Normale wie `__hautUnterTuch`
    const Nh = hg.attributes.normal.array,
        m3 = (A, i, d) => A[3 * i + d] * skala[d];
    // nur Haut, die zum Tuch blickt, hält den Blick durch den Spalt (Normale gegen Normale unter 60°, wie `__hautUnterTuch`): eine
    // abgewandte Ecke zeigte dem Strahl ihre Rückseite — sie fiele dem Schirm ohnehin, und im Tuch stäche sie in jeder Pose durch
    const blickt = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
        if (!verdeckt[i]) continue;
        const SN = stoffe[von[i]].geometry.attributes.normal.array,
            j = wer[i];
        let d = 0, a = 0, b = 0; // prettier-ignore
        for (let c = 0; c < 3; c++) {
            const u = SN[3 * j + c] * skala[c],
                w = Nh[3 * i + c] * skala[c];
            d += u * w;
            a += u * u;
            b += w * w;
        }
        blickt[i] = d >= 0.5 * Math.sqrt(a * b) ? 1 : 0;
    }
    stoffe.forEach((s, si) => {
        const S = s.geometry.attributes.position.array,
            kanten = __saumKanten(s);
        if (!kanten.length) return;
        const spalt = new Map();
        const band = (j) => {
            let b = spalt.get(j);
            if (b !== undefined) return b;
            let bd = Infinity,
                bi = -1;
            for (let i = 0; i < n; i++) {
                let d2 = 0;
                for (let d = 0; d < 3; d++) d2 += (m3(S, j, d) - m3(P, i, d)) ** 2;
                if (d2 < bd) [bd, bi] = [d2, i];
            }
            let g = 0,
                l = 0;
            for (let d = 0; d < 3; d++) {
                const nd = Nh[3 * bi + d] * skala[d];
                g += (m3(S, j, d) - m3(P, bi, d)) * nd;
                l += nd * nd;
            }
            g = Math.max(0, g / (Math.sqrt(l) || 1));
            b = (g + 1.5 * G.luftM) * HAUT_SAUM.cotAlpha;
            spalt.set(j, b);
            return b;
        };
        for (let k = 0; k < kanten.length; k += 2) {
            const a = kanten[k],
                c = kanten[k + 1],
                b = Math.max(band(a), band(c));
            const ax = m3(S, a, 0), ay = m3(S, a, 1), az = m3(S, a, 2), ux = m3(S, c, 0) - ax, uy = m3(S, c, 1) - ay, uz = m3(S, c, 2) - az, uu = ux * ux + uy * uy + uz * uz || 1; // prettier-ignore
            for (let i = 0; i < n; i++) {
                if (!verdeckt[i] || von[i] !== si || lagen[i] > 1 || !blickt[i]) continue;
                const px = m3(P, i, 0) - ax, py = m3(P, i, 1) - ay, pz = m3(P, i, 2) - az, t = Math.max(0, Math.min(1, (px * ux + py * uy + pz * uz) / uu)); // prettier-ignore
                if ((px - t * ux) ** 2 + (py - t * uy) ** 2 + (pz - t * uz) ** 2 < b * b) verdeckt[i] = 0;
            }
        }
    });
    const ix = hg.index.array,
        bleibt = [];
    for (let t = 0; t < ix.length; t += 3) if (!(verdeckt[ix[t]] && verdeckt[ix[t + 1]] && verdeckt[ix[t + 2]])) bleibt.push(ix[t], ix[t + 1], ix[t + 2]); // prettier-ignore
    const gefallen = (ix.length - bleibt.length) / 3;
    if (!gefallen) return 0;
    // das Netz ohne die Ecken, die kein Dreieck mehr trägt (jedes Attribut der Ecke zieht mit)
    const neu = new Int32Array(n).fill(-1);
    let m = 0;
    for (const k of bleibt) if (neu[k] < 0) neu[k] = m++;
    const alt = new Int32Array(m);
    for (let i = 0; i < n; i++) if (neu[i] >= 0) alt[neu[i]] = i;
    for (const name of Object.keys(hg.attributes)) {
        const a = hg.attributes[name],
            w = a.itemSize,
            arr = new a.array.constructor(m * w);
        for (let q = 0; q < m; q++) for (let c = 0; c < w; c++) arr[q * w + c] = a.array[alt[q] * w + c];
        hg.setAttribute(name, new THREE.BufferAttribute(arr, w, a.normalized));
    }
    const idx = m > 65535 ? new Uint32Array(bleibt.length) : new Uint16Array(bleibt.length);
    for (let t = 0; t < bleibt.length; t++) idx[t] = neu[bleibt[t]];
    hg.setIndex(new THREE.BufferAttribute(idx, 1));
    return gefallen;
}
// DER ROCK FÄLLT ALS EINE RÖHRE (leib-ruhe-1 14, koerper KLEID `faellt`): der Stoff aus der Haut folgt unter dem Schritt jedem
// Bein für sich — die Tunika las als kurze Hose, ihr Saum am Knie verschwand im Spalt (Fresnid, die Reihe der Typen). Ein Rock
// hängt lotrecht vom weitesten Umfang über ihm (die Schwerkraft zieht Tuch, das nichts trägt, gerade hinab) und weitet sich zum
// Saum (der Pskov-Trägerrock: Umfang ≥ 150 cm über ~100 cm Hüfte — Thunem, „The Viking apron dress“). Gelesen in der Ruhe-Pose: je
// Ring (`R` von `y0` bis zum Saum) und Sektor (`K` um die Achse der Ecken am oberen Rand) der größte Abstand der Stoff-Ecken (die
// Ärmel nie: Gelenke 3…8 der Mensch-Haut), von oben nach unten nie enger, zum Saum um `mehr` weiter, um `luft` über dem Stoff.
// Ein Sektor ohne Ecke am oberen Rand bleibt offen; der offene Umhang schneidet an seiner Ebene (`ebene`). Gewichte: die der Ecke
// des eigenen Rings in ihrem Sektor, sonst die der nächsten links und rechts — längs des Rings geglättet.
function __stoffFaellt(geo, y0, mehr, luft, ebene) {
    const K = 40,
        R = 10;
    const pa = geo.attributes.position.array,
        si = geo.attributes.skinIndex.array,
        sw = geo.attributes.skinWeight.array;
    const n = pa.length / 3;
    const arm = (i) => {
        let w = 0;
        for (let k = 0; k < 4; k++) if (si[i * 4 + k] >= 3 && si[i * 4 + k] <= 8) w += sw[i * 4 + k];
        return w > 0.5;
    };
    let yS = Infinity;
    for (let i = 0; i < n; i++) if (!arm(i) && pa[i * 3 + 1] < yS) yS = pa[i * 3 + 1];
    if (!(y0 - yS > 0.2)) return null;
    const dy = (y0 - yS) / R;
    let cx = 0,
        cz = 0,
        c = 0;
    for (let i = 0; i < n; i++)
        if (!arm(i) && Math.abs(pa[i * 3 + 1] - y0) < 0.5 * dy) {
            cx += pa[i * 3];
            cz += pa[i * 3 + 2];
            c++;
        }
    if (c < 8) return null;
    cx /= c;
    cz /= c;
    const rad = new Float64Array((R + 1) * K).fill(-1),
        von = new Int32Array((R + 1) * K).fill(-1);
    for (let i = 0; i < n; i++) {
        const y = pa[i * 3 + 1];
        if (arm(i) || y > y0 + 0.5 * dy) continue;
        const k = Math.max(0, Math.min(R, Math.round((y0 - y) / dy)));
        const x = pa[i * 3] - cx,
            z = pa[i * 3 + 2] - cz;
        const b = Math.floor((Math.atan2(z, x) / (2 * Math.PI) + 1) * K) % K;
        const r = Math.hypot(x, z);
        if (r > rad[k * K + b]) {
            rad[k * K + b] = r;
            von[k * K + b] = i;
        }
    }
    // der obere Rand: ein Sektor ohne Ecke zwischen zwei getragenen (höchstens zwei breit) trägt ihr Mittel; sonst bleibt er offen
    const offen = new Uint8Array(K);
    for (let b = 0; b < K; b++) {
        if (rad[b] >= 0) continue;
        let l = 1,
            r = 1;
        // (mit der Ebene des offenen Stoffs schneidet sie allein: jede Lücke wird gefüllt, der Rand liegt auf ihr — unten)
        const L3 = ebene ? K : 3;
        while (l < L3 && rad[(b - l + K) % K] < 0) l++;
        while (r < L3 && rad[(b + r) % K] < 0) r++;
        if (l < L3 && r < L3) rad[b] = (r * rad[(b - l + K) % K] + l * rad[(b + r) % K]) / (l + r);
        else offen[b] = 1;
    }
    // je Sektor eine Spitze der Nachbarn (der Umriss rund, kein Zahn) — am oberen Rand genau der Stoff, über die ersten zwei
    // Ringe eingeblendet (sonst stand dort eine Stufe um den Rock) —, dann von oben nach unten nie enger
    for (let k = 0; k <= R; k++) {
        const a = rad.slice(k * K, k * K + K),
            s = Math.min(1, k / 2);
        for (let b = 0; b < K; b++) rad[k * K + b] = a[b] + s * (Math.max(a[b], a[(b + 1) % K], a[(b + K - 1) % K]) - a[b]);
        if (k > 0) for (let b = 0; b < K; b++) if (rad[k * K + b] < rad[(k - 1) * K + b]) rad[k * K + b] = rad[(k - 1) * K + b];
    }
    const m = (R + 1) * K;
    const pos = new Float32Array(m * 3),
        gew = [];
    for (let k = 0; k <= R; k++)
        for (let b = 0; b < K; b++) {
            const j = k * K + b,
                th = ((b + 0.5) / K) * 2 * Math.PI,
                r = rad[j] + (luft * Math.min(1, k / 2)) + (mehr * k) / R;
            pos.set([cx + r * Math.cos(th), y0 - k * dy, cz + r * Math.sin(th)], j * 3);
            // DIE GEWICHTE DES EIGENEN RINGS (das Bein, das in seiner Höhe dort liegt): ein Sektor ohne Ecke nimmt die der nächsten
            // Sektoren mit Ecke links und rechts, nach ihrem Abstand — vorn mittig hängt der Rock an beiden Schenkeln (sitzt der Leib,
            // geht er mit ihnen nach vorn; schreitet er, bleibt er zwischen ihnen). Bis hier erbte die Mitte das Becken des Rings
            // darüber: im Sitzen stand der Rock als Tonne lotrecht durch die Bank (Fresnid, die Tafel um 12:30)
            const w = new Map();
            const nimm = (i, f) => {
                for (let q = 0; q < 4; q++) if (sw[i * 4 + q]) w.set(si[i * 4 + q], (w.get(si[i * 4 + q]) || 0) + sw[i * 4 + q] * f);
            };
            if (von[j] >= 0) nimm(von[j], 1);
            else {
                let l = 1,
                    rr = 1;
                while (l < K && von[k * K + ((b - l + K) % K)] < 0) l++;
                while (rr < K && von[k * K + ((b + rr) % K)] < 0) rr++;
                if (l < K) nimm(von[k * K + ((b - l + K) % K)], rr / (l + rr));
                if (rr < K) nimm(von[k * K + ((b + rr) % K)], l / (l + rr));
            }
            gew.push(w.size || k === 0 ? w : new Map(gew[j - K]));
        }
    // dann längs jedes Rings drei Runden geglättet
    for (let it = 0; it < 3; it++)
        for (let k = 0; k <= R; k++) {
            const alt = gew.slice(k * K, k * K + K);
            for (let b = 0; b < K; b++) {
                const w = new Map();
                for (const [q, f] of [[alt[(b + K - 1) % K], 0.25], [alt[b], 0.5], [alt[(b + 1) % K], 0.25]]) for (const [g, v] of q) w.set(g, (w.get(g) || 0) + v * f); // prettier-ignore
                gew[k * K + b] = w;
            }
        }
    const SI = new Float32Array(m * 4),
        SW = new Float32Array(m * 4);
    for (let j = 0; j < m; j++) {
        const top = [...gew[j].entries()].sort((x, y) => y[1] - x[1] || x[0] - y[0]).slice(0, 4);
        const s = top.reduce((x, e) => x + e[1], 0);
        if (!(s > 0)) return null;
        top.forEach(([g, v], q) => ((SI[j * 4 + q] = g), (SW[j * 4 + q] = v / s)));
    }
    // DER OFFENE STOFF (die Ebene des Umhangs, koerper KLEID `offen`): eine Ecke jenseits der Ebene, deren Nachbar im Ring diesseits
    // liegt, gleitet auf ihrem Kreis an die Ebene (der Rand lotrecht wie der des Stoffs darüber, keine Treppe der Sektoren); jede
    // andere jenseits fällt mit ihren Vierecken
    let jenseits = null;
    if (ebene) {
        jenseits = new Uint8Array(m);
        const f = (j) => ebene.n[0] * pos[j * 3] + ebene.n[1] * pos[j * 3 + 2] - ebene.d;
        const fn = Math.atan2(ebene.n[1], ebene.n[0]);
        for (let k = 0; k <= R; k++) {
            const fk = [];
            for (let b = 0; b < K; b++) fk.push(f(k * K + b));
            for (let b = 0; b < K; b++) {
                const j = k * K + b;
                if (fk[b] <= 0) continue;
                jenseits[j] = 1;
                if (fk[(b + K - 1) % K] > 0 && fk[(b + 1) % K] > 0) continue;
                const x = pos[j * 3] - cx,
                    z = pos[j * 3 + 2] - cz,
                    r = Math.hypot(x, z),
                    q = (ebene.d - ebene.n[0] * cx - ebene.n[1] * cz) / r;
                if (Math.abs(q) > 1) continue;
                const th = Math.atan2(z, x),
                    a = Math.acos(q);
                const nah = (t) => Math.abs(Math.atan2(Math.sin(t - th), Math.cos(t - th)));
                const t = nah(fn + a) < nah(fn - a) ? fn + a : fn - a;
                pos[j * 3] = cx + r * Math.cos(t);
                pos[j * 3 + 2] = cz + r * Math.sin(t);
                jenseits[j] = 0;
            }
        }
    }
    const idx = [];
    for (let k = 0; k < R; k++)
        for (let b = 0; b < K; b++) {
            const b1 = (b + 1) % K;
            if (offen[b] || offen[b1]) continue;
            const [A, B2, C, D] = [k * K + b, (k + 1) * K + b, k * K + b1, (k + 1) * K + b1];
            if (jenseits && (jenseits[A] || jenseits[B2] || jenseits[C] || jenseits[D])) continue;
            idx.push(A, C, B2, C, D, B2);
        }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("skinIndex", new THREE.BufferAttribute(SI, 4));
    g.setAttribute("skinWeight", new THREE.BufferAttribute(SW, 4));
    g.setIndex(new THREE.BufferAttribute(Uint32Array.from(idx), 1));
    g.computeVertexNormals();
    return g;
}
function __stoffAusHaut(hg, teile, zonenTeile, dicke, kleid) {
    const pa = hg.attributes.position.array,
        na = hg.attributes.normal.array,
        ia = hg.index.array,
        hi = hg.attributes.skinIndex.array,
        hw = hg.attributes.skinWeight.array;
    const n = pa.length / 3;
    const imZone = new Set(zonenTeile);
    const zIn = teile.map((t) => imZone.has(t.t));
    if (!zIn.some(Boolean)) return null;
    let phi = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        let dIn = Infinity,
            dAus = Infinity;
        for (let k = 0; k < teile.length; k++) {
            const c = teile[k].c;
            const d = (pa[i * 3] - c[0]) ** 2 + (pa[i * 3 + 1] - c[1]) ** 2 + (pa[i * 3 + 2] - c[2]) ** 2;
            if (zIn[k]) {
                if (d < dIn) dIn = d;
            } else if (d < dAus) dAus = d;
        }
        phi[i] = Math.min(dAus, 1e3) - dIn;
    }
    const nach = new Array(n);
    for (let t = 0; t < ia.length; t += 3) {
        const a = ia[t],
            b = ia[t + 1],
            c = ia[t + 2];
        (nach[a] || (nach[a] = [])).push(b, c);
        (nach[b] || (nach[b] = [])).push(a, c);
        (nach[c] || (nach[c] = [])).push(a, b);
    }
    for (let p = 0; p < STOFF_SAUM.glatt; p++) {
        const neu = new Float64Array(n);
        for (let i = 0; i < n; i++) {
            const nb = nach[i];
            if (!nb) {
                neu[i] = phi[i];
                continue;
            }
            let s = 0;
            for (const q of nb) s += phi[q];
            neu[i] = 0.5 * phi[i] + (0.5 * s) / nb.length;
        }
        phi = neu;
    }
    // DIE LINIEN DES KLEIDS (w28-leib-nah, koerper `kleidZonen`: `saum`, `bund`): je Linie eine waagrechte Ebene y, der Stoff
    // liegt auf ihrer Seite (`seite` +1 darüber, −1 darunter) — die Region ist die Haut ihrer Teile UND diesseits jeder Linie;
    // geschnitten wird erst die Region (φ), dann jede Linie GENAU an ihrer Ebene (unten)
    const linien = (kleid && kleid.linien) || [];
    // (eine Linie mit Normale `n` ist eine LOTRECHTE Ebene n·p = d — der offene Umhang, koerper KLEID `offen`; ohne sie die waagrechte y)
    const hoch = (l, A, j) => (l.n ? l.n[0] * A[j * 3] + l.n[1] * A[j * 3 + 1] + l.n[2] * A[j * 3 + 2] - l.d : A[j * 3 + 1] - l.y);
    const diesseits = (i) => linien.every((l) => l.seite * hoch(l, pa, i) > 0);
    const drin = (i) => phi[i] > 0;
    // die Ecken des Stoffs: jede Haut-Ecke der Region, auf jeder Kante über den Saum ihr Punkt (Lage, Normale, Gewichte linear)
    // (die QUELLE je Ecke: bis zu vier Haut-Ecken und ihr Anteil, -1 leer — der Kragen liest sie, `__halsUeberKragen`)
    let P = [],
        N = [],
        WI = [],
        WW = [],
        QI = [],
        QF = [];
    const quelle = (q) => {
        for (let k = 0; k < 4; k++) (QI.push(k < q.length ? q[k][0] : -1), QF.push(k < q.length ? q[k][1] : 0));
    };
    const ecke = (pos, nor, gew, q) => {
        const L = Math.hypot(nor[0], nor[1], nor[2]) || 1;
        quelle(q);
        P.push(pos[0], pos[1], pos[2]);
        N.push(nor[0] / L, nor[1] / L, nor[2] / L);
        const top = [...gew.entries()].sort((x, y) => y[1] - x[1] || x[0] - y[0]).slice(0, 4);
        const s = top.reduce((a, e) => a + e[1], 0) || 1;
        for (let k = 0; k < 4; k++) {
            WI.push(k < top.length ? top[k][0] : 0);
            WW.push(k < top.length ? top[k][1] / s : 0);
        }
        return P.length / 3 - 1;
    };
    const gewichtVon = (i, f, w) => {
        for (let k = 0; k < 4; k++) if (hw[i * 4 + k]) w.set(hi[i * 4 + k], (w.get(hi[i * 4 + k]) || 0) + hw[i * 4 + k] * f);
        return w;
    };
    // eine Haut-Ecke der Region: ihre Lage, Normale und Gewichte unverändert (gemischt wird nur auf den Punkten des Saums)
    const karte = new Int32Array(n).fill(-1);
    for (let i = 0; i < n; i++)
        if (drin(i)) {
            karte[i] = P.length / 3;
            for (let d = 0; d < 3; d++) {
                P.push(pa[i * 3 + d]);
                N.push(na[i * 3 + d]);
            }
            for (let k = 0; k < 4; k++) {
                WI.push(hi[i * 4 + k]);
                WW.push(hw[i * 4 + k]);
            }
            quelle([[i, 1]]);
        }
    const punkte = new Map();
    const schnitt = (a, b) => {
        const key = a < b ? a * n + b : b * n + a;
        if (!punkte.has(key)) {
            const t = phi[a] / (phi[a] - phi[b]);
            const l = (arr, d) => arr[a * 3 + d] + t * (arr[b * 3 + d] - arr[a * 3 + d]);
            punkte.set(key, ecke([0, 1, 2].map((d) => l(pa, d)), [0, 1, 2].map((d) => l(na, d)), gewichtVon(b, t, gewichtVon(a, 1 - t, new Map())), [[a, 1 - t], [b, t]]));
        }
        return punkte.get(key);
    };
    const flaechen = [];
    for (let t = 0; t < ia.length; t += 3) {
        const fc = [ia[t], ia[t + 1], ia[t + 2]];
        const d = fc.map(drin);
        const k = d[0] + d[1] + d[2];
        if (k === 3) flaechen.push(karte[fc[0]], karte[fc[1]], karte[fc[2]]);
        else if (k === 1) {
            const e = d.indexOf(true);
            const [x, y, w] = [fc[e], fc[(e + 1) % 3], fc[(e + 2) % 3]];
            flaechen.push(karte[x], schnitt(x, y), schnitt(x, w));
        } else if (k === 2) {
            const e = d.indexOf(false);
            const [w, x, y] = [fc[e], fc[(e + 1) % 3], fc[(e + 2) % 3]];
            const p = schnitt(y, w),
                q = schnitt(w, x);
            flaechen.push(karte[x], karte[y], p, karte[x], p, q);
        }
    }
    // JEDE LINIE SCHNEIDET DAS NETZ DER REGION an ihrer Ebene: die Ecken diesseits bleiben, jedes Dreieck über ihr wird an ihr
    // geteilt (Lage, Normale und Gewichte linear — der Rand ist die Linie selbst, nie eine Treppe)
    for (const l of linien) {
        const m0 = P.length / 3;
        const f = new Float64Array(m0);
        for (let j = 0; j < m0; j++) f[j] = l.seite * hoch(l, P, j);
        const [P1, N1, WI1, WW1, F1, QI1, QF1] = [[], [], [], [], [], [], []];
        const neu = new Int32Array(m0).fill(-1);
        const nimm = (j) => {
            if (neu[j] < 0) {
                neu[j] = P1.length / 3;
                for (let d = 0; d < 3; d++) (P1.push(P[j * 3 + d]), N1.push(N[j * 3 + d]));
                for (let k = 0; k < 4; k++) (WI1.push(WI[j * 4 + k]), WW1.push(WW[j * 4 + k]), QI1.push(QI[j * 4 + k]), QF1.push(QF[j * 4 + k])); // prettier-ignore
            }
            return neu[j];
        };
        const kante = new Map();
        const teil = (a, b) => {
            const key = a < b ? a * m0 + b : b * m0 + a;
            if (!kante.has(key)) {
                const t = f[a] / (f[a] - f[b]);
                const w = new Map();
                for (const [j, g] of [[a, 1 - t], [b, t]]) for (let k = 0; k < 4; k++) if (WW[j * 4 + k]) w.set(WI[j * 4 + k], (w.get(WI[j * 4 + k]) || 0) + WW[j * 4 + k] * g); // prettier-ignore
                const top4 = [...w.entries()].sort((x, y) => y[1] - x[1] || x[0] - y[0]).slice(0, 4);
                const s = top4.reduce((x, e) => x + e[1], 0) || 1;
                const nx = [0, 1, 2].map((d) => N[a * 3 + d] + t * (N[b * 3 + d] - N[a * 3 + d]));
                const L = Math.hypot(nx[0], nx[1], nx[2]) || 1;
                kante.set(key, P1.length / 3);
                for (let d = 0; d < 3; d++) (P1.push(P[a * 3 + d] + t * (P[b * 3 + d] - P[a * 3 + d])), N1.push(nx[d] / L));
                for (let k = 0; k < 4; k++) (WI1.push(k < top4.length ? top4[k][0] : 0), WW1.push(k < top4.length ? top4[k][1] / s : 0));
                // die Quelle: die Haut-Ecken beider Enden (je höchstens zwei aus Region und Saum), ihr Anteil linear
                const q = new Map();
                for (const [j, g] of [[a, 1 - t], [b, t]]) for (let k = 0; k < 4; k++) if (QI[j * 4 + k] >= 0) q.set(QI[j * 4 + k], (q.get(QI[j * 4 + k]) || 0) + QF[j * 4 + k] * g); // prettier-ignore
                // (zwei Linien hintereinander mischen bis acht: die vier stärksten, normiert — die Linien liegen fern vom Hals)
                const qs = [...q.entries()].sort((x, y) => y[1] - x[1] || x[0] - y[0]).slice(0, 4);
                const qn = qs.reduce((x, e) => x + e[1], 0) || 1;
                for (const e of qs) e[1] /= qn;
                for (let k = 0; k < 4; k++) (QI1.push(k < qs.length ? qs[k][0] : -1), QF1.push(k < qs.length ? qs[k][1] : 0));
            }
            return kante.get(key);
        };
        for (let t = 0; t < flaechen.length; t += 3) {
            const fc = [flaechen[t], flaechen[t + 1], flaechen[t + 2]];
            const d = fc.map((j) => f[j] > 0);
            const k = d[0] + d[1] + d[2];
            if (k === 3) F1.push(nimm(fc[0]), nimm(fc[1]), nimm(fc[2]));
            else if (k === 1) {
                const e = d.indexOf(true);
                const [x, y, w] = [fc[e], fc[(e + 1) % 3], fc[(e + 2) % 3]];
                F1.push(nimm(x), teil(x, y), teil(x, w));
            } else if (k === 2) {
                const e = d.indexOf(false);
                const [w, x, y] = [fc[e], fc[(e + 1) % 3], fc[(e + 2) % 3]];
                const p = teil(y, w),
                    q = teil(w, x);
                F1.push(nimm(x), nimm(y), p, nimm(x), p, q);
            }
        }
        [P, N, WI, WW, QI, QF] = [P1, N1, WI1, WW1, QI1, QF1];
        flaechen.length = 0;
        for (const v of F1) flaechen.push(v);
    }
    const m = P.length / 3;
    if (m < 30 || flaechen.length < 90) return null;
    const pos = new Float32Array(m * 3),
        si = Float32Array.from(WI),
        sw = Float32Array.from(WW);
    // DIE WEITE (w28-leib-nah, koerper `kleidZonen`: der Poncho): je Ecke die Dicke plus die Weite an ihrem Abstand von der Mitte
    // `um` (linear von `ab` bis `bis`, dort `mehr`) — der Stoff hängt von Hals und Schulter und fällt weit
    // DIE WEITE FÄLLT WAAGRECHT HINAUS: die Dicke hebt entlang der Normale der Haut, die Weite entlang der Normale OHNE ihre Höhe,
    // gemischt mit dem Strahl von der senkrechten Achse durch `um` (halb) — entlang der Normale allein hob sie am Saum nach
    // UNTEN (die Haut unter dem Becken zeigt abwärts: der Saum sank 0,11 E und gewann 4 % Umfang, vorn und hinten lag der Stoff
    // an, quer liefen die Grate des Reliefs durch). `U` die Richtung der Hebung je Ecke, `dk` ihr Betrag (ohne Weite: N, dicke).
    const W = (kleid && kleid.weite) || null;
    const dk = new Float64Array(m).fill(dicke);
    // EIN RAND UNTER EINEM ANDEREN STOFF (`unter` an seiner Linie: der Bund der Hose unter dem Oberteil) läuft zur Haut aus — die
    // Dicke fällt über die Höhe `unter` linear auf ein Achtel: der verdeckte Rand liegt auf der Haut, nie im Stoff über ihm
    for (const l of linien) if (l.unter > 0) for (let j = 0; j < m; j++) dk[j] *= Math.max(0.125, Math.min(1, Math.abs(P[j * 3 + 1] - l.y) / l.unter));
    let U = N;
    if (W) {
        U = new Float64Array(m * 3);
        for (let j = 0; j < m; j++) {
            const [x, y, z] = [P[j * 3] - W.um[0], P[j * 3 + 1] - W.um[1], P[j * 3 + 2] - W.um[2]];
            const mehr = W.mehr * Math.min(1, Math.max(0, (Math.hypot(x, y, z) - W.ab) / (W.bis - W.ab)));
            const ra = Math.hypot(x, z) || 1;
            const [hx, hz] = [N[j * 3] + (0.5 * x) / ra, N[j * 3 + 2] + (0.5 * z) / ra];
            const f = mehr / Math.max(0.5, Math.hypot(hx, hz)); // unter der halben Länge schwindet die Weite (die Unterseite des Arms)
            const d0 = dk[j];
            const o = [N[j * 3] * d0 + hx * f, N[j * 3 + 1] * d0, N[j * 3 + 2] * d0 + hz * f];
            dk[j] = Math.hypot(o[0], o[1], o[2]) || d0;
            for (let d = 0; d < 3; d++) U[j * 3 + d] = o[d] / dk[j];
        }
    }
    for (let j = 0; j < m; j++) for (let d = 0; d < 3; d++) pos[j * 3 + d] = P[j * 3 + d] + U[j * 3 + d] * dk[j];
    // DIE HEBUNG je Ecke (w28-leib-nah; Leser: koerper `leibRelief`, `__stoffSpannt`): ihr SOLL-Weg von ihrem Punkt der Haut —
    // Richtung mal Betrag, ohne was das Spannen unten dazulegt. Der Relief-Leser stellt den Punkt UNTER ihr auf die Gestalt: liest
    // er um das Soll zurück, liegt der Stoff danach um genau seine Hebung über der Haut, die Füllung über den Fugen der rohen
    // Teil-Kugeln hebt sich auf (mit dem Ist-Weg gelesen blieb sie als Quer-Welle im Hemd, ±0,7 cm im Takt der Rumpf-Kette).
    // Bis hier las er um die Dicke längs der Stoff-Normale zurück: das trug weder die Weite des Ponchos (waagrecht, bis 0,25 E)
    // noch den auslaufenden Rand der Hose unter dem Oberteil.
    const heb = new Float32Array(m * 3);
    for (let j = 0; j < m; j++) for (let d = 0; d < 3; d++) heb[j * 3 + d] = U[j * 3 + d] * dk[j];
    // die Haut tief unter dem Stoff: in der Zone und diesseits jeder Linie, jeder Nachbar auch
    const tief = (i) => drin(i) && diesseits(i);
    const wahl = new Uint8Array(n);
    for (let i = 0; i < n; i++) if (tief(i) && nach[i] && nach[i].every(tief)) wahl[i] = 1;
    // der Saum-Ring: Kanten, die nur ein Dreieck trägt, je Ecke ihre Saum-Nachbarn
    const kanten = new Map();
    for (let t = 0; t < flaechen.length; t += 3)
        for (let e = 0; e < 3; e++) {
            const a = flaechen[t + e],
                b = flaechen[t + ((e + 1) % 3)];
            const k = a < b ? a * m + b : b * m + a;
            kanten.set(k, (kanten.get(k) || 0) + 1);
        }
    const saum = new Map();
    for (const [k, z] of kanten) {
        if (z !== 1) continue;
        const a = Math.floor(k / m),
            b = k - a * m;
        if (!saum.has(a)) saum.set(a, []);
        if (!saum.has(b)) saum.set(b, []);
        saum.get(a).push(b);
        saum.get(b).push(a);
    }
    // DER ANLIEGENDE STOFF SPANNT SICH IM GUSS (K45-2, ohne Weite — unverändert): Stoff liegt auf den Höhen der Haut und überbrückt
    // ihre Mulden (Nabel, Muskel-Fugen, die Zacken der Regions-Grenze) — 24 Schritte Laplace (λ 0,5) mit der Bedingung, nie näher
    // als `dicke` an der Haut zu liegen (gemessen entlang der Haut-Normale der Ecke): die Mulde füllt sich, die Höhe hält; der
    // Saum bleibt auf der Haut liegen (kein Spalt am Kragen und am Ärmel). DER WEITE STOFF (w28-leib-nah) spannt sich erst über
    // der Gestalt (`__stoffSpannt`, nach dem Relief-Leser): im Guss füllte er die Fugen zwischen den Kugeln des Rumpfs, der
    // Leser glättete darunter die Haut — und die Füllung stand als Quer-Wülste im Poncho (±0,7 cm im Takt der Kette).
    if (!W) {
        // die Haut unter jeder Stoff-Ecke (S) und ihre Normale (Nn)
        const nb = new Array(m),
            S = Float32Array.from(P),
            Nn = Float32Array.from(N);
        for (let t = 0; t < flaechen.length; t += 3)
            for (let e = 0; e < 3; e++) {
                const a = flaechen[t + e];
                (nb[a] || (nb[a] = new Set())).add(flaechen[t + ((e + 1) % 3)]).add(flaechen[t + ((e + 2) % 3)]);
            }
        const Q = new Float32Array(m * 3);
        for (let it = 0; it < 24; it++) {
            for (let i = 0; i < m; i++) {
                const A = saum.has(i) ? null : nb[i];
                let qx = pos[i * 3],
                    qy = pos[i * 3 + 1],
                    qz = pos[i * 3 + 2];
                if (A && A.size) {
                    let ax = 0,
                        ay = 0,
                        az = 0;
                    for (const j of A) {
                        ax += pos[j * 3];
                        ay += pos[j * 3 + 1];
                        az += pos[j * 3 + 2];
                    }
                    qx += 0.5 * (ax / A.size - qx);
                    qy += 0.5 * (ay / A.size - qy);
                    qz += 0.5 * (az / A.size - qz);
                }
                const h = (qx - S[i * 3]) * Nn[i * 3] + (qy - S[i * 3 + 1]) * Nn[i * 3 + 1] + (qz - S[i * 3 + 2]) * Nn[i * 3 + 2];
                if (h < dk[i]) {
                    qx += (dk[i] - h) * Nn[i * 3];
                    qy += (dk[i] - h) * Nn[i * 3 + 1];
                    qz += (dk[i] - h) * Nn[i * 3 + 2];
                }
                Q[i * 3] = qx;
                Q[i * 3 + 1] = qy;
                Q[i * 3 + 2] = qz;
            }
            pos.set(Q);
        }
    }
    // der Saum-Ring entlang seiner Kanten gemittelt (die Linie φ = 0 ist schon glatt: `STOFF_SAUM.saumGlatt` Runden)
    const ecken = [...saum.keys()].sort((a, b) => a - b);
    for (let it = 0; it < STOFF_SAUM.saumGlatt; it++) {
        const neu = new Float32Array(ecken.length * 3);
        ecken.forEach((v, e) => {
            const nb = saum.get(v);
            for (let d = 0; d < 3; d++) {
                let s = pos[v * 3 + d];
                for (const q of nb) s += pos[q * 3 + d];
                neu[e * 3 + d] = s / (nb.length + 1);
            }
        });
        ecken.forEach((v, e) => {
            for (let d = 0; d < 3; d++) pos[v * 3 + d] = neu[e * 3 + d];
        });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("skinIndex", new THREE.BufferAttribute(si, 4));
    geo.setAttribute("skinWeight", new THREE.BufferAttribute(sw, 4));
    geo.setIndex(new THREE.BufferAttribute(Uint32Array.from(flaechen), 1));
    geo.computeVertexNormals();
    return { geo, wahl, heb, weit: !!W, quelle: { i: Int32Array.from(QI), f: Float64Array.from(QF) } };
}

// DER KANTEN-KOLLAPS EINER HÜLLE (1310-15, Lehre 19 — die Kosten gehören ins Asset): Surface-Nets legt ein gleichmäßiges
// Netz über jede Fläche, auch über die flache Brust und das gerade Hosenbein. Der Kollaps nimmt Kanten, bis `ziel` Dreiecke
// bleiben, die billigste zuerst (Garland-Heckbert: die Summe der Ebenen-Quadriken beider Ecken, gewichtet mit der
// Flächen-Größe, am Rest-Punkt). Halbkanten-Kollaps: der Rest-Punkt ist ein Endpunkt, er behält Lage, Gewichte und Farbe —
// kein neues Attribut, die Haut bleibt an denselben Knochen. Der Rand steht fest (der Saum der Haut unter dem Ärmel),
// verworfen wird jeder Kollaps, der die Mannigfaltigkeit bricht (Link-Bedingung) oder eine Fläche umklappt. Deterministisch:
// Kosten, bei Gleichstand die Ecken-Nummern. Rückgabe: eine neue, dichte Geometrie (oder `geo`, wenn nichts zu tun ist).
// DIE NAHT (mensch.K4, rein additiv: `zone` je Fläche): eine Kante zwischen Flächen zweier Zonen ist Naht — eine Ecke auf ihr
// kollabiert nur entlang ihrer Naht (auf den Nachbarn der Naht), eine Ecke an drei Zonen steht fest, und die Naht trägt ihre
// Ebenen-Quadrik quer zur Fläche (sie bleibt, wo die Farbe geschnitten wurde). Die Zone der Flächen reist mit (`userData.zone`).
function __huelleKollaps(geo, ziel, zone) {
    const pa = geo.attributes.position;
    const n = pa.count;
    const I0 = geo.index && geo.index.array;
    if (!I0 || I0.length / 3 <= ziel) return geo;
    const P = new Float64Array(n * 3);
    for (let i = 0; i < n; i++) {
        P[i * 3] = pa.getX(i);
        P[i * 3 + 1] = pa.getY(i);
        P[i * 3 + 2] = pa.getZ(i);
    }
    const F = Int32Array.from(I0);
    const mAll = F.length / 3;
    let m = mAll;
    const lebt = new Uint8Array(mAll).fill(1);
    const vf = Array.from({ length: n }, () => []);
    for (let f = 0; f < mAll; f++) for (let k = 0; k < 3; k++) vf[F[f * 3 + k]].push(f);
    // die Quadriken (symmetrisch 4×4 als 10 Werte) und die Rand-Ecken (eine Kante mit nur einer Fläche)
    const Q = new Float64Array(n * 10);
    const kanten = new Map();
    for (let f = 0; f < mAll; f++) {
        const a = F[f * 3],
            b = F[f * 3 + 1],
            c = F[f * 3 + 2];
        const ux = P[b * 3] - P[a * 3],
            uy = P[b * 3 + 1] - P[a * 3 + 1],
            uz = P[b * 3 + 2] - P[a * 3 + 2];
        const vx = P[c * 3] - P[a * 3],
            vy = P[c * 3 + 1] - P[a * 3 + 1],
            vz = P[c * 3 + 2] - P[a * 3 + 2];
        let nx = uy * vz - uz * vy,
            ny = uz * vx - ux * vz,
            nz = ux * vy - uy * vx;
        const L = Math.hypot(nx, ny, nz);
        if (L > 1e-20) {
            nx /= L;
            ny /= L;
            nz /= L;
            const d = -(nx * P[a * 3] + ny * P[a * 3 + 1] + nz * P[a * 3 + 2]);
            const w = L / 2;
            const q = [nx * nx, nx * ny, nx * nz, nx * d, ny * ny, ny * nz, ny * d, nz * nz, nz * d, d * d];
            for (const v of [a, b, c]) for (let k = 0; k < 10; k++) Q[v * 10 + k] += w * q[k];
        }
        for (const [x, y] of [
            [a, b],
            [b, c],
            [c, a],
        ]) {
            const key = x < y ? x * n + y : y * n + x;
            kanten.set(key, (kanten.get(key) || 0) + 1);
        }
    }
    const fest = new Uint8Array(n);
    for (const [key, z] of kanten)
        if (z === 1) {
            fest[Math.floor(key / n)] = 1;
            fest[key % n] = 1;
        }
    // die Zonen um eine Ecke (lebende Flächen) und ob (u, v) Naht ist
    const zonenUm = (u) => {
        const s = new Set();
        for (const f of vf[u]) if (lebt[f]) s.add(zone[f]);
        return s;
    };
    const naht = (u, v) => {
        let z0 = -1;
        for (const f of vf[u])
            if (lebt[f] && (F[f * 3] === v || F[f * 3 + 1] === v || F[f * 3 + 2] === v)) {
                if (z0 < 0) z0 = zone[f];
                else if (zone[f] !== z0) return true;
            }
        return false;
    };
    if (zone) {
        for (let v = 0; v < n; v++) if (zonenUm(v).size > 2) fest[v] = 1;
        for (let f = 0; f < mAll; f++)
            for (let k = 0; k < 3; k++) {
                const a = F[f * 3 + k],
                    b = F[f * 3 + ((k + 1) % 3)],
                    c = F[f * 3 + ((k + 2) % 3)];
                if (a > b || !naht(a, b)) continue;
                // die Ebene durch die Naht-Kante, senkrecht zur Fläche (Gewicht 10·|e|²)
                const ex = P[b * 3] - P[a * 3],
                    ey = P[b * 3 + 1] - P[a * 3 + 1],
                    ez = P[b * 3 + 2] - P[a * 3 + 2];
                const ux = P[c * 3] - P[a * 3],
                    uy = P[c * 3 + 1] - P[a * 3 + 1],
                    uz = P[c * 3 + 2] - P[a * 3 + 2];
                const fx = ey * uz - ez * uy,
                    fy = ez * ux - ex * uz,
                    fz = ex * uy - ey * ux;
                let nx = ey * fz - ez * fy,
                    ny = ez * fx - ex * fz,
                    nz = ex * fy - ey * fx;
                const L = Math.hypot(nx, ny, nz);
                if (!(L > 1e-20)) continue;
                [nx, ny, nz] = [nx / L, ny / L, nz / L];
                const d = -(nx * P[a * 3] + ny * P[a * 3 + 1] + nz * P[a * 3 + 2]);
                const w = 10 * (ex * ex + ey * ey + ez * ez);
                const q = [nx * nx, nx * ny, nx * nz, nx * d, ny * ny, ny * nz, ny * d, nz * nz, nz * d, d * d];
                for (const v of [a, b]) for (let j = 0; j < 10; j++) Q[v * 10 + j] += w * q[j];
            }
    }
    const kosten = (u, v) => {
        const x = P[v * 3],
            y = P[v * 3 + 1],
            z = P[v * 3 + 2];
        const A = u * 10,
            Bq = v * 10;
        const q = (k) => Q[A + k] + Q[Bq + k];
        return (
            q(0) * x * x +
            2 * q(1) * x * y +
            2 * q(2) * x * z +
            2 * q(3) * x +
            q(4) * y * y +
            2 * q(5) * y * z +
            2 * q(6) * y +
            q(7) * z * z +
            2 * q(8) * z +
            q(9)
        );
    };
    // die Halde (binärer Min-Heap über Kosten, Gleichstand nach u, v), Einträge mit den Versionen beider Ecken
    const hc = [],
        hu = [],
        hv = [],
        hs = [];
    const ver = new Uint32Array(n);
    const vor = (i, j) => hc[i] < hc[j] || (hc[i] === hc[j] && (hu[i] < hu[j] || (hu[i] === hu[j] && hv[i] < hv[j])));
    const tausch = (i, j) => {
        [hc[i], hc[j]] = [hc[j], hc[i]];
        [hu[i], hu[j]] = [hu[j], hu[i]];
        [hv[i], hv[j]] = [hv[j], hv[i]];
        [hs[i], hs[j]] = [hs[j], hs[i]];
    };
    const legen = (u, v) => {
        if (fest[u]) return;
        let i = hc.length;
        hc.push(kosten(u, v));
        hu.push(u);
        hv.push(v);
        hs.push(ver[u] + ver[v] * 4294967296);
        while (i > 0) {
            const p = (i - 1) >> 1;
            if (!vor(i, p)) break;
            tausch(i, p);
            i = p;
        }
    };
    const nehmen = () => {
        const last = hc.length - 1;
        tausch(0, last);
        const r = [hu.pop(), hv.pop(), hs.pop()];
        hc.pop();
        let i = 0;
        for (;;) {
            const l = 2 * i + 1,
                rr = l + 1;
            let k = i;
            if (l < hc.length && vor(l, k)) k = l;
            if (rr < hc.length && vor(rr, k)) k = rr;
            if (k === i) break;
            tausch(i, k);
            i = k;
        }
        return r;
    };
    for (const key of kanten.keys()) {
        const a = Math.floor(key / n),
            b = key % n;
        legen(a, b);
        legen(b, a);
    }
    const weg = new Uint8Array(n);
    const nachbarn = (u) => {
        const s = new Set();
        for (const f of vf[u]) if (lebt[f]) for (let k = 0; k < 3; k++) if (F[f * 3 + k] !== u) s.add(F[f * 3 + k]);
        return s;
    };
    const normale = (f, ersetze, durch) => {
        const e = [0, 1, 2].map((k) => (F[f * 3 + k] === ersetze ? durch : F[f * 3 + k]));
        const ux = P[e[1] * 3] - P[e[0] * 3],
            uy = P[e[1] * 3 + 1] - P[e[0] * 3 + 1],
            uz = P[e[1] * 3 + 2] - P[e[0] * 3 + 2];
        const vx = P[e[2] * 3] - P[e[0] * 3],
            vy = P[e[2] * 3 + 1] - P[e[0] * 3 + 1],
            vz = P[e[2] * 3 + 2] - P[e[0] * 3 + 2];
        return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    };
    while (m > ziel && hc.length) {
        const [u, v, s] = nehmen();
        if (weg[u] || weg[v] || s !== ver[u] + ver[v] * 4294967296) continue;
        // die Link-Bedingung: die gemeinsamen Nachbarn sind genau die Spitzen der Flächen über der Kante
        const Nu = nachbarn(u),
            Nv = nachbarn(v);
        if (!Nu.has(v)) continue;
        let gemeinsam = 0;
        for (const w of Nu) if (Nv.has(w)) gemeinsam++;
        let ueber = 0;
        for (const f of vf[u]) if (lebt[f] && (F[f * 3] === v || F[f * 3 + 1] === v || F[f * 3 + 2] === v)) ueber++;
        if (gemeinsam !== ueber) continue;
        // die Naht: eine Ecke auf ihr geht nur entlang ihrer Naht
        if (zone && zonenUm(u).size > 1 && !naht(u, v)) continue;
        // keine Fläche klappt um, keine entartet
        let gut = true;
        for (const f of vf[u]) {
            if (!lebt[f] || F[f * 3] === v || F[f * 3 + 1] === v || F[f * 3 + 2] === v) continue;
            const a = normale(f, -1, -1),
                b = normale(f, u, v);
            const la = Math.hypot(a[0], a[1], a[2]),
                lb = Math.hypot(b[0], b[1], b[2]);
            if (!(lb > 1e-12 * (la + 1e-30)) || (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (la * lb) < 0.2) {
                gut = false;
                break;
            }
        }
        if (!gut) continue;
        for (const f of vf[u]) {
            if (!lebt[f]) continue;
            if (F[f * 3] === v || F[f * 3 + 1] === v || F[f * 3 + 2] === v) {
                lebt[f] = 0;
                m--;
            } else {
                for (let k = 0; k < 3; k++) if (F[f * 3 + k] === u) F[f * 3 + k] = v;
                vf[v].push(f);
            }
        }
        weg[u] = 1;
        for (let k = 0; k < 10; k++) Q[v * 10 + k] += Q[u * 10 + k];
        ver[v]++;
        for (const w of nachbarn(v)) {
            legen(v, w);
            legen(w, v);
        }
    }
    // die dichte Geometrie: die überlebenden Ecken mit allen Attributen, der Index neu
    const karte = new Int32Array(n).fill(-1);
    const idx = [];
    let neu = 0;
    for (let f = 0; f < mAll; f++)
        if (lebt[f])
            for (let k = 0; k < 3; k++) {
                const v = F[f * 3 + k];
                if (karte[v] < 0) karte[v] = neu++;
                idx.push(karte[v]);
            }
    const ng = new THREE.BufferGeometry();
    for (const name of Object.keys(geo.attributes)) {
        if (name === "normal") continue;
        const at = geo.attributes[name];
        const arr = new at.array.constructor(neu * at.itemSize);
        for (let i = 0; i < n; i++)
            if (karte[i] >= 0) for (let k = 0; k < at.itemSize; k++) arr[karte[i] * at.itemSize + k] = at.array[i * at.itemSize + k];
        ng.setAttribute(name, new THREE.BufferAttribute(arr, at.itemSize));
    }
    ng.setIndex(new THREE.BufferAttribute(Uint32Array.from(idx), 1));
    ng.computeVertexNormals();
    if (zone) {
        const zn = [];
        for (let f = 0; f < mAll; f++) if (lebt[f]) zn.push(zone[f]);
        ng.userData.zone = Uint8Array.from(zn);
    }
    return ng;
}

// ── DER LEIB DER MENGE (mensch.K4, die Stufen 2 und 3, rein additiv): EINE Hülle wie beim Tier ──
// Bis mensch.K4 war die Mengen-Stufe die Hüllen-Maschine der Nah-Stufe auf gröberem Raster: die Haut, der Stoff aus der Haut
// und jede Kleid-Hülle je für sich auf die Zeile kollabiert, der Kopf eine Traube kleiner Kugeln. Im Bild der Stufe (Software-
// Raster, Moderne weiß/rot): die Grenze Hemd–Hose als Treppe der Haut-Dreiecke, rote Sprenkel im Weiß (zwei Flächen 0,008 E
// auseinander, je für sich vereinfacht), der Poncho ein Sack mit eingesunkenem Kopf, die nackten Beine in Spitzen, in Stufe 3
// die Schienbeine fort; die Poncho-Tracht trug 2 479 statt 1 700 und 1 216 statt 760 Dreiecke (die Kugeln standen fest). Jetzt
// gießt derselbe SDF-Guss wie die Tier-Haut (`__tierPrims` → `__tierFeld` → `__huelleAusFeld`, `__primGewichte`) EINE
// geschlossene Hülle des ganzen Leibs in der Spreiz-Pose: Haut, Kopf, Hände, Füße, das Haar als Kappe (koerper `haarKappe`),
// jedes Kleid als Volumen seiner Teile (die Zone trägt ihre Stoff-Dicke oder, ohne sie, ihren Abstand auf: der Poncho fällt
// weit, der Schuh). vox = Rasterweite (Lab-Einheiten, der Leib ~6,3 E) je Stufe, blend = die Verrundung der Nähte, fall = die
// Verrundung des Stoffs, der fällt (die Zone ohne Stoff-Dicke: der Poncho überbrückt Taille und Achsel, statt jedes Teil
// aufzublasen — mit blend stand er als Acht um Brust und Hüfte), rauheit = der EINE Stoff des Leibs (die Farben trägt die Ecke).
var MENSCH_MENGE = Object.freeze({
    vox: 0.06,
    voxFern: 0.09,
    blend: 0.06,
    rauheit: 0.74,
    klassen: Object.freeze(["skin", "lips", "shorts", "joint", "haarKappe"]),
});
// Die Zonen des Leibs je Primitiv: 0 = die Haut, 1 = das Haar, 2 + i = die Kleid-Zone i (koerper `kleidZonen`, die erste
// Zone, die sein Teil nennt, gewinnt: das Hemd liegt über dem Bund der Hose). Sein Teil ist der benannte Knoten (`B.parts`),
// unter einer Gruppe, die eine Zone nennt (der Schuh: das Gelenk ankle), ihr Name; ein unbenanntes Füll-Teil trägt den Teil
// des nächsten benannten (wie der Stoff aus der Haut).
function __mengenLeib(kern, B, dials, matFuer, gelenkVon, skinJoints, fern, ziel, gestalt) {
    const MM = MENSCH_MENGE;
    const vox = fern ? MM.voxFern : MM.vox;
    const { prims, hoehlen, zonen } = __mengenPrims(kern, B, dials, matFuer, gelenkVon, vox);
    const F = __tierFeld(prims, vox, MM.blend);
    const roh = __huelleAusFeld(kern, F.f, F.nx, F.ny, F.nz, F.lo, vox, 0, 0, null, null, 0, undefined, true);
    if (!roh) throw new Error("MENGEN-LEIB: der Guss lieferte keine Fläche (fail-closed)");
    return __mengenLeibAusFeld(kern, B, matFuer, skinJoints, prims, hoehlen, zonen, F, roh, vox, ziel, gestalt);
}

// DIE PRIMITIVE DES MENGEN-LEIBS (die EINE Rechnung vor dem Feld, `__mengenLeib` und der Leib-Raum `__leibRaumTafel` lesen sie):
// die Kappe des Haars am Kopf, die Kugeln und Zylinder der Klassen, die Höhlen, je Primitiv sein Teil, seine Zone und ihre
// Auflage (der Stoff liegt um seine Dicke über dem Leib). `p.ti` ist sein Platz im Baum — dieselbe Zahl in jedem Baum desselben
// Gesetzes, gleich welche Dials ihn formen (der Leib-Raum paart daran die Primitive zweier Leiber).
function __mengenPrims(kern, B, dials, matFuer, gelenkVon, vox) {
    const MM = MENSCH_MENGE;
    const kopf = B.parts.head;
    const kappen = kern.haarKappe(dials).map((k) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(k.r, 8, 6), matFuer("haarKappe"));
        m.position.set(k.c[0], k.c[1], k.c[2]);
        m.scale.set(k.sc[0], k.sc[1], k.sc[2]);
        kopf.add(m);
        return m;
    });
    B.character.updateMatrixWorld(true);
    const prims = __tierPrims(B.character, B.character, () => true, vox, MM.blend, gelenkVon, MM.klassen, true);
    // DIE HAUT LIEGT ÜBER DEN TRÄGERN (w28-gestalt, koerper MENSCH_GESTALT.leibHaut.dicke — dieselbe Zahl wie die Haut der nahen
    // Stufe, `__leibHaut`): Rumpf, Hals und Glieder tragen sie, Kopf, Hände und Füße nicht (ihre Haut ist ihr Primitiv). Der
    // Relief-Leser setzt sie voraus (koerper `leibRelief`: „der Guss steht überall um leibHaut.dicke über den Trägern“ — sein
    // Band um den Schnitt des Rumpfs, das Dach, das um sie sinkt). Bis hier goss die Menge die nackten Träger: die Wand des
    // Rumpfs lag unter dem Band und trat nicht auf ihren Schnitt, das Dach sank um die Dicke unter seinen Träger.
    const LH = (kern.MENSCH_GESTALT || {}).leibHaut;
    if (!LH || !(LH.dicke >= 0)) throw new Error("MENGEN-LEIB: MENSCH_GESTALT.leibHaut.dicke fehlt (fail-closed)");
    const ohneHaut = ["head", "hand1", "hand-1", "ankle1", "ankle-1"].map((nm) => B.parts[nm]).filter(Boolean);
    // DIE HAND WÄCHST NICHT ÜBER IHRE GESTALT (w28-satz-hand): Handfläche, Finger und Daumen tragen keinen Dicken-Zuschlag des
    // Rasters (`TIER_HAUT.minDicke`, der dünne Glieder der Tiere auf grobem Raster hält). Ihre Finger liegen unter dem Raster der
    // Menge; der Zuschlag hob jeden auf 0,75 vox, sie flossen zu EINEM Klumpen in der Ausdehnung der offenen Hand — die Faust des
    // Satzes neben der offenen Hand des nahen Leibs (das Dorf im Poncho: bedeckte Fläche von vorn +36…+40 %, von der Seite
    // +24…+42 %, gate:mensch-anatomie `menge.hand`).
    const haende = ["hand1", "hand-1"].map((nm) => B.parts[nm]).filter(Boolean);
    for (const p of prims) {
        let [frei, hand] = [true, false];
        for (let c = p.node; c; c = c.parent) [frei, hand] = [frei && !ohneHaut.includes(c), hand || haende.includes(c)];
        if (hand) [p.ext, p.auf] = [p.ext - p.auf, 0];
        if (!frei) continue;
        p.auf += LH.dicke;
        p.ext += LH.dicke;
    }
    // die Höhlen der Augen (Klasse socket) formen nichts: sie sind ein Ton der Haut wie in der Kopf-Haut der Nah-Stufe
    const hoehlen = __tierPrims(B.character, B.character, () => true, vox, MM.blend, gelenkVon, ["socket"], true);
    const platz = new Map();
    B.character.traverse((o) => o.isMesh && platz.set(o, platz.size));
    for (const p of prims) p.ti = platz.get(p.node);
    for (const m of kappen) kopf.remove(m);
    const zonen = kern.kleidZonen(dials) || [];
    const teilVon = new Map();
    for (const nm of Object.keys(B.parts)) if (B.parts[nm] && !teilVon.has(B.parts[nm])) teilVon.set(B.parts[nm], nm);
    const gruppen = new Set();
    for (const z of zonen) for (const t of z.teile || []) if (B.parts[t] && !B.parts[t].isMesh) gruppen.add(t);
    // DIE HAND GEHÖRT SICH SELBST (w28-satz-hand): der Weg eines Primitivs zu seinem Teil endet an der Hand — Handfläche, Finger
    // und Daumen tragen den Teil „hand“, nie den Ärmel, unter dessen Gelenk die Hand im Baum hängt (wie nah: die Hand-Haut ist ein
    // eigener Guss, der Stoff aus der Haut endet am Handgelenk). Bis hier erbte die Hand die Zone des Ellbogens, sobald ein
    // Oberteil ihn nennt (der Pullover der Vorlage): der Ärmel goss die Hand als Stoff, die Faust des Satzes neben der offenen
    // Hand des nahen Leibs (Ofen, Vorlage der Siedlung 0x51ed: Dicke +36 %, Breite +22…+26 %, Länge +11…+13 %).
    for (const p of prims) {
        p.teil = teilVon.has(p.node) ? teilVon.get(p.node) : null;
        // (eine Form nur des bloßen Fußes — die Fessel, koerper MENSCH_GESTALT.fuss — trägt den Teil des nächsten benannten: das Bein)
        for (let c = p.node.userData.__nurBloss ? null : p.node.parent; p.teil === null && c; c = c.parent) if (gruppen.has(teilVon.get(c)) || haende.includes(c)) p.teil = teilVon.get(c);
    }
    const benannt = prims.filter((p) => p.teil !== null);
    for (const p of prims) {
        if (p.teil !== null) continue;
        let bd = Infinity;
        for (const q of benannt) {
            const d = (q.c[0] - p.c[0]) ** 2 + (q.c[1] - p.c[1]) ** 2 + (q.c[2] - p.c[2]) ** 2;
            if (d < bd) [bd, p.teil] = [d, q.teil];
        }
    }
    // DER STOFF MIT OBEREM RAND LIEGT ÜBER DEM OBERTEIL (leib-ruhe-1 15, koerper KLEID `kleid.traeger`): eine Zone mit Bund (`bund`, ihr
    // oberer Rand — der Trägerrock unter der Achsel) nimmt jedes Primitiv ihrer Teile, dessen Mitte unter diesem Rand liegt, auch wenn
    // eine Zone davor den Teil nennt (das Kleid darunter). Bis hier gewann die erste Zone: der Trägerrock der Menge begann an der Hüfte.
    const linieY = (b) => {
        const [a, c] = [prims.find((q) => q.teil === b[0]), prims.find((q) => q.teil === b[1])];
        return a && c ? 0.5 * (a.c[1] + c.c[1]) : null;
    };
    const oben = zonen.map((z) => (z.bund && z.bund.bund && linieY(z.bund.bund) !== null ? linieY(z.bund.bund) - z.bund.tiefer : null));
    const unten = zonen.map((z) => (z.saum && z.saum.bund && linieY(z.saum.bund) !== null ? linieY(z.saum.bund) - z.saum.tiefer : -Infinity)); // prettier-ignore
    for (const p of prims) {
        const kl = p.node.material.userData.__klasse;
        p.zone = kl === "haarKappe" ? 1 : 0;
        if (kl !== "haarKappe" && kl !== "lips")
            for (let i = 0; i < zonen.length && p.zone === 0; i++) if ((zonen[i].teile || []).includes(p.teil)) p.zone = 2 + i;
        if (p.zone >= 2) for (let i = 0; i < zonen.length; i++) if (oben[i] !== null && p.c[1] < oben[i] && p.c[1] > unten[i] && (zonen[i].teile || []).includes(p.teil)) p.zone = 2 + i; // prettier-ignore
        if (p.zone >= 2) {
            const z = zonen[p.zone - 2];
            // (w28-leib-nah: die Weite des Kleids trägt auch die Menge — am Abstand ihres Primitivs von der Mitte des Teils `um`)
            const um = z.weite ? (prims.find((q) => q.teil === z.weite.um) || {}).c : null;
            const mehr = um ? z.weite.mehr * Math.min(1, Math.max(0, (Math.hypot(p.c[0] - um[0], p.c[1] - um[1], p.c[2] - um[2]) - z.weite.ab) / (z.weite.bis - z.weite.ab))) : 0;
            if (!(z.dicke > 0)) throw new Error("MENGEN-LEIB: die Kleid-Zone „" + z.schnitt + "“ trägt keine Dicke — jeder Stoff liegt um seine Dicke über der Haut (fail-closed)"); // prettier-ignore
            const auf = z.dicke + mehr;
            p.auf += auf;
            p.ext += auf;
            p.stoff = auf; // die Auflage seines Kleids allein (die Gewichte lesen die Haut darunter, `__mengenGewichte`)
        }
    }
    // DER ROCK DER MENGE FÄLLT (leib-ruhe-1 15, koerper KLEID `faellt` — dasselbe Gesetz wie `__stoffFaellt` der nahen Stufe): je
    // Zone mit `faellt` und Saum EINE Röhre von `ab` unter dem Bund bis an den Saum, die Primitive des Leibs darunter liegen in ihr.
    // Bis hier kannte die Menge die Linie des Saums nicht: die Tunika endete mit dem Rumpf, der Schenkel trug die Hose — fern lief
    // Fresnid (904) in Hemd und Hose, nah in der Tunika, die Frau der Menge in der Tracht des Mannes.
    const roehren = [];
    zonen.forEach((z, i) => {
        const r = z.faellt && z.saum && z.saum.bund ? __mengenRock(prims, z, 2 + i, vox) : null;
        if (r) roehren.push(r);
    });
    for (const r of roehren) prims.unshift(r);
    return { prims, hoehlen, zonen };
}

// DIE RÖHRE EINES FALLENDEN ROCKS DER MENGE (`__mengenPrims`): gelesen wie die nahe Stufe (`__stoffFaellt`) — je Ring (`R` von `y0`
// bis zum Saum) und Sektor (`K` um die Achse des Bunds) der weiteste Rand des Leibs ohne die Arme (vom Rand nach innen getastet), von
// oben nach unten nie enger, je Sektor die Spitze der Nachbarn, zum Saum um `mehr` weiter, `luft` über dem Stoff; der offene Umhang
// schneidet an seiner Ebene (`offen`). Ein Primitiv ohne Knoten: sein Abstand `__mengenRockAbstand` (die Röhre bis zum Saum, ein
// flacher Rand), sein Rahmen die Ellipse um sie (der Leib-Raum paart daran die Röhren zweier Leiber, `ti` je Zone), seine Ecken
// tragen die Gewichte der Beine darunter (`__mengenGewichte` liest ihn nie).
var MENGEN_ROCK = Object.freeze({ K: 16, R: 6 });
function __mengenRock(prims, z, zone, vox) {
    const { K, R } = MENGEN_ROCK;
    const b0 = prims.find((q) => q.teil === z.saum.bund[0]),
        b1 = prims.find((q) => q.teil === z.saum.bund[1]);
    if (!b0 || !b1) throw new Error("MENGEN-LEIB: der Bund „" + z.saum.bund.join("/") + "“ des fallenden Rocks fehlt im Leib (fail-closed)"); // prettier-ignore
    const yB = 0.5 * (b0.c[1] + b1.c[1]),
        y0 = yB - z.faellt.ab,
        yS = yB - z.saum.tiefer;
    if (!(y0 - yS > 0.2)) return null;
    const dy = (y0 - yS) / R,
        cx = 0.5 * (b0.c[0] + b1.c[0]),
        cz = 0.5 * (b0.c[2] + b1.c[2]);
    const leib = prims.filter((p) => !/^(arm|elbow|hand)/.test(p.j || ""));
    const feld = (x, y, w) => {
        let d = Infinity;
        for (const p of leib) {
            const ex = x - p.c[0],
                ey = y - p.c[1],
                ez = w - p.c[2];
            if (Math.sqrt(ex * ex + ey * ey + ez * ez) - p.ext > d) continue;
            const a = __tierAbstand(p, x, y, w);
            if (a < d) d = a;
        }
        return d;
    };
    // vom Rand nach innen getastet: der äußerste Punkt des Leibs je Ring und Sektor (0: der Strahl trifft nichts — zwischen den Beinen)
    const rad = new Float64Array((R + 1) * K);
    for (let k = 0; k <= R; k++)
        for (let b = 0; b < K; b++) {
            const th = ((b + 0.5) / K) * 2 * Math.PI,
                ux = Math.cos(th),
                uz = Math.sin(th),
                y = y0 - k * dy;
            let t = 3;
            while (t > 0) {
                const d = feld(cx + t * ux, y, cz + t * uz);
                if (d <= 0.25 * vox) break;
                t -= Math.max(0.5 * d, 0.25 * vox);
            }
            rad[k * K + b] = Math.max(0, t);
        }
    for (let k = 0; k <= R; k++) {
        const a = rad.slice(k * K, k * K + K),
            s = Math.min(1, k / 2);
        for (let b = 0; b < K; b++) rad[k * K + b] = a[b] + s * (Math.max(a[b], a[(b + 1) % K], a[(b + K - 1) % K]) - a[b]);
        if (k > 0) for (let b = 0; b < K; b++) if (rad[k * K + b] < rad[(k - 1) * K + b]) rad[k * K + b] = rad[(k - 1) * K + b];
    }
    let rx = 0,
        rz = 0;
    for (let k = 0; k <= R; k++)
        for (let b = 0; b < K; b++) {
            const th = ((b + 0.5) / K) * 2 * Math.PI;
            rad[k * K + b] += z.faellt.luft * Math.min(1, k / 2) + (z.faellt.mehr * k) / R;
            rx = Math.max(rx, Math.abs(rad[k * K + b] * Math.cos(th)));
            rz = Math.max(rz, Math.abs(rad[k * K + b] * Math.sin(th)));
        }
    // die Ebene des offenen Umhangs (wie die nahe Stufe: durch die Mitte des ersten Bund-Teils, um `vor` gerückt)
    let ebene = null;
    if (z.offen) {
        const [nx, nz] = z.offen.n,
            L = Math.hypot(nx, nz);
        ebene = { n: [nx / L, nz / L], d: (nx * b0.c[0] + nz * b0.c[2]) / L + z.offen.vor };
    }
    const h = 0.5 * (y0 - yS),
        c = [cx, yS + h, cz];
    const Mi = Float64Array.from(new THREE.Matrix4().compose(new THREE.Vector3(...c), new THREE.Quaternion(), new THREE.Vector3(rx, h, rz)).invert().elements); // prettier-ignore
    const ext = Math.hypot(Math.max(rx, rz), h) + MENSCH_MENGE.blend + 2 * vox;
    return { rock: { y0, dy, R, K, cx, cz, rad, ebene }, node: null, r: 1, Mi, c, ext, auf: 0, halb: Math.min(rx, rz, h), j: "mensch", teil: null, zone, stoff: 0, ti: -zone }; // prettier-ignore
}
// Der Abstand zur Röhre des Rocks (erste Ordnung wie `__tierAbstand`): radial gegen den Rand im Ring und Sektor (linear zwischen
// beiden), oben und am Saum flach, an der Ebene des offenen Stoffs geschnitten
function __mengenRockAbstand(p, x, y, w) {
    const { y0, dy, R, K, cx, cz, rad, ebene } = p.rock;
    const ex = x - cx,
        ez = w - cz;
    const kf = Math.min(R, Math.max(0, (y0 - y) / dy)),
        k0 = Math.min(R - 1, Math.floor(kf)),
        fk = kf - k0;
    const bf = ((Math.atan2(ez, ex) / (2 * Math.PI) + 1) * K - 0.5 + K) % K,
        bA = Math.floor(bf),
        fb = bf - bA,
        bB = (bA + 1) % K;
    const ring = (k) => (1 - fb) * rad[k * K + bA] + fb * rad[k * K + bB];
    const dr = Math.hypot(ex, ez) - ((1 - fk) * ring(k0) + fk * ring(k0 + 1)),
        dv = Math.max(y - y0, y0 - R * dy - y);
    let d = dr > 0 && dv > 0 ? Math.hypot(dr, dv) : Math.max(dr, dv);
    if (ebene) d = Math.max(d, ebene.n[0] * x + ebene.n[1] * w - ebene.d);
    return d;
}

// DIE GEWICHTE DES MENGEN-LEIBS an den Ecken q (x, y, z je Ecke; die EINE Rechnung, der Guss und der Leib-Raum lesen sie): je Ecke
// die Tier-Regel über den Abstand zur Oberfläche der Primitive, im Rahmen [lo, hi] ihres Felds (`__primRahmen`).
// DIE GEWICHTE LIEST DIE HAUT UNTER DEM STOFF (w28-gestalt-norm — wie nah: der Stoff aus der Haut trägt die Gewichte seiner Haut,
// EIN Verformungsfeld): je Ecke der Punkt ihrer Haut (`heb`: ihr Weg von ihr, `__mengenHebung`) gegen die Primitive ohne die Auflage
// ihres Kleids (`p.stoff`). Bis hier maß die Ecke am Primitiv MIT seinem Kleid: der um die Weite des Ponchos gehobene Rumpf lag
// am Saum näher als das Bein — der Saum des Satzes hing am Rumpf (Gewicht 0,88) und wich dem Arm, der nahe Saum trägt das Bein
// (≤ 0,5) und steht (Poncho-Dorf 0x51ed, y 2,8–2,9 E: Saum nah ±0,93, Satz ±0,82).
function __mengenGewichte(prims, lo, hi, vox, q, skinJoints, heb) {
    const MM = MENSCH_MENGE;
    const H = hi[1] - lo[1];
    if (!heb || heb.length !== q.length) throw new Error("MENGEN-LEIB: die Gewichte ohne den Weg der Ecke von ihrer Haut (fail-closed)");
    // (die Röhre des fallenden Rocks trägt kein Gelenk: ihre Ecken hängen an den Beinen darunter, `__mengenRock`)
    const haut = prims.filter((p) => !p.rock).map((p) => (p.stoff > 0 ? Object.assign({}, p, { auf: p.auf - p.stoff, ext: p.ext - p.stoff }) : p)); // prettier-ignore
    const { zentren, kandidaten } = __primGewichte(haut, H, MM.blend, vox, lo, hi);
    const eW = TIER_HAUT.eW * H;
    const ecken = [];
    for (let i = 0; i < q.length; i += 3) ecken.push([q[i] - heb[i], q[i + 1] - heb[i + 1], q[i + 2] - heb[i + 2]]);
    return __hautGewichte(ecken, zentren, skinJoints, eW * eW, kandidaten);
}

// DIE GRENZE DES HAARS (w28-gesicht, koerper `haarGrenze` im Kopf-Raum): liegt der Punkt (im Raum des Felds) unter der Linie des Haars
// der Kappe `p`? Die Kappe ist ein volles Ellipsoid am Kopf (Lage und Skala, keine Drehung): ihr Ort im Kopf-Raum aus ihrem eigenen.
// Der EINE Leser für die Kopf-Haut der Nah-Stufe und den Leib der Menge — unter der Linie zählt die Kappe nicht.
function __unterHaarGrenze(kern, p, x, y, z) {
    if (typeof kern.haarGrenze !== "function") throw new Error("MENSCH-HAUT: koerper-Kern ohne haarGrenze — das Haar endet an seiner Linie (fail-closed)");
    const m = p.Mi,
        k = p.node;
    const qy = m[1] * x + m[5] * y + m[9] * z + m[13],
        qz = m[2] * x + m[6] * y + m[10] * z + m[14];
    return k.position.y + k.scale.y * qy < kern.haarGrenze(k.position.z + k.scale.z * qz);
}

// Der Mengen-Leib ab seinem Feld: die Zonen je Ecke, der Farb-Schnitt, der Kollaps auf die Zeile, die Gewichte.
// DIE HEBUNG DES KLEIDS DER MENGE (w28-gestalt): je Ecke ihr Weg von ihrer Haut — dieselbe Rechnung wie der Stoff aus der Haut der
// nahen Stufe (`__stoffAusHaut`): die Dicke ihrer Zone längs ihrer Normale, die Weite (der Poncho, `kleidZonen` weite) WAAGRECHT
// hinaus — die Normale ohne ihre Höhe, gemischt mit dem Strahl von der senkrechten Achse durch `um` (halb); unter der halben
// Länge schwindet sie. Längs der Normale gehoben trug die Weite den seitlich gestreckten Arm der Spreiz-Pose rundum auf: die
// Schulter des Satzes stand unter dem Poncho 0,06–0,13 E breiter als die des nahen Leibs. Eine Ecke an der Grenze zweier Zonen
// trägt die kleinere Auflage (die Haut am Saum hebt nichts). Rückgabe: `heb` (3 je Ecke), `dicke` (je Ecke: die ihrer Zone
// ohne Weite — die Lage, die die Anlage liest, wie nah `__lage`), `lageMax` (der längste Weg).
function __mengenHebung(mp, mi, mz, zonen, prims) {
    const mn = mp.length / 3;
    if (!mz || mz.length !== mi.length / 3) throw new Error("MENGEN-LEIB: die Zone je Fläche fehlt — das Kleid läse neben seiner Haut (fail-closed)");
    const um = zonen.map((z) => (z.weite ? (prims.find((q) => q.teil === z.weite.um) || {}).c || null : null));
    const sumE = new Float32Array(mn).fill(Infinity),
        dicke = new Float32Array(mn),
        mehrE = new Float32Array(mn),
        umE = new Int16Array(mn).fill(-1),
        nE = new Float32Array(mn * 3);
    for (let f = 0; f < mz.length; f++) {
        const e = [mi[3 * f], mi[3 * f + 1], mi[3 * f + 2]];
        const ax = mp[3 * e[1]] - mp[3 * e[0]], ay = mp[3 * e[1] + 1] - mp[3 * e[0] + 1], az = mp[3 * e[1] + 2] - mp[3 * e[0] + 2]; // prettier-ignore
        const bx = mp[3 * e[2]] - mp[3 * e[0]], by = mp[3 * e[2] + 1] - mp[3 * e[0] + 1], bz = mp[3 * e[2] + 2] - mp[3 * e[0] + 2]; // prettier-ignore
        const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; // prettier-ignore
        const zi = mz[f] >= 2 ? mz[f] - 2 : -1,
            Z = zi >= 0 ? zonen[zi] : null,
            u = zi >= 0 ? um[zi] : null;
        for (const v of e) {
            nE[3 * v] += nx;
            nE[3 * v + 1] += ny;
            nE[3 * v + 2] += nz;
            const d0 = Z ? Z.dicke : 0,
                mehr = u ? Z.weite.mehr * Math.min(1, Math.max(0, (Math.hypot(mp[3 * v] - u[0], mp[3 * v + 1] - u[1], mp[3 * v + 2] - u[2]) - Z.weite.ab) / (Z.weite.bis - Z.weite.ab))) : 0;
            if (d0 + mehr < sumE[v]) [sumE[v], dicke[v], mehrE[v], umE[v]] = [d0 + mehr, d0, mehr, u ? zi : -1];
        }
    }
    let lageMax = 0;
    const heb = new Float32Array(mn * 3);
    for (let v = 0; v < mn; v++) {
        const l = Math.hypot(nE[3 * v], nE[3 * v + 1], nE[3 * v + 2]);
        if (!(sumE[v] < Infinity) || !(l > 0)) {
            dicke[v] = 0;
            continue;
        }
        const N = [nE[3 * v] / l, nE[3 * v + 1] / l, nE[3 * v + 2] / l],
            o = [N[0] * dicke[v], N[1] * dicke[v], N[2] * dicke[v]];
        if (mehrE[v] > 0) {
            const u = um[umE[v]],
                x = mp[3 * v] - u[0],
                z = mp[3 * v + 2] - u[2],
                ra = Math.hypot(x, z) || 1,
                hx = N[0] + (0.5 * x) / ra,
                hz = N[2] + (0.5 * z) / ra,
                w = mehrE[v] / Math.max(0.5, Math.hypot(hx, hz));
            o[0] += hx * w;
            o[2] += hz * w;
        }
        heb.set(o, 3 * v);
        lageMax = Math.max(lageMax, Math.hypot(o[0], o[1], o[2]));
    }
    return { heb, dicke, lageMax };
}

function __mengenLeibAusFeld(kern, B, matFuer, skinJoints, prims, hoehlen, zonen, F, roh, vox, ziel, gestalt) {
    // je Ecke der Abstand zu jeder Zone (die Schranke zuerst: ein Primitiv, dessen |v − c| − Reichweite über dem Minimum seiner
    // Zone liegt, erreicht es nie), geschnitten, mit der Naht kollabiert
    const K = 2 + zonen.length;
    const pa = roh.attributes.position.array;
    // über der Linie des Haars zählt die Kappe um haarVor ihrer kleinsten Halbachse näher (koerper `kopfHaut.haarVor`, dieselbe
    // Regel wie die Kopf-Haut der Nah-Stufe)
    const haarVor = kern.MENSCH_GESTALT.kopfHaut.haarVor;
    if (!(haarVor >= 0)) throw new Error("MENGEN-LEIB: kopfHaut.haarVor fehlt (fail-closed)");
    const D = new Float32Array((pa.length / 3) * K).fill(Infinity);
    for (let i = 0; i < pa.length / 3; i++) {
        const [x, y, w] = [pa[i * 3], pa[i * 3 + 1], pa[i * 3 + 2]];
        for (const p of prims) {
            if (p.zone === 1 && __unterHaarGrenze(kern, p, x, y, w)) continue; // die Kappe zählt nur über der Linie des Haars
            const o = i * K + p.zone;
            const ex = x - p.c[0],
                ey = y - p.c[1],
                ez = w - p.c[2];
            const vor = p.zone === 1 ? haarVor * p.halb : 0;
            if (Math.sqrt(ex * ex + ey * ey + ez * ez) - p.ext - vor > D[o]) continue;
            const d = __tierAbstand(p, x, y, w) - vor;
            if (d < D[o]) D[o] = d;
        }
    }
    const S = __farbSchnitt(roh, D, K);
    roh.dispose();
    // DER KOLLAPS MISST AN DER GESTALT (w28-gestalt): seine Quadriken lesen jede Ecke dort, wo das Gesetz sie hinstellt — in der
    // Ruhe-Pose nach dem Relief (`gestalt`: derselbe Leser `leibRelief`, dieselbe Hebung) —, die Ecken, die bleiben, tragen ihre
    // Lage der Spreiz-Pose weiter (`aSpreiz` reist durch den Kollaps). Bis hier maß er am rohen Guss, den das Relief erst danach
    // formt: am Deltoid blieb kein Ring (Ringe bei y 4,37 und 4,76 E, der Lappen bei 4,6 E dazwischen), die Schulter des Satzes
    // stand 5–8 % schmaler als die des nahen Leibs.
    if (typeof gestalt !== "function") throw new Error("MENGEN-LEIB: ohne die Gestalt des Gesetzes misst der Kollaps am rohen Guss (fail-closed)");
    {
        const spreiz = Float32Array.from(S.geo.attributes.position.array);
        S.geo.setAttribute("aSpreiz", new THREE.BufferAttribute(spreiz, 3));
        const g0 = __mengenGewichte(prims, F.lo, F.hi, vox, spreiz, skinJoints, __mengenHebung(spreiz, S.geo.index.array, S.zone, zonen, prims).heb);
        const G = gestalt(spreiz, S.geo.index.array, S.zone, g0.sIdx, g0.sWgt, zonen, prims);
        if (!G || !G.form || G.form.length !== spreiz.length || !G.anlage || G.anlage.length !== spreiz.length) throw new Error("MENGEN-LEIB: die Gestalt des Gesetzes trägt nicht jede Ecke (fail-closed)"); // prettier-ignore
        S.geo.attributes.position.array.set(G.form);
        // der Weg der Anlage je Ecke (die dichte Hülle wich dem Arm, `gestalt`): er reist durch den Kollaps zur Ruhe-Pose der Stufe
        S.geo.setAttribute("aAnlage", new THREE.BufferAttribute(G.anlage, 3));
    }
    const geo = __huelleKollaps(S.geo, ziel, S.zone);
    geo.attributes.position.array.set(geo.attributes.aSpreiz.array);
    if (geo.index.count / 3 > ziel) throw new Error(`MENGEN-LEIB: die Zeile ${ziel} hält nicht (${geo.index.count / 3}, fail-closed)`);
    const zone = geo === S.geo ? S.zone : geo.userData.zone;
    if (geo !== S.geo) S.geo.dispose();
    // die Gewichte an den Ecken, die bleiben (Tier-Regel: der Abstand zur Oberfläche der Primitive)
    const { sIdx, sWgt } = __mengenGewichte(prims, F.lo, F.hi, vox, geo.attributes.position.array, skinJoints, __mengenHebung(geo.attributes.position.array, geo.index.array, zone, zonen, prims).heb); // prettier-ignore
    geo.setAttribute("skinIndex", new THREE.BufferAttribute(sIdx, 4));
    geo.setAttribute("skinWeight", new THREE.BufferAttribute(sWgt, 4));
    geo.setAttribute("aSpreiz", geo.attributes.position.clone()); // die Töne der Haut fragen den Ort der Spreiz-Pose
    const mesh = new THREE.Mesh(geo, matFuer("leib"));
    mesh.userData.__skinned = true;
    mesh.userData.__huelle = true;
    B.character.add(mesh);
    return { mesh, prims, hoehlen, zonen, zone };
}

// ── DER LEIB-RAUM (w26-leib-raum, REFERENZ-ATLAS Schnitt 4 — SMPL: Loper et al., SIGGRAPH Asia 2015): der Leib der Menge ist EINE
// Vorlage je Stufe an den Mittel-Knoten (koerper LEIB_RAUM), und jede Person ist ein Punkt in ihrem Raum — kein eigener Guss. Je
// Achse (ein Dial des Genoms, die Kappe des Haars als drei Achsen) trägt die Tafel an ihren Knoten den Weg jeder Ecke der Vorlage:
// die Ecke mit den Primitiven des Leibs getragen (Gewicht nach ihrem Abstand) und per Newton auf das Nullniveau des Felds des
// verschobenen Leibs gelegt, als Differenz zur Vorlage auf ihrem eigenen Feld (die Fläche des Rasters bleibt, nur die Änderung des
// Gesetzes wandert), dazu der Unterschied des Fett-Depots entlang der Normale. Gemessen (w26-leib-raum, Stufe 2, gegen den Guss
// jeder Person am Ofen vor dem Schnitt, 8 Samen über das ganze Genom): Raum Mittel 5,7 mm, p95 21 mm; die beste von 8 Gestalten
// 7,4 / 24; die Vorlage allein 11,7 / 29. Nächster Punkt und rein lineare Formziele trugen nicht (schlechter als die Vorlage allein).
// DAS FELD (`__leibRaumFeld`) ist das des Gusses ohne Raster: dieselbe Reihe, dieselbe Schranke, dieselbe Tiefe wie `__tierFeld` —
// ein Primitiv erreicht nur seine Kugel `ext`, darin ändert es nichts, wo |p − c| − (ext − blend − 2·vox) über a + blend liegt, und
// unter TIEF (−3·vox) ist der Punkt innen.
function __leibRaumFeld(prims, vox, x, y, z) {
    const MM = MENSCH_MENGE;
    const TIEF = -3 * vox;
    let a = 8 * vox;
    for (const p of prims) {
        if (a < TIEF) break;
        // die Kette als EINE Röhre an ihrem ersten Glied (wie `__tierFeld`)
        const K = p.kette;
        if (K && K.glieder[0] !== p) continue;
        const pc = K ? K.c : p.c,
            pext = K ? K.ext : p.ext;
        const ex = x - pc[0],
            ey = y - pc[1],
            ez = z - pc[2];
        const d2 = ex * ex + ey * ey + ez * ez;
        if (d2 > pext * pext) continue;
        const bl = p.blend || MM.blend;
        if (Math.sqrt(d2) - (pext - bl - 2 * vox) >= a + bl) continue;
        const b = K ? __kettenRoehre(K, x, y, z) : __tierAbstand(p, x, y, z);
        const dab = a > b ? a - b : b - a;
        if (dab >= bl) {
            if (b < a) a = b;
            continue;
        }
        const h = (bl - dab) / bl;
        a = (a < b ? a : b) - h * h * bl * 0.25;
    }
    return a;
}
// DER RAHMEN EINES PRIMITIVS (w28-raum-ofen): Mi/r — die drei oberen Zeilen durch den Radius, die Einheits-Kugel des Primitivs. Das
// Feld ist homogen in (Mi, r) (`__tierAbstand`: (|Mi·x| − r)/|Miᵀ·q̂|), der Rahmen trägt damit die GRÖSSE der Kugel, die bauTier
// und bauMensch als Radius der Geometrie legen (`s(r, …)`), nie in Mi. Bis w28-raum-ofen trug der Re-Fit eine Ecke mit Mi_q⁻¹·Mi_p:
// beim Leib mit dem kleineren Radius blieb sie um r_p statt r_q vom Zentrum und fiel neben jedes Feld (gemessen am Hirsch-Kalb der
// Stufe 1, gate:tier-anatomie S11: 18,6 % der 2 371 Ecken > 10 mm neben der Fläche, max 121,5 mm; mit dem Radius 0,0 %). Der Mensch
// der Menge trägt je Knoten dieselben Radien: seine Tafel bleibt byte-gleich (Stufe 2 und 3).
function __leibRaumRahmen(p) {
    const s = 1 / p.r;
    return new THREE.Matrix4().fromArray(Array.from(p.Mi)).premultiply(new THREE.Matrix4().makeScale(s, s, s));
}
// Die Ecken V (x, y, z je Ecke, Spreiz-Pose) vom Leib mit den Primitiven P0 auf den Leib mit P1 (gepaart über `ti`): getragen von
// den nächsten Primitiven (Gewicht e^(−Abstand/LEIB_RAUM.tragen) über dem nächsten, im Rahmen `__leibRaumRahmen` (Mi_q/r_q)⁻¹·
// (Mi_p/r_p)), dann `LEIB_RAUM.newton` Schritte auf das Nullniveau des Felds von P1 (Schritt höchstens `LEIB_RAUM.schritt`).
function __leibRaumRefit(V, P0, P1, vox) {
    const LR = LEIB_RAUM;
    const nach = new Map(P1.map((p) => [p.ti, p]));
    const paare = [];
    for (const p of P0) {
        const q = nach.get(p.ti);
        if (!q) continue;
        const A = __leibRaumRahmen(q).invert().multiply(__leibRaumRahmen(p));
        paare.push({ p, e: A.elements });
    }
    if (!paare.length) throw new Error("LEIB-RAUM: kein Primitiv des Leibs findet seinen Partner (fail-closed)");
    const out = new Float64Array(V.length);
    const ds = new Float64Array(paare.length);
    const h = LR.gradient;
    const f = (x, y, z) => __leibRaumFeld(P1, vox, x, y, z);
    for (let i = 0; i < V.length; i += 3) {
        const x = V[i],
            y = V[i + 1],
            z = V[i + 2];
        let dmin = Infinity;
        for (let k = 0; k < paare.length; k++) {
            const d = Math.max(0, __tierAbstand(paare[k].p, x, y, z));
            ds[k] = d;
            if (d < dmin) dmin = d;
        }
        let W = 0,
            px = 0,
            py = 0,
            pz = 0;
        for (let k = 0; k < paare.length; k++) {
            const w = Math.exp(-(ds[k] - dmin) / LR.tragen);
            if (w < 1e-4) continue;
            const e = paare[k].e;
            px += w * (e[0] * x + e[4] * y + e[8] * z + e[12]);
            py += w * (e[1] * x + e[5] * y + e[9] * z + e[13]);
            pz += w * (e[2] * x + e[6] * y + e[10] * z + e[14]);
            W += w;
        }
        px /= W;
        py /= W;
        pz /= W;
        for (let it = 0; it < LR.newton; it++) {
            const v = f(px, py, pz);
            if (Math.abs(v) < 1e-4) break;
            const gx = (f(px + h, py, pz) - f(px - h, py, pz)) / (2 * h),
                gy = (f(px, py + h, pz) - f(px, py - h, pz)) / (2 * h),
                gz = (f(px, py, pz + h) - f(px, py, pz - h)) / (2 * h);
            const g2 = gx * gx + gy * gy + gz * gz;
            if (!(g2 > 1e-12)) break;
            let st = v / g2;
            const L = Math.abs(st) * Math.sqrt(g2);
            if (L > LR.schritt) st *= LR.schritt / L;
            px -= st * gx;
            py -= st * gy;
            pz -= st * gz;
        }
        out[i] = px;
        out[i + 1] = py;
        out[i + 2] = pz;
    }
    return out;
}
// DIE TAFEL DES LEIB-RAUMS (in der Ruhe-Pose): `achsen` = [{ achse, knoten: [Werte] }] — `achse` ein Dial (mass, tone, age,
// gender …) oder `__kappe0/1/2` (die Kappe des Haars: Dicke, Höhe, Front um das Tripel `dials.__kappe`). `leibVon(d)` liefert den
// Leib an den Dials d in der Spreiz-Pose: seine Primitive und je Gelenk (`skinJoints`) das Delta Spreiz → Ruhe — JEDER Knoten
// kehrt um SEINE Gelenke in die Ruhe zurück (die Person dreht ihre Arme um ihre eigene Schulter; gemessen: mit dem Delta der
// Vorlage trugen Alter und Geschlecht nichts, Maxima > 200 mm). Rückgabe { achsen, n, ziele: Float32Array [Ecke][Knoten][xyz] } —
// der Weg jeder Ecke der Vorlage an jedem Knoten jeder Achse (die übrigen Dials an der Vorlage), Ruhe gegen Ruhe.
function __leibRaumTafel(kern, geo, P0, dials, achsen, leibVon, skinJoints, vox, zone, zonen) {
    if (!Array.isArray(achsen) || !achsen.length) throw new Error("LEIB-RAUM: ohne Achsen keine Tafel (fail-closed)");
    // der Weg jeder Ecke der Vorlage von ihrer Haut (die Gewichte jedes Knotens lesen die Haut unter dem Stoff, `__mengenGewichte`)
    const hebV = __mengenHebung(geo.attributes.position.array, geo.index.array, zone, zonen, P0).heb;
    const pa = geo.attributes.position.array,
        na = geo.attributes.normal.array,
        siA = geo.attributes.skinIndex.array,
        swA = geo.attributes.skinWeight.array;
    const n = pa.length / 3;
    const V = Float64Array.from(pa);
    // die EINE LBS-Formel des Rückwegs (wie die Hüllen in bakeMenschInstance): je Ecke Σ Gewicht × Delta ihres Gelenks — mit den
    // Gewichten DIESES Leibs an seinen Ecken (`__mengenGewichte`, wie sein Guss sie rechnete: an der Achsel mischt jeder Leib nach
    // seinen Primitiven; gemessen mit den Gewichten der Vorlage p95 20–27 mm gegen den Guss)
    const ruhe = (W, L) => {
        const R = __primRahmen(L.prims);
        const { sIdx, sWgt } = __mengenGewichte(L.prims, R.lo, R.hi, vox, W, skinJoints, hebV);
        const delta = L.delta;
        const out = new Float64Array(W.length);
        for (let i = 0; i < n; i++) {
            const x = W[i * 3],
                y = W[i * 3 + 1],
                z = W[i * 3 + 2];
            for (let k = 0; k < 4; k++) {
                const w = sWgt[i * 4 + k];
                if (!w) continue;
                const e = delta[sIdx[i * 4 + k]].elements;
                out[i * 3] += w * (e[0] * x + e[4] * y + e[8] * z + e[12]);
                out[i * 3 + 1] += w * (e[1] * x + e[5] * y + e[9] * z + e[13]);
                out[i * 3 + 2] += w * (e[2] * x + e[6] * y + e[10] * z + e[14]);
            }
        }
        return out;
    };
    const L0 = leibVon(dials);
    const N0 = ruhe(__leibRaumRefit(V, P0, L0.prims, vox), L0);
    const depot0 = kern.fettDepot(dials);
    const slots = achsen.reduce((s, a) => s + a.knoten.length, 0);
    const ziele = new Float32Array(n * slots * 3);
    let slot = 0;
    const anfang = {};
    for (const a of achsen) {
        anfang[a.achse] = slot;
        // DER KREUZTERM (generationen-band, koerper LEIB_RAUM `kreuz`): die Achse trägt den Leib an der Ecke `kreuz` (zwei Dials
        // zugleich) weniger der Ziele ihrer Achsen an dieser Ecke — den Rest, den die Summe der Achsen nicht trägt; je Knoten
        // wert × Rest (der Punkt liest das Produkt der Abweichungen, 0 an der Vorlage)
        if (a.kreuz) {
            const R = __leibRaumWeg(kern, V, P0, N0, depot0, Object.assign({}, dials, a.kreuz), leibVon, ruhe, vox, na, siA, swA, skinJoints, n); // prettier-ignore
            for (const k of Object.keys(a.kreuz)) {
                const b = achsen.find((x) => x.achse === k);
                const j = b ? b.knoten.indexOf(a.kreuz[k]) : -1;
                if (j < 0 || !(k in anfang)) throw new Error("LEIB-RAUM: der Kreuzterm " + a.achse + " ohne den Knoten " + k + " = " + a.kreuz[k] + " vor ihm (fail-closed)"); // prettier-ignore
                for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) R[i * 3 + c] -= ziele[(i * slots + anfang[k] + j) * 3 + c];
            }
            for (const wert of a.knoten) {
                for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) ziele[(i * slots + slot) * 3 + c] = wert * R[i * 3 + c];
                slot++;
            }
            continue;
        }
        const kj = /^__kappe([012])$/.exec(a.achse);
        if (kj && !(Array.isArray(dials.__kappe) && dials.__kappe.length === 3))
            throw new Error("LEIB-RAUM: die Achse " + a.achse + " ohne das Tripel dials.__kappe (fail-closed)");
        for (const wert of a.knoten) {
            const d2 = Object.assign({}, dials);
            if (kj) (d2.__kappe = dials.__kappe.slice())[+kj[1]] = wert;
            else d2[a.achse] = wert;
            const W = __leibRaumWeg(kern, V, P0, N0, depot0, d2, leibVon, ruhe, vox, na, siA, swA, skinJoints, n);
            for (let i = 0; i < n; i++) {
                const o = (i * slots + slot) * 3;
                for (let c = 0; c < 3; c++) ziele[o + c] = W[i * 3 + c];
            }
            slot++;
        }
    }
    return { achsen: achsen.map((a) => ({ achse: a.achse, knoten: a.knoten.slice() })), n, ziele };
}
// Der Weg jeder Ecke der Vorlage zum Leib an den Dials d2, in der Ruhe gegen die Ruhe der Vorlage (N0): der Re-Fit auf seine
// Primitive, das Fett-Depot entlang der Normale der Spreiz-Pose, mit den Positionen in die Ruhe getragen
function __leibRaumWeg(kern, V, P0, N0, depot0, d2, leibVon, ruhe, vox, na, siA, swA, skinJoints, n) {
    const Lk = leibVon(d2);
    const Wk = __leibRaumRefit(V, P0, Lk.prims, vox);
    const depot = kern.fettDepot(d2);
    for (let i = 0; i < n; i++) {
        const nz = na[i * 3 + 2];
        const fs = __fettMass(depot, siA, swA, i, nz, skinJoints) - __fettMass(depot0, siA, swA, i, nz, skinJoints);
        for (let c = 0; c < 3; c++) Wk[i * 3 + c] += na[i * 3 + c] * fs;
    }
    const W = ruhe(Wk, Lk);
    for (let i = 0; i < W.length; i++) W[i] -= N0[i];
    return W;
}
// Die Zahlen des Re-Fits: `tragen` die Weite (m), über die das nächste Primitiv eine Ecke trägt; `newton` die Schritte auf das
// Nullniveau, `schritt` (m) ihr größter, `gradient` (m) die Weite des Differenzen-Gradienten.
var LEIB_RAUM = Object.freeze({ tragen: 0.03, newton: 8, schritt: 0.05, gradient: 1e-3 });

// ── DER LEIB-RAUM DES TIERS (w28-raum-ofen; Leben Welle 2, der Spike Leib-Raum im Zweig `koordination`): eine Art, ein
// Individuum, ein Jungtier ist ein PUNKT auf EINER Vorlage je Bauplan, kein eigener Guss — dieselbe Maschine wie der Leib-Raum der
// Menge (`__leibRaumRefit`, der Rahmen trägt den Radius), ohne Fett-Depot und ohne Spreiz-Pose (das Tier steht in seiner Ruhe).
// DIE VORLAGE (`__tierRaumVorlage`): der bauTier-Baum an den Dials der Art, ihre Haut wie der Guss sie gießt (`__tierHaut`: dieselben
// Primitive, dieselbe Rasterweite samt Ziel der Dreiecke, dieselbe Hülle `__huelleAusFeld` — ihre Ecken sind die des Gusses) und
// IHR PRIMITIV-SATZ: jeder Knoten trägt genau die Primitive der Vorlage (`ti` = Platz im Baum). Die Raster-Schwelle
// `TIER_HAUT.minVox` nimmt am Knoten nichts heraus und nichts hinzu — gemessen fielen am Kalb die Ohren unter sie (Ecken bis
// 211 mm neben der Fläche), bei +2σ traten die Pfoten in die Haut. Ein Knoten mit anderem Baum (Glieder-Zahl, Wort) bricht laut.
// Die Fabrik des Baums trägt, was die Primitive lesen (Klasse, Radius, Höhe, Lage); die Raster der Kugeln gießt nie ein Knoten.
function __tierRaumBaum(kern, d, namen) {
    const mat = {};
    const M = (k) => mat[k] || (mat[k] = Object.assign(new THREE.MeshBasicMaterial(), { userData: { __klasse: k } }));
    const kugel = (r, k, sc) => {
        if (k === "hornhaut") return new THREE.Group();
        const m = new THREE.Mesh(new THREE.SphereGeometry(r, 4, 3), M(k));
        if (sc) m.scale.set(sc[0], sc[1], sc[2]);
        return m;
    };
    const B = kern.bauTier(
        {
            gruppe: () => new THREE.Group(),
            kugel,
            kugelFein: (r, k) => kugel(r, k),
            zylinder: (rt, rb, h, k) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 4, 1), M(k)),
            v3: (x, y, z) => new THREE.Vector3(x, y, z),
            richte: (node, dir) => node.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()),
            fellSchweif: () => {},
        },
        d
    );
    const root = B.teile.wolf;
    root.updateMatrixWorld(true);
    // die Gelenke nach den Namen des Skeletts der Vorlage (die Rute: tailSeg<i>)
    const nodeName = new Map();
    for (const nm of namen) {
        const t = /^tailSeg(\d+)$/.exec(nm);
        const node = t ? (B.tailSegs || [])[+t[1]] : B.teile[nm];
        if (node) nodeName.set(node, nm);
    }
    const gelenkVon = (n) => {
        for (let c = n; c; c = c.parent) if (nodeName.has(c)) return nodeName.get(c);
        return "wolf";
    };
    // die Gestalt des Baums: je Knoten Mesh-Typ und Klasse in traverse-Reihenfolge (gleiche Gestalt ⇒ gleicher Platz `ti`)
    const gestalt = [];
    root.traverse((o) => gestalt.push(o.isMesh ? o.geometry.type + ":" + o.material.userData.__klasse : "g"));
    const H = (B.masse && B.masse.H) || kern.deriveTierParams(d).size || 2.4;
    return { B, root, nodeName, gelenkVon, gestalt: gestalt.join(","), H };
}
// Was die Haut eines Baums nimmt, wie `__tierHaut` `nimmHaut`: die nahe Stufe gießt den Kopf nicht in die Leib-Haut (er trägt seine
// starren Häute). Je Baum SEIN Kopf — der Kopf der Vorlage liegt in keinem Knoten-Baum.
function __tierRaumNimm(b, fein) {
    const kopf = b.B.teile.headGroup || null;
    return (n) => {
        if (fein) return true;
        for (let c = n; c; c = c.parent) if (c === kopf) return false;
        return true;
    };
}
// Die Rasterweite der Haut eines Baums, wie `__tierHaut` sie wählt (das Ziel der Dreiecke weitet sie), und ihre Primitive.
function __tierRaumRaster(b, nimm, fein) {
    const TH = TIER_HAUT;
    let vox = (fein ? TH.voxFern : TH.voxNah) * b.H;
    const blend = TH.blend * b.H;
    let prims = __tierPrims(b.root, b.root, nimm, vox, blend, b.gelenkVon);
    let feld = __tierFeld(prims, vox, blend);
    const ziel = fein ? TH.dreieckeFern : TH.dreieckeNah;
    const dreiecke = 2 * __tierKanten(feld.f, feld.nx, feld.ny, feld.nz);
    if (dreiecke > ziel) {
        vox *= Math.sqrt(dreiecke / ziel);
        prims = __tierPrims(b.root, b.root, nimm, vox, blend, b.gelenkVon);
        feld = __tierFeld(prims, vox, blend);
    }
    return { vox, blend, prims, feld };
}
// DIE VORLAGE eines Bauplans: die Art `art` (tetrapoda GATTUNGEN) mit den Dials `ov` auf der Stufe `lod` (0 nah: der Leib ohne den
// Kopf, der seine starren Häute trägt; 1 die Grobstufe: der ganze Leib in EINER Haut). Rückgabe { kern, dials, fein, namen,
// b, vox, P (der Primitiv-Satz), geo (die Haut, Ecken wie der Guss), H }.
function __tierRaumVorlage(kern, art, ov, lod) {
    const dials0 = (kern.GATTUNGEN && kern.GATTUNGEN[art]) || null;
    if (!dials0) throw new Error("TIER-RAUM: die Art " + art + " steht nicht im Gesetzbuch (fail-closed)");
    const dials = Object.assign({}, dials0, ov || {});
    const fein = (lod | 0) >= 1;
    // die Namen der Gelenke und ihre Bone-Ordnung: das Skelett des Gusses selbst
    const sk = bakeTierInstance(kern, art, 0, lod, ov || null).userData.__skelett;
    const namen = sk.joints.map((j) => j.name);
    const b = __tierRaumBaum(kern, dials, namen);
    const R = __tierRaumRaster(b, __tierRaumNimm(b, fein), fein);
    const platz = new Map();
    let i = 0;
    b.root.traverse((o) => platz.set(o, i++));
    for (const p of R.prims) {
        p.ti = platz.get(p.node);
        p.blend = p.blend || R.blend; // `__leibRaumFeld` liest die Verrundung des Primitivs (sonst die der Menge; das Glied trägt seine eigene)
    }
    const genutzt = new Set(R.prims.map((p) => p.j));
    const skinJoints = namen.filter((nm) => genutzt.has(nm)); // die Bone-Ordnung der Haut (`__tierHaut`: Baum-Ordnung, nur getragene)
    const { zentren, kandidaten } = __primGewichte(R.prims, b.H, R.blend, R.vox, R.feld.lo, R.feld.hi);
    const hk =
        kern && typeof kern.surfaceNets === "function"
            ? kern
            : typeof __koerperCore !== "undefined" && __koerperCore && typeof __koerperCore.surfaceNets === "function"
              ? __koerperCore
              : null;
    if (!hk) throw new Error("TIER-RAUM: Hüllen-Maschine (koerper-core.surfaceNets) fehlt (fail-closed)");
    const eW = TIER_HAUT.eW * b.H;
    const F = R.feld;
    // die Haut der Vorlage zeichnet ihr Feld wie der Guss (`__aufsFeld`)
    const geo = __huelleAusFeld(hk, F.f, F.nx, F.ny, F.nz, F.lo, R.vox, 0, 0, zentren, skinJoints, eW * eW, kandidaten, __tierFeldLeser(R.prims, R.vox, R.blend));
    if (!geo) throw new Error("TIER-RAUM: die Haut der Vorlage " + art + " ohne Fläche (fail-closed)");
    return { kern, art, dials, fein, namen, b, vox: R.vox, blend: R.blend, P: R.prims, geo, H: b.H };
}
// DER PRIMITIV-SATZ DER VORLAGE AM KNOTEN d (E7: die Schwelle `TIER_HAUT.minVox` urteilt an der Vorlage, nie an der Art): der Baum
// an d, seine Rasterweite (wie sein Guss sie wählte) und je Knoten des Baums `userData.__haut` = „die Vorlage nahm ihn“ — `__tierPrims`
// liest es. Rückgabe { b, P (je Primitiv `ti`, `blend`), vox, fehlt (Primitive der Vorlage ohne Partner), extra (fremde) }.
function __tierRaumSatz(V, d) {
    const b = __tierRaumBaum(V.kern, d, V.namen);
    if (b.gestalt !== V.b.gestalt)
        throw new Error("TIER-RAUM: der Baum an den Dials " + JSON.stringify(d) + " ist nicht der der Vorlage " + V.art + " (Glieder-Zahl oder Wort; fail-closed)"); // prettier-ignore
    const nimm = __tierRaumNimm(b, V.fein);
    const R = __tierRaumRaster(b, nimm, V.fein);
    const satz = new Set(V.P.map((p0) => p0.ti));
    const platz = new Map();
    let i = 0;
    b.root.traverse((o) => {
        platz.set(o, i);
        if (o.isMesh) o.userData.__haut = satz.has(i);
        i++;
    });
    const P = __tierPrims(b.root, b.root, nimm, R.vox, R.blend, b.gelenkVon);
    const da = new Set();
    for (const p of P) {
        p.ti = platz.get(p.node);
        p.blend = R.blend;
        da.add(p.ti);
    }
    let fehlt = 0;
    for (const t of satz) if (!da.has(t)) fehlt++;
    return { b, P, vox: R.vox, fehlt, extra: P.length - (satz.size - fehlt) };
}
// DER LEIB AN DEN DIALS d im Primitiv-Satz der Vorlage: die Ecken der Vorlage auf sein Feld getragen (`__leibRaumRefit`), Ecken und
// Gelenke im Maßstab der Vorlage (× H_Vorlage / H_d: die Größe trägt die Instanz-Matrix, der Raum nur die Form). Rückgabe
// { X (Float64Array 3n), P, vox, H, gelenke (Float64Array 3 je Name der Vorlage) }.
function __tierRaumLeib(V, d) {
    const { b, P, vox, fehlt, extra } = __tierRaumSatz(V, d);
    if (fehlt || extra)
        throw new Error("TIER-RAUM: `__tierPrims` am Knoten " + JSON.stringify(d) + ": " + fehlt + " Primitive der Vorlage " + V.art + " ohne Partner, " + extra + " fremde (fail-closed)"); // prettier-ignore
    const s = V.H / b.H;
    const W = __leibRaumRefit(Float64Array.from(V.geo.attributes.position.array), V.P, P, vox);
    for (let k = 0; k < W.length; k++) W[k] *= s;
    const inv = new THREE.Matrix4().copy(b.root.matrixWorld).invert();
    const gelenke = new Float64Array(V.namen.length * 3);
    const lage = new THREE.Vector3();
    for (const [node, nm] of b.nodeName) {
        lage.setFromMatrixPosition(node.matrixWorld).applyMatrix4(inv).multiplyScalar(s);
        gelenke.set([lage.x, lage.y, lage.z], V.namen.indexOf(nm) * 3);
    }
    return { X: W, P, vox, H: b.H, gelenke };
}
// DIE TAFEL DES TIER-RAUMS: `achsen` = [{ achse, knoten: [Werte], dials? }] — `achse` ein Dial des Gesetzbuchs (size, neck, leg,
// build …), oder `dials(wert)` legt den Knoten als Dials (eine Achse über mehrere Dials: das Alter, die Art). Je Knoten der Weg
// jeder Ecke der Vorlage und jedes Gelenks (die Gelenk-Formziele: der Satz dreht das Individuum um SEINE Gelenke — mit den Knochen
// der Vorlage lag der Drehpunkt bis 43 mm (±2σ) und 58 mm (Kalb) falsch), Ruhe gegen Ruhe, im Maßstab der Vorlage. Rückgabe
// { achsen, n, ziele: Float32Array [Ecke][Knoten][xyz], lage: die Vorlage auf ihrem eigenen Feld, gelenke: { namen, lage, ziele:
// Float32Array [Gelenk][Knoten][xyz] } } — jede Zahl auf dem Raster des Leib-Raums (`__leibRaumRaster`).
function __tierRaumTafel(kern, vorlage, achsen) {
    if (!Array.isArray(achsen) || !achsen.length) throw new Error("TIER-RAUM: ohne Achsen keine Tafel (fail-closed)");
    if (!vorlage || vorlage.kern !== kern) throw new Error("TIER-RAUM: die Vorlage gehört nicht zu diesem Kern (fail-closed)");
    const n = vorlage.geo.attributes.position.count,
        nj = vorlage.namen.length;
    const L0 = __tierRaumLeib(vorlage, vorlage.dials);
    const slots = achsen.reduce((s, a) => s + a.knoten.length, 0);
    const ziele = new Float32Array(n * slots * 3),
        gz = new Float32Array(nj * slots * 3);
    let slot = 0;
    for (const a of achsen)
        for (const wert of a.knoten) {
            const d = Object.assign({}, vorlage.dials, typeof a.dials === "function" ? a.dials(wert) : { [a.achse]: wert });
            const Lk = __tierRaumLeib(vorlage, d);
            for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) ziele[(i * slots + slot) * 3 + c] = Lk.X[i * 3 + c] - L0.X[i * 3 + c];
            for (let j = 0; j < nj; j++) for (let c = 0; c < 3; c++) gz[(j * slots + slot) * 3 + c] = Lk.gelenke[j * 3 + c] - L0.gelenke[j * 3 + c];
            slot++;
        }
    return {
        achsen: achsen.map((a) => ({ achse: a.achse, knoten: a.knoten.slice() })),
        n,
        ziele: __leibRaumRaster(ziele),
        lage: __leibRaumRaster(Float32Array.from(L0.X)),
        gelenke: { namen: vorlage.namen.slice(), lage: __leibRaumRaster(Float32Array.from(L0.gelenke)), ziele: __leibRaumRaster(gz) },
    };
}

// ── DIE HAUT IST EIN GUSS (w21-leib-bau, koerper MENSCH_GESTALT.leibHaut): die Haut der Nah- und der Grobstufe ist EIN glattes
// Feld über JEDEM ihrer Primitive — Rumpf, Hals, Glieder (die Muskeln unter der Haut: `dicke` darüber) und der Kopf (Schädel,
// Gesicht, Lippen, die Kappe des Haars: das Gesicht IST die Haut) —, derselbe SDF-Guss wie die Tier-Haut und der Leib der Menge
// (`__tierPrims` → `__tierFeld` → `__huelleAusFeld`). Bis w21-leib-bau goss der Ofen zwei Häute, die sich nie berührten: die
// des Leibs als Punkt-Splat (Dilatation, Füllung, Unschärfe — die Primitive lagen als Beulen unter ihr, der Bauch in Facetten)
// und die des Kopfs als eigenes Feld im Kopf-Raum. Der Hals endete als Deckel unter dem Kinn, die Schädel-Basis schwebte über
// dem Nacken (31 von 36 Sektoren ohne Berührung, die Fuge bis 9,5 cm), kein Hals-Gewicht folgte dem Kopf.
// Jede der beiden Stufen trägt das EINE Feld auf ZWEI Rastern: das Gesicht fein (`kopfHaut.vox`), der Leib grob (`leibHaut.vox`); beide
// enden an der NAHT, einer waagrechten Ebene im Hals (`naht.unterKinn` unter dem tiefsten Punkt des Kopfs), und ein Ring von
// Dreiecken (`__reissverschluss`) schließt das Band zwischen ihnen: die Haut des Leibs trägt die Ecken des Kopf-Rings selbst
// (dieselbe Lage, Gewicht 1 am Kopf) — die Haut ist geschlossen, in jeder Pose. Der Hals folgt dem Kopf: über der Hals-Wurzel
// (`naht.band` unter der Naht) wächst das Gewicht des Kopfs bis 1 an der Naht. DIE GROBSTUFE GIESST DENSELBEN KOPF (w28-gesicht-grob):
// ihre Raster sind gröber (der Leib 1,6-fach, das Gesicht um `kopfHaut.voxGrob`), der Weg ist derselbe. Bis hier goss sie alles auf
// EINEM Raster, dem des Leibs: es trägt kein Gesicht — die Haut schloss sich als glatte Blase über Augen und Höhlen, Nasenspitze,
// Nasenflügel, Lippen und Falten-Stäbe standen als lose Primitive davor, kein Ton lag auf ihr (im Spiel: der Mensch ab 40 m und
// jeder Leib vor dem ersten Weltbild).
// Rückgabe { geo (die Haut des Leibs, geskinnt, zeichen-lokal, Spreiz-Pose), feld, teile [{c, t}] (die Teile des Stoffs aus
// der Haut), quellen, kopf: { pos, idx, feld, vox, ring } (die Haut des Kopfs, zeichen-lokal — der Ofen färbt sie) }.
// DIE RAMPE DES HALSES (die EINE Rechnung, `__leibHaut` und `__halsUeberKragen`): im Zylinder des Halses über `ab` wächst das
// Gewicht des Kopfs glatt bis 1 an der unteren Naht `dB` (die Ecken des Kopf-Rings ab `basis` ganz); gelesen wird die Bindung
// VOR der Rampe (`idx0`, `wgt0`), geschrieben in `sIdx`, `sWgt` (die vier stärksten, normiert)
function __halsRampe(R, sIdx, sWgt, ab) {
    for (let i = 0; i < R.h.length; i++) {
        if (!R.zyl[i] || R.h[i] <= ab) continue;
        const t = Math.min(1, (R.h[i] - ab) / (R.dB - ab));
        const wk = i >= R.basis ? 1 : t * t * (3 - 2 * t);
        const w = new Map();
        for (let k = 0; k < 4; k++) if (R.wgt0[i * 4 + k]) w.set(R.idx0[i * 4 + k], (w.get(R.idx0[i * 4 + k]) || 0) + R.wgt0[i * 4 + k] * (1 - wk));
        w.set(R.jK, (w.get(R.jK) || 0) + wk);
        const top = [...w.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 4);
        const s = top.reduce((a, e) => a + e[1], 0);
        for (let k = 0; k < 4; k++) {
            sIdx[i * 4 + k] = k < top.length ? top[k][0] : 0;
            sWgt[i * 4 + k] = k < top.length ? top[k][1] / s : 0;
        }
    }
}
// DER HALS ÜBER DEM KRAGEN (leib-ruhe 29): der Kragen liegt am Hals, die Rampe des Kopfs beginnt erst `naht.kragen` über ihm.
// Bis hier lag der Fuß der Rampe `naht.band` (0,3 E) unter der Naht — tiefer als der Kragen des Hemds: sein Rand trug das Gewicht
// des Kopfs bis 0,43, die Haut 1 cm über ihm bis 0,61 mehr (Same k2-stoff:5) — reines Skinning (jeder Leib ohne Löser, jeder
// Zeitraffer) schob den Hals im Gang 13,4 mm über den Rand des Kragens. Das Bündchen eines Rundhals-Kragens ist 1,5–2,5 cm breit
// (Fertigungs-Tafel Rundhals-T-Shirt, Alibaba-Lieferanten-Leitfaden 2026): die Haut in dieser Nähe des Rands folgt dem Leib wie
// er. Der Fuß steigt bis höchstens `naht.kragenBand` unter die Naht (der Hals behält eine Rampe). Haut UND Stoff tragen danach
// dieselbe Bindung wie vorher an ihrer Quelle (`quelle` des Stoffs: die Haut-Ecken und ihr Anteil). Antwort: der neue Fuß oder null.
function __halsUeberKragen(LH, R, haut, stoffe) {
    let hK = -Infinity;
    const imHals = (q, j) => [0, 1, 2, 3].some((k) => q.i[j * 4 + k] >= 0 && R.zyl[q.i[j * 4 + k]]);
    for (const { quelle: q } of stoffe)
        for (let j = 0; j < q.f.length / 4; j++) {
            if (!imHals(q, j)) continue;
            let h = 0;
            for (let k = 0; k < 4; k++) if (q.i[j * 4 + k] >= 0) h += q.f[j * 4 + k] * R.h[q.i[j * 4 + k]];
            hK = Math.max(hK, h);
        }
    const ab = Math.min(R.dB - LH.naht.kragenBand, hK + LH.naht.kragen);
    if (!(ab > R.dW)) return null;
    const hi = haut.attributes.skinIndex.array,
        hw = haut.attributes.skinWeight.array;
    for (let i = 0; i < R.h.length; i++)
        if (R.zyl[i])
            for (let k = 0; k < 4; k++) {
                hi[i * 4 + k] = R.idx0[i * 4 + k];
                hw[i * 4 + k] = R.wgt0[i * 4 + k];
            }
    __halsRampe(R, hi, hw, ab);
    for (const { geo, quelle: q } of stoffe) {
        const si = geo.attributes.skinIndex.array,
            sw = geo.attributes.skinWeight.array;
        for (let j = 0; j < q.f.length / 4; j++) {
            if (!imHals(q, j)) continue;
            const w = new Map();
            for (let c = 0; c < 4; c++) {
                const i = q.i[j * 4 + c],
                    f = q.f[j * 4 + c];
                if (i >= 0 && f) for (let k = 0; k < 4; k++) if (hw[i * 4 + k]) w.set(hi[i * 4 + k], (w.get(hi[i * 4 + k]) || 0) + hw[i * 4 + k] * f); // prettier-ignore
            }
            const top = [...w.entries()].sort((x, y) => y[1] - x[1] || x[0] - y[0]).slice(0, 4);
            const s = top.reduce((x, e) => x + e[1], 0) || 1;
            for (let k = 0; k < 4; k++) {
                si[j * 4 + k] = k < top.length ? top[k][0] : 0;
                sw[j * 4 + k] = k < top.length ? top[k][1] / s : 0;
            }
        }
    }
    return ab;
}
function __leibHaut(kern, B, dials, gelenkVon, skinJoints, fein) {
    const G = kern.MENSCH_GESTALT || {};
    const LH = G.leibHaut,
        KH = G.kopfHaut;
    if (!LH || !(LH.vox > 0) || !(LH.blend > 0) || !(LH.dicke >= 0) || !(LH.reich > 0) || !LH.naht || !(LH.naht.unterKinn > 0) || !(LH.naht.band > 0) || !(LH.naht.zylinder > 1) || !(LH.naht.neigung >= 0) || !(LH.naht.kragen > 0) || !(LH.naht.kragenBand > 0))
        throw new Error("LEIB-HAUT: MENSCH_GESTALT.leibHaut fehlt (fail-closed)");
    if (!KH || !(KH.vox > 0) || !(KH.blend > 0) || !(KH.voxGrob >= 1)) throw new Error("LEIB-HAUT: MENSCH_GESTALT.kopfHaut fehlt (fail-closed)");
    if (typeof kern.randRinge !== "function") throw new Error("LEIB-HAUT: koerper-core ohne randRinge (fail-closed)");
    const kopf = B.parts.head;
    if (!kopf) throw new Error("LEIB-HAUT: der Kopf fehlt (fail-closed)");
    B.character.updateMatrixWorld(true);
    const unter = (n, w) => {
        for (let c = n; c; c = c.parent) if (c === w) return true;
        return false;
    };
    const augen = [B.augen.eyeL, B.augen.eyeR].filter(Boolean);
    const ohne = ["hand1", "hand-1", "ankle1", "ankle-1"].map((nm) => B.parts[nm]).filter(Boolean);
    const LEIB_KL = ["skin", "shorts", "joint"],
        KOPF_KL = ["skin", "lips", "haarKappe"];
    const nimm = (n) => {
        if (ohne.some((w) => unter(n, w))) return false;
        const kl = n.material.userData.__klasse;
        return unter(n, kopf) ? !augen.some((a) => unter(n, a)) && KOPF_KL.includes(kl) : LEIB_KL.includes(kl);
    };
    // der Kopf-Raum in Leib-Einheiten (die Kopf-Skala hoch): Raster und Verrundung des Gesichts
    const ks = new THREE.Vector3();
    new THREE.Matrix4().copy(B.character.matrixWorld).invert().multiply(kopf.matrixWorld).decompose(new THREE.Vector3(), new THREE.Quaternion(), ks);
    const voxK = KH.vox * ks.y * (fein ? KH.voxGrob : 1),
        blendK = KH.blend * ks.y;
    // DIE VERRUNDUNG JE FORM (koerper `kopfHaut.rund`): vor der Mitte des Kopfs (`vor`) verschmilzt jede Form der Haut um ihren Anteil an der kleinsten Halbachse (`halb`, __tierPrims), höchstens `max` und
    // höchstens ihr Abstand zur Mitte des nächsten Augapfels über `auge` hinaus (Kopf-Raum: der Rand der Orbita bleibt Knochen, das Auge
    // steht vor ihm — KOPF_SOLL augenVorstand), nie unter blend — EIN Radius für alle formte den Knet-Klumpen
    const RK = KH.rund;
    if (!RK || !(RK.anteil >= 0) || !(RK.max * ks.y >= blendK) || !Number.isFinite(RK.vor) || !(RK.auge >= 0)) throw new Error("LEIB-HAUT: MENSCH_GESTALT.kopfHaut.rund fehlt (fail-closed)");
    const kopfC = new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(B.character.matrixWorld).invert().multiply(kopf.matrixWorld));
    const augM = augen.map((e) => new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(B.character.matrixWorld).invert().multiply(e.matrixWorld)));
    const rundK = (p) => {
        // (mensch.leib.gesicht: auch die LIPPE verrundet um ihren Anteil — mit blend 11 mm verschmolzen Ober- und Unterlippe von 4 mm Halbachse zu EINER Rolle
        // ohne Mundspalte, die Kehle unter der Lippe lief zu: koerper `gesichtLandmarken` las weder Stomion noch Pogonion)
        if (!["skin", "lips"].includes(p.node.material.userData.__klasse) || !((p.c[2] - kopfC.z) / ks.z > RK.vor)) return blendK;
        const dA = Math.min(...augM.map((a) => Math.hypot((p.c[0] - a.x) / ks.x, (p.c[1] - a.y) / ks.y, (p.c[2] - a.z) / ks.z)));
        // der Boden ist blend, für die kleine Form ihr eigener Anteil (Nase, Columella, Lippen: blend 11 mm füllte die Kehle unter der
        // Nase und die Wurzel über ihr — die Schnauze und das Dreieck, leib-ruhe 27)
        return Math.max(Math.min(blendK, RK.anteil * p.halb), Math.min(RK.max * ks.y, RK.anteil * p.halb, (dA - RK.auge) * ks.y));
    };
    const voxL = LH.vox * (fein ? 1.6 : 1);
    // die Kappe des Haars gießt mit (koerper haarKappe): über der Haarlinie trägt die Haut den Haar-Ton
    const kappen = kern.haarKappe(dials).map((k) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(k.r, 8, 6), new THREE.MeshBasicMaterial());
        m.material.userData.__klasse = "haarKappe";
        m.position.set(k.c[0], k.c[1], k.c[2]);
        m.scale.set(k.sc[0], k.sc[1], k.sc[2]);
        kopf.add(m);
        return m;
    });
    B.character.updateMatrixWorld(true);
    // DIE NAHT: eine Ebene, die der Linie Kinn — Hinterhaupt folgt (um `naht.neigung` nach hinten gehoben: vorn liegt der Hals
    // zwischen Drosselgrube und Kinn frei, hinten zwischen dem 7. Halswirbel und dem Schädel), `unterKinn` unter dem tiefsten
    // Punkt des Kopfs in ihrer Richtung (Kinn, Kiefer, Schädel-Basis — ohne die Kappe des Haars); je Körper gerechnet (das Alter
    // senkt den Kopf, die Masse füllt den Nacken)
    const nN = [0, Math.cos(LH.naht.neigung), Math.sin(LH.naht.neigung)];
    const hoehe = (p) => nN[0] * p[0] + nN[1] * p[1] + nN[2] * p[2];
    // die Halbachse eines Ellipsoids in Richtung n: r · |Mᵀ n| (dazu seine Haut-Dicke)
    const halbN = (p) => {
        const e = new THREE.Matrix4().fromArray(p.Mi).invert().elements;
        return p.r * Math.hypot(e[0] * nN[0] + e[1] * nN[1] + e[2] * nN[2], e[4] * nN[0] + e[5] * nN[1] + e[6] * nN[2], e[8] * nN[0] + e[9] * nN[1] + e[10] * nN[2]) + p.auf; // prettier-ignore
    };
    const nahtVon = (P) => {
        let h = Infinity;
        for (const p of P)
            if (p.flaeche) for (const q of p.flaeche.unten) h = Math.min(h, hoehe(q)); // (die Fläche des Gesichts: ihr Menton und ihre Kieferwinkel)
            else if (p.kopf && p.node.material.userData.__klasse !== "haarKappe") h = Math.min(h, hoehe(p.c) - halbN(p));
        return h - LH.naht.unterKinn;
    };
    // (DIE DICKE ÜBER DER NAHT ist gefallen, leib-ruhe 29: seit dem schmalen Hals von leib-ruhe 20 — Rohr 0,09 E, der Kopfwender
    // oben 0,10 E zur Seite — liegt das um die Dicke geweitete Primitiv des Halses ganz unter der Haut des Kopfs; ohne ihr Schwinden
    // im Band trug der Guss an acht Körpern, an den Rändern von Masse, Muskel, Alter und Hals, dieselben Überschläge wie mit ihm oder weniger.)
    // die Primitive EINES Gesetzes je Raster (ihr Ausschluss winziger Teile hängt am Raster): der Leib trägt die Haut-Dicke über
    // seinen Muskeln (bis über die Naht), das Gesicht keine; je Primitiv seine Verrundung (die Ordnung des Felds ist dieselbe in
    // beiden Rastern)
    const primsFuer = (vox) => {
        const P = __tierPrims(B.character, B.character, nimm, vox, Math.max(LH.blend, blendK), gelenkVon, LEIB_KL.concat(KOPF_KL), true);
        for (const p of P) {
            p.kopf = unter(p.node, kopf);
            p.blend = p.kopf ? rundK(p) : LH.blend;
            p.ext += Math.max(0, p.blend - Math.max(LH.blend, blendK));
            if (!p.kopf) {
                p.auf += LH.dicke;
                p.ext += LH.dicke;
            }
        }
        return P;
    };
    const teilVon = new Map();
    for (const nm of Object.keys(B.parts)) if (B.parts[nm] && !teilVon.has(B.parts[nm])) teilVon.set(B.parts[nm], nm);
    // die Teile des Leibs (der Stoff aus der Haut wählt nach ihnen): ein unbenanntes Füll-Teil trägt den Namen des nächsten benannten
    const teileVon = (P) => {
        const T = P.filter((p) => !p.kopf).map((p) => ({ c: p.c, t: teilVon.has(p.node) ? teilVon.get(p.node) : null }));
        const benannt = T.filter((e) => e.t !== null);
        for (const e of T) {
            if (e.t !== null) continue;
            let bd = Infinity;
            for (const f of benannt) {
                const d = (f.c[0] - e.c[0]) ** 2 + (f.c[1] - e.c[1]) ** 2 + (f.c[2] - e.c[2]) ** 2;
                if (d < bd) [bd, e.t] = [d, f.t];
            }
        }
        return T;
    };
    // jede Quelle der Haut des Leibs lebt in ihr (auch ein Füll-Teil, das zu klein für das Raster ist)
    const quellen = [];
    B.character.traverse((n) => {
        if (n.isMesh && n.geometry && n.material && n.material.userData && LEIB_KL.includes(n.material.userData.__klasse) && nimm(n) && !unter(n, kopf)) quellen.push(n);
    });
    // die Gewichte der Tier-Regel (der Abstand zur Oberfläche jedes Primitivs, die Weiche eW = 0,03 · H): ein Primitiv weiter als
    // `LH.reich` von der Ecke trägt unter 1 % (die Kandidaten-Zelle der Tier-Regel, 0,3 · H, fragte am Menschen je Ecke fast alle)
    const gewichte = (verts, P, F) => {
        const H = F.hi[1] - F.lo[1];
        const { zentren, kandidaten } = __primGewichte(P, LH.reich / 0.3, LH.blend, voxL, F.lo, F.hi);
        const eW = TIER_HAUT.eW * H;
        return __hautGewichte(verts, zentren, skinJoints, eW * eW, kandidaten);
    };
    const ecken = (geo) => {
        const a = geo.attributes.position.array;
        const v = [];
        for (let i = 0; i < a.length; i += 3) v.push([a[i], a[i + 1], a[i + 2]]);
        return v;
    };
    const geoAus = (verts, faces, sIdx, sWgt) => {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(Float32Array.from(verts.flat()), 3));
        if (sIdx) {
            geo.setAttribute("skinIndex", new THREE.BufferAttribute(sIdx, 4));
            geo.setAttribute("skinWeight", new THREE.BufferAttribute(sWgt, 4));
        }
        geo.setIndex(new THREE.BufferAttribute(Uint32Array.from(faces.flat()), 1));
        geo.computeVertexNormals();
        return geo;
    };
    const fertig = () => {
        for (const m of kappen) kopf.remove(m);
    };
    // die Naht (aus den Primitiven des Kopf-Rasters)
    const P0 = primsFuer(voxK);
    const dN = nahtVon(P0),
        dB = dN - voxL,
        dW = dN - LH.naht.band;
    const ebeneN = { n: nN, d: dN },
        ebeneB = { n: nN, d: dB };
    // das Raster des Kopfs: der Kopf und was über die Naht reicht (der Hals unter dem Kinn) — nie ein Glied; sein Kasten ist der
    // Umriss des Kopfs (der Hals liegt in ihm), es beginnt unter dem tiefsten Punkt der Ebene darin. Eine Fläche des Rumpfs, die
    // über der Naht aus dem Kasten ragte, bräche als Rand auf (der Ring an der Naht wäre nicht der einzige: LAUT, unten)
    const arme = ["arm1", "arm-1"].map((nm) => B.parts[nm]).filter(Boolean);
    // (ein Teil des Rumpfs zählt, wenn seine Fläche samt Verrundung in Richtung n bis zwei Zellen unter die Naht reicht — darunter
    // trägt das Raster keine Fläche, die bleibt; nie bloß seine Hüll-Kugel)
    const PK = P0.filter((p) => !arme.some((a) => unter(p.node, a)) && (p.kopf ? hoehe(p.c) + p.ext > dN - 3 * voxK : hoehe(p.c) + halbN(p) + p.blend > dN - 2 * voxK)); // prettier-ignore
    const kasten = [
        [Infinity, -Infinity],
        [-Infinity, Infinity],
        [Infinity, -Infinity],
    ];
    for (const p of PK)
        if (p.kopf)
            for (const d of [0, 2]) {
                kasten[d][0] = Math.min(kasten[d][0], p.c[d] - p.ext);
                kasten[d][1] = Math.max(kasten[d][1], p.c[d] + p.ext);
            }
    kasten[1][0] = (dN - nN[2] * kasten[2][1]) / nN[1] - 3 * voxK;
    const FK = __tierFeld(PK, voxK, blendK, true, kasten);
    const gK = __huelleAusFeld(kern, FK.f, FK.nx, FK.ny, FK.nz, FK.lo, voxK, 0, 0, null, null, 0, undefined, false, { ebene: ebeneN, oben: true });
    if (!gK) throw new Error("LEIB-HAUT: das Raster des Kopfs lieferte keine Fläche (fail-closed)");
    const vK = ecken(gK),
        fK = __flaechenListe(gK);
    gK.dispose();
    // der Ring des Kopfs an der Naht: genau einer (der Hals) — seine Mitte ist die Achse des Halses, sein Rand misst den Zylinder,
    // in dem die Naht den Leib schneidet (die Arme der Spreiz-Pose stehen draußen)
    // DER KOPF IST GESCHLOSSEN BIS AUF DIE NAHT (w28-leib-kanon): ein Rand, der nicht an der Naht liegt, ist ein Loch, das das Raster
    // an einer dünnen Stelle aufriss (das Ohr am Kiefer-Winkel, je nach Skala des Kopfs: gate:kreatur-takt kopf 0,957 · 0,962 —
    // vier bis sechs Ringe von 1–8 Ecken, 0,18 E über der Naht) — es schließt sich als Fächer um seine Mitte; an der Naht steht
    // genau EIN Ring (sonst laut). DER RING DER NAHT LIEGT AUF IHR (leib-ruhe 28, dieselbe Regel wie der Ring des Leibs unten): der
    // Schnitt setzt jede seiner Ecken GENAU auf die Ebene (`__flaecheSchneiden`) — ein Loch liegt nie dort. Bis hier zählte jeder
    // Rand, dessen MITTE binnen 2 Zellen über der Naht lag: in der Grobstufe (Zelle 0,035 E) lagen die Löcher am Kieferwinkel des
    // Kleinkinds (2 Jahre: Kopfumfang 47–48 cm, WHO 2006) 1,9 Zellen über ihr und zählten als Naht — „5 von 5“, er brach in L1
    const rAlle = kern.randRinge(fK.flat());
    const rK = rAlle.filter((R) => R.every((i) => Math.abs(hoehe(vK[i]) - dN) < 1e-5));
    if (rK.length !== 1) throw new Error(`LEIB-HAUT: die Haut des Kopfs endet nicht in EINEM Ring an der Naht (${rK.length} von ${rAlle.length}, fail-closed)`);
    if (rAlle.length > 1) {
        const kante = new Set(fK.flatMap(([a, b, c]) => [a + "," + b, b + "," + c, c + "," + a]));
        for (const R of rAlle) {
            if (R === rK[0] || R.length < 3) continue;
            const m = [0, 1, 2].map((d) => R.reduce((s, i) => s + vK[i][d], 0) / R.length);
            const c = vK.push(m) - 1;
            const vor = kante.has(R[0] + "," + R[1]);
            R.forEach((a, k) => {
                const b = R[(k + 1) % R.length];
                fK.push(vor ? [b, a, c] : [a, b, c]);
            });
        }
    }
    const ringK = rK[0];
    const mitte = [0, 0];
    for (const i of ringK) {
        mitte[0] += vK[i][0] / ringK.length;
        mitte[1] += vK[i][2] / ringK.length;
    }
    let rMax = 0;
    for (const i of ringK) rMax = Math.max(rMax, Math.hypot(vK[i][0] - mitte[0], vK[i][2] - mitte[1]));
    const achse = { x: mitte[0], z: mitte[1], r: LH.naht.zylinder * rMax };
    // das Raster des Leibs: jedes Glied ganz (bis zum Scheitel des höchsten), vom Kopf, was in die Naht reicht
    const PL = primsFuer(voxL).filter((p) => !p.kopf || hoehe(p.c) - p.ext < dN + 3 * voxL);
    let yOben = -Infinity;
    for (const p of PL) yOben = Math.max(yOben, p.c[1] + p.ext);
    const FL = __tierFeld(PL, voxL, LH.blend, true, [
        [-Infinity, Infinity],
        [-Infinity, yOben],
        [-Infinity, Infinity],
    ]);
    const gL = __huelleAusFeld(kern, FL.f, FL.nx, FL.ny, FL.nz, FL.lo, voxL, 0, 0, null, null, 0, undefined, true, { ebene: ebeneB, oben: false, achse });
    fertig();
    if (!gL) throw new Error("LEIB-HAUT: das Raster des Leibs lieferte keine Fläche (fail-closed)");
    const vL = ecken(gL),
        fL = __flaechenListe(gL);
    gL.dispose();
    const umschliesst = (r) => {
        // Strahl in +x von der Hals-Mitte: ungerade Kreuzungen
        let n = 0;
        for (let k = 0; k < r.length; k++) {
            const a = vL[r[k]],
                b = vL[r[(k + 1) % r.length]];
            if (a[2] > mitte[1] !== b[2] > mitte[1] && a[0] + ((mitte[1] - a[2]) / (b[2] - a[2])) * (b[0] - a[0]) > mitte[0]) n++;
        }
        return n % 2 === 1;
    };
    // der Leib endet in GENAU einem Rand: dem Ring um den Hals an der Naht (ein Glied, das die Ebene am Hals schnitte, bräche auf)
    const rL = kern.randRinge(fL.flat());
    if (rL.length !== 1 || !rL[0].every((i) => Math.abs(hoehe(vL[i]) - dB) < 1e-5) || !umschliesst(rL[0]))
        throw new Error(`LEIB-HAUT: die Haut des Leibs endet nicht in EINEM Ring um den Hals (${rL.length} Ränder, fail-closed)`);
    // DER REISSVERSCHLUSS: die Ecken des Kopf-Rings werden Ecken des Leibs (dieselbe Lage), das Band zwischen den Ringen schließt
    const basis = vL.length;
    const ringKL = ringK.map((i, k) => (vL.push(vK[i].slice()), basis + k));
    const band = __reissverschluss(vL, ringKL, rL[0]);
    const faces = fL.concat(band);
    const { sIdx, sWgt } = gewichte(vL, PL, FL);
    // DER HALS FOLGT DEM KOPF: über der Hals-Wurzel (`band` unter der Naht) wächst das Gewicht des Kopfs (glatt) bis 1 an ihr
    // (`__halsRampe`; ihre Quelle reist mit — der Kragen hebt ihren Fuß, `__halsUeberKragen`)
    const jK = skinJoints.indexOf("head");
    if (jK < 0) throw new Error("LEIB-HAUT: das Gelenk head fehlt in der Bindung (fail-closed)");
    const rampe = { h: Float64Array.from(vL, hoehe), zyl: Uint8Array.from(vL, ([x, , z]) => (Math.hypot(x - mitte[0], z - mitte[1]) > achse.r ? 0 : 1)), basis, dW, dB, jK, idx0: sIdx.slice(), wgt0: sWgt.slice() }; // prettier-ignore
    __halsRampe(rampe, sIdx, sWgt, dW);
    // DIE NORMALE DES RINGS ist die der EINEN Haut (der Gradient ihres Felds, das feine Raster): jede Fläche rechnete sie einseitig —
    // am Ring sprang die Schattierung (Median 24°, bis 90°); `__ringNormalen` legt sie am Ende des Gusses auf beide Häute
    const ringN = new Float32Array(ringK.length * 3);
    ringK.forEach((i, k) => {
        const [x, y, z] = vK[i],
            e = 0.5 * voxK;
        const g = [
            __feldWert(FK, voxK, x + e, y, z) - __feldWert(FK, voxK, x - e, y, z),
            __feldWert(FK, voxK, x, y + e, z) - __feldWert(FK, voxK, x, y - e, z),
            __feldWert(FK, voxK, x, y, z + e) - __feldWert(FK, voxK, x, y, z - e),
        ];
        const L = Math.hypot(g[0], g[1], g[2]);
        if (!(L > 0)) throw new Error("LEIB-HAUT: das Feld trägt am Ring keine Richtung (fail-closed)");
        ringN.set([g[0] / L, g[1] / L, g[2] / L], k * 3);
    });
    return {
        geo: geoAus(vL, faces, sIdx, sWgt),
        feld: { f: FL.f, nx: FL.nx, ny: FL.ny, nz: FL.nz, lo: FL.lo, vox: voxL, level: 0, sdf: true },
        // das Volumen der gezeichneten Haut: der Leib unter der Naht (über ihr im Zylinder des Halses liegt der Kopf), der Kopf über ihr
        volumen:
            __feldInnen(FL, voxL, (x, y, z) => !(hoehe([x, y, z]) >= dN && Math.hypot(x - achse.x, z - achse.z) < achse.r)) +
            __feldInnen(FK, voxK, (x, y, z) => hoehe([x, y, z]) >= dN && !(Math.hypot(x - achse.x, z - achse.z) >= achse.r && __feldWert(FL, voxL, x, y, z) < 0)), // prettier-ignore
        teile: teileVon(PL),
        quellen,
        naht: { ebene: ebeneN, unten: ebeneB, wurzel: dW, mitte },
        rampe,
        kopf: {
            pos: Float32Array.from(vK.flat()),
            idx: Uint32Array.from(fK.flat()),
            feld: FK,
            vox: voxK,
            ring: ringK,
            ringLage: Float32Array.from(ringK.flatMap((i) => vK[i])),
            ringN,
            hals: new Set(PK.filter((p) => !p.kopf).map((p) => p.node)),
        },
    };
}
// DIE NORMALEN DES RINGS (w21-leib-bau): jede Ecke einer Fläche, die auf einer Lage des Rings liegt (zeichen-lokal `lage`, je drei;
// `M` bringt die Fläche dorthin), trägt die Normale des Felds dort (`nor`, zeichen-lokal; in den Raum der Fläche über die
// Normalen-Matrix von M⁻¹). Antwort: die Zahl der gesetzten Ecken.
function __ringNormalen(geo, M, lage, nor) {
    const pa = geo.attributes.position,
        na = geo.attributes.normal;
    const Minv = new THREE.Matrix4().copy(M).invert();
    const NM = new THREE.Matrix3().getNormalMatrix(Minv);
    const lo = [Infinity, Infinity, Infinity],
        hi = [-Infinity, -Infinity, -Infinity];
    for (let k = 0; k < lage.length; k++) {
        lo[k % 3] = Math.min(lo[k % 3], lage[k] - 1e-4);
        hi[k % 3] = Math.max(hi[k % 3], lage[k] + 1e-4);
    }
    const v = new THREE.Vector3(),
        n = new THREE.Vector3();
    let gesetzt = 0;
    for (let i = 0; i < pa.count; i++) {
        v.fromBufferAttribute(pa, i).applyMatrix4(M);
        if (v.x < lo[0] || v.y < lo[1] || v.z < lo[2] || v.x > hi[0] || v.y > hi[1] || v.z > hi[2]) continue;
        let k = -1;
        for (let r = 0; r < lage.length / 3 && k < 0; r++)
            if (Math.abs(lage[r * 3] - v.x) < 1e-5 && Math.abs(lage[r * 3 + 1] - v.y) < 1e-5 && Math.abs(lage[r * 3 + 2] - v.z) < 1e-5) k = r;
        if (k < 0) continue;
        n.set(nor[k * 3], nor[k * 3 + 1], nor[k * 3 + 2]).applyMatrix3(NM).normalize();
        na.setXYZ(i, n.x, n.y, n.z);
        gesetzt++;
    }
    na.needsUpdate = true;
    return gesetzt;
}
// die Flächen einer Index-Geometrie als [[a, b, c]]
function __flaechenListe(geo) {
    const ia = geo.index.array;
    const F = [];
    for (let t = 0; t < ia.length; t += 3) F.push([ia[t], ia[t + 1], ia[t + 2]]);
    return F;
}
// DER REISSVERSCHLUSS (w21-leib-bau): zwei Rand-Ringe zweier Flächen, die EINE werden — A der Rand der oberen (in ihrer
// Rand-Richtung), B der der unteren (in ihrer). Beide laufen gegensinnig (jede Fläche zeigt nach außen), also A vorwärts und B
// rückwärts, ab der Ecke von B, die A[0] am nächsten liegt; je Schritt schreitet der Ring, dessen Diagonale kürzer ist (die
// gierige kürzeste Diagonale — kein Winkel um eine Achse: ein Ring darf vom Hals aus Buchten tragen). Jedes Dreieck trägt EINE
// Rand-Kante gegen ihre Richtung in der eigenen Fläche: das Band ist mit beiden Flächen EINE orientierte Mannigfaltigkeit.
// Rückgabe [[a, b, c]].
function __reissverschluss(V, A, B) {
    const nA = A.length,
        nB = B.length;
    const d2 = (p, q) => (V[p][0] - V[q][0]) ** 2 + (V[p][1] - V[q][1]) ** 2 + (V[p][2] - V[q][2]) ** 2;
    let s = 0;
    for (let k = 1; k < nB; k++) if (d2(A[0], B[k]) < d2(A[0], B[s])) s = k;
    const a = (i) => A[i % nA],
        b = (j) => B[(((s - j) % nB) + nB) % nB];
    const F = [];
    let i = 0,
        j = 0;
    while (i < nA || j < nB) {
        if (j >= nB || (i < nA && d2(a(i + 1), b(j)) <= d2(a(i), b(j + 1)))) {
            F.push([a(i + 1), a(i), b(j)]);
            i++;
        } else {
            F.push([b(j), b(j + 1), a(i)]);
            j++;
        }
    }
    return F;
}

// DIE FARBE IM STOFF (mensch.K4, die Kleid-Grenze): je Ecke der Abstand zu jeder Zone (das Minimum über ihre Primitive, am Ort
// der Spreiz-Pose); die Ecke gehört der nächsten. Ein Dreieck über zwei Zonen wird an der Grenze geschnitten, wo beide Abstände
// gleich sind (linear auf der Kante: der Punkt jeder Kante entsteht EINMAL, beide Nachbarn teilen ihn), über drei Zonen am
// Schwerpunkt — die Grenze läuft quer durch die Dreiecke, nie entlang ihrer Ecken (vorher die Treppe). Geschnitten wird die
// feine Hülle in der Spreiz-Pose; jede Fläche trägt ihre Zone, die Punkte der Grenze sind die Naht (`__huelleKollaps` mit Zone).
function __farbSchnitt(geo, D, K) {
    const n = geo.attributes.position.count;
    const ia = geo.index.array;
    const zone = new Uint8Array(n);
    for (let i = 0; i < n; i++) for (let k = 1; k < K; k++) if (D[i * K + k] < D[i * K + zone[i]]) zone[i] = k;
    const pa = geo.attributes.position.array;
    const aus = [];
    // eine Ecke aus gewichteten Quell-Ecken [[v, w], …] (die Lage linear)
    const lege = (teile) => {
        for (let k = 0; k < 3; k++) {
            let x = 0;
            for (const [v, w] of teile) x += pa[v * 3 + k] * w;
            aus.push(x);
        }
        return aus.length / 3 - 1;
    };
    const ecken = new Int32Array(n).fill(-1);
    const ecke = (v) => (ecken[v] >= 0 ? ecken[v] : (ecken[v] = lege([[v, 1]])));
    // der Punkt der Grenze auf der Kante (a, b): von der kleineren Ecke aus gerechnet — beide Nachbarn finden denselben
    const punkte = new Map();
    const grenze = (a, b) => {
        const [p, q] = a < b ? [a, b] : [b, a];
        const key = p * n + q;
        if (!punkte.has(key)) {
            const [zp, zq] = [zone[p], zone[q]];
            const fp = D[p * K + zp] - D[p * K + zq],
                fq = D[q * K + zp] - D[q * K + zq];
            let t = fp / (fp - fq);
            t = t > 0.02 ? (t < 0.98 ? t : 0.98) : 0.02; // auch NaN: die Ecke nie selbst
            punkte.set(key, lege([[p, 1 - t], [q, t]]));
        }
        return punkte.get(key);
    };
    const idx = [];
    const fz = [];
    const flaeche = (a, b, c, z) => {
        idx.push(a, b, c);
        fz.push(z);
    };
    for (let t = 0; t < ia.length; t += 3) {
        const [a, b, c] = [ia[t], ia[t + 1], ia[t + 2]];
        const [za, zb, zc] = [zone[a], zone[b], zone[c]];
        if (za === zb && zb === zc) flaeche(ecke(a), ecke(b), ecke(c), za);
        else if (za !== zb && zb !== zc && za !== zc) {
            const g = lege([[a, 1 / 3], [b, 1 / 3], [c, 1 / 3]]);
            for (const [x, y, w] of [
                [a, b, c],
                [b, c, a],
                [c, a, b],
            ]) {
                flaeche(ecke(x), grenze(x, y), g, zone[x]);
                flaeche(ecke(x), g, grenze(w, x), zone[x]);
            }
        } else {
            // die einsame Ecke x vorn (der Umlauf bleibt): x | y, w
            const [x, y, w] = za === zb ? [c, a, b] : zb === zc ? [a, b, c] : [b, c, a];
            const [X, Y] = [zone[x], zone[y]];
            flaeche(ecke(x), grenze(x, y), grenze(x, w), X);
            flaeche(grenze(x, y), ecke(y), ecke(w), Y);
            flaeche(grenze(x, y), ecke(w), grenze(x, w), Y);
        }
    }
    const ng = new THREE.BufferGeometry();
    ng.setAttribute("position", new THREE.BufferAttribute(new Float32Array(aus), 3));
    ng.setIndex(new THREE.BufferAttribute(Uint32Array.from(idx), 1));
    return { geo: ng, zone: Uint8Array.from(fz) };
}

// DIE NAHT TEILT SICH (nach dem Kollaps): jede Ecke einmal je Zone ihrer Flächen — eigene Farbe, eigene Normale (die Kante des
// Kleids). Liefert die Geometrie, die Zone je Ecke und je Ecke ihre Quelle im Netz vor der Naht (der Leib-Raum folgt ihr).
function __naehteTeilen(geo, fz) {
    const ia = geo.index.array;
    const namen = Object.keys(geo.attributes).filter((nm) => nm !== "normal");
    const aus = namen.map(() => []);
    const vz = [];
    const quelle = [];
    const kopie = new Map();
    const idx = [];
    for (let t = 0; t < ia.length; t++) {
        const v = ia[t],
            z = fz[(t / 3) | 0];
        const key = v * 256 + z;
        if (!kopie.has(key)) {
            kopie.set(key, vz.length);
            vz.push(z);
            quelle.push(v);
            namen.forEach((nm, q) => {
                const a = geo.attributes[nm];
                for (let k = 0; k < a.itemSize; k++) aus[q].push(a.array[v * a.itemSize + k]);
            });
        }
        idx.push(kopie.get(key));
    }
    const ng = new THREE.BufferGeometry();
    namen.forEach((nm, q) => {
        const a = geo.attributes[nm];
        ng.setAttribute(nm, new THREE.BufferAttribute(new a.array.constructor(aus[q]), a.itemSize));
    });
    ng.setIndex(new THREE.BufferAttribute(Uint32Array.from(idx), 1));
    ng.computeVertexNormals();
    return { geo: ng, zone: Uint8Array.from(vz), quelle: Uint32Array.from(quelle) };
}

// DIE FARBEN DES LEIBS (nach der Rück-Pose): die Naht teilt sich (`__naehteTeilen`), jede Ecke trägt die Farbe ihrer Zone
// (linear wie der Stoff); die Haut ihre Töne — die Lippe, wo das nächste Haut-Primitiv eine Lippe ist, die Höhle im Saum der
// Höhlen-Kugel (koerper MENSCH_GESTALT.kopfHaut.hoehleSaum, dieselbe Regel wie die Kopf-Haut der Nah-Stufe).
function __mengenFarben(kern, L, toene) {
    const saum = kern.MENSCH_GESTALT.kopfHaut.hoehleSaum;
    if (!(saum >= 0)) throw new Error("MENGEN-LEIB: kopfHaut.hoehleSaum fehlt (fail-closed)");
    const S = __naehteTeilen(L.mesh.geometry, L.zone);
    const g = S.geo;
    const sp = g.attributes.aSpreiz.array;
    const col = new Float32Array((sp.length / 3) * 3);
    // je Ecke ihr Ton (mensch.K4, koerper `menschTon`): die Zone 0 Haut, Lippe oder Höhle, 1 das Haar, 2 + i die Kleid-Zone i —
    // der Satz der Menge färbt jede Ecke nach der Palette ihres Bewohners
    const ton = new Float32Array(sp.length / 3);
    const normiert = (p, x, y, z) => {
        const m = p.Mi;
        const qx = m[0] * x + m[4] * y + m[8] * z + m[12],
            qy = m[1] * x + m[5] * y + m[9] * z + m[13],
            qz = m[2] * x + m[6] * y + m[10] * z + m[14];
        return Math.sqrt(qx * qx + qy * qy + qz * qz) / p.r - 1;
    };
    for (let i = 0; i < sp.length / 3; i++) {
        const z = S.zone[i];
        let c = toene.zonen[z];
        let t = z === 1 ? kern.menschTon("hair") : z >= 2 ? kern.menschTon(null, z - 2) : kern.menschTon("skin");
        if (z === 0) {
            const [x, y, w] = [sp[i * 3], sp[i * 3 + 1], sp[i * 3 + 2]];
            let best = null,
                bd = Infinity;
            for (const p of L.prims) {
                if (p.zone !== 0) continue;
                const d = __tierAbstand(p, x, y, w);
                if (d < bd) [bd, best] = [d, p];
            }
            if (best && best.node.material.userData.__klasse === "lips") [c, t] = [toene.lippe, kern.menschTon("lips")];
            else if (L.hoehlen.some((h) => normiert(h, x, y, w) < saum)) [c, t] = [toene.hoehle, kern.menschTon("socket")];
        }
        col.set(c, i * 3);
        ton[i] = t;
    }
    g.deleteAttribute("aSpreiz");
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aTon", new THREE.BufferAttribute(ton, 1));
    L.mesh.geometry.dispose();
    L.mesh.geometry = g;
    L.quelle = S.quelle;
}
// DAS GESICHT DER MENGE IST EIN GESETZ, KEINE ECKE (w28-satz-menge): der Leib der Menge ist EINE Hülle von 946 Ecken — 174 Haut, 54 Haar,
// 718 Kleid; keine trägt Lippe, Höhle oder Braue, kein Auge wird gegossen: der Satz der Bewohner zeigte unter der Haar-Kappe EINE
// Fläche (GTX 1050, Dorf, 9 m: probe-post/w28-satz-gesicht). Die Züge dieses Baus reisen als Beipack der Stufe (`gesicht`), im Raum
// ihrer Vorlage (der Rahmen des Gusses, Ruhe): der Stoff des Satzes zeichnet sie als Funktion am Ort der Ecke in der Vorlage (der Wirt:
// stoff-gang `_gangSeite`) — kein Dreieck, kein Befehl, kein Programm je Bewohner. Alles aus demselben Bau wie die nahe Stufe:
//   r = der Radius des Augapfels (quer) · augen = die Mitten [L, R] · spalt = die Lidspalte in Radien [halbe Breite, oben, unten]
//   (koerper MENSCH_GESTALT.auge.lid: winkel · oben · unten) · iris = [Halbachse quer, hoch, Radius der Pupille] in Radien ·
//   brauen = je Braue [Mitte xyz, halbe Breite, halbe Höhe] — der Kasten ihrer Haare, um `brauSaum` weiter (die Zone des Brauen-Tons
//   der nahen Haut) · mund = [Mitte xyz des Kastens beider Lippen, halbe Breite, halbe Höhe, die Mund-Linie über der Mitte, ihre halbe
//   Höhe] (`mundSpalt`) · fest = die festen Farben (linear): das Weiß unter dem Schatten des Lids (das Mittel des Verlaufs
//   `auge.schatten.tief` … 1), die Iris, die Pupille · mundLinie = je Kanal der Anteil der Lippe (koerper KOPF_TON.mundLinie).
// Lippe und Braue färbt die Palette des Bewohners (koerper `menschTon`). Jede Zahl auf dem Raster des Leib-Raums (2⁻²⁰).
function __gesichtFern(kern, B) {
    const A = B.augen,
        AU = kern.MENSCH_GESTALT.auge,
        KH = kern.MENSCH_GESTALT.kopfHaut,
        ML = kern.KOPF_TON && kern.KOPF_TON.mundLinie;
    const kugel = (e) => e && e.children.find((c) => c.isMesh && c.material.userData.__klasse === "eye");
    const [ball, ballR] = [kugel(A && A.eyeL), kugel(A && A.eyeR)];
    const pupille = A && A.eyeL && A.eyeL.children.find((c) => c.isMesh && c.material.userData.__klasse === "pupil");
    if (!ball || !ballR || !pupille || !A.irisL || !A.browL || !A.browR || !A.upperLipRef || !A.lowerLipRef || !B.parts.head)
        throw new Error("MENGEN-LEIB: der Bau trägt sein Gesicht nicht (Augen, Brauen, Lippen — fail-closed)");
    if (!AU.lid || !AU.schatten || !Array.isArray(KH.brauSaum) || !(KH.mundSpalt >= 0) || !Array.isArray(ML))
        throw new Error("MENGEN-LEIB: das Gesetz des Gesichts fehlt (auge.lid · auge.schatten · kopfHaut.brauSaum · mundSpalt · KOPF_TON.mundLinie — fail-closed)");
    B.character.updateMatrixWorld(true);
    const ort = (n) => new THREE.Vector3().setFromMatrixPosition(n.matrixWorld);
    const kasten = (...gs) => {
        const bb = new THREE.Box3(),
            v = new THREE.Vector3();
        for (const g of gs)
            g.traverse((n) => {
                if (!n.isMesh) return;
                const p = n.geometry.attributes.position;
                for (let k = 0; k < p.count; k++) bb.expandByPoint(v.fromBufferAttribute(p, k).applyMatrix4(n.matrixWorld));
            });
        return { c: bb.getCenter(new THREE.Vector3()), h: bb.getSize(new THREE.Vector3()).multiplyScalar(0.5) };
    };
    const rL = ball.geometry.parameters.radius; // der Augapfel im Raum des Auges
    const r = kasten(ball).h.x;
    const sK = B.parts.head.getWorldScale(new THREE.Vector3()).x; // Kopf-Raum → Rahmen des Gusses
    const farbe = (m) => [m.color.r, m.color.g, m.color.b];
    const weiss = (1 + AU.schatten.tief) / 2;
    const [oL, uL] = [ort(A.upperLipRef), ort(A.lowerLipRef)];
    const mund = kasten(A.upperLipRef, A.lowerLipRef);
    const raster = (a) => Array.from(__leibRaumRaster(Float64Array.from(a)));
    return {
        r: raster([r])[0],
        augen: raster([...kasten(ball).c.toArray(), ...kasten(ballR).c.toArray()]), // die Mitte des Augapfels, nicht die seines Gelenks
        spalt: raster([AU.lid.winkel / rL, AU.lid.oben / rL, AU.lid.unten / rL]),
        iris: raster([(A.irisL.geometry.parameters.radius * A.irisL.scale.x) / rL, (A.irisL.geometry.parameters.radius * A.irisL.scale.y) / rL, (pupille.geometry.parameters.radius * pupille.scale.x) / rL]),
        brauen: raster([A.browL, A.browR].flatMap((g) => { const k = kasten(g); return [k.c.x, k.c.y, k.c.z, k.h.x + KH.brauSaum[0] * sK, k.h.y + KH.brauSaum[1] * sK]; })), // prettier-ignore
        mund: raster([mund.c.x, mund.c.y, mund.c.z, mund.h.x, mund.h.y, (oL.y + uL.y) / 2 - mund.c.y, KH.mundSpalt * Math.abs(oL.y - uL.y)]),
        fest: raster([...farbe(ball.material).map((x) => x * weiss), ...farbe(A.irisL.material), ...farbe(pupille.material)]),
        mundLinie: raster(ML),
    };
}
// Die Tafel des Leib-Raums folgt der Naht (`__naehteTeilen`): jede geteilte Ecke trägt den Weg ihrer Quelle.
function __leibRaumNaht(tafel, quelle) {
    const slots = tafel.ziele.length / 3 / tafel.n;
    const z = new Float32Array(quelle.length * slots * 3);
    for (let i = 0; i < quelle.length; i++) z.set(tafel.ziele.subarray(quelle[i] * slots * 3, (quelle[i] + 1) * slots * 3), i * slots * 3);
    return { achsen: tafel.achsen, n: quelle.length, ziele: __leibRaumRaster(z) };
}
// DAS RASTER DES LEIB-RAUMS (Plattform-Probe, w26-leib-raum): jede Zahl der Tafel und der Vorlage auf 2⁻²⁰ Einheiten (0,3 µm) — der
// Re-Fit trägt exp, hypot, atan2 und asin, deren letztes Bit eine andere V8 anders rundet (gemessen höchstens 5·10⁻¹³ Einheiten);
// das Raster schluckt sie, die Bytes bleiben plattformgleich (die Null ohne Vorzeichen: −0 trägt andere Bytes). In place.
function __leibRaumRaster(a) {
    for (let i = 0; i < a.length; i++) a[i] = Math.round(a[i] * 1048576) / 1048576 || 0;
    return a;
}

// DAS RASTER EINER KUGEL folgt ihrer GRÖSSE (V18.497, der Tier-Guss): eine 7-mm-Kralle trug
// dieselben 20×14 wie der Brustkorb (520 Dreiecke je Kralle). Voll ab r·max(sc) ≥ 0.1·H, darunter ∝ √Größe, nie unter min.
function __kugelRaster(r, sc, H, segW, segH, minW, minH) {
    const q = Math.min(1, Math.sqrt((r * (sc ? Math.max(sc[0], sc[1], sc[2]) : 1)) / (0.1 * H)));
    return [Math.max(minW, Math.round(segW * q)), Math.max(minH, Math.round(segH * q))];
}

// DER TIER-GUSS: baut den bauTier-Baum des Gattungs-Kerns mit ECHTEN THREE-
// Fabriken, bäckt jede Mesh-Geometrie in den LOKAL-Raum ihres nächsten
// ANIMIERTEN Gelenks und mergt je (Gelenk × Material-Klasse) → wenige Meshes,
// voll gelenkig. Rückgabe: THREE.Group, Meshes FLACH auf IDENTITY (der
// Asset-Extractor bäckt matrixWorld — Identity = no-op), userData.__assetJoint
// je Mesh + group.userData.__skelett (Gelenk-Baum + tailSegs + masse) als
// Beipack. lod0 = gelenkig (Segmente 20/14) · lod≥1 = die gelenkige Grobstufe
// (Segmente 8/6, ohne Strähnen; S3: jedes Teil an den Knochen der feinen).
// DER BAU DES TIER-BAUMS (der Vorbau des Gusses, EINE Quelle): die Dials des Ofens über dem Buch der Gattung, die Params des Kerns,
// die Stoffe je Klasse und der bauTier-Baum mit ECHTEN THREE-Fabriken — der Guss (`bakeTierInstance`) gießt ihn, der Bein-Querschnitt
// des Felds (`__tierBeinQuerFeld`) schneidet ihn; beide lesen denselben Baum, nie einen nachgebauten.
function __tierBaum(kern, presetId, ov, lod) {
    const dials0 = (kern.GATTUNGEN && kern.GATTUNGEN[presetId]) || {};
    const dials = ov && typeof ov === "object" ? Object.assign({}, dials0, ov) : Object.assign({}, dials0);
    const P = kern.deriveTierParams(dials);
    const TK = kern.TIER_MATERIAL_KLASSEN || {};
    // DIE ART (Welle 5): Fell-Länge und Ruten-Fell der Art.
    const art = kern.artGestalt(P);
    const fein = (lod | 0) >= 1;
    const segW = fein ? 8 : 20,
        segH = fein ? 6 : 14,
        segZ = fein ? 6 : 10;
    // Material-SPEC je Klasse: reine MeshStandard-Zahlen (Farbe/Rauheit/Seite/
    // Emissiv) — die Regler REISEN (mp im Asset-Reply), der Welt-Resolver
    // (_foundryTreeMaterial) baut EXAKT dieses Material. Kein Shader-Nachbau.
    const matCache = {};
    const matFuer = (k) => {
        if (matCache[k]) return matCache[k];
        let c, r, em, emI;
        if (k === "fell") {
            // Der KÖRPER-Ton = cB (der Fell-Textur-Grundton des Labs — P.base ist
            // ein CSS-String für den Lab-Hintergrund, KEINE Fell-Zahl).
            c = typeof P.cB === "number" ? P.cB : 0x6b4a2e;
            r = 0.93;
        } else if (k === "straehne") {
            c = P.cB != null ? P.cB : 0x6b4a2e;
            r = 0.92;
        } else if (k === "straehneD") {
            c = P.cD != null ? P.cD : 0x4a3320;
            r = 0.92;
        } else if (k === "straehneL") {
            c = P.cL != null ? P.cL : 0x8a6a48;
            r = 0.88;
        } else if (k === "fellSchale") {
            // Die Schalen tragen ihren Ton als Vertex-Farbe; der Anker (mp.color) ist der Körper-Ton.
            c = P.cB != null ? P.cB : 0x6b4a2e;
            r = 0.92;
        } else if (k === "tierauge") {
            // DIE AUGEN-FARBE DER ART (EINE Quelle, kern.tierAuge — Lab und Ofen lesen dieselbe Iris und Glut);
            // die Glut-Stärke heisst im Gesetzbuch `ei` (AUGEN-GLUT-SCHNITT 18.07.: der Phantom-Name gab 2.8x Glut).
            const au = kern.tierAuge(P);
            c = au.farbe;
            em = au.glut;
            emI = TK.tierauge.ei;
            r = TK.tierauge.r;
        } else {
            const kl = TK[k] || TK.dunkel || { c: 0x111111, r: 0.5 };
            c = kl.c;
            r = kl.r != null ? kl.r : 0.5;
        }
        // FARB-GESETZ (scheduler-neutral): r128 setHex schreibt ROH, r184 wandelt
        // sRGB→linear automatisch — derselbe Bäcker muss auf BEIDEN dieselben
        // Bytes liefern. Wir rechnen den (sRGB-gemeinten) Hex SELBST nach linear
        // und setzen per setRGB (in beiden Versionen konversionsfrei-roh):
        // die Welt (r184, sRGB-Ausgabe) zeigt dann exakt den Studio-Ton.
        const lin = (hx) => {
            const f = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
            return [f(((hx >> 16) & 255) / 255), f(((hx >> 8) & 255) / 255), f((hx & 255) / 255)];
        };
        const m = new THREE.MeshStandardMaterial({ roughness: r, metalness: 0 });
        const lc = lin(c);
        m.color.setRGB(lc[0], lc[1], lc[2]);
        if (k.indexOf("straehne") === 0) m.side = THREE.DoubleSide;
        if (em != null && m.emissive) {
            const le = lin(em);
            m.emissive.setRGB(le[0], le[1], le[2]);
            m.emissiveIntensity = emI;
        }
        m.userData.__klasse = k;
        // DIE SEH-KLASSE (Integration W8): Fell · Strähne · Schale sind haar, jede andere Klasse trägt ihr Feld aus dem
        // Gesetzbuch (tetrapoda TIER_MATERIAL_KLASSEN[k].seh); fehlt es, reist der Stoff ohne Klasse (das Budget-Gesetz
        // meldet den Bruch).
        const sehK =
            k === "fell" || k === "fellSchale" || k.indexOf("straehne") === 0 ? "haar" : TK[k] ? TK[k].seh : null;
        if (sehK) m.userData.__seh = sehK;
        matCache[k] = m;
        return m;
    };
    const schweif = [];
    const F = {
        gruppe: () => new THREE.Group(),
        kugel: (r, k, sc) => {
            const [w, h] = __kugelRaster(r, sc, P.size || 2.4, segW, segH, fein ? 5 : 8, fein ? 4 : 6);
            const m = new THREE.Mesh(new THREE.SphereGeometry(r, w, h), matFuer(k));
            if (sc) m.scale.set(sc[0], sc[1], sc[2]);
            return m;
        },
        zylinder: (rt, rb, h, k) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segZ, 1), matFuer(k)),
        // Die Hornhaut ist im Lab eine durchsichtige Schale (Deckkraft 0,05); die Welt hat keinen Glas-Pfad für sie —
        // opak gegossen war sie eine weiße Kugel über der Iris (das Kulleraugen-Tier der Tour). Sie entfällt wie beim
        // Menschen (bakeMenschInstance "cornea"); den Glanz trägt die Iris (Rauheit 0,06).
        kugelFein: (r, k, segs) =>
            k === "hornhaut"
                ? new THREE.Group()
                : new THREE.Mesh(new THREE.SphereGeometry(r, fein ? 8 : Math.min(16, segs || 16), fein ? 6 : 12), matFuer(k)),
        v3: (x, y, z) => new THREE.Vector3(x, y, z),
        richte: (node, dir) => {
            node.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        },
        // Schweif-Fell (V18.497): die Schalen tragen es — der Haken meldet das Segment als Fell-Zeile an.
        fellSchweif: (segG, segR, i) => schweif.push({ node: segG, segR, i }),
    };
    const B = kern.bauTier(F, dials);
    return { P, art, fein, matFuer, schweif, B };
}
function bakeTierInstance(kern, presetId, seed, lod, ov) {
    const { P, art, fein, matFuer, schweif, B } = __tierBaum(kern, presetId, ov, lod);
    // DAS FELL-GESETZ (V18.460 Zeilen · V18.497 Schalen): kern.fellStreu liefert die Streu-Zeilen (Teil ·
    // Ellipsoid · Legerichtung · Zahl · Länge · Ton); die FELL-SCHALEN auf der Tier-Haut konsumieren sie je
    // Haut-Punkt (__tierFellSchalen). Die einzeln gestreuten Strähnen sind gefallen (205k Dreiecke je Wolf,
    // im Bild Flecken statt Pelz). Stufe 1 bleibt kahl (Silhouette + Farbe).
    let fell = null;
    if (!fein) {
        if (typeof kern.fellStreu !== "function") throw new Error("FELL: kern.fellStreu fehlt (fail-closed)");
        // kl: die Haar-Länge der Art je Lab-Einheit (H/2,4 × Fell-Länge), ks: die Ruten-Haare (Fuchs buschig).
        // Die Zeilen sitzen auf dem Fell-Ort des Baus (B.fellOrt: Rumpf-Stationen, Hals, Glied-Dicke der Art).
        const k = (B.masse.H || P.size) / 2.4;
        fell = {
            rows: kern.fellStreu(P, B.masse, B.fellOrt),
            schweif,
            kl: k * art.fell.lang,
            ks: k * art.schwanz.fell,
            kern,
            P,
        };
    }
    const root = B.teile.wolf;
    const namen = [
        "wolf",
        "legFL",
        "legFR",
        "legHL",
        "legHR",
        "flU",
        "flL",
        "flP",
        "frU",
        "frL",
        "frP",
        "hlT",
        "hlC",
        "hlP",
        "hrT",
        "hrC",
        "hrP",
        "neckRoot",
        "headGroup",
        "jawGroup",
        "earL",
        "earR",
        "lidTL",
        "lidTR",
        "tailRoot",
        // das Geweih (tetrapoda GEWEIH): die blanken Stangen und ihr Bast-Mantel — die Pose skaliert sie im Jahr (`geweihImJahr`)
        "geweih",
        "bast",
    ];
    const nodeName = new Map();
    for (const n of namen) if (B.teile[n]) nodeName.set(B.teile[n], n);
    const tailNamen = [];
    (B.tailSegs || []).forEach((seg, i) => {
        const nm = "tailSeg" + i;
        nodeName.set(seg, nm);
        tailNamen.push(nm);
    });
    const skinJoints = __tierHaut(kern, B, root, nodeName, fein, P, matFuer, fell);
    // Die starren Fell-Teile (Ohren, Lider, Zehen, Kamm …) tragen das Muster ihres Orts als eine Farbe — jedes Fell-Teil
    // reist mit Vertex-Farbe (die Welt liest nur sie; der Eimer eines Gelenks mischt nie Teile mit und ohne).
    root.updateMatrixWorld(true);
    const zuWurzel = new THREE.Matrix4().copy(root.matrixWorld).invert();
    const mitte = new THREE.Vector3();
    root.traverse((node) => {
        const kl = node.isMesh && node.material && node.material.userData && node.material.userData.__klasse;
        if (kl !== "fell" || node.userData.__nichtGiessen || node.geometry.attributes.color) return;
        let gel = "wolf";
        for (let c = node; c; c = c.parent)
            if (nodeName.has(c)) {
                gel = nodeName.get(c);
                break;
            }
        node.geometry.computeBoundingSphere();
        mitte.copy(node.geometry.boundingSphere.center).applyMatrix4(node.matrixWorld).applyMatrix4(zuWurzel);
        const lc = __tierLin(kern.fellFarbe(P, B.masse, mitte.x, mitte.y, mitte.z, gel));
        const n = node.geometry.attributes.position.count;
        const arr = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) arr.set(lc, i * 3);
        node.geometry.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    });
    return __bakeGelenkBaum(root, "wolf", nodeName, fein, {
        art: presetId,
        tailSegs: tailNamen,
        masse: B.masse || null,
        base: typeof P.cB === "number" ? P.cB : null,
        // V18.497 — die Bone-Ordnung der Tier-Haut (S3: beide Stufen sind geskinnt).
        ...(skinJoints ? { skinJoints } : {}),
    });
}

// ── DIE TIER-HAUT (V18.497, Schöpfer 30.09.: „am Ende AAA-Niveau, nicht Kapseln"): der Rumpf-, Hals-,
// Bein- und Schweif-Leib des bauTier-Baums ist eine Vereinigung von ~136 Fell-Ellipsoiden — gegossen
// als Einzel-Kugeln war er eine sichtbare Perlen-Kette (85k Dreiecke). Hier wird er EINE geschlossene
// Haut: das Feld ist die GLATTE Vereinigung (polynomiales smin, Verrundung `blend`) der Ellipsoid-
// Abstände — exakt, ohne die Blur-Erosion, die dünne Beine fräße —, die Hüllen-Maschine des Ofens
// (Surface-Nets, dieselbe wie beim Menschen) macht daraus die Fläche. Beide Stufen binden sie per Gewicht
// an die Gelenke (Abstand zur Primitiv-OBERFLÄCHE, Top-4); Stufe 1 (die gelenkige Grobstufe, S3) ist
// gröber und schließt den Kopf mit ein (Kopf und Kiefer binden an ihre Gelenke). Nah tragen Kopf und Kiefer
// eigene starre Häute (__tierKopfHaeute); Ohren, Lider und Teile unter dem Raster (Zehen, Krallen-Bett) bleiben Primitive. Die ersetzten Kugeln bleiben im Baum (Strähnen-Wirte), gegossen werden sie
// nicht (__nichtGiessen). Die Grobstufe gießt keine Teile unter der Pfote oder im Maul (Krallen,
// Ballen, Zähne, Zahnfleisch): bei ≥ 35 m trägt sie Silhouette und Farbe, nicht Details unter einem Pixel.
// Rückgabe: skinJoints (die Bone-Ordnung der Haut; der Gelenk-Guss hängt die Gelenke der starren Teile an).
var TIER_HAUT = Object.freeze({
    voxNah: 0.02, // × H (Rasterweite Stufe 0)
    voxFern: 0.04, // × H (Stufe 1)
    minVox: 0.35, // kleinste Halbachse < minVox·vox → bleibt Primitiv
    minDicke: 0.75, // Dicken-Erhalt: dünnere Glieder wachsen auf minDicke·vox (sonst dünnt das Raster sie aus)
    fernOhne: Object.freeze(["klaue", "ballen", "zahn", "zahnfleisch"]), // Stufe 1 gießt sie nicht
    voxKopf: 0.008, // × H (Rasterweite der Kopf-Häute — das Gesicht ist klein)
    blendKopf: 0.012, // × H (smin-Verrundung im Gesicht)
    blend: 0.035, // × H (smin-Verrundung der Nähte)
    eW: 0.03, // × H (Gewichts-Weiche: 1/(d² + eW²)²)
    // DIE HAUT KOSTET IHR ZIEL, NIE IHRE FLÄCHE (Welle 5): ein breiter Leib (der Bär der Art-Gestalt) trug bei
    // derselben Rasterweite 1,4× die Dreiecke des Wolfs (L0 78k > Budget 62k, L1 8k > 7k). Die Rasterweite wächst,
    // bis die Haut ihr Ziel hält (Dreiecke ≈ 2 × Vorzeichen-Kanten des Felds); Wolf, Fuchs und Hirsch liegen darunter.
    dreieckeNah: 19200,
    dreieckeFern: 5000, // die Fern-Hülle (+ Ohren, Kamm, Lider ~1,3k als Primitive) hält L1 ≤ 7000
});
// Die Vorzeichen-Kanten des Felds (jede ist ein Viereck der Surface-Nets = zwei Dreiecke).
function __tierKanten(f, nx, ny, nz) {
    let n = 0;
    for (let k = 0; k < nz; k++)
        for (let j = 0; j < ny; j++) {
            const row = nx * (j + ny * k);
            for (let i = 0; i < nx; i++) {
                const a = f[row + i] < 0;
                if (i + 1 < nx && a !== f[row + i + 1] < 0) n++;
                if (j + 1 < ny && a !== f[row + i + nx] < 0) n++;
                if (k + 1 < nz && a !== f[row + i + nx * ny] < 0) n++;
            }
        }
    return n;
}
function __tierHaut(kern, B, root, nodeName, fein, P, matFuer, fell) {
    const hk =
        kern && typeof kern.surfaceNets === "function"
            ? kern
            : typeof __koerperCore !== "undefined" && __koerperCore && typeof __koerperCore.surfaceNets === "function"
              ? __koerperCore
              : null;
    // Ohne Hüllen-Maschine kein Tier: LAUT (der Bäcker-Fänger meldet), nie still die Perlen-Kette.
    if (!hk) throw new Error("TIER-HAUT: Hüllen-Maschine (koerper-core.surfaceNets) fehlt");
    const H = (B.masse && B.masse.H) || P.size || 2.4;
    let vox = (fein ? TIER_HAUT.voxFern : TIER_HAUT.voxNah) * H;
    const blend = TIER_HAUT.blend * H;
    root.updateMatrixWorld(true);
    const kopf = B.teile.headGroup || null;
    const unterKopf = (n) => {
        for (let c = n; c; c = c.parent) if (c === kopf) return true;
        return false;
    };
    const gelenkVon = (n) => {
        for (let c = n; c; c = c.parent) if (nodeName.has(c)) return nodeName.get(c);
        return "wolf";
    };
    // Stufe 0: der Kopf trägt seine eigenen starren Häute (__tierKopfHaeute); die Grobstufe nimmt ihn in die eine Haut
    // (Kopf und Kiefer binden über die Gewichte an ihre Gelenke).
    const nimmHaut = (n) => fein || !unterKopf(n);
    let prims = __tierPrims(root, root, nimmHaut, vox, blend, gelenkVon);
    if (prims.length < 4) return null;
    let feld = __tierFeld(prims, vox, blend);
    const ziel = fein ? TIER_HAUT.dreieckeFern : TIER_HAUT.dreieckeNah;
    const dreiecke = 2 * __tierKanten(feld.f, feld.nx, feld.ny, feld.nz);
    if (dreiecke > ziel) {
        for (const p of prims) p.node.userData.__nichtGiessen = false;
        vox *= Math.sqrt(dreiecke / ziel);
        prims = __tierPrims(root, root, nimmHaut, vox, blend, gelenkVon);
        feld = __tierFeld(prims, vox, blend);
    }
    if (fein)
        root.traverse((node) => {
            const kl = node.isMesh && node.material && node.material.userData && node.material.userData.__klasse;
            if ((kl && TIER_HAUT.fernOhne.includes(kl)) || (node.isMesh && node.userData.__zehe)) node.userData.__nichtGiessen = true;
        });
    const { f, nx, ny, nz, lo, hi } = feld;
    // Gelenke der Haut in Baum-Ordnung (nur die, die ein Primitiv trägt). Beide Stufen binden (S3, Lehre 19): die
    // Grobstufe ist gelenkig wie die feine — sie trägt den Gang und den Wurf derselben Knochen.
    const genutzt = new Set(prims.map((p) => p.j));
    const skinJoints = [];
    for (const nm of nodeName.values()) if (genutzt.has(nm)) skinJoints.push(nm);
    const { zentren, kandidaten } = __primGewichte(prims, H, blend, vox, lo, hi);
    const eW = TIER_HAUT.eW * H;
    // Beide Stufen zeichnen ihr Feld (`__aufsFeld`, das Feld ohne Raster): Raster, Ecke und Glättung zögen die Läufe sonst nach
    // innen — die nahe Haut ist das Bild des Gesetzes, die Grobstufe wirft den Schatten der feinen (B2c), ihr Umriss trägt deren Umriss.
    const leser = __tierFeldLeser(prims, vox, blend);
    const geo = __huelleAusFeld(hk, f, nx, ny, nz, lo, vox, 0, 0, zentren, skinJoints, eW * eW, kandidaten, leser);
    if (!geo) throw new Error("TIER-HAUT: die Hüllen-Maschine lieferte keine Fläche");
    // Das Fell-Muster auf der Haut: beide Stufen über die Bone-Gewichte (EINE Regel; das Glied-Raten der Grobstufe fiel mit
    // ihrem Standbild).
    const gelenkeHaut = __tierHautGelenke(geo, skinJoints);
    geo.setAttribute("color", new THREE.BufferAttribute(__tierMusterFarben(kern, P, B.masse, geo.attributes.position, gelenkeHaut, null), 3));
    const kleidHaut = __tierKleidLagen(kern, P, B.masse, geo.attributes.position, gelenkeHaut, null);
    if (kleidHaut) geo.setAttribute("aKleid", new THREE.BufferAttribute(kleidHaut, 4));
    const mesh = new THREE.Mesh(geo, matFuer("fell"));
    root.add(mesh); // Root-lokal gebacken (Identität)
    // Die Kopf-Häute vor den Schalen: jede ist der Boden ihrer Kopf-Schalen (K28).
    const koepfe = fein ? [] : __tierKopfHaeute(hk, B, H, matFuer, kern, P);
    if (fell) {
        const schalen = __tierFellSchalen(hk, f, nx, ny, nz, lo, vox, zentren, skinJoints, eW * eW, kandidaten, fell, B, root, nodeName, koepfe, leser, geo);
        root.add(new THREE.Mesh(schalen, matFuer("fellSchale")));
    }
    return skinJoints;
}

// DIE GEWICHTE EINER PRIMITIV-HÜLLE (Tier-Haut und Leib der Menge, EINE Regel): je Primitiv sein Zentrum und sein Abstand zur
// OBERFLÄCHE (nicht zum Zentrum: der Rumpf-Punkt an der Schulter gehört dem Rumpf, auch wenn das Oberarm-Zentrum näher liegt) —
// ferne Primitive (Schranke |v−c| − R > 0,3·H) tragen < 0,3 % Gewicht, die Schranke genügt; dazu die Vorauswahl je Vertex: ein
// grobes Raster (Zelle 0,3·H) trägt jedes Primitiv in allen Zellen, die seine Reichweite (R + 0,3·H) berührt.
function __primGewichte(prims, H, blend, vox, lo, hi) {
    const zentren = prims.map((p) => ({
        j: p.j,
        c: p.c,
        d: (v) => {
            // Ferne Primitive (Schranke |v−c| − R > 0.3·H) tragen < 0.3 % Gewicht: die Schranke genügt.
            const ex = v[0] - p.c[0],
                ey = v[1] - p.c[1],
                ez = v[2] - p.c[2];
            const lb = Math.sqrt(ex * ex + ey * ey + ez * ez) - (p.ext - blend - 2 * vox);
            if (lb > 0.3 * H) return lb * lb;
            const d = Math.max(0, __tierAbstand(p, v[0], v[1], v[2]));
            return d * d;
        },
    }));
    // Vorauswahl je Vertex: ein grobes Raster (Zelle 0.3·H) trägt jedes Primitiv in allen Zellen,
    // die seine Reichweite (R + 0.3·H) berührt — der Vertex fragt nur seine Zelle.
    let kandidaten = null;
    {
        const C = 0.3 * H,
            reich = 0.3 * H;
        const cnx = Math.ceil((hi[0] - lo[0]) / C) + 1,
            cny = Math.ceil((hi[1] - lo[1]) / C) + 1,
            cnz = Math.ceil((hi[2] - lo[2]) / C) + 1;
        const zellen = new Array(cnx * cny * cnz);
        const zi = (v, d, n) => Math.min(n - 1, Math.max(0, Math.floor((v - lo[d]) / C)));
        prims.forEach((p, n) => {
            const rr = p.ext - blend - 2 * vox + reich;
            for (let k = zi(p.c[2] - rr, 2, cnz); k <= zi(p.c[2] + rr, 2, cnz); k++)
                for (let j = zi(p.c[1] - rr, 1, cny); j <= zi(p.c[1] + rr, 1, cny); j++)
                    for (let i = zi(p.c[0] - rr, 0, cnx); i <= zi(p.c[0] + rr, 0, cnx); i++) {
                        const id = i + cnx * (j + cny * k);
                        (zellen[id] || (zellen[id] = [])).push(zentren[n]);
                    }
        });
        kandidaten = (v) => zellen[zi(v[0], 0, cnx) + cnx * (zi(v[1], 1, cny) + cny * zi(v[2], 2, cnz))] || zentren;
    }
    return { zentren, kandidaten };
}

// Abstand zum Ellipsoid-Primitiv (erste Ordnung, exakt auf der Fläche): (|q| − r) / |Miᵀ·q̂| − auf, q = Mi·p.
function __tierAbstand(p, x, y, z) {
    if (p.rock) return __mengenRockAbstand(p, x, y, z); // (die Röhre des fallenden Rocks der Menge, `__mengenRock`)
    if (p.flaeche) return __gesichtFlaecheAn(p.flaeche, x, y, z) - p.auf; // (die Fläche des Gesichts, koerper `gesichtFlaeche`)
    const m = p.Mi;
    const qx = m[0] * x + m[4] * y + m[8] * z + m[12],
        qy = m[1] * x + m[5] * y + m[9] * z + m[13],
        qz = m[2] * x + m[6] * y + m[10] * z + m[14];
    const ql = Math.sqrt(qx * qx + qy * qy + qz * qz) || 1e-9;
    const ux = qx / ql,
        uy = qy / ql,
        uz = qz / ql;
    const gx = m[0] * ux + m[1] * uy + m[2] * uz,
        gy = m[4] * ux + m[5] * uy + m[6] * uz,
        gz = m[8] * ux + m[9] * uy + m[10] * uz;
    return (ql - p.r) / (Math.sqrt(gx * gx + gy * gy + gz * gz) || 1e-9) - p.auf;
}

// DIE FLÄCHE DES GESICHTS IM RAUM DES FELDS (tag 21, koerper `gesichtFlaeche`): ihr Netz aus den Marken der Gruppe (der Eltern-Knoten
// des Flächen-Knotens), die Matrix Feld → Gruppe und die Länge, um die ein Schritt der Gruppe im Feld wächst (das Mittel der Achsen)
function __gesichtFlaecheVon(node, inv) {
    const KC = typeof __koerperCore !== "undefined" ? __koerperCore : null;
    if (!KC || typeof KC.gesichtFlaeche !== "function") throw new Error("GESICHT-FLÄCHE: koerper-core ohne gesichtFlaeche (fail-closed)");
    const G = new THREE.Matrix4().multiplyMatrices(inv, node.parent.matrixWorld),
        e = G.elements;
    const s = (Math.hypot(e[0], e[1], e[2]) + Math.hypot(e[4], e[5], e[6]) + Math.hypot(e[8], e[9], e[10])) / 3;
    const D = KC.gesichtFlaeche(node.parent);
    const unten = D.tief.map((q) => new THREE.Vector3(q[0], q[1], q[2]).applyMatrix4(G).toArray());
    return { D, Mg: Float64Array.from(G.invert().elements), s, unten, ab: KC.gesichtFlaecheAbstand, ton: KC.gesichtFlaecheTon };
}
function __gesichtFlaecheAn(F, x, y, z) {
    const m = F.Mg;
    return F.ab(F.D, m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]) * F.s;
}
// DAS NETZ DES GESICHTS IN DIE HAUT DES KOPFS (tag 22, koerper `gesichtNetz`): die Dreiecke des Felds, die das Netz zeichnet, fallen
// (ihre Mitte im Raum der Gruppe, `schnitt`); die Ecken des Netzes hängen hinten an (Kopf-Raum), dazu ihre Lage im Raum des Felds
// (zeichen-lokal, für die Verdeckung). Rückgabe { n0 (die erste Ecke des Netzes), iAlt (die Indizes der Haut davor), ton, posZ }.
// DIE NAHT IST ZU (tag 23): der Ausschnitt der Haut (der Rand der gebliebenen Dreiecke) und der Rand des Netzes teilen dieselben
// Ecken — das Netz behält nur die Dreiecke innerhalb des Ausschnitts (Parameter-Raum), ein Reißverschluss-Streifen näht seinen
// Rand an die Ecken des Ausschnitts, und im Saum (`GESICHT_NETZ.naht`) legt sich das Netz radial auf die Fläche des Felds. Bis
// hier tauchte der Rand des Netzes unter eine Haut, die an der Schläfe Millimeter vor ihm stand: 201 offene Kanten, schwarze
// Spalten an Schläfe und Stirn. Der Streifen trägt Ecken der Haut (Index < n0): der Körper des Netzes kopiert sie samt Normale.
// DIE SCHLEIFEN EINES RANDS (tag 24): `next` (Ecke → die Ecken, zu denen eine Rand-Kante von ihr läuft) → je Schleife ihre Ecken.
// Jede KANTE wird genau einmal gegangen, eine Schleife schließt, wo sie begann. Bis hier ging der Läufer je ECKE einmal und nahm
// an ihr nur die erste Kante: wo der Ausschnitt eine Ecke zweimal berührt (der gezackte Rand an der Schläfe — Dreieck um Dreieck
// fällt und bleibt), zerfiel die eine Schleife in Stücke, und die größte war ein Bogen am Kinn — das Netz darin: 3 von 3 266
// Dreiecken, bis keines mehr und „die Naht findet keinen Rand“ (OMEN 5.12., Welt 4851). Eine berührte Ecke trägt nun beide Wege.
function __randSchleifen(next) {
    const L = [],
        rest = new Map();
    for (const [k, v] of next) rest.set(k, v.slice());
    for (const s of next.keys())
        while (rest.get(s).length) {
            const r = [s];
            let x = rest.get(s).shift();
            while (x !== s) {
                r.push(x);
                const o = rest.get(x);
                if (!o || !o.length) break;
                x = o.shift();
            }
            L.push(r);
        }
    return L;
}
var __gesichtNahtStat = null;
function __gesichtNetzEin(kern, kopf, geo, zuKopf, LK, grob) {
    if (typeof kern.gesichtNetz !== "function") throw new Error("GESICHT-NETZ: koerper-core ohne gesichtNetz (fail-closed)");
    let GZ = null;
    kopf.traverse((n) => n.userData.__gesichtFlaeche && (GZ = n.parent));
    if (!GZ) throw new Error("GESICHT-NETZ: der Kopf trägt keine Gruppe des Gesichts (fail-closed)");
    const N = kern.gesichtNetz(GZ, false, grob),
        GN = kern.GESICHT_NETZ;
    if (!GN || !(GN.naht > 0) || !N.par || !N.parAn) throw new Error("GESICHT-NETZ: GESICHT_NETZ.naht oder der Parameter-Raum fehlt (fail-closed)");
    const G = new THREE.Matrix4().copy(kopf.matrixWorld).invert().multiply(GZ.matrixWorld),
        Gi = G.clone().invert(),
        v = new THREE.Vector3();
    const pa = geo.attributes.position,
        I = geo.index.array,
        n0 = pa.count,
        bleib = [],
        weg = new Uint8Array(I.length / 3);
    for (let i = 0; i < I.length; i += 3) {
        v.set(0, 0, 0);
        for (let k = 0; k < 3; k++) v.x += pa.getX(I[i + k]) / 3, v.y += pa.getY(I[i + k]) / 3, v.z += pa.getZ(I[i + k]) / 3; // prettier-ignore
        v.applyMatrix4(Gi);
        if (!N.schnitt(v.x, v.y, v.z)) bleib.push(I[i], I[i + 1], I[i + 2]);
        else weg[i / 3] = 1;
    }
    // (1) der Ausschnitt: die Kanten zwischen gebliebenem und gefallenem Dreieck, gerichtet wie im gebliebenen; die größte Schleife
    const kante = new Map();
    for (let f = 0; f < weg.length; f++)
        for (let k = 0; k < 3; k++) {
            const a = I[f * 3 + k], b = I[f * 3 + ((k + 1) % 3)], s = a < b ? a + "," + b : b + "," + a; // prettier-ignore
            const e = kante.get(s) || kante.set(s, { bleib: null, weg: 0 }).get(s);
            if (weg[f]) e.weg++;
            else e.bleib = [a, b];
        }
    const schleifen = __randSchleifen;
    const parV = (x, y, z) => (v.set(x, y, z).applyMatrix4(Gi), N.parAn(v.x, v.y, v.z));
    const flaeche = (P) => P.reduce((s, p, i) => s + (P[(i + 1) % P.length][0] - p[0]) * (P[(i + 1) % P.length][1] + p[1]), 0) / -2;
    const groesste = (L, parVon) =>
        !L.length
            ? (() => {
                  throw new Error("GESICHT-NETZ: die Naht findet keinen Rand (fail-closed)");
              })()
            : L.map((r) => ({ r, P: r.map(parVon) })).reduce((a, b) => (Math.abs(flaeche(b.P)) > Math.abs(flaeche(a.P)) ? b : a));
    const nextF = new Map();
    for (const e of kante.values()) if (e.bleib && e.weg) (nextF.get(e.bleib[0]) || nextF.set(e.bleib[0], []).get(e.bleib[0])).push(e.bleib[1]);
    const F = groesste(schleifen(nextF), (i) => parV(pa.getX(i), pa.getY(i), pa.getZ(i)));
    // (2) das Netz innerhalb des Ausschnitts (alle drei Ecken), sein äußerer Rand (verschweißt über die Lage: die harten Ränder
    // tragen doppelte Ecken)
    const imF = (p) => {
        let innen = false;
        for (let i = 0, j = F.P.length - 1; i < F.P.length; j = i++) if (F.P[i][1] > p[1] !== F.P[j][1] > p[1] && p[0] < ((F.P[j][0] - F.P[i][0]) * (p[1] - F.P[i][1])) / (F.P[j][1] - F.P[i][1]) + F.P[i][0]) innen = !innen; // prettier-ignore
        return innen;
    };
    const nN = N.pos.length / 3,
        npar = (i) => [N.par[i * 2], N.par[i * 2 + 1]],
        drin = Uint8Array.from({ length: nN }, (_, i) => imF(npar(i)));
    const schl = (i) => N.pos[i * 3].toFixed(6) + "," + N.pos[i * 3 + 1].toFixed(6) + "," + N.pos[i * 3 + 2].toFixed(6),
        eins = new Map(),
        kanon = Int32Array.from({ length: nN }, (_, i) => (eins.has(schl(i)) ? eins.get(schl(i)) : (eins.set(schl(i), i), i)));
    const netzI = [],
        nk = new Map();
    for (let f = 0; f < N.idx.length; f += 3) {
        const T = [N.idx[f], N.idx[f + 1], N.idx[f + 2]];
        if (!T.every((i) => drin[i])) continue;
        netzI.push(...T);
        for (let k = 0; k < 3; k++) {
            const a = kanon[T[k]], b = kanon[T[(k + 1) % 3]], s = a < b ? a + "," + b : b + "," + a; // prettier-ignore
            const e = nk.get(s);
            nk.set(s, e ? null : [a, b]);
        }
    }
    const nextN = new Map();
    for (const e of nk.values()) if (e) (nextN.get(e[0]) || nextN.set(e[0], []).get(e[0])).push(e[1]);
    // DER RAND TRÄGT DAS NETZ (tag 24): innerhalb des Ausschnitts liegt das Netz bis auf seinen Saum (gelesen ≥ 0,879 an 120 Sätzen) —
    // trägt er weniger als `GN.rand`, ist der Ausschnitt ein Stück des Rands, nie das Gesicht: laut, nie ein Gesicht aus drei Dreiecken
    __gesichtNahtStat = { innen: netzI.length / N.idx.length, weg: weg.reduce((a, b) => a + b, 0) };
    if (!(__gesichtNahtStat.innen >= GN.rand)) throw new Error("GESICHT-NETZ: der Ausschnitt trägt " + (100 * __gesichtNahtStat.innen).toFixed(1) + " % des Netzes, nicht " + 100 * GN.rand + " % (fail-closed)"); // prettier-ignore
    const R = groesste(schleifen(nextN), npar);
    // (3) der Reißverschluss: beide Schleifen gleich herum (der Ausschnitt läuft im gebliebenen Dreieck gegen das Loch, der Rand
    // des Netzes um sein Inneres), Start an der nächsten Ecke, je Schritt die kürzere Diagonale
    if (Math.sign(flaeche(F.P)) !== Math.sign(flaeche(R.P))) (F.r.reverse(), F.P.reverse());
    const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
    let j0 = 0;
    for (let j = 1; j < R.P.length; j++) if (d2(R.P[j], F.P[0]) < d2(R.P[j0], F.P[0])) j0 = j;
    const nF = F.r.length,
        nR = R.r.length,
        zipp = [];
    for (let i = 0, j = 0; i < nF || j < nR; ) {
        const f0 = F.r[i % nF], f1 = F.r[(i + 1) % nF], r0 = R.r[(j0 + j) % nR], r1 = R.r[(j0 + j + 1) % nR]; // prettier-ignore
        const fRund = j >= nR || (i < nF && d2(F.P[(i + 1) % nF], R.P[(j0 + j) % nR]) < d2(F.P[i % nF], R.P[(j0 + j + 1) % nR]));
        if (fRund) (zipp.push(f0, f1, r0 + n0), i++);
        else (zipp.push(f0, r1 + n0, r0 + n0), j++);
    }
    // (4) der Saum: im Abstand `naht` (mm, Parameter-Raum) vom Ausschnitt legt sich das Netz radial auf die Fläche des Felds
    const zuZ = zuKopf.clone().invert(),
        Mz = zuZ.clone().multiply(G),
        mm = N.mm,
        B = GN.naht * mm,
        zA = N.achse,
        q = new THREE.Vector3();
    const abstF = (p) => {
        let b = Infinity;
        for (let i = 0; i < F.P.length; i++) {
            const a = F.P[i], c = F.P[(i + 1) % F.P.length], ux = c[0] - a[0], uy = c[1] - a[1]; // prettier-ignore
            const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ux + (p[1] - a[1]) * uy) / (ux * ux + uy * uy || 1)));
            b = Math.min(b, Math.hypot(p[0] - a[0] - t * ux, p[1] - a[1] - t * uy));
        }
        return b;
    };
    const P = Float32Array.from(N.pos);
    for (let i = 0; i < nN; i++) {
        if (!drin[i]) continue;
        const d = abstF(npar(i));
        if (!(d < B)) continue;
        const w = 1 - d / B, g = w * w * (3 - 2 * w), x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], rl = Math.hypot(x, z - zA) || 1; // prettier-ignore
        const an = (s) => (q.set(x + (x / rl) * s, y, z + ((z - zA) / rl) * s).applyMatrix4(Mz), __feldWert(LK.feld, LK.vox, q.x, q.y, q.z));
        // die Nullstelle des Felds längs des Strahls, die nächste an der Ecke (−6 … +16 mm)
        let best = null;
        for (let s = -6 * mm, f0 = an(s); s < 16 * mm; s += 0.5 * mm) {
            const f1 = an(s + 0.5 * mm);
            if (f0 <= 0 !== f1 <= 0) {
                const r = s + (0.5 * mm * f0) / (f0 - f1);
                if (best === null || Math.abs(r) < Math.abs(best)) best = r;
            }
            f0 = f1;
        }
        if (best === null) continue;
        P[i * 3] = x + (x / rl) * best * g;
        P[i * 3 + 2] = z + ((z - zA) / rl) * best * g;
    }
    const pos = new Float32Array((n0 + nN) * 3),
        posZ = new Float32Array((n0 + nN) * 3);
    pos.set(pa.array.subarray(0, n0 * 3));
    for (let i = 0; i < n0; i++) posZ.set(v.fromBufferAttribute(pa, i).applyMatrix4(zuZ).toArray(), i * 3);
    for (let i = 0; i < nN; i++) {
        v.fromArray(P, i * 3).applyMatrix4(G);
        pos.set([v.x, v.y, v.z], (n0 + i) * 3);
        posZ.set(v.applyMatrix4(zuZ).toArray(), (n0 + i) * 3);
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    // die Streifen nach außen (die Normale weg von der Achse des Gesichts — die Fläche wölbt sich um sie)
    const A0 = new THREE.Vector3(0, 0, zA).applyMatrix4(G),
        Ay = new THREE.Vector3(0, 1, zA).applyMatrix4(G).sub(A0).normalize(),
        e1 = new THREE.Vector3(),
        e2 = new THREE.Vector3();
    for (let t = 0; t < zipp.length; t += 3) {
        const [a, b, c] = [zipp[t], zipp[t + 1], zipp[t + 2]].map((k) => new THREE.Vector3().fromArray(pos, k * 3));
        e1.subVectors(b, a).cross(e2.subVectors(c, a));
        q.copy(a).add(b).add(c).divideScalar(3).sub(A0);
        q.addScaledVector(Ay, -q.dot(Ay));
        if (e1.dot(q) < 0) [zipp[t + 1], zipp[t + 2]] = [zipp[t + 2], zipp[t + 1]];
    }
    geo.setIndex(new THREE.BufferAttribute(Uint32Array.from(bleib.concat(netzI.map((k) => k + n0), zipp)), 1));
    // (tag 25: das Netz trägt Lid und Kiefer je Ecke — ein Kern ohne sie ist ein anderer Stand als dieser Ofen; laut beim Namen,
    // nie ein Lesen von undefined: ein heißer Zug, der den Ofen vor dem Kern tauschte, warf „reading '0'“ am Spieler)
    if (!N.lid || !N.kiefer || N.lid.length !== N.ton.length || N.kiefer.length !== N.ton.length)
        throw new Error("GESICHT-NETZ: der koerper-Kern gibt kein Lid/Kiefer je Ecke (gesichtNetz lid/kiefer) — Ofen und Kern stehen nicht auf einem Stand (fail-closed)");
    if (typeof kern.mundRaum !== "function" || typeof kern.gestaltSaat !== "function" || !kern.MUND_GESETZ)
        throw new Error("MUNDRAUM: der koerper-Kern trägt kein mundRaum/MUND_GESETZ — Ofen und Kern stehen nicht auf einem Stand (fail-closed)");
    return { n0, iAlt: bleib.length, ton: N.ton, lid: N.lid, kiefer: N.kiefer, posZ, naht: [nF, nR] };
}
function __gesichtFlaecheTonAn(F, x, y, z) {
    const m = F.Mg;
    return F.ton(F.D, m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]);
}

// Die Fell-Ellipsoide eines Teil-Baums im Raum `ref` (Matrix ref⁻¹ · Welt): Kugeln der Klasse fell, die
// `nimm(node)` zulässt. Zu fein fürs Raster (kleinste Halbachse < minVox·vox) bleibt Primitiv, dünner als
// minDicke·vox wächst (Dicken-Erhalt). Groß vor klein sortiert (das Innere wird früh TIEF).
// klassen: die Stoff-Klassen, deren Kugeln die Haut tragen (Tier: fell; Mensch-Kopf: skin + lips, Welle 5);
// zylinder: auch Zylinder tragen sie, als Ellipsoid über ihrem größeren Radius und ihrer halben Höhe (der Nasenrücken,
// die Kiefer-Äste des Menschen-Kopfs — sonst stünden sie als Stäbe auf der glatten Haut).
function __tierPrims(baum, ref, nimm, vox, blend, gelenkVon, klassen, zylinder) {
    const inv = new THREE.Matrix4().copy(ref.matrixWorld).invert();
    const sp = new THREE.Vector3();
    const prims = [];
    const kls = klassen || ["fell"];
    baum.traverse((node) => {
        if (!node.isMesh || !node.geometry || !node.geometry.parameters) return;
        const kl = node.material && node.material.userData && node.material.userData.__klasse;
        if (!kls.includes(kl) || !nimm(node)) return;
        const gp = node.geometry.parameters;
        const zyl = zylinder && node.geometry.type === "CylinderGeometry";
        const r = zyl ? Math.max(gp.radiusTop, gp.radiusBottom) : gp.radius;
        if (!(r > 0) || !(zyl || node.geometry.type === "SphereGeometry")) return;
        const M = new THREE.Matrix4().multiplyMatrices(inv, node.matrixWorld);
        if (zyl) M.multiply(new THREE.Matrix4().makeScale(1, gp.height / (2 * r), 1));
        const e = M.elements;
        const sx = Math.sqrt(e[0] * e[0] + e[1] * e[1] + e[2] * e[2]),
            sy = Math.sqrt(e[4] * e[4] + e[5] * e[5] + e[6] * e[6]),
            sz = Math.sqrt(e[8] * e[8] + e[9] * e[9] + e[10] * e[10]);
        const minHalb = r * Math.min(sx, sy, sz);
        // E7, der Satz der Vorlage: `userData.__haut` (der Knoten eines Tier-Raums, `__tierRaumLeib`) sagt, ob die Vorlage das
        // Primitiv in ihre Haut nahm — true trägt, false nie; die Schwelle urteilt nur ohne Satz (der Guss, die Vorlage selbst)
        const satz = node.userData.__haut;
        // die Zehe der Pfote (tetrapoda `pfoteGestalt`, fell2) bleibt ein eigenes Teil: im smin der Haut (Verrundung über ihrem Radius)
        // schmolzen vier Zehen zu einem Fladen
        if (node.userData.__zehe) return;
        if (satz === false || (satz !== true && minHalb < TIER_HAUT.minVox * vox)) return;
        const Mi = Float64Array.from(new THREE.Matrix4().copy(M).invert().elements);
        // DAS GESETZ JE SEGMENT (tetrapoda `userData.__quer`, die Schwere der Welt im Glied): die Naht eines Glied-Teils verrundet mit
        // Verrundung × seinem Quer-Faktor — der Querschnitt des Glieds trägt sein Gesetz samt Saum (an der Erde fehlt der Faktor)
        const quer = node.userData.__quer > 0 ? node.userData.__quer : 0,
            bl = quer ? blend * quer : blend;
        const ext = r * Math.max(sx, sy, sz) + bl + 2 * vox;
        sp.setFromMatrixPosition(M);
        const auf = Math.max(0, TIER_HAUT.minDicke * vox - minHalb);
        const prim = { node, r, Mi, c: [sp.x, sp.y, sp.z], ext: ext + auf, auf, halb: minHalb, j: gelenkVon(node) };
        if (quer) prim.blend = bl;
        if (node.userData.__gesichtFlaeche) prim.flaeche = __gesichtFlaecheVon(node, inv);
        prims.push(prim);
    });
    __kettenAus(prims, baum, blend, vox);
    prims.sort((a, b) => b.ext - a.ext);
    return prims;
}

// ── DIE KETTENRÖHRE (R2 ketten-haut; der Same: die Richter-Probe `kette.cjs` der zweiten Spike-Runde im Zweig `koordination`): Hals
// und Rute des Baus sind Ketten von Gliedern — gingen ihre Kugeln Glied für Glied ins smin, bliebe die Haut eine Funktion der
// DICHTE, nicht der Gestalt (smin(a, a) = a − blend/4: eine Kette gleicher Radien trug bei 4 … 16 Gliedern 0,53 … 1,35 r, die
// dichte bläht, die spärliche trägt Perlen). Eine Kette geht als EIN Primitiv ins Feld: die Röhre, die je Strecke zweier Glieder das
// Ellipsoid zwischen ihnen führt (ihre Rahmen Mi/r und Auflagen linear über den Fußpunkt) — harte Vereinigung in der Kette, das
// smin nur gegen den übrigen Leib. Eine Kette gleicher Radien IST dann die Röhre ihres Radius, gleich wie dicht.
// EIN GLIED ist eine Gruppe, deren einziges Mesh die Fell-Kugel des Primitivs ist (die Kette ist ein Gesetz des Tier-Baus; der Leib
// des Menschen folgt seiner eigenen Haut, MENSCH_GESTALT.leibHaut, und bleibt byte-gleich); das nächste Glied ist ihr Kind (die Rute: jedes
// Glied hängt am vorigen) oder ihr nächstes Geschwister (der Hals: die Glieder stehen nebeneinander am Rumpf). Je Kette trägt jedes
// Glied `kette` = { glieder (in Bau-Folge), c, ext (die Kugel um die Röhre), F (die Rahmen), R (die Halbachsen) }; das Feld liest
// die Kette am ersten Glied, die übrigen tragen ihr Gelenk (die Gewichte der Haut, der Re-Fit), nie ihre Kugel.
function __kettenAus(prims, baum, blend, vox) {
    const gliedVon = new Map();
    for (const p of prims) {
        const g = p.node.parent;
        if (!g || g === baum || g.isMesh || p.node.material.userData.__klasse !== "fell") continue;
        let n = 0;
        for (const c of g.children) if (c.isMesh) n++;
        if (n === 1) gliedVon.set(g, p);
    }
    const vor = (g) => {
        if (gliedVon.has(g.parent)) return g.parent;
        const sib = g.parent ? g.parent.children : [];
        const i = sib.indexOf(g);
        return i > 0 && gliedVon.has(sib[i - 1]) ? sib[i - 1] : null;
    };
    const nach = new Map();
    for (const g of gliedVon.keys()) {
        const v = vor(g);
        if (v) nach.set(v, nach.has(v) ? null : g); // eine Gabel endet die Kette
    }
    const ziel = new Set(nach.values());
    for (const g0 of gliedVon.keys()) {
        if (ziel.has(g0) || !nach.get(g0)) continue;
        const glieder = [];
        for (let g = g0; g; g = nach.get(g)) glieder.push(gliedVon.get(g));
        const lo = [1e9, 1e9, 1e9],
            hi = [-1e9, -1e9, -1e9];
        for (const p of glieder)
            for (let d = 0; d < 3; d++) {
                lo[d] = Math.min(lo[d], p.c[d]);
                hi[d] = Math.max(hi[d], p.c[d]);
            }
        const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
        let ext = 0;
        for (const p of glieder) ext = Math.max(ext, Math.hypot(p.c[0] - c[0], p.c[1] - c[1], p.c[2] - c[2]) + p.ext);
        const K = {
            glieder,
            c,
            ext,
            F: glieder.map((p) => Float64Array.from(p.Mi, (m, i) => ((i & 3) < 3 ? m / p.r : m))),
            R: glieder.map((p) => p.ext - blend - 2 * vox),
        };
        for (const p of glieder) p.kette = K;
    }
}
// Der Abstand zur Kettenröhre K (erste Ordnung wie `__tierAbstand`): je Strecke der Fußpunkt t ∈ [0, 1], dort der Rahmen
// (1 − t)·F_k + t·F_k+1 als Einheits-Kugel, die Auflage ebenso; das Minimum über die Strecken.
function __kettenRoehre(K, x, y, z) {
    const G = K.glieder;
    let best = Infinity;
    for (let k = 0; k < G.length - 1; k++) {
        const a = G[k].c,
            b = G[k + 1].c;
        const ux = b[0] - a[0],
            uy = b[1] - a[1],
            uz = b[2] - a[2];
        const L2 = ux * ux + uy * uy + uz * uz;
        let t = L2 > 0 ? ((x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz) / L2 : 0;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const fx = a[0] + t * ux - x,
            fy = a[1] + t * uy - y,
            fz = a[2] + t * uz - z;
        // die untere Schranke: weiter vom Fußpunkt als die größere Halbachse der Strecke um `best`
        if (Math.sqrt(fx * fx + fy * fy + fz * fz) - Math.max(K.R[k], K.R[k + 1]) >= best) continue;
        const A = K.F[k],
            B = K.F[k + 1],
            s = 1 - t;
        const m0 = s * A[0] + t * B[0],
            m1 = s * A[1] + t * B[1],
            m2 = s * A[2] + t * B[2],
            m4 = s * A[4] + t * B[4],
            m5 = s * A[5] + t * B[5],
            m6 = s * A[6] + t * B[6],
            m8 = s * A[8] + t * B[8],
            m9 = s * A[9] + t * B[9],
            m10 = s * A[10] + t * B[10];
        const qx = m0 * x + m4 * y + m8 * z + s * A[12] + t * B[12],
            qy = m1 * x + m5 * y + m9 * z + s * A[13] + t * B[13],
            qz = m2 * x + m6 * y + m10 * z + s * A[14] + t * B[14];
        const ql = Math.sqrt(qx * qx + qy * qy + qz * qz) || 1e-9;
        const ex = qx / ql,
            ey = qy / ql,
            ez = qz / ql;
        const gx = m0 * ex + m1 * ey + m2 * ez,
            gy = m4 * ex + m5 * ey + m6 * ez,
            gz = m8 * ex + m9 * ey + m10 * ez;
        const d = (ql - 1) / (Math.sqrt(gx * gx + gy * gy + gz * gz) || 1e-9) - (s * G[k].auf + t * G[k + 1].auf);
        if (d < best) best = d;
    }
    return best;
}

// DAS FELD AN EINEM PUNKT (trilinear; außerhalb des Rasters frei, der Deckel von `__tierFeld`): F = { f, nx, ny, nz, lo }
function __feldWert(F, vox, x, y, z) {
    const gx = (x - F.lo[0]) / vox,
        gy = (y - F.lo[1]) / vox,
        gz = (z - F.lo[2]) / vox;
    const i = Math.floor(gx),
        j = Math.floor(gy),
        k = Math.floor(gz);
    if (i < 0 || j < 0 || k < 0 || i >= F.nx - 1 || j >= F.ny - 1 || k >= F.nz - 1) return 8 * vox;
    const fx = gx - i,
        fy = gy - j,
        fz = gz - k;
    const at = (a, b, c) => F.f[a + F.nx * (b + F.ny * c)];
    const l = (a, b, t) => a + (b - a) * t;
    return l(
        l(l(at(i, j, k), at(i + 1, j, k), fx), l(at(i, j + 1, k), at(i + 1, j + 1, k), fx), fy),
        l(l(at(i, j, k + 1), at(i + 1, j, k + 1), fx), l(at(i, j + 1, k + 1), at(i + 1, j + 1, k + 1), fx), fy),
        fz
    );
}
// DIE VERDECKUNG EINES PUNKTS DER FLÄCHE aus ihrem Abstandsfeld (mensch.K4): entlang eines Strahls in `V.stufen` Schritten
// `V.schritt` der Anteil, um den das Feld hinter dem freien Abstand zurückbleibt (jede Stufe halb so schwer wie die vorige) —
// 1 frei, 0 ganz verdeckt; `V.staerke` skaliert. Zwei Strahlen, gemittelt: der Gradient (die Falte, die Mund-Linie, der Winkel
// des Auges) und der zum Himmel gekippte (`V.oben`: Gradient + oben × die Hoch-Achse) — was über der Fläche hängt, der
// Brauen-Bogen über der Höhle, die Nase über der Oberlippe, nimmt ihr das Licht von oben. JE KANAL (w4-mensch-gesicht,
// `V.kanal`): die Falte nimmt jedem Kanal seinen Anteil — die Haut streut Rot unter der Fläche in sie hinein —, der Überhang
// wirft Schatten und nimmt alle ganz; Rückgabe [R, G, B]
function __feldVerdeckung(F, vox, x, y, z, V) {
    const e = 0.5 * vox;
    let gx = __feldWert(F, vox, x + e, y, z) - __feldWert(F, vox, x - e, y, z),
        gy = __feldWert(F, vox, x, y + e, z) - __feldWert(F, vox, x, y - e, z),
        gz = __feldWert(F, vox, x, y, z + e) - __feldWert(F, vox, x, y, z - e);
    const L = Math.hypot(gx, gy, gz);
    if (!(L > 1e-12)) return [1, 1, 1];
    // das Feld der Ellipsoide wächst nicht mit 1 je Einheit: frei ist, was mit seinem Gradienten |∇f| wächst — entlang eines
    // Strahls um seinen Anteil c am Gradienten
    const g = L / (2 * e);
    gx /= L;
    gy /= L;
    gz /= L;
    const d0 = __feldWert(F, vox, x, y, z);
    const strahl = (rx, ry, rz) => {
        const c = rx * gx + ry * gy + rz * gz;
        if (!(c > 0.2)) return 0;
        let occ = 0,
            ws = 0;
        for (let s = 1, w = 0.5; s <= V.stufen; s++, w *= 0.5) {
            const h = s * V.schritt;
            const d = __feldWert(F, vox, x + rx * h, y + ry * h, z + rz * h) - d0;
            occ += w * Math.min(1, Math.max(0, (g * h * c - d) / (g * h * c)));
            ws += w;
        }
        return occ / ws;
    };
    const uL = Math.hypot(gx, gy + V.oben, gz);
    const oben = uL > 1e-6 ? strahl(gx / uL, (gy + V.oben) / uL, gz / uL) : 0;
    const falte = strahl(gx, gy, gz);
    return V.kanal.map((k) => Math.max(0, 1 - (V.staerke * (k * falte + oben)) / 2));
}

// Das glatte SDF-Feld der Primitive (polynomiales smin, Verrundung ~blend) auf einem Raster der Weite vox.
// Nur die Schale um die Fläche zählt (eine Nets-Zelle, die schneidet, hat Ecken ≤ √3·vox vom Nullniveau):
// Punkte, die schon TIEF innen liegen, kann kein weiteres smin mehr über Null heben, und ein Primitiv,
// dessen Abstand (untere Schranke |p−c| − R) um blend über dem Feld liegt, ändert nichts — beide
// überspringen die Abstands-Rechnung. Die Primitive werden __nichtGiessen (gegossen wird die Haut). rahmen = [[x0, x1], [y0, y1],
// [z0, z1]] (w21-leib-bau): das Raster deckt nur diesen Kasten (die zwei Raster der EINEN Haut, je ihr Teil des Leibs).
// Der Rahmen eines Felds: der Kasten um jedes Primitiv samt seiner Reichweite (der Mengen-Leib und der Leib-Raum lesen ihn).
function __primRahmen(prims) {
    const lo = [1e9, 1e9, 1e9],
        hi = [-1e9, -1e9, -1e9];
    for (const p of prims)
        for (let d = 0; d < 3; d++) {
            lo[d] = Math.min(lo[d], p.c[d] - p.ext);
            hi[d] = Math.max(hi[d], p.c[d] + p.ext);
        }
    return { lo, hi };
}
function __tierFeld(prims, vox, blend, anker, rahmen) {
    const { lo, hi } = __primRahmen(prims);
    if (rahmen)
        for (let d = 0; d < 3; d++) {
            lo[d] = Math.max(lo[d], rahmen[d][0]);
            hi[d] = Math.min(hi[d], rahmen[d][1]);
        }
    if (anker) for (let d = 0; d < 3; d++) lo[d] = Math.floor(lo[d] / vox) * vox;
    const nx = Math.ceil((hi[0] - lo[0]) / vox) + 2,
        ny = Math.ceil((hi[1] - lo[1]) / vox) + 2,
        nz = Math.ceil((hi[2] - lo[2]) / vox) + 2;
    const WEIT = 8 * vox;
    const TIEF = -3 * vox;
    const f = new Float32Array(nx * ny * nz).fill(WEIT);
    for (const p of prims) {
        // die Kette (`__kettenAus`) geht als EINE Röhre ins Feld, an ihrem ersten Glied; die übrigen Glieder gießen nichts
        const K = p.kette;
        if (K && K.glieder[0] !== p) {
            p.node.userData.__nichtGiessen = true;
            continue;
        }
        const bl = p.blend || blend; // die Verrundung des Primitivs (der fallende Stoff der Menge trägt seine eigene)
        const pc = K ? K.c : p.c,
            pext = K ? K.ext : p.ext;
        const R = pext - bl - 2 * vox;
        const cx = pc[0],
            cy = pc[1],
            cz = pc[2];
        const i0 = Math.max(0, Math.floor((cx - pext - lo[0]) / vox)),
            i1 = Math.min(nx - 1, Math.ceil((cx + pext - lo[0]) / vox)),
            j0 = Math.max(0, Math.floor((cy - pext - lo[1]) / vox)),
            j1 = Math.min(ny - 1, Math.ceil((cy + pext - lo[1]) / vox)),
            k0 = Math.max(0, Math.floor((cz - pext - lo[2]) / vox)),
            k1 = Math.min(nz - 1, Math.ceil((cz + pext - lo[2]) / vox));
        // Nur die KUGEL mit Radius ext (nicht der Würfel): jenseits davon erreicht das Primitiv die
        // Schale um das Nullniveau nie (b ≥ R + blend + 2·vox − R).
        const ext2 = pext * pext;
        for (let k = k0; k <= k1; k++) {
            const z = lo[2] + k * vox,
                ez = z - cz;
            for (let j = j0; j <= j1; j++) {
                const y = lo[1] + j * vox,
                    ey = y - cy;
                const rest = ext2 - ey * ey - ez * ez;
                if (rest <= 0) continue;
                const w = Math.sqrt(rest);
                const ia = Math.max(i0, Math.floor((cx - w - lo[0]) / vox)),
                    ib = Math.min(i1, Math.ceil((cx + w - lo[0]) / vox));
                const eyz = ey * ey + ez * ez;
                const row = nx * (j + ny * k);
                for (let i = ia; i <= ib; i++) {
                    const id = i + row;
                    const a = f[id];
                    if (a < TIEF) continue;
                    const x = lo[0] + i * vox,
                        ex = x - cx;
                    if (Math.sqrt(ex * ex + eyz) - R >= a + bl) continue;
                    const b = K ? __kettenRoehre(K, x, y, z) : __tierAbstand(p, x, y, z);
                    f[id] = __tierSmin(a, b, bl);
                }
            }
        }
        if (p.node) p.node.userData.__nichtGiessen = true; // gegossen wird die Haut, nicht die Kugel (die Röhre des Rocks hat keinen Knoten)
    }
    return { f, nx, ny, nz, lo, hi };
}
// Das polynomiale smin (IQ) zweier Abstände a, b mit der Verrundung bl — die Naht der Haut verrundet mit Radius ~bl. Das Feld der
// Haut (`__tierFeld`) und sein Punkt-Leser (`__tierFeldAn`) rechnen es hier, EINE Formel.
function __tierSmin(a, b, bl) {
    const dab = a > b ? a - b : b - a;
    if (dab >= bl) return b < a ? b : a;
    const h = (bl - dab) / bl;
    return (a < b ? a : b) - h * h * bl * 0.25;
}
// DER PUNKT DES FELDS: der Wert des glatten Felds der Primitive an (x, y, z), Primitiv für Primitiv in der Folge von `__tierFeld`
// (groß vor klein, die Kette an ihrem ersten Glied, dieselben Sprünge: jenseits der Kugel ext, die untere Schranke über dem Feld,
// das TIEFE Innere) — am Nullniveau derselbe Wert wie der Raster-Punkt des Felds, nur ohne Raster.
function __tierFeldAn(prims, vox, blend, x, y, z) {
    const TIEF = -3 * vox;
    let a = 8 * vox;
    for (const p of prims) {
        const K = p.kette;
        if (K && K.glieder[0] !== p) continue;
        if (a < TIEF) break;
        const bl = p.blend || blend;
        const pc = K ? K.c : p.c,
            pext = K ? K.ext : p.ext;
        const ex = x - pc[0],
            ey = y - pc[1],
            ez = z - pc[2];
        const d2 = ex * ex + ey * ey + ez * ez;
        if (d2 > pext * pext) continue;
        if (Math.sqrt(d2) - (pext - bl - 2 * vox) >= a + bl) continue;
        a = __tierSmin(a, K ? __kettenRoehre(K, x, y, z) : __tierAbstand(p, x, y, z), bl);
    }
    return a;
}
// DER LESER DES FELDS (die Tier-Hülle zeichnet ihr Feld, `__aufsFeld`): `__tierFeldAn` über ein Zell-Raster (Zelle 4·vox) — je Zelle
// die Primitive, deren Kugel ext sie berührt, in ihrer Folge: jedes andere spränge an jedem Punkt der Zelle über `d2 > ext²`. Derselbe
// Wert (am Netz des Wolfs gegen alle Primitive gemessen: Abweichung 0), ein Sechzehntel der Primitive je Lesung (8 statt 131).
function __tierFeldLeser(prims, vox, blend) {
    const { lo, hi } = __primRahmen(prims),
        C = 2 * vox;
    const cn = [0, 1, 2].map((d) => Math.max(1, Math.ceil((hi[d] - lo[d]) / C)));
    const zellen = new Array(cn[0] * cn[1] * cn[2]).fill(null);
    const zi = (x, d) => Math.min(cn[d] - 1, Math.max(0, Math.floor((x - lo[d]) / C)));
    // der Abstand² der Zelle (i, j, k) zum Punkt c, je Achse
    const ab = (c, i, d) => {
        const a = lo[d] + i * C,
            u = c < a ? a - c : c > a + C ? c - a - C : 0;
        return u * u;
    };
    for (const p of prims) {
        const K = p.kette;
        if (K && K.glieder[0] !== p) continue;
        const pc = K ? K.c : p.c,
            e = K ? K.ext : p.ext,
            e2 = e * e;
        for (let k = zi(pc[2] - e, 2); k <= zi(pc[2] + e, 2); k++) {
            const dk = ab(pc[2], k, 2);
            for (let j = zi(pc[1] - e, 1); j <= zi(pc[1] + e, 1); j++) {
                const djk = dk + ab(pc[1], j, 1);
                if (djk > e2) continue;
                for (let i = zi(pc[0] - e, 0); i <= zi(pc[0] + e, 0); i++) {
                    if (djk + ab(pc[0], i, 0) > e2) continue; // die Kugel ext berührt die Zelle nicht
                    const id = i + cn[0] * (j + cn[1] * k);
                    (zellen[id] || (zellen[id] = [])).push(p);
                }
            }
        }
    }
    const leer = [],
        iC = 1 / C,
        [c0, c1, c2] = cn,
        [l0, l1, l2] = lo;
    return (x, y, z) => {
        // die Zelle des Punkts, am Rand gehalten (jenseits des Rahmens liegt keine Kugel: das Feld ist dort 8·vox, wie ohne Raster)
        let i = ((x - l0) * iC) | 0,
            j = ((y - l1) * iC) | 0,
            k = ((z - l2) * iC) | 0;
        i = i < 0 ? 0 : i >= c0 ? c0 - 1 : i;
        j = j < 0 ? 0 : j >= c1 ? c1 - 1 : j;
        k = k < 0 ? 0 : k >= c2 ? c2 - 1 : k;
        return __tierFeldAn(zellen[i + c0 * (j + c1 * k)] || leer, vox, blend, x, y, z);
    };
}
// DER BEIN-QUERSCHNITT DES FELDS (leben.evolution.fremde-physik S1 als reine Funktion, DENKWEISE Satz 4: die Reihe, die das Wort
// der Sprosse verlangt — „50 Saaten je g“ —, läuft im Kern, nie durch den teuren Guss): der bauTier-Baum der Gattung unter den
// Dials ov (`__tierBaum`, derselbe Vorbau wie der Guss), seine Fell-Primitive wie die nahe Haut sie nimmt (`__tierPrims`, Raster
// TIER_HAUT.voxNah), und je Unterarm/Schienbein (flL→flP · frL→frP · hlC→hlP · hrC→hrP) das Feld IN der Ebene quer zur Glied-Achse
// durch ihre Mitte — derselbe Schnitt wie tetrapoda `beinQuerschnitt` an der Haut, nur am Feld, das die Haut zeichnet, statt an
// ihren Surface-Nets. Die Fläche: die Zelle der Achse und jede über eine Kante mit Innerem verbundene (Raster h = voxNah/5), je
// Zelle das Marching-Squares-Vieleck. Liefert { A (die Summe der vier; NaN, liegt die Achse eines Glieds außerhalb des Felds),
// beine, vox }. Der Guss kostet ≈ 10,5 s (Farben 4,7 · Hülle 2,6 · 3-D-Feld 2,5 · Fell 1,8), dieser Schnitt ≈ 0,2 s: der Bau des Baums und vier
// Ebenen. Er schneidet das GESETZ der Gestalt; die Haut zeichnet es (`__aufsFeld`: an der Erde Wolf 1,004, Bär 1,000 der Feld-Fläche).
function __tierBeinQuerFeld(kern, presetId, ov) {
    // der Baum der Grobstufe (lod 1): seine Kugeln tragen 8×6 statt 20×14 Segmente, ihre Fell-Primitive (Radius, Rahmen, Auflage,
    // Reichweite, Verrundung) sind Byte für Byte die der nahen Stufe — gemessen an allen sechs Gattungen unter 3 g, der Baum in
    // 53–126 statt 228–332 ms; `diag-tier-anatomie --fremde-physik` prüft es je Lauf
    const { P, B } = __tierBaum(kern, presetId, ov, 1);
    const root = B.teile.wolf;
    root.updateMatrixWorld(true);
    const H = (B.masse && B.masse.H) || P.size || 2.4;
    const vox = TIER_HAUT.voxNah * H,
        blend = TIER_HAUT.blend * H;
    const kopf = B.teile.headGroup || null;
    const unterKopf = (n) => {
        for (let c = n; c; c = c.parent) if (c === kopf) return true;
        return false;
    };
    const prims = __tierPrims(root, root, (n) => !unterKopf(n), vox, blend, () => "wolf");
    const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
    const v = new THREE.Vector3();
    const lage = (name) => {
        const n = B.teile[name];
        if (!n) return null;
        v.setFromMatrixPosition(n.matrixWorld).applyMatrix4(inv);
        return [v.x, v.y, v.z];
    };
    // das Raster der Ebene: h = vox/5 liegt an Wolf, Bär und Hirsch unter 0,3 · 1 · 3 g höchstens 0,4 % unter h = vox/40 (die Fläche
    // konvergiert: vox/10 0,1 %, vox/20 0,03 %) bei 210 statt 6 300 ms je Guss
    const h = vox / 5,
        MAXZ = 400000;
    const paare = [["flL", "flP"], ["frL", "frP"], ["hlC", "hlP"], ["hrC", "hrP"]];
    const beine = [];
    let A = 0;
    for (const [oben, unten] of paare) {
        const po = lage(oben),
            pu = lage(unten);
        if (!po || !pu) {
            A = NaN;
            break;
        }
        const ax = [pu[0] - po[0], pu[1] - po[1], pu[2] - po[2]],
            la = Math.hypot(ax[0], ax[1], ax[2]);
        const n = [ax[0] / la, ax[1] / la, ax[2] / la],
            c = [po[0] + 0.5 * ax[0], po[1] + 0.5 * ax[1], po[2] + 0.5 * ax[2]];
        const u0 = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
        let w = [n[1] * u0[2] - n[2] * u0[1], n[2] * u0[0] - n[0] * u0[2], n[0] * u0[1] - n[1] * u0[0]];
        const lw = Math.hypot(w[0], w[1], w[2]);
        w = [w[0] / lw, w[1] / lw, w[2] / lw];
        const u = [w[1] * n[2] - w[2] * n[1], w[2] * n[0] - w[0] * n[2], w[0] * n[1] - w[1] * n[0]];
        // nur die Primitive, deren Kugel ext die Ebene schneidet (in ihrer Folge): jedes andere springt an jedem Punkt der Ebene
        // über `d2 > ext²` — dieselben Werte, ein Zehntel der Arbeit
        const ebene = prims.filter((p) => {
            const K = p.kette,
                pc = K ? K.c : p.c;
            return Math.abs((pc[0] - c[0]) * n[0] + (pc[1] - c[1]) * n[1] + (pc[2] - c[2]) * n[2]) <= (K ? K.ext : p.ext);
        });
        const ecke = new Map();
        const fv = (i, j) => {
            const k = i * 131071 + j;
            let e = ecke.get(k);
            if (e === undefined) {
                const s = i * h,
                    t = j * h;
                e = __tierFeldAn(ebene, vox, blend, c[0] + s * u[0] + t * w[0], c[1] + s * u[1] + t * w[1], c[2] + s * u[2] + t * w[2]);
                ecke.set(k, e);
            }
            return e;
        };
        if (!(fv(0, 0) < 0)) {
            beine.push(NaN);
            A = NaN;
            continue;
        }
        // die Zellen der Achse: die vier um die Ecke (0, 0); eine Nachbar-Zelle zählt, trägt die gemeinsame Kante Inneres
        const zellen = new Set(),
            offen = [];
        const nimm = (i, j) => {
            const k = i * 131071 + j;
            if (!zellen.has(k)) zellen.add(k), offen.push(i, j);
        };
        nimm(0, 0), nimm(-1, 0), nimm(0, -1), nimm(-1, -1);
        let flaeche = 0;
        while (offen.length) {
            const j = offen.pop(),
                i = offen.pop();
            if (zellen.size > MAXZ) {
                flaeche = NaN;
                break;
            }
            const q = [fv(i, j), fv(i + 1, j), fv(i + 1, j + 1), fv(i, j + 1)],
                xy = [[0, 0], [1, 0], [1, 1], [0, 1]]; // prettier-ignore
            const poly = [];
            for (let k = 0; k < 4; k++) {
                const a = q[k],
                    b = q[(k + 1) & 3];
                if (a < 0) poly.push(xy[k]);
                if (a < 0 !== b < 0) {
                    const f = a / (a - b),
                        p = xy[k],
                        r = xy[(k + 1) & 3];
                    poly.push([p[0] + f * (r[0] - p[0]), p[1] + f * (r[1] - p[1])]);
                }
            }
            let a2 = 0;
            for (let k = 0; k < poly.length; k++) {
                const p = poly[k],
                    r = poly[(k + 1) % poly.length];
                a2 += p[0] * r[1] - r[0] * p[1];
            }
            flaeche += (Math.abs(a2) / 2) * h * h;
            if (q[0] < 0 || q[1] < 0) nimm(i, j - 1);
            if (q[1] < 0 || q[2] < 0) nimm(i + 1, j);
            if (q[2] < 0 || q[3] < 0) nimm(i, j + 1);
            if (q[3] < 0 || q[0] < 0) nimm(i - 1, j);
        }
        beine.push(flaeche);
        A += flaeche;
    }
    // der Baum war nur Gestalt: seine Kugeln und Stoffe gehen gleich wieder (in einer Seite hielte sie sonst die GPU-Seite fest)
    const stoffe = new Set();
    root.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) stoffe.add(o.material);
    });
    for (const m of stoffe) m.dispose();
    return { A, beine, vox };
}

// DIE KOPF-HÄUTE (V18.499): der Kopf nah war eine Kugel-Traube (Schädel, Schnauzen-Stücke, Wangen,
// Brauen). Kopf und Kiefer werden je EINE starre Haut an ihrem Gelenk — derselbe SDF-Guss auf einem
// feineren Raster (das Gesicht ist klein); starr heißt kein Skinning: der Kiefer öffnet (Gähnen, Schnüffeln).
// Ohren und Lider bleiben eigene Gelenke mit ihren Primitiven; Augen, Nase, Zähne sind keine Fell-Klasse.
function __tierKopfHaeute(hk, B, H, matFuer, kern, P) {
    const vox = TIER_HAUT.voxKopf * H,
        blend = TIER_HAUT.blendKopf * H;
    const t = B.teile;
    const eigen = [t.jawGroup, t.earL, t.earR, t.lidTL, t.lidTR].filter(Boolean);
    const unterEinem = (n, liste) => {
        for (let c = n; c; c = c.parent) if (liste.includes(c)) return true;
        return false;
    };
    const ohneLider = [t.lidTL, t.lidTR, t.earL, t.earR].filter(Boolean);
    const koepfe = [];
    for (const [g, nimm] of [
        [t.headGroup, (n) => !unterEinem(n, eigen)],
        [t.jawGroup, (n) => !unterEinem(n, ohneLider)],
    ]) {
        if (!g) continue;
        const prims = __tierPrims(g, g, nimm, vox, blend, () => null);
        if (prims.length < 2) continue;
        const F = __tierFeld(prims, vox, blend);
        const leser = __tierFeldLeser(prims, vox, blend);
        const geo = __huelleAusFeld(hk, F.f, F.nx, F.ny, F.nz, F.lo, vox, 0, 0, null, null, 0, undefined, leser);
        if (!geo) throw new Error("TIER-HAUT: die Kopf-Haut lieferte keine Fläche");
        // Das Fell-Muster im Gesicht (Fang, Wangen, Stirn) — im Wurzel-Raum der Ruhe-Pose gelesen.
        const zuWurzel = new THREE.Matrix4().copy(t.wolf.matrixWorld).invert().multiply(g.matrixWorld);
        const name = g === t.jawGroup ? "jawGroup" : "headGroup";
        geo.setAttribute("color", new THREE.BufferAttribute(__tierMusterFarben(kern, P, B.masse, geo.attributes.position, () => [[name, 1]], zuWurzel), 3));
        g.add(new THREE.Mesh(geo, matFuer("fell"))); // Gelenk-lokal gebacken (Identität)
        koepfe.push({ g, name, F, vox, leser, zuWurzel, haut: g.children[g.children.length - 1] });
    }
    return koepfe;
}

// ── DAS SCHALEN-FELL (V18.497): N versetzte Schalen über einer gröberen Haut aus DEMSELBEN Feld (jeder
// zweite Rasterpunkt — keine neue Füllung), gleich geskinnt: LBS biegt jede Schale samt Legerichtung mit.
// DIE DECKUNG FOLGT DER HAUT (Integration W5-Körper): jedes Gelenk trägt seine Strähnen (die Zeilen seines Teils,
// an der Wurzel dazu der Deck-Mantel, am Schweif-Segment das Schweif-Gesetz) über seine ECHTE Haut-Fläche — das
// Lab-Gesetz des Deck-Mantels (N Strähnen über der Führungs-Fläche, placeFurOnMesh), je Haut-Punkt über seine
// Bone-Gewichte gemischt. Vorher entschied der Ellipsoid-Abstand jeder Zeile (e ≈ 1 ± reich) über die DECKUNG,
// und die Zeilen trugen feste Radien: nach der Anatomie-Welle (Rumpf-Profil, Glieder × Dicke der Art, Hals × 1,7)
// lagen 28 % des Bär-Rumpfs, 87 % seiner Läufe und 34 % des Hirsch-Halses kahl (innerste Schale, Dichte unter
// 5 % des Medians — gate:tier-anatomie, Kahl-Linse). Die Zeilen tragen nur noch den LOOK am Ort: Länge und
// Legerichtung mischen die Zeilen des eigenen Gelenks, gewichtet mit Strähnen-Dichte × Nähe 1 / (1 + ((e − 1) /
// reich)²) — nie null, die nächste Zeile führt. Die Schale s liegt bei (s+1)/N der Länge, zur Spitze hin mit der
// Legerichtung gekämmt (Lean ∝ t²). Attribute: aSchale (t = 0..1 innen → außen · lokale Dichte relativ zum
// Median · Haar-Zellen je Einheit = √Median — das Raster der Lab-Strähnen) · aWurzel (der Bind-Punkt
// der Haar-Wurzel — die Haar-Maske liest ihn, damit jedes Haar EINE Säule über alle Schalen bleibt) ·
// color (der gemischte Ton, linear). Das Welt-Material (Klasse fellSchale) maskiert und schattiert.
// DIE KOPF-SCHALEN (K28): der Kopf trägt sein Fell wie der Rumpf — Schalen über SEINER Haut. Die starren Kopf-Häute
// (Kopf und Kiefer) liegen außerhalb des Leib-Felds; ihre Schalen-Basis ist jeder basisVox-te Punkt DESSELBEN Felds wie
// die Kopf-Haut (wie am Rumpf), gebunden mit Gewicht 1 an ihr Gelenk (es tritt hinten an die Bone-Ordnung). Den LOOK
// trägt die Kopf-Zeile des Gesetzes (headGroup: Länge, nach hinten gelegt; mehrere Zeilen nach Strähnen-Zahl gemischt),
// in der Skala des Kopfs; das Raster und die Dicke sind die des Rumpfs (Haar-Zellen √Median, die Locke aus der Dichte
// der Wurzel, an der der Kopf hängt — die 30 Strähnen der Zeile sind die Streu-Zahl der Lab-Kappe, die Deckung ist
// Leser-Sache, fellStreu); der Ton ist das Muster der Kopf-Haut am selben Punkt (EIN Ton-Gesetz). Die Kopf-Fell-Länge
// ist ein Drittel des Deckhaars (0,03 gegen 0,09): vier Schalen-Höhen halten etwa den Abstand des Rumpfs. Vorher stand der
// Kopf glatt (die Zeile benannt, nicht gegossen), dann als 19 Karten der Lab-Kappe, die im Armlängen-Bild nicht lasen.
var TIER_FELL = Object.freeze({
    schalen: 6,
    kopfSchalen: 4, // gegossen 3 (die äußerste fällt wie am Rumpf)
    basisVox: 2, // Schalen-Basis = jeder basisVox-te Rasterpunkt der Haut
    clr: 0.5, // × vox: die Basis liegt knapp über der Haut
    reich: 0.6, // die Nähe der Look-Mischung in Ellipsoid-Einheiten um e = 1 (1 / (1 + ((e − 1) / reich)²))
    kamm: 0.6, // Lean zur Spitze (× Länge)
    // DAS ANLIEGENDE HAAR FOLGT DER HAUT (gtx-reh-gestalt-3): die Basis rastert mit basisVox × vox und rückt ihre Ecke mit EINEM
    // Newton-Schritt entlang des RASTER-Gradienten (≤ ½ Zelle) — am schlanken Lauf des Huftiers (Röhre 0,03 W, kaum eine Zelle)
    // verliert das Raster das Glied, die Ecken schwebten bis 0,8 Zelle über der Haut (Wolf 0,25 ± 0,4): das kurze Haar darauf
    // stand als Stiefel über Fessel und Huf. Die Zeilen mit `anliegend` (der Lauf des Huftiers, fellStreu) tragen ihre Ecke auf
    // das Feld ohne Raster: Newton entlang SEINES Gradienten bis auf clr (je Schritt ≤ ½ Zelle, höchstens `newton` Schritte),
    // gewichtet mit dem Anteil der anliegenden Zeilen am Look der Ecke — die Normale ist der Gradient. Ohne anliegende Zeile
    // (Wolf, Fuchs, Bär) Bit für Bit wie zuvor. Das Ziel ist die HAUT, nicht clr (tetrapoda2): bis auf clr stand jede Ecke des Kitz-Laufs
    // 4,0 mm über der Haut (Fessel 4,07 · Röhre 3,98 · Karpus 4,00, Studio-Lesung), auf der Basis-Zelle 16 mm am 24 mm tiefen Lauf —
    // die Sehnen der Zelle hingen 3 mm durch (facettierte Flecken), ihre Ecken am Gelenk standen als Manschette über Fessel und Karpus.
    newton: 6,
    // die Schalen der Zone (tetrapoda `fellZone`, der Lauf; fell1): das kurze Haar trägt zwei Höhen auf der Haut — s = 1 (t = ⅓, die
    // Wolle deckt bis 0,34) und s = 3 (t = ⅔, die Locke endet bei 55–100 %); die Dreiecke der Haut sind viermal so dicht wie die grobe
    // Basis, zwei statt fünf Höhen halten den Stapel im Budget der Zeile
    zoneSchalen: Object.freeze([1, 3]),
});
// DIE BASIS DER ZONE (fell1): die grobe Basis `grob` (basisVox) ohne die Dreiecke, deren Ecken alle zur Zone gehören, dahinter die
// Dreiecke der Haut `haut` (Raster vox), von denen eine Ecke zur Zone gehört — nur ihre Ecken, angehängt hinter alle Ecken der groben
// Basis (Vc: der Median des Rasters liest nur sie). anteil(skinIndex, skinWeight, i) = der Anteil der Zone an der Ecke i.
// Ohne Haut oder ohne Ecke der Zone bleibt die grobe Basis, Bit für Bit.
function __fellZonenBasis(grob, haut, anteil) {
    const gI = grob.attributes.skinIndex.array,
        gW = grob.attributes.skinWeight.array,
        gX = grob.index.array,
        Vc = grob.attributes.position.count;
    const unberuehrt = { geo: grob, Vc, nGrob: gX.length };
    if (!haut) return unberuehrt;
    const aI = haut.attributes.skinIndex.array,
        aW = haut.attributes.skinWeight.array,
        aX = haut.index.array,
        aP = haut.attributes.position.array,
        aN = haut.attributes.normal.array;
    const halb = 0.5;
    const gA = new Float32Array(Vc);
    for (let i = 0; i < Vc; i++) gA[i] = anteil(gI, gW, i);
    const hA = new Float32Array(haut.attributes.position.count);
    for (let i = 0; i < hA.length; i++) hA[i] = anteil(aI, aW, i);
    const keepG = [],
        keepH = [];
    for (let q = 0; q < gX.length; q += 3) if (Math.min(gA[gX[q]], gA[gX[q + 1]], gA[gX[q + 2]]) < halb) keepG.push(gX[q], gX[q + 1], gX[q + 2]);
    for (let q = 0; q < aX.length; q += 3) if (Math.max(hA[aX[q]], hA[aX[q + 1]], hA[aX[q + 2]]) >= halb) keepH.push(aX[q], aX[q + 1], aX[q + 2]);
    if (!keepH.length) return unberuehrt;
    const neu = new Map(); // Ecke der Haut → Ecke der Basis
    for (const v of keepH) if (!neu.has(v)) neu.set(v, Vc + neu.size);
    const V = Vc + neu.size;
    const P = new Float32Array(V * 3),
        Nn = new Float32Array(V * 3),
        SI = new gI.constructor(V * 4),
        SW = new gW.constructor(V * 4);
    P.set(grob.attributes.position.array);
    Nn.set(grob.attributes.normal.array);
    SI.set(gI);
    SW.set(gW);
    for (const [v, z] of neu) {
        for (let k = 0; k < 3; k++) {
            P[z * 3 + k] = aP[v * 3 + k];
            Nn[z * 3 + k] = aN[v * 3 + k];
        }
        for (let k = 0; k < 4; k++) {
            SI[z * 4 + k] = aI[v * 4 + k];
            SW[z * 4 + k] = aW[v * 4 + k];
        }
    }
    const X = new Uint32Array(keepG.length + keepH.length);
    X.set(keepG);
    for (let q = 0; q < keepH.length; q++) X[keepG.length + q] = neu.get(keepH[q]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(P, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(Nn, 3));
    geo.setAttribute("skinIndex", new THREE.BufferAttribute(SI, 4));
    geo.setAttribute("skinWeight", new THREE.BufferAttribute(SW, 4));
    geo.setIndex(new THREE.BufferAttribute(X, 1));
    return { geo, Vc, nGrob: keepG.length };
}
// die Ecke i der Basis auf das Feld ohne Raster (TIER_FELL.newton): Newton entlang des Feld-Gradienten bis auf clr, je Schritt
// ≤ ½ Zelle; Lage und Normale rücken um den Anteil a der anliegenden Zeilen
function __fellAnliegend(pa, na, i, a, leser, clr, zelle) {
    const h = zelle / 8,
        x0 = pa.getX(i),
        y0 = pa.getY(i),
        z0 = pa.getZ(i);
    let x = x0,
        y = y0,
        z = z0,
        gx = 0,
        gy = 0,
        gz = 0,
        gl = 0;
    for (let it = 0; it <= TIER_FELL.newton; it++) {
        gx = (leser(x + h, y, z) - leser(x - h, y, z)) / (2 * h);
        gy = (leser(x, y + h, z) - leser(x, y - h, z)) / (2 * h);
        gz = (leser(x, y, z + h) - leser(x, y, z - h)) / (2 * h);
        gl = Math.sqrt(gx * gx + gy * gy + gz * gz);
        if (!(gl > 1e-9) || it === TIER_FELL.newton) break;
        const lim = (0.5 * zelle) / gl,
            t = Math.max(-lim, Math.min(lim, (leser(x, y, z) - clr) / (gl * gl)));
        x -= t * gx;
        y -= t * gy;
        z -= t * gz;
    }
    if (!(gl > 1e-9)) return;
    pa.setXYZ(i, x0 + a * (x - x0), y0 + a * (y - y0), z0 + a * (z - z0));
    const nx = na.getX(i) * (1 - a) + (a * gx) / gl,
        ny = na.getY(i) * (1 - a) + (a * gy) / gl,
        nz = na.getZ(i) * (1 - a) + (a * gz) / gl,
        nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    na.setXYZ(i, nx / nl, ny / nl, nz / nl);
}
function __tierFellSchalen(hk, f, nx, ny, nz, lo, vox, zentren, skinJoints, eW2, kandidaten, fell, B, root, nodeName, koepfe, leser, haut) {
    const s = TIER_FELL.basisVox;
    const nx2 = Math.floor((nx - 1) / s) + 1,
        ny2 = Math.floor((ny - 1) / s) + 1,
        nz2 = Math.floor((nz - 1) / s) + 1;
    const f2 = new Float32Array(nx2 * ny2 * nz2);
    for (let k = 0; k < nz2; k++)
        for (let j = 0; j < ny2; j++)
            for (let i = 0; i < nx2; i++) f2[i + nx2 * (j + ny2 * k)] = f[i * s + nx * (j * s + ny * k * s)];
    const grob = __huelleAusFeld(
        hk,
        f2,
        nx2,
        ny2,
        nz2,
        lo,
        vox * s,
        0,
        TIER_FELL.clr * vox,
        zentren,
        skinJoints,
        eW2,
        kandidaten,
        leser // die Basis zeichnet dasselbe Feld wie die Haut (`__aufsFeld`), clr liegt darüber
    );
    if (!grob) throw new Error("FELL: die Schalen-Basis lieferte keine Fläche");
    // Die Zeilen in den Root-Raum (Ellipsoid-Inverse + Legerichtung), jede an IHREM Gelenk (der Knoten oder sein
    // nächster animierter Ahn — die Wurzel trägt Rumpf und Hals).
    root.updateMatrixWorld(true);
    const invRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
    const NJ = skinJoints.length;
    const jIdx = new Map(skinJoints.map((nm, k) => [nm, k]));
    const gelenkIdx = (node) => {
        for (let c = node; c; c = c.parent) if (nodeName.has(c)) return jIdx.has(nodeName.get(c)) ? jIdx.get(nodeName.get(c)) : -1;
        return -1;
    };
    const jWurzel = gelenkIdx(root);
    if (jWurzel < 0) throw new Error("FELL: die Wurzel trägt keine Leib-Haut");
    // Der Hals ist ein Gelenk (Posen-Gesetz H1, neckRoot), sein Fell bleibt das der Wurzel: Mantel, Zeilen und Fläche des Halses
    // zählen zur Wurzel (ohne das stand der Hals kahl — gate:tier-anatomie `kahl sonst` 0,60–0,88).
    const jHals = jIdx.has("neckRoot") ? jIdx.get("neckRoot") : -1;
    const fellJ = (j) => (j === jHals ? jWurzel : j);
    const straehnen = new Float64Array(NJ);
    const zeilenJe = Array.from({ length: NJ }, () => []);
    // DIE ZONE (tetrapoda `fellZone`, fell1): ein Gelenk, dessen Zeilen eine Zone tragen (der Lauf), hat die Dichte `dicht` × der
    // Median des Rasters — nie die Lab-Strähnen je Fläche (am Lauf ein Zehntel bis ein Viertel: die Locke verschwand) — und ein
    // Raster, das der Länge folgt (Haar-Zellen ÷ `lang`: das kurze Haar trägt feine Locken); null = keine Zone
    const zoneJe = new Array(NJ).fill(null);
    const zeile = (node, c, r, sc, d, n, l, an, zo) => {
        if (!(n > 0) || !(l > 0)) return;
        const j = fellJ(gelenkIdx(node));
        if (j < 0) throw new Error("FELL: die Zeile " + (nodeName.get(node) || node.name || "?") + " liegt auf keiner Haut");
        if (zo) {
            if (!(zo.dicht > 0) || !(zo.lang > 0) || (zoneJe[j] && (zoneJe[j].dicht !== zo.dicht || zoneJe[j].lang !== zo.lang)))
                throw new Error("FELL: die Zone der Zeile " + (nodeName.get(node) || "?") + " trägt nicht EINE Länge und Dichte");
            zoneJe[j] = zo;
        }
        const M = new THREE.Matrix4().multiplyMatrices(invRoot, node.matrixWorld);
        const dw = new THREE.Vector3(d[0], d[1], d[2]).transformDirection(M);
        const rx = r * sc[0],
            ry = r * sc[1],
            rz = r * sc[2];
        straehnen[j] += n;
        zeilenJe[j].push({
            Mi: Float64Array.from(new THREE.Matrix4().copy(M).invert().elements),
            c,
            rx,
            ry,
            rz,
            dw,
            dichte: n / (rx * ry + ry * rz + rx * rz),
            l,
            an: an ? 1 : 0,
        });
    };
    // Der Deck-Mantel (Unterwolle · Grannen · helle Spitzen) liegt gleichmäßig auf der Haut der Wurzel.
    const mantel = [];
    const kopf = B.teile.headGroup;
    const kopfZeilen = []; // die Zeilen des starren Kopfs: der Look seiner Schalen (oben)
    for (const row of fell.rows) {
        if (row.art === "deck") {
            const dw = new THREE.Vector3(row.d[0], row.d[1], row.d[2]).normalize();
            for (const [n, l] of [
                [row.uDens, row.underL],
                [row.gDens, row.guardL],
                [row.gDens * row.hellQuote, 0.06 * fell.kl],
            ])
                if (n > 0 && l > 0) {
                    mantel.push({ n, l, dw });
                    straehnen[jWurzel] += n;
                }
            continue;
        }
        const node = B.teile[row.teil];
        if (!node) throw new Error("FELL: die Zeile " + row.teil + " hat keinen Teil im Bau");
        const l = row.l + ((row.lj != null ? row.lj : 0.015) / 2) * fell.kl;
        if (node === kopf) {
            if (row.n > 0 && l > 0) kopfZeilen.push({ n: row.n, l, d: row.d });
            continue;
        }
        zeile(node, row.c, row.r, row.sc, row.d, row.n, l, row.anliegend, row.zone);
    }
    // Das Schweif-Gesetz des Ofens (Lab-Streu je Segment: (28 − 2i)·9 Strähnen, Länge 0.047 − 0.003·i im
    // Mittel, nach hinten gekämmt) — dieselben Zahlen wie die gefallenen Schweif-Strähnen.
    // Die Segment-Mitte ist die Lage des Segment-Leibs (die Art bestimmt seine Länge), die Haar-Länge die der Art.
    for (const sw of fell.schweif) {
        const leib = sw.node.children[0];
        zeile(sw.node, [0, 0, leib.position.z], sw.segR, [0.95, 1.18, 1.18], [0, -0.12, -0.92], (28 - 2 * sw.i) * 9, (0.047 - 0.003 * sw.i) * fell.ks);
    }
    // Die Haut-Fläche je Gelenk (jedes Dreieck verteilt seine Fläche über die Bone-Gewichte seiner Ecken) und die
    // Strähnen je Fläche des Gelenks — die Einheit des Lab-Mantels (placeFurOnMesh: N Strähnen über der Fläche); sie
    // trägt das Haar-Raster. Die Look-Mischung wiegt Mantel und Zeilen in der Einheit der Zeilen-Dichte
    // n / (rx·ry + ry·rz + rz·rx) = 4π/3 · n / Fläche. Gemessen an der groben Basis (die Zone ändert die Fläche nicht).
    const flaeche = new Float64Array(NJ);
    {
        const hI = grob.attributes.skinIndex.array,
            hW = grob.attributes.skinWeight.array,
            hX = grob.index.array,
            P0 = grob.attributes.position.array;
        for (let q = 0; q < hX.length; q += 3) {
            const a = hX[q] * 3,
                b = hX[q + 1] * 3,
                c = hX[q + 2] * 3;
            const ux = P0[b] - P0[a],
                uy = P0[b + 1] - P0[a + 1],
                uz = P0[b + 2] - P0[a + 2];
            const vx = P0[c] - P0[a],
                vy = P0[c + 1] - P0[a + 1],
                vz = P0[c + 2] - P0[a + 2];
            const drittel = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 6;
            for (const v of [hX[q], hX[q + 1], hX[q + 2]])
                for (let k = 0; k < 4; k++) flaeche[fellJ(hI[v * 4 + k])] += drittel * hW[v * 4 + k];
        }
    }
    const dichteJe = Float64Array.from(straehnen, (n, j) => (flaeche[j] > 0 ? n / flaeche[j] : 0));
    for (const m of mantel) m.dichte = ((4 * Math.PI) / 3) * (m.n / flaeche[jWurzel]);
    // DIE BASIS DER ZONE (fell1): das kurze Haar des Laufs liegt auf der HAUT selbst (`haut`, die Fläche im Raster vox) — die grobe
    // Basis (basisVox × vox) fasst den schlanken Lauf mit vier bis fünf Ecken im Umfang, ihre Sehnen lagen bis 7 mm unter der runden
    // Haut, und die Haut stach in Streifen durch das Haar (Lauf-Haar 3,7 mm, die innerste Schale 0,6 mm). Die Dreiecke der Haut tragen,
    // wo eine Ecke zur Zone gehört, die groben, wo eine Ecke außerhalb liegt (am Ellbogen überlappen sie, keine Fuge) — und nur die
    // Schalen `zoneSchalen` (das kurze Haar braucht zwei Höhen: Wolle und Locke). Median und Fläche bleiben die der groben Basis.
    const zb = __fellZonenBasis(grob, haut, (I, Wt, i) => {
        let a = 0;
        for (let k = 0; k < 4; k++) if (zoneJe[fellJ(I[i * 4 + k])]) a += Wt[i * 4 + k];
        return a;
    });
    const basis = zb.geo,
        Vc = zb.Vc,
        nGrob = zb.nGrob;
    const pa = basis.attributes.position,
        na = basis.attributes.normal,
        Vs = pa.count;
    const hI = basis.attributes.skinIndex.array,
        hW = basis.attributes.skinWeight.array,
        hX = basis.index.array;
    const len = new Float32Array(Vs),
        dichte = new Float32Array(Vs),
        frei = new Float32Array(Vs), // die Dichte der Gelenke ohne Zone (Lab-Strähnen je Fläche)
        zone = new Float32Array(Vs), // Σ Gewicht × `dicht` der Gelenke mit Zone (× der Median, unten)
        fein = new Float32Array(Vs).fill(1), // Σ Gewicht × `lang` (ohne Zone 1): das Raster der Ecke ist Haar-Zellen ÷ fein
        zonenAnteil = new Float32Array(Vs), // Σ Gewicht der Gelenke mit Zone: das kurze Haar des Laufs trägt kein Band (fell3)
        kamm = new Float32Array(Vs * 3),
        ton = new Float32Array(Vs * 3);
    const reich = TIER_FELL.reich;
    for (let i = 0; i < Vs; i++) {
        const x = pa.getX(i),
            y = pa.getY(i),
            z = pa.getZ(i);
        let D = 0,
            W = 0,
            L = 0,
            A = 0,
            dx = 0,
            dy = 0,
            dz = 0;
        for (let k = 0; k < 4; k++) {
            const wj = hW[i * 4 + k];
            if (!(wj > 0)) continue;
            const j = fellJ(hI[i * 4 + k]);
            D += wj * dichteJe[j];
            if (zoneJe[j]) {
                zonenAnteil[i] += wj;
                zone[i] += wj * zoneJe[j].dicht;
                fein[i] -= wj * (1 - zoneJe[j].lang);
            } else frei[i] += wj * dichteJe[j];
            if (j === jWurzel)
                for (const m of mantel) {
                    const w = wj * m.dichte;
                    W += w;
                    L += w * m.l;
                    dx += w * m.dw.x;
                    dy += w * m.dw.y;
                    dz += w * m.dw.z;
                }
            for (const zl of zeilenJe[j]) {
                const m = zl.Mi;
                const qx = (m[0] * x + m[4] * y + m[8] * z + m[12] - zl.c[0]) / zl.rx,
                    qy = (m[1] * x + m[5] * y + m[9] * z + m[13] - zl.c[1]) / zl.ry,
                    qz = (m[2] * x + m[6] * y + m[10] * z + m[14] - zl.c[2]) / zl.rz;
                const q = (Math.sqrt(qx * qx + qy * qy + qz * qz) - 1) / reich;
                const w = (wj * zl.dichte) / (1 + q * q);
                W += w;
                L += w * zl.l;
                A += w * zl.an;
                dx += w * zl.dw.x;
                dy += w * zl.dw.y;
                dz += w * zl.dw.z;
            }
        }
        dichte[i] = D;
        if (W > 0) {
            len[i] = L / W;
            // die anliegende Ecke liegt AUF der Haut (Feld-Niveau 0, wie die Haut gezeichnet ist), der Anteil a rückt clr gegen 0;
            // die Ecke der Zone (i ≥ Vc) IST eine Ecke der Haut
            if (A > 0 && i < Vc) __fellAnliegend(pa, na, i, A / W, leser, TIER_FELL.clr * vox * (1 - A / W), vox * s);
            // Legerichtung tangential (der Anteil entlang der Normale ist die Länge selbst).
            const nx0 = na.getX(i),
                ny0 = na.getY(i),
                nz0 = na.getZ(i);
            const dn = (dx * nx0 + dy * ny0 + dz * nz0) / W;
            const tx = dx / W - dn * nx0,
                ty = dy / W - dn * ny0,
                tz = dz / W - dn * nz0;
            const tl = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1;
            kamm[i * 3] = tx / tl;
            kamm[i * 3 + 1] = ty / tl;
            kamm[i * 3 + 2] = tz / tl;
        }
    }
    // Der Ton der Schalen ist das FELL-MUSTER am Haut-Punkt (Welle 5; vorher die Zeilen-Töne B/D/L der Ernährung) —
    // die Schale und die Haut darunter tragen dieselbe Farbe.
    ton.set(__tierMusterFarben(fell.kern, fell.P, B.masse, pa, __tierHautGelenke(basis, skinJoints), null));
    // die Lage des Kleids an der Wurzel (das Kitz; die Kopf-Schalen tragen keins)
    const kleid = __tierKleidLagen(fell.kern, fell.P, B.masse, pa, __tierHautGelenke(basis, skinJoints), null);
    // DAS BAND DES HAARS (tetrapoda `fellSchalenTon`, fell3): jede Schale über der Wolle trägt das Agouti-Band der Art am Ton des
    // Musters (blasser Grund, das Band im Ton, die dunkle Spitze), die Wolle den Ton selbst — der Stoff zeigt die Klumpen, wo das Bild
    // sie auflöst, und fern die Wolle. Die Stärke: die der Art (`fell.band`), am Lauf (die Zone) keine.
    const bandArt = fell.kern.artGestalt(fell.P).fell.band;
    if (!(bandArt >= 0 && bandArt <= 1)) throw new Error("FELL: die Art trägt keine Stärke des Bands (fell.band " + bandArt + ")");
    const tonSchale = (i, t) => fell.kern.fellSchalenTon([ton[i * 3], ton[i * 3 + 1], ton[i * 3 + 2]], t, bandArt * (1 - Math.min(1, zonenAnteil[i])));
    // Das Haar-Raster folgt der Gesetz-Dichte: Zellen je Einheit = √(Median Strähnen je Fläche) — der
    // Abstand der Lab-Strähnen (Wolf ~0.012); die lokale Dichte (relativ zum Median) skaliert die Locke.
    const belegt = Array.from(dichte.subarray(0, Vc)) // die grobe Basis (die Ecken der Zone sind ihr hinten angehängt)
        .filter((w) => w > 0)
        .sort((a, b) => a - b);
    const median = belegt.length ? belegt[belegt.length >> 1] : 1;
    const zellen = Math.sqrt(median);
    // die Zone (oben): ihr Anteil an der Ecke trägt `dicht` × den Median, der Rest die Lab-Strähnen je Fläche — ohne Zone Bit für Bit wie zuvor
    for (let i = 0; i < Vs; i++) if (zone[i] > 0) dichte[i] = frei[i] + zone[i] * median;
    // Die Lagen der Kopf-Schalen: je starre Kopf-Haut ihre Basis (jeder basisVox-te Punkt ihres Felds, knapp über der
    // Haut) im Root-Raum, ihr Ton (das Muster der Kopf-Haut), ihr Gelenk; Länge und Legerichtung aus den Kopf-Zeilen.
    const kopfLagen = [];
    if (kopfZeilen.length) {
        if (!koepfe || !koepfe.length) throw new Error("FELL: die Kopf-Zeile hat keine Kopf-Haut");
        const nK = kopfZeilen.reduce((a, z) => a + z.n, 0);
        const lK = kopfZeilen.reduce((a, z) => a + z.n * z.l, 0) / nK;
        const dK = kopfZeilen.reduce((a, z) => a.add(new THREE.Vector3(z.d[0], z.d[1], z.d[2]).multiplyScalar(z.n)), new THREE.Vector3());
        // Die Teile auf der Kopf-Haut: jedes gezeichnete Mesh unter dem Kopf außer den Kopf-Häuten (Auge, Lid, Nase, Lefze,
        // Zahn, Ohr) — ihre Ecken im Root-Raum. Das Fell weicht ihnen: die Länge an einer Wurzel ist höchstens ihr Abstand
        // zum nächsten Teil, die Dichte schwindet mit (der Fang und der Augen-Ring tragen kurzes, lichtes Fell, nie ein Fell
        // über dem Auge).
        const haeute = new Set(koepfe.map((kp) => kp.haut));
        const teile = [];
        const v3 = new THREE.Vector3();
        kopf.updateMatrixWorld(true);
        kopf.traverse((m) => {
            if (!m.isMesh || haeute.has(m) || m.userData.__nichtGiessen) return;
            const Mm = new THREE.Matrix4().multiplyMatrices(invRoot, m.matrixWorld);
            const pm = m.geometry.attributes.position;
            for (let i = 0; i < pm.count; i++) {
                v3.fromBufferAttribute(pm, i).applyMatrix4(Mm);
                teile.push(v3.x, v3.y, v3.z);
            }
        });
        if (!teile.length) throw new Error("FELL: der Kopf trägt kein Teil auf seiner Haut");
        for (const kp of koepfe) {
            const F = kp.F,
                sK = TIER_FELL.basisVox;
            const kx = Math.floor((F.nx - 1) / sK) + 1,
                ky = Math.floor((F.ny - 1) / sK) + 1,
                kz = Math.floor((F.nz - 1) / sK) + 1;
            const fK = new Float32Array(kx * ky * kz);
            for (let k = 0; k < kz; k++)
                for (let j = 0; j < ky; j++)
                    for (let i = 0; i < kx; i++) fK[i + kx * (j + ky * k)] = F.f[i * sK + F.nx * (j * sK + F.ny * k * sK)];
            const b = __huelleAusFeld(hk, fK, kx, ky, kz, F.lo, kp.vox * sK, 0, TIER_FELL.clr * kp.vox, null, null, 0, undefined, kp.leser);
            if (!b) throw new Error("FELL: die Kopf-Schalen-Basis (" + kp.name + ") lieferte keine Fläche");
            const tonK = __tierMusterFarben(fell.kern, fell.P, B.masse, b.attributes.position, () => [[kp.name, 1]], kp.zuWurzel);
            const M = new THREE.Matrix4().multiplyMatrices(invRoot, kp.g.matrixWorld);
            b.applyMatrix4(M);
            if (!b.attributes.normal) b.computeVertexNormals();
            const jn = nodeName.get(kp.g);
            if (!jn) throw new Error("FELL: die Kopf-Haut " + kp.name + " hängt an keinem Gelenk");
            if (skinJoints.indexOf(jn) < 0) skinJoints.push(jn);
            const l = lK * M.getMaxScaleOnAxis();
            const bp = b.attributes.position,
                len = new Float32Array(bp.count),
                anteil = new Float32Array(bp.count);
            for (let i = 0; i < bp.count; i++) {
                const x = bp.getX(i),
                    y = bp.getY(i),
                    z = bp.getZ(i);
                let d2 = Infinity;
                for (let q = 0; q < teile.length; q += 3) {
                    const dx = teile[q] - x,
                        dy = teile[q + 1] - y,
                        dz = teile[q + 2] - z;
                    const e = dx * dx + dy * dy + dz * dz;
                    if (e < d2) d2 = e;
                }
                len[i] = Math.min(l, Math.sqrt(d2));
                anteil[i] = len[i] / l;
            }
            kopfLagen.push({ b, ton: tonK, j: skinJoints.indexOf(jn), len, anteil, dw: dK.clone().transformDirection(M) });
        }
    }
    const NK = TIER_FELL.kopfSchalen;
    const dKopf = Math.min(1.6, dichteJe[jWurzel] / median); // die Dichte der Wurzel, an der der Kopf hängt
    const VK = kopfLagen.reduce((a, k) => a + k.b.attributes.position.count * (NK - 1), 0),
        XK = kopfLagen.reduce((a, k) => a + k.b.index.count * (NK - 1), 0);
    // Der Schalen-Stapel: N − 1 Kopien der Basis, jede auf ihrer Höhe, gekämmt, gleich gewichtet; dahinter die Kopf-Schalen
    // (der Leib bleibt der Anfang der Puffer). DIE ÄUSSERSTE SCHALE FÄLLT (K28): bei t = 1 trägt sie keine Locke (jede endet
    // bei 55–100 % der Länge, ihre Spitze liegt unter t = 1; die Wolle deckt nur bis t = 0,34) — das Welt-Material verwarf
    // jedes ihrer Fragmente, sie kostete je Tier ein Sechstel des Stapels (Wolf 4 477 Dreiecke) für kein Pixel.
    const N = TIER_FELL.schalen,
        NS = N - 1,
        ZS = TIER_FELL.zoneSchalen,
        nZone = hX.length - nGrob;
    const XL = nGrob * NS + nZone * ZS.length; // die Indizes des Leibs: die grobe Basis in jeder Schale, die Zone in ihren
    const P = new Float32Array((Vs * NS + VK) * 3),
        Nn = new Float32Array((Vs * NS + VK) * 3),
        C = new Float32Array((Vs * NS + VK) * 3),
        Wz = new Float32Array((Vs * NS + VK) * 3),
        T = new Float32Array((Vs * NS + VK) * 3),
        SI = new Float32Array((Vs * NS + VK) * 4),
        SW = new Float32Array((Vs * NS + VK) * 4),
        KL = kleid ? new Float32Array((Vs * NS + VK) * 4) : null,
        I = new Uint32Array(XL + XK);
    let qL = 0;
    for (let sN = 0; sN < NS; sN++) {
        const t = (sN + 1) / N;
        const o = sN * Vs;
        for (let i = 0; i < Vs; i++) {
            const v = o + i;
            const lt = len[i] * t,
                lk = len[i] * t * t * TIER_FELL.kamm;
            const nx0 = na.getX(i),
                ny0 = na.getY(i),
                nz0 = na.getZ(i);
            P[v * 3] = pa.getX(i) + nx0 * lt + kamm[i * 3] * lk;
            P[v * 3 + 1] = pa.getY(i) + ny0 * lt + kamm[i * 3 + 1] * lk;
            P[v * 3 + 2] = pa.getZ(i) + nz0 * lt + kamm[i * 3 + 2] * lk;
            Nn[v * 3] = nx0;
            Nn[v * 3 + 1] = ny0;
            Nn[v * 3 + 2] = nz0;
            Wz[v * 3] = pa.getX(i);
            Wz[v * 3 + 1] = pa.getY(i);
            Wz[v * 3 + 2] = pa.getZ(i);
            const cS = tonSchale(i, t);
            C[v * 3] = cS[0];
            C[v * 3 + 1] = cS[1];
            C[v * 3 + 2] = cS[2];
            T[v * 3] = t;
            T[v * 3 + 1] = Math.min(1.6, dichte[i] / median);
            T[v * 3 + 2] = zellen / fein[i];
            for (let k = 0; k < 4; k++) {
                SI[v * 4 + k] = hI[i * 4 + k];
                SW[v * 4 + k] = hW[i * 4 + k];
            }
            // das Kleid an der Stelle der Haut unter dieser Schale (die Wurzel + der Kamm in der Fläche): jede Schale trägt den Fleck
            // dort, wo die Haut ihn trägt — die Wurzel allein zog ihn je Schale um den Kamm nach hinten (Schlieren, ein Doppel-Rand)
            if (KL) {
                const L = fell.kern.kleidLage(fell.P, B.masse, pa.getX(i) + kamm[i * 3] * lk, pa.getY(i) + kamm[i * 3 + 1] * lk, pa.getZ(i) + kamm[i * 3 + 2] * lk);
                KL[v * 4] = L[0];
                KL[v * 4 + 1] = L[1];
                KL[v * 4 + 2] = L[2];
                KL[v * 4 + 3] = kleid[i * 4 + 3];
            }
        }
        for (let q = 0; q < nGrob; q++) I[qL++] = hX[q] + o;
        if (ZS.indexOf(sN) >= 0) for (let q = nGrob; q < hX.length; q++) I[qL++] = hX[q] + o;
    }
    // Die Kopf-Schalen: dasselbe Schalen-Gesetz (Höhe (s+1)/N der Länge, Lean ∝ t², Raster √Median), Gewicht 1 am Gelenk.
    let vK = Vs * NS,
        qK = XL;
    for (const k of kopfLagen) {
        const kp = k.b.attributes.position,
            kn = k.b.attributes.normal,
            kX = k.b.index.array,
            n = kp.count;
        for (let sN = 0; sN < NK - 1; sN++) {
            const t = (sN + 1) / NK;
            for (let q = 0; q < kX.length; q++) I[qK++] = kX[q] + vK;
            for (let i = 0; i < n; i++, vK++) {
                const nx0 = kn.getX(i),
                    ny0 = kn.getY(i),
                    nz0 = kn.getZ(i);
                const dn = k.dw.x * nx0 + k.dw.y * ny0 + k.dw.z * nz0;
                let tx = k.dw.x - dn * nx0,
                    ty = k.dw.y - dn * ny0,
                    tz = k.dw.z - dn * nz0;
                const tl = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1;
                tx /= tl;
                ty /= tl;
                tz /= tl;
                const lt = k.len[i] * t,
                    lk = k.len[i] * t * t * TIER_FELL.kamm;
                P[vK * 3] = kp.getX(i) + nx0 * lt + tx * lk;
                P[vK * 3 + 1] = kp.getY(i) + ny0 * lt + ty * lk;
                P[vK * 3 + 2] = kp.getZ(i) + nz0 * lt + tz * lk;
                Nn[vK * 3] = nx0;
                Nn[vK * 3 + 1] = ny0;
                Nn[vK * 3 + 2] = nz0;
                Wz[vK * 3] = kp.getX(i);
                Wz[vK * 3 + 1] = kp.getY(i);
                Wz[vK * 3 + 2] = kp.getZ(i);
                // das Band des Haars auch am Kopf (fell3, `fellSchalenTon`): dasselbe Gesetz wie am Rumpf
                const cK = fell.kern.fellSchalenTon([k.ton[i * 3], k.ton[i * 3 + 1], k.ton[i * 3 + 2]], t, bandArt);
                C[vK * 3] = cK[0];
                C[vK * 3 + 1] = cK[1];
                C[vK * 3 + 2] = cK[2];
                T[vK * 3] = t;
                T[vK * 3 + 1] = dKopf * k.anteil[i];
                T[vK * 3 + 2] = zellen;
                SI[vK * 4] = k.j;
                SW[vK * 4] = 1;
            }
        }
        k.b.dispose();
    }
    basis.dispose();
    if (basis !== grob) grob.dispose();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(P, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(Nn, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(C, 3));
    geo.setAttribute("aWurzel", new THREE.BufferAttribute(Wz, 3));
    geo.setAttribute("aSchale", new THREE.BufferAttribute(T, 3));
    if (KL) geo.setAttribute("aKleid", new THREE.BufferAttribute(KL, 4));
    geo.setAttribute("skinIndex", new THREE.BufferAttribute(SI, 4));
    geo.setAttribute("skinWeight", new THREE.BufferAttribute(SW, 4));
    geo.setIndex(new THREE.BufferAttribute(I, 1));
    return geo;
}

// ── DER GENERISCHE GELENK-GUSS (ein Gesetz für Tier UND Mensch): Meshes in den
// Lokal-Raum ihres nächsten ANIMIERTEN Gelenks backen, je (Gelenk × Klasse)
// mergen, Gelenk-Baum als __skelett-Beipack (mit root-Namen) anhängen. ──
function __bakeGelenkBaum(root, rootName, nodeName, fein, beipack) {
    root.updateMatrixWorld(true);
    const animAhn = (node) => {
        let cur = node;
        while (cur) {
            if (nodeName.has(cur)) return cur;
            cur = cur.parent;
        }
        return root;
    };
    const inv = new THREE.Matrix4();
    const loc = new THREE.Matrix4();
    const p3 = new THREE.Vector3(),
        q4 = new THREE.Quaternion(),
        s3 = new THREE.Vector3();
    const joints = [];
    for (const [node, name] of nodeName) {
        if (node === root) {
            // Die WURZEL trägt ihre EIGENE Pose mit (morphAuf legt z. B. den
            // Größen-Dial als charScale auf den character-Root — hart [1,1,1]
            // verwarf den Höhen-Dial: gemessen h1==h0, die D-Linse feuerte).
            root.updateMatrixWorld(true);
            loc.copy(root.matrixWorld).decompose(p3, q4, s3);
            joints.push({
                name,
                parent: null,
                pos: [p3.x, p3.y, p3.z],
                quat: [q4.x, q4.y, q4.z, q4.w],
                scale: [s3.x, s3.y, s3.z],
            });
            continue;
        }
        const paNode = animAhn(node.parent);
        const parentName = nodeName.get(paNode) || rootName;
        inv.copy(paNode.matrixWorld).invert();
        loc.multiplyMatrices(inv, node.matrixWorld);
        loc.decompose(p3, q4, s3);
        joints.push({
            name,
            parent: parentName,
            pos: [p3.x, p3.y, p3.z],
            quat: [q4.x, q4.y, q4.z, q4.w],
            scale: [s3.x, s3.y, s3.z],
        });
    }
    const buckets = new Map();
    const tmp = new THREE.Matrix4();
    // DIE GROBSTUFE IST GELENKIG (S3, Lehre 19 — das Standbild an der Wurzel fiel): jedes starre Teil hängt mit Gewicht 1
    // an SEINEM Gelenk (skinIndex = Gelenk, im Wurzel-Raum der Ruhe-Pose) und verschmilzt im geskinnten Eimer seines Stoffs
    // mit der Haut — die Stufe trägt dieselben Knochen wie die feine (der Wirt bindet beide an EIN Skelett) und wirft
    // mit ihnen. Ein Gelenk, das die Haut nicht trägt (Ohr, Lid, Auge), hängt sich an die Bone-Ordnung an (die Indizes
    // der Haut bleiben). Die feine Stufe bleibt byte-alt: ihre starren Teile bindet der Wirt (`_ofenStarrBinden`).
    const bones = fein && beipack && Array.isArray(beipack.skinJoints) ? beipack.skinJoints : null;
    root.traverse((node) => {
        // __nichtGiessen (V18.497): das Primitiv lebt in einer Haut oder fällt in der Grobstufe.
        if (!node.isMesh || !node.geometry || node.userData.__nichtGiessen) return;
        const ahn = animAhn(node);
        const starr = bones && !node.geometry.attributes.skinIndex;
        const a = starr ? root : ahn;
        const jName = nodeName.get(a) || rootName;
        const klasse = (node.material && node.material.userData && node.material.userData.__klasse) || "fell";
        const key = jName + "|" + klasse + (starr || node.geometry.attributes.skinIndex ? "|skin" : "");
        inv.copy(a.matrixWorld).invert();
        tmp.multiplyMatrices(inv, node.matrixWorld);
        const g2 = node.geometry.clone();
        g2.applyMatrix4(tmp);
        if (starr) {
            const gName = nodeName.get(ahn) || rootName;
            let b = bones.indexOf(gName);
            if (b < 0) b = bones.push(gName) - 1;
            const n = g2.attributes.position.count;
            const si = new Float32Array(n * 4),
                sw = new Float32Array(n * 4);
            for (let i = 0; i < n; i++) {
                si[i * 4] = b;
                sw[i * 4] = 1;
            }
            g2.setAttribute("skinIndex", new THREE.BufferAttribute(si, 4));
            g2.setAttribute("skinWeight", new THREE.BufferAttribute(sw, 4));
        }
        if (!buckets.has(key)) buckets.set(key, { geos: [], mat: node.material, joint: jName, lage: 0 });
        buckets.get(key).geos.push(g2);
        // die Lage des Stoffs über der Haut (`__lage`, seine Dicke) reist mit dem Eimer: das Drapieren legt die Stoffe in ihrer
        // Folge (koerper `tuchDrapieren`, leib-ruhe 23)
        if (node.userData.__lage > buckets.get(key).lage) buckets.get(key).lage = node.userData.__lage;
    });
    const out = new THREE.Group();
    for (const b of buckets.values()) {
        const mc = b.mat && b.mat.color;
        const merged = b.geos.length === 1 ? b.geos[0] : __tierMergeGeos(b.geos, mc ? [mc.r, mc.g, mc.b] : null);
        if (b.geos.length > 1) for (const g of b.geos) g.dispose();
        const mesh = new THREE.Mesh(merged, b.mat);
        mesh.userData.__assetJoint = b.joint;
        if (b.lage > 0) mesh.userData.__lage = b.lage;
        out.add(mesh);
    }
    root.traverse((n) => {
        if (n.isMesh && n.geometry) n.geometry.dispose();
    });
    out.userData.__skelett = Object.assign({ root: rootName, joints }, beipack || {});
    out.updateMatrixWorld(true);
    return out;
}

// ── DER MENSCH-GUSS: bauMensch(F) + morphAuf(dials) durch DENSELBEN Gelenk-Guss.
// ov = { dials, skinColor, hairColor } (Genom/Studio — Zahlen; Farben reisen
// linear via mp wie beim Tier). Gelenke = die Rig-Gruppen (torso·head·arm/
// elbow/hand·hip/knee/ankle je Seite) — dieselben Namen liest der Stamm-Rig. ──
// DIE SOHLE (Gelände H5 — der EINE Schnitt, der Leib der Menge und der Schuh lesen ihn): eine Höhe y im Raum des Charakters in
// Ruhe über der Unterkante `sohle` der Fuß-Formen. Unter 0,01 E über ihr staucht die Fläche ihre Wölbung auf 2 % (tiefste Stelle
// ≈ die Unterkante): der Stand trägt die Unterkante des Fußes (footBelowAnkle), der Schuh wuchs bis H5 7–11 cm unter sie — die
// Sohle stand im Boden (K8 fuss). Eben gepresst lagen viele Dreiecke in EINER Ebene, die Band-Vereinfachung fand gleich teure
// Kanten, und ein ULP von hypot wählte (Plattform-Probe) — darum die Stauchung, nie die Ebene.
function __sohleFlach(y, sohle) {
    return y < sohle + 0.01 ? sohle + 0.01 + (y - sohle - 0.01) * 0.02 : y;
}
// DIE REIHE DER NAHT (tag 24, Selbsttest im Kern): `n` Sätze — jede Achse des Gesichts aus ihrem Wurf (koerper `gesichtSaat`), jeder
// vierte an den Rändern der Bänder (Alter, Geschlecht, Statur, Masse, Kopf, Hals, Schulter, jede Achse ±`spanne`), Haar-Schnitt und
// Oberteil der Reihe nach — jeder gegossen bei `lod` (der Weg der Welt: `bakeMenschInstance`). → { ohneRand, schwach (der Ausschnitt
// trägt weniger als `GESICHT_NETZ.rand` des Netzes), von, knappste (der kleinste Anteil des Netzes im Ausschnitt), brueche: [Satz, Meldung] }. Gelesen an 822113fd (node, 120 Sätze L0): 19 von 120
// schwach, der knappste 0,06 % (der Läufer zerbrach die Schleife) — nach dem Schnitt 0 von 120, der knappste 87,9 %.
function gesichtNahtReihe(kern, n, lod) {
    const stile = Object.keys(kern.HAAR_KAPPE),
        oben = ["tshirt", "pullover", "tank", "poncho", "tunika", "kleid"],
        sp = kern.GESICHT_STREUUNG.spanne,
        o = { ohneRand: 0, schwach: 0, von: 0, knappste: Infinity, brueche: [] };
    const zufall = samenRoh(0x2545f491); // der Strom der Welt (samen-core `samenStromRoh`, E1), byte-gleich dem LCG, das hier stand
    for (let i = 0; i < (n || 40); i++) {
        const rand = i % 4 === 0,
            w = (a, b) => (rand ? (zufall() < 0.5 ? a : b) : a + (b - a) * zufall());
        const d = Object.assign({}, kern.START_PARAMS, kern.gesichtSaat(i + 1), {
            age: w(-0.6, 1.3), gender: w(0, 1), height: w(0.4, 1.3), mass: w(0, 1), tone: w(0, 1), kopf: w(0.8, 1.7), // prettier-ignore
            bauHals: w(-2, 2), bauSchulter: w(-2, 2), auge: w(0, 1), mund: w(0, 1), braue: w(0, 1), haaransatz: w(0, 1), // prettier-ignore
            hairStyle: stile[i % stile.length], hairVol: w(0.5, 2), hairLen: w(0.3, 2), top: oben[i % oben.length], // prettier-ignore
        });
        if (rand) for (const k in kern.GESICHT_STREUUNG.achsen) d[k] = zufall() < 0.5 ? -sp : sp;
        o.von++;
        __gesichtNahtStat = null;
        try {
            bakeMenschInstance(kern, kern.KOERPER_HOST_RECIPE || "mensch", 1, lod | 0, { dials: d });
            if (__gesichtNahtStat) o.knappste = Math.min(o.knappste, __gesichtNahtStat.innen);
            if (__gesichtNahtStat && __gesichtNahtStat.innen < kern.GESICHT_NETZ.rand) o.schwach++;
        } catch (e) {
            if (/GESICHT-NETZ/.test(e.message)) o.ohneRand++;
            o.brueche.push([i, String(e.message).slice(0, 120)]);
        }
    }
    return o;
}
function bakeMenschInstance(kern, presetId, seed, lod, ov) {
    // DIE MENGEN-STUFEN SIND DER LEIB-RAUM (w26-leib-raum, REFERENZ-ATLAS §4): Stufe 2 und 3 gießen nie eine Person, sondern EINE
    // Vorlage — jede Achse des Raums (koerper LEIB_RAUM) auf ihrem Mittel-Knoten, gleich welche Dials die Bestellung trägt (nur die
    // Tracht und die Farben gelten) — und ihre Formziel-Tafel (`__leibRaumTafel`, unten). Ohne Gesetz keine Menge (fail-closed).
    const mengenStufe = (lod | 0) >= 2;
    if (mengenStufe && !(kern.LEIB_RAUM && typeof kern.leibRaumVorlage === "function"))
        throw new Error("MENGEN-LEIB: koerper-Kern ohne LEIB_RAUM — die Menge ist ein Punkt im Leib-Raum (fail-closed)");
    const dials0 = Object.assign({}, kern.START_PARAMS || {}, (ov && ov.dials) || {});
    const dials = mengenStufe ? kern.leibRaumVorlage(dials0) : dials0;
    // BOOT-LITERAL-ABSCHIED (18.07.): der ov-lose Bake zieht seine Default-
    // Töne aus den KERN-Paletten (benannte Anker karamell/darkbrown — der
    // Bäcker hält das Gesetzbuch ja in der Hand), nie mehr aus paletten-
    // fremden Literalen. Kern ohne Paletten → Bruch (fail-closed, der
    // Reply-Fänger meldet leer — die Tabellen sind Vertragsfläche).
    const _sTone = kern.SKIN_TONES && kern.SKIN_TONES.karamell;
    const _hTone = kern.HAIR_COLORS && kern.HAIR_COLORS.darkbrown;
    const skinCol =
        ov && typeof ov.skinColor === "number" ? ov.skinColor : _sTone ? _sTone.hex >>> 0 : null;
    const hairCol =
        ov && typeof ov.hairColor === "number" ? ov.hairColor : _hTone ? _hTone.base >>> 0 : null;
    if (skinCol === null || hairCol === null)
        throw new Error("koerper-Kern ohne Paletten (SKIN_TONES/HAIR_COLORS) — kein Guss-Ton ohne Gesetz");
    const MK = kern.MATERIAL_KLASSEN || {};
    // K57: Lippe und Augenhöhle sind Töne der Haut (koerper kopfToene) — ohne Gesetz kein Gesicht (fail-closed)
    if (typeof kern.kopfToene !== "function" || typeof kern.haarKappe !== "function")
        throw new Error("koerper-Kern ohne kopfToene/haarKappe — Lippe, Höhle und Haar-Volumen folgen dem Gesetz");
    const KT = kern.kopfToene(skinCol);
    const KL = Object.assign({}, MK, {
        lips: Object.assign({}, MK.lips, { c: KT.lips }),
        socket: Object.assign({}, MK.socket, { c: KT.socket }),
        haarKappe: { c: hairCol, r: 0.85, seh: "haut" }, // die Kappe gießt in die Kopf-Haut (Vertex-Ton), nie ein eigenes Mesh
        skin: { c: skinCol, r: 0.62, seh: "haut" },
        haut: { c: skinCol, r: 0.58, seh: "haut" }, // die glatte Hüllen-HAUT (V18.463)
        hair: { c: hairCol, r: 0.85, seh: "haar" },
        leib: { c: skinCol, r: MENSCH_MENGE.rauheit, seh: "haut" }, // der Leib der Menge (mensch.K4): die Farben trägt die Ecke
    });
    const fein = (lod | 0) >= 1;
    let leibV = 0; // das Volumen des Leibs (1310-15, physik K1), der Beipack trägt es zur Masse
    // die Mengen-Stufe (lod 2, mensch.K1) und die Stufe ihres Wurfs (lod 3): der Leib der Menge, EINE Hülle (`__mengenLeib`,
    // mensch.K4) — die Stufe 3 auf gröberem Raster; Stufe 0 und 1 byte-gleich
    const menge = (lod | 0) >= 2;
    const fern = (lod | 0) >= 3;
    const segW = fein ? 8 : 20,
        segH = fein ? 6 : 14,
        segZ = fein ? 6 : 14;
    const lin = (hx) => {
        const f = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
        return [f(((hx >> 16) & 255) / 255), f(((hx >> 8) & 255) / 255), f((hx & 255) / 255)];
    };
    const matCache = {};
    const matFuer = (k) => {
        if (matCache[k]) return matCache[k];
        const kl = KL[k] || KL.skin;
        const m = new THREE.MeshStandardMaterial({ roughness: kl.r != null ? kl.r : 0.6, metalness: 0 });
        // KL.skin trägt IMMER ein c (skinCol oben, palette-bewiesen) — der
        // Ketten-Fallback ist derselbe Ton, kein zweiter Zahlensatz.
        const lc = lin(kl.c != null ? kl.c : skinCol);
        m.color.setRGB(lc[0], lc[1], lc[2]);
        if (k === "hair") m.side = THREE.DoubleSide; // Strähnen-Kreuzquads (wie straehne)
        if (kl.webe) m.userData.__webe = kl.webe; // Stoff-Webung (Welt-Leser moduliert Mikro-Struktur)
        // DIE SEH-KLASSE (Integration W8): das Feld der Klasse (koerper MATERIAL_KLASSEN · Haut/Haar · Kleid-Zone);
        // fehlt es, reist der Stoff ohne Klasse (das Budget-Gesetz meldet den Bruch).
        if (kl.seh) m.userData.__seh = kl.seh;
        if (kl.emissiv != null && m.emissive) {
            const le = lin(kl.emissiv);
            m.emissive.setRGB(le[0], le[1], le[2]);
            // AUGEN-GLUT-SCHNITT: dasselbe Vertrags-Feld `ei` wie der Tier-Bäcker
            // (EINE Quelle; koerper deklariert heute kein emissiv — byte-neutral).
            m.emissiveIntensity = kl.ei != null ? kl.ei : 1;
        }
        m.userData.__klasse = k;
        matCache[k] = m;
        return m;
    };
    // DER LEIB DER MENGE (mensch.K4): in den Stufen 2 und 3 ist jedes Primitiv nur Quelle des EINEN Gusses (`__mengenLeib`) —
    // es wird nie gegossen, sein Netz ist klein; das Gesetz sieht jedes Glied (das Raster des Gusses wählt, was es trägt)
    const F = menge
        ? {
              gruppe: () => new THREE.Group(),
              kugel: (r, k, sc) => {
                  if (k === "cornea") return new THREE.Group();
                  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 6, 4), matFuer(k));
                  if (sc) mesh.scale.set(sc[0], sc[1], sc[2]);
                  return mesh;
              },
              zylinder: (rt, rb, h, k) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 6, 1), matFuer(k)),
          }
        : {
        gruppe: () => new THREE.Group(),
        kugel: (r, k, sc) => {
            if (k === "cornea") return new THREE.Group(); // transparente Schale entfällt (wie der Stamm-Ofen zuvor)
            // K57: Augapfel, Iris, Pupille und Höhle im Augen-Raster (koerper MENSCH_GESTALT.augeRaster), nah
            const AR = !fein && (k === "eye" || k === "iris" || k === "pupil" || k === "socket") ? kern.MENSCH_GESTALT.augeRaster : null;
            const [w, h] = AR ? [AR.w, AR.h] : [segW, segH];
            const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, w, h), matFuer(k));
            if (sc) mesh.scale.set(sc[0], sc[1], sc[2]);
            return mesh;
        },
        zylinder: (rt, rb, h, k) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segZ, 1), matFuer(k)),
    };
    // DER LEIB-RAUM (w26-leib-raum): die Achsen der Tafel sind das Gesetz (koerper LEIB_RAUM) — jede Mengen-Stufe trägt ihn; ihre
    // Leiber an den Knoten baut die rohe Fabrik der Menge (ohne das Volumen-Buch unten), in derselben Spreiz-Pose
    const raumAchsen = menge ? kern.LEIB_RAUM.achsen : null;
    const rohF = menge ? { gruppe: F.gruppe, kugel: F.kugel, zylinder: F.zylinder } : null;
    // die Form jedes Teils, wie das Gesetz sie nennt (physik K1): das Volumen des Leibs misst sie im Netz der Nah-Stufe, gleich
    // welche Stufe gegossen wird (die Mengen-Stufen gießen jedes Teil in EINE Hülle)
    const formen = new Map();
    for (const [art, bau] of [
        ["kugel", F.kugel],
        ["zylinder", F.zylinder],
    ])
        F[art] = (...a) => {
            const n = bau(...a);
            formen.set(n, art === "kugel" ? { r: a[0], k: a[1], sc: a[2] } : { rt: a[0], rb: a[1], h: a[2], k: a[3] });
            return n;
        };
    const B = kern.bauMensch(F);
    kern.morphAuf(B, dials);
    // Die gemalten Shorts: dieselbe Teil-Namen-Regel wie der Stamm zuvor.
    for (const pn of kern.beckenTeile()) {
        const teil = B.parts[pn];
        if (teil && teil.material) teil.material = matFuer("shorts");
    }
    // DIE HAUT+KLEID-HÜLLEN (V18.463, „die Haut fehlt"): DIESELBE Hüllen-
    // Maschine wie das Studio (koerper-core: Voxel-Splat → Closing → Fill →
    // Blur → Surface-Nets) baut GESCHLOSSENE glatte Hüllen über den Teil-
    // Primitiven — eine HAUT-Hülle (Hals bis Knöchel, Kopf/Hände frei: dort
    // trägt der Baum sein echtes Gesicht/seine Finger) und je kleidZonen-Zeile
    // eine Stoff-Hülle. Gewichte je Vertex: 1/d⁴ über die Teil-Zentren (die
    // Lab-Bindung), aggregiert aufs animierte GELENK → skinIndex/skinWeight
    // reisen im Umschlag, die Welt bindet SkinnedMesh an Bone-Gelenke. Die
    // V18.461-Inflate-Klone (Muskel-Relief-Kleidung) sind GEFALLEN.
    const nodeNameFuerHuelle = new Map();
    {
        const namenH = [
            "torso",
            "head",
            "arm1",
            "arm-1",
            "elbow1",
            "elbow-1",
            "hand1",
            "hand-1",
            "hip1",
            "hip-1",
            "knee1",
            "knee-1",
            "ankle1",
            "ankle-1",
        ];
        nodeNameFuerHuelle.set(B.character, "mensch");
        for (const n of namenH) if (B.parts[n]) nodeNameFuerHuelle.set(B.parts[n], n);
    }
    const skinJoints = ["mensch", "torso", "head", "arm1", "arm-1", "elbow1", "elbow-1", "hand1", "hand-1", "hip1", "hip-1", "knee1", "knee-1", "ankle1", "ankle-1"];
    // DIE ZEILE DER STUFE (1310-15, Lehre 19): das Ziel ist die Kern-Zeile (koerper-core PORTAL_RENDER_CONFIG) — `band`, solange
    // es steht, sonst `tris` (B2c: erreicht die Stufe das Band, fällt das Feld und tris IST das Band). Ohne Zeile kein Mensch.
    const zeilen = kern.PORTAL_RENDER_CONFIG && kern.PORTAL_RENDER_CONFIG.lod && kern.PORTAL_RENDER_CONFIG.lod.budget;
    const zeile = zeilen && zeilen.koerper && zeilen.koerper[(lod | 0) >= 2 ? Math.min(3, lod | 0) : fein ? 1 : 0]; // die Mengen-Stufen (2, 3) additiv
    const zeilenZiel = zeile ? (Number.isInteger(zeile.band) ? zeile.band : zeile.tris) : null;
    if (!(zeilenZiel > 0)) throw new Error("MENSCH-GUSS: die Budget-Zeile der Stufe fehlt (koerper-core budget)");
    if (menge && !(typeof kern.surfaceNets === "function" && typeof kern.kleidZonen === "function" && typeof kern.kopfToene === "function"))
        throw new Error("MENGEN-LEIB: Hüllen-Maschine oder Kleid-Zonen fehlen (fail-closed)");
    // DER TON JE ECKE (mensch.K4): jede Fläche des Menschen trägt den Eintrag der Palette, aus dem ihre Farbe kommt — ohne Gesetz
    // kein Mensch (fail-closed)
    if (typeof kern.menschTon !== "function" || typeof kern.brauTon !== "function")
        throw new Error("MENSCH-GUSS: koerper-Kern ohne menschTon/brauTon — die Farbe folgt dem Samen (fail-closed)");
    const tonStempel = (geo, t) => geo.setAttribute("aTon", new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count).fill(t), 1));
    let mengenLeib = null;
    let raumTafel = null; // der Leib-Raum (w26-leib-raum, `__leibRaumTafel`): jede Mengen-Stufe trägt ihn
    let leib = null; // die EINE Haut (w21-leib-bau, `__leibHaut`): der Leib und — nah — die Haut des Kopfs über die Naht
    const voxMul = fein ? 1.6 : 1.0; // das Raster der Grobstufe gegen das der nahen (der Stoff aus der Haut und der Schuh lesen es)
    let schuh = null; // die Kleid-Zone mit Sohle (koerper `kleidZonen`): ihr Stoff ist der Guss des Fußes, unten bei der Fuß-Haut
    // DIE FÜLLE DES LEIBS (studios.K1): das Unterhaut-Fett je Gelenk aus dem Gesetz (koerper `fettDepot`, null im Mittel)
    if (typeof kern.fettDepot !== "function") throw new Error("MENSCH-GUSS: koerper-Kern ohne fettDepot — die Fülle folgt dem Gesetz (fail-closed)");
    const fett = kern.fettDepot(dials);
    if (typeof kern.surfaceNets === "function" && typeof kern.kleidZonen === "function") {
        B.character.updateMatrixWorld(true);
        const invChar = new THREE.Matrix4().copy(B.character.matrixWorld).invert();
        const tmpM = new THREE.Matrix4();
        const tmpV = new THREE.Vector3();
        const animAhnH = (node) => {
            let cur = node;
            while (cur) {
                if (nodeNameFuerHuelle.has(cur)) return nodeNameFuerHuelle.get(cur);
                cur = cur.parent;
            }
            return "mensch";
        };
        const felder = new Map();
        // DAS PRIMITIV LEBT IN SEINER HÜLLE (1310-15, Lehre 19): was die Haut trägt, liegt unter ihr — es wird nie gesehen und
        // fällt aus dem Guss (`__nichtGiessen`, dieselbe Regel wie Kopf-, Hand- und Fuß-Haut). Vorher zog der Mensch nah 51k
        // Dreiecke unter seinen Hüllen mit (Rumpf, Glieder, Füße im Schuh).
        const lebtInHuelle = (knoten) => {
            for (const n of knoten) n.userData.__nichtGiessen = true;
        };
        const gebauteHuellen = [];
        // DIE SPREIZ-POSE (das Lab-Gesetz „bake once in a spread pose"): bei
        // hängenden Armen verschmilzt das Feld Arm+Torso zu EINEM Blob.
        // Also: Arme heben + Beine leicht spreizen, Hüllen DORT backen, dann
        // jeden Vertex per LBS (Gelenk-Delta Spreiz→Default) zurückrechnen —
        // exakt die Transformation, die die Welt-Bones später live fahren.
        // (die feste Drehung je Gelenk: SPREIZ_GESETZ, der Leser __spreizPose)
        __spreizPose(B, true);
        // 1) DIE HAUT IST EIN GUSS (w21-leib-bau, `__leibHaut`): Rumpf, Hals, Glieder — und der Kopf über die Naht im Hals, nah und
        // grob — aus EINEM Feld (Hände und Füße tragen ihr eigenes Detail). DER LEIB
        // unter dem Stoff (K45-2): die gemalten Shorts (Becken, Gesäß) und die Gelenk-Kugeln (Schulter, Kniescheibe) sind Volumen
        // des Körpers — die Haut hüllt sie mit, der Stoff aus der Haut trägt ihre Form. Ein unbenanntes Füll-Teil (die Bauch-Kugeln,
        // Kehlkopf, Nacken) trägt den Namen des nächsten benannten Teils. Die Mengen-Stufen gießen den Leib ganz.
        let hautHuelle = null;
        let hautTeile = [];
        if (!menge) {
            leib = __leibHaut(kern, B, dials, animAhnH, skinJoints, fein);
            // die Fülle (studios.K1): das Fett-Depot liegt unter allem, was eine Hülle trägt — Haut und Stoff gleich
            __fettDepot(leib.geo, fett, skinJoints);
            hautHuelle = new THREE.Mesh(leib.geo, matFuer("haut"));
            hautHuelle.userData.__skinned = true;
            hautHuelle.userData.__huelle = true; // die Band-Zeile vereinfacht sie (1310-15)
            B.character.add(hautHuelle);
            hautHuelle.position.set(0, 0, 0); // Geometrie ist Charakter-lokal
            gebauteHuellen.push(hautHuelle);
            felder.set(hautHuelle, leib.feld);
            hautTeile = leib.teile;
            leib.mesh = hautHuelle; // die Haut des Leibs (ihr Ring an der Naht trägt am Ende die Normale des Felds)
            lebtInHuelle(leib.quellen);
        }
        const stoffAusHaut = [];
        const stoffQuellen = []; // je Stoff aus der Haut seine Geometrie und die Quelle seiner Ecken (der Kragen, `__halsUeberKragen`)
        const ausHaut = new Set(); // die Stoffe aus der Haut (das Relief der Gestalt trägt sie wie die Haut)
        const sohlen = new Map(); // der Leib der Menge → die Formen seiner Füße (Gelände H5; nah und grob trägt der Schuh seine Sohle selbst)
        // DER LEIB DER MENGE (mensch.K4): EINE Hülle; seine Sohle ist die Unterkante der Füße, beschuht oder bloß (Gelände H5)
        if (menge) {
            // die Gestalt des Gesetzes an jeder Ecke des rohen Gusses (für den Kollaps, `__mengenLeibAusFeld`): die Ecke mit ihrer Hebung
            // in die Ruhe-Pose (die eine LBS-Formel unten), dann der Relief-Leser; der Baum steht danach wieder in der Spreiz-Pose
            const gestaltDerMenge = (pos, idx, zone, siA, swA, zonenM, primsM) => {
                if (typeof kern.leibRelief !== "function") throw new Error("MENSCH-GUSS: koerper-Kern ohne leibRelief — die Gestalt folgt dem Gesetz (fail-closed)");
                const H = __mengenHebung(pos, idx, zone, zonenM, primsM),
                    form = Float32Array.from(pos),
                    heb = H.heb;
                __spreizPose(B, false);
                const dl = {},
                    lageR = {};
                for (const [nd, nm] of nodeNameFuerHuelle) {
                    dl[nm] = __spreizDelta(B, invChar, nd);
                    const e = tmpM.multiplyMatrices(invChar, nd.matrixWorld).elements;
                    lageR[nm] = [e[12], e[13], e[14]];
                }
                const dL = skinJoints.map((nm) => dl[nm] || new THREE.Matrix4());
                const [vS, vA, vT] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
                for (let i = 0; i < form.length / 3; i++) {
                    vS.set(heb[i * 3], heb[i * 3 + 1], heb[i * 3 + 2]);
                    vA.set(0, 0, 0);
                    for (let k = 0; k < 4; k++) if (swA[i * 4 + k]) vA.addScaledVector(vT.copy(vS).transformDirection(dL[siA[i * 4 + k]]), swA[i * 4 + k] * vS.length());
                    heb.set([vA.x, vA.y, vA.z], i * 3);
                    vS.set(form[i * 3], form[i * 3 + 1], form[i * 3 + 2]);
                    vA.set(0, 0, 0);
                    for (let k = 0; k < 4; k++) if (swA[i * 4 + k]) vA.addScaledVector(vT.copy(vS).applyMatrix4(dL[siA[i * 4 + k]]), swA[i * 4 + k]);
                    form.set([vA.x, vA.y, vA.z], i * 3);
                }
                const tg = new THREE.BufferGeometry();
                tg.setAttribute("position", new THREE.BufferAttribute(form, 3));
                tg.setIndex(new THREE.BufferAttribute(idx, 1));
                tg.computeVertexNormals();
                // DER ROCK FÄLLT NACH DEM RELIEF (leib-ruhe-1 15, wie die nahe Stufe `__stoffFaellt`): eine Ecke auf der Röhre eines
                // fallenden Rocks (`__mengenRock`) liest nie das Profil des Beins, an dem sie hängt — der Leser legte sie auf den
                // Schenkel zurück (die Woll-Röhre der Frau stand am Knöchel 17 % enger als an der Hüfte). Unter dem oberen Rand ihrer
                // Röhre behält sie über einen Ring eingeblendet ihre Lage aus dem Guss (die Gewichte tragen sie in die Ruhe).
                const voxM = fern ? MENSCH_MENGE.voxFern : MENSCH_MENGE.vox,
                    roecke = primsM.filter((p) => p.rock),
                    imRock = new Float32Array(form.length / 3);
                for (let i = 0; i < imRock.length && roecke.length; i++)
                    for (const p of roecke)
                        if (Math.abs(__mengenRockAbstand(p, pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2])) < 0.75 * voxM) imRock[i] = Math.max(imRock[i], Math.min(1, (p.rock.y0 - pos[i * 3 + 1]) / p.rock.dy)); // prettier-ignore
                const vorRelief = Float32Array.from(form);
                kern.leibRelief(form, tg.attributes.normal.array, siA, swA, skinJoints, lageR, dials, H.lageMax, H.lageMax > 0 ? heb : null);
                for (let i = 0; i < imRock.length; i++) if (imRock[i] > 0) for (let c = 0; c < 3; c++) form[i * 3 + c] += imRock[i] * (vorRelief[i * 3 + c] - form[i * 3 + c]); // prettier-ignore
                tg.dispose();
                // DIE ANLAGE AN DER DICHTEN HÜLLE (w28-gestalt-norm, koerper `armAnlage` — dieselbe Rechnung wie an der nahen Stufe, am
                // Raster des Gusses): der Rumpf weicht dem ruhenden Arm, das Gewebe um die Mulde entspannt sich. Der Weg jeder Ecke
                // reist durch den Kollaps (`aAnlage`, Halbkanten: der Rest-Punkt behält ihn) und fällt unten auf ihre Lage der Ruhe.
                // Bis hier wich erst das Netz der Zeile (Kante 0,21–0,25 E): es trägt unter dem Arm keine Ecke und entspannt sich
                // nicht (ARM_RUHE.ringe) — die Lappen des Ponchos standen vor und hinter dem Arm 0,05–0,13 E über dem nahen Stoff, die
                // Luft zwischen Arm und Rumpf war von vorn zu (Poncho-Dorf 0x51ed: bedeckte Breite der Taille +4,7…+12,7 %).
                if (typeof kern.armAnlage !== "function") throw new Error("MENSCH-GUSS: koerper-Kern ohne armAnlage — die Rumpf-Hülle weicht dem Arm (fail-closed)");
                let lageRumpfD = 0;
                for (let v = 0; v < H.dicke.length; v++) {
                    let wr = 0;
                    for (let c = 4 * v; c < 4 * v + 4; c++) if (skinJoints[siA[c]] === "torso" || skinJoints[siA[c]] === "mensch") wr += swA[c];
                    if (wr > 0.5 && H.dicke[v] > lageRumpfD) lageRumpfD = H.dicke[v];
                }
                const anlage = Float32Array.from(form);
                kern.armAnlage(B, [{ pos: form, idx, si: siA, sw: swA, n: form.length / 3, lage: lageRumpfD }], skinJoints);
                for (let i = 0; i < anlage.length; i++) anlage[i] = form[i] - anlage[i];
                __spreizPose(B, true);
                return { form, anlage };
            };
            mengenLeib = __mengenLeib(kern, B, dials, matFuer, animAhnH, skinJoints, fern, zeilenZiel, gestaltDerMenge);
            // DAS KLEID DER MENGE LIEGT ÜBER SEINER HAUT (w28-gestalt — derselbe Vertrag wie der Stoff aus der Haut der nahen Stufe,
            // `__lage` · `__hebung`): je Ecke ihr Weg von ihrer Haut = die Auflage ihrer Zone (Dicke und Weite, dieselbe Rechnung wie
            // `__mengenPrims`) längs ihrer Normale; der Relief-Leser liest an der Haut darunter und trägt den Stoff mit. Bis hier
            // las er die Hülle der Menge als nackte Haut: der Ärmel trat auf das Profil des nackten Arms, die Flanke hielt die Luft
            // der Ruhe (koerper `_armLuft`: der Stoff beider Seiten) zum Arm frei, die nah der Stoff füllt — der Rumpf des Satzes
            // stand schmal mit einer Lücke zum Arm, der nahe Leib breit mit anliegendem Arm.
            {
                const mg = mengenLeib.mesh.geometry,
                    msi = mg.attributes.skinIndex.array,
                    msw = mg.attributes.skinWeight.array,
                    H = __mengenHebung(mg.attributes.position.array, mg.index.array, mengenLeib.zone, mengenLeib.zonen, mengenLeib.prims);
                // EIN Netz, viele Kleider: die Anlage (koerper armAnlage) liest die Lage an den Rumpf-Ecken, nie die des Schuhs — die
                // Dicke ihres Stoffs ohne seine Weite, wie die nahe Stufe (`__lage` des Stoffs aus der Haut)
                let lageRumpf = 0;
                for (let v = 0; v < H.dicke.length; v++) {
                    let wr = 0;
                    for (let c = 4 * v; c < 4 * v + 4; c++) if (skinJoints[msi[c]] === "torso" || skinJoints[msi[c]] === "mensch") wr += msw[c];
                    if (wr > 0.5 && H.dicke[v] > lageRumpf) lageRumpf = H.dicke[v];
                }
                if (H.lageMax > 0) {
                    mengenLeib.mesh.userData.__lage = H.lageMax;
                    mengenLeib.mesh.userData.__lageRumpf = lageRumpf;
                    mengenLeib.mesh.userData.__hebung = H.heb;
                }
                // die Ecken der fallenden Röhre (`__mengenRock`) behalten ihre Lage aus dem Guss: weder das Relief noch das Schließen
                // der Spreizung legt den Rock auf das Bein (wie die nahe Stufe, `__stoffFaellt` nach dem Relief) — unten eingeblendet
                const roecke = mengenLeib.prims.filter((p) => p.rock),
                    mp = mg.attributes.position.array,
                    voxM = fern ? MENSCH_MENGE.voxFern : MENSCH_MENGE.vox;
                if (roecke.length) {
                    const w = new Float32Array(mp.length / 3);
                    for (let i = 0; i < w.length; i++)
                        for (const p of roecke)
                            if (Math.abs(__mengenRockAbstand(p, mp[i * 3], mp[i * 3 + 1], mp[i * 3 + 2])) < 0.75 * voxM) w[i] = Math.max(w[i], Math.min(1, (p.rock.y0 - mp[i * 3 + 1]) / p.rock.dy)); // prettier-ignore
                    mengenLeib.mesh.userData.__rockGuss = { w, pos: Float32Array.from(mp) };
                }
            }
            {
                const vox = fern ? MENSCH_MENGE.voxFern : MENSCH_MENGE.vox;
                const leibVon = (d2) => {
                    const B2 = kern.bauMensch(rohF);
                    kern.morphAuf(B2, d2);
                    for (const pn of kern.beckenTeile()) if (B2.parts[pn] && B2.parts[pn].material) B2.parts[pn].material = matFuer("shorts");
                    __spreizPose(B2, true);
                    // der Gelenk-Ahn eines Knotens dieses Leibs (derselbe Gang wie `animAhnH` über seinen Baum)
                    const namen2 = new Map([[B2.character, "mensch"]]);
                    for (const nm of skinJoints) if (nm !== "mensch" && B2.parts[nm]) namen2.set(B2.parts[nm], nm);
                    const ahn2 = (node) => {
                        for (let c = node; c; c = c.parent) if (namen2.has(c)) return namen2.get(c);
                        return "mensch";
                    };
                    const prims = __mengenPrims(kern, B2, d2, matFuer, ahn2, vox).prims;
                    // je Gelenk das Delta Spreiz → Ruhe dieses Leibs (derselbe Rückweg wie die Hüllen unten)
                    const inv2 = new THREE.Matrix4().copy(B2.character.matrixWorld).invert();
                    const knoten = skinJoints.map((nm) => (nm === "mensch" ? B2.character : B2.parts[nm] || null));
                    __spreizPose(B2, false);
                    const delta = knoten.map((nd) => (nd ? __spreizDelta(B2, inv2, nd) : new THREE.Matrix4()));
                    return { prims, delta };
                };
                raumTafel = __leibRaumTafel(kern, mengenLeib.mesh.geometry, mengenLeib.prims, dials, raumAchsen, leibVon, skinJoints, vox, mengenLeib.zone, mengenLeib.zonen);
            }
            __fettDepot(mengenLeib.mesh.geometry, fett, skinJoints);
            gebauteHuellen.push(mengenLeib.mesh);
            const fuss = [];
            for (const an of ["ankle1", "ankle-1"])
                if (B.parts[an]) B.parts[an].traverse((n) => n.isMesh && MENSCH_MENGE.klassen.includes(n.material.userData.__klasse) && fuss.push(n));
            sohlen.set(mengenLeib.mesh, fuss);
        }
        // 2) DIE KLEID-ZONEN (das Gesetz sagt WAS, der Ofen hebt es aus der Haut) — jede trägt den Ton ihres Platzes (mensch.K4):
        let zi = -1;
        for (const z of menge ? [] : kern.kleidZonen(dials) || []) {
            zi++;
            const km = "stoff_" + (z.hex >>> 0).toString(16);
            // STOFF-CHARAKTER (V18.464): rough je Schnitt aus der Gesetz-Zeile
            // (Lab getCloth verbatim) + Webungs-Art als must-ignore-Marker.
            KL[km] = { c: z.hex, r: typeof z.rough === "number" ? z.rough : 0.82, webe: z.webe || null, seh: "stoff" };
            // JEDES KLEID IST STOFF AUS DER HAUT (w28-leib-nah): eine Zone ohne Dicke hat keinen Weg mehr — bis hier blies der Ofen
            // sie als Voxel-Hülle über ihre Teil-Punkte auf (`backeHuelle`: der Poncho, zuletzt der Schuh). Laut, nie ein Ersatz.
            if (!(z.dicke > 0)) throw new Error("MENSCH-GUSS: die Kleid-Zone „" + z.schnitt + "“ trägt keine Dicke — jeder Stoff liegt um seine Dicke über der Haut (fail-closed)"); // prettier-ignore
            // der Schuh (die Zone mit Sohle) ist der Guss des Fußes, um seine Dicke gehoben: er entsteht bei der Fuß-Haut (unten)
            if (z.sohle) {
                schuh = { z, zi, km };
                continue;
            }
            // DER STOFF AUS DER HAUT (K45-2, das Lab-Gesetz `_garmentFromSkin`): der Stoff ist die Haut-Region der Teile seiner
            // Zone, um die Dicke entlang der Haut-Normale gehoben — mit denselben Gewichten (Haut und Stoff EIN
            // Verformungsfeld, kein Durchstoß in keiner Pose) und mit Säumen statt Ballon; die Haut darunter fällt.
            {
                // die Grobstufe wirft für die feine (S3): ihr gröberes Raster zieht die Haut der Glieder nach innen — ihr Stoff liegt
                // um das halbe Raster-Mehr weiter draußen, damit ihr Umriss den der feinen trägt (gate:kreatur-kosten DECKUNG)
                const dk = z.dicke + (fein ? 0.5 * 0.05 * (voxMul - 1) : 0);
                // die Linien des Kleids (w28-leib-nah): der Bund zwischen den Mitten seiner zwei Teile — die Hose endet oben an ihm,
                // das Oberteil unten `saum.tiefer` darunter; die Weite um die Mitte ihres Teils (der Poncho: die Hals-Wurzel)
                const mitte = (nm) => (hautTeile.find((t) => t.t === nm) || {}).c;
                const bundY = (b) => (b && mitte(b[0]) && mitte(b[1]) ? 0.5 * (mitte(b[0])[1] + mitte(b[1])[1]) : null);
                const linien = [];
                if (z.saum && bundY(z.saum.bund) !== null) linien.push({ y: bundY(z.saum.bund) - z.saum.tiefer, seite: 1 });
                if (z.bund && bundY(z.bund.bund) !== null) linien.push({ y: bundY(z.bund.bund) - z.bund.tiefer, seite: -1, unter: z.bund.unter || 0 });
                // DER OFFENE UMHANG (koerper KLEID `offen`): die lotrechte Ebene durch die Achse des Rumpfs, um `vor` nach vorn-seitlich
                // gerückt — der Stoff bleibt dahinter, vorn steht er offen (an der Schulter gefibelt)
                if (z.offen && z.saum && mitte(z.saum.bund[0])) {
                    const [nx, nz] = z.offen.n,
                        L = Math.hypot(nx, nz),
                        c = mitte(z.saum.bund[0]);
                    linien.push({ n: [nx / L, 0, nz / L], d: (nx * c[0] + nz * c[2]) / L + z.offen.vor, seite: -1 });
                }
                const weite = z.weite && mitte(z.weite.um) ? { um: mitte(z.weite.um), ab: z.weite.ab, bis: z.weite.bis, mehr: z.weite.mehr } : null;
                const aus = __stoffAusHaut(hautHuelle.geometry, hautTeile, (z.teile || []).concat(z.reicht || []), dk, { linien, weite });
                if (aus) {
                    tonStempel(aus.geo, kern.menschTon(null, zi));
                    const stoff = new THREE.Mesh(aus.geo, matFuer(km));
                    stoff.userData.__skinned = true;
                    stoff.userData.__huelle = true;
                    stoff.userData.__lage = dk; // die Lage über der Haut (koerper armAnlage: der Stoff weicht über der Haut)
                    stoff.userData.__hebung = aus.heb; // je Ecke der Weg von ihrer Haut (der Relief-Leser liest an ihr; fällt nach ihm)
                    stoff.userData.__weit = aus.weit; // der weite Stoff spannt sich über der Gestalt (`__stoffSpannt`)
                    // der Rock fällt als EINE Röhre über beide Beine (koerper KLEID `faellt`, `__stoffFaellt` nach dem Relief)
                    if (z.faellt && z.saum && bundY(z.saum.bund) !== null) stoff.userData.__faellt = { y0: bundY(z.saum.bund) - z.faellt.ab, mehr: z.faellt.mehr, luft: z.faellt.luft, ton: kern.menschTon(null, zi), km, ebene: ((l) => (l ? { n: [l.n[0], l.n[2]], d: l.d } : null))(linien.find((l) => l.n)) }; // prettier-ignore
                    ausHaut.add(stoff);
                    B.character.add(stoff);
                    stoff.position.set(0, 0, 0);
                    gebauteHuellen.push(stoff);
                    stoffAusHaut.push(aus.wahl);
                    stoffQuellen.push({ geo: aus.geo, quelle: aus.quelle });
                }
            }
        }
        // DER HALS ÜBER DEM KRAGEN (leib-ruhe 29): die Rampe des Kopfs beginnt über dem höchsten Kragen — Haut und Stoff gleich
        if (hautHuelle && stoffQuellen.length) __halsUeberKragen(kern.MENSCH_GESTALT.leibHaut, leib.rampe, hautHuelle.geometry, stoffQuellen);
        // DIE HAUT UNTER DEM STOFF (1310-15, Lehre 19): der Stoff aus der Haut deckt genau seine Region — ein Haut-Dreieck, dessen
        // drei Ecken er wählte, sieht niemand: es fällt, die Ecken werden verdichtet. Am Saum bleibt jedes Dreieck mit einer Ecke
        // im Freien (keine Lücke). Die Ecken werden in der Spreiz-Pose gemerkt, in der Haut und Stoff entstanden; geschnitten
        // wird nach der Rück-Transformation, wenn die geschlossene Haut ihr Volumen gegeben hat.
        let hautImStoff = null;
        if (hautHuelle && stoffAusHaut.length) {
            const pa = hautHuelle.geometry.attributes.position;
            const imStoff = (hautImStoff = new Uint8Array(pa.count));
            for (const wahl of stoffAusHaut) for (let i = 0; i < pa.count; i++) if (wahl[i]) imStoff[i] = 1;
        }

        // WAS GANZ IN EINER HÜLLE LIEGT (1310-15): jedes übrige starre Teil (gemalte Schatten, Gelenk-Kugeln …), dessen
        // Ecken alle im Feld der Haut liegen, liegt unter ihrer Fläche — es fällt aus dem Guss wie die
        // Quellen der Hülle. Hände und Haar liegen in keinem dieser Felder; das AUGE ist nie Haut (w21-leib-bau): die Grobstufe
        // gießt den Kopf in die EINE Haut, ihr Feld liest hier den nächsten Gitterpunkt (2,9 cm) — Iris und Pupille lagen dort
        // „innen" und fielen, der Augapfel stand weiß
        const augenTeil = new Set();
        for (const e of [B.augen.eyeL, B.augen.eyeR]) if (e) e.traverse((n) => augenTeil.add(n));
        B.character.traverse((node) => {
            if (!node.isMesh || !node.geometry || node.userData.__nichtGiessen || node.userData.__skinned || augenTeil.has(node)) return;
            tmpM.multiplyMatrices(invChar, node.matrixWorld);
            const pa = node.geometry.attributes.position;
            for (const F of felder.values()) {
                let ganz = pa.count > 0;
                for (let i = 0; i < pa.count && ganz; i++) {
                    tmpV.set(pa.getX(i), pa.getY(i), pa.getZ(i)).applyMatrix4(tmpM);
                    const a = Math.round((tmpV.x - F.lo[0]) / F.vox),
                        b = Math.round((tmpV.y - F.lo[1]) / F.vox),
                        c = Math.round((tmpV.z - F.lo[2]) / F.vox);
                    // innen: im Splat-Feld über dem Niveau, im Abstands-Feld der Haut (`sdf`, w21-leib-bau) darunter
                    const fw = a >= 0 && b >= 0 && c >= 0 && a < F.nx && b < F.ny && c < F.nz ? F.f[a + F.nx * (b + F.ny * c)] : NaN;
                    ganz = F.sdf ? fw < F.level : fw > F.level;
                }
                if (ganz) {
                    node.userData.__nichtGiessen = true;
                    break;
                }
            }
        });
        felder.clear();
        // ZURÜCK IN DIE DEFAULT-POSE: Gelenke restaurieren, je Gelenk das
        // Delta default×inv(spreiz) (Charakter-lokal), jeden Hüllen-Vertex
        // gewichtet transformieren (die eine LBS-Formel), Normalen frisch.
        __spreizPose(B, false);
        const delta = {};
        for (const [nd, nm] of nodeNameFuerHuelle) delta[nm] = __spreizDelta(B, invChar, nd);
        const deltaListe = skinJoints.map((nm) => delta[nm] || new THREE.Matrix4());
        const vSrc = new THREE.Vector3();
        const vAkk = new THREE.Vector3();
        const vTmp = new THREE.Vector3();
        // DIE SOHLE (Gelände H5, `__sohleFlach`): der Leib der Menge reicht in der Ruhe-Pose nie unter die Formen seiner Füße
        // (deren Unterkante der Stand trägt: footBelowAnkle unter dem Knöchel), beschuht oder bloß — darunter liegt er flach auf
        // ihr. Der Schuh der nahen Stufen trägt dieselbe Regel an seinem eigenen Guss (unten, bei der Fuß-Haut).
        const sohleY = new Map();
        for (const [mesh, quellen] of sohlen) {
            let y = Infinity;
            for (const q of quellen) {
                const M = new THREE.Matrix4().multiplyMatrices(invChar, q.matrixWorld);
                const qa = q.geometry.attributes.position;
                for (let i = 0; i < qa.count; i++) y = Math.min(y, vTmp.fromBufferAttribute(qa, i).applyMatrix4(M).y);
            }
            if (y < Infinity) sohleY.set(mesh, y);
        }
        for (const mesh of gebauteHuellen) {
            const sohle = sohleY.has(mesh) ? sohleY.get(mesh) : -Infinity;
            const pa = mesh.geometry.attributes.position;
            const si = mesh.geometry.attributes.skinIndex;
            const sw = mesh.geometry.attributes.skinWeight;
            const swA = sw.array,
                siA = si.array; // r128-sicher (getComponent gibt es erst später)
            // die Hebung des Stoffs aus der Haut (w28-leib-nah) geht als RICHTUNG mit in die Ruhe-Pose (dieselben Gewichte)
            const heb = mesh.userData.__hebung || null;
            for (let i = 0; i < pa.count; i++) {
                if (heb) {
                    vSrc.set(heb[i * 3], heb[i * 3 + 1], heb[i * 3 + 2]);
                    vAkk.set(0, 0, 0);
                    for (let k = 0; k < 4; k++) if (swA[i * 4 + k]) vAkk.addScaledVector(vTmp.copy(vSrc).transformDirection(deltaListe[siA[i * 4 + k]]), swA[i * 4 + k] * vSrc.length()); // prettier-ignore
                    heb.set([vAkk.x, vAkk.y, vAkk.z], i * 3);
                }
                vSrc.set(pa.getX(i), pa.getY(i), pa.getZ(i));
                vAkk.set(0, 0, 0);
                for (let k = 0; k < 4; k++) {
                    const w = swA[i * 4 + k];
                    if (!w) continue;
                    vTmp.copy(vSrc).applyMatrix4(deltaListe[siA[i * 4 + k]]);
                    vAkk.addScaledVector(vTmp, w);
                }
                pa.setXYZ(i, vAkk.x, __sohleFlach(vAkk.y, sohle), vAkk.z);
            }
            pa.needsUpdate = true;
            mesh.geometry.computeVertexNormals();
        }
        // DAS RELIEF DER GESTALT (w28-leib-kanon, koerper LEIB_RELIEF · `leibRelief` — der EINE Leser für JEDE Stufe): in der
        // Ruhe-Pose tritt jede Ecke der Haut, jedes Stoffs aus der Haut und des Leibs der Menge auf die Gestalt des Gesetzes —
        // die Glieder auf ihr Profil, der Rumpf um seine Lappen; der Guss davor trägt nur die Topologie. Nah, grob (der
        // Schatten-Zwilling der nahen) und Menge lesen dieselbe Liste: dieselbe Gestalt in jeder Stufe. Der Poncho ist seit
        // w28-leib-nah Stoff aus der Haut und liest das Relief wie jeder; der Schuh ist der Guss des Fußes (kein Glied der
        // Liste: der Fuß ist FORM, koerper MENSCH_GESTALT.fuss). Ohne das Gesetz kein Mensch (fail-closed).
        if (typeof kern.leibRelief !== "function") throw new Error("MENSCH-GUSS: koerper-Kern ohne leibRelief — die Gestalt folgt dem Gesetz (fail-closed)");
        {
            const lageR = {};
            for (const [nd, nm] of nodeNameFuerHuelle) {
                const e = tmpM.multiplyMatrices(invChar, nd.matrixWorld).elements;
                lageR[nm] = [e[12], e[13], e[14]];
            }
            for (const mesh of gebauteHuellen) {
                if (!(mesh === hautHuelle || ausHaut.has(mesh) || (mengenLeib && mesh === mengenLeib.mesh))) continue;
                const a = mesh.geometry.attributes;
                const vorLeser = ausHaut.has(mesh) ? Float64Array.from(a.position.array) : null;
                const heb = mesh.userData.__hebung || null;
                kern.leibRelief(a.position.array, a.normal.array, a.skinIndex.array, a.skinWeight.array, skinJoints, lageR, dials, mesh.userData.__lage || 0, heb);
                delete mesh.userData.__hebung;
                const RG = mesh.userData.__rockGuss;
                if (RG) {
                    const pp = a.position.array;
                    for (let i = 0; i < RG.w.length; i++) if (RG.w[i] > 0) for (let c = 0; c < 3; c++) pp[i * 3 + c] += RG.w[i] * (RG.pos[i * 3 + c] - pp[i * 3 + c]);
                    delete mesh.userData.__rockGuss;
                }
                if (vorLeser) __saumRingGlatt(mesh.geometry, vorLeser, STOFF_SAUM.nachLeser);
                if (heb && mesh.userData.__weit) __stoffSpannt(mesh.geometry, heb);
                a.position.needsUpdate = true;
                mesh.geometry.computeVertexNormals();
            }
        }
        // DER ROCK FÄLLT (leib-ruhe-1 14, koerper KLEID `faellt`): in der Ruhe-Pose, nach dem Relief, je Stoff mit `faellt` seine Röhre
        for (const stoff of ausHaut) {
            const F = stoff.userData.__faellt;
            if (!F) continue;
            delete stoff.userData.__faellt;
            const geo = __stoffFaellt(stoff.geometry, F.y0, F.mehr, F.luft, F.ebene);
            if (!geo) throw new Error("MENSCH-GUSS: der Rock der Zone fällt ohne seinen Rand (`__stoffFaellt`, fail-closed)");
            tonStempel(geo, F.ton);
            const rock = new THREE.Mesh(geo, matFuer(F.km));
            rock.userData.__skinned = true;
            rock.userData.__huelle = true;
            rock.userData.__lage = stoff.userData.__lage;
            B.character.add(rock);
            rock.position.set(0, 0, 0);
        }
        if (hautHuelle && hautImStoff) {
            const g = hautHuelle.geometry;
            const pa = g.attributes.position;
            const imStoff = hautImStoff;
            const alt = g.index.array;
            const neu = [];
            for (let t = 0; t < alt.length; t += 3)
                if (!(imStoff[alt[t]] && imStoff[alt[t + 1]] && imStoff[alt[t + 2]])) neu.push(alt[t], alt[t + 1], alt[t + 2]);
            const karte = new Int32Array(pa.count).fill(-1);
            let n = 0;
            for (const v of neu) if (karte[v] < 0) karte[v] = n++;
            const ng = new THREE.BufferGeometry();
            for (const name of Object.keys(g.attributes)) {
                const at = g.attributes[name];
                const arr = new at.array.constructor(n * at.itemSize);
                for (let i = 0; i < pa.count; i++)
                    if (karte[i] >= 0) for (let k = 0; k < at.itemSize; k++) arr[karte[i] * at.itemSize + k] = at.array[i * at.itemSize + k];
                ng.setAttribute(name, new THREE.BufferAttribute(arr, at.itemSize));
            }
            ng.setIndex(new THREE.BufferAttribute(Uint32Array.from(neu, (v) => karte[v]), 1));
            g.dispose();
            hautHuelle.geometry = ng;
        }
        // der Leib der Menge in der Ruhe-Pose: seine Farben (`__mengenFarben`); jedes Primitiv war nur seine Quelle
        if (mengenLeib) {
            const KT0 = kern.kopfToene(skinCol);
            const toene = {
                zonen: [lin(skinCol), lin(hairCol)].concat(mengenLeib.zonen.map((z) => lin(z.hex))),
                lippe: lin(KT0.lips),
                hoehle: lin(KT0.socket),
            };
            __mengenFarben(kern, mengenLeib, toene);
            if (!raumTafel) throw new Error("MENGEN-LEIB: die Vorlage ohne ihre Formziel-Tafel (fail-closed)");
            raumTafel = __leibRaumNaht(raumTafel, mengenLeib.quelle);
            B.character.traverse((n) => {
                if (n.isMesh && n !== mengenLeib.mesh) n.userData.__nichtGiessen = true;
            });
        }
    }
    // DIE KOPF-HAUT (Welle 5, „der Mensch nah: das Gesicht"): das Gesicht war ein Haufen einzelner Kugeln (Kiefer,
    // Kinn, Wangen, Masseter, Lippen — jede mit eigener Kante, der Kartoffel-Kopf der Tour). Wie beim Tier (V18.499)
    // gießt derselbe SDF-Guss die Haut- und Lippen-Kugeln des Kopfes (ohne die Augen-Gruppen: ihre Lider blinzeln) zu
    // EINER glatten Fläche im Kopf-Raum; die Lippe ist eine Farbe der Haut (Vertex, je Punkt das nächste Primitiv),
    // keine Wurst auf dem Gesicht. Nah UND grob (w28-gesicht-grob: dieselbe Haut, dieselbe Ton-Regel `hautTonAn`, dieselben Lider
    // und der Schatten auf dem Augapfel — die Grobstufe auf ihrem Raster); die Hand-Haut bleibt nah. Ohne Hüllen-Maschine
    // oder Gestalt-Tafel kein Mensch: LAUT (Integration W5-Körper; vorher fiel die Haut still weg — Kugel-Gesicht).
    const handMitte = {};
    // die Zone des Haars auf der Kopf-Haut (wo sie den Ton der Kappe trägt), für die Strähnen (`__streuGeo` `zone`)
    let haarZone = null;
    if (!menge) {
        if (typeof kern.surfaceNets !== "function" || !kern.MENSCH_GESTALT || !B.parts.head)
            throw new Error("MENSCH-HAUT: Hüllen-Maschine, MENSCH_GESTALT oder Kopf fehlt (fail-closed)");
        const kopf = B.parts.head;
        const KH = kern.MENSCH_GESTALT.kopfHaut;
        const augen = [B.augen.eyeL, B.augen.eyeR].filter(Boolean);
        const unterAuge = (n) => {
            for (let c = n; c; c = c.parent) if (augen.includes(c)) return true;
            return false;
        };
        B.character.updateMatrixWorld(true);
        // DAS HAAR ALS VOLUMEN (K57): die Kappe der Frisur (koerper haarKappe) gießt mit — über der Haarlinie der Haar-Ton
        // die Lider gehören zum Auge: das Augen-Raster (die Bake-Fabrik kennt nur die Klasse skin)
        const AR = kern.MENSCH_GESTALT.augeRaster;
        // DAS LID UMSCHREIBT SEINE SCHALE (w28-gesicht, koerper MENSCH_GESTALT.lidRaster): ein Netz mit Ecken AUF der Kugel liegt
        // zwischen ihnen INNERHALB (die Sagitta der Facette) — wo die Schale den Augapfel flach schneidet, griff das Lid um sie zu
        // kurz: an den Winkeln stand das Weiß als eckiger Lappen über den Rand (KOPF_SOLL lidSchulter). Der Ofen kennt sein
        // Raster: er gießt das Lid um `um` größer (1 ÷ (cos(π/w) · cos(π/2h)): die Mitte jeder Facette liegt auf der Schale des
        // Gesetzes, nie darunter) und auf dem Raster des Lids; `lidSoll` hält den Radius des Gesetzes für jeden Leser der Schale.
        // (die Grobstufe auf ihrem Raster `lidRaster.grob`, mit dessen `um`)
        const LRa = fein ? (kern.MENSCH_GESTALT.lidRaster || {}).grob : kern.MENSCH_GESTALT.lidRaster;
        if (!LRa || !(LRa.w >= 8) || !(LRa.h >= 6) || !(LRa.um >= 1)) throw new Error("MENSCH-HAUT: MENSCH_GESTALT.lidRaster fehlt (fail-closed)");
        const lidSoll = new Map();
        const lidRand = []; // [Lid, je Ecke der Faktor seines Rands am Augapfel]
        for (const n of ["lidTL", "lidBL", "lidTR", "lidBR"]) {
            const lid = B.parts[n];
            if (!lid) throw new Error("MENSCH-HAUT: das Lid " + n + " fehlt (fail-closed)");
            const alt = lid.geometry;
            lidSoll.set(lid, alt.parameters.radius);
            lid.geometry = new THREE.SphereGeometry(alt.parameters.radius * LRa.um, LRa.w, LRa.h);
            alt.dispose();
        }
        // DAS LID BESCHATTET DEN AUGAPFEL (mensch.K4 Staffel 1, koerper MENSCH_GESTALT.auge.schatten): je Ecke von Sklera und
        // Iris der senkrechte Abstand zur Fläche jedes Lids ihres Auges (Augen-Raum; unter dem Lid negativ) — darunter `tief`
        // ihres Tons, im Saum weich auf ihn. Vorher stand der Augapfel unter dem Lid weiß wie in der Lidspalte: auf 6 m las das
        // Auge als weißer Fleck mit Punkt, und wo das Lid ihn deckt, gehörte das Pixel dem Lid.
        const AS = kern.MENSCH_GESTALT.auge.schatten;
        if (!AS || !(AS.saum > 0) || !(AS.tief >= 0)) throw new Error("MENSCH-HAUT: auge.schatten fehlt (fail-closed)");
        const LR = kern.MENSCH_GESTALT.auge.lidRand;
        if (!LR || !(LR.saum > 0) || !(LR.tief >= 0)) throw new Error("MENSCH-HAUT: auge.lidRand fehlt (fail-closed)");
        for (const [eye, oben, unten] of [
            [B.augen.eyeL, B.parts.lidTL, B.parts.lidBL],
            [B.augen.eyeR, B.parts.lidTR, B.parts.lidBR],
        ]) {
            const lider = [oben, unten].map((l) => {
                const r = lidSoll.get(l);
                return { l, c: l.position, a: r * l.scale.x, b: r * l.scale.y, cz: r * l.scale.z, s: l === oben ? -1 : 1 };
            });
            const v = new THREE.Vector3();
            for (const m of eye.children) {
                const kl = m.isMesh && m.material && m.material.userData ? m.material.userData.__klasse : null;
                if (kl !== "eye" && kl !== "iris") continue;
                const pa = m.geometry.attributes.position;
                const c0 = lin(KL[kl].c);
                const col = new Float32Array(pa.count * 3);
                m.updateMatrix();
                for (let i = 0; i < pa.count; i++) {
                    v.fromBufferAttribute(pa, i).applyMatrix4(m.matrix);
                    let f = 1;
                    for (const L of lider) {
                        const q = 1 - ((v.x - L.c.x) / L.a) ** 2 - ((v.z - L.c.z) / L.cz) ** 2;
                        if (q <= 0) continue;
                        // die Fläche des Lids über (unter) der Ecke: Abstand > 0 in der Lidspalte
                        const d = L.s * (v.y - (L.c.y + L.s * L.b * Math.sqrt(q)));
                        const t = Math.min(1, Math.max(0, d / AS.saum));
                        f = Math.min(f, AS.tief + (1 - AS.tief) * t * t * (3 - 2 * t));
                    }
                    col.set([c0[0] * f, c0[1] * f, c0[2] * f], i * 3);
                }
                m.geometry.setAttribute("color", new THREE.BufferAttribute(col, 3));
            }
            // DER RAND DES LIDS (koerper auge.lidRand): wo die Haut des Lids den Augapfel berührt (die Wimpern-Linie, die Falte
            // zwischen Lid und Auge), trägt sie `tief` ihres Tons, im Saum (Abstand zur Fläche des Augapfels, Augen-Raum) weich
            // auf ihn
            const ball = eye.children.find((m) => m.isMesh && m.material.userData.__klasse === "eye");
            const rb = ball.geometry.parameters.radius,
                bs = ball.scale;
            for (const l of [oben, unten]) {
                l.updateMatrix();
                const pa = l.geometry.attributes.position;
                const rand = new Float32Array(pa.count);
                for (let i = 0; i < pa.count; i++) {
                    v.fromBufferAttribute(pa, i).applyMatrix4(l.matrix);
                    const d = (Math.hypot(v.x / (rb * bs.x), v.y / (rb * bs.y), v.z / (rb * bs.z)) - 1) * rb;
                    const t = Math.min(1, Math.max(0, d / LR.saum));
                    rand[i] = LR.tief + (1 - LR.tief) * t * t * (3 - 2 * t);
                }
                lidRand.push([l, rand]); // seine Farbe ist der Ton der Kopf-Haut an seinem Ort (unten, mit ihr)
            }
        }
        const kappen = kern.haarKappe(dials).map((k) => {
            const m = new THREE.Mesh(new THREE.SphereGeometry(k.r, 8, 6), matFuer("haarKappe"));
            m.position.set(k.c[0], k.c[1], k.c[2]);
            m.scale.set(k.sc[0], k.sc[1], k.sc[2]);
            kopf.add(m);
            return m;
        });
        kopf.updateMatrixWorld(true);
        // DIE HAUT DES KOPFS IST DIE HAUT DES LEIBS (w21-leib-bau): gegossen im EINEN Feld (`__leibHaut`, das feine Raster über der
        // Naht im Hals) — hier nur in den Kopf-Raum gelegt (der Kopf trägt sie starr) und gefärbt. Die Töne wählt das nächste
        // Primitiv: Kopf, Kappe und — unter dem Kinn — die Teile des Halses, die das feine Raster mit trägt
        if (!leib || !leib.kopf) throw new Error("MENSCH-HAUT: die Haut des Kopfs fehlt im Guss des Leibs (fail-closed)");
        const LK = leib.kopf;
        const prims = __tierPrims(B.character, kopf, (n) => (LK.hals.has(n) ? true : !unterAuge(n) && kopf !== n && (() => { for (let c = n; c; c = c.parent) if (c === kopf) return true; return false; })()), KH.vox, KH.blend, () => null, ["skin", "lips", "haarKappe", "shorts", "joint"], true); // prettier-ignore
        // DIE HÖHLE IST HAUT (A4, KOPF_SOLL hoehleL/hoehleA im BILD): ihr Ton (koerper kopfToene) stand auf einer eigenen Kugel
        // HINTER der Kopf-Haut — das Bild zeigte um das Auge den Wangen-Ton. Die Höhlen-Kugeln (Klasse socket, die Ohrmuschel
        // eingeschlossen) formen nichts mehr und werden nicht gegossen: sie sind die Ton-Zone der Haut (hoehleSaum, unten).
        const hoehlen = __tierPrims(kopf, kopf, (n) => !unterAuge(n), KH.vox, KH.blend, () => null, ["socket"], true);
        if (hoehlen.length < 2) throw new Error("MENSCH-HAUT: die Höhlen-Kugeln (Klasse socket) fehlen (fail-closed)");
        for (const h of hoehlen) h.node.userData.__nichtGiessen = true;
        for (const m of kappen) kopf.remove(m);
        // die gemalten Falten (Nasolabial-Stäbe, Philtrum: Klasse shadow) stünden als Stäbe auf der glatten Haut — sie fallen
        kopf.traverse((n) => {
            if (n.isMesh && n.material.userData.__klasse === "shadow" && !unterAuge(n)) n.userData.__nichtGiessen = true;
        });
        if (prims.length < 2) throw new Error("MENSCH-HAUT: der Kopf trägt keine Haut-Primitive");
        // die Fläche in den Kopf-Raum: zeichen-lokal → Kopf
        const zuKopf = new THREE.Matrix4().copy(kopf.matrixWorld).invert().multiply(B.character.matrixWorld);
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(Float32Array.from(LK.pos), 3).applyMatrix4(zuKopf));
        geo.setIndex(new THREE.BufferAttribute(LK.idx, 1));
        // DAS GESICHT IST EIN NETZ MIT SCHLEIFEN (tag 22, koerper `gesichtNetz`): an der nahen Stufe fällt die Haut des Felds im
        // Gesicht, das Netz tritt an ihre Stelle (seine Ecken hinten an die der Haut gehängt, sie färbt dieselbe Regel); nach dem
        // Färben wird es ein eigener Körper (fest: der Kollaps der Kopf-Haut berührt seine Ringe nie). JEDE STUFE (tag 24): die grobe
        // trägt dasselbe Netz in ihrer Weite (`GESICHT_NETZ.grob`) — bis hier zeichnete L1 das Gesicht aus dem Raster des Felds
        const netz = __gesichtNetzEin(kern, kopf, geo, zuKopf, LK, fein);
        geo.computeVertexNormals();
        // je Vertex die Farbe des nächsten Primitivs (normierter Abstand |Mi·p|/r − 1), linear wie das Material
        const farbeVon = new Map();
        // das Lippenrot der Fläche trägt den Stoff der Lippe (ihre Marke: die Oberlippe, nie gegossen)
        const lippe = { node: B.augen.upperLipRef };
        farbeVon.set(lippe, [lippe.node.material.color.r, lippe.node.material.color.g, lippe.node.material.color.b]);
        for (const p of prims.concat(hoehlen)) {
            const c = p.node.material.color;
            farbeVon.set(p, [c.r, c.g, c.b]);
        }
        // die Mund-Linie liegt zwischen den Lippen-Mitten (Kopf-Raum), ihre Breite ist ein Bruchteil der Lippen-Höhe
        const oL = B.augen.upperLipRef,
            uL = B.augen.lowerLipRef;
        const mundY = (oL.position.y + uL.position.y) / 2,
            mundH = Math.abs(oL.position.y - uL.position.y);
        // DER SAUM DER HÖHLE (A4, koerper MENSCH_GESTALT.kopfHaut.hoehleSaum): die Höhlen-Kugel liegt unter Braue und Wange — die
        // Haut trägt ihren Ton, so weit sie innerhalb hoehleSaum Halbachsen über ihrem Rand liegt (der Ring um das Auge, die
        // Muschel des Ohrs); die Lippe bleibt Lippe. Ohne Saum keine Höhle (fail-closed).
        if (!(KH.hoehleSaum >= 0)) throw new Error("MENSCH-HAUT: kopfHaut.hoehleSaum fehlt (fail-closed)");
        // DER BRAUEN-BOGEN (mensch.K4): die Höhle beginnt unter ihm — so weit um die Braue (Kopf-Raum) trägt die Haut keinen Ton
        // der Höhle (die Haut des Bogens zwischen Brauen-Haar und Lid-Falte)
        if (!(KH.brauBogen >= 0)) throw new Error("MENSCH-HAUT: kopfHaut.brauBogen fehlt (fail-closed)");
        if (!(KH.haarVor >= 0)) throw new Error("MENSCH-HAUT: kopfHaut.haarVor fehlt (fail-closed)");
        // DIE BRAUE IST EIN TON DER HAUT (mensch.K4 Staffel 1, das Gesicht auf 6 m): unter den Brauen-Haaren (die Gruppen
        // browL/browR des Baums) trägt die Haut den Ton der Braue (koerper `brauTon`: das Haar über der Haut) — die Ellipse um
        // ihre Haare im Kopf-Raum, um `brauSaum` [seitlich, Höhe] weiter (die Braue reicht über die Lidspalte hinaus); von fern
        // liest die Braue als Fläche, nie als fünf Striche unter einem Bildpunkt. Die Haare bleiben (nah).
        const BS = KH.brauSaum;
        if (!(Array.isArray(BS) && BS[0] >= 0 && BS[1] >= 0)) throw new Error("MENSCH-HAUT: kopfHaut.brauSaum fehlt (fail-closed)");
        const brauLin = lin(kern.brauTon(skinCol, hairCol));
        const kopfInv = new THREE.Matrix4().copy(kopf.matrixWorld).invert();
        const brauen = [B.augen.browL, B.augen.browR].filter(Boolean).map((g) => {
            const bb = new THREE.Box3();
            const v = new THREE.Vector3();
            g.traverse((n) => {
                if (!n.isMesh) return;
                const p = n.geometry.attributes.position;
                const M = new THREE.Matrix4().multiplyMatrices(kopfInv, n.matrixWorld);
                for (let k = 0; k < p.count; k++) bb.expandByPoint(v.fromBufferAttribute(p, k).applyMatrix4(M));
            });
            const c = bb.getCenter(new THREE.Vector3()),
                h = bb.getSize(new THREE.Vector3()).multiplyScalar(0.5);
            return { c, hx: h.x + BS[0], hy: h.y + BS[1], z0: bb.min.z - 3 * BS[1] };
        });
        if (brauen.length < 2) throw new Error("MENSCH-HAUT: die Brauen (browL/browR) fehlen (fail-closed)");
        // die Ellipse der Brauen, um m (Kopf-Raum) in jeder Richtung weiter: m = 0 die Braue, m = brauBogen ihr Bogen
        const imBrau = (x, y, z, m) => brauen.some((b) => z > b.z0 - m && ((x - b.c.x) / (b.hx + m)) ** 2 + ((y - b.c.y) / (b.hy + m)) ** 2 < 1);
        const ML = kern.KOPF_TON && kern.KOPF_TON.mundLinie;
        if (!Array.isArray(ML) || ML.length !== 3) throw new Error("MENSCH-HAUT: KOPF_TON.mundLinie fehlt (fail-closed)");
        const pa = geo.attributes.position;
        const col = new Float32Array(pa.count * 3);
        // je Ecke ihr Ton (mensch.K4, koerper `menschTon`): Haut, Lippe (die Mund-Linie eingeschlossen), Höhle, Braue, Haar-Kappe
        const ton = new Float32Array(pa.count);
        // DAS NÄCHSTE PRIMITIV einer Liste an (x, y, z) (normierter Abstand |Mi·p|/r − 1) und sein Abstand: sein Stoff färbt die
        // Haut dort — und die Kappe begrenzt das Haar (`haarZone`: die Strähnen liegen, wo die Haut den Ton der Kappe trägt)
        const naechstes = (liste, x, y, z) => {
            let best = liste[0],
                bd = Infinity;
            for (const p of liste) {
                // (die Fläche des Gesichts: ihr Abstand in Einheiten einer Form des Gesichts, 0,15 — auf ihr 0 wie jede Form auf ihrer Haut)
                if (p.flaeche) {
                    const df = __gesichtFlaecheAn(p.flaeche, x, y, z) / (0.15 * p.flaeche.s);
                    if (df < bd) [bd, best] = [df, p];
                    continue;
                }
                const m = p.Mi;
                const qx = m[0] * x + m[4] * y + m[8] * z + m[12],
                    qy = m[1] * x + m[5] * y + m[9] * z + m[13],
                    qz = m[2] * x + m[6] * y + m[10] * z + m[14];
                // DIE GRENZE DES HAARS (koerper `haarGrenze`, Kopf-Raum): unter ihr zählt die Kappe nicht — die Haut trägt dort den Ton
                // der Form des Gesichts, nie den des Haars (die Kappe ist ein volles Ellipsoid: ihr Ort im Kopf-Raum aus Lage und Skala)
                if (p.kappe && __unterHaarGrenze(kern, p, x, y, z)) continue;
                // ÜBER DER LINIE WÄCHST DAS HAAR (koerper `kopfHaut.haarVor`): die Kappe zählt dort um haarVor ihres Radius näher — die
                // Haut über der Linie trägt ihren Ton bis an den Ansatz, auch wo die Stirn vor ihr Ellipsoid tritt (KOPF_SOLL haarDeckung)
                const d = Math.sqrt(qx * qx + qy * qy + qz * qz) / p.r - 1 - (p.kappe ? KH.haarVor : 0);
                if (d < bd) {
                    bd = d;
                    best = p;
                }
            }
            return [best, bd];
        };
        for (const p of prims) if (p.node.material.userData.__klasse === "haarKappe") p.kappe = p.node;
        haarZone = (x, y, z) => naechstes(prims, x, y, z)[0].node.material.userData.__klasse === "haarKappe";
        // DIE HÖHLE VON VORN (w28-iris-frei): vor der Mitte ihrer Kugel ist die Höhle ihre ÖFFNUNG — die Ellipse der Kugel quer zum
        // Blick, gleich wie weit vorn die Haut steht (die Öffnung der Orbita, 40 × 35 mm am Augapfel von 24 mm). Der Saum misst
        // den Abstand im Raum: seit die Lider Schalen vor dem Augapfel sind und Braue und Wange vor seiner Fläche stehen
        // (w28-gesicht, w28-wange), liegt die Haut um das Auge vorn 1,4 Halbachsen vor der flachen Kugel — den Ton trugen nur noch
        // 13 Ecken je Seite am äußeren Augenwinkel und 7 von 374 vorderen Lid-Ecken, im Bild der Kamera des Spiels zwei Flecken im
        // Streiflicht (mensch.K4#1 hoehleL 0,04 · hoehleA 7,87–10,2 gegen [−12; 0] · [−2; 6]). Die Kugel am Auge: die nächste.
        const orbita = [B.augen.eyeL, B.augen.eyeR].filter(Boolean).map((e) => {
            const w = new THREE.Vector3().setFromMatrixPosition(e.matrixWorld).applyMatrix4(kopfInv);
            return naechstes(hoehlen, w.x, w.y, w.z)[0];
        });
        const inOrbita = (x, y, z) =>
            orbita.some((p) => {
                const m = p.Mi;
                const qz = m[2] * x + m[6] * y + m[10] * z + m[14];
                return qz > 0 && Math.hypot(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13]) < p.r;
            });
        // DER TON DER HAUT AN EINEM ORT (Kopf-Raum) → [Farbe, Ton]: die EINE Regel für die Kopf-Haut und die Lider
        // (die Ecke des Netzes IST die Haut des Gesichts: ihr Stoff ist der der Fläche, nie der einer Kugel dahinter — die Höhle,
        // in der der Lidrand liegt, färbte sonst die ganze Augen-Schleife)
        const flaecheP = prims.find((p) => p.flaeche);
        const hautTonAn = (x, y, z, imNetz) => {
            let [best] = imNetz && flaecheP ? [flaecheP] : naechstes(prims, x, y, z);
            // DIE FLÄCHE DES GESICHTS TRÄGT IHRE TÖNE (koerper `gesichtFlaecheTon`): das Lippenrot bis an seine Grenze (der Amorbogen), das Nasenloch
            // (die Ecke des Netzes trägt ihren Ton selbst: `netzTon`)
            if (best.flaeche && !imNetz) {
                const tf = __gesichtFlaecheTonAn(best.flaeche, x, y, z);
                if (tf === "lips") best = lippe;
                else if (tf === "socket") best = naechstes(hoehlen, x, y, z)[0];
            }
            const [hoehle, hd] = naechstes(hoehlen, x, y, z);
            // (das Netz formt die Höhle selbst — Lidfurche, Deckfalte, Verdeckung —, sein Ton bleibt Haut: `imNetz`)
            if (!imNetz && (hd < KH.hoehleSaum || inOrbita(x, y, z)) && best.node.material.userData.__klasse !== "lips" && !imBrau(x, y, z, KH.brauBogen)) best = hoehle;
            const kl = best.node.material.userData.__klasse;
            if (kl !== "lips" && kl !== "haarKappe" && imBrau(x, y, z, 0)) return [brauLin, kern.menschTon("braue")];
            // die Mund-Linie: auf der Lippe, in der Höhe zwischen den Lippen-Mitten — die dunkle rote Innenlippe (koerper
            // KOPF_TON.mundLinie, je Kanal ein Anteil der Lippe)
            const fb = farbeVon.get(best);
            const spalt = kl === "lips" && Math.abs(y - mundY) < KH.mundSpalt * mundH;
            return [spalt ? fb.map((x, c) => x * ML[c]) : fb, kern.menschTon(kl)];
        };
        // DER TON DER ECKE DES NETZES (koerper `gesichtNetz` ton): 1 das Lippenrot, 4 der Spalt der Lippen, 2 das Nasenloch, 3 der Lidrand
        // (die Haut am Ort, dunkler — die Wimpern-Linie oben; 5 unten mit dem Anteil der Wimpern), 0 die Haut am Ort
        const netzTon = (i, x, y, z) => {
            const k = netz.ton[i - netz.n0];
            if (k === 1 || k === 4) return [k === 4 ? farbeVon.get(lippe).map((v, c) => v * ML[c]) : farbeVon.get(lippe), kern.menschTon("lips")];
            if (k === 2) {
                const h = naechstes(hoehlen, x, y, z)[0];
                return [farbeVon.get(h), kern.menschTon("socket")];
            }
            const r = hautTonAn(x, y, z, true);
            if (k === 5 && !(KH.lidRandUnten >= 0 && KH.lidRandUnten <= 1)) throw new Error("MENSCH-HAUT: kopfHaut.lidRandUnten fehlt (fail-closed)");
            const f = k === 3 ? KH.lidRandTon : k === 5 ? 1 - (1 - KH.lidRandTon) * KH.lidRandUnten : 1;
            return f !== 1 ? [r[0].map((v) => v * f), r[1]] : r;
        };
        for (let i = 0; i < pa.count; i++) {
            const [c, t] = netz && i >= netz.n0 ? netzTon(i, pa.getX(i), pa.getY(i), pa.getZ(i)) : hautTonAn(pa.getX(i), pa.getY(i), pa.getZ(i));
            col.set(c, i * 3);
            ton[i] = t;
        }
        // DIE VERDECKUNG DER KOPF-HAUT (mensch.K4 Staffel 1, koerper MENSCH_GESTALT.kopfHaut.verdeckung): was die Haut selbst
        // verdeckt — die Falte unter der Nase, die Mund-Linie, der Winkel des Auges —, empfängt weniger Licht; die Kaskade wirft im
        // Gesicht keinen Millimeter (Lehre 19: was die Karte des Labors trägt, trägt kartenlos der Vertex). Je Ecke tastet das Feld,
        // aus dem die Haut wuchs (`Fk`), entlang seines Gradienten (`__feldVerdeckung`); über `frei` trägt die Ecke ihren Ton genau.
        // Vorher lag der Sims der Oberlippe unter der Nase im vollen Licht der Mittags-Sonne, heller als die Wange im Schatten der
        // Braue: auf 6 m las der Mund ΔL* −2,2 statt dunkler (KOPF_SOLL lippeL ≤ −4). JE KANAL (`kanal`, w4-mensch-gesicht): die
        // Haut streut Rot unter der Fläche am weitesten, die Falte nimmt jedem Kanal nur seinen Anteil, der Überhang (die Nase über
        // der Oberlippe) alle ganz — vorher nahm die Falte alle ganz: die Mund-Linie trug Ecken (0, 0, 0) und las im richtig
        // belichteten Bild grau (0,7 m lippeA 3,36 < 4).
        const VD = KH.verdeckung;
        const VK = VD && VD.kanal;
        if (!VD || !(VD.schritt > 0) || !(VD.stufen >= 1) || !(VD.staerke >= 0) || !(VD.frei > 0) || !(VD.oben >= 0))
            throw new Error("MENSCH-HAUT: kopfHaut.verdeckung fehlt (fail-closed)");
        if (!Array.isArray(VK) || VK.length !== 3 || !VK.every((k) => k >= 0 && k <= 1))
            throw new Error("MENSCH-HAUT: kopfHaut.verdeckung.kanal fehlt (fail-closed)");
        // das Feld des Gusses liegt zeichen-lokal (w21-leib-bau): je Ecke ihre Lage dort, der Schritt in Leib-Einheiten (die Kopf-Skala)
        const VDl = Object.assign({}, VD, { schritt: VD.schritt * (LK.vox / KH.vox) });
        for (let i = 0; i < pa.count; i++) {
            const lp = netz ? netz.posZ : LK.pos;
            // (eine Ecke des Netzes IM Feld — der Lidrand, die Lidfurche, der Spalt: das Netz liegt dort hinter der Fläche des Rasters —
            // tastet kein Feld: ihre Verdeckung ist ihre Form im Licht)
            // (tag 23: und jede Ecke, die mehr als eine Zelle VOR dem Feld liegt — die Lider vor seiner Augen-Schale: das Feld
            // tastete dort seine eigene Höhle und legte dunkle Ringe um jedes Auge)
            if (netz && i >= netz.n0 && Math.abs(__feldWert(LK.feld, LK.vox, lp[i * 3], lp[i * 3 + 1], lp[i * 3 + 2])) > LK.vox) continue;
            const ao = __feldVerdeckung(LK.feld, LK.vox, lp[i * 3], lp[i * 3 + 1], lp[i * 3 + 2], VDl);
            for (let c = 0; c < 3; c++) if (ao[c] < VD.frei) col[i * 3 + c] *= ao[c];
        }
        geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
        geo.setAttribute("aTon", new THREE.BufferAttribute(ton, 1));
        // DAS LID TRÄGT DEN TON DER HAUT AN SEINEM ORT (w28-gesicht): es ist Haut des Gesichts — Höhle, wo die Haut um das Auge
        // die Höhle trägt, sonst Haut, samt der Verdeckung des Felds (die Braue über ihm) und dem Rand am Augapfel. Bis hier trug
        // jedes Lid den hellen Haut-Ton: in der dunkleren Höhle las die Lid-Schale als helle Scheibe um das Auge. Braue, Lippe
        // und Haar sind nie Lid (ihre Zonen gelten der Fläche des Kopfs).
        {
            const vonKopf = new THREE.Matrix4().copy(zuKopf).invert();
            const hautLin = lin(KL.skin.c);
            const tonHaut = kern.menschTon("skin"),
                tonHoehle = kern.menschTon("socket");
            const w = new THREE.Vector3(),
                q = new THREE.Vector3();
            for (const [l, rand] of lidRand) {
                const M = new THREE.Matrix4().multiplyMatrices(kopfInv, l.matrixWorld);
                const lp = l.geometry.attributes.position;
                const lc = new Float32Array(lp.count * 3),
                    lt = new Float32Array(lp.count);
                for (let i = 0; i < lp.count; i++) {
                    w.fromBufferAttribute(lp, i).applyMatrix4(M);
                    const [c, t] = hautTonAn(w.x, w.y, w.z, !!netz);
                    const hoehle = t === tonHoehle;
                    const cc = hoehle ? c : hautLin;
                    q.copy(w).applyMatrix4(vonKopf);
                    const ao = __feldVerdeckung(LK.feld, LK.vox, q.x, q.y, q.z, VDl);
                    for (let k = 0; k < 3; k++) lc[i * 3 + k] = cc[k] * rand[i] * (ao[k] < VD.frei ? ao[k] : 1);
                    lt[i] = hoehle ? tonHoehle : tonHaut;
                }
                l.geometry.setAttribute("color", new THREE.BufferAttribute(lc, 3));
                l.geometry.setAttribute("aTon", new THREE.BufferAttribute(lt, 1));
            }
        }
        if (netz) {
            // das Netz wird ein eigener Körper: seine Ecken und Dreiecke liegen hinter denen der Haut
            // (die Naht: ein Streifen-Dreieck auf einer Ecke der Haut trägt ihre Kopie — Lage, Ton und Normale der Haut, gerechnet
            // über beide Seiten der Naht)
            const ix = geo.index.array,
                netzGeo = new THREE.BufferGeometry(),
                nNetz = geo.attributes.position.count - netz.n0,
                kopie = [],
                kopieVon = new Map();
            const nI = Uint32Array.from(ix.subarray(netz.iAlt), (v) => (v >= netz.n0 ? v - netz.n0 : nNetz + (kopieVon.has(v) ? kopieVon.get(v) : kopieVon.set(v, kopie.push(v) - 1).get(v))));
            for (const k of ["position", "normal", "color", "aTon"]) {
                const a = geo.attributes[k],
                    s = a.itemSize,
                    arr = new Float32Array((nNetz + kopie.length) * s);
                arr.set(a.array.subarray(netz.n0 * s));
                kopie.forEach((v, i) => arr.set(a.array.subarray(v * s, v * s + s), (nNetz + i) * s));
                netzGeo.setAttribute(k, new THREE.BufferAttribute(arr, s));
            }
            netzGeo.setIndex(new THREE.BufferAttribute(nI, 1));
            for (const k of Object.keys(geo.attributes)) {
                const a = geo.attributes[k];
                geo.setAttribute(k, new THREE.BufferAttribute(a.array.slice(0, netz.n0 * a.itemSize), a.itemSize));
            }
            geo.setIndex(new THREE.BufferAttribute(ix.slice(0, netz.iAlt), 1));
            // DAS NETZ HÄNGT AN DEN GELENKEN DES GESICHTS (tag 25, koerper `gesichtNetz` lid · kiefer): je Ecke der Kopf, der Unterkiefer
            // (die Unterlippe, das Kinn, die Wange zum Teil) und das Lid ihrer Seite (der obere Lidrand und der Tarsus) — der Mund öffnet
            // und das Lid schließt als Bewegung DIESES Netzes (bis hier stand es starr am Kopf, der Lidschlag war die Schale dahinter).
            // Es liegt im Raum des Leibs und reist im geskinnten Eimer der Haut (kein Zeichen-Aufruf mehr; die Naht trägt der Kopf).
            const gelenk = (nm) => (skinJoints.indexOf(nm) < 0 ? skinJoints.push(nm) - 1 : skinJoints.indexOf(nm));
            const jK = gelenk("head"), jU = gelenk("kiefer"), jL = gelenk("lidTL"), jR = gelenk("lidTR"); // prettier-ignore
            const zuLeib = new THREE.Matrix4().copy(B.character.matrixWorld).invert();
            const haengen = (g, gewicht) => {
                const n = g.attributes.position.count, si = new Float32Array(n * 4), sw = new Float32Array(n * 4); // prettier-ignore
                for (let i = 0; i < n; i++) {
                    const [wU, wL, jl] = gewicht(i), wK = Math.max(0, 1 - wU - wL); // prettier-ignore
                    si.set([jK, jU, jl, jK], i * 4);
                    sw.set([wK, wU, wL, 0], i * 4);
                }
                g.setAttribute("skinIndex", new THREE.BufferAttribute(si, 4));
                g.setAttribute("skinWeight", new THREE.BufferAttribute(sw, 4));
            };
            haengen(netzGeo, (i) => (i < nNetz ? [netz.kiefer[i], Math.abs(netz.lid[i]), netz.lid[i] < 0 ? jL : jR] : [0, 0, jK]));
            netzGeo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(zuLeib, kopf.matrixWorld));
            const netzKoerper = new THREE.Mesh(netzGeo, matFuer("haut"));
            netzKoerper.userData.__gesichtNetz = true;
            netzKoerper.userData.__amKopf = true;
            B.character.add(netzKoerper);
            // DER MUNDRAUM (tag 25, koerper `mundRaum`): Zahnbögen, Zunge und Höhle aus dem Gesetz des Leibs (Alter und die Saat der Gestalt `gestaltSaat` — der Ofen liest den Samen nie: Milch-,
            // bleibendes Gebiss, Lücken im Alter), gegossen wie das Netz — die oberen Zähne am Kopf, die unteren und die Zunge am Kiefer,
            // die Höhle zwischen beiden. Die Töne sind die des Gesetzes (Zahn und Zahnfleisch, Zunge, Höhle); der Zahn trägt den Ton
            // des Auges (die Palette des Leibs tönt ihn nicht), das Übrige den der Lippe. Die Menge trägt keinen Mund.
            const MR = kern.mundRaum(B.gesicht, dials, kern.gestaltSaat(dials), fein);
            if (!MR || !(MR.dreiecke > 0)) throw new Error("MUNDRAUM: das Gesetz lieferte keinen Mund (fail-closed)");
            const mundGeo = new THREE.BufferGeometry();
            mundGeo.setAttribute("position", new THREE.BufferAttribute(MR.pos, 3));
            mundGeo.setIndex(new THREE.BufferAttribute(MR.idx, 1));
            const mFarbe = kern.MUND_GESETZ.farbe.map(lin),
                mCol = new Float32Array(MR.ton.length * 3),
                mTon = new Float32Array(MR.ton.length);
            for (let i = 0; i < MR.ton.length; i++) {
                mCol.set(mFarbe[MR.ton[i]], i * 3);
                mTon[i] = kern.menschTon(MR.ton[i] === 0 ? "eye" : "lips");
            }
            mundGeo.setAttribute("color", new THREE.BufferAttribute(mCol, 3));
            mundGeo.setAttribute("aTon", new THREE.BufferAttribute(mTon, 1));
            haengen(mundGeo, (i) => [MR.kiefer[i], 0, jK]);
            mundGeo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(zuLeib, B.gesicht.matrixWorld));
            mundGeo.computeVertexNormals();
            const mundKoerper = new THREE.Mesh(mundGeo, matFuer("haut"));
            mundKoerper.userData.__mundRaum = MR.gebiss.zahl;
            mundKoerper.userData.__amKopf = true;
            B.character.add(mundKoerper);
        }
        const kopfHaut = new THREE.Mesh(geo, matFuer("haut")); // Kopf-lokal gebacken (Identität)
        kopfHaut.userData.__huelle = true;
        LK.mesh = kopfHaut;
        kopf.add(kopfHaut);
        // DIE HAND-HAUT: Handfläche, Finger (Zylinder als Ellipsoide) und Daumen werden EINE Fläche je Hand — vorher
        // hingen vier Zylinder-Stäbe an einer Kugel (die Rechen-Hand der Tour).
        const HH = kern.MENSCH_GESTALT.handHaut;
        for (const hn of fein ? [] : ["hand1", "hand-1"]) {
            const hand = B.parts[hn];
            if (!hand) continue;
            const hp = __tierPrims(hand, hand, () => true, HH.vox, HH.blend, () => null, ["skin"], true);
            if (hp.length < 2) throw new Error("MENSCH-HAUT: die Hand trägt keine Haut-Primitive");
            const Fh = __tierFeld(hp, HH.vox, HH.blend);
            const hg = __huelleAusFeld(kern, Fh.f, Fh.nx, Fh.ny, Fh.nz, Fh.lo, HH.vox, 0, 0, null, null, 0);
            if (!hg) throw new Error("MENSCH-HAUT: die Hand-Haut lieferte keine Fläche");
            const handHaut = new THREE.Mesh(hg, matFuer("haut")); // Hand-lokal gebacken (Identität)
            handHaut.userData.__huelle = true;
            handHaut.userData.__glied = "hand"; // der Haushalt der Stufe (unten) hält ihre Zeile
            hand.add(handHaut);
            // DIE HAND-MITTE (Integration W5-Körper): der Schwerpunkt der Hand-Haut im Hand-Raum reist im Beipack — die
            // Faust des Wirts setzt den Griff dorthin (vorher eine Welt-Konstante der alten Hand: 0,07 m daneben).
            const hp2 = hg.attributes.position;
            let mx = 0,
                my = 0,
                mz = 0;
            for (let i = 0; i < hp2.count; i++) {
                mx += hp2.getX(i);
                my += hp2.getY(i);
                mz += hp2.getZ(i);
            }
            handMitte[hn] = [mx / hp2.count, my / hp2.count, mz / hp2.count];
        }
    }
    // DIE FUSS-HAUT UND DER SCHUH (w28-leib-kanon · w28-leib-nah, koerper MENSCH_GESTALT.fuss · fussHaut · `kleidZonen` sohle): die
    // Formen des Fußes — Ferse, Knöchel, Spann, Außenrand, Ballen, Zehen-Block, große Zehe — werden EINE Fläche je Fuß im Raum
    // des Knöchel-Gelenks, derselbe Guss wie die Hand-Haut. Bloß ist sie die Haut (nah; die Grobstufe zeichnet den bloßen Fuß
    // als seine Formen). DER SCHUH IST DERSELBE GUSS, jede Form um die Dicke seiner Zone gehoben (die Auflage des Felds, wie
    // der Satz der Menge ihn liest: `__mengenPrims`) — nah auf dem Raster der Fuß-Haut, grob auf dem der Grobstufe —, im Ton
    // seiner Zone; seine Sohle liegt flach auf der Unterkante des Fußes (`__sohleFlach`, im Raum des Charakters in Ruhe), sein
    // oberer Rand ist die Linie seines Schafts (`schaft` über dem Gelenk: darüber staucht der Guss zum Deckel, das Bein tritt
    // durch ihn). Er liest JEDE Form des Fußes, auch die Fessel: sie schließt den Ring um das Sprunggelenk, den der Schaft schneidet
    // (der Satz der Menge färbt die Fessel wie das Bein — auf seinen 1 700 Dreiecken dieselbe Höhe, keine Linie). Bis hier war
    // der Schuh eine Voxel-Hülle über den Punkten der Formen (`backeHuelle`), EIN Netz für beide Füße an den Gewichten der Beine.
    if (!menge && (schuh || !fein)) {
        const FH = kern.MENSCH_GESTALT.fussHaut;
        if (!FH || !(FH.vox > 0) || !(FH.blend > 0)) throw new Error("MENSCH-HAUT: MENSCH_GESTALT.fussHaut fehlt (fail-closed)");
        B.character.updateMatrixWorld(true);
        const invRuhe = new THREE.Matrix4().copy(B.character.matrixWorld).invert();
        const vox = FH.vox * (schuh ? voxMul : 1);
        const vF = new THREE.Vector3();
        for (const an of ["ankle1", "ankle-1"]) {
            const kn = B.parts[an];
            if (!kn) continue;
            const fp = __tierPrims(kn, kn, () => true, vox, FH.blend, () => null, ["skin"], true);
            if (fp.length < 2) throw new Error("MENSCH-HAUT: der Fuß trägt keine Haut-Formen");
            if (schuh)
                for (const p of fp) {
                    p.auf += schuh.z.dicke;
                    p.ext += schuh.z.dicke;
                }
            const Ff = __tierFeld(fp, vox, FH.blend);
            if (schuh && !(typeof schuh.z.schaft === "number")) throw new Error("MENSCH-GUSS: der Schuh „" + schuh.z.schnitt + "“ trägt keinen Schaft (fail-closed)"); // prettier-ignore
            const fg = __huelleAusFeld(kern, Ff.f, Ff.nx, Ff.ny, Ff.nz, Ff.lo, vox, 0, 0, null, null, 0);
            if (!fg) throw new Error("MENSCH-HAUT: " + (schuh ? "der Schuh" : "die Fuß-Haut") + " lieferte keine Fläche");
            // jede Haut-Form unter dem Knöchel lebt in diesem Guss (im Schuh auch die Fessel und was dem Raster zu fein war)
            const formen = [];
            kn.traverse((n) => n.isMesh && n.geometry.parameters && n.material.userData.__klasse === "skin" && formen.push(n));
            for (const n of schuh ? formen : fp.map((p) => p.node)) n.userData.__nichtGiessen = true;
            if (schuh) {
                // die Sohle: die Unterkante der gelesenen Formen im Raum des Charakters (Ruhe), der Guss liegt flach auf ihr
                const M = new THREE.Matrix4().multiplyMatrices(invRuhe, kn.matrixWorld);
                const Mi = new THREE.Matrix4().copy(M).invert();
                let sohle = Infinity;
                for (const p of fp) {
                    const Q = new THREE.Matrix4().multiplyMatrices(invRuhe, p.node.matrixWorld);
                    const qa = p.node.geometry.attributes.position;
                    for (let i = 0; i < qa.count; i++) sohle = Math.min(sohle, vF.fromBufferAttribute(qa, i).applyMatrix4(Q).y);
                }
                // die Linie des Schafts (y im Raum des Gelenks): darüber staucht der Guss wie an der Sohle auf 2 % — ein Deckel mit
                // Rand an der Linie, nie eine Ebene (als Schnitt des Felds an der Ebene lagen die Dreiecke des Deckels in EINER
                // Ebene: die Band-Vereinfachung wählte per ULP von hypot, die Plattform-Probe nannte mensch-L0|…|ankle-1)
                const schaft = schuh.z.schaft + 0.01;
                const pa = fg.attributes.position;
                for (let i = 0; i < pa.count; i++) {
                    vF.fromBufferAttribute(pa, i);
                    vF.y = -__sohleFlach(-vF.y, -schaft);
                    vF.applyMatrix4(M);
                    vF.y = __sohleFlach(vF.y, sohle);
                    vF.applyMatrix4(Mi);
                    pa.setXYZ(i, vF.x, vF.y, vF.z);
                }
                fg.computeVertexNormals();
                tonStempel(fg, kern.menschTon(null, schuh.zi));
            }
            const fuss = new THREE.Mesh(fg, matFuer(schuh ? schuh.km : "haut")); // Knöchel-lokal gebacken (Identität)
            fuss.userData.__huelle = true;
            fuss.userData.__glied = "fuss";
            kn.add(fuss);
        }
    }
    // DIE GROBSTUFE TRÄGT DAS HAAR ALS TON DER KOPF-HAUT (w28-gesicht-grob): die Kappe der Frisur gießt in ihre Haut wie nah (K57: der
    // Zwilling wirft ihren Umriss — bis hier als eigenes Primitiv über der Blase). Die Haare der Brauen fallen: von fern liest die
    // Braue als Ton der Haut (`brauTon`), nie als fünf Striche unter einem Bildpunkt.
    if (fein && !menge) for (const g of [B.augen.browL, B.augen.browR]) if (g) g.traverse((n) => n.isMesh && (n.userData.__nichtGiessen = true));
    // DAS BAUM-HAAR (V18.461): kern.haarStreu streut die Frisur als Strähnen
    // über die Schädel-Kalotte — dieselbe __streuGeo wie das Fell (Wurzel→
    // Spitze-Verlauf als Vertex-Farben, deterministischer LCG). lod1 bleibt kahl.
    if (!fein && typeof kern.haarStreu === "function") {
        const tonH = lin(hairCol);
        let seedH = 7117;
        for (const row of kern.haarStreu(dials) || []) {
            seedH++;
            const wirt = B.parts[row.teil];
            if (!wirt) continue;
            const geo = __streuGeo(row, seedH, tonH, haarZone);
            if (geo) wirt.add(new THREE.Mesh(geo, matFuer("hair")));
        }
    }
    // DER TON JEDES ÜBRIGEN TEILS (mensch.K4): was keinen Ton je Ecke trägt (Kopf-Haut, Kleid-Zonen und der Leib der Menge
    // tragen ihn), trägt den Ton seiner Stoff-Klasse (koerper `menschTon`) — die Haare der Brauen den der Braue
    {
        const brauHaar = new Set();
        for (const g of [B.augen.browL, B.augen.browR]) if (g) g.traverse((n) => brauHaar.add(n));
        B.character.traverse((n) => {
            if (!n.isMesh || !n.geometry || n.geometry.attributes.aTon) return;
            const kl = n.material && n.material.userData ? n.material.userData.__klasse : null;
            tonStempel(n.geometry, brauHaar.has(n) ? kern.menschTon("braue") : kern.menschTon(kl));
        });
    }
    const namen = [
        "torso",
        "head",
        "arm1",
        "arm-1",
        "elbow1",
        "elbow-1",
        "hand1",
        "hand-1",
        "hip1",
        "hip-1",
        "knee1",
        "knee-1",
        "ankle1",
        "ankle-1",
        // V18.491.85 — Augen-Welle: iris/lid/eye als Ofen-Gelenke (NICHT skinJoints).
        // tag 25 — der Unterkiefer (koerper `kiefer`): an ihm hängen Unterlippe, Kinn, untere Zähne und Zunge (der Mund öffnet)
        "kiefer",
        "irisL",
        "irisR",
        "lidTL",
        "lidTR",
        "lidBL",
        "lidBR",
        "eyeL",
        "eyeR",
    ];
    const nodeName = new Map();
    nodeName.set(B.character, "mensch");
    for (const n of namen) if (B.parts[n]) nodeName.set(B.parts[n], n);
    // DIE NAHE STUFE TRÄGT IHRE ZEILE (1310-15, Lehre 19, `zeilenZiel`): was nicht Hülle ist (Augen, Lider, Haar), steht fest;
    // die Hüllen (Haut, Kleid, Schuh, Kopf-, Hand- und Fuß-Haut) teilen den Rest. DER HAUSHALT (w28-leib-kanon, koerper
    // MENSCH_GESTALT.haushalt): Hände und Füße tragen höchstens ihren Anteil der Zeile, der Kopf (Haut, Augen, Lider, Haar)
    // höchstens KOPF_SOLL.kopfDreiecke[1] — was sie nicht nehmen, fällt an Haut und Stoff; jede Hülle ohne Deckel kollabiert im
    // SELBEN Anteil. Bis hier teilten alle Hüllen gleich: die Hände trugen 8 626 bis 12 310 Dreiecke, die Füße 12 480 rohe,
    // der ganze nackte Leib 7 726 (jetzt alle 17 776 seines Rasters) — und der Deckel des Kopfs schnitt NACH der Teilung (sein Rest
    // verfiel: 38 985 von 39 995). Die Zeile ist eine Decke: reicht das Raster nicht an sie, bleibt der Guss darunter.
    // Ohne Deckel (der Leib der Menge; in der Grobstufe Haut und Stoff) bleibt die Rechnung die alte. DER SCHUH DER GROBSTUFE
    // trägt den Deckel des Fußes wie der nahe (w28-leib-nah): er ist der Guss des Fußes in jeder Stufe, sein Anteil derselbe —
    // ohne ihn nahm er 2 356 der 13 995 Dreiecke (als Voxel-Hülle 944), jetzt höchstens 700.
    {
        const ziel = zeilenZiel;
        const HG = kern.MENSCH_GESTALT.haushalt;
        if (!menge && !(HG && HG.hand > 0 && HG.fuss > 0)) throw new Error("MENSCH-GUSS: MENSCH_GESTALT.haushalt fehlt (fail-closed)");
        // (der Kopf der Grobstufe trägt höchstens `haushalt.kopfGrob` Dreiecke — Haut, Augen, Lider —, der nahe KOPF_SOLL.kopfDreiecke)
        const kopfZeile = menge ? null : fein ? HG.kopfGrob : kern.KOPF_SOLL && kern.KOPF_SOLL.kopfDreiecke ? kern.KOPF_SOLL.kopfDreiecke[1] : null;
        if (!menge && !(kopfZeile > 0)) throw new Error("MENSCH-GUSS: die Kopf-Zeile der Stufe fehlt (haushalt.kopfGrob, KOPF_SOLL.kopfDreiecke — fail-closed)");
        const imKopf = new Set();
        if (kopfZeile > 0) B.parts.head.traverse((n) => imKopf.add(n));
        const G = { leib: { roh: 0, h: [], deckel: Infinity }, kopf: { roh: 0, h: [], deckel: Infinity }, hand: { roh: 0, h: [], deckel: fein ? Infinity : HG.hand * ziel }, fuss: { roh: 0, h: [], deckel: menge ? Infinity : HG.fuss * ziel } }; // prettier-ignore
        let festD = 0,
            kopfFest = 0;
        B.character.traverse((node) => {
            if (!node.isMesh || !node.geometry || node.userData.__nichtGiessen) return;
            const g = node.geometry;
            const d = (g.index ? g.index.count : g.attributes.position.count) / 3;
            if (node.userData.__huelle) {
                const gr = G[node.userData.__glied || (imKopf.has(node) ? "kopf" : "leib")];
                gr.h.push(node);
                gr.roh += d;
            } else {
                festD += d;
                if (imKopf.has(node) || node.userData.__amKopf) kopfFest += d; // (Netz und Mund des Gesichts hängen am Leib, sie zählen zum Kopf — tag 25)
            }
        });
        if (kopfZeile > 0) {
            G.kopf.deckel = kopfZeile - kopfFest;
            if (G.kopf.roh > 0 && !(G.kopf.deckel > 0)) throw new Error(`MENSCH-GUSS: Augen, Lider und Haar (${kopfFest} Dreiecke) tragen die Kopf-Zeile ${kopfZeile} allein`);
        }
        let rest = ziel - festD;
        if (!(rest > 0)) throw new Error(`MENSCH-GUSS: die festen Teile (${festD} Dreiecke) tragen die Zeile ${ziel} allein`);
        // das Wasser füllt von unten: wer mit dem gemeinsamen Anteil über seinem Deckel läge, steht am Deckel, der Rest teilt neu
        const frei = new Set(Object.keys(G).filter((k) => G[k].roh > 0));
        const anteilVon = {};
        for (;;) {
            let roh = 0;
            for (const k of frei) roh += G[k].roh;
            const a = roh > 0 ? rest / roh : 1;
            let ueber = null;
            for (const k of frei) if (a * G[k].roh > G[k].deckel && (!ueber || G[k].deckel / G[k].roh < G[ueber].deckel / G[ueber].roh)) ueber = k;
            if (!ueber) {
                for (const k of frei) anteilVon[k] = a;
                break;
            }
            anteilVon[ueber] = G[ueber].deckel / G[ueber].roh;
            rest -= G[ueber].deckel;
            frei.delete(ueber);
        }
        for (const k in G) {
            const an = anteilVon[k];
            if (!(an < 1)) continue;
            for (const h of G[k].h) {
                const alt = h.geometry;
                const neu = __huelleKollaps(alt, Math.floor((alt.index.count / 3) * an));
                if (neu !== alt) {
                    alt.dispose();
                    h.geometry = neu;
                }
            }
        }
    }
    // DIE ANLAGE (w11-koerper, koerper `armAnlage`): in der Ruhe-Pose, an der Gestalt, die die Stufe trägt (nach dem Schnitt der
    // Haut unter dem Stoff und dem Kollaps auf die Zeile), weicht die Hülle des Rumpfs — Haut, Stoff und Fett-Depot — dem
    // aufliegenden Arm; der Arm ruht mit seiner Hülle am Kern (`_armRuhe`). Ohne das Gesetz kein Mensch (fail-closed).
    {
        if (typeof kern.armAnlage !== "function") throw new Error("MENSCH-GUSS: koerper-Kern ohne armAnlage — die Rumpf-Hülle weicht dem Arm (fail-closed)");
        const anlage = [];
        B.character.traverse((m) => {
            const a = m.isMesh && !m.userData.__nichtGiessen && m.userData.__huelle && m.geometry.attributes;
            // der Leib der Menge trägt den Weg seiner dichten Hülle (`aAnlage`, w28-gestalt-norm): er fällt auf die Lage der Ruhe —
            // das Netz der Zeile rechnet die Anlage nie selbst
            if (a && a.aAnlage) {
                if (a.aAnlage.count !== a.position.count) throw new Error("MENGEN-LEIB: der Weg der Anlage trägt nicht jede Ecke (fail-closed)");
                for (let i = 0; i < a.position.array.length; i++) a.position.array[i] += a.aAnlage.array[i];
                m.geometry.deleteAttribute("aAnlage");
                a.position.needsUpdate = true;
                m.geometry.computeVertexNormals();
                return;
            }
            if (a && a.skinIndex) anlage.push({ m, pos: a.position.array, idx: m.geometry.index.array, si: a.skinIndex.array, sw: a.skinWeight.array, n: a.position.count, lage: m.userData.__lageRumpf != null ? m.userData.__lageRumpf : m.userData.__lage || 0 }); // prettier-ignore
        });
        if (kern.armAnlage(B, anlage, skinJoints))
            for (const h of anlage) {
                h.m.geometry.attributes.position.needsUpdate = true;
                h.m.geometry.computeVertexNormals();
            }
    }
    // DIE VERDECKTE HAUT WEICHT UNTER IHREN STOFF (`__hautUnterStoff`) — am Ende der Ruhe-Gestalt der Stufe: nach dem Schnitt, dem
    // Kollaps auf die Zeile (er vereinfacht Haut und Stoff je für sich) und der Anlage des Arms; der Ring der Naht am Hals bleibt
    if (leib && leib.mesh && leib.mesh.geometry.attributes.skinIndex) {
        const stoffe = [];
        B.character.traverse((m) => m.isMesh && m !== leib.mesh && !m.userData.__nichtGiessen && m.userData.__huelle && m.userData.__lage > 0 && m.geometry.attributes.skinIndex && stoffe.push(m)); // prettier-ignore
        const ring = leib.kopf && leib.kopf.ringLage ? leib.kopf.ringLage : null;
        for (
            let k = 0;
            k < HAUT_UNTER_STOFF.runden && stoffe.length && __hautUnterStoff(leib.mesh.geometry, stoffe, ring);
            k++
        );
        if (!kern.TUCH_GESETZ || typeof kern.leibMassstab !== "function") throw new Error("MENSCH-GUSS: koerper-Kern ohne TUCH_GESETZ/leibMassstab — die Haut hält die Prüfung des Tuchs (fail-closed)"); // prettier-ignore
        const me = kern.leibMassstab(),
            sc = B.character.scale,
            skala = [sc.x * me, sc.y * me, sc.z * me];
        if (stoffe.length) __hautMaske(leib.mesh.geometry, stoffe, ring, skala, kern.TUCH_GESETZ);
        for (
            let k = 0;
            k < HAUT_UNTER_STOFF.runden &&
            stoffe.length &&
            __hautUnterTuch(leib.mesh.geometry, stoffe, ring, skala, kern.TUCH_GESETZ);
            k++
        );
    }
    // DIE NAHT TRÄGT EINE NORMALE (w21-leib-bau, `__ringNormalen`): nach dem letzten Schritt, der Normalen rechnet, liegt auf jeder
    // Ecke des Rings — in der Haut des Kopfs und in der des Leibs — die Normale des Felds: die Schattierung läuft über die Naht.
    // Die Haut des Kopfs trägt den Ring ganz (sein Rand steht im Kollaps fest); die des Leibs höchstens ihn (ein Stoff darf ihn decken)
    if (leib && leib.kopf && leib.kopf.mesh && leib.mesh) {
        const LK = leib.kopf;
        B.character.updateMatrixWorld(true);
        const kopfZuLeib = new THREE.Matrix4().copy(B.character.matrixWorld).invert().multiply(B.parts.head.matrixWorld);
        const soll = LK.ringLage.length / 3;
        const nK = __ringNormalen(LK.mesh.geometry, kopfZuLeib, LK.ringLage, LK.ringN);
        const nL = __ringNormalen(leib.mesh.geometry, new THREE.Matrix4(), LK.ringLage, LK.ringN);
        if (nK !== soll || nL > soll) throw new Error(`LEIB-HAUT: der Ring der Naht trägt ${nK} (Kopf) und ${nL} (Leib) von ${soll} Ecken (fail-closed)`);
    }
    // DAS VOLUMEN DES LEIBS (1310-15, physik K1): die Masse des Menschen liest das Volumen seines Leibs — die Vereinigung seiner
    // Teile unter der Haut (skin · shorts · joint, Kopf, Hände und Füße eingeschlossen) in der Ruhe-Pose, je Teil das Netz der
    // Nah-Stufe (20 × 14 Segmente, in jeder Stufe dasselbe), im Raster gezählt (`__vereinigungsVolumen`: was zwei Teile decken,
    // zählt einmal); der Beipack trägt sie (`leibV`, Einheiten³), der Wirt liest nur sie (`_leibVolumen`). Bis physik K1 maß
    // der Ofen die Haut-Hülle: sie liegt um Raster, Feld-Schwelle und CLR-Abstand AUS dem Leib (L0 Spreiz-Pose 6,21 gegen 4,42
    // E³), dazu Kopf und Hände beim Wirt — der Spieler wog 117,3 statt 89,0 kg.
    {
        B.character.updateMatrixWorld(true);
        const invC = new THREE.Matrix4().copy(B.character.matrixWorld).invert();
        const netze = [];
        const m4 = new THREE.Matrix4();
        const pv = new THREE.Vector3();
        // DER LEIB IST, WAS DIE HAUT ZEICHNET (w28-leib-kanon): seit der Kanon die Gestalt in die Schnitte der Liste legt
        // (LEIB_RELIEF), tragen die Teile nur noch die Haut — ihre Vereinigung maß den Spieler mit 48,8 statt 83,7 kg (physik.K1
        // 60–90 kg). Mit der Haut (`leib.volumen`, das Innere ihres Felds) zählen hier nur Hände und Füße, die ihr eigenes Detail
        // tragen; die Mengen-Stufen (ohne Haut des Leibs) messen ihre Teile wie bisher
        const ohne = ["hand1", "hand-1", "ankle1", "ankle-1"].map((nm) => B.parts[nm]).filter(Boolean);
        const unterOhne = (n) => {
            for (let c = n; c; c = c.parent) if (ohne.includes(c)) return true;
            return false;
        };
        const hautMisst = !!(leib && leib.volumen > 0);
        for (const [node, fo] of formen) {
            const kl = node.material && node.material.userData ? node.material.userData.__klasse : fo.k;
            if (kl !== "skin" && kl !== "shorts" && kl !== "joint") continue;
            if (hautMisst && !unterOhne(node)) continue;
            m4.multiplyMatrices(invC, node.matrixWorld);
            if (!node.isMesh && fo.sc) m4.multiply(new THREE.Matrix4().makeScale(fo.sc[0], fo.sc[1], fo.sc[2]));
            const g = fo.r > 0 ? new THREE.SphereGeometry(fo.r, 20, 14) : new THREE.CylinderGeometry(fo.rt, fo.rb, fo.h, 14, 1);
            const pa = g.attributes.position;
            const ix = g.index;
            const T = new Float32Array(ix.count * 3);
            for (let t = 0; t < ix.count; t++) {
                pv.fromBufferAttribute(pa, ix.getX(t)).applyMatrix4(m4);
                T[3 * t] = pv.x;
                T[3 * t + 1] = pv.y;
                T[3 * t + 2] = pv.z;
            }
            g.dispose();
            netze.push(T);
        }
        leibV = (hautMisst ? leib.volumen : 0) + __vereinigungsVolumen(netze, 0.06); // 0,06 E (1,6 cm): ±0,1 % gegen 0,02 E
    }
    // DER RAUM TRÄGT SEINE VORLAGE (w26-leib-raum): die Ecken des Leibs der Menge, wie die Stufe sie gießt (Ruhe-Pose, Rahmen des
    // Leibs) — Vorlage + Formziele ist der EINE Leib-Raum der Stufe (die Linsen rechnen ihn ohne den Baum, `_leibRaumLeib`)
    if (raumTafel) raumTafel.lage = __leibRaumRaster(Float32Array.from(mengenLeib.mesh.geometry.attributes.position.array));
    // das Gesicht der Menge (w28-satz-menge): die Züge dieses Baus im Raum der Vorlage — der Stoff des Satzes zeichnet sie
    const gesichtFern = menge ? __gesichtFern(kern, B) : null;
    return __bakeGelenkBaum(B.character, "mensch", nodeName, fein, {
        art: presetId,
        base: skinCol,
        // V18.463 — die Bone-Ordnung der Haut-/Kleid-Hüllen (skinIndex zeigt hierauf).
        skinJoints: skinJoints,
        // die Hand-Mitte je Hand im Hand-Raum (nur nah gegossen) — der Griff der Faust
        ...(fein ? {} : { handMitte }),
        // das Volumen des Leibs am Gelenk der Hülle (1310-15, physik K1) — die Masse liest es
        ...(leibV > 0 ? { leibV } : {}),
        // der Leib-Raum der Menge (w26-leib-raum): die Wege der Ecken der Vorlage je Achse und Knoten — jede Mengen-Stufe
        ...(raumTafel ? { raum: raumTafel } : {}),
        ...(gesichtFern ? { gesicht: gesichtFern } : {}),
    });
}

// Der Tisch (M8: Tabelle vor if) — die Shell-Dispatch UND der Stamm-Kaltpfad
// schlagen hier nach; neue MESHFREI-Gattungen registrieren eine Zeile.
var BAKERS_BY_KIND = { kreatur: bakeTierInstance, koerper: bakeMenschInstance };

// DIAL-ZWILLINGS-ABSCHIED (18.07., rein additiv) — die Pflanzen-Rezept-Tafel
// reist im Terrain-Namensraum zum SYNCHRONEN Stamm-Leser (die Tor-Klasse:
// die Gestalt-Tafel entscheidet, nie der async Buch-Lade-Stand): der
// GEFÜHLTE Baum (Wuchs → Kollision/Silhouette/Boot) liest DIESELBEN Dials
// wie der GESEHENE (buildInstance liest dieselben PRESETS im Worker).
// Zuweisung hier (nach der PRESETS-Definition); foundry-bruecke und phytogenesis lesen die Tafel HIER.
__terrainCore.PHYTO_PRESETS = PRESETS;
__terrainCore.zerfallHolz = zerfallHolz; // die Holzart des Totholzes (der Stumpf der Tat, die Erneuerung des Bodens im Stamm)
__terrainCore.zerfallJahreVoll = zerfallJahreVoll; // die Jahre bis zur Klasse 5 (die Liegezeit des Bodens, `_totholzJahre`)
__terrainCore.zerfallStufe = zerfallStufe; // die Klasse eines Stamms an der Welt-Uhr (werkbank lies)
__terrainCore.bluetenFarbe = bluetenFarbe; // die Farbe der Blüte einer Saat (wahrnehmung#3: der Nerv des Saftmals liest sie)
// DIE BODEN-PALETTE reist im Terrain-Namensraum zum SYNCHRONEN Stamm-Leser (`AnazhRealm.BODEN_FARBE`, rein
// additiv): der Voxel-Worker faerbt jeden Chunk-Vertex mit ihr, darum muss sie VOR dem ersten Chunk feststehen —
// der async Buch-Umschlag (get-book) kam zu spaet und trug nur vier ihrer Werte.
__terrainCore.PORTAL_GROUND = PORTAL_GROUND;
// Die Halm-Spitze des Grases (emitGrass) reist mit: der Stamm hellt den Saison-Akzent um DIESELBE Zahl auf (rein additiv).
__terrainCore.GRAS_SPITZE_HELL = GRAS_SPITZE_HELL;
// DIE WIESE (W1): der Büschel-Tint und die Bodenschicht reisen zum Stamm — Labor und Nah-Wiese lesen dasselbe Gesetz.
__terrainCore.wiesenTint = wiesenTint;
__terrainCore.zeilenStartHaelt = zeilenStartHaelt; // B9 — der Nerv des Regler-Starts, die Werkstatt meldet seinen Satz
__terrainCore.zugRindeHaelt = zugRindeHaelt; // B9 — der Nerv der Rinde am Zug, die Werkstatt meldet seinen Satz
__terrainCore.wiesenTintMittel = wiesenTintMittel; // w28-wiese-schale — der Tint des Orts im Mittel (der Grund der Wiese)
__terrainCore.groundCover = groundCover;
// DIE PLATZIERUNG (Welt-Skala je Preset) reist mit zum SYNCHRONEN Stamm-Leser (rein additiv, Leben-Schau 2, 09.10.): die
// Kollision eines Studio-Werks misst in derselben Welt-Skala, in der es gezeichnet wird — ab dem Spawn, nicht erst nach dem
// async Buch (vorher trug ein Hand-Spiegel nur die Baeume: ein Fels kollidierte bis zum Buch in Vorlagen-Groesse).
__terrainCore.PORTAL_RENDER_CONFIG = PORTAL_RENDER_CONFIG;
// der Himmel des Labors (foundry-bruecke `get-book`: oben, Sonne) — gelesen aus dem Namensraum wie jede Zahl dieses Kerns
__terrainCore.PORTAL_SKY = PORTAL_SKY;

// ===== DIE STUFE AM AUGE (E3 der Systemkarte, Buch EINHEIT) =====
// Die Stufe eines Werks ist eine Funktion seiner Größe AM SCHIRM, nie von Metern — EINE reine Funktion für Seite, Foundry-Faden,
// jedes Studio (worlds/*/index.html laden foundry-core) und node: die Tafel der Fehler je Art × Vorlage (`tafel`), die Brennweite
// des Schirms (`brennweite`), die Grenze am Schirm (`grenze`), die Größe am Schirm (`px`), das Gesetz des Wechsels (`wechsel`),
// die Grenzen einer gebauten Art (`grenzen`) und die EINE Wahl mit Hysterese (`stufe`). Byte-gleich umgezogen aus dem Wirt
// (stamm/vegetation-streu.js `LOD_SCHIRM`/`_wechselGesetz`/`_schirmGrenze`/`_schirmPx`/`_brennweite`, stamm/siedlung-bauten.js
// `_stufeNachGrenzen`, stamm/studio-bruecke.js `_archStufenGrenzen`); der Wirt hält keine Zahl davon, er ruft hier je Ruf am
// globalen Namen (`__terrainCore.LOD_AUGE`) und bricht beim Namen ohne Kern. Kein Wirt-Zustand: Schirm-Zeilen, Sichtfeld und
// Buch kommen als Argument. Quelle und Band: Luebke et al. 2003 („Level of Detail for 3D Graphics“, Bildschirm-Fehler
// p = ε · H / (2 d · tan(θ/2))) · Karis 2021 (Nanite, SIGGRAPH: der Wechsel unter 1 Pixel Fehler) — Band px ≤ 1, Hysterese ±10 %.
var LOD_AUGE = (function () {
    function wirf(pfad) {
        throw new Error("LOD_AUGE: " + pfad + " ist unlesbar (die Stufe am Auge, foundry-core.js)");
    }
    // DER SCHIRM DES WECHSELS (lod.K5, `_wechselAbstand`): `fehler` je Art (rec.kind) und VORLAGE (der Schlüssel des Rezepts im Buch)
    // der Kanten-Versatz jeder gezeigten Stufe zur L0, gemessen am Bau (w25-lod-pop: die Messung der Station am Gesetzbuch in Node,
    // `kantenVersatz` — L0 und Stufe je Peilung in den Bildpunkten des Haushalts gerastert, Chamfer der Kanten; die Tor-Flügel der L0
    // in der Fern-Pose, die Haus-Türen zu) — der Fehler ist der Abstand, an dem er 1 px trägt, mal der Pixelgröße des Schirms, in
    // Metern bei Welt-Skala 1: trägt die Stufe das Soll am alten Haushalt (12/26 m), ihr Versatz dort × Abstand / Brennweite (am
    // Schirm skaliert er mit 1 / d); sonst der GEMESSENE Abstand, an dem ihr Versatz × 1,1 einen Bildpunkt trägt. Die Linse misst jede
    // Zeile an der Grenze des Gesetzes nach (gate:haus-fern P: Haus, Ausstattung, Tor), ein Täter nennt seine Zeile. Die Zeile `*` gilt
    // der Art ohne Vorlage: der Leib (`_gelenkGrenzen`), das Feld (`tier` Stufe 3, `_feldGrenzen`) und die Masken des Baums
    // (`_stufenSchirm`, je Sichthöhe; der Wagen und der Strauch wechseln an ihnen). `px` = die Bildpunkte, die ein
    // Wechsel tragen darf (das Soll, Nanite: < 1 Pixel). `zeilen` = der Schirm des Solls (1920 × 1080). `hyst` = die Hysterese der gebauten Arten ohne eigene im Buch
    // (`_stufeNachGrenzen`: hinein ab (1 + h)·d, zurück unter (1 − h)·d; das Feld der Leiber, `_feldGrenzen`). `bewegungMS` = das Tempo, bei dem die
    // Bedeutung eines Leibs sich verdoppelt (`_bedeutung`: der Gang des Menschen, 1,4 m/s). `ausserBild` = das Gewicht eines Leibs
    // außer dem Bild (`_bedeutung`: er folgt jedem im Bild — ein Leib im Bild auf nahM (8 m) wiegt das 31-Fache eines außer Bild auf 0,5 m im Gang).
    // `tafel(leuchteForm)`: die Tafel des Schirms; `leuchteForm` = fachwerk `LEUCHTE_FORM` (die Sorte einer Leuchte → ihre Form).
    function tafel(leuchteForm) {
        return Object.freeze({
            px: 1,
            zeilen: 1080,
            hyst: 0.1,
            // die Dreiecke je bedecktem Pixel (`haushalt`): das Profi-Band 680 000 Dreiecke am Schirm 1920 × 1080 (spec/profiband/
            // haushalt.json `band`) = 0,33 — unter der Decke von Nanite (Karis 2021, SIGGRAPH Advances: ≈ 1 Dreieck je Pixel)
            trisJePx: 0.33,
            bewegungMS: 1.4,
            ausserBild: 1e-3,
            // DIE RÄNDER AM AUGE (einheit18, Schöpfer 3.12.: „einheitliche analoge lod ableitung für alle systeme“): der Abstand, an dem
            // ein System von seiner nahen Form in die ferne wechselt, in Metern AM SCHIRM DES SOLLS (`zeilen` im Ruhe-Sichtfeld) — KOSTEN-
            // Zeilen wie `tree` und `boden`, ungemessen: sie halten die Meter, die jedes System bis hier selbst trug, und folgen über
            // `rand` dem Schirm, der zeichnet. `bau` die Mesh-Zone der Bauten (dahinter Satz und Stellvertreter; bis hier
            // ARCH_QUALITY_RADIUS_MAX) · `laub` der Rand der Saat des Walds (dahinter Karte und Fern-Feld; PERF_FOLIAGE_RADIUS_MAX) ·
            // `stadt` der Satz eines Hauses der Stadt (dahinter seine Masse, der Plan einer Kachel; STADT_FERNE.nahM/planM) · `ware`
            // die Kisten, Halden und Stapel der Stände (BESTAND_BILD.nahM) · `leib` der Nah-Kreis der Leute (darin trägt, wen die
            // Schwelle am Schirm hebt, den Leib; BEWOHNER.nahM — Cournoyer, GDC 2015: die Menge in drei Stufen, die nächste bis 12 m)
            rand: Object.freeze({ bau: 150, laub: 240, stadt: 300, ware: 60, leib: 8 }),
            fehler: (() => {
                const je = (t) =>
                    Object.freeze(
                        Object.fromEntries(Object.entries(t).map(([v, z]) => [v, Object.freeze({ 1: z[0], 2: z[1] })]))
                    );
                let ausstattung = null;
                return Object.freeze({
                    // DER BAUM (die Masken je Art, Anteil der Sichthöhe): eine KOSTEN-Zeile, ungemessen — sie hält die alten 12/26 m für einen
                    // Baum der Referenz-Höhe am Schirm 1080 (12 / (703,7 · 12), 26 / (703,7 · 12)). Gemessen wäre die L1 der Fichte 0,0053
                    // (45 m), die Karte (L2) trägt ihren Umriss im Bild, nicht im Netz (der Kanten-Versatz der Linse misst das Viereck): der
                    // Wald trägt keinen stetigen Guss, der Pixel-Term allein trüge die L0 bis 45 m
                    tree: je({ "*": [0.001421, 0.003079] }),
                    // DER LEIB (`_gelenkGrenzen`, Stufe 1 = die Grobstufe der Gelenk-Gestalt): der Mensch jenseits ruht in seiner Ruhe
                    // (`_gelenkStufe`) — sein Fehler ist der Fuß im Gang, nicht das Netz: die halbe Schrittlänge 0,335 m (Schritt 0,67 m bei
                    // 1,32 m/s, Kinematik-Studien des Gangs; das Netz L1 gegen L0 allein 0,0712 E × 0,2833 = 0,020 m) — er geht bis 236 m am
                    // Schirm 1080 (bis 3.12. der Haushalt 40 m, koerper `ab`). Das Tier geht auch jenseits (`_kreaturLaeuft`): sein Fehler ist
                    // das Netz L1 gegen L0, das schlechteste der Arten (Bär 0,1311 E × 1/3 m je E; Wolf 0,025, Hirsch 0,025, Fuchs 0,0185 m)
                    // → 31 m (bis 3.12. 35 m, tetrapoda `ab`). `satz` = der Leib der Menge (`_bewohnerSatzStufen`): jenseits zeigt der Satz die
                    // Stufe 3 (360 statt 1 700 Dreiecke) — ihr Versatz gegen die Stufe 2 an den Vorlagen von stadt-voll (Mann, Frau; je Ecke
                    // der einen der Abstand zur Fläche der anderen, beidseitig, das 95. Perzentil 1,34 % der Größe) an 1,77 m → 16,7 m
                    koerper: je({ satz: [0.0237], "*": [0.335] }),
                    kreatur: je({ "*": [0.0437] }),
                    // DER BODEN (die Stufen des Chunk-Netzes, Schritt 1,8 · 3,6 · 7,2 · 14,4 m; `_bodenStufeBis`): eine KOSTEN-Zeile — sie hält
                    // die alten Grenzen 36 / 100 / 388,8 m am Schirm des Solls (Fehler × 703,74). Gemessen (Daetert 6.12., je Vertex der Abstand
                    // zu seinem Ziel im gröberen Netz, `aMorphTarget`) trüge L1 gegen L0 vertikal p50 0,32 m · p95 2,6 m, L2 gegen L1 p50 0,47 m:
                    // der Pixel-Term allein trüge die L0 bis 225 m. Der Abstand, an dem sie gilt, ist der 3D-Abstand vom Auge (Strugar 2009, CDLOD)
                    boden: Object.freeze({ "*": Object.freeze({ 1: 0.05115, 2: 0.1421, 3: 0.5525 }) }),
                    // DAS FELD (`_feldGrenzen`, Stufe 3: die Glieder-Kapseln im Welt-March): ungemessen — die Zeile hält das Wort vom 30.09.
                    // („AAA nah, nicht Kapseln“: diesseits 64 m das Studio-Tier) am Schirm 1080 mit der Hysterese des Schirms (64 / 0,9 / 703,7)
                    tier: Object.freeze({ "*": Object.freeze({ 3: 0.1011 }) }),
                    // DIE PFLANZEN DES BODENS (phyto, die Stufen ihres Gusses jenseits der ersten, `_foundryKindStages`: Gras [1, 2], Blume
                    // [0, 2], Farn, Schilf, Gestrüpp, Totholz [0, 1]): gemessen wie Haus und Tor (kronen-linse `wechselProbe`, der Kanten-
                    // Versatz gegen die L0 an der Grenze der Zeile ≤ 1 px, Nanite: < 1 Pixel). Bis 3.12. trugen sie keine Zeile und keinen
                    // Wechsel (die L0 bis zum Horizont); seit der Pixel-Term allein entscheidet, brach ihre Wahl als Kern-Pflicht
                    grass: Object.freeze({ gras: Object.freeze({ 2: 0.11 }) }),
                    flower: Object.freeze({
                        blume: Object.freeze({ 2: 0.0155 }),
                        weidenroeschen: Object.freeze({ 2: 0.0155 }), // die Ähre der Blume, ungemessen: die Zeile der Blume
                    }),
                    fern: je({ farn: [0.0152] }),
                    reed: je({ schilf: [0.0153] }),
                    brush: je({ gestruepp: [0.2083] }),
                    deadwood: je({ totstamm: [0.0114], stumpf: [0.007], wiederbewaldung: [0.007] }),
                    // DER SPIELPLATZ UND DIE ARENA (fachwerk, schmiede): gemessen wie Haus und Tor (der Kanten-Versatz der Linse am Bau,
                    // kronen-linse `wechselProbe`, am alten Haushalt 12 m; die hängenden Teile 2,5 m über dem Boden gemessen)
                    bank: je({ sitzbank: [0.0031] }),
                    leiter: je({ podestleiter: [0.0095] }),
                    bruecke: je({ jochfeld: [0.0801] }),
                    steg: je({ stegfeld: [0.0423] }),
                    graben: je({ trockengraben: [0] }),
                    schaukel: je({ doppelschaukel: [0.002] }),
                    rutsche: je({ turmrutsche: [0.009] }),
                    klettergeruest: je({ sprossengeruest: [0.0019] }),
                    wippe: je({ balkenwippe: [0.0005] }),
                    reck: je({ turnreck: [0.0032] }),
                    balken: je({ schwebebalken: [0.0005] }),
                    wand: je({ kletterwand: [0.0547] }),
                    hangelleiter: je({ hangelbahn: [0.0089] }),
                    arena: je({
                        dojo: [0.0089],
                        waffentisch: [0.0034],
                        torii: [0.0067],
                        pell: [0.0034],
                        stechringe: [0.0706],
                        quintane: [0.0032],
                        pendelkugel: [0.0195],
                        drehbaum: [0.0031],
                        federpfahl: [0.002],
                        trefferfolge: [0.0077],
                        streitpuppe: [0.0279],
                        pendelgasse: [0.0043],
                        bambus: [0.0024],
                        schnittgasse: [0.0017],
                        tatami: [0.0031],
                        harnisch: [0.0039],
                        ritter: [0.0073],
                        kaempfer: [0.0041],
                        zielscheibe: [0.0029],
                        kirmes: [0.0022],
                        papagei: [0.0067],
                        weidenrute: [0.0175],
                        clout: [0],
                        wurfscheibe: [0.0019],
                        pendelziel: [0.0419],
                        stechring: [0.0024],
                        quintanenarm: [0.0027],
                        pendelball: [0.0024],
                        drehkreuz: [0.0027],
                        federstange: [0.0044],
                        gassenball: [0.0026],
                        bambusrohr: [0.001],
                        tatamirolle: [0.0017],
                        ritterarm: [0.0009],
                        kaempferarm: [0.0009],
                        kampfbanner: [0.0702],
                        kirmesente: [0.0145],
                        papageivogel: [0.0034],
                        cloutfahne: [0.0294],
                        wurfarm: [0.0408],
                        tontaube: [0],
                        pendelscheibe: [0.1611],
                    }),
                    // die Zeilen der Tore (w25-lod-pop; L2 Geisttor 8,28 · Lyra 8,30 · Ruine 3,51 · Vitruv 2,76 px am Haushalt 12 m: das Anteil-
                    // Gesetz der Quote pipeline.K3 legt ihr Filigran unter den Pixel — die L1 hält bis zum Pixel-Term)
                    gate: je({
                        drachentor: [0.0071, 0.014],
                        kathedrale: [0.005, 0.0096],
                        maschine: [0.0081, 0.0129],
                        geisttor: [0.0029, 0.1902],
                        verkalkt: [0.0052, 0.0106],
                        ruine: [0.0055, 0.0659],
                        maurentor: [0.0043, 0.0082],
                        lyra: [0.0027, 0.1557],
                        vitruv: [0.0079, 0.0575],
                        tiertor: [0.0073, 0.0271],
                    }),
                    // DIE LINSE PRÄGT DIE TAFEL (gate:haus-fern P, 4.12.): seit kein Haushalt 12/26 m die Grenze stützt, misst die Linse am
                    // Messort 12 m und rechnet auf die Grenze — 18 Stufen an 13 Zeilen trugen dort 1,0–1,8 px, vier Zeilen 0 einen Versatz
                    // (grabstein, schild, markstein, denkmal); sie stehen auf der Zeile der Linse
                    // die Zeilen der Häuser (w25-lod-pop; Stufen-Defekte am Haushalt: Pueblo L2 12,8 → 1,1 px — die Terrasse steht fern als
                    // Körper mit Brüstung und jedem sechsten Stab, w25-lod-pop-2; es fehlen die Vigas —, Marokkanisch 2,2, Japanisch 1,3, Chinesisch
                    // 1,5; seit die L2 im Ständer-Ring der L0 steht und ihre Fenster den offenen Flügel tragen, w25-lod-pop-3, die übrigen 0,2–0,9
                    // statt 0,4–1,3 px; Hochhaus L1 9,7 → 0,7 · L2 5,1 → 1,2 px, sein Turm baut nah die Innenwände)
                    haus: je({
                        alemannisch: [0.0042, 0.0216],
                        fraenkisch: [0.0046, 0.0236],
                        niedersaechsisch: [0.0196, 0.035],
                        mittelalterlich: [0.0055, 0.0171],
                        holzhuette: [0.0081, 0.0216],
                        franzoesisch: [0.0151, 0.0265],
                        italienisch: [0.0034, 0.0187],
                        modern: [0.0038, 0.0074],
                        volle_moderne: [0.0032, 0.0114],
                        hochhaus: [0.0137, 0.0468],
                        roemisch: [0.0109, 0.0265],
                        tudor: [0.0051, 0.02],
                        alpenchalet: [0.0034, 0.0183],
                        hollaendisch: [0.0045, 0.0179],
                        hanseatisch: [0.003, 0.0131],
                        georgian: [0.0024, 0.0202],
                        viktorianisch: [0.0021, 0.0078],
                        griechisch: [0.0036, 0.0163],
                        spanisch: [0.0036, 0.0163],
                        andalusisch: [0.0019, 0.0147],
                        provenzalisch: [0.004, 0.0163],
                        pueblo: [0.0236, 0.0475], // haus-rot-1: L1 1,26 px @ 12 m (gate:haus-fern --zeilen, die Zeile 0,0166 trug den Körper von w25-lod-pop) → 0,0236
                        marokkanisch: [0.0023, 0.0895],
                        skandinavisch: [0.0025, 0.0199],
                        norwegisch: [0.0038, 0.0167],
                        russisch: [0.0047, 0.0159],
                        schwarzwald: [0.0002, 0.0151],
                        japanisch: [0.0122, 0.0518],
                        gotisch: [0.0044, 0.0135],
                        barock: [0, 0.0043],
                        renaissance: [0.0034, 0.0159],
                        chinesisch: [0.0032, 0.0618], // 举折 und die Läufe der Hohlziegel (fernost-a): L1 0,0012 → 0,0032 (gate:haus-fern P, die Zeile der Linse)
                    }),
                    // DIE LEUCHTE JE SORTE (leuchten-sorte) ist die Geometrie ihrer Form mit dem Glas ihrer Sorte: ihr Fehler ist die Zeile der
                    // Form (fachwerk `LEUCHTE_FORM`), nie eine eigene. Bis hier fehlte ihre Zeile — `_wechselGesetz` brach je Takt in der Wahl der
                    // Stufen, und die Ankunft im Dorf (Talglicht) wartete ohne Ende auf 28 Bäume ohne Stufe. Die Zeile entsteht beim ERSTEN
                    // Lesen (einmal, dann gemerkt) und bricht dort laut ohne die Form: ein Studio ohne Fachwerk (tetrapoda, koerperstudio)
                    // liest die Tafel für seine eigene Art — bis hier brach die Tafel schon beim Bau, das Labor hielt eine Meter-Zahl daneben.
                    get ausstattung() {
                        return ausstattung || (ausstattung = je(
                        ((t) => {
                            const F = leuchteForm;
                            if (!F) return wirf("fachwerk:LEUCHTE_FORM");
                            for (const id in F) t[id] = t[F[id]];
                            return t;
                        })({
                            feuerstelle: [0.0035],
                            marktstand: [0.0047],
                            brunnen: [0.0105],
                            laterne: [0.0076],
                            wandlaterne: [0.0093],
                            pfahllaterne: [0.0083], // haus-technik-1: L1 0,48 px @ 12 m (gate:haus-fern --zeilen), die Pfahllaterne und die Sorten ihrer Form
                            grabstein: [0.0018],
                            schild: [0.0028],
                            markstein: [0.0043],
                            relief: [0],
                            denkmal: [0.0007],
                            // Aufzug L0→L1: Front, Türblätter und Dach der Kabine (Tiefe 0,04 m) fallen in einen Kasten — EN 81-20 (2014) Kabine bündig ±10 mm
                            aufzug: [0.04],
                        })
                    ));
                    },
                });
            })(),
        });
    }
    // DIE BRENNWEITE DES SCHIRMS in Bildpunkten (je Meter Größe in 1 m Abstand) — die EINE Quelle (stufe-ein-auge): die Höhe des
    // Zeichenpuffers `zeilen` im Sichtfeld, mit dem das Bild GEZEICHNET wird (`_sichtfeldGrad`: das Sichtfeld der Haupt-Kamera,
    // gemessen am Schirm `_schirmMessen`, dem EINEN Schreiber; vor der ersten Messung KAM_FOV_GRAD), ohne Zeichenpuffer (0) der
    // Schirm des Solls. Jede Grenze des Stufen-Gesetzes und der Schirm selbst (`_schirm().pxJeM`) lesen sie. Bis stufe-ein-auge
    // rechnete das Stufen-Gesetz im Ruhe-Sichtfeld 75°, der Schirm im lebenden: das Fernglas (ZOOM_FOV_DEG) zeigte die Stufe der
    // Ruhe vergrößert, ein Sichtfeld des Spielers (`zugang.fov` 60–100°) wählte die Stufen eines anderen Bilds.
    // `T` die Tafel, `zeilen` die Höhe des Zeichenpuffers (0 = der Schirm des Solls), `fovGrad` das Sichtfeld, mit dem er zeichnet.
    function brennweite(T, zeilen, fovGrad) {
        return (zeilen > 0 ? zeilen : T.zeilen) / (2 * Math.tan((fovGrad * Math.PI) / 360));
    }
    // DIE GRENZE AM SCHIRM (m) — die EINE Ableitung der Ferne: der Abstand, an dem `m` Meter eines Dings (der Fehler einer Stufe, die
    // Höhe einer Karte) LOD_SCHIRM.px Bildpunkte tragen, an der EINEN Brennweite (Karis 2021, Nanite, SIGGRAPH: Fehler ≤ 1 px am
    // Schirm). Leser: jede Stufen-Grenze (`_wechselGesetz`) und der Horizont der Karte (`_archKartenHorizont`).
    // `f` = die Brennweite (`brennweite`).
    function grenze(T, m, f) {
        return (m * f) / T.px;
    }
    // DIE GRÖSSE AM SCHIRM in Bildpunkten: `m` Meter in `d` Metern Abstand am Schirm `zeilen` (die EINE Brennweite) — das Gesetz des
    // Wechsels fragt sie für den Fehler einer Stufe, die Bedeutung eines Leibs (`_bedeutung`) für seine Größe
    function px(m, d, f) {
        return (m * f) / d;
    }
    // DAS GESETZ DES WECHSELS als reine Funktion (der Wirt ruft es über `_wechselAbstand` mit der Höhe des EINEN Schirms) — die EINE
    // Ableitung der Ferne im System (Schöpfer 3.12.: „einheitliche analoge lod ableitung für alle systeme … wie genau man hinschaut“):
    // eine Stufe zeigt sich ab dem Abstand, an dem der Fehler IHRER VORLAGE (LOD_SCHIRM.fehler, Meter bei Welt-Skala 1) am Schirm
    // LOD_SCHIRM.px Bildpunkte trägt (`_schirmPx`: Fehler × Brennweite / Abstand), × `groesse` — Nanite (Karis, SIGGRAPH 2021): der
    // Wechsel unter einem Pixel Fehler. Kein Haushalt, kein Meter-Boden: bis 3.12. hielt jede Stufe zudem den Haushalt des Buchs
    // (`_wechselHaushalt`: die Grenze `ab` der Budget-Zeile, sonst d0/d1 = 12/26 m des Labors) als untere Grenze — der Leib stand bis
    // 40 m (koerper `ab`), das Tier bis 35 m (tetrapoda `ab`), das Tor bis 9,5/12 m, Haus, Ausstattung und Spielplatz bis 12/26 m in
    // der feineren Stufe, gleich wie klein sie am Schirm stand. Wer die Nähe braucht, sagt es als Fehler-Zeile. `vorlage` = der Schlüssel
    // des Rezepts im Buch (`_archStufenGrenzen`), ohne sie die Zeile der Art (`*`: der Leib, das Tier, das Feld, die Masken des
    // Baums). Eine fehlende Zeile ist ein KERN-PFLICHT-Bruch (nie still eine Zahl). `zeilen` 0 = noch kein Zeichenpuffer: der Schirm
    // des Solls.
    // DIE ART, DIE DER WIRT NICHT KENNT, SPRICHT IHR BUCH (studios.K5, gate:nervensystem E: „ohne eine Zeile im Wirt“): trägt die Tafel
    // keine Zeile der Art, gilt die Grenze, die ihr Buch nennt (B2c `lod.budget[kind][stufe].ab`, Meter × Größe — „die Grenzen `ab`
    // und die Hysterese stehen im Buch, nie im Wirt“), bis das Buch eine Fehler-Zeile trägt. Bis hier verlangte das Gesetz für jedes
    // neue Buch eine Zeile im Wirt (fcefe972): das neunte Buch brach als KERN-PFLICHT „LOD_SCHIRM.fehler.<art>.<vorlage>.1“, kein
    // Bau stand (Werkstatt, KI-Satz, Foundry, P2P). Kennt der Wirt die Art, aber nicht ihre Vorlage, bleibt es der Bruch.
    // AUCH SIE RECHNET AM SCHIRM (erleben.bild.kamera S1, Schöpfer 3.12.: „einheitliche analoge lod ableitung“): das `ab` des Buchs ist
    // die Grenze am Schirm des SOLLS (LOD_SCHIRM.zeilen im Ruhe-Sichtfeld KAM_FOV_GRAD) und folgt wie jede dem Schirm, der zeichnet —
    // `ab` × Größe × Brennweite ÷ Brennweite des Solls (am Schirm des Solls byte-gleich `ab` × Größe). Bis hier galt `ab` × Größe in
    // rohen Metern, gleich an welchem Schirm und unter welchem Fernglas: die zweite Ableitung der Ferne neben dieser.
    // `f` die Brennweite des Schirms, der zeichnet; `fovRuhe` das Ruhe-Sichtfeld (der Schirm des Solls); `budget` = `lod.budget`
    // des Buchs; `bruch(pfad)` der Bruch des Rufers (sonst wirft der Kern beim Namen).
    function wechsel(T, kind, stufe, groesse, f, fovRuhe, vorlage, budget, bruch) {
        const Z = T.fehler[kind];
        const b = Z || !budget ? undefined : budget[kind];
        const zb = b ? b[stufe] : undefined;
        const ab = zb ? zb.ab : undefined;
        if (ab > 0) {
            const soll = T.zeilen / (2 * Math.tan((fovRuhe * Math.PI) / 360));
            return ab * groesse * (f / soll);
        }
        const z = Z && Z[vorlage != null ? vorlage : "*"];
        const e = z ? z[stufe] : undefined;
        if (!(e >= 0))
            return (bruch || wirf)("LOD_SCHIRM.fehler." + kind + "." + (vorlage != null ? vorlage : "*") + "." + stufe);
        return grenze(T, e * groesse, f);
    }
    // DIE GRENZEN EINER GEBAUTEN ART (lod.K5): je gezeigter Stufe nach der ersten (`stufen` = kindStages der Art) der Abstand
    // `ab(stufe)` (das Gesetz des Wechsels am Schirm des Rufers, Größe 1) plus `innen` (der Umkreis des Grundrisses eines Hauses,
    // Karis 2021: im Innern der Bounds-Kugel die feinste Stufe); die Nur-Wurf-Stufe (B2c `nurWurf`) zeigt sich nie; eine
    // Karten-Art (`impostor`) wechselt an ihrer Maske, nicht hier (null). Die Hysterese: die des Buchs (`art.hyst`), sonst T.hyst.
    // → { erste, grenzen: [{ stufe, ab }], h } oder null
    function grenzen(T, stufen, art, impostor, innen, ab) {
        const h = art && Number.isFinite(art.hyst) ? art.hyst : T.hyst;
        const G = [];
        for (const s of impostor ? [] : stufen.slice(1)) {
            if (art && art[s] && art[s].nurWurf === true) continue;
            const a = ab(s);
            if (a != null) G.push({ stufe: s, ab: a + (innen instanceof Function ? innen(h) : innen) });
        }
        return G.length ? { erste: stufen[0], grenzen: G, h } : null;
    }
    // DIE EINE WAHL DER STUFE (das Stufen-Gesetz, lod.K5 — jede Familie wählt hier: Bau, Tor, Baum, Streu, Wagen, Mensch, Tier):
    // wer eine Stufe trägt, hält sie bis (1 − h)·ab, wer davor steht, kommt ab (1 + h)·ab hinein; ohne Zustand (Spawn) die Grenze
    // selbst. `G` = die Grenzen des Gesetzes (`_wechselGesetz`: der Fehler der Stufe am Schirm, höchstens ihr Haushalt), je Grenze
    // ihre Hysterese `h` (sonst die der Art, G.h); `s` = die Größe des Eintrags (die Grenzen stehen bei Größe 1).
    function stufe(d, cur, G, s) {
        let st = G.erste;
        for (const g of G.grenzen) {
            const ab = g.ab * s;
            const h = g.h > 0 ? g.h : G.h;
            const schwelle = !Number.isFinite(cur) ? ab : cur >= g.stufe ? ab * (1 - h) : ab * (1 + h);
            if (d > schwelle) st = g.stufe;
        }
        return st;
    }
    // DAS DETAIL AM BILD (wuchs1, Schöpfer 5.12.: „gehe ich nah heran, müsste es detaillierter werden“): das EINE stetige Maß, aus
    // dem ein Werk seine Form wächst (`wuchs(saat, d)`, phyto-core `wuchsAmBild`) — die Höhe, die es am Schirm in Bildpunkten
    // höchstens trägt, solange es in der Stufe `stufe` steht. Eine Stufe zeigt sich ab der Grenze, an der der Fehler ihrer Vorlage
    // T.px trägt (`wechsel`), und wer in ihr steht, hält sie bis (1 − h) dieser Grenze (`stufe`): ihr größtes Bild ist T.px ÷ (e ·
    // (1 − h)) Bildpunkte je Größe der Zeile — unabhängig vom Schirm (Fehler und Größe skalieren mit derselben Brennweite). Die
    // erste Stufe hat kein größtes Bild (Infinity: die volle Form, der Kanon). Der Baum (Zeile `tree`, Anteil der Sichthöhe):
    // L1 782 px, L2 361 px am Schirm 1080 (Weber & Penn 1995, „Degradation at Range“: dieselbe Saat, die Teile fallen nach dem
    // Maß r2 ∝ 1 ÷ Bildhöhe des Baums; Karis 2021: der Wechsel unter 1 px Fehler). Das Detail eines einzelnen Werks im Bild ist
    // `px(höhe, abstand, f)`. `hyst` die Hysterese der Art (sonst T.hyst).
    function detail(T, kind, stufe, vorlage, hyst) {
        if (!(stufe > 0)) return Infinity;
        const Z = T.fehler[kind];
        const z = Z && Z[vorlage != null ? vorlage : "*"];
        const e = z ? z[stufe] : undefined;
        if (!(e > 0)) return wirf("LOD_SCHIRM.fehler." + kind + "." + (vorlage != null ? vorlage : "*") + "." + stufe);
        const h = Number.isFinite(hyst) ? hyst : T.hyst;
        return T.px / (e * (1 - h));
    }
    // DER HAUSHALT AM BILD (wuchs2, 5.12.): die Dreiecke, die eine Stufe höchstens kostet — die Pixel ihres größten Bilds (das
    // Quadrat der Bildhöhe: die Stufe 0 so hoch wie der Schirm, jede weitere ihr `detail`) mal der Dichte `trisJePx`. Die
    // Kosten folgen dem Schirm, nie einer Zahl je Stufe (Karis 2021, Nanite: die Arbeit folgt den Pixeln). Baum am Schirm 1080:
    // L0 384 912, L1 201 763 (bis wuchs2 12 000 / 2 900 — die Zeile schnitt die Röhren der Birke, `_roehreDetail`).
    function haushalt(T, kind, stufe) {
        const h = stufe > 0 ? detail(T, kind, stufe) : T.zeilen;
        if (!(T.trisJePx > 0)) return wirf("LOD_SCHIRM.trisJePx");
        return Math.round(T.trisJePx * h * h);
    }
    // DER ABSTAND AM AUGE (wuchs5, Schöpfer 6.12.: „sobald du ein fliegendes auge … kommt meist das bild nicht hinterher“): der
    // EINE Abstand, an dem jede Stufe gilt — der waagrechte Abstand `d` mit der Höhe `h` des Auges über dem höchsten Grund des
    // Rings (Wirt `state.stufeAuge.h`, Stoff `stufeHoehe`, Wahl der GPU `lage.hoehe.x`). Strugar 2009 (CDLOD, LODSelect: der Kasten
    // MIT Höhe gegen die Kugel um das Auge, Stufen-Verhältnis 2,0): h ist für jeden Punkt am Grund eine untere Schranke seines
    // Abstands, die Hypotenuse 1-Lipschitz in d und h — jeder Spielraum in d trägt. Am Boden 0 (das Auge steht unter dem Kamm des
    // Rings): die Wahl ist dort die in XZ. Leser: Boden, Baum, Streu, Wiese.
    function abstand(d, h) {
        return h > 0 ? Math.hypot(d, h) : d;
    }
    // DER RAND AM AUGE (einheit18): die EINE Ableitung jedes Wechsels von naher in ferne Form, den kein Fehler einer Vorlage trägt —
    // die Zeile `art` der Tafel (T.rand, Meter am Schirm des Solls) an der Brennweite `f` des Schirms, der zeichnet, höchstens so
    // grob wie am Schirm des Solls `fSoll` (wie der Boden: ein kleinerer Schirm nimmt keinen Rand, Lehre 13). Quelle: Cesium 3D
    // Tiles (die Ferne der Städte als HLOD: SSE = e · H / (2 d · tan(θ/2)), Schwelle `maximumScreenSpaceError` 16 px) · Karis 2021
    // (Nanite: < 1 px) — der Rand wächst mit der Brennweite (größerer Schirm, Fernglas) wie jede Grenze am Schirm. Am Schirm des
    // Solls und darunter byte-gleich die Zeile. Eine fehlende Zeile bricht beim Namen (`bruch`, sonst wirft der Kern).
    function rand(T, art, f, fSoll, bruch) {
        const m = T.rand ? T.rand[art] : undefined;
        if (!(m > 0)) return (bruch || wirf)("LOD_SCHIRM.rand." + art);
        return f > fSoll ? m * (f / fSoll) : m;
    }
    return Object.freeze({ tafel, brennweite, grenze, px, wechsel, grenzen, stufe, detail, haushalt, abstand, rand });
})();
// DIE STUFE AM AUGE reist im Terrain-Namensraum zu jedem Leser (Wirt, Studio-Bühne, node): EINE Quelle (E3).
__terrainCore.LOD_AUGE = LOD_AUGE;
// die Dreiecks-Zeile einer gebauten Baum-Stufe am Schirm des Solls (`lod.budget.tree[stufe].tris`, gelesen beim Bau)
function __baumHaushalt(stufe) {
    return LOD_AUGE.haushalt(LOD_AUGE.tafel(), "tree", stufe);
}
// DIE BÄNDER DES BAUMS AM AUGE (E3, einheit5) — die EINE Ableitung der Baum-Stufen für Welt (`_stufenSchirm`) und Labor
// (foundry-bruecke `lodAmAuge`, `updateTreeLOD` und die Blende von `injectWind`): die Schwellen d0/d1 sind das Gesetz des Wechsels
// (`LOD_AUGE.wechsel`, Zeile `tree`) für einen Baum der Referenz-Höhe `ref` an der Brennweite `f` des Schirms, der zeichnet; Blende
// (fade, fade0) und Hysterese (hyst) des Buchs `lod` stehen in Metern am Schirm des Solls (`fSoll`, LOD_SCHIRM.zeilen im Sichtfeld
// des Rufers) und folgen den Schwellen mit k = Schwelle am Schirm ÷ Schwelle am Soll. Bis einheit5 trug das Labor eigene 12/26 m
// (PORTAL_RENDER_CONFIG.lod.d0/d1), im Shader GEBACKEN — bei 34° Sichtfeld stand ein Baum der Referenz-Höhe an seiner L0/L1-Grenze
// 2,5-mal so groß im Bild wie in der Welt (1080 Zeilen: Brennweite 1 766 gegen 704 px). Band: Luebke et al. 2003 (p = ε·H / (2d·tan(θ/2))), Karis 2021 (Nanite: < 1 px Fehler).
// → { d0, d1, fade, fade0, hyst } in Metern der Wahrnehmungs-Distanz (`vLodD`).
function baumBaenderAmAuge(T, lod, ref, f, fSoll) {
    const d0 = LOD_AUGE.wechsel(T, "tree", 1, ref, f),
        d1 = LOD_AUGE.wechsel(T, "tree", 2, ref, f);
    const k = d0 / LOD_AUGE.wechsel(T, "tree", 1, ref, fSoll);
    return { d0, d1, fade: lod.fade * k, fade0: lod.fade0 * k, hyst: lod.hyst * k };
}
__terrainCore.baumBaenderAmAuge = baumBaenderAmAuge;
