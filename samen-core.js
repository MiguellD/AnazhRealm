// AnazhRealm — samen-core.js: DER SAMEN-BAUM (Welle SAMEN, 19.11.2026).
//
// Die EINE Quelle jedes Zufalls der Welt (studio-vertrag G2.3: alle Zufälligkeit fließt aus dem Samen): der EINE Generator
// mulberry32 (Tommy Ettinger, 32-bit-Zustand, Schritt γ = 0x6d2b79f5), sein Schritt auf einem Zustand, den der Wirt hält, der
// EINE Text-Hash (FNV-1a über die UTF-16-Einheiten) und der Baum `samenBaum(wurzel)`: je benanntem Pfad ein eigener Strom aus
// dem Samen der Welt — eine Ziehung mehr in einem Pfad verschiebt nie einen anderen. Bis hier lebte mulberry32 fünfzehnmal
// (foundry, phyto ×3, porta, klang, fachwerk, schmiede, Himmel, Lofi, Busch, Wiese ×2, Hülle, Klang-Labor) — bit-gleich, aber
// jede Kopie ein Ort, an dem der Strom auseinanderlaufen konnte.
//
// Geladen VOR jedem Kern in jedem Kontext: cores.manifest.json (erste Zeile — Foundry-Faden und Node-Harness folgen), index.html
// (vor phyto-core, der Stamm liest ihn über die Tags), die Fäden des Gesetzes (`FADEN_QUELLE.kerne`), die Klang-Werkstatt, jede
// Labor-Seite unter worlds/, die Node-Lader (`studioKern`, `fadenScope`, `kernKontext`). Ein Kern, der ihn nicht findet, bricht
// beim Laden beim Namen (kein stiller Ersatz-Strom).
//
// DER VERTRAG DES ZUFALLS AM ORT (E1, 5.12.): wer Zufall aus Saat + Ort braucht, liest `__samenCore.samenOrt.<art>(…)` je Ruf am
// globalen Namen und schreibt keine eigene Mischung; ein Kern ohne Samen-Kern bricht beim Namen (nie ein `|| eigenerHash`).
// Eine neue Art kommt nur mit festem Vektor in `ORT_VEKTOR` hierher — heute 22 Arten an EINEM Tisch (gitter · planet · netz · paar ·
// sinus · sinusRaster · totholz · locke · haarTon · stummel · blatt; die Alt-Formeln knuth · imul · hausSeite · alter · fenster ·
// holzTon · raster · grenze · vormischung · genesis; der Wurf des Setzers je Ort `los`).
//
// GESETZ-KERN (studio-vertrag §9): STUDIO_VERTRAG = 1 und FUNKTION = 1 — keine Rezepte, keine Gestalt, kein Welt-Zustand außer den
// Strömen, die er aus der Saat ableitet. Ganzzahl-Arithmetik (Math.imul, >>>): auf jeder Plattform dieselben Bits — außer den vier
// Sinus-Arten des Orts-Zufalls (Gleitkomma, byte-gleich aus schmiede, fachwerk und foundry gezogen; Stufe B ersetzt sie).
(function (root) {
    "use strict";

    const VERSION = 1;
    const GAMMA = 0x6d2b79f5; // der Schritt des Zustands (die Weyl-Folge des Generators)

    // DIE MISCHUNG eines vorgerückten Zustands → [0, 1). Ein Zustand als int32 oder uint32 trägt dieselben 32 Bit (der Kern der
    // Kopien hielt beide Formen, das Ergebnis war dasselbe).
    function mische(a) {
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    // DER STROM eines 32-bit-Starts: jede Zahl wird zuerst ToInt32 (die Form der Kanon-Kopie `a |= 0`), dann je Zug γ weiter.
    function mulberry32(a) {
        return function () {
            a |= 0;
            a = (a + GAMMA) | 0;
            return mische(a);
        };
    }

    // DER SCHRITT AUF FREMDEM ZUSTAND: der Wirt hält den Zustand selbst (`halter[feld]`, uint32 — er reist im Stand, etwa die
    // Harmonie der Lofi-Musik `state.symphony.lofi.rngState`); der Schritt rückt ihn vor und gibt den Zug.
    function mulberrySchritt(halter, feld) {
        const a = (halter[feld] = (halter[feld] + GAMMA) >>> 0);
        return mische(a);
    }

    // DER EINE TEXT-HASH: FNV-1a 32 bit über die UTF-16-Einheiten (charCodeAt) → uint32. Dieselbe Zahl wie der Bau-Same
    // (`_bauSame`), der Strom eines Namens (`_streamRng`) und der Same des Walds (`_forestSeedInt`) sie rechneten.
    function samenHash(text) {
        const s = String(text);
        let h = 2166136261;
        for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
        return h >>> 0;
    }

    // DER STROM JE (SAME, SALZ): die Vor-Mischung (murmur3-Konstanten) trennt die Teilsysteme eines Baus — jedes Salz sein Strom,
    // die Gestalt bleibt über die Stufen deckungsgleich (L1 zieht dieselben Zahlen, baut nur gröber). Der Start 0 wird γ (der Wächter
    // der Kopien). Leser: fachwerk `ausZufall` (die Ausstattung), schmiede `arenaStrom` (die Arena).
    function salzStrom(seed, salz) {
        let h = (Math.imul((seed >>> 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(salz | 0, 0xc2b2ae35)) >>> 0;
        h = (h ^ (h >>> 16)) >>> 0 || GAMMA;
        return mulberry32(h);
    }

    // DER STROM EINES SAMENS (das LCG der Welt, [0, 1)): was ein Akt würfelt — Streuung, Drehung, Größe — und der Bestand des
    // Gaus (leben-core `bestand`, über den Wirt `samen`). Hier im Baum, weil Seite UND Faden ihn lesen: der Stamm
    // (`_samenStrom`) reicht ihn durch, der Gau-Faden (voxel-worker) reicht ihn dem Kern. Bis hier stand er im Stamm
    // (stamm/siedlung-ort.js `_samenStrom`), der Faden kannte ihn nicht. `samenStromRoh` ist derselbe Strom ab einem fertigen
    // uint32-Start OHNE den Wächter der Null (der Würfel des Dorfs, fachwerk `dorfWuerfel`, mischt seinen Start selbst).
    // `lcgSchritt` ist sein EINER Schritt (uint32 → uint32), gerufen vom Strom und vom Schritt auf fremdem Zustand.
    function lcgSchritt(s) {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s;
    }
    function samenStromRoh(s) {
        return function () {
            s = lcgSchritt(s);
            return s / 4294967296;
        };
    }
    function samenStrom(same) {
        return samenStromRoh(Number(same) >>> 0 || 1);
    }
    // DERSELBE STROM AUF FREMDEM ZUSTAND (wie `mulberrySchritt`): der Wirt hält den uint32-Zustand selbst (`halter[feld]`), weil er
    // ihn liest — das Haus (fachwerk `HAUS`) nimmt vor Einheit A einen Schnappschuss und setzt Einheit B des Doppelhauses auf ihn
    // zurück, damit beide Hälften dieselben Züge ziehen.
    function samenStromSchritt(halter, feld) {
        return (halter[feld] = lcgSchritt(halter[feld])) / 4294967296;
    }

    // DER XORSHIFT-STROM (Marsaglia 2003, „Xorshift RNGs", Tripel 13 · 17 · 5), [0, 1) in 16 bit (die unteren 16 Bit des Zustands
    // / 2^16): die vier Textur-Samen des Hauses (fachwerk `texZiegelwand`, `texDach`, `texPutz`, `texStein`) und sein Hof
    // (`hofFuer`) schrieben ihn bis hier fünfmal selbst — byte-gleich hierher gezogen. Ab einem fertigen uint32-Start OHNE
    // Wächter: der Start 0 bleibt 0 (der Strom zieht dann ewig 0, wie er es dort tat).
    function xorshiftStrom(s) {
        s = s >>> 0;
        return function () {
            s ^= s << 13;
            s ^= s >>> 17;
            s ^= s << 5;
            s >>>= 0;
            return (s & 0xffff) / 0x10000;
        };
    }

    // DER STROM DER STRÄHNEN (Alt-Formel, hält die Welt — EINE Quelle ist nicht EINE Formel): das LCG der ANSI-C-Norm (C89
    // §4.10.2.2, `rand`-Beispiel: × 1 103 515 245 + 12 345), uint32 → [0, 1) ab einem fertigen Start OHNE Wächter. Die Lage jeder
    // Strähne des Haars (foundry `__streuGeo`) zog ihn bis hier selbst — byte-gleich hierher gezogen (das Produkt ist Gleitkomma wie
    // dort: oberhalb 2^53 rundet es, dieselben Bits auf jeder Plattform, weil IEEE 754 runden MUSS).
    function haarStrom(s) {
        return function () {
            s = (s * 1103515245 + 12345) >>> 0;
            return s / 4294967296;
        };
    }

    // DIE ZWEI MISCHER (32 → 32 bit, Bijektionen): `mischeMurmur` ist der Abschluss von murmur3 (Austin Appleby, fmix32: 16 · ×0x85ebca6b ·
    // 13 · ×0xc2b2ae35 · 16), `mischeLowbias` der lowbias32 (Chris Wellons 2018, Hash-Prospector: 16 · ×0x7feb352d · 15 · ×0x846ca68b ·
    // 16, exakter Bias 0,1735 — das Maß des Prospectors: Abstand der Lawinen-Tafel vom Ideal 1/2). Leser: stadt `rangSchluessel` (murmur), planet `planetHash` (lowbias über `samenHash`).
    function mischeMurmur(h) {
        let x = h >>> 0;
        x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
        x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
        return (x ^ (x >>> 16)) >>> 0;
    }
    function mischeLowbias(h) {
        h ^= h >>> 16;
        h = Math.imul(h, 0x7feb352d);
        h ^= h >>> 15;
        h = Math.imul(h, 0x846ca68b);
        h ^= h >>> 16;
        return h >>> 0;
    }

    // DER ORTS-ZUFALL (E1, Saat × Ort → Zahl, zustandslos): jede Art ist die Arithmetik, die ein Kern bis hier selbst schrieb —
    // byte-gleich hierher gezogen, beim Namen ihres Lesers. Es sind EHRLICH elf Arten, nicht eine (das Vereinen ändert die Welt
    // jeder Saat und ist ein eigener Schnitt); die vier Sinus-Arten (sinus, sinusRaster, stummel, blatt) sind Gleitkomma (Math.sin: ihre Bits sind je Plattform nicht
    // garantiert — die sieben Ganzzahl-Arten prüft der Kern beim Laden, `ORT_VEKTOR`).
    // gitter: gelaende `zufall` — die Saat sh, drei Gitter-Zahlen (k + 1), Ausgangs-Mischung 15 · 13 · 16 → [0, 1)
    function ortGitter(sh, i, j, k) {
        let h = sh ^ Math.imul(i | 0, 0x27d4eb2d) ^ Math.imul(j | 0, 0x165667b1) ^ Math.imul((k | 0) + 1, 0x9e3779b1);
        h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
        h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
        h ^= h >>> 16;
        return (h >>> 0) / 4294967296;
    }
    // planet: planet `planetZufall` — der Schlüssel k und drei Zähler, je Zähler eine lowbias-Runde → [0, 1)
    function ortPlanet(k, a, b, c) {
        let h = mischeLowbias((k ^ Math.imul((a | 0) + 0x27d4eb2f, 0x9e3779b1)) >>> 0);
        h = mischeLowbias((h ^ Math.imul((b | 0) + 0x632be5ab, 0x85ebca77)) >>> 0);
        h = mischeLowbias((h ^ Math.imul((c | 0) + 0x2545f491, 0xc2b2ae3d)) >>> 0);
        return h / 4294967296;
    }
    // netz: stadt `netzHash` — beliebig viele Zahlen, je Zahl eine murmur-Runde ((a, b) ≠ (b, a)) → uint32
    function ortNetz() {
        let h = 0x9e3779b9;
        for (let q = 0; q < arguments.length; q++) h = mischeMurmur((h ^ (arguments[q] | 0)) >>> 0);
        return h;
    }
    // paar: tetrapoda `verhaltenHash` — FNV-1a über zwei 32-bit-Wörter (nicht über Bytes) → uint32
    function ortPaar(a, b) {
        let h = 2166136261 >>> 0;
        h ^= a >>> 0;
        h = Math.imul(h, 16777619) >>> 0;
        h ^= b >>> 0;
        h = Math.imul(h, 16777619) >>> 0;
        return h >>> 0;
    }
    // sinus: schmiede `hnoise` (dort × 2 − 1) — der Bruchteil von sin(·) · 43 758,5453 → [0, 1), Gleitkomma
    function ortSinus(x, y, z) {
        const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
        return s - Math.floor(s);
    }
    // sinusRaster: fachwerk `_noise01` — derselbe Sinus, vorher auf 1e-9 gerastert (ein ULP der Plattform erreicht so nie das
    // Byte der Ecke, haus-stoff-1 Kopf 2) → [0, 1), Gleitkomma
    function ortSinusRaster(x, y, z) {
        const h = (Math.round(Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 1e9) / 1e9) * 43758.5453;
        return h - Math.floor(h);
    }
    // DIE FÜNF ARTEN DES BAUMS UND DES HAARS (einheit5, 5.12.; Alt-Formeln, sie halten die Welt jeder Saat): foundry-core schrieb
    // sie bis hier selbst — byte-gleich hierher gezogen, der Name sagt, was sie würfeln.
    // totholz: foundry `__totholzSchnitt` — Lauf k, Glied n, die Saat s (ganzzahlig) → [0, 1): ob und wo ein Lauf bricht
    function ortTotholz(s, k, n) {
        let h = Math.imul((k + 1) ^ 0x2c1b3c6d, 0x297a2d39) ^ Math.imul(n + 7, 0x5bd1e995) ^ s;
        return altHalb(h, 0x85ebca6b) / 4294967296; // der gemeinsame Schwanz (15 · ×k · 13), wie `alter`
    }
    // locke: foundry `__streuGeo` — die Saat s und die Nummer i der Locke → [0, 1): der Ton der Locke
    function ortLocke(s, i) {
        const h = (Math.imul((i + 1) ^ (s >>> 0), 0x45d9f3b) ^ (Math.imul(i + 1, 0x27d4eb2d) >>> 15)) >>> 0;
        return (Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0) / 4294967296;
    }
    // haarTon: foundry `__streuGeo` — der Start des Ton-Stroms der Strähnen aus der Saat (Knuths multiplikativer Hash, ×⌊2^32/φ⌋) → uint32
    function ortHaarTon(s) {
        return (Math.imul(s >>> 0 || 1, 2654435761) ^ 0x9e3779b9) >>> 0;
    }
    // stummel: foundry `emitTreeRezept` (die Stummel toter Äste) — ein Punkt des Stamms → [0, 1), Gleitkomma (Sinus, 43 758,5)
    function ortStummel(x, y, z) {
        const n = Math.sin(x * 12.9 + y * 78.2 + z * 37.7) * 43758.5;
        return n - Math.floor(n);
    }
    // blatt: foundry `emitTreeRezept` (der Ton eines Blatts, in jeder Stufe derselbe) — die Lage des Blatts → [0, 1), Gleitkomma
    function ortBlatt(x, y, z) {
        const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
        return s - Math.floor(s);
    }
    // los: fachwerk `dorfLayout` (der Setzer, `amOrt`) — der Wurf je Ort eines Loses: die Basis des Loses, der Weg und die Seite
    // des Zeigers, die Stelle k im Raster der Versuche, das Salz des Wurfs (Versatz 0, Fuge 0x5bd1e995) → [0, 1)
    function ortLos(basis, weg, seite, k, salz) {
        const h = basis ^ Math.imul(weg + 1, 0x9e3779b1) ^ Math.imul(seite > 0 ? 0x85ebca6b : 0xc2b2ae35, 1) ^ Math.imul(k + 1, 0x27d4eb2f) ^ salz;
        return mischeLowbias(h) / 4294967296;
    }
    const samenOrt = Object.freeze({
        gitter: ortGitter,
        planet: ortPlanet,
        netz: ortNetz,
        paar: ortPaar,
        sinus: ortSinus,
        sinusRaster: ortSinusRaster,
        totholz: ortTotholz,
        locke: ortLocke,
        haarTon: ortHaarTon,
        stummel: ortStummel,
        blatt: ortBlatt,
        // die Alt-Formeln (unten: was sie würfeln, wer sie liest)
        knuth: altKnuth,
        imul: altImul,
        hausSeite: altHausSeite,
        alter: altAlter,
        fenster: altFenster,
        holzTon: altHolzTon,
        raster: altRaster,
        grenze: altGrenze,
        vormischung: altVormischung,
        genesis: altGenesis,
        los: ortLos,
    });

    // DER FESTE VEKTOR JE ART (Selbsttest beim Laden): 1 000 Aufrufe an festen Orten, die Prüfsumme (FNV-1a über die 32-bit-Bilder
    // der Ergebnisse) gegen die Zahl der alten Kopie im Kern des Lesers (gerechnet am 5.12. vor dem Umzug). Die Ganzzahl-Arten
    // brechen beim Laden beim Namen; die Sinus-Arten nennt `samenOrtProbe()` nur (Gleitkomma, Plattform).
    const ORT_VEKTOR = Object.freeze({
        gitter: 4139303603,
        planet: 3690919019,
        netz: 1221388839,
        paar: 1135545517,
        sinus: 251833773,
        sinusRaster: 3934855773,
        totholz: 1329903482,
        locke: 2694643955,
        haarTon: 602409941,
        stummel: 771060136,
        blatt: 1771003779,
        knuth: 3765684523,
        imul: 2421499973,
        hausSeite: 3578392939,
        alter: 2558585573,
        fenster: 1982655205,
        holzTon: 280632512,
        raster: 183400329,
        grenze: 261799271,
        vormischung: 2828982194,
        genesis: 3243397269,
        los: 622944504,
    });
    // der Ruf je Art im Vektor (an 1 000 festen Orten: die Saat s, drei Zahlen a b c, die Nummer n — Gleitkomma, null-Saat und
    // negative Zahlen, wo die Formel sie nimmt)
    const gleit = (f, s, a, b, c) => f(a * 0.37, b * 0.11, c * 1.3);
    const ORT_RUF = Object.freeze({
        gitter: (f, s, a, b, c) => f(s, a, b, c),
        planet: (f, s, a, b, c) => f(s, a, b, c),
        netz: (f, s, a, b, c, n) => f(s, a, b, c, n),
        paar: (f, s, a) => f(s, a),
        sinus: gleit,
        sinusRaster: gleit,
        totholz: (f, s, a, b) => f(s, a, b),
        locke: (f, s, a) => f(s, a),
        haarTon: (f, s) => f(s),
        stummel: gleit,
        blatt: gleit,
        knuth: (f, s, a, b, c, n) => (n % 3 === 0 ? f(s) : n % 3 === 1 ? f(a * 0.37) : f(b, 2246822519, 13)),
        imul: (f, s, a, b, c, n) => (n % 2 ? f(a) : f(s, 0x5bd1e995, 0x9e3779b1)),
        hausSeite: (f, s, a, b, c, n) => f(n % 2 ? s : a * 0.37),
        alter: (f, s, a, b, c, n) => f(n % 5 === 0 ? null : n % 2 ? s : a, n & 2),
        fenster: (f, s, a, b, c, n) => f(n % 5 === 0 ? null : s, n % 2 ? "x" : "z", a, b * 0.1, c * 0.37),
        holzTon: gleit,
        raster: (f, s, a, b, c) => f(a, b, c),
        grenze: (f, s, a, b, c, n) => f(s, "R" + c + String.fromCharCode(200 + (n % 50))),
        vormischung: (f, s, a, b, c, n) => f(s, n % 2 ? 0x2c1b3c6d : 0x5eed7ec4, n % 17, n % 2 ? 0x9e3779b9 : 0x85ebca6b),
        genesis: (f, s, a, b, c, n) => f(s, c, n % 23),
        los: (f, s, a, b, c, n) => f(s, a, n % 2 ? 1 : -1, c, n % 3 ? 0x5bd1e995 : 0),
    });
    function ortVektor(art) {
        const f = samenOrt[art], ruf = ORT_RUF[art];
        let p = 2166136261;
        for (let n = 0; n < 1000; n++) {
            const v = ruf(f, Math.imul(n + 1, 0x9e3779b1) >>> 0, n * 7 - 300, n * 13 - 500, n % 11, n);
            p = Math.imul(p ^ (v < 1 ? Math.floor(v * 4294967296) >>> 0 : v >>> 0), 16777619);
        }
        return p >>> 0;
    }
    function samenOrtProbe() {
        const r = {};
        for (const art of Object.keys(ORT_VEKTOR)) {
            const ist = ortVektor(art);
            r[art] = { soll: ORT_VEKTOR[art], ist: ist, gleich: ist === ORT_VEKTOR[art] };
        }
        return r;
    }
    // die Ganzzahl-Arten und die Alt-Formeln (Gleitkomma nur im Produkt) brechen beim Laden beim Namen
    for (const art of ["gitter", "planet", "netz", "paar", "totholz", "locke", "haarTon", "knuth", "imul", "hausSeite", "alter", "fenster", "holzTon", "raster", "grenze", "vormischung", "genesis", "los"]) {
        const ist = ortVektor(art);
        if (ist !== ORT_VEKTOR[art])
            throw new Error("samen-core: der Orts-Zufall `" + art + "` weicht vom festen Vektor ab (" + ist + " ≠ " + ORT_VEKTOR[art] + ")");
    }

    // ── DIE ALT-FORMELN (Wort der Radeon 5.12.: EINE Quelle heißt nicht EINE Formel). Jede Art ist ein Mischer, den ein Kern bis
    // hier selbst schrieb, byte-gleich hierher gezogen und nach dem benannt, was er würfelt. Alt-Formel, hält die Welt: das
    // Vereinen mit einer Art oben änderte die Welt jeder Saat. Gleiche Formeln mit anderen Konstanten sind EINE Art mit
    // Parameter. Gleitkomma steht nur im Produkt (IEEE-754 rundet es auf jeder Plattform gleich, kein Math.sin), darum prüft der
    // Kern jede Art beim Laden an ihrem festen Vektor in `ORT_VEKTOR` (gerechnet an den alten Kopien in fachwerk-core vor dem Umzug).
    // Sie stehen am EINEN Tisch `samenOrt` (5.12.: bis hier ein eigener Tisch der Alt-Formeln mit eigenem Vektor und eigener Prüfung).
    // knuth: das Knuth-Produkt im Gleitkomma, (x · k + c) mod 2^32 → uint32 (k = 2654435761, c = 0, wenn nicht genannt).
    // Leser: fachwerk das Seiten-Bit der Esse und der Fassade, der Deck-Ton je Reet-Lage, `kulturFromSeed`, der Versatz der Treppe.
    function altKnuth(x, k, c) {
        return (x * (k === undefined ? 2654435761 : k) + (c || 0)) >>> 0;
    }
    // imul: das Knuth-Produkt in Ganzzahl, (x ^ salz) · k mod 2^32 → uint32 (k = 2654435761, wenn nicht genannt).
    // Leser: fachwerk `hofstattFront` (die Front der Hofstatt), `haushaltVon` (der Haushalt).
    function altImul(x, salz, k) {
        return Math.imul(x ^ (salz | 0), k === undefined ? 2654435761 : k) >>> 0;
    }
    // hausSeite: Knuth-Produkt + γ, dann 16 · ×2246822519 (Gleitkomma) · 13 → uint32. Leser: fachwerk die Seite des
    // Treppen-Schachts und der Kamin-Strom.
    function altHausSeite(seed) {
        let h = (seed * 2654435761 + 0x9e3779b9) >>> 0;
        h = ((h ^ (h >>> 16)) * 2246822519) >>> 0;
        return (h ^ (h >>> 13)) >>> 0;
    }
    // die halbe Ausgangs-Mischung 15 · ×k · 13 (int32 oder uint32 hinein, dieselben 32 Bit) → uint32
    function altHalb(x, k) {
        x = Math.imul(x ^ (x >>> 15), k) >>> 0;
        return (x ^ (x >>> 13)) >>> 0;
    }
    // alter: fachwerk `_alterWurf` — zwei Würfe je Bau (k wählt das Salz), Saat null ist 3 → [0, 1) in 16 bit
    function altAlter(seed, k) {
        const h = Math.imul(((seed == null ? 3 : seed) | 0) ^ (k ? 0x51ed270b : 0x2545f491), 0x9e3779b1);
        return (altHalb(h, 0x85ebca6b) & 0xffff) / 0x10000;
    }
    // fenster: fachwerk `fensterSchlaeft` — der Wurf je Fenster aus Saat, Wand-Achse (perp), Wand-Seite, Lage u und Höhe cy
    // (je auf 1/4 gerastert) → [0, 1) in 16 bit
    function altFenster(seed, perp, wand, u, cy) {
        let h = Math.imul(((seed == null ? 3 : seed) | 0) ^ 0x632be5ab, 0x9e3779b1) ^ (perp === "x" ? 0x68e31da4 : 0x1b56c4e9) ^ (wand < 0 ? 0x2c1b3c6d : 0);
        h = Math.imul(h ^ Math.round(u * 4), 0x85ebca6b);
        h ^= h >>> 13;
        h = Math.imul(h ^ Math.round(cy * 4), 0xc2b2ae35);
        h ^= h >>> 16;
        return ((h >>> 0) & 0xffff) / 0x10000;
    }
    // holzTon: fachwerk `woodTint` — das Patina-Feld je Brett aus dem Ort (x, y, z) → uint32
    function altHolzTon(x, y, z) {
        let h = ((x * 131.7 + y * 57.2 + z * 97.3) * 1000) | 0;
        h = (h ^ (h >>> 13)) >>> 0;
        h = Math.imul(h, 2246822519) >>> 0;
        return (h ^ (h >>> 15)) >>> 0;
    }
    // raster: fachwerk der Ton je Raster-Zelle der Faser (Teschner et al. 2003, die drei Primzahlen) → uint32
    function altRaster(kx, ky, kz) {
        return altHalb((Math.imul(kx, 73856093) ^ Math.imul(ky, 19349663) ^ Math.imul(kz, 83492791)) >>> 0, 0x2c1b3c6d);
    }
    // grenze: fachwerk `grenzWurf` — der Wurf je Haus und Nachbar-Region: FNV-1a über das Wort ab der Saat ^ γ → [0, 1)
    function altGrenze(seed, wort) {
        let x = ((seed >>> 0) ^ 0x9e3779b9) >>> 0;
        for (let c = 0; c < wort.length; c++) x = Math.imul(x ^ wort.charCodeAt(c), 16777619) >>> 0;
        return altHalb(x, 2246822519) / 4294967296;
    }
    // vormischung: (s ^ salz) · 2654435761 + (i + 1) · k mod 2^32 → uint32. Leser: fachwerk die Rang-Vormischung vor
    // stadt `rangSchluessel` (zwei Salze) und `genesisSame`.
    function altVormischung(s, salz, i, k) {
        return (Math.imul(s ^ salz, 2654435761) + Math.imul(i + 1, k)) >>> 0;
    }
    // genesis: fachwerk `genesisSame` — der Same eines Elements des Genesis-Orts aus Saat, Art (salz) und Nummer → uint32, nie 0
    function altGenesis(seed, salz, i) {
        let h = altVormischung(seed, Math.imul(salz, 0x9e3779b1), i, 0x85ebca6b);
        h = (h ^ (h >>> 15)) >>> 0;
        return Math.imul(h, 0x2c1b3c6d) >>> 0 || 1;
    }

    // DIE SAAT EINES PFADS: der Hash von „<wurzel>:<pfad>" — ein Pfad ist ein NAME, nie eine Stelle in einer Zieh-Reihenfolge.
    function samenSaat(wurzel, pfad) {
        return samenHash(String(wurzel) + ":" + String(pfad));
    }

    // DER SAMEN-BAUM einer Wurzel (der Same einer Welt, eines Orts, eines Programms): `samen(pfad)` ist der Strom des Pfads,
    // `samen.saat(pfad)` seine Saat, `samen.zweig(pfad)` der Baum darunter (`zweig("a")("b")` ist `samen("a:b")`).
    function samenBaum(wurzel) {
        const w = String(wurzel);
        const samen = function (pfad) {
            return mulberry32(samenSaat(w, pfad));
        };
        samen.saat = function (pfad) {
            return samenSaat(w, pfad);
        };
        samen.zweig = function (pfad) {
            return samenBaum(w + ":" + String(pfad));
        };
        return samen;
    }

    // ═══ DIE ZEIT DER WELT (platz2 9.12., Schlange B12; Schöpfer 9.12.: „vektorielle parameter über epochen … in einem system“) ═══
    // EINE Zeit-Achse für jedes Gesetzbuch: das Jahr eines Orts und seine Region → die Epoche (`epocheVon`), und jeder Wert, der
    // sich über die Jahre wandelt, ist eine KURVE über das Jahr (`zeitKurve`: stückweise linear zwischen Knoten, eine Zahl oder ein
    // Vektor; `zeitStufe`: die Zeile, die ab ihrem Jahr gilt). Hier, weil jeder Kern den Samen-Kern zuerst lädt: Haus, Wagen, Leib
    // und jede künftige Gattung lesen dieselbe Achse und antworten mit EIGENEN Werten — keine Tafel je Buch rechnet das Jahr selbst.
    // Bis hier rechnete jedes Buch sein Jahr eigens: vehicle `epocheAusJahr` (die Stufen des Wagens), koerper `alterPyramide` (die
    // Pyramide des Jahrs), fachwerk `trachtBei` (die Tracht der Region) — drei Schleifen über Jahres-Knoten, je eine Grenz-Regel.
    // Die Epochen nach dem Dreiperiodensystem (Thomsen 1836) mit ihrem Beginn JE REGION: Bronze in der Ägäis um −3200, in
    // Mitteleuropa um −2200 (Reinecke Bz A1), im Norden um −1700 (Montelius I), in China um −1900 (Erlitou); Eisen in der Ägäis um
    // −1100, Mitteleuropa −800 (Hallstatt C), im Norden −500 (vorrömische Eisenzeit), in China −500; das Mittelalter ab 500 (476),
    // im Norden ab 1050 (das Ende der Wikingerzeit), in Japan ab 1185 (Kamakura); die Frühe Neuzeit ab 1500, in Japan ab 1603 (Edo);
    // die Industrie in Mitteleuropa ab 1835 (Nürnberg–Fürth), in Japan ab 1868 (Meiji) — die übrigen Regionen 1850/1860 ANGENOMMEN;
    // die Moderne ab 1914, die Gegenwart ab 1990, die Zukunft ab 2030 (alle Regionen, ANGENOMMEN). Die Regionen sind die der Welt
    // (fachwerk REGION_HIST); eine fremde Region bricht laut. Der Anfang der Steinzeit ist der Beginn des Holozäns (−9600, PPNA).
    // prettier-ignore
    const ZEIT_GESETZ = Object.freeze({
        ursprung: -9600,
        regionen: Object.freeze(["mitteleuropa", "alpin", "mediterran", "nordisch", "fernost", "antik"]),
        epochen: Object.freeze([
            Object.freeze({ id: "steinzeit",   lab: "Steinzeit",     ab: Object.freeze({ mitteleuropa: -9600, alpin: -9600, mediterran: -9600, nordisch: -9600, fernost: -9600, antik: -9600 }) }),
            Object.freeze({ id: "bronzezeit",  lab: "Bronzezeit",    ab: Object.freeze({ mitteleuropa: -2200, alpin: -2200, mediterran: -3200, nordisch: -1700, fernost: -1900, antik: -3200 }) }),
            Object.freeze({ id: "eisenzeit",   lab: "Eisenzeit · Antike", ab: Object.freeze({ mitteleuropa: -800, alpin: -800, mediterran: -1100, nordisch: -500, fernost: -500, antik: -1100 }) }),
            Object.freeze({ id: "mittelalter", lab: "Mittelalter",   ab: Object.freeze({ mitteleuropa: 500, alpin: 500, mediterran: 500, nordisch: 1050, fernost: 1185, antik: 500 }) }),
            Object.freeze({ id: "neuzeit",     lab: "Frühe Neuzeit", ab: Object.freeze({ mitteleuropa: 1500, alpin: 1500, mediterran: 1500, nordisch: 1500, fernost: 1603, antik: 1500 }) }),
            Object.freeze({ id: "industrie",   lab: "Industrie",     ab: Object.freeze({ mitteleuropa: 1835, alpin: 1850, mediterran: 1860, nordisch: 1850, fernost: 1868, antik: 1860 }) }),
            Object.freeze({ id: "moderne",     lab: "Moderne",       ab: Object.freeze({ mitteleuropa: 1914, alpin: 1914, mediterran: 1914, nordisch: 1914, fernost: 1914, antik: 1914 }) }),
            Object.freeze({ id: "gegenwart",   lab: "Gegenwart",     ab: Object.freeze({ mitteleuropa: 1990, alpin: 1990, mediterran: 1990, nordisch: 1990, fernost: 1990, antik: 1990 }) }),
            Object.freeze({ id: "zukunft",     lab: "Zukunft",       ab: Object.freeze({ mitteleuropa: 2030, alpin: 2030, mediterran: 2030, nordisch: 2030, fernost: 2030, antik: 2030 }) }),
        ]),
        // DIE UNTER-EPOCHEN (platz2 9.12., Schlange B12 zweiter Lauf): die Zeitbänder der Bauweise und der Tracht, je Region ihr
        // Beginn — die Tafeln der Bücher (fachwerk REGION_HIST und TRACHT, die Legenden EPOCHEN) nennen ihre Zeile beim NAMEN einer
        // Unter-Epoche (`zeitJahr`), keine trägt ein eigenes Jahr. Die Folge je Region steigt streng (der Nerv `zeitKnotenBruch`
        // beim Laden jeder Tafel, `zeitTafel`). Die Periodisierung der Kunstgeschichte Mitteleuropas: die Römische Kaiserzeit ab
        // Christi Geburt (die Zählung der Archäologie nördlich der Alpen), das Spätmittelalter ab 1250, im Norden ab 1350 (die Pest),
        // in Japan ab 1336 (Muromachi); die Renaissance ab 1500, in Italien ab 1400 (Quattrocento), im Norden und in den Alpen ab
        // 1550 (nach der Reformation 1536), in Japan ab 1603 (Edo); der Barock ab 1650 (der Westfälische Friede 1648); die Zeit um
        // 1800 (Klassizismus; die „große männliche Entsagung“ der dunklen Tracht, Flügel 1930); die Gründerzeit ab 1871, im Norden
        // ab 1880 (der industrielle Durchbruch 1870–1890), in Japan ab 1868 (Meiji); die Jahrhundertwende 1900 (der Anzug, die
        // Reform-Architektur); die Zwischenkriegszeit ab 1919 (Bauhaus), in den Alpen ab 1930; die Nachkriegszeit ab 1945, in Japan
        // ab 1955 (der Wiederaufbau der Städte); die Spätmoderne ab 1965 (die Jeans als Alltag, die volle Moderne). Die Alpen 1350 /
        // 1550 / 1930 und die Zeilen ohne Leser (mediterran und antik nach dem Mittelalter) sind ANGENOMMEN.
        phasen: Object.freeze([
            Object.freeze({ id: "kaiserzeit",       lab: "Römische Kaiserzeit", ab: Object.freeze({ mitteleuropa: 0,    alpin: 0,    mediterran: 0,    nordisch: 0,    fernost: 0,    antik: 0 }) }),
            Object.freeze({ id: "fruehmittelalter", lab: "Frühmittelalter",     ab: Object.freeze({ mitteleuropa: 500,  alpin: 500,  mediterran: 500,  nordisch: 1050, fernost: 1185, antik: 500 }) }),
            Object.freeze({ id: "spaetmittelalter", lab: "Spätmittelalter",     ab: Object.freeze({ mitteleuropa: 1250, alpin: 1350, mediterran: 1250, nordisch: 1350, fernost: 1336, antik: 1250 }) }),
            Object.freeze({ id: "renaissance",      lab: "Renaissance",         ab: Object.freeze({ mitteleuropa: 1500, alpin: 1550, mediterran: 1400, nordisch: 1550, fernost: 1603, antik: 1400 }) }),
            Object.freeze({ id: "barock",           lab: "Barock",              ab: Object.freeze({ mitteleuropa: 1650, alpin: 1650, mediterran: 1650, nordisch: 1650, fernost: 1700, antik: 1650 }) }),
            Object.freeze({ id: "klassizismus",     lab: "Klassizismus",        ab: Object.freeze({ mitteleuropa: 1800, alpin: 1800, mediterran: 1800, nordisch: 1800, fernost: 1800, antik: 1800 }) }),
            Object.freeze({ id: "gruenderzeit",     lab: "Gründerzeit",         ab: Object.freeze({ mitteleuropa: 1871, alpin: 1871, mediterran: 1871, nordisch: 1880, fernost: 1868, antik: 1871 }) }),
            Object.freeze({ id: "jahrhundertwende", lab: "Jahrhundertwende",    ab: Object.freeze({ mitteleuropa: 1900, alpin: 1900, mediterran: 1900, nordisch: 1900, fernost: 1900, antik: 1900 }) }),
            Object.freeze({ id: "zwischenkrieg",    lab: "Zwischenkriegszeit",  ab: Object.freeze({ mitteleuropa: 1919, alpin: 1930, mediterran: 1919, nordisch: 1919, fernost: 1919, antik: 1919 }) }),
            Object.freeze({ id: "nachkrieg",        lab: "Nachkriegszeit",      ab: Object.freeze({ mitteleuropa: 1945, alpin: 1945, mediterran: 1945, nordisch: 1945, fernost: 1955, antik: 1945 }) }),
            Object.freeze({ id: "spaetmoderne",     lab: "Spätmoderne",         ab: Object.freeze({ mitteleuropa: 1965, alpin: 1965, mediterran: 1965, nordisch: 1965, fernost: 1965, antik: 1965 }) }),
        ]),
    });
    // DAS JAHR EINER EPOCHE ODER UNTER-EPOCHE beim Namen in einer Region (ZEIT_GESETZ: `epochen` und `phasen`) — die EINE Quelle jedes
    // Knotens einer Tafel; ein fremder Name oder eine fremde Region bricht laut
    function zeitJahr(id, region) {
        const z = ZEIT_GESETZ.phasen.find((p) => p.id === id) || ZEIT_GESETZ.epochen.find((e) => e.id === id);
        if (!z) throw new Error("samen-core zeitJahr: „" + id + "“ ist keine Epoche und keine Unter-Epoche der Welt (ZEIT_GESETZ)");
        if (!(region in z.ab)) throw new Error("samen-core zeitJahr: die Region „" + region + "“ ist keine der Welt (ZEIT_GESETZ.regionen)");
        return z.ab[region];
    }
    // DIE UNTER-EPOCHE eines Jahrs in einer Region → { id, lab, ab, bis } (vor der Kaiserzeit die Epoche des Jahrs, `epocheVon`)
    function zeitPhase(jahr, region) {
        const P = ZEIT_GESETZ.phasen;
        let k = -1;
        for (let i = 0; i < P.length; i++) if (zeitJahr(P[i].id, region) <= jahr) k = i;
        if (k < 0) {
            const e = epocheVon(jahr, region);
            return { id: e.id, lab: e.lab, ab: e.ab, bis: Math.min(e.bis, zeitJahr(P[0].id, region)) };
        }
        return { id: P[k].id, lab: P[k].lab, ab: zeitJahr(P[k].id, region), bis: k + 1 < P.length ? zeitJahr(P[k + 1].id, region) : Infinity };
    }
    // DIE TAFEL EINES BUCHS auf der Zeit der Welt: je Region ihre Zeilen, das Feld `feld` (ein Index der Reihe oder ein Name) trägt
    // den NAMEN einer (Unter-)Epoche → dieselbe Tafel mit ihrem Jahr in der Region (eine Kopie je Zeile). Steigen die
    // Jahre einer Region nicht streng, bricht sie beim Laden laut (der Nerv `zeitKnotenBruch`) — eine Tafel, die die Zeit falsch
    // ordnet, steht nie still in der Welt
    function zeitTafel(tafel, feld) {
        const T = {};
        for (const region of Object.keys(tafel)) {
            const Z = tafel[region].map((z) => {
                const k = Array.isArray(z) ? z.slice() : Object.assign({}, z);
                k[feld] = zeitJahr(z[feld], region);
                return k;
            });
            const b = zeitKnotenBruch(Z.map((z) => z[feld]));
            if (b) throw new Error("samen-core zeitTafel: die Tafel ordnet die Zeit in " + region + " falsch — Zeile " + b.i + " (" + tafel[region][b.i][feld] + ", " + b.jetzt + ") liegt nicht nach ihrer Vorgängerin (" + b.vorher + ")"); // prettier-ignore
            T[region] = Z;
        }
        return T;
    }
    // DIE LAGE EINES JAHRS zwischen steigenden Knoten-Jahren J → { i, t }: der Knoten i, an dem das Jahr steht oder hinter dem es
    // liegt, und der Anteil t ∈ [0, 1) des Wegs zum nächsten — vor dem ersten Knoten { 0, 0 }, ab dem letzten { n − 1, 0 }, auf einem
    // Knoten genau { k, 0 } (die Kurve trägt dort SEINEN Wert, bit-gleich). Ein Jahr ohne Zahl steht am ersten Knoten.
    function zeitLage(J, jahr) {
        const n = J.length;
        if (!(jahr > J[0])) return { i: 0, t: 0 };
        for (let k = 1; k < n; k++) {
            if (jahr < J[k]) return { i: k - 1, t: (jahr - J[k - 1]) / (J[k] - J[k - 1]) };
            if (jahr === J[k]) return { i: k, t: 0 };
        }
        return { i: n - 1, t: 0 };
    }
    // DIE KURVE ÜBER DAS JAHR: Knoten [[jahr, wert], …] (die Jahre steigen), der Wert eine Zahl oder ein Vektor (Reihe von Zahlen,
    // gleich lang) → der Wert im Jahr, stückweise linear, an den Enden gehalten. Ein Wert je Epoche ist so EINE Kurve, kein Sprung.
    function zeitKurve(knoten, jahr) {
        const L = zeitLage(
            knoten.map((k) => k[0]),
            jahr
        );
        const a = knoten[L.i][1];
        if (L.t === 0) return Array.isArray(a) ? a.slice() : a;
        const b = knoten[L.i + 1][1];
        return Array.isArray(a) ? a.map((x, j) => x + (b[j] - x) * L.t) : a + (b - a) * L.t;
    }
    // DIE ACHSE EINES JAHRS über steigende Knoten-Jahre J (die Stufen eines Buchs: i + t, stetig, geklemmt) — die Stufe des Wagens,
    // die Zeile einer Tafel
    function zeitAchse(J, jahr) {
        const L = zeitLage(J, jahr);
        return L.i + L.t;
    }
    // DIE STUFE IM JAHR: aus Zeilen mit ihrem Jahr im Feld `feld` (Vorgabe `ab`; eine Zeile als Reihe [jahr, …]: 0), steigend,
    // die letzte, die bis zum Jahr begann; vor der ersten die erste
    function zeitStufe(zeilen, jahr, feld) {
        const f = feld == null ? "ab" : feld;
        let z = zeilen[0];
        for (const r of zeilen) if (r[f] <= jahr) z = r;
        return z;
    }
    // DIE EPOCHE eines Jahrs in einer Region (ZEIT_GESETZ) → { id, lab, i, ab, bis, achse }: `achse` = i + der Anteil des Wegs durch
    // die Epoche (stetig über alle Epochen, 0 … n − 1; die Zukunft trägt keinen Weg). Eine Region ohne Zeile bricht laut.
    function epocheVon(jahr, region) {
        const E = ZEIT_GESETZ.epochen;
        if (!E[0].ab[region]) throw new Error("samen-core epocheVon: die Region „" + region + "“ ist keine der Welt (ZEIT_GESETZ.regionen)");
        const J = E.map((e) => e.ab[region]);
        const L = zeitLage(J, jahr);
        const e = E[L.i];
        return { id: e.id, lab: e.lab, i: L.i, ab: J[L.i], bis: L.i + 1 < E.length ? J[L.i + 1] : Infinity, achse: L.i + L.t };
    }
    // DER NERV DER KURVE (die Ratsche, Schlange B12): eine Kurve über das Jahr ist nur eine Funktion des Jahrs, wenn ihre Knoten-Jahre
    // STEIGEN (Δ > 0 a) — sonst liest das spätere Jahr einen früheren Wert. → null (hält) | { i, vorher, jetzt } (der Knoten i fällt
    // hinter seinen Vorgänger). Der Leser, der eine Achse an der Welt SETZT, fragt ihn (stamm `_werkDerZeit`)
    function zeitKnotenBruch(J) {
        for (let k = 1; k < J.length; k++) if (!(J[k] > J[k - 1])) return { i: k, vorher: J[k - 1], jetzt: J[k] };
        return null;
    }

    // ═══ DER STAND DER WELT (platz2 9.12., Schlange B12; Schöpfer 9.12.: „statussymbolniveau“) ═══
    // EINE Achse Stand s ∈ [0, 1] für jedes Gesetzbuch: s ist der RANG eines Haushalts in der Verteilung des Vermögens seines Orts
    // (0 der ärmste, 1 der reichste) — jedes Buch antwortet mit eigenen Werten (Haus: Raumprogramm, Geschosse und Zier über `wohl`).
    // Das Vermögen ist lognormal um den Median: ln(V / Median) ~ N(0, σ²), σ eine Kurve über das Jahr (`zeitKurve`). Alfani 2017
    // (EINITE, „Europe's rich 1300–present“): der Anteil der obersten 10 % am Vermögen stieg von 45–55 % um 1500 auf 70–80 % um 1800,
    // die Reichen (≥ 10 × Median) waren um 1500 3–5 % der Haushalte. Für die Lognormale ist der Anteil der obersten 10 %
    // 1 − Φ(z₀,₉ − σ) mit z₀,₉ = 1,2816: 50 % ⇒ σ = 1,2816, 75 % ⇒ σ = 1,9561 — und dieselbe σ von 1500 trägt 3,6 % Reiche (im Band:
    // zwei Zahlen der Quelle, EIN Gesetz). Vor 1500 und nach 1800 hält die Kurve ihr Ende (ANGENOMMEN, bis eine Quelle es trägt).
    // Die Stufen: reich ab 10 × Median (Alfani), wohlhabend das oberste Zehntel, arm unter ½ Median (die relative Armut, OECD).
    // prettier-ignore
    const STAND_GESETZ = Object.freeze({
        sigma: Object.freeze([Object.freeze([1500, 1.2816]), Object.freeze([1800, 1.9561])]),
        band: Object.freeze({ reich1500: Object.freeze([0.03, 0.05]), oben1500: Object.freeze([0.45, 0.55]), oben1800: Object.freeze([0.70, 0.80]) }),
        reichAb: 10, wohlhabendAb: 0.9, armUnter: 0.5,
        stufen: Object.freeze([
            Object.freeze({ id: "arm", lab: "arm" }), Object.freeze({ id: "mittel", lab: "mittel" }),
            Object.freeze({ id: "wohlhabend", lab: "wohlhabend" }), Object.freeze({ id: "reich", lab: "reich" }),
        ]),
    });
    // Φ (Abramowitz & Stegun 7.1.26, |Fehler| < 1,5e-7) und Φ⁻¹ (Acklam 2003, |relativer Fehler| < 1,2e-9)
    function normalVerteilung(x) {
        const z = Math.abs(x) / Math.SQRT2, t = 1 / (1 + 0.3275911 * z);
        const e = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z);
        return 0.5 * (1 + (x < 0 ? -e : e));
    }
    function normalQuantil(p) {
        const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
        const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
        const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
        const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
        const q = p < 0.02425 ? Math.sqrt(-2 * Math.log(p)) : p > 1 - 0.02425 ? Math.sqrt(-2 * Math.log(1 - p)) : 0;
        if (p < 0.02425) return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
        if (p > 1 - 0.02425) return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
        const r = (p - 0.5) * (p - 0.5);
        return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * (p - 0.5)) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
    }
    // σ des Vermögens im Jahr (die Kurve des Gesetzes oder die genannten Knoten `knoten`)
    function standSigma(jahr, knoten) {
        return zeitKurve(knoten || STAND_GESETZ.sigma, Number.isFinite(jahr) ? jahr : STAND_GESETZ.sigma[0][0]);
    }
    // DAS VERMÖGEN eines Haushalts vom Rang s im Jahr: das Vielfache des Medians, exp(σ · Φ⁻¹(s)) — s geklemmt auf [0,001; 0,999]
    function standVermoegen(s, jahr) {
        const p = Math.min(0.999, Math.max(0.001, +s));
        return Math.exp(standSigma(jahr) * normalQuantil(p));
    }
    // DIE STUFE des Rangs s im Jahr → { id, lab, vielfach }: reich ab 10 × Median, wohlhabend im obersten Zehntel, arm unter ½ Median
    function standStufe(s, jahr) {
        const G = STAND_GESETZ, v = standVermoegen(s, jahr), S = G.stufen;
        const z = v >= G.reichAb ? S[3] : s >= G.wohlhabendAb ? S[2] : v < G.armUnter ? S[0] : S[1];
        return { id: z.id, lab: z.lab, vielfach: v };
    }
    // der Anteil der Reichen (≥ 10 × Median) im Jahr: 1 − Φ(ln 10 / σ)
    function standReichAnteil(jahr, knoten) {
        return 1 - normalVerteilung(Math.log(STAND_GESETZ.reichAb) / standSigma(jahr, knoten));
    }
    // DER NERV DES STANDS (die Ratsche): die Kurve σ trägt die Zahlen ihrer Quelle — die Reichen um 1500 und der Anteil der obersten
    // 10 % um 1500 und 1800 im Band (Alfani 2017). → null (hält) | { was, wert, band }. `knoten` (optional) prüft andere Knoten (der
    // Selbsttest provoziert so den Bruch). Der Leser, der den Stand an ein Werk SETZT (die Hülle, `standFach`), fragt ihn
    function standBruch(knoten) {
        const B = STAND_GESETZ.band, oben = (j) => 1 - normalVerteilung(normalQuantil(0.9) - standSigma(j, knoten));
        const proben = [["reich1500", standReichAnteil(1500, knoten)], ["oben1500", oben(1500)], ["oben1800", oben(1800)]];
        for (const [was, w] of proben) if (!(w >= B[was][0] && w <= B[was][1])) return { was: was, wert: w, band: B[was] };
        return null;
    }
    // DIE PFLEGE DES STANDS (B12 dritter Lauf, Schöpfer 10.12.: „Stand ist ein Zustand auf gleichem Los und gleicher Gestalt“): der
    // Stand formt kein Raumprogramm, er pflegt — das Geld für Instandhaltung wächst mit dem Vermögen v (Vielfaches des Medians) mit
    // der Elastizität ε, die Abnutzung zwischen zwei Erneuerungen schrumpft wie v^−ε. Quelle: Gyourko & Tracy 2006 (Wharton WP 432),
    // Einkommens-Elastizität der Ausgaben für Reparatur und Instandhaltung 0,60 (CEX), Band 0,4–0,8. Der Deckel ¼–4 hält die Ränder
    // der Lognormale (Rang 0,001 / 0,999) vom Unsinn fern. → der Faktor auf das Alter seit der letzten Erneuerung; der Median 1.
    const STAND_PFLEGE = Object.freeze({ eps: 0.6, band: Object.freeze([0.4, 0.8]), deckel: Object.freeze([0.25, 4]) });
    function standPflege(v, P) {
        const G = P || STAND_PFLEGE, w = Number.isFinite(v) && v > 0 ? v : 1;
        return Math.min(G.deckel[1], Math.max(G.deckel[0], Math.pow(w, -G.eps)));
    }
    // DER NERV DER PFLEGE (die Ratsche, O(1) auf dem Wert, den der Leser ohnehin rechnet): q · v^ε = 1 innerhalb des Deckels, die
    // Elastizität im Band der Quelle, der Median 1 → null (hält) | { was, wert, band }. `P` (optional) prüft ein anderes Gesetz
    function standPflegeBruch(v, q, P) {
        const G = P || STAND_PFLEGE;
        if (!(G.eps >= STAND_PFLEGE.band[0] && G.eps <= STAND_PFLEGE.band[1])) return { was: "eps", wert: G.eps, band: STAND_PFLEGE.band };
        if (standPflege(1, G) !== 1) return { was: "median", wert: standPflege(1, G), band: [1, 1] };
        const roh = Math.pow(v, -G.eps);
        if (roh >= G.deckel[0] && roh <= G.deckel[1] && Math.abs(q * Math.pow(v, G.eps) - 1) > 1e-9) return { was: "q·v^ε", wert: q * Math.pow(v, G.eps), band: [1, 1] }; // prettier-ignore
        if (!(q >= G.deckel[0] && q <= G.deckel[1])) return { was: "deckel", wert: q, band: G.deckel };
        return null;
    }
    // DER SCHADEN DES STANDS (B12 vierter Lauf, Schöpfer 10.12.: „gleiches Los, gleiche Gestalt“): die Schwere der Verwitterung der
    // Fassade Sw (Anteil der geschädigten Fläche, gewichtet) aus dem Stand des Hauses — der Ärmste trägt das Lebensende, der Reichste
    // die gepflegte Wand, dazwischen stetig und konvex (die Pflege wächst mit dem Vermögen, `standPflege`). Quelle: Silva, de Brito
    // et al. 2021 (Buildings 11, 615, CC BY 4.0): Sw gepflegt 0, Lebensende der Putz- und Holzfassade bei Sw 0,20–0,30 → der Wert
    // des Lebensendes 0,30 am Stand 0, der Median (0,5) 0,075. Leser: fachwerk-core `buildInstance` (die Zahl je Haus, `__stand`),
    // der Wirt `_gefuegeStoff` (Abplatzen, Spritzsaum, Läufer, Grau).
    const STAND_SCHADEN = Object.freeze({ max: 0.3, band: Object.freeze([0.2, 0.3]), potenz: 2 });
    function standSchaden(stand, P) {
        const G = P || STAND_SCHADEN, s = Number.isFinite(stand) ? Math.min(1, Math.max(0, stand)) : 0.5;
        return G.max * Math.pow(1 - s, G.potenz);
    }
    // DER NERV DES SCHADENS (die Ratsche auf dem Wert, den `buildInstance` ohnehin rechnet): das Lebensende im Band der Quelle, Sw im
    // Intervall [0, max], gepflegt (Stand 1) 0, und Sw fällt im Stand → null (hält) | { was, wert, band }
    function standSchadenBruch(stand, sw, P) {
        const G = P || STAND_SCHADEN;
        if (!(G.max >= STAND_SCHADEN.band[0] && G.max <= STAND_SCHADEN.band[1])) return { was: "lebensende", wert: G.max, band: STAND_SCHADEN.band };
        if (standSchaden(1, G) !== 0) return { was: "gepflegt", wert: standSchaden(1, G), band: [0, 0] };
        if (!(sw >= 0 && sw <= G.max)) return { was: "sw", wert: sw, band: [0, G.max] };
        if (Math.abs(sw - standSchaden(stand, G)) > 1e-9) return { was: "sw(stand)", wert: sw, band: [standSchaden(stand, G), standSchaden(stand, G)] }; // prettier-ignore
        if (standSchaden(Math.min(1, (stand || 0) + 0.01), G) > sw + 1e-12) return { was: "fällt", wert: sw, band: [0, sw] };
        return null;
    }
    // DER STAND JE HAUS (B12 fünfter Lauf, Koordinator 10.12.: „der Stand eines Hauses ist eine Funktion aus Saat, Ort, Welt-Uhr und
    // dem Wohl seines Haushalts … absolut, nie der Rang im Dorf“): das Wohl w ist das Vielfache des Medians (dieselbe Achse wie
    // `standVermoegen`), sein Rang im Vermögen der Zeit z_w = ln w ÷ σ(Jahr); der Stand des HAUSES ist Φ(ρ · z_w + √(1 − ρ²) · η) mit
    // η ~ N(0, 1) aus der Saat des Baus — gleich auf jedem Peer, nie gehalten. ρ ist die Bindung des Zustands an das Geld; Quelle:
    // English Housing Survey (Live Table DA3203, gelesen bei der Health Foundation 2023: im untersten Fünftel des Einkommens 17,4 %
    // der Haushalte in Wohnungen unter dem Mindeststandard, im obersten 10,4 % — das Verhältnis 1,67; EHS 2024–25: 14–17 % gegen 12 %,
    // 1,2–1,4). ρ = 0,11 trägt 1,55, die Mitte; die Grenze des Lebensendes (Sw ≥ 0,20, Silva, de Brito et al. 2021) liegt bei
    // 1 − √(0,2 ÷ 0,3) = 18,4 % der Häuser (EHS 2022 je Besitzform 10–21 %). Ein reicher Ort steht höher, ein armer tiefer — mit
    // derselben Streuung, die die Daten zeigen: das Geld erklärt wenig vom Zustand. `seed` → der Strom des Salzes STAND_LOS.salz
    // prettier-ignore
    const STAND_LOS = Object.freeze({ rho: 0.11, verhaeltnis: Object.freeze([1.2, 1.7]), lebensende: 0.2, band: Object.freeze([0.1, 0.21]), salz: 0x5a7d });
    function standLos(wohl, jahr, seed, P) {
        const G = P || STAND_LOS, w = Number.isFinite(wohl) && wohl > 0 ? wohl : 1;
        const u = Math.min(1 - 1e-9, Math.max(1e-9, salzStrom(seed >>> 0, G.salz)()));
        return normalVerteilung(G.rho * (Math.log(w) / standSigma(jahr)) + Math.sqrt(1 - G.rho * G.rho) * normalQuantil(u));
    }
    // das Verhältnis des Lebensendes im untersten zum obersten Fünftel des Vermögens, das ρ trägt: ∫ φ(x) · Φ((c − ρx) ÷ √(1 − ρ²))
    // über x < −q₀,₈ gegen x > q₀,₈ (Trapez, 400 Schritte) — einmal je Gesetz gerechnet, der Nerv liest die Zahl
    const losVerhaeltnis = new Map();
    function standLosVerhaeltnis(P) {
        const G = P || STAND_LOS;
        if (losVerhaeltnis.has(G)) return losVerhaeltnis.get(G);
        const c = normalQuantil(1 - Math.sqrt(G.lebensende / STAND_SCHADEN.max)), q = normalQuantil(0.8), r = Math.sqrt(1 - G.rho * G.rho);
        const teil = (a, b) => { let f = 0; const h = (b - a) / 400; for (let i = 0; i <= 400; i++) { const x = a + i * h; f += (i % 400 ? 1 : 0.5) * Math.exp(-x * x / 2) * normalVerteilung((c - G.rho * x) / r); } return f * h; }; // prettier-ignore
        const v = teil(-8, -q) / teil(q, 8);
        losVerhaeltnis.set(G, v);
        return v;
    }
    // DER NERV DES STANDS JE HAUS (die Ratsche auf dem Wert, den der Ort ohnehin setzt, O(1)): der Stand in (0, 1) und das Los seines
    // Wohls, Jahrs und seiner Saat; mehr Wohl nie tieferer Stand; die Grenze des Lebensendes und das Verhältnis der Fünftel, das ρ
    // trägt, im Band der Quelle → null (hält) | { was, wert, band }. `P` (optional) prüft ein anderes Gesetz
    function standLosBruch(wohl, jahr, seed, s, P) {
        const G = P || STAND_LOS, soll = standLos(wohl, jahr, seed, G), grenze = 1 - Math.sqrt(G.lebensende / STAND_SCHADEN.max), v = standLosVerhaeltnis(G); // prettier-ignore
        if (!(s > 0 && s < 1)) return { was: "stand", wert: s, band: [0, 1] };
        if (Math.abs(s - soll) > 1e-12) return { was: "los", wert: s, band: [soll, soll] };
        if (G.rho > 0 && !(standLos((wohl > 0 ? wohl : 1) * 2, jahr, seed, G) > s)) return { was: "wohl", wert: s, band: [s, 1] };
        if (!(grenze >= G.band[0] && grenze <= G.band[1])) return { was: "lebensende", wert: grenze, band: G.band };
        if (!(v >= G.verhaeltnis[0] && v <= G.verhaeltnis[1])) return { was: "fünftel", wert: v, band: G.verhaeltnis };
        return null;
    }

    // DAS ALTER (A84): die Dauer SEIT einem Ereignis (Brand, Tod, Keimung, Stempel) — ein Intervall, kein Zeitpunkt (W3C OWL-Time
    // 2022: Interval = hasBeginning + hasTemporalDuration, 10 TemporalUnits unitSecond … unitMillenium; Tage je Einheit nach dem
    // gregorianischen Jahr 365,2425 d = UCUM a_g, ISO 8601). EINE Tafel für den Aufsauger (scripts/lib/entwurf-saug.cjs VORKOMMEN) und
    // den Stempel der Welt (stamm/feld-dsl.js `_entwurfBauen`): [OWL-Einheit, Wort der Prosa, Tage je Einheit, Kürzel nach UCUM]
    const ALTER_EINHEIT = Object.freeze([
        Object.freeze(["unitMillenium", /jahrtausend/, 365242.5, null]),
        Object.freeze(["unitCentury", /jahrhundert/, 36524.25, null]),
        Object.freeze(["unitDecade", /jahrzehnt/, 3652.425, null]),
        Object.freeze(["unitYear", /(?<![\wäöüß])jahre?(?![\wäöüß])/, 365.2425, /^(a|a_g|yr|jahre?)$/]),
        Object.freeze(["unitMonth", /(?<![\wäöüß])monate?n?(?![\wäöüß])/, 30.436875, /^(mo|mo_g|monate?)$/]),
        Object.freeze(["unitWeek", /(?<![\wäöüß])wochen?(?![\wäöüß])/, 7, /^(wk|wochen?)$/]),
        Object.freeze(["unitDay", /(?<![\wäöüß])tage?n?(?! des jahres)(?![\wäöüß])/, 1, /^(d|tage?)$/]),
        Object.freeze(["unitHour", /(?<![\wäöüß])stunden?(?![\wäöüß])/, 1 / 24, /^(h|stunden?)$/]),
        Object.freeze(["unitMinute", /(?<![\wäöüß])minuten?(?![\wäöüß])/, 1 / 1440, /^(min|minuten?)$/]),
        Object.freeze(["unitSecond", /(?<![\wäöüß])sekunden?(?![\wäöüß])/, 1 / 86400, /^(s|sekunden?)$/]),
    ]);
    // der Term des Alters (Darwin Core: ein Feld bindet an einen Term): Name, Term-Satz `haengt` und Etikett eines Parameters
    const ALTER_TERM = Object.freeze({
        wort: /^(alter|alter_?(jahre|wochen|tage)|dauer|seit)$/i,
        haengt: /(?<![\wäöüß])(seit|minus|jahre|jahrzehnte|jahrhunderte?|jahrtausende?|brand|feuer|tod|todes\w*|keimung|pflanzung)(?![\wäöüß])/i,
        etikett: /(\bseit\b|nach dem|post mortem)/i,
    });
    // (rein) der Maßstab eines Alters aus Prosa: die Einheiten des Intervalls und das Ereignis, an dem es beginnt
    function alterMassstab(text) {
        const s = String(text || "")
            .replace(/([a-zäöü])([A-Z])/g, "$1 $2")
            .replace(/_/g, " ")
            .toLowerCase();
        const einheiten = ALTER_EINHEIT.filter((e) => e[1].test(s)).map((e) => e[0]);
        const ereignis = (s.match(/(?<![\wäöüß])(brand|feuer|tod\w*|keimung|pflanzung|geburt|stempel)/) || [])[1] || null;
        return { ereignis, einheiten };
    }
    // (rein) Tage seit dem Ereignis in der Einheit eines Trägers (OWL-Einheit) → Zahl | NaN
    function alterInEinheit(tage, einheit) {
        const e = ALTER_EINHEIT.find((x) => x[0] === einheit);
        return e ? tage / e[2] : NaN;
    }
    // (rein) trägt eine Zeile der PARAMETER-Tafel ({ name, einheit, haengt, bereich }) das Alter? → null | { name, einheit, tageJe,
    // ereignis, bereich }: das Kürzel der Zeile führt (UCUM), sonst die EINE Einheit der Prosa; ohne beide ist tageJe NaN (der Nerv)
    function alterTraeger(z) {
        if (!z || typeof z !== "object") return null;
        const name = String(z.name || z.id || "");
        if (!(ALTER_TERM.wort.test(name) || (typeof z.haengt === "string" && ALTER_TERM.haengt.test(z.haengt)))) return null;
        const k = String(z.einheit || "").trim();
        const m = alterMassstab([z.haengt, name].join(" "));
        const e = (k && ALTER_EINHEIT.find((x) => x[3] && x[3].test(k))) || (m.einheiten.length === 1 ? ALTER_EINHEIT.find((x) => x[0] === m.einheiten[0]) : null); // prettier-ignore
        return { name, einheit: e ? e[0] : null, tageJe: e ? e[2] : NaN, ereignis: m.ereignis, bereich: Array.isArray(z.bereich) ? z.bereich : null };
    }
    // (rein) DER STEMPEL LIEST DIE WELT-UHR: das Alter eines Trägers = Wert des Stempels + (Welt-Tag − Tag des Stempels) in seiner
    // Einheit, gekappt an das Ende seines Bereichs — eine Funktion der Uhr (DENKWEISE Satz 8: der Stempel ist Geschichte, danach Funktion)
    function alterWert(stempel, tr, tage) {
        const v = +stempel + Math.max(0, +tage || 0) / tr.tageJe;
        return tr.bereich && v > tr.bereich[1] ? tr.bereich[1] : v;
    }
    // die Stufe, an der ein gebautes Alter neu baut: eine Oktave der Dauer (Faktor 2) — über den ganzen Bereich des Vulkan-Felds
    // (3 600 s … 3·10¹¹ s) höchstens log2(8,3·10⁷) ≈ 26 Bauten, nie einer je Bild
    const ALTER_STUFE = 2;
    function alterStufeNeu(gebaut, jetzt) {
        return gebaut > 0 ? jetzt / gebaut >= ALTER_STUFE : jetzt > gebaut;
    }
    // DER NERV DES ALTERS (Ratsche auf dem Wert, den der Stempel ohnehin setzt, O(1)): der Träger hat eine Einheit (OWL-Time
    // hasTemporalDuration), das Alter läuft nie rückwärts (≥ Stempel) und ist die Funktion der Uhr → null (hält) | { was, wert, band }
    function alterBruch(stempel, tr, tage, wert) {
        if (!(tr && tr.tageJe > 0)) return { was: "einheit", wert: tr ? tr.einheit : null, band: ["unitSecond", "unitMillenium"] };
        if (!(wert >= Math.min(+stempel, tr.bereich ? tr.bereich[1] : Infinity))) return { was: "rückwärts", wert, band: [+stempel, Infinity] };
        const soll = alterWert(stempel, tr, tage);
        if (Math.abs(wert - soll) > 1e-9 * Math.max(1, Math.abs(soll))) return { was: "uhr", wert, band: [soll, soll] };
        return null;
    }
    // Selbsttest (Laden, O(1)): die Zeile alter_feld des Vulkans (s, „Zeit (Tage–Jahrtausende)“) trägt das Alter in Sekunden, ein
    // Welt-Tag hebt 345 600 s auf 432 000 s; ein Träger ohne Einheit, ein rückwärts laufendes Alter feuern, ein gehaltenes schweigt
    {
        const tr = alterTraeger({ name: "alter_feld", einheit: "s", haengt: "Zeit (Tage–Jahrtausende)", bereich: [3600, 3e11] });
        const ohne = alterTraeger({ name: "alter", haengt: "Zeit (Tage–Jahrtausende)" });
        const riss = [];
        if (!tr || tr.einheit !== "unitSecond" || alterWert(345600, tr, 1) !== 432000) riss.push("alter_feld trägt nicht in Sekunden");
        if (alterTraeger({ name: "alter_zehe", einheit: "s", haengt: "Zeit (Sekunden)" })) riss.push("alter_zehe (Tageszeit) gilt als Alter");
        if (alterBruch(345600, tr, 1, 432000)) riss.push("ein gehaltenes Alter feuert");
        if (!alterBruch(345600, tr, 1, 345599) || !alterBruch(0, ohne, 1, 1)) riss.push("Rückwärts oder ohne Einheit schweigt");
        if (!alterStufeNeu(345600, 691200) || alterStufeNeu(345600, 432000)) riss.push("die Stufe des Alters");
        if (riss.length) throw new Error("samen-core.js: Selbsttest des Alters — " + riss.join(" · "));
    }

    // DIE FÄDEN DES FELDS (Satz 8: ein Parameter eines gesetzten Entwurfs ist eine FUNKTION aus Ort, Welt-Uhr und Saat, nie die
    // Zahl der Szene): je Parameter EIN Faden auf einen Namen des Welt-Felds (Namen aus beweis/weltfeld.cjs), er gilt nur bei
    // gleicher Einheit. Megyesi, Nawrocki, Haskell 2005 (J Forensic Sci 50:618): Zerfall folgt den Grad-Tagen ADD = Σ T_Luft
    // (Basis 0 °C) — die Temperatur ist die Luft am Ort zur Stunde. Ohne Feld-Wert bleibt die Vorgabe der Szene stehen.
    // Der AKT ist GESCHICHTE (die Felder, die der Stempel einmal liest, stamm/feld-dsl.js `_entwurfAkt`): saat, der Leib aus der
    // Saat (`leibAusSaat`: alterJahre, masseKg), die Haardichte der Wärme am Akt, Korn und Krone des Orts.
    const FADEN = Object.freeze({
        temperatur: Object.freeze({ feld: "tLuftC", einheit: "°C", k: 1 }),
        feuchte: Object.freeze({ feld: "feuchte", einheit: "rel.", k: 1 }),
        tageszeit: Object.freeze({ feld: "stunde", einheit: "h", k: 24 }),
        saat: Object.freeze({ feld: "saat", einheit: "", k: 1 }),
        masse: Object.freeze({ feld: "masseKg", einheit: "kg", k: 1 }),
        alterWochen: Object.freeze({ feld: "alterJahre", einheit: "Wochen", k: 52.1775 }),
        haarDichte: Object.freeze({ feld: "haarDichte", einheit: "1/cm²", k: 1 }),
        kornBoden: Object.freeze({ feld: "kornMm", einheit: "mm", k: 1 }),
        kronenHoehe: Object.freeze({ feld: "kroneM", einheit: "m", k: 1 }),
        // DIE EPOCHE AM ORT: das Jahr der nächsten Siedlung (ihr Plan-Jahr + Spanne, dieselbe Quelle, die Straßen alt macht)
        // läuft über die Knoten-Jahre des Buchs (`r.achse`, steigend) zur Stufe i + t — der Aufzug des Jahres 1300 ist Tretrad
        epoche: Object.freeze({ feld: "jahrOrt", einheit: "Stufe", achse: true }),
    });
    // DIE SPRACHE DER WELT (A147, EIN Ort für Sauger, Bindung und Skelett-Studio): die ACHSEN, über die ein Gesetzbündel in Raum und
    // Zeit in die Welt einfließt (TDWG Darwin Core 2023: ein Vorkommen ist Taxon + Location + Event, je Achse ein Term `dwc`), je Achse
    // der Leser der Welt (`datei` + `muster`, die Zeile liest der Sauger frisch), die Wörter, die einen Parameter an sie binden, und
    // sein Name im Vorschlag; daneben die PFLICHTEN des Anschlusses (je Feld der Leser in Studio und Welt) und die FÄDEN (oben).
    // A84 das ALTER ist die Dauer SEIT einem Ereignis — ein Intervall, kein Zeitpunkt (W3C OWL-Time 2022: hasBeginning + hasTemporalDuration)
    // prettier-ignore
    const WELT_ACHSEN = Object.freeze([
        { achse: "Art", dwc: "scientificName", datei: "stamm/werkstatt-vorschau.js", muster: /_studioStampFor\(blueprintName/, form: "_studioStampFor(blueprintName, ov) — die Art ist der Bauplan-Name", wort: /^(gattung|art|typ|sorte|spezies)$/i, haengt: /(?<![\wäöüß])(art|gattung|sorte|spezies)(?![\wäöüß])/i, name: "gattung" },
        { achse: "Saat", dwc: "occurrenceID", datei: "stamm/feld-dsl.js", muster: /_bauSame\("studio:"/, form: "seed ?? _bauSame(\"studio:\" + name) → ov.seed", wort: /^(saat|seed|same)$/i, haengt: /(?<![\wäöüß])(saat|seed)(?![\wäöüß])/i, name: "saat" },
        { achse: "Ort", dwc: "decimalLatitude/decimalLongitude", datei: "stamm/feld-dsl.js", muster: /spawn_studio:\s*\(/, form: "spawn_studio(what, ORT, …) — der Fuß des Werks an Breite/Länge der Welt", wort: /^(ort|lage|breite|laenge|palaeobreite|lat|lon)(_grad)?$/i, etikett: /(breitengrad|längengrad|geogr)/i, haengt: /(?<![\wäöüß])(ort|lage|breite|länge)(?![\wäöüß])/i, name: "ort" },
        { achse: "Kultur", dwc: "locality/country", datei: "worlds/huelle/huelle.js", muster: /function regionenDerWelt/, form: "regionenDerWelt() — REGION_HIST, die Kultur des Orts", wort: /^(kultur|region|marke|volk|stil)$/i, haengt: /(?<![\wäöüß])(kultur|region|volk|stil)(?![\wäöüß])/i, name: "kultur" },
        { achse: "Standort", dwc: "habitat", datei: "planet-core.js", muster: /function planetBiom/, form: "planetBiom(K, hoeheM) — Biom nach Whittaker aus Temperatur und Niederschlag", wort: /^(biom|klima|standort|feuchte|habitat|trockenheit|niederschlag|tjahr|sal|salz\w*|dt|druck_bar)$/i, etikett: /(temp|niederschlag|feuchte|salz|klima|biom|taupunkt)/i, haengt: /(?<![\wäöüß])(klima|standort|biom|habitat|niederschlag)(?![\wäöüß])/i, name: "biom" },
        { achse: "Epoche", dwc: "year/ChronometricAge", datei: "stamm/studio-wort.js", muster: /_werkDerZeit\(name, treffer/, form: "_werkDerZeit(name, treffer, ort, ov) → ov.epoche aus dem Jahr der Welt (epocheVon(jahr, region))", wort: /^(jahr|epoche|zeitalter|alter_ma|aera|baujahr)$/i, etikett: /(epoche|zeitalter|baujahr)/i, haengt: /(?<![\wäöüß])(epoche|zeitalter|jahr|ära|baujahr)(?![\wäöüß])/i, name: "jahr" },
        { achse: "Alter", dwc: "eventDate-Intervall (Beginn/Dauer)", datei: "stamm/feld-dsl.js", muster: /S\.alterWert\(E\.p\[tr\.name\], tr, tage\)/, form: "_entwurfAlterP(E) — Stempel + (Welt-Tag − geburt des Akts) in der Einheit des Trägers (samen-core alterWert)", wort: ALTER_TERM.wort, etikett: ALTER_TERM.etikett, haengt: ALTER_TERM.haengt, name: "alter" },
        { achse: "Jahreszeit", dwc: "month/startDayOfYear", datei: "stamm/bild-himmel.js", muster: /st\.seasonPhase = this\._saisonPhaseZu/, form: "state.seasonPhase 0..1 aus der Spielzeit (_saisonPhaseZu)", wort: /^(saison|jahreszeit|monat|doy|tag|jahrestag)$/i, etikett: /(tag des jahres|jahreszeit|monat)/i, haengt: /(?<![\wäöüß])(jahreszeit|saison|monat|tag des jahres)(?![\wäöüß])/i, name: "saison" },
        { achse: "Tageszeit", dwc: "eventTime", datei: "worlds/huelle/huelle.js", muster: /weltUhr\s*=/, form: "weltUhr = heimatStand.uhr (0..1 Tag, B.weltStunde)", wort: /^(t|uhr|uhrzeit|stunde|hour|tageszeit|ortszeit_h|\w+\.an)$/i, etikett: /(uhrzeit|stunde|tageszeit|sonnenhöhe)/i, haengt: /(?<![\wäöüß])(tageszeit|uhrzeit|uhr|sekunden?|tag(?! des jahres))(?![\wäöüß])/i, name: "t" },
        { achse: "Nähe", dwc: "coordinateUncertaintyInMeters", datei: "worlds/huelle/huelle.js", muster: /type:\s*"build-asset"/, form: "build-asset(preset, seed, LOD, ov) — Stufe 0..2 aus Abstand und Pixel", wort: /^(naehe|lod|stufe)$/i, haengt: /(?<![\wäöüß])(nähe|abstand|lod|stufe)(?![\wäöüß])/i, name: "naehe" },
    ].map(Object.freeze));
    // prettier-ignore
    const WELT_PFLICHTEN = Object.freeze([
        { feld: "Saat", datei: "stamm/feld-dsl.js", muster: /spawn_studio:\s*\(/, form: "spawn_studio(what, ort, count, SEED, ov) → _spawnStudioWerk", aus: "saat", achse: "Saat" },
        { feld: "Ort", datei: "stamm/feld-dsl.js", muster: /spawn_studio:\s*\(/, form: "spawn_studio(what, ORT, …) — das Werk steht in lokalen Koordinaten um seinen Ursprung", aus: "boden", achse: "Ort" },
        { feld: "Welt-Uhr t", datei: "worlds/huelle/huelle.js", muster: /weltUhr\s*=/, form: "weltUhr = heimatStand.uhr (B.uhr(u) 0..1, B.weltStunde)", aus: "uhr", achse: "Tageszeit" },
        { feld: "Nähe", datei: "worlds/huelle/huelle.js", muster: /type:\s*"build-asset"/, form: "build-asset(preset, seed, LOD, ov) — Stufe 0..2 aus Abstand und Pixel", aus: null, achse: "Nähe" },
        { feld: "Stoffnamen", datei: "vehicle-core.js", muster: /const STOFF = \{/, form: "STOFF-Tafel / materials() — benannte Stoffe, Farbe aus stoffFarbe(m)", aus: "stoffe" },
        { feld: "spawn_studio-Tag", datei: "stamm/werkstatt-vorschau.js", muster: /_studioStampFor\(blueprintName/, form: "_studioStampFor(blueprintName, ov) — der Tag ist der Bauplan-Name", aus: "titel", achse: "Art" },
        { feld: "Kamera", datei: "worlds/huelle/huelle.js", muster: /function buehne\(o\)/, form: "buehne(o): Kamera und Ziel der Hülle (o.ziel)", aus: "kamera" },
        { feld: "Öffnung/Belichtung", datei: "stamm/bild-himmel.js", muster: /toneMappingExposure = k/, form: "renderer.toneMappingExposure = k (Himmel führt die Belichtung)", aus: "belichtung" },
        { feld: "Sonne", datei: "worlds/huelle/huelle.js", muster: /function buehne\(o\)/, form: "buehne(o): o.sonne, o.sonnenWeite — die Sonne der Welt", aus: "sonne" },
        { feld: "Boden", datei: "worlds/huelle/huelle.js", muster: /nachHeimat/, form: "nachHeimat({saat}): der Boden der Heimat trägt das Werk", aus: "boden" },
    ].map(Object.freeze));
    const WELT_SPRACHE = Object.freeze({ achsen: WELT_ACHSEN, pflichten: WELT_PFLICHTEN, faeden: FADEN });
    // ── DIE MATRIX EINES ENTWURFS, EINMAL (A147 Stufe 2): der Sauger (node, im vm des Blocks) und das Skelett-Studio (Browser, am
    // geladenen Block) fahren denselben Gang — Morris 1991 (Technometrics 33:161, One-At-a-Time: je Ursache allein, k = 5 Stufen
    // über den Bereich, Ränder zuerst). Rein: der Leser reicht `rechne(p, mitFeld) → { d, f }` und die Uhr `um()`.
    // prettier-ignore
    const MORRIS = Object.freeze({ stufen: [0, 0.25, 0.5, 0.75, 1], orte: [[0, 0], [300, 0], [0, 900], [2500, 1500], [6000, -4000], [12000, 9000]], kanaele: 4, eps: 1e-9, epsFeld: 1e-6, wahl: 5 });
    // (rein) die Ursachen der Tafel: je Zeile ihr Name und die Werte, über die sie fährt — Bereich (Tupel, bereich/range, min/max,
    // log), Wahl (optionen/werte/wahl), Schalter (boolean); ohne Bereich steht die Zeile mit Grund, nie stumm
    function ursachenDerTafel(T, p0) {
        p0 = p0 || {};
        const U = [];
        const zahl = (x) => typeof x === "number" && Number.isFinite(x);
        const reihe = (min, max, log) => MORRIS.stufen.map((u) => (log && min > 0 ? min * Math.pow(max / min, u) : min + (max - min) * u));
        const zeile = (name, e) => {
            if (!name) return;
            if (Array.isArray(e)) {
                const n = e.slice(1).filter(zahl);
                return U.push(n.length >= 2 && n[1] > n[0] ? { name, werte: reihe(n[0], n[1], false), min: n[0], max: n[1] } : { name, werte: null, grund: "Tupel ohne Bereich" });
            }
            if (e && typeof e === "object") {
                const b = Array.isArray(e.bereich) ? e.bereich : Array.isArray(e.range) ? e.range : [e.min, e.max];
                if (zahl(b[0]) && zahl(b[1]) && b[1] > b[0]) return U.push({ name, werte: reihe(b[0], b[1], !!e.log), log: !!e.log, min: b[0], max: b[1] });
                const w = ["optionen", "werte", "wahl", "options", "choices"].map((k) => e[k]).find((x) => Array.isArray(x) && x.length > 1);
                if (w) return U.push({ name, werte: w.slice(0, MORRIS.wahl).map((x) => (x && typeof x === "object" ? (x.wert !== undefined ? x.wert : x.id !== undefined ? x.id : x.name) : x)) }); // prettier-ignore
            }
            if (typeof p0[name] === "boolean") return U.push({ name, werte: [false, true] });
            U.push({ name, werte: null, grund: "ohne Bereich" });
        };
        if (Array.isArray(T)) for (const e of T) Array.isArray(e) ? typeof e[0] === "string" && zeile(e[0], e) : e && zeile(e.name || e.id, e);
        else if (T && typeof T === "object") for (const k of Object.keys(T)) zeile(k, T[k]);
        return U;
    }
    // (rein) die Form einer Antwort als flache Zahlen: oberste Ebene wörtlich, Felder und Objekte darunter als Summe ihrer Zahlen (Tiefe ≤ 2)
    function formFlach(d) {
        const o = {};
        if (!d || typeof d !== "object") return o;
        const summe = (v, t) => {
            if (typeof v === "number") return Number.isFinite(v) ? v : 0;
            if (!v || typeof v !== "object" || t > 2) return 0;
            const a = ArrayBuffer.isView(v) || Array.isArray(v) ? v : Object.values(v);
            const schritt = Math.max(1, Math.floor(a.length / 2048));
            let s = 0;
            for (let i = 0; i < a.length; i += schritt) s += summe(a[i], t + 1);
            return s;
        };
        for (const k of Object.keys(d)) {
            const v = d[k];
            if (typeof v === "number") o[k] = Number.isFinite(v) ? v : String(v);
            else if (typeof v === "string" || typeof v === "boolean") o[k] = String(v);
            else if (v && typeof v === "object") o[k + "Σ"] = summe(v, 0);
        }
        return o;
    }
    const formWeicht = (x, y, eps) => (typeof x === "number" && typeof y === "number" ? Math.abs(y - x) > eps * Math.max(1, Math.abs(x)) : x !== y);
    // (rein, ohne Bezug nach außen — der Sauger legt ihren Text in das vm des Blocks) der Rufer von feld: drei Rufe kennen die Entwürfe,
    // feld(p, x, z, out) · feld(d, x, z, out) · feld(p, d, x, z, out); der erste, der rechnet, gilt für alle Werte; ein Ergebnis-Objekt
    // (feld(p) als Gedächtnis) zählt je Schlüssel einen Kanal (Zahl, sonst Länge). Kanal 0 ist die HÖHE: ein Objekt gibt sie unter
    // `hoehe` (sonst `h`, `y`), die übrigen Namen folgen nach dem Alphabet; trägt es keinen dieser Namen, nennt `ruf.ohneHoehe` die
    // Namen, die es trug (der Leser meldet es mit dem Namen der Seite) — nie still `bewuchs` oder `fels` als Höhe (A219)
    function feldRufer(K) {
        var modus = -1;
        var HOEHE = ["hoehe", "h", "y"];
        function eins(m, p, d, x, z, a) {
            return m === 0 ? K.feld(p, x, z, a) : m === 1 ? K.feld(d, x, z, a) : K.feld(p, d, x, z, a);
        }
        function namen(r) {
            var alle = Object.keys(r).sort();
            var h = HOEHE.filter(function (k) { return typeof r[k] === "number"; })[0]; // prettier-ignore
            if (!h) ruf.ohneHoehe = alle;
            return h ? [h].concat(alle.filter(function (k) { return k !== h; })) : alle; // prettier-ignore
        }
        function norm(r, a, n) {
            var q = typeof r === "number" ? [r] : r && typeof r.length === "number" && typeof r !== "string" ? r : r && typeof r === "object" ? namen(r).map(function (k) { var v = r[k]; return typeof v === "number" ? v : v && typeof v.length === "number" ? v.length : v && typeof v.size === "number" ? v.size : 0; }) : a; // prettier-ignore
            return Array.prototype.slice.call(q, 0, n).map(Number);
        }
        function ruf(p, d, orte, n) {
            if (modus < 0) {
                var letzter;
                for (var m = 0; m < 3; m++) {
                    try {
                        eins(m, p, d, orte[0][0], orte[0][1], new Float32Array(8));
                        modus = m;
                        break;
                    } catch (e) {
                        letzter = e;
                    }
                }
                if (modus < 0) throw letzter;
            }
            return orte.map(function (o) {
                var a = new Float32Array(8);
                return norm(eins(modus, p, d, o[0], o[1], a), a, n);
            });
        }
        ruf.ohneHoehe = null;
        return ruf;
    }
    // (rein) DER GANG: p0 zweimal (was dabei weicht, ist Rauschen, nie Form), dann je Ursache allein ihre Ränder, dann ihr Inneres,
    // solange `um()` nicht schlägt — so trägt jede Ursache mit Bereich einen Stand, auch wo derive teuer ist; ein Wurf mit `frist`
    // bricht den Gang ab. Stand: formt (bewegt eine Größe von derive oder einen Kanal von feld) · tot · wirft · nicht gemessen · ohne Bereich
    function morrisGang(U, p0, rechne, o) {
        o = o || {};
        const um = o.um || (() => false);
        const wurf = o.wurf || ((e) => String((e && e.message) || e));
        const M = { ursachen: [], groessen: 0, kanaele: 0, rauschen: [], fehler: [] };
        let mitFeld = !!o.feld,
            b0;
        try {
            b0 = rechne(Object.assign({}, p0), mitFeld);
            const b1 = rechne(Object.assign({}, p0), mitFeld);
            if (b0.d) for (const k of Object.keys(b0.d)) if (formWeicht(b0.d[k], b1.d[k], MORRIS.eps)) M.rauschen.push(k);
        } catch (e) {
            if (mitFeld && !e.frist) {
                M.fehler.push("feld(p, x, z) " + wurf(e));
                mitFeld = false;
                try {
                    b0 = rechne(Object.assign({}, p0), false);
                } catch (e2) {
                    M.fehler.push("derive(p) " + (e2.frist ? e2.message : wurf(e2)));
                }
            } else M.fehler.push("derive(p) " + (e.frist ? e.message : wurf(e)));
        }
        const groessen = b0 && b0.d ? Object.keys(b0.d).filter((k) => !M.rauschen.includes(k)) : [];
        M.groessen = groessen.length;
        M.kanaele = b0 && b0.f ? b0.f[0].length : 0;
        const lauf = [];
        for (const u of U) {
            const z = { name: u.name, stand: "ohne Bereich", groessen: [], kanaele: [], wurf: 0 };
            M.ursachen.push(z);
            if (!u.werte) z.grund = u.grund;
            else if (!b0) Object.assign(z, { stand: "wirft", grund: "der Kern rechnet bei p0 nicht" });
            else lauf.push({ u, z, bew: new Set(), kan: new Set(), gerechnet: 0 });
        }
        const rand = (w) => (w.length > 1 ? [w[0], w[w.length - 1]] : w);
        const innen = (w) => (w.length > 2 ? w.slice(1, -1) : []);
        let abgebrochen = false;
        for (const gang of [rand, innen])
            for (const l of lauf)
                for (const v of gang(l.u.werte)) {
                    if (abgebrochen || um()) break;
                    try {
                        const b = rechne(Object.assign({}, p0, { [l.u.name]: v }), mitFeld);
                        l.gerechnet++;
                        if (b.d) for (const k of groessen) if (formWeicht(b0.d[k], b.d[k], MORRIS.eps)) l.bew.add(k);
                        if (b.f) b.f.forEach((w, i) => w.forEach((y, c) => formWeicht(b0.f[i][c], y, MORRIS.epsFeld) && l.kan.add(c)));
                    } catch (e) {
                        if (e.frist) abgebrochen = true;
                        else {
                            l.z.wurf++;
                            l.z.grund = wurf(e).slice(0, 80);
                        }
                    }
                }
        for (const { z, bew, kan, gerechnet } of lauf) {
            z.groessen = [...bew];
            z.kanaele = [...kan].sort();
            z.stand = bew.size || kan.size ? "formt" : gerechnet ? "tot" : z.wurf ? "wirft" : "nicht gemessen";
            if (z.stand === "nicht gemessen") z.grund = o.fristGrund || "Frist des Rechnens verbraucht";
        }
        return M;
    }
    // (rein) nennt die Zeile q einer Tafel die Achse a der Welt — ihr Name (wort), ihr Term-Satz `haengt` (Darwin Core: jedes Feld bindet
    // an einen Term, A78) oder ihr Etikett; dieselben drei Proben wie der Sauger (entwurf-saug vorkommenWelt)
    const achseNennt = (a, name, haengt, etikett) => a.wort.test(name) || !!(haengt && a.haengt.test(haengt)) || !!(etikett && a.etikett && a.etikett.test(etikett));
    // DER KERN-BLOCK EINER ENTWURF-SEITE (rein, A142 → A147): der Text zwischen der Zeile `// KERN-ANFANG` und `// KERN-ENDE` — die
    // Welt (stamm/studio-bruecke `_entwurfSeiteLaden`) und das Skelett-Studio (worlds/huelle/skelett.js) lesen die Seite durch DIESE
    // drei, so ist der sha des Studios der sha der Welt; null = die Seite trägt keinen Block
    function entwurfKernBlock(html) {
        const a = html.indexOf("// KERN-ANFANG"),
            b = html.indexOf("// KERN-ENDE");
        return a < 0 || b < a ? null : html.slice(html.indexOf("\n", a) + 1, b);
    }
    // A147 DER WELT-BLOCK DES ERGÄNZERS (artifacts/meister-1512/ergaenzer.md): `// WELT-ANFANG … // WELT-ENDE` NACH `// KERN-ENDE`, sein
    // Text ohne die Anfangs-Zeile; null = die Seite trägt keinen (dann bleibt alles, wie es war). Der sha des Kerns bleibt der des Kern-
    // Blocks — der Welt-Block hat seinen eigenen (entwurfKernHash auf seinem Text), der Ergänzer ändert den Kern nie
    function entwurfWeltBlock(html) {
        const k = html.indexOf("// KERN-ENDE");
        const a = k < 0 ? -1 : html.indexOf("// WELT-ANFANG", k),
            b = a < 0 ? -1 : html.indexOf("// WELT-ENDE", a);
        return b < 0 ? null : html.slice(html.indexOf("\n", a) + 1, b);
    }
    // (rein) DER EINE KERN eines geladenen Moduls (Kern-Block + Welt-Block): `WELT.KERN`, wo der Welt-Block einen trägt, sonst `KERN`,
    // sonst das Modul — nie beide nebeneinander (Vulkan B 15.12.: `WELT.KERN` korrigiert über das Gedächtnis des Kerns, der rohe KERN
    // daneben gab danach für 15 von 40 Sätzen anderes); `UEBERSCHRIEBEN` gezählt, wie der Ergänzer es nennt
    // (Gedächtnis je Seite, A238) der Kern-Block hinter einem WELT.KERN: `entwurfRuf` liest an ihm die Form, wenn WELT.KERN.build nur
    // weiterreicht (`(p, ...a) => KERN.build(q, ...a)`, vulkanausbruch-b); der Schlüssel ist das Objekt, er wird nie falsch.
    // WAS ALS TEXT REIST, TRÄGT SICH SELBST (17.12.: `ENTWURF_KERN_ROH is not defined` im Form-Werker, gelaende-boden formWerkerQuelle):
    // entwurfEinKern und entwurfRuf reisen als Text in jeden Werker — ihr Gedächtnis liegt am globalThis des Fadens, kein Name der Datei
    function entwurfEinKern(law) {
        const W = law && law.WELT && typeof law.WELT === "object" ? law.WELT : null;
        const roh = law && law.KERN && typeof law.KERN === "object" ? law.KERN : law;
        const welt = !!(W && W.KERN && typeof W.KERN === "object");
        if (welt && roh && W.KERN !== roh) (globalThis.__entwurfKernRoh || (globalThis.__entwurfKernRoh = new WeakMap())).set(W.KERN, roh); // prettier-ignore
        return { K: welt ? W.KERN : roh, W, quelle: welt ? "WELT.KERN" : law && law.KERN ? "KERN" : "Modul", ueberschrieben: W && Array.isArray(W.UEBERSCHRIEBEN) ? W.UEBERSCHRIEBEN : [] }; // prettier-ignore
    }
    // (rein) DIE EINSTELLUNG DES ENTWURFS (A196; Vertrag artifacts/meister-0812/freier-entwurf.md: `EINSTELLUNG = { p, auge, ziel, fov,
    // sonne }` im Kern-Block — Auge und Ziel in Metern im Raum des Werks, fov senkrecht in Grad, sonne die Richtung zur Sonne): zuerst
    // die des Kerns, nur ohne sie `WELT.EINSTELLUNG` — EIN Vertrag. Fehlt er oder ein Feld, nennt die Antwort es beim Namen, nie ein
    // Ersatz-Auge. Das Auge darf jede Nähe ab 0,05 m (Moos: 0,21 m mit 15°, 20 Bildpunkte je mm) → { e, quelle, fehlt, abstand }
    function entwurfEinstellung(law) {
        const K = law && law.KERN && typeof law.KERN === "object" ? law.KERN : null;
        const W = law && law.WELT && typeof law.WELT === "object" ? law.WELT : null;
        const [e, quelle] = law && law.EINSTELLUNG ? [law.EINSTELLUNG, "Kern-Block EINSTELLUNG"] : K && K.EINSTELLUNG ? [K.EINSTELLUNG, "KERN.EINSTELLUNG"] : W && W.EINSTELLUNG ? [W.EINSTELLUNG, "WELT.EINSTELLUNG"] : [null, null]; // prettier-ignore
        if (!e) return { e: null, quelle: null, fehlt: ["EINSTELLUNG (weder im Kern-Block noch WELT.EINSTELLUNG)"], abstand: null };
        const v3 = (a) => Array.isArray(a) && a.length === 3 && a.every((x) => Number.isFinite(+x));
        const fehlt = [];
        if (!e.p || typeof e.p !== "object") fehlt.push("p");
        if (!v3(e.auge)) fehlt.push("auge [x, y, z] in m");
        if (!v3(e.ziel)) fehlt.push("ziel [x, y, z] in m");
        if (!(e.fov > 0 && e.fov < 180)) fehlt.push("fov (Grad, senkrecht)");
        if (!v3(e.sonne) || Math.hypot(...e.sonne) === 0) fehlt.push("sonne (Richtung zur Sonne)");
        const abstand = v3(e.auge) && v3(e.ziel) ? Math.hypot(e.auge[0] - e.ziel[0], e.auge[1] - e.ziel[1], e.auge[2] - e.ziel[2]) : null; // prettier-ignore
        if (abstand != null && !(abstand > 0)) fehlt.push("auge = ziel");
        return { e: fehlt.length ? null : e, quelle, fehlt, abstand };
    }
    // (rein) DAS BILD DES ENTWURFS IM BILD DER BÜHNE: die Bühne zeichnet im Seitenverhältnis r, bild.jpg hat a. Die Öffnung ist
    // senkrecht (fov); ist das Bild breiter als die Bühne, öffnet die Bühne senkrecht weiter, bis seine Breite hineinpasst — dann
    // schneidet der Ausschnitt (Bruchteile der Bühne) genau das Feld des Bilds heraus, ohne Verzerrung → { fov, sx, sy, sw, sh }
    function entwurfPaarRahmen(fov, a, r) {
        if (!(fov > 0 && fov < 180 && a > 0 && r > 0)) throw new Error(`samen-core entwurfPaarRahmen: fov ${fov}, Bild ${a}, Bühne ${r}`);
        const t = Math.tan((fov * Math.PI) / 360);
        if (a <= r) return { fov, sx: (1 - a / r) / 2, sy: 0, sw: a / r, sh: 1 };
        const tB = (t * a) / r; // die senkrechte Öffnung der Bühne, deren Breite die des Bilds ist
        return { fov: (360 / Math.PI) * Math.atan(tB), sx: 0, sy: (1 - t / tB) / 2, sw: 1, sh: t / tB };
    }
    // (rein; A246) DAS PAAR STEHT IM LICHT SEINER EINSTELLUNG: die Bühne trägt die Sonne ihrer Uhr als Bahn-Richtung `d`, um die
    // Hochachse gedreht um die Gier ihres Himmels (welt-licht `himmelWerte`: x' = c·x − s·z, z' = s·x + c·z) — Himmel, Grund, Spiegel
    // und Schatten drehen MIT. Die Uhr gibt die Höhe (`B.stunden`), die Gier das Azimut: g = g₀ + ∠(sonne) − ∠(jetzt) in der x-z-Ebene;
    // ein Kopieren der Richtung allein hielt nur bis zum nächsten Himmel (fluss: 132,9° daneben) → die Gier in rad (−π, π]
    function entwurfSonneGier(sonne, jetzt, gier) {
        const ok = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
        if (!ok(sonne) || !ok(jetzt) || !Number.isFinite(gier)) throw new Error(`samen-core entwurfSonneGier: sonne ${sonne}, jetzt ${jetzt}, gier ${gier}`); // prettier-ignore
        if (Math.hypot(sonne[0], sonne[2]) < 1e-9 || Math.hypot(jetzt[0], jetzt[2]) < 1e-9) return gier; // im Zenit trägt die Sonne kein Azimut
        const g = gier + Math.atan2(sonne[2], sonne[0]) - Math.atan2(jetzt[2], jetzt[0]);
        return g - 2 * Math.PI * Math.ceil((g - Math.PI) / (2 * Math.PI));
    }
    // (rein; A246) DIE SONNE DER BÜHNE ist die Sonne ihres Himmels (welt-licht `sunDir` = die Bahn der Uhr), um die Gier gedreht wie
    // `himmelWerte` das Richtlicht dreht — auch unter dem Horizont: dort ist das Richtlicht der Mond (welt-licht `lichtDerStunde`),
    // und Gier und Nerv des Paars, die es lasen, drehten in der Dämmerung den Mond auf die Sonne der Einstellung (Vulkan: 26,4° daneben)
    function entwurfSonneDerBuehne(sonne, gier) {
        const [c, s] = [Math.cos(gier || 0), Math.sin(gier || 0)];
        return [c * sonne[0] - s * sonne[2], sonne[1], s * sonne[0] + c * sonne[2]];
    }
    // (rein; A246, der NERV des Paars) die Sonne im Bild gegen die der Einstellung: ein Auge liest das Azimut eines Lichts auf rauer
    // Fläche mit einem Interquartil unter 14° (Koenderink, Pont, van Doorn, Kappers & Todd 2004, Perception 33: „Light direction from
    // shad(ow)ed random Gaussian surfaces“) — darüber steht das Paar sichtbar in einem anderen Licht → { winkel, grund | null }
    const PAAR_SONNE_GRAD = 14;
    function entwurfSonneHaelt(sonne, imBild) {
        const n = (v) => Math.hypot(v[0], v[1], v[2]) || 1;
        const w = (Math.acos(Math.max(-1, Math.min(1, (sonne[0] * imBild[0] + sonne[1] * imBild[1] + sonne[2] * imBild[2]) / (n(sonne) * n(imBild))))) * 180) / Math.PI; // prettier-ignore
        return { winkel: w, grund: w > PAAR_SONNE_GRAD ? `die Sonne im Bild steht ${w.toFixed(1)}° neben der der EINSTELLUNG (Schwelle ${PAAR_SONNE_GRAD}°, Koenderink et al. 2004) · Täter: worlds/huelle/skelett.js (paarZeichnen) oder die Gier des Himmels` : null }; // prettier-ignore
    }
    // (rein; A246) DIE SICHT DER REFERENZ IST DAS AUGE DES PAARS: aus der EINSTELLUNG Ort, Ziel, fov und das Licht relativ zur Kamera
    // (referenz-bogen BUEHNE_LICHT: az 0 = die Sonne im Rücken des Auges, +90 rechts, ±180 Gegenlicht; el über dem Horizont) — der
    // Bogen „WERK in der Sicht der Referenz“ steht im selben Auge und Licht wie das Paar, nie in einer Kamera aus dem Quelltext
    function entwurfSichtLicht(e) {
        if (!e || !Array.isArray(e.auge) || !Array.isArray(e.ziel) || !Array.isArray(e.sonne)) return null;
        const g = 180 / Math.PI,
            r1 = (x) => Math.round(x * 10) / 10;
        const kAz = Math.atan2(e.auge[0] - e.ziel[0], e.auge[2] - e.ziel[2]),
            sAz = Math.atan2(e.sonne[0], e.sonne[2]);
        let az = (sAz - kAz) * g;
        az -= 360 * Math.ceil((az - 180) / 360);
        const el = Math.asin(Math.max(-1, Math.min(1, e.sonne[1] / (Math.hypot(...e.sonne) || 1)))) * g;
        return { ort: e.auge.map(Number), ziel: e.ziel.map(Number), fov: +e.fov, licht: { az: r1(az), el: r1(el) }, quelle: "EINSTELLUNG" };
    }
    // (rein; A246) DAS SCHATTENFENSTER FOLGT DER SICHT, NICHT DEM WERK: die Bühne spannte den Schatten über ±2,2 Radien des Werks
    // (ein Lauf von 100 m: 21 cm je Texel bei 2048²) — das Auge des Paars sieht aber nur von sich bis zum Ziel. Halbweite R =
    // min(2,2 rad, max(25 m, min(1,4 · Abstand, 1200 m))) um die Mitte von Auge und Ziel: Unreal Engine CSM (Weite 200 m, 4 Kaskaden,
    // Exponent 3 — die zweite endet bei 25 m) gibt das nahe Fenster 25 m, d. h. 2,4 cm je Texel an 2048² → { mitte, halb, texel }
    const SCHATTEN_NAH_M = 25,
        SCHATTEN_SICHT = 1.4,
        SCHATTEN_FERN_M = 1200;
    function schattenFensterSicht(auge, ziel, rad, karte = 2048) {
        const abstand = Math.hypot(ziel[0] - auge[0], ziel[1] - auge[1], ziel[2] - auge[2]),
            halb = Math.min(2.2 * rad, Math.max(SCHATTEN_NAH_M, Math.min(SCHATTEN_SICHT * abstand, SCHATTEN_FERN_M)));
        return { mitte: [0, 1, 2].map((i) => (auge[i] + ziel[i]) / 2), halb, texel: (2 * halb) / karte };
    }
    // der NERV des Fensters: was die Kamera des Schattens beim Bild trägt (rechts − links, die Karte) gegen das Fenster der Sicht —
    // weiter als 1 % heißt, ein Griff nach dem Setzen (B.stelle, das Werk wuchs) spannte es wieder über das Werk → Grund | null
    function schattenFensterHaelt(links, rechts, karte, soll) {
        const texel = (rechts - links) / karte;
        return texel <= soll.texel * 1.01 ? null : `der Schatten des Bilds trägt ${(texel * 100).toFixed(1)} cm je Texel statt ${(soll.texel * 100).toFixed(1)} (Fenster der Sicht ±${soll.halb.toFixed(0)} m, Unreal CSM nah 25 m) · Täter: worlds/huelle/huelle.js B.stelle nach B.schattenFenster`; // prettier-ignore
    }
    {
        // provoziert: kniend 3 m vor dem Ziel → das nahe Fenster 25 m (2,44 cm); der Lauf 94 m → 131,6 m; ein kleines Werk → 2,2 rad;
        // der Nerv schweigt am gesetzten Fenster und feuert an der Mutante „das Werk spannt es wieder“ (±2,2 · 100 m)
        const k = schattenFensterSicht([0, 0.4, 0], [0, 0, 3], 100),
            l = schattenFensterSicht([30, 11, -11], [47.7, 9.7, -103.3], 100),
            w = schattenFensterSicht([0, 1, 0], [0, 0, 50], 5);
        if (k.halb !== 25 || Math.abs(k.texel - 0.0244) > 1e-4 || Math.abs(l.halb - 131.6) > 0.2 || w.halb !== 11 || Math.abs(l.mitte[2] + 57.15) > 1e-9) throw new Error("samen-core.js: Selbsttest schattenFensterSicht"); // prettier-ignore
        if (schattenFensterHaelt(-l.halb, l.halb, 2048, l) || !schattenFensterHaelt(-220, 220, 2048, l)) throw new Error("samen-core.js: Selbsttest schattenFensterHaelt — der Nerv ist taub"); // prettier-ignore
    }
    {
        // provoziert: Kern vor Welt, Welt ohne Kern, ein fehlendes Feld beim Namen, nichts → fehlt; der Rahmen eines breiten Bilds
        const E = { p: { t: 1 }, auge: [0.089, 0.034, -0.022], ziel: [0.067, 0.024, -0.226], fov: 15, sonne: [0.3, 0.8, 0.2] }; // prettier-ignore
        const f = [];
        if (entwurfEinstellung({ EINSTELLUNG: E, WELT: { EINSTELLUNG: null } }).quelle !== "Kern-Block EINSTELLUNG") f.push("Kern zuerst");
        if (entwurfEinstellung({ KERN: {}, WELT: { EINSTELLUNG: E } }).quelle !== "WELT.EINSTELLUNG") f.push("Welt danach");
        if (entwurfEinstellung({ EINSTELLUNG: Object.assign({}, E, { sonne: undefined }) }).fehlt.join() !== "sonne (Richtung zur Sonne)") f.push("Feld beim Namen"); // prettier-ignore
        if (entwurfEinstellung({}).e !== null || Math.abs(entwurfEinstellung({ EINSTELLUNG: E }).abstand - 0.2054) > 1e-3) f.push("leer oder Abstand"); // prettier-ignore
        const R = entwurfPaarRahmen(15, 3, 16 / 9);
        if (Math.abs(Math.tan((R.fov * Math.PI) / 360) * R.sh - Math.tan((15 * Math.PI) / 360)) > 1e-12 || entwurfPaarRahmen(15, 1.5, 16 / 9).sw !== 1.5 / (16 / 9)) f.push("Rahmen"); // prettier-ignore
        // die Gier dreht die Sonne der Uhr auf die der Einstellung (provoziert: 90° daneben → 0°), der Nerv feuert über 14°, still darunter;
        // Mutante „Sonne ohne Gier“: die Sonne der Uhr d0 ungedreht im Bild — der Nerv feuert (90°)
        const d0 = [1, 0.5, 0],
            gi = entwurfSonneGier([0, 0.5, 1], d0, 0),
            [c, s] = [Math.cos(gi), Math.sin(gi)],
            d1 = [c * d0[0] - s * d0[2], d0[1], s * d0[0] + c * d0[2]];
        if (entwurfSonneHaelt([0, 0.5, 1], d1).grund || !entwurfSonneHaelt([0, 0.5, 1], d0).grund || entwurfSonneGier([0, 1, 0], d0, 0.3) !== 0.3) f.push("Gier oder Nerv"); // prettier-ignore
        // die Dämmerung (provoziert: Sonne der Einstellung 3° unter dem Horizont, die Uhr trägt dieselbe Höhe 120° weiter, der Mond
        // gegenüber): die Gier aus der Sonne des Himmels legt sie auf 0° — Mutante „Gier aus dem Richtlicht“ (dem Mond) feuert den Nerv
        const sE = [0, -0.0523, 0.9986],
            sU = [0.8648, -0.0523, -0.4993],
            gD = entwurfSonneGier(sE, entwurfSonneDerBuehne(sU, 0.2), 0.2),
            gM = entwurfSonneGier(sE, [-sU[0], -sU[1], -sU[2]], 0.2);
        if (entwurfSonneHaelt(sE, entwurfSonneDerBuehne(sU, gD)).grund || !entwurfSonneHaelt(sE, entwurfSonneDerBuehne(sU, gM)).grund) f.push("Sonne der Bühne in der Dämmerung"); // prettier-ignore
        const SL = entwurfSichtLicht({ auge: [0, 1, 10], ziel: [0, 1, 0], fov: 40, sonne: [1, 1, 0] });
        if (SL.licht.az !== 90 || SL.licht.el !== 45 || entwurfSichtLicht({ auge: [0, 1, 10], ziel: [0, 1, 0], sonne: [0, 0.2, -1] }).licht.az !== 180) f.push("Licht relativ zur Kamera"); // prettier-ignore
        if (f.length) throw new Error("samen-core.js: Selbsttest der Einstellung — " + f.join(" · "));
    }
    // A175 DER GUTE STANDPUNKT IST EINE FUNKTION (Schöpfer 16.12.: „aus guter perspektive“): `standpunkt(ziel, boden, sonne, o)` nimmt
    // die Gestalt des Werks über seine GANZE Dauer — Fuß {x, y, z}, Höhe H, halbe Breite B, dazu die Fahne (`wind` [wx, wz] die
    // Richtung, in die sie zieht, `fahne` ihre Länge in m) —, den Boden (`hoehe(x, z, y)`: die Oberfläche samt Kronen, `wasser(x, z)`
    // der Spiegel) und die Richtung zur Sonne, und gibt Auge, Blick und Öffnung: das Werk füllt den Anteil der Sicht an der Bildhöhe
    // (mitte zwei Drittel), ganz im Bild, kein Berg und kein Baum davor, das Auge über Grund und Wasser, die Fahne zieht nie auf das
    // Auge zu, die Sonne steht seitlich. Ein Vorschlag des Entwurfs (`ziel.sicht[name]` = {auge, blick, fov}) gilt, wenn er am
    // echten Boden hält. Band: Drittel-Regel (Werk über 2/3 der Bildhöhe, Mascelli 1965 „The Five C's of Cinematography“) und
    // Seitenlicht 45°–135° zur Blickachse (Christie, Olivier & Normand 2008, Comput. Graph. Forum 27:2197 — Sichtbarkeit,
    // Bildanteil und Blickwinkel als Bedingungen, gelöst als Suche über Azimut × Höhe × Abstand)
    // → { auge, blick, fov, sicht, quelle, azimut, frei, pruef: { ganz, unverdeckt, ueberGrund, wind, anteil, licht }, grund }
    const STANDPUNKT_SICHT = Object.freeze({ nah: { fov: 60, anteil: 0.85 }, mitte: { fov: 40, anteil: 2 / 3 }, fern: { fov: 40, anteil: 1 / 3 } }); // prettier-ignore
    const STANDPUNKT = Object.freeze({ aspekt: 16 / 9, rand: 0.97, schritte: 48, hoehen: [6, 10, 15, 22, 32, 45, 60], azimute: 72, windCos: 0.1, licht: [45, 135] }); // prettier-ignore
    function standpunktPunkte(Z) {
        const [x, y, z, H, B] = [+Z.x, +Z.y, +Z.z, Math.max(+Z.H, 1e-4), Math.max(+Z.B, 1e-4)];
        const P = [];
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const k of [0, 1]) P.push([x + sx * B, y + k * H, z + sz * B]); // prettier-ignore
        for (const k of [0.25, 0.5, 0.75, 1]) P.push([x, y + k * H, z]);
        const w = Z.wind && Math.hypot(Z.wind[0], Z.wind[1]) > 0 ? Z.wind : null;
        if (w && Z.fahne > 0) {
            const l = Math.hypot(w[0], w[1]);
            for (const k of [0.7, 1]) P.push([x + (w[0] / l) * Z.fahne, y + k * H, z + (w[1] / l) * Z.fahne]);
        }
        return P;
    }
    // die Folge der Proben je Strahl, billige zuerst (A229): erst jeder 8. Schritt aller Strahlen, dann jeder 4., 2., 1. — dieselbe
    // Menge Proben wie der Marsch vom Auge zum Punkt, also dasselbe Urteil; ein Berg im Weg fällt nach ≈ 6 statt bis 47 Fragen
    // (Amanatides & Woo 1987 durchlaufen den Strahl dicht; die grobe Stufe zuerst ist die Mipmap-Folge der Höhenfeld-Strahlen,
    // Musgrave 1988 „Grid tracing“: 1 Probe je 8 Zellen, dann verfeinert)
    const STANDPUNKT_FOLGE = (() => {
        const n = STANDPUNKT.schritte;
        const F = [];
        for (const w of [8, 4, 2, 1]) for (let s = w; s < n; s += w) if (w === 8 || s % (2 * w)) F.push(s);
        const bruch = standpunktFolgeHaelt(F, n);
        if (bruch) throw new Error("samen-core STANDPUNKT_FOLGE: " + bruch);
        // die Mutante: fehlt der letzte feine Schritt, prüft der Strahl nicht mehr dieselbe Menge — der Nerv muss feuern
        if (!standpunktFolgeHaelt(F.slice(0, -1), n)) throw new Error("samen-core standpunktFolgeHaelt schweigt an der Folge ohne Schritt");
        return Object.freeze(F);
    })();
    // (rein) der Nerv der Folge: jeder Schritt 1 … n−1 genau einmal (dasselbe Urteil wie der dichte Marsch) und die grobe Stufe
    // (jeder 8.) vor jeder feinen; "" heißt hält, sonst der Bruch mit Zahl
    function standpunktFolgeHaelt(F, n) {
        if (F.length !== n - 1 || new Set(F).size !== n - 1 || F.some((s) => !(s >= 1 && s < n))) return `Folge trägt ${new Set(F).size} von ${n - 1} Schritten`; // prettier-ignore
        const k = F.findIndex((s) => s % 8);
        if (k >= 0 && F.slice(k).some((s) => s % 8 === 0)) return `ein grober Schritt steht nach dem feinen ${F[k]}`;
        return "";
    }
    // (rein) Prüfung EINER Pose an Gestalt und Boden: ganz im Bild (jeder Punkt der Hülle im Rahmen), unverdeckt (die Strahlen vom
    // Auge zu den Punkten treffen weder Boden noch Krone, außerhalb der Grundfläche des Werks), über Grund und Wasser. `kurz`: eine
    // Pose, die nicht ganz im Bild oder unter Grund steht, fragt keinen Strahl (unverdeckt bleibt dann ungeprüft: false)
    function standpunktPruefe(Z, boden, auge, blick, fov, aspekt, kurz) {
        const P = standpunktPunkte(Z);
        const f = [blick[0] - auge[0], blick[1] - auge[1], blick[2] - auge[2]];
        const fl = Math.hypot(...f);
        for (let i = 0; i < 3; i++) f[i] /= fl;
        const rl = Math.hypot(f[0], f[2]) || 1;
        const r = [-f[2] / rl, 0, f[0] / rl];
        const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
        const t = Math.tan((fov * Math.PI) / 360);
        let [lo, hi, ganz] = [Infinity, -Infinity, true];
        for (const p of P) {
            const v = [p[0] - auge[0], p[1] - auge[1], p[2] - auge[2]];
            const zz = v[0] * f[0] + v[1] * f[1] + v[2] * f[2];
            if (!(zz > 0)) { ganz = false; continue; } // prettier-ignore
            const [px, py] = [(v[0] * r[0] + v[2] * r[2]) / zz, (v[0] * u[0] + v[1] * u[1] + v[2] * u[2]) / zz];
            [lo, hi] = [Math.min(lo, py), Math.max(hi, py)];
            if (Math.abs(py) > t * STANDPUNKT.rand || Math.abs(px) > t * aspekt * STANDPUNKT.rand) ganz = false;
        }
        if (kurz === "anteil") return { ganz, unverdeckt: true, ueberGrund: true, anteil: (hi - lo) / (2 * t) }; // der Abstand der Pose fragt keinen Boden
        const h = (x, z, y) => boden.hoehe(x, z, y);
        const klar = Math.min(1.7, Math.max(0.02, 0.3 * Z.H));
        const grund = Math.max(h(auge[0], auge[2]), boden.wasser ? boden.wasser(auge[0], auge[2]) : -Infinity);
        const ueberGrund = auge[1] >= grund + klar - 1e-9;
        if (kurz && !(ganz && ueberGrund)) return { ganz, unverdeckt: false, ueberGrund, anteil: (hi - lo) / (2 * t) };
        let unverdeckt = true;
        const B2 = Z.B * 1.05 * (Z.B * 1.05);
        const n = STANDPUNKT.schritte;
        // je Strahl das Ende: der erste Schritt im Werk (sein eigener Boden, sein eigener Leib) — reine Arithmetik, keine Frage an den Boden
        const S = [];
        for (const p of P) {
            if (p[1] < Z.y + 0.2 * Z.H && Math.hypot(p[0] - Z.x, p[2] - Z.z) > 0.5 * Z.B) continue; // die Ecken am Fuß liegen im eigenen Grund
            let e = 1;
            for (; e < n; e++) {
                const q = e / n;
                const [x, z] = [auge[0] + (p[0] - auge[0]) * q, auge[2] + (p[2] - auge[2]) * q];
                if ((x - Z.x) * (x - Z.x) + (z - Z.z) * (z - Z.z) < B2) break;
            }
            S.push([p, e]);
        }
        for (let i = 0; i < STANDPUNKT_FOLGE.length && unverdeckt; i++) {
            const s = STANDPUNKT_FOLGE[i];
            const q = s / n;
            for (const [p, e] of S) {
                if (s >= e) continue;
                const [x, y, z] = [auge[0] + (p[0] - auge[0]) * q, auge[1] + (p[1] - auge[1]) * q, auge[2] + (p[2] - auge[2]) * q];
                if (h(x, z, y) > y) { unverdeckt = false; break; } // prettier-ignore
            }
        }
        return { ganz, unverdeckt, ueberGrund, anteil: (hi - lo) / (2 * t) };
    }
    function standpunkt(ziel, boden, sonne, o = {}) {
        const name = STANDPUNKT_SICHT[o.sicht] ? o.sicht : "mitte";
        const S = STANDPUNKT_SICHT[name];
        const aspekt = o.aspekt > 0 ? o.aspekt : STANDPUNKT.aspekt;
        const Z = Object.assign({}, ziel, { H: Math.max(+ziel.H, 1e-4), B: Math.max(+ziel.B, 1e-4) });
        if (![Z.x, Z.y, Z.z, Z.H, Z.B].every(Number.isFinite) || !boden || typeof boden.hoehe !== "function") throw new Error(`samen-core standpunkt: Gestalt ${JSON.stringify(ziel)} oder Boden ohne hoehe(x, z)`); // prettier-ignore
        const sl = Math.hypot(sonne[0], sonne[2]);
        const wl = Z.wind ? Math.hypot(Z.wind[0], Z.wind[1]) : 0;
        const bewerte = (auge) => {
            const [hx, hz] = [auge[0] - Z.x, auge[2] - Z.z]; // vom Fuß aus, wo die Fahne ansetzt (wie der Nerv)
            const hl = Math.hypot(hx, hz) || 1;
            const wind = wl > 0 ? (hx * Z.wind[0] + hz * Z.wind[1]) / (hl * wl) : -1; // > 0: die Fahne zieht auf das Auge zu
            const licht = sl > 0 ? (Math.acos(Math.max(-1, Math.min(1, (-hx * sonne[0] - hz * sonne[2]) / (hl * sl)))) * 180) / Math.PI : 90; // prettier-ignore
            return { wind, licht };
        };
        const urteil = (auge, blick, fov, C, kurz) => Object.assign(standpunktPruefe(Z, boden, auge, blick, fov, aspekt, kurz), bewerte(auge, C)); // prettier-ignore
        const haelt = (p) => p.ganz && p.unverdeckt && p.ueberGrund && p.wind <= STANDPUNKT.windCos;
        const P = standpunktPunkte(Z);
        const mn = [0, 1, 2].map((i) => Math.min(...P.map((p) => p[i])));
        const mx = [0, 1, 2].map((i) => Math.max(...P.map((p) => p[i])));
        const C = [0, 1, 2].map((i) => (mn[i] + mx[i]) / 2);
        const grundVorschlag = [];
        const V = ziel.sicht && ziel.sicht[name];
        if (V && V.auge && V.blick && V.fov > 0) {
            const p = urteil(V.auge, V.blick, V.fov, C);
            if (haelt(p)) return { auge: V.auge.slice(), blick: V.blick.slice(), fov: V.fov, sicht: name, quelle: "vorschlag", azimut: Math.atan2(V.auge[2] - C[2], V.auge[0] - C[0]), frei: true, pruef: p, grund: "" }; // prettier-ignore
            grundVorschlag.push(`der Vorschlag ${name} hält nicht (${["ganz", "unverdeckt", "ueberGrund"].filter((k) => !p[k]).concat(p.wind > STANDPUNKT.windCos ? ["Fahne zum Auge"] : []).join(", ")})`); // prettier-ignore
        }
        const t = Math.tan((S.fov * Math.PI) / 360);
        const R = 0.5 * Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]);
        // die Pose zu Azimut a und Höhe e (Grad über dem Horizont des Werks): der Abstand, bis die Hülle den Anteil füllt (der
        // Winkel der Hülle fällt mit 1/d), der Blick senkt sich, bis sie mittig steht
        const pose = (a, e) => {
            const er = (e * Math.PI) / 180;
            const d0 = [Math.cos(er) * Math.cos(a), Math.sin(er), Math.cos(er) * Math.sin(a)];
            let [d, blick] = [R / Math.tan(Math.atan(t) * S.anteil), C.slice()];
            let auge = C.map((c, i) => c + d0[i] * d);
            for (let it = 0; it < 4; it++) {
                auge = C.map((c, i) => c + d0[i] * d);
                const f = standpunktPruefe(Z, null, auge, blick, S.fov, aspekt, "anteil");
                const breit = standpunktBreite(P, auge, blick) / (2 * t * aspekt * STANDPUNKT.rand);
                d *= Math.max(f.anteil / S.anteil, breit);
            }
            auge = C.map((c, i) => c + d0[i] * d);
            return { auge, blick };
        };
        const az = o.azimut != null ? (Array.isArray(o.azimut) ? o.azimut : [o.azimut, o.azimut]) : [0, 2 * Math.PI * (1 - 1 / STANDPUNKT.azimute)]; // prettier-ignore
        const na = az[0] === az[1] ? 1 : Math.max(2, Math.round(((az[1] - az[0]) / (2 * Math.PI)) * STANDPUNKT.azimute) + 1);
        const kand = [];
        for (let i = 0; i < na; i++) {
            const a = na === 1 ? az[0] : az[0] + ((az[1] - az[0]) * i) / (na - 1);
            for (const e of STANDPUNKT.hoehen) {
                const { auge, blick } = pose(a, e);
                const b = bewerte(auge, C);
                if (b.wind > STANDPUNKT.windCos) continue;
                const licht = 1 - Math.min(1, Math.abs(b.licht - 90) / 90);
                const quer = wl > 0 ? 1 - Math.abs(b.wind) : 1; // die Fahne quer im Bild
                kand.push({ a, e, auge, blick, wert: 0.5 * licht + 0.3 * quer + 0.2 * (1 - Math.abs(e - 12) / 60) });
            }
        }
        kand.sort((p, q) => q.wert - p.wert);
        for (const k of kand) {
            const p = urteil(k.auge, k.blick, S.fov, C, true); // billig zuerst: ohne ganz und Grund kein Strahl
            if (haelt(p)) return { auge: k.auge, blick: k.blick, fov: S.fov, sicht: name, quelle: "gerechnet", azimut: k.a, frei: true, pruef: p, grund: grundVorschlag.join("; ") }; // prettier-ignore
        }
        const k = kand[0];
        if (!k) return { auge: null, blick: null, fov: S.fov, sicht: name, quelle: "keine", azimut: null, frei: false, pruef: null, grund: grundVorschlag.concat(["jede Richtung trägt die Fahne zum Auge"]).join("; ") }; // prettier-ignore
        const p = urteil(k.auge, k.blick, S.fov, C);
        return { auge: k.auge, blick: k.blick, fov: S.fov, sicht: name, quelle: "verdeckt", azimut: k.a, frei: false, pruef: p, grund: grundVorschlag.concat([`kein freier Standpunkt aus ${kand.length} Posen (${["ganz", "unverdeckt", "ueberGrund"].filter((x) => !p[x]).join(", ")})`]).join("; ") }; // prettier-ignore
    }
    // die Breite der Hülle im Bild (Tangens-Einheiten), für den Abstand, der sie seitlich in den Rahmen bringt
    function standpunktBreite(P, auge, blick) {
        const f = [blick[0] - auge[0], blick[1] - auge[1], blick[2] - auge[2]];
        const fl = Math.hypot(...f);
        const rl = Math.hypot(f[0], f[2]) || 1;
        const r = [-f[2] / rl, f[0] / rl];
        let [lo, hi] = [Infinity, -Infinity];
        for (const p of P) {
            const v = [p[0] - auge[0], p[1] - auge[1], p[2] - auge[2]];
            const zz = (v[0] * f[0] + v[1] * f[1] + v[2] * f[2]) / fl;
            const px = (v[0] * r[0] + v[2] * r[1]) / Math.max(zz, 1e-9);
            [lo, hi] = [Math.min(lo, px), Math.max(hi, px)];
        }
        return 2 * Math.max(Math.abs(lo), Math.abs(hi));
    }
    // DER NERV DES STANDPUNKTS (O(1) auf dem Wert, den die Fahrt ohnehin setzt): eine Station, deren Auge unter Grund oder Wasser
    // steht oder die die Fahne auf das Auge zuziehen sieht, bricht beim Namen — sonst ''
    function standpunktHaelt(S, boden, ziel) {
        if (!S || !S.auge) return `kein Standpunkt (${(S && S.grund) || "leer"})`;
        const g = Math.max(boden.hoehe(S.auge[0], S.auge[2]), boden.wasser ? boden.wasser(S.auge[0], S.auge[2]) : -Infinity);
        if (!(S.auge[1] > g)) return `das Auge steht ${(g - S.auge[1]).toFixed(2)} m unter Grund oder Wasser (y ${S.auge[1].toFixed(1)}, Grund ${g.toFixed(1)})`; // prettier-ignore
        if (ziel && ziel.wind && Math.hypot(ziel.wind[0], ziel.wind[1]) > 0) {
            const [hx, hz] = [S.auge[0] - ziel.x, S.auge[2] - ziel.z];
            const c = (hx * ziel.wind[0] + hz * ziel.wind[1]) / ((Math.hypot(hx, hz) || 1) * Math.hypot(ziel.wind[0], ziel.wind[1]));
            if (c > STANDPUNKT.windCos) return `die Fahne zieht auf das Auge zu (cos ${c.toFixed(2)} > ${STANDPUNKT.windCos})`;
        }
        return "";
    }
    {
        // Selbsttest (Laden): ein Kegel von 1 000 m mit Fahne nach +x, ein Rücken von 600 m im Süden (−z), die Sonne im Osten;
        // der Standpunkt steht frei, ganz im Bild, nie im Lee, das Licht seitlich; der Vorschlag hinter dem Rücken fällt beim Namen;
        // der Nerv schweigt an ihm und feuert unter Grund (die Mutante)
        const f = [];
        const boden = { hoehe: (x, z) => (z < -2500 && z > -3500 ? 600 : 0), wasser: () => -5 };
        const Z = { x: 0, y: 0, z: 0, H: 1000, B: 300, wind: [1, 0], fahne: 1500 };
        const sonne = [1, 0.5, 0];
        const V = { mitte: { auge: [0, 50, -5000], blick: [0, 500, 0], fov: 40 } };
        const S = standpunkt(Object.assign({ sicht: V }, Z), boden, sonne, { sicht: "mitte" });
        if (!S.frei || S.quelle !== "gerechnet" || !/Vorschlag mitte/.test(S.grund)) f.push(`Vorschlag hinter dem Rücken: ${S.quelle} ${S.grund}`);
        if (!(S.pruef && S.pruef.ganz && S.pruef.unverdeckt && S.pruef.wind <= 0.1 && S.pruef.licht >= 45 && S.pruef.licht <= 135)) f.push(`Pose ${JSON.stringify(S.pruef)}`); // prettier-ignore
        if (!(Math.abs(S.pruef.anteil - 2 / 3) < 0.12)) f.push(`Anteil ${S.pruef.anteil}`);
        const [still, feuert] = [standpunktHaelt(S, boden, Z), standpunktHaelt(Object.assign({}, S, { auge: [S.auge[0], -10, S.auge[2]] }), boden, Z)]; // prettier-ignore
        if (still || !feuert) f.push(`der Nerv: still „${still}“, Mutante „${feuert}“`);
        if (f.length) throw new Error("samen-core.js: Selbsttest des Standpunkts — " + f.join(" · "));
    }
    // (rein) der Wert einer Größe des Welt-Blocks an der Stelle u ∈ [0, 1] ihres Bereichs (log, wo sie es nennt; ganze Zahlen ab 8
    // Schritten gerundet) — EIN Rechner für die Regler des Skelett-Studios und die Sätze des Spiegels
    function entwurfGroesseAm(x, u) {
        if (x.min != null) {
            const v = x.log ? Math.exp(Math.log(x.min) + u * (Math.log(x.max) - Math.log(x.min))) : x.min + u * (x.max - x.min);
            return Number.isInteger(x.min) && Number.isInteger(x.max) && x.max - x.min >= 8 ? Math.round(v) : v;
        }
        return x.werte[Math.round(u * (x.werte.length - 1))];
    }
    // (rein) die Größen der Welt an ihrem Ruhewert (wert, sonst der erste Wert, sonst die Mitte ihres Bereichs)
    function entwurfGroessenRuhe(G) {
        const w = {};
        for (const x of G || []) if (x && x.name) w[x.name] = x.wert != null ? x.wert : x.werte ? x.werte[0] : x.min != null ? (x.min + x.max) / 2 : undefined; // prettier-ignore
        return w;
    }
    // A170 DIE BÜCHER DES SPIEGELS beim Dateinamen (der Teil `buch: "datei.js funktion"`): der Name des Kerns im Wirt — ein Buch, das
    // hier fehlt oder im Wirt nicht geladen ist, steht im Spiegel „ohne Buch“ beim Namen, nie still
    const ENTWURF_BUECHER = Object.freeze({ "samen-core.js": "__samenCore", "gelaende-core.js": "__gelaendeCore", "planet-core.js": "__planetCore" });
    function entwurfBuecher(wirt) {
        const B = {};
        for (const [datei, ns] of Object.entries(ENTWURF_BUECHER)) if (wirt && wirt[ns]) B[datei] = wirt[ns];
        return B;
    }
    // (rein) DIE URSACHEN-SÄTZE DES SPIEGELS aus GROESSEN des Welt-Blocks: ohne Achse n Sätze, jede Größe mit Bereich an einer Stelle
    // aus der Saat (FNV-1a von Saat, Satz und Name — kein freier Zufall), die übrigen am Ruhewert; mit `achse` die Stufen `stufen`
    // entlang der Größen DIESER Achse, alle übrigen in Ruhe (die Kurve, die das Studio zeigt)
    function entwurfSpiegelSaetze(G, o = {}) {
        const mitBereich = (G || []).filter((x) => x && x.name && (x.werte || x.min != null));
        const ruhe = entwurfGroessenRuhe(G);
        if (o.achse) {
            const an = mitBereich.filter((x) => x.achse === o.achse);
            return (o.stufen || [0, 0.25, 0.5, 0.75, 1]).map((u) => Object.assign({}, ruhe, Object.fromEntries(an.map((x) => [x.name, entwurfGroesseAm(x, u)])))); // prettier-ignore
        }
        const n = o.n || 64, saat = o.saat == null ? 1 : o.saat; // prettier-ignore
        return Array.from({ length: n }, (_, i) => Object.assign({}, ruhe, Object.fromEntries(mitBereich.map((x) => [x.name, entwurfGroesseAm(x, samenHash(saat + ":" + i + ":" + x.name) / 4294967296)])))); // prettier-ignore
    }
    // (rein) das Quantil q einer sortierten Reihe, linear zwischen den Rängen (Hyndman & Fan 1996, Typ 7 — R und numpy im Vorgabe-Fall)
    function quantilSortiert(a, q) {
        if (!a.length) return null;
        const h = (a.length - 1) * q, i = Math.floor(h); // prettier-ignore
        return i + 1 < a.length ? a[i] + (h - i) * (a[i + 1] - a[i]) : a[i];
    }
    const spiegelBand = (a) => (a.sort((x, y) => x - y), { q05: quantilSortiert(a, 0.05), med: quantilSortiert(a, 0.5), q95: quantilSortiert(a, 0.95) });
    // (rein) A170 DER SPIEGEL — Entwurf gegen Buch (Schöpfer 16.12.: „katalysatoren wirken doch wie puzzelteile“): der Welt-Block nennt
    // seine Puzzleteile `WELT.SPIEGEL = [{ gesetz, einheit, entwurf(p, w), buch: "datei.js funktion", welt(B, p, w), urteil, grund }]`.
    // Je Teil über DIESELBEN Sätze w (p = bindung(w) über der Tafel des Kerns): Median und 5–95 % von Entwurf und Buch und ihres
    // Verhältnisses Entwurf/Buch (bis hier rechnete der Ergänzer des Vulkans es von Hand: Breite ×3,0, Dicke ×0,69, Länge ×0,23 über 642
    // Sätze). Wirft eine Seite oder fehlt das Buch, steht es beim Namen in der Zeile; trägt der Block kein SPIEGEL, sind die Einträge
    // aus UEBERSCHRIEBEN die offenen Zeilen. `o.reihe` hält je Teil die Werte in der Folge der Sätze (die Kurven des Studios)
    function entwurfSpiegel(E, B, saetze, o = {}) {
        const W = (E && E.W) || {}, K = (E && E.K) || {}; // prettier-ignore
        const S = Array.isArray(W.SPIEGEL) ? W.SPIEGEL : [];
        const offen = S.length ? [] : (E && E.ueberschrieben ? E.ueberschrieben : []).map((u) => ({ gesetz: (u && (u.name || u.gesetz)) || "?", was: String((u && u.was) || "").slice(0, 140), grund: "kein Teil im SPIEGEL genannt" })); // prettier-ignore
        const p0 = parameterP(K.PARAMETER, K);
        const sz = (saetze || []).map((w) => ({ w, p: Object.assign({}, p0, typeof W.bindung === "function" ? W.bindung(Object.assign({}, w)) : w) }));
        const teile = S.map((t, i) => {
            const z = { gesetz: String((t && t.gesetz) || "Teil " + (i + 1)), einheit: String((t && t.einheit) || ""), buch: String((t && t.buch) || ""), urteil: (t && t.urteil) || null, grund: (t && t.grund) || "", stand: "gemessen", n: 0, von: sz.length }; // prettier-ignore
            const [datei, fn] = z.buch.split(/\s+/);
            if (typeof (t && t.entwurf) !== "function") return Object.assign(z, { stand: "ohne Entwurf", fehler: "entwurf(p, w) fehlt im Teil" });
            if (!datei || !fn) return Object.assign(z, { stand: "ohne Buch", fehler: "buch nennt nicht „datei.js funktion“" });
            if (!B || !B[datei]) return Object.assign(z, { stand: "ohne Buch", fehler: datei + " ist nicht geladen" });
            if (B[datei][fn] === undefined) return Object.assign(z, { stand: "ohne Buch", fehler: fn + " fehlt in " + datei });
            if (typeof t.welt !== "function") return Object.assign(z, { stand: "ohne Buch", fehler: "welt(B, p, w) fehlt im Teil" });
            const e = [], b = [], r = [], reihe = o.reihe ? { entwurf: [], buch: [] } : null; // prettier-ignore
            for (const { w, p } of sz) {
                let ve, vb;
                try {
                    ve = t.entwurf(p, w);
                } catch (x) {
                    return Object.assign(z, { stand: "wirft", seite: "entwurf", fehler: "entwurf wirft: " + String((x && x.message) || x).slice(0, 120) });
                }
                try {
                    vb = t.welt(B, p, w);
                } catch (x) {
                    return Object.assign(z, { stand: "wirft", seite: "buch", fehler: z.buch + " wirft: " + String((x && x.message) || x).slice(0, 120) });
                }
                if (reihe) (reihe.entwurf.push(Number.isFinite(ve) ? ve : null), reihe.buch.push(Number.isFinite(vb) ? vb : null));
                if (!Number.isFinite(ve) || !Number.isFinite(vb)) continue;
                e.push(ve), b.push(vb), z.n++;
                if (vb !== 0) r.push(ve / vb);
            }
            if (!z.n) return Object.assign(z, { stand: "ohne Zahl", fehler: "kein Satz gab beiden Seiten eine endliche Zahl" }, reihe ? { reihe } : {});
            return Object.assign(z, { entwurf: spiegelBand(e), welt: spiegelBand(b), verhaeltnis: r.length ? spiegelBand(r) : null }, reihe ? { reihe } : {}); // prettier-ignore
        });
        return { genannt: S.length, gemessen: teile.filter((t) => t.stand === "gemessen" && t.verhaeltnis).length, saetze: sz.length, teile, offen };
    }
    // (rein) DER NERV DES SPIEGELS (Ratsche, O(Teile)): ein gemessenes Teil trägt n > 0 und ein geordnetes Band (5 % ≤ Median ≤ 95 %,
    // Hyndman & Fan 1996: Quantile sind monoton in q), jedes andere einen Grund beim Namen — sonst ist die Zeile eine Lüge
    function entwurfSpiegelHaelt(sp) {
        const riss = [];
        for (const t of (sp && sp.teile) || []) {
            if (t.stand !== "gemessen") {
                if (!t.fehler) riss.push(t.gesetz + " " + t.stand + " ohne Grund");
                continue;
            }
            for (const k of ["entwurf", "welt", "verhaeltnis"]) if (t[k] && !(t[k].q05 <= t[k].med && t[k].med <= t[k].q95)) riss.push(t.gesetz + " " + k + " " + t[k].q05 + " ≤ " + t[k].med + " ≤ " + t[k].q95); // prettier-ignore
            if (!(t.n > 0)) riss.push(t.gesetz + " gemessen mit n " + t.n);
        }
        return riss.length ? "NERV spiegel: " + riss.length + " Riss(e) — " + riss.slice(0, 3).join(" · ") + " · Schwelle 0 (Hyndman & Fan 1996) · Täter samen-core.js entwurfSpiegel" : null; // prettier-ignore
    }
    // die Namen eines Kern-Blocks auf seiner äußersten Ebene — die Klammer-Tiefe 0 (Zeichenketten, Vorlagen mit ${…}, Kommentare und
    // reguläre Ausdrücke übersprungen), nie die Einrückung: Vulkan B schreibt den Rumpf von `const KERN = (() => {` bündig, die
    // kleinste Einrückung nannte `D` mit, der Import brach („Export 'D' is not defined“) — das Modul reicht jeden hinaus
    function entwurfBlockNamen(block) {
        const s = String(block);
        const namen = [];
        const re = /(?:async\s+)?(?:function\*?|const|let|var|class)\s+([A-Za-z_$][\w$]*)/y;
        const vorlage = []; // die Tiefe, bei der ein ${ … } in eine Vorlage zurückkehrt
        let tiefe = 0;
        let vor = "\n"; // das letzte Zeichen außer Leerraum: entscheidet, ob ein / einen Ausdruck beginnt
        for (let i = 0; i < s.length; i++) {
            const c = s[i];
            if (c === "/" && s[i + 1] === "/") i = s.indexOf("\n", i) < 0 ? s.length : s.indexOf("\n", i) - 1;
            else if (c === "/" && s[i + 1] === "*") i = s.indexOf("*/", i + 2) < 0 ? s.length : s.indexOf("*/", i + 2) + 1;
            else if (c === '"' || c === "'") {
                for (i++; i < s.length && s[i] !== c && s[i] !== "\n"; i++) if (s[i] === "\\") i++;
                vor = c;
            } else if (c === "/" && /[(,=:[!&|?{};+\-*%<>~^\n]/.test(vor)) {
                for (let klasse = false, j = i + 1; j < s.length && s[j] !== "\n"; j++) {
                    if (s[j] === "\\") j++;
                    else if (s[j] === "[") klasse = true;
                    else if (s[j] === "]") klasse = false;
                    else if (s[j] === "/" && !klasse) {
                        i = j;
                        break;
                    }
                }
                vor = "/";
            } else if (c === "`" || (c === "}" && vorlage.length && vorlage[vorlage.length - 1] === tiefe)) {
                if (c === "}") vorlage.pop();
                for (i++; i < s.length && s[i] !== "`"; i++) {
                    if (s[i] === "\\") i++;
                    else if (s[i] === "$" && s[i + 1] === "{") {
                        vorlage.push(tiefe);
                        i++;
                        break;
                    }
                }
                vor = "`";
            } else if ("{([".includes(c)) (tiefe++, (vor = c));
            else if ("})]".includes(c)) (tiefe--, (vor = c));
            else if (/\s/.test(c)) {
                if (c === "\n" && vor !== "\n" && !/[,=:([{+\-*/%&|?!<>.]/.test(vor)) vor = "\n";
            } else {
                if (tiefe === 0 && /[A-Za-z_$]/.test(c) && !/[\w$.]/.test(s[i - 1] || "")) {
                    re.lastIndex = i;
                    const m = re.exec(s);
                    if (m) namen.push(m[1]);
                }
                vor = c;
            }
        }
        const aus = [...new Set(namen)];
        aus.rest = tiefe; // die Tiefe am Ende des Blocks: 0, wenn der Scanner jede Klammer schloss (der Nerv liest sie)
        return aus;
    }
    // (rein) DER NERV DES SCANNERS: die Namen gelten nur, wenn die Klammer-Tiefe am Ende des Blocks 0 ist — ein falsch gelesener
    // regulärer Ausdruck oder eine Vorlage verschiebt sie, dann sind die Namen der Tiefe 0 eine Lüge; O(1) auf dem Wert, den der Scan
    // ohnehin trägt (Aho/Lam/Sethi/Ullman 2006, Kap. 3: ein Lexer, dessen Klammern nicht bei 0 enden, hat den Ausdruck falsch zerlegt)
    function entwurfTiefeHaelt(namen) {
        return !namen || !namen.rest;
    }
    // die Quelle des Moduls eines Blocks: three und TSL vor ihm (die Import-Map der Seite), jeder Name hinaus
    function entwurfModulQuelle(block, namen) {
        return 'import * as __THREE from "three/webgpu";\nimport * as __TSL from "three/tsl";\n' + block + (namen.includes("T") ? "" : "\nexport const T = { ...__TSL, THREE: __THREE };") + "\nexport { " + namen.join(", ") + " };\n"; // prettier-ignore
    }
    // (rein) DIE ARTEN DES VORKOMMENS EINES ENTWURFS: der Vertrag (artifacts/meister-1512/ergaenzer.md) nennt VORKOMMEN als ein
    // Objekt {art, buch} oder als Liste davon — ein Entwurf kommt als Form UND als Ereignis vor; jeder Leser liest diese Liste
    // (rein) DIE AUFLÖSUNG, IN DER DIE WELT ZEICHNET (A182): der Szenen-Pass rendert in Ausgabe × Skala (bild-kosten
    // `_szeneSkalaWirk`; three PassNode: floor(w · s) × floor(h · s)), die zeitliche Auflösung skaliert erst danach auf die
    // Ausgabe. Das Maß, das die Seite liest — `pix` (Bildpunkte je Bogenmaß), `breite`, `hoehe` —, ist das GEZEICHNETE: mit
    // dem der Ausgabe hält sie ihre Texel für 1/s-mal so klein und wählt ihre Stufe um log2(1/s) zu grob.
    // OpenGL (Programming Guide 8. Aufl. 2013; EXT_texture_lod_bias): λ = log2 ρ — Faktor 2 im Maß ist genau eine Mip-Stufe.
    // (breite, hoehe der Ausgabe in Pixeln, fov in Grad, skala ∈ (0, 1]) → { pix, breite, hoehe, skala }
    function entwurfPixel(breite, hoehe, fovGrad, skala) {
        if (!(skala > 0 && skala <= 1)) throw new Error(`samen-core entwurfPixel: Skala ${skala} außerhalb (0, 1]`);
        if (!(breite > 0 && hoehe > 0 && fovGrad > 0 && fovGrad < 180)) throw new Error(`samen-core entwurfPixel: Bild ${breite} × ${hoehe}, fov ${fovGrad}`); // prettier-ignore
        const b = Math.max(1, Math.floor(breite * skala)), h = Math.max(1, Math.floor(hoehe * skala)); // prettier-ignore
        return { pix: h / (2 * Math.tan((fovGrad * Math.PI) / 360)), breite: b, hoehe: h, skala };
    }
    // (rein) DER NERV DER AUFLÖSUNG (die Ratsche, wo die Welt das Maß SETZT): genannte Pixel je Bogenmaß der Seite (F.pix) geteilt
    // durch die gezeichneten (die Höhe des Szenen-Ziels, das der Pass ohnehin trägt) — Soll 1 ± 1 % (Δλ = log2 1,01 = 0,014
    // Stufen); O(1) → null oder der Satz des Bruchs
    function entwurfPixelHaelt(F, hGezeichnet) {
        const fov = F && F.auge && F.auge.fov > 0 ? F.auge.fov : 60;
        const q = (F.pix * 2 * Math.tan((fov * Math.PI) / 360)) / hGezeichnet;
        if (!(Math.abs(q - 1) <= 0.01)) return `das Maß der Seite nennt ${q.toFixed(3)}-mal die gezeichneten Pixel je Winkel (pix ${F.pix.toFixed(1)}, Ziel ${hGezeichnet} Zeilen, Soll 1 ± 0,01 — log2 ${q.toFixed(2)} = ${Math.log2(q).toFixed(2)} Mip-Stufen daneben)`; // prettier-ignore
        return null;
    }
    // Selbsttest (Laden, O(1)): 1920 × 1080 bei fov 60 und Skala 0,5 → 960 × 540, pix 467,7; der Nerv still am Ziel 540, und
    // die Mutante „Skala vergessen“ (das Maß der Ausgabe, 1080 Zeilen) nennt 2,000 — er feuert
    {
        const P = entwurfPixel(1920, 1080, 60, 0.5);
        const riss = [];
        if (P.breite !== 960 || P.hoehe !== 540 || Math.abs(P.pix - 540 / (2 * Math.tan(Math.PI / 6))) > 1e-9) riss.push(`Maß ${P.breite} × ${P.hoehe}, pix ${P.pix} (Soll 960 × 540, 467,65)`); // prettier-ignore
        if (entwurfPixelHaelt(Object.assign({ auge: { fov: 60 } }, P), 540)) riss.push("der Nerv feuert am gezeichneten Maß");
        const vergessen = Object.assign({ auge: { fov: 60 } }, entwurfPixel(1920, 1080, 60, 1));
        if (!entwurfPixelHaelt(vergessen, 540)) riss.push("der Nerv schweigt, wenn die Skala vergessen ist (Faktor 2)");
        if (riss.length) throw new Error("samen-core.js: Selbsttest der Auflösung des Entwurfs — " + riss.join(" · "));
    }
    function entwurfVorkommen(W) {
        const V = W && W.VORKOMMEN;
        if (!V) return [];
        return (Array.isArray(V) ? V : [V]).filter((v) => v && typeof v.art === "string");
    }
    // was die Welt je Art des Vorkommens vom Entwurf ruft (der Vertrag in ergaenzer.md, „Was die Welt ruft“)
    const ENTWURF_RUFT = {
        gelaendeform: ["bindung", "derive", "feld"],
        ereignis: ["bindung", "aktiv", "build", "zeichne", "bewege", "UMWELT"],
        // die Form quer zu einem Lauf (stamm/wasser-hydro.js `_linieRufen`): die Tafel über log A aus `bindung` → `derive`; das
        // Werk längs der Bahn (`_linieStelle` über `entwurfLauf`): `build(p, naehe, true, auge, lage)` im Werker, `zeichne` und `bewege` im Bild
        linie: ["bindung", "derive", "build", "zeichne", "bewege"],
        // `stoffFern(p, d)`: der Stoff der Decke aus Mitte und Ferne (Farbe, Streuung, Rauigkeit je Typ) — nah baut `build`, sonst
        // liest der Boden diese Funktion, keine zweite Moosfarbe in der Welt (Koordinator 16.12., Vertrag moos-b)
        flaeche: ["bindung", "derive", "build", "zeichne", "bewege", "stoffFern"],
        // die Wolke der Welt (stamm/bild-himmel.js `_entwurfHimmelRufen`): `build` im Werker je Minute und 500-m-Zelle, `zeichne`
        // einmal je sha (`kuppel(dir)`, `feld(xz)`), `bewege` je neuem Bau
        himmel: ["bindung", "build", "zeichne", "bewege"],
    };
    // was eine Art bewusst NICHT ruft, mit Grund — kein Teil der Naht, keine Lücke (`entwurfTeile` zählt ihn nicht in m)
    const ENTWURF_LAESST = {
        // die Linie liegt in einer Welt, deren Boden den Querschnitt schon trägt (`derive` → Tafel über log A, gelaende-core
        // `linieQuer`); ein `feld` der Seite wäre eine zweite Höhe desselben Bodens
        linie: { feld: "den Querschnitt trägt die Tafel am Boden der Welt" },
    };
    // die Arten mit Rufer im Stamm sind die Schlüssel von ENTWURF_RUFT, EINE Quelle (gelaende-boden _gelaendeFormRufen ·
    // studio-bruecke _entwurfEreignisRufen · wasser-hydro _linieRufen · studio-bruecke _entwurfFlaecheRufen · bild-himmel _entwurfHimmelRufen): wer einen Rufer baut, trägt seine Zeile oben ein
    // DER WERKER EINER FLÄCHE (A161): `build` eines Entwurfs kostet 57–203 ms (moos-b, Nähe 0,1–1, node 16.12.) — mehr als sechs
    // Bilder; der Bau läuft darum in einem Modul-Werker neben dem Bild, der Hauptfaden ruft nur `zeichne` (RAIL 2015: Antwort
    // ≤ 50 ms je Aufgabe). Der Werker trägt den Block ohne three (build ist rein, die Gestalt liest three erst in zeichne):
    // Nachricht { id, w, p?, auge, lage } → { id, ursache, bau } oder { id, fehler }; bindung im Werker = bindung im Hauptfaden (rein);
    // trägt die Nachricht feste Ursachen `p` (eine Stelle mit `s.p`, das Paar in der Einstellung der Seite, A240), baut er aus ihnen.
    // EIN Werker für jede Art mit build, EIN Ruf `entwurfRuf(K).build(p, auge, lage, true)` (A238): die Linie reicht `lage`
    // (`entwurfLinieLage`, die Bahn der Welt), Fläche und Himmel keine
    function entwurfWerkerQuelle(block, namen) {
        const T = namen.includes("T") ? "" : "\nconst T = { ...__TSL, THREE: __THREE };";
        return "const __THREE = {};\nconst __TSL = {};\n" + block + T + "\n" + entwurfRuf.toString() + "\nconst __E = (" + entwurfEinKern.toString() + ")({ " + namen.join(", ") + " });\n" + // prettier-ignore
            "const __bindung = (__E.W && __E.W.bindung) || __E.K.bindung;\n" +
            "self.onmessage = (ev) => { const q = ev.data; try { const p = q.p ? q.p : __bindung ? __bindung(q.w) : q.w; self.postMessage({ id: q.id, ursache: q.p ? \"p\" : \"w\", bau: entwurfRuf(__E.K).build(p, q.auge, q.lage, q.nurWerk !== false) }); } catch (e) { self.postMessage({ id: q.id, fehler: String((e && e.stack) || e) }); } };\n"; // prettier-ignore
    }
    // DER RUFER EINES HIMMELS (A225): was ein Rufer der Art himmel ohne Welt braucht, EINMAL — die Welt (stamm/bild-himmel.js
    // `_entwurfHimmelNeu`) und das Skelett-Studio (worlds/huelle/skelett.js) rufen es: die Quelle des Werkers, das Objekt T
    // { THREE, tsl, cache, umwelt }, `zeichne` und `bewege` aus dem Welt-Block, sonst dem Kern. `umwelt` { auge, tWelt, deckung,
    // himmel } reicht der Rufer (die Welt aus Atmosphäre und Front, das Studio aus seiner Bühne). → H
    function entwurfHimmelRufer(s, D, umwelt) {
        const z = s.W && typeof s.W.zeichne === "function" ? s.W : s.K;
        const b = s.W && typeof s.W.bewege === "function" ? s.W : s.K;
        return {
            sha: s.sha,
            g: s.g,
            seite: s.K,
            seiteW: s.W,
            Z: null,
            graphen: 0,
            bewegt: 0,
            id: 0,
            warte: null,
            schluessel: null,
            T: { THREE: D, tsl: D && D.TSL, cache: {}, umwelt },
            K: { build: null, zeichne: (bau, T) => z.zeichne(bau, T), bewege: (Z, bau) => b.bewege(Z, bau) },
            quelle: entwurfWerkerQuelle(s.block, s.namen),
        };
    }
    // ein Bau kommt an: der erste zeichnet den Graphen (EINMAL je sha), jeder weitere bewegt ihn → die Zahl der Graphen (der Nerv
    // des Rufers liest sie: Soll 1)
    function entwurfHimmelNimm(H, bau) {
        if (!H.Z) {
            H.Z = H.K.zeichne(bau, H.T);
            H.graphen = (H.graphen || 0) + 1;
        } else {
            H.K.bewege(H.Z, bau);
            H.bewegt = (H.bewegt || 0) + 1;
        }
        return H.graphen;
    }
    // (rein) DIE LAGE EINER LINIE (A157, der Vertrag „Was die Welt der Linie reicht“, meister-1512/ergaenzer.md): je Fenster um das
    // Auge die BAHN des Laufs der Welt und ihr GRUND — die Bahn gehört der Welt, das Werk längs der Bahn dem Entwurf. Der Lauf ist
    // der mit dem größten Einzugsgebiet im Fenster (gelaende-core `flussLaeufe`, dasselbe Netz, das die Täler schneidet). `s` ist
    // die Lauflänge ab der Senke: an beiden Enden jedes Glieds der Weg des Netzes (`talWeg`, eine Funktion des Knotens, nie des
    // Fensters), dazwischen längs der Bahn gestreckt — zwei Fenster mit Überlappung tragen an derselben Stelle dieselbe Zeile.
    // Der Querschnitt ist der der Hydrosphäre (gelaende-core `hydroBuildCarveIndex`: Bett = Spiegel − (1 − f)·D, Krone = Spiegel +
    // f·D; f = `spiegelFreibord`, D = `flussTiefe` aus hVoll der Tafel, Parker et al. 2007 Ĥ = 0,382·Q̂^0,4): die Krone ist die Sohle
    // des Netzes (stromab streng fallend), der Spiegel f·D darunter, das Bett D darunter. o = { x, z (Mitte, Welt), halb, m (Masche
    // des gezeichneten Bodens), fein (Masche des Grunds, ≤ m; ohne = m), schritt (Bahn), hoehe(x, z) → der gezeichnete Boden
    // oder null } → { lauf, mitte, bahn, grund } oder null ohne Lauf
    // (rein) DIE ART DES WASSERS JE ZEILE (A181, der Vertrag der Seite `bahnLesen`): fall[q] gilt dem Stück von Zeile q hinab zu
    // q + 1 (die Zeilen laufen stromab) — 2 fällt frei, wo das Buch der Welt einen Wasserfall zählt (gelaende-core
    // `hydroExtractWaterfalls`: Stücke mit Spiegel-Gefälle > waterfallSlope verschmelzen, der Lauf fällt ≥ waterfallMinDrop m),
    // 1 stürzt über Stufen (Palucis & Lamb 2017: Stufen-Becken ab S ≥ 0,2), 0 fließt; kante[q] an jeder Zeile eines freien Falls
    // die Strahl-Unterseite am Rand (Rouse 1936: Randtiefe 0,715 der Fließtiefe über der Sohle), sonst NaN. Z = { s, x, z, sohle,
    // spiegel } (Arrays; s wächst stromauf, die Zeilen laufen in jeder der zwei Richtungen) → { fall, kante }
    function entwurfLinieFall(Z, H) {
        const n = Z.x.length;
        const fall = new Array(n).fill(0);
        const kante = new Array(n).fill(NaN);
        const auf = n > 1 && Z.s[n - 1] > Z.s[0];
        const ix = (q) => (auf ? n - 1 - q : q);
        const S = (q) => (Z.spiegel[ix(q)] - Z.spiegel[ix(q + 1)]) / (Math.hypot(Z.x[ix(q + 1)] - Z.x[ix(q)], Z.z[ix(q + 1)] - Z.z[ix(q)]) || 1); // prettier-ignore
        for (let q = 0; q + 1 < n; q++) if (S(q) >= 0.2) fall[ix(q)] = 1;
        for (let q = 0; q + 1 < n; ) {
            if (!(S(q) > H.waterfallSlope)) {
                q++;
                continue;
            }
            let e = q;
            while (e + 1 < n && S(e) > H.waterfallSlope) e++;
            if (Z.spiegel[ix(q)] - Z.spiegel[ix(e)] >= H.waterfallMinDrop)
                for (let k = ix(q), j = q; j < e; k = ix(++j)) [fall[k], kante[k]] = [2, Z.sohle[k] + 0.715 * (Z.spiegel[k] - Z.sohle[k])]; // prettier-ignore
            q = e;
        }
        return { fall, kante };
    }
    // DIE LAGE IN SCHEIBEN (A250, Satz 8): die Lage ist die Funktion des Fensters — `entwurfLinieLageSchritte` rechnet sie als
    // Folge kleiner Schritte (je Zeile des Gitters, je Punkt der Bahn, je Glied der Kette), der Rufer im Bild zieht Schritte, bis
    // sein Budget steht (RAIL, Google 2015: eine Aufgabe ≤ 50 ms, ein Bild 16,7 ms) — am Stück zahlte jeder neue Fenster-Mittel
    // 177–306 ms in EINEM Bild. `entwurfLinieLage` ist derselbe Lauf leer gezogen: byte-gleich, kein Zwilling
    function entwurfLinieLage(GK, L, o) {
        return entwurfSchritteZiehen(entwurfLinieLageSchritte(GK, L, o));
    }
    function* entwurfLinieLageSchritte(GK, L, o) {
        const { x: cx, z: cz, halb, m: masche } = o;
        const H = L.hydroGesetz;
        if (!H || !(H.spiegelFreibord > 0) || !(H.kanalTiefe > 0) || !(H.quellBett > 0) || !(H.waterfallSlope > 0) || !(H.waterfallMinDrop > 0)) // prettier-ignore
            throw new Error("samen-core entwurfLinieLage: der Ort trägt kein Gesetz der Hydrosphäre (L.hydroGesetz.spiegelFreibord, kanalTiefe, quellBett, waterfallSlope, waterfallMinDrop)"); // prettier-ignore
        const drin = (x, z) => Math.abs(x - cx) <= halb && Math.abs(z - cz) <= halb;
        // DER LAUF, DER ZEILEN TRÄGT (A157, 16.12.): die Läufe im Fenster nach Einzugsgebiet, der erste mit einer Zeile gilt — bis
        // hier galt der größte, auch wenn die Hydrosphäre an keinem seiner Punkte einen Lauf trug (See, Aue, außerhalb der Fräse):
        // das Werk baute ohne Zeile, der Lauf daneben stand ohne Werk. `o.warum` trägt die Zählung des Fensters (Punkte im
        // Fenster, ohne Lauf der Hydrosphäre, in der Aue, ohne Tiefe) — der Nerv des Rufers liest sie, wenn keiner Zeilen trägt
        // DAS GLIED DER ORTSWAHL (A250, `o.knoten` [ax, az, bx, bz] = `laufWahl`.beste.knoten): nur der Lauf, der dieses Glied
        // trägt (Enden im Netz auf 0,5 m) — sonst gewann der größte Lauf im Fenster, ein anderes Glied als das gewählte
        const kn = Array.isArray(o.knoten) && o.knoten.length === 4 ? o.knoten : null;
        const istGlied = (gl) => Math.abs(gl.ax - kn[0]) < 0.5 && Math.abs(gl.az - kn[1]) < 0.5 && Math.abs(gl.bx - kn[2]) < 0.5 && Math.abs(gl.bz - kn[3]) < 0.5; // prettier-ignore
        const kand = [];
        let gA = 0;
        for (const lf of yield* GK.flussLaeufeSchritte(L, cx - halb, cz - halb, cx + halb, cz + halb, o.schritt)) {
            const gG = kn ? lf.glieder.find(istGlied) : null;
            if (kn && !gG) continue;
            let a = 0;
            for (const gl of lf.glieder) if (gl.A > a && gl.bahn.some((p) => drin(p.x, p.z))) a = gl.A;
            if (a > 0) kand.push([lf, a]);
            if (gG && a > 0) gA = gG.A;
        }
        yield;
        kand.sort((p, q) => q[1] - p[1]);
        const warum = { laeufe: kand.length, punkte: 0, see: 0, aue: 0, flach: 0, trocken: 0 };
        const f = H.spiegelFreibord;
        const Q = GK.flussQuer(L);
        let lauf = null;
        let lA = 0;
        let Z = null;
        for (const [lf, a] of kand) {
            Z = yield* linieZeilen(lf);
            if (Z.s.length) {
                [lauf, lA] = [lf, a];
                break;
            }
        }
        if (o.warum) Object.assign(o.warum, warum);
        if (!lauf) return null;
        const bahn = { n: Z.s.length };
        for (const k in Z) bahn[k] = Float64Array.from(Z[k]);
        const lage = yield* linieGrund(lauf, lA, bahn);
        if (kn) lage.lauf.glied = gA;
        return lage;
        function* linieZeilen(lauf) {
        const Z = { s: [], x: [], z: [], sohle: [], spiegel: [], krone: [], A: [], breite: [], hub: [] };
        let weg = lauf.quelle ? 0 : Infinity;
        const ab = lauf.k > 0 ? yield* laufAb(lauf) : null;
        for (let g = 0; g < lauf.glieder.length; g++) {
            const gl = lauf.glieder[g];
            yield;
            const B = gl.bahn;
            const len = B[B.length - 1].s || 1;
            const wB = ab ? 0 : GK.talWeg(L, gl.bx, gl.bz).weg;
            const wA = ab ? 0 : GK.talWeg(L, gl.ax, gl.az).weg;
            const span = wA > wB ? wA - wB : Math.hypot(gl.bx - gl.ax, gl.bz - gl.az);
            const hVoll = GK.querWert(Q, "h", gl.A);
            for (let k = g > 0 ? 1 : 0; k < B.length; k++) {
                const p = B[k];
                if (!drin(p.x, p.z)) continue;
                yield;
                warum.punkte++;
                // EIN NETZ (A181): Krone, Spiegel, Bett und Breite rechnet das Netz der Täler mit dem Gesetz, das die Hydrosphäre
                // aus ihm schöpft (gelaende-core `hydroNetzFluesse`: die Sohle des Glieds ba → bb, das Rinnsal der Quelle
                // quellBett + quellWeitung je Meter, D = `flussTiefe`) — bis hier las jede Zeile `flussAm`, das an der Grenze
                // seiner Kachel, hinter einem See oder außerhalb der Fräse keinen Lauf trägt: das Glied blieb ohne Zeile. Die
                // Hydrosphäre nennt nur noch, wo kein Lauf fließt (Aue, ohne Tiefe, See: `entwurfLinieStelle`)
                const { rv, nein } = entwurfLinieStelle(GK, L, p.x, p.z);
                if (nein) {
                    warum[nein]++;
                    continue;
                }
                const quelle = Math.min(1, (H.quellBett + H.quellWeitung * (weg + p.s)) / gl.breite);
                const D = GK.flussTiefe(H, { quelle, hVoll });
                const kr = gl.ba + (gl.bb - gl.ba) * p.t;
                // DAS BETT FÄLLT TROCKEN (A246): über dem Bett steht (1 − f) · D + Hub Wasser — der Pegel der Hydrosphäre fällt bei
                // Niedrigwasser bis −(1 − f) · kanalTiefe (gelaende-core `pegelHubVon`, die Tiefe der Klasse), tiefer als das Bett
                // eines Bachs mit D < kanalTiefe: dort stand der Spiegel bis 0,515 m unter dem Grund (LINIE-WERK, 3 Zeilen). Ein
                // Bach ohne Wasser über dem Bett ist trocken gefallen (Datry et al. 2014: über die Hälfte der Fließlänge der Erde
                // fließt nicht ganzjährig) — die Zeile trägt kein Wasser, `warum.trocken` zählt sie
                const hub0 = rv && Number.isFinite(rv.hub) ? rv.hub : 0;
                if (!(hub0 + (1 - f) * D > 0)) {
                    warum.trocken++;
                    continue;
                }
                // EIN SPIEGEL JE FLUSS (A217, 16.12.): der Spiegel der Zeile IST der Spiegel der Hydrosphäre an diesem Ort und Tag
                // (`flussAm().surfaceY` = Segment-Spiegel + Hub des Pegels, gelaende-core `pegelHub`) — bis hier legte das Werk sein
                // Wasser auf den Ruhe-Spiegel des Netzes, die Hydrosphäre ihres bis 0,5 m darüber (:4496, Reise −4 140: 14,40 gegen
                // 14,90; OMEN 0,50 m), zwei Wasser übereinander. Ohne Lauf der Hydrosphäre (Rand ihrer Kachel) zeichnet sie kein
                // Wasser: dann trägt das Netz den Ruhe-Spiegel, Hub 0
                const hub = hub0;
                Z.s.push(ab ? ab[g] + len - p.s : wB + span * (1 - p.s / len));
                Z.x.push(p.x - cx);
                Z.z.push(p.z - cz);
                Z.sohle.push(kr - D);
                Z.spiegel.push(rv && Number.isFinite(rv.surfaceY) ? rv.surfaceY : kr - f * D);
                Z.hub.push(hub);
                Z.krone.push(kr);
                Z.A.push(gl.A);
                Z.breite.push(gl.breite * quelle);
            }
            weg += len;
        }
        return Object.assign(Z, entwurfLinieFall(Z, H));
        }
        // DIE s EINES ZUFLUSSES (A246): `talWeg` kennt nur die Knoten der Ebene 0 — ein Glied der Ebene 1 rastete an beiden
        // Enden auf denselben Knoten (wA = wB), die Spanne fiel auf die Sehne, zwei Glieder trugen dieselbe s (Heimat ± 1 500 m: 6
        // Risse bis 20 984 mm in 41 Fenster-Paaren, die Naht verglich fremde Zeilen). Jetzt ist s der Bogen bis zur Mündung: je Glied
        // die s an seinem Ende B, die Bögen der Unterlieger über `talWeg` der Mündung — endet der Lauf am Rand des Fensters, liest
        // die Kette am Ende weiter (`flussLaeufe` am Ende B: das Glied, das dort beginnt), bis zur Mündung, zum See, zum Meer
        // oder dorthin, wo der Lauf versiegt. Dieselbe s an jedem Fenster, streng fallend stromab
        function* laufAb(lauf) {
            const lang = (gl) => gl.bahn[gl.bahn.length - 1].s;
            const G = lauf.glieder;
            let b = G[G.length - 1];
            let ende = lauf.ende;
            let wo = 0;
            for (let n = 0; ende === "rand"; n++) {
                yield;
                if (n > 256) throw new Error(`samen-core entwurfLinieLage: die Kette des Laufs endet nicht (${b.bx}, ${b.bz})`);
                let nach = null;
                for (const lf of yield* GK.flussLaeufeSchritte(L, b.bx - 1, b.bz - 1, b.bx + 1, b.bz + 1, o.schritt)) {
                    const i = lf.k === lauf.k ? lf.glieder.findIndex((q) => Math.abs(q.ax - b.bx) < 1e-6 && Math.abs(q.az - b.bz) < 1e-6) : -1; // prettier-ignore
                    if (i >= 0) {
                        nach = [lf, i];
                        break;
                    }
                }
                if (!nach) break;
                const [lf, i] = nach;
                for (let h = i; h < lf.glieder.length; h++) wo += lang(lf.glieder[h]);
                b = lf.glieder[lf.glieder.length - 1];
                ende = lf.ende;
            }
            const ab = new Array(G.length);
            ab[G.length - 1] = wo + GK.talWeg(L, b.bx, b.bz).weg;
            for (let g = G.length - 2; g >= 0; g--) ab[g] = ab[g + 1] + lang(G[g + 1]);
            return ab;
        }
        function* linieGrund(lauf, lA, bahn) {
        const nx = Math.round((2 * halb) / masche) + 1;
        const g = new Float32Array(nx * nx);
        for (let j = 0; j < nx; j++, yield)
            for (let i = 0; i < nx; i++) {
                const y = o.hoehe(cx - halb + i * masche, cz - halb + j * masche);
                g[i + j * nx] = y == null ? NaN : y;
            }
        // DER GRUND TRÄGT DIE RINNE (A157, 16.12.): das Netz des gezeichneten Bodens (Masche ≈ 2 m) verliert ein Bett, das schmaler
        // ist als zwei Maschen — der Schnitt quer zum Lauf fand den Bach an −904 −628 (b 1,08 m, D 0,17 m) in der ungünstigen Lage
        // des Gitters 0,000 m tief, das Werk zeichnete Gras statt Wasser. Abtastung ≤ halbe Breite (Shannon 1949: 1,08 m → 0,5 m);
        // je Knoten der feinen Masche gilt die tiefere von zwei Höhen: der Boden bilinear zwischen seinen Knoten und die Rinne der
        // Hydrosphäre (gelaende-core `flussKanal` P, dieselbe Fräse, aus der der Boden schneidet). Wo das Werk steht, gilt sein Bett
        const fein = o.fein > 0 && o.fein < masche ? o.fein : masche;
        const t = Math.round(masche / fein);
        const nf = (nx - 1) * t + 1;
        const h = new Float32Array(nf * nf);
        // DIE NAHT GEHÖRT DEM BODEN (A246): am Ufer liest der Grund den gezeichneten Boden je feinem Knoten selbst (`gez`), nicht
        // bilinear aus der 2-m-Masche — deren Fehler h²·|f''|/8 wuchs an der Stufe der Bank auf Dezimeter, das Werk lag mal über,
        // mal unter dem Boden der Welt, Sägezähne stachen durch (kniend 4)
        const gez = new Float32Array(nf * nf).fill(NaN);
        const nass = new Uint8Array(nf * nf);
        const gezAt = (k) => {
            if (gez[k] !== gez[k]) {
                const y = o.hoehe(cx - halb + (k % nf) * fein, cz - halb + Math.floor(k / nf) * fein);
                gez[k] = y == null ? Infinity : y;
            }
            return gez[k];
        };
        for (let j = 0; j < nf; j++, yield)
            for (let i = 0; i < nf; i++) {
                const ic = Math.min(nx - 2, Math.floor(i / t));
                const jc = Math.min(nx - 2, Math.floor(j / t));
                const u = i / t - ic;
                const v = j / t - jc;
                const k = ic + jc * nx;
                let y = (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + nx] * (1 - u) + g[k + nx + 1] * u) * v;
                const R = y === y ? GK.flussKanal(L, cx - halb + i * fein, cz - halb + j * fein) : null;
                if (R && R.P < y) y = R.P;
                h[i + j * nf] = y;
            }
        // DIE BAHN TRÄGT IHR BETT (A231, 17.12.): bis hier schnitt nur `flussKanal` — wo die Kachel der Hydrosphäre fehlt oder ihr
        // Kanal das Glied nicht trägt, lag der Grund auf dem Boden, der Spiegel 0,5–1,9 m darunter (OMEN; node 6 Orte: 342 von 703
        // Zeilen), das Werk zeichnete Gras. Jetzt fräst jede Zeile selbst: EINE Höhe je Zeile, der Ruhe-Spiegel (Spiegel − Hub), mit
        // ihrer Tiefe (Krone − Sohle) und halben Breite durch DIESELBE Fräse wie der Boden der Welt (gelaende-core `kanalQuer`)
        const ruhe = (q) => bahn.spiegel[q] - bahn.hub[q];
        const tief = (q) => bahn.krone[q] - bahn.sohle[q];
        bahn.bogen = new Float64Array(bahn.n); // die Biegung je Zeile, die Haut liest sie (gelaende-core laufWasserNetz, A250)
        for (let q = 0; q < bahn.n; q++, yield) {
            const e = q + 1 < bahn.n && Math.hypot(bahn.x[q + 1] - bahn.x[q], bahn.z[q + 1] - bahn.z[q]) <= 2 * o.schritt ? q + 1 : q; // prettier-ignore
            const [ax, az, ex, ez] = [bahn.x[q], bahn.z[q], bahn.x[e] - bahn.x[q], bahn.z[e] - bahn.z[q]];
            const len2 = ex * ex + ez * ez;
            // die Biegung an beiden Enden der Zeile (A250, gelaende-core `kanalBiegung`): dieselbe Krümmung wie der Kanal der Welt
            const v = q > 0 && Math.hypot(bahn.x[q] - bahn.x[q - 1], bahn.z[q] - bahn.z[q - 1]) <= 2 * o.schritt ? q - 1 : q; // prettier-ignore
            const w = e + 1 < bahn.n && e > q && Math.hypot(bahn.x[e + 1] - bahn.x[e], bahn.z[e + 1] - bahn.z[e]) <= 2 * o.schritt ? e + 1 : e; // prettier-ignore
            const aQ = v < q && e > q ? GK.kanalBiegung(H, bahn.x[v], bahn.z[v], ax, az, bahn.x[e], bahn.z[e], bahn.breite[q]) : 0; // prettier-ignore
            const aE = w > e ? GK.kanalBiegung(H, ax, az, bahn.x[e], bahn.z[e], bahn.x[w], bahn.z[w], bahn.breite[e]) : 0; // prettier-ignore
            bahn.bogen[q] = aQ;
            const weit = Math.max(GK.kanalWeite(H, bahn.breite[q] / 2, tief(q)), GK.kanalWeite(H, bahn.breite[e] / 2, tief(e))); // prettier-ignore
            const i0 = Math.max(0, Math.floor((Math.min(ax, ax + ex) - weit + halb) / fein));
            const i1 = Math.min(nf - 1, Math.ceil((Math.max(ax, ax + ex) + weit + halb) / fein));
            const j0 = Math.max(0, Math.floor((Math.min(az, az + ez) - weit + halb) / fein));
            const j1 = Math.min(nf - 1, Math.ceil((Math.max(az, az + ez) + weit + halb) / fein));
            for (let j = j0; j <= j1; j++, yield)
                for (let i = i0; i <= i1; i++) {
                    const [px, pz] = [i * fein - halb - ax, j * fein - halb - az];
                    const t = len2 > 0 ? Math.min(1, Math.max(0, (px * ex + pz * ez) / len2)) : 0;
                    const lerp = (A) => A[q] + (A[e] - A[q]) * t;
                    const rL = ruhe(q) + (ruhe(e) - ruhe(q)) * t;
                    const r = Math.hypot(px - ex * t, pz - ez * t);
                    const p = GK.kanalQuer(H, r, lerp(bahn.breite) / 2, tief(q) + (tief(e) - tief(q)) * t, rL, (aQ + (aE - aQ) * t) * (px * ez - pz * ex > 0 ? 1 : -1)); // prettier-ignore
                    const k = i + j * nf;
                    if (p < h[k]) h[k] = p;
                    if (p < rL) nass[k] = 1;
                    else if (r <= weit) gezAt(k); // das trockene Ufer der Fräse: dort steht die Naht
                }
        }
        // DIE KIESBANK IST DER BODEN DER WELT (A246): trocken unter der Bankvoll-Linie (gelaende-core `flussSohle`, Ellenberg &
        // Leuschner 2010) liegt der gezeichnete Boden 0,09–0,27 m über der Fräse und trägt dort selbst das Korn der Sohle (node an
        // zwei Orten: 95 % der 3 520 Bank-Knoten mit flussSohle · ufer = 1) — das Werk legt auch dort die Naht, kein zweiter Kies
        // das trockene Ufer liegt NAHT.tief unter dem gezeichneten Boden: dort zeichnet die Welt ihr Korn (A250), das Werk bleibt
        // unter Wasser Herr seines Betts — zwei gleich hohe Flächen streiten sonst um jedes Pixel (Straßenbau-Werkzeuge senken das
        // Gelände unter die Fahrbahn aus demselben Grund, RoadArchitect „terrain subtraction“)
        // `ufer` trägt die Knoten, an denen die Naht gelegt ist — nur dort gilt ihr Nerv (jenseits der Fräse bleibt der Grund bilinear)
        const ufer = new Uint8Array(nf * nf);
        for (let k = 0; k < nf * nf; k++)
            if (!nass[k] && gez[k] < Infinity) {
                ufer[k] = 1;
                if (h[k] > gez[k] - NAHT.tief) h[k] = gez[k] - NAHT.tief;
            }
        // `mitte` ist der Anker des Fensters in der Welt (A183): die Seite hängt die Muster ihrer Stoffe an den Ort, nie ans Fenster
        return { lauf: { k: lauf.k, A: lA, ende: lauf.ende }, mitte: [cx, cz], bahn, grund: { x0: -halb, z0: -halb, m: fein, nx: nf, nz: nf, h, nass, ufer } }; // prettier-ignore
        }
    }
    // (rein; platz51 A216, hierher A246, damit Welt, Werkbank und Studio EINE Funktion rufen) DER LAUF DER SEITE: aus den Gliedern
    // der Läufe der Welt (gelaende-core flussLaeufe, je Glied über dem Spiegel) der, dessen Breite der der Seite am nächsten kommt —
    // Güte min(b/soll, soll/b), gleich gut der nähere zum Ursprung. Ohne Bezug nach außen: die Welt ruft sie als Text (der Rufer der
    // Linie). Band: Güte ≥ 0,5 (Leopold & Maddock 1953: Breite ∝ Abfluss^0,5 — die halbe Breite ist ein Viertel des Abflusses,
    // darunter steht ein anderes Gewässer im Bild). DAS EINE FENSTER (A250): ± halb um die Landung des Orts (die Heimat landet am
    // Ursprung) — Welt, Paar und Foto suchen im selben Fenster; bis hier ± 8000 in der Heimat und ± 2400 auf der Reise
    // `klima`: die Größen der Seite, die den Bewuchs am Ufer tragen (Holdridge 1947) — der Ort reicht sie dem Wert (laufKlima)
    // und den Abfluss (spendeMm: das Wasser, das den Fluss speist — ein Ort ohne Spende trägt keinen Fluss der Seite)
    const LAUF_DER_SEITE = Object.freeze({ halb: 2400, schritt: 24, mind: 0.5, liste: 5, klima: Object.freeze(["tJahrC", "niederschlagMm", "spendeMm"]) }); // prettier-ignore
    // DIE NAHT WERK ↔ BODEN (A246): das trockene Ufer des Werks liegt `tief` unter dem gezeichneten Boden. Band: die Karte des
    // Bodens folgt dem Netz auf ≤ 2 cm im Median (daten.js BODEN_KARTE_TEILUNG), also tief > 2 cm; `tol` ist der Spielraum des
    // Nervs, bevor ein Werk-Knoten über dem Boden als Bruch zählt (ein Chunk, der nach der Lage seine Stufe wechselt)
    const NAHT = Object.freeze({ tief: 0.05, tol: 0.03 });
    // (rein, O(1)) DER NERV DER NAHT: hält das trockene Werk unter dem gezeichneten Boden? `werk` die Höhe des Grunds der Lage,
    // `boden` der gezeichnete Boden am selben Ort (null: nicht gezeichnet, still), `nass` 1 wenn der Knoten im Bett liegt (still)
    function nahtHaelt(werk, boden, nass) {
        if (nass || boden == null || !(werk === werk)) return true;
        return werk <= boden - NAHT.tief + NAHT.tol;
    }
    // Selbsttest (Laden, O(1)): ein Werk 10 cm über dem Boden feuert, eines NAHT.tief darunter, eines im Bett und eines ohne Boden
    // stehen still
    {
        const riss = [];
        if (nahtHaelt(10.1, 10, 0)) riss.push("Werk über dem Boden still");
        if (!nahtHaelt(10 - NAHT.tief, 10, 0)) riss.push("Werk unter dem Boden feuert");
        if (!nahtHaelt(10.1, 10, 1) || !nahtHaelt(10.1, null, 0)) riss.push("Bett oder ohne Boden feuert");
        if (riss.length) throw new Error("samen-core.js: Selbsttest der Naht — " + riss.join(" · "));
    }
    // DER ABSCHNITT FREIER BAHN (A246; `abschnitt` { frei(x, z), halb }, sonst die Mitte des Glieds): das Fenster ± halb steht
    // an dem Punkt der Bahn des Glieds, an dem der größte Anteil der Bahn seines Laufs im Fenster einen Lauf trägt
    // (`entwurfLinieStelle` ohne See, Aue, Tiefe) — bis hier stand es an der Mitte, auch wenn sie im See lag (Reise 60,120:
    // 13 von 20 Punkten im See, die Linie las sich nie als Fluss). Gleich frei der Punkt näher an der Mitte; die Wahl ordnet nach
    // Güte · Anteil frei (ein Lauf, der zu 35 % fließt, zählt ein Drittel)
    // DER BOGEN DER EINSTELLUNG (A246, `seite` ±1 = die Seite des Auges, links +): der Ort eines Glieds ist der Scheitel seines
    // Bogens, dessen Innenseite (Gleithang) das Auge trägt — bis hier die Mitte des Glieds, oft eine Gerade (Reise 60,120: die
    // Bank kniend gerade ≈ 60 m bis zum Horizont, die Seite kniet auf einem Gleithang). Ohne `seite` die Mitte wie bisher
    // DIE URSACHEN DER SEITE (A250): `soll` ist die Breite (Zahl) oder { breite, S, D50, korn(gl, S) → m } aus `laufUrsachen`.
    // Die Güte ist die schwächste Ursache exp(−max |log|) — Breite allein ergibt wie bisher min(b/soll, soll/b); das Band mind 0,5
    // ist der Faktor 2 je Ursache. Bis hier las die Wahl nur die Breite: die Seite Fluss (S 0,0025) kniete am Glied mit 5,7e-4
    function laufWahl(laeufe, wasser, soll, n, abschnitt, seite) {
        const u = soll && typeof soll === "object" ? soll : { breite: soll };
        const je = new Map();
        const wo = new Map();
        const r4 = (v) => (v == null ? null : Number(v.toPrecision(3)));
        // der Radius des Bogens in Breiten (null: keine Biegung zur Seite des Auges)
        const rw = (v, b) => (v > 0 ? Math.round(10 / v / b) / 10 : null);
        for (const lf of laeufe || [])
            for (const gl of (lf && lf.glieder) || []) {
                if (!(gl.bb > wasser) || !gl.bahn || !gl.bahn.length || !(gl.breite > 0)) continue;
                const kap = seite ? bahnKruemmung(gl.bahn.map((p) => p.x), gl.bahn.map((p) => p.z), gl.breite) : null;
                const im = kap ? kap.reduce((b, v, k) => (seite * v > seite * kap[b] ? k : b), gl.bahn.length >> 1) : gl.bahn.length >> 1; // prettier-ignore
                const m = gl.bahn[im], x = Math.round(m.x), z = Math.round(m.z), q = x + "/" + z; // prettier-ignore
                // das Gefälle des Glieds: Sohle oben − unten über die Länge seiner Bahn (Boden 1e-5: ein flaches Glied ist kein Hang)
                const len = gl.bahn.length > 1 && gl.bahn[gl.bahn.length - 1].s > gl.bahn[0].s ? gl.bahn[gl.bahn.length - 1].s - gl.bahn[0].s : Math.hypot(gl.bx - gl.ax, gl.bz - gl.az); // prettier-ignore
                const S = Math.max(1e-5, len > 0 ? (gl.ba - gl.bb) / len : 0);
                const D = u.korn && u.D50 > 0 ? u.korn(gl, S) : null;
                const r = [Math.log(gl.breite / u.breite)];
                if (u.S > 0) r.push(Math.log(S / u.S));
                if (D > 0) r.push(Math.log(D / u.D50));
                // die Güte ist die SCHWÄCHSTE Ursache des Glieds (maximin, Wald 1945; exp(−max |log|) = min(q, 1/q)) — dieselbe
                // Regel wie zwischen den Orten (laufSchwaechste); das Mittel exp(−RMS) trennt nur Gleiche (1e-3). Bis hier ordnete das
                // Mittel allein: ein Glied mit Korn 0,19 der Seite schlug eines, dessen schwächste Ursache 0,45 war
                const lmax = r.reduce((a, v) => Math.max(a, Math.abs(v)), 0), rms = Math.sqrt(r.reduce((a, v) => a + v * v, 0) / r.length); // prettier-ignore
                const guete = Math.exp(-lmax) + 1e-3 * Math.exp(-rms), alt = je.get(q); // prettier-ignore
                // der Rang: zuerst die Breite im Band (Faktor 2 = LAUF_DER_SEITE.mind; als Text ohne Bindung, daher die Zahl) — die
                // Breite ist der Maßstab des Bilds, ein 7-m-Bach mit dem Gefälle der Seite ist kein 54-m-Fluss —, dann die Güte
                const rang = (Math.abs(r[0]) <= Math.log(2) ? 1 : 0) + guete;
                const bogen = kap ? rw(seite * kap[im], gl.breite) : undefined;
                const ist = { breite: [r4(gl.breite), r4(u.breite)], S: u.S > 0 ? [r4(S), u.S] : undefined, D50: D > 0 ? [r4(D), u.D50] : undefined }; // prettier-ignore
                if (!alt || rang > alt.rang) je.set(q, { x, z, breite: Math.round(gl.breite * 100) / 100, Akm2: Math.round(gl.A / 1e4) / 100, sohle: Math.round((gl.bb - wasser) * 10) / 10, ab: Math.round(Math.hypot(x, z)), guete, rang, bogen, je: ist, knoten: [gl.ax, gl.az, gl.bx, gl.bz] }), wo.set(q, [lf, gl, kap ? { seite, kap } : null]); // prettier-ignore
            }
        let liste = [...je.entries()].sort((a, b) => b[1].rang - a[1].rang || a[1].ab - b[1].ab).slice(0, n || 5); // prettier-ignore
        if (abschnitt) {
            // der Anteil kostet den Rufer (je Kachel seine Hydrosphäre): gefragt wird in Rang-Folge, bis kein weiteres Glied mehr
            // schlagen kann (Rang ≤ dem besten Rang · frei); die ungefragten folgen in Rang-Folge
            let best = 0;
            for (const [q, e] of liste) {
                if (e.rang <= best) break;
                const [lf, gl, B] = wo.get(q);
                Object.assign(e, laufAbschnitt(lf, gl, abschnitt, B));
                if (B) e.bogen = rw(B.seite * B.kap[e.k], gl.breite);
                delete e.k;
                best = Math.max(best, e.rang * e.frei);
            }
            const wert = (e) => (e.frei > 0 ? e.rang * e.frei : e.frei === 0 ? -2 : -1 / (1 + e.rang));
            liste.sort((a, b) => wert(b[1]) - wert(a[1]) || a[1].ab - b[1].ab);
        }
        liste = liste.map((p) => p[1]);
        for (const e of liste) (e.guete = Math.round(e.guete * 1000) / 1000), (e.zuSeite = Math.round((e.breite / u.breite) * 1000) / 1000), delete e.rang; // prettier-ignore
        return { soll: Math.round(u.breite * 10) / 10, glieder: je.size, beste: liste[0] || null, liste };
    }
    // (rein; A250) DIE URSACHEN DER SEITE für `laufWahl`: die Breite der Einstellung (Ufer links + rechts, `einstellungLauf`), das
    // Gefälle S und das Korn D50 (m) ihrer Ursachen (EINSTELLUNG.p, KERN.standard), `korn(gl, S)` der Leser der Welt (gelaende-core
    // kornBett/1000, Parker 2007) — Welt, Paar und Foto rufen dieselbe; ohne Ursache fällt sie aus der Güte, nie still auf 0
    function laufUrsachen(e, lauf, korn) {
        const p = (e && e.p) || {};
        const breite = lauf && Array.isArray(lauf.ufer) ? lauf.ufer[0] + lauf.ufer[1] : null;
        return { breite, S: p.S > 0 ? p.S : null, D50: p.D50 > 0 ? p.D50 : null, korn: typeof korn === "function" ? korn : null };
    }
    // (rein, O(1) je Liste; A250) DER NERV DER BREITE: die Ursachen ordnen nur INNERHALB des Breiten-Bands (Faktor 2 =
    // LAUF_DER_SEITE.mind; Leopold & Maddock 1953) — das gewählte Glied steht im Band, sobald eines der Liste darin steht. Die
    // Mutante „nur Gefälle“ (Güte ohne Rang) wählt am Ort des Paars den 6,8-m-Bach (Breite 0,127) und reißt ihn.
    function laufBreiteImBand(wahl) {
        const b = wahl && wahl.beste, imBand = (e) => e.zuSeite >= LAUF_DER_SEITE.mind && e.zuSeite <= 1 / LAUF_DER_SEITE.mind; // prettier-ignore
        return !b || imBand(b) || !(wahl.liste || []).some(imBand);
    }
    // (rein, O(1); A250) DER NERV DER URSACHE: das GEFÄLLE des gewählten Glieds ÷ das der Seite steht im Faktor 2 (Soll 0,5–2;
    // Leopold & Maddock 1953, das Gefälle trägt Korn und Bettform). Er darf rot stehen, wo im Fenster kein Glied das Gefälle
    // trägt — dann fehlt der ORT aus den Ursachen, nie die Wahl. Ohne Gefälle der Seite schweigt er. Mutante „steil“.
    function laufUrsacheHaelt(beste) {
        const s = beste && beste.je && beste.je.S;
        if (!s || !(s[0] > 0) || !(s[1] > 0)) return true;
        const q = s[0] / s[1];
        return q >= LAUF_DER_SEITE.mind && q <= 1 / LAUF_DER_SEITE.mind;
    }
    // (A250, Koordinator 18.12.: „der Planet-Ort aus den Ursachen in den Kern … EIN Fenster-Gesetz statt zwei“) DER ORT AUS DEN
    // URSACHEN: je Ort des Planeten (`orte` [{ b, l, welt() → { L, landung } }], die Welt erst gebaut, wenn gefragt) die Ursachen
    // der Seite aus ihrem Bild (EINSTELLUNG.p über `laufUrsachen`, das Korn aus dem Gesetz dieser Welt: gelaende-core kornBett,
    // Parker et al. 2007, in m), die Läufe im EINEN Fenster ± LAUF_DER_SEITE.halb um die Landung, die Wahl `laufWahl`; gewählt
    // ist der Ort, dessen bestes Glied die Breite im Band trägt (Faktor 2, Leopold & Maddock 1953) und die höchste Güte über
    // Breite, Gefälle und Korn hat (mit `o.abschnitt(W)` mal dem Anteil freier Bahn). Welt-Bogen (entwurf-saug ursachenOrt), Paar
    // (Skelett-Studio) und Foto (werkbank integriere) rufen dieselbe — kein fester Ort, kein zweites Fenster. Das KLIMA des Orts
    // (`c.klima` { tJahrC: [ist, soll], niederschlagMm: [ist, soll] }) ist die Ursache des Bewuchses am Ufer und zählt wie die Breite.
    // (rein, A250, Koordinator 18.12.: „das Klima gehört in den Wert, sonst steht der Fluss der Seite in der Tundra“) DAS KLIMA DES
    // ORTS im Band der Seite: Holdridge 1947/1967 — Biotemperatur (unter 0 °C zählt 0) und Jahresniederschlag auf logarithmischen
    // Achsen, je Zone ein Faktor 2 (Gürtel 1,5 · 3 · 6 · 12 · 24 °C; Provinzen 125 · 250 · 500 · 1000 · 2000 mm) — im Band ist
    // der Ort, dessen jede Größe ÷ der der Seite in 0,5–2 (LAUF_DER_SEITE.mind) steht, also höchstens eine Zone daneben. Ohne Klima neutral
    function laufKlima(k) {
        const je = {};
        let imBand = true;
        for (const [n, v] of Object.entries(k || {})) {
            if (!Array.isArray(v) || !Number.isFinite(v[0]) || !Number.isFinite(v[1])) continue;
            const s = Math.max(0, v[1]), q = s > 0 ? Math.max(0, v[0]) / s : null; // prettier-ignore
            if (q == null) continue;
            je[n] = [v[0], v[1], Math.round(q * 1000) / 1000];
            if (q < LAUF_DER_SEITE.mind || q > 1 / LAUF_DER_SEITE.mind) imBand = false;
        }
        return { imBand, je };
    }
    // (rein, O(1) je Liste; A250) DER NERV DES KLIMAS: der gewählte Ort steht im Klima-Band der Seite, sobald einer der Orte darin
    // steht (Holdridge 1947, Faktor 2 je Achse). Mutante „Tundra zuerst“ (der Ort außer Band an der Spitze der Liste) reißt ihn
    function laufKlimaHaelt(Q) {
        const je = (Q && Q.je) || [], a = je[0]; // prettier-ignore
        return !a || !a.klima || a.klima.imBand || !je.some((x) => x.klima && x.klima.imBand && x.wahl && x.wahl.beste);
    }
    // (rein, O(Ursachen); A250, Koordinator 18.12.: „sag je Ursache Ort ÷ Seite und nimm den Ort, an dem die SCHWÄCHSTE Ursache am
    // besten ist“) DIE URSACHEN DES ORTS: { Name: [ist, soll, q = ist ÷ soll] } aus dem gewählten Glied (Breite, Gefälle, Korn) und
    // dem Klima (Temperatur, Niederschlag, Abfluss) — dazu der BEWUCHS des Ufers (A250, Koordinator 18.12.: „die Wahl liest Bewuchs
    // und Wasser mit DERSELBEN Funktion wie Spiegel und Welt“): der Wald-Anteil, den die Welt AM UFER des Orts pflanzt —
    // phyto forestAuwald(wuchs.wald, wuchs.decke, Feuchte 1 am Rand) aus dem Wuchs der Lage (gelaende-core ortWuchs), soll der
    // Uferbewuchs der Seite `veg`. Galerie-Wald bei Flurabstand < 3 m (Stromberg et al. 1996). Bis hier las die Wahl das Klima-Maß
    // Miami-NPP und wählte eine Kiesebene, an der das Buch 0 Bäume in 100 Zellen zeichnet; im Knoten (ohne planet-core) gar keines
    function laufUrsachenDesOrts(e, b, klima, wuchs, PH) {
        const U = {}, r3 = (v) => +(+v).toPrecision(3); // prettier-ignore
        const mit = (n, ist, soll) => { if (soll > 0 && Number.isFinite(ist)) U[n] = [r3(ist), r3(soll), Math.round((Math.max(0, ist) / soll) * 1000) / 1000]; }; // prettier-ignore
        for (const [n, v] of Object.entries((b && b.je) || {})) if (Array.isArray(v)) mit(n, v[0], v[1]);
        for (const [n, v] of Object.entries(klima || {})) if (Array.isArray(v)) mit(n, v[0], v[1]);
        const p = (e && e.p) || {};
        if (p.veg > 0 && wuchs !== undefined) {
            if (!PH || typeof PH.forestAuwald !== "function") throw new Error("samen-core laufUrsachenDesOrts: der Bewuchs der Seite braucht phyto forestAuwald (KERN-PFLICHT)"); // prettier-ignore
            if (!wuchs || !Number.isFinite(wuchs.wald) || !Number.isFinite(wuchs.decke)) throw new Error("samen-core laufUrsachenDesOrts: die Lage trägt keinen Wuchs (gelaende-core ortWuchs, KERN-PFLICHT)"); // prettier-ignore
            mit("Bewuchs", PH.forestAuwald(wuchs.wald, wuchs.decke, 1), p.veg);
        }
        return U;
    }
    // (rein) DIE SCHWÄCHSTE URSACHE: je Ursache die Güte s = min(q, 1/q) (1 = wie die Seite, 0 = fehlt ganz); der Wert des Orts ist
    // das Minimum (maximin: ein Fluss ohne Abfluss ist kein Fluss, gleich wie gut sein Korn ist), das geometrische Mittel trennt nur Gleiche
    function laufSchwaechste(U) {
        let min = Infinity, lg = 0, k = 0, schwach = null; // prettier-ignore
        for (const [n, v] of Object.entries(U || {})) {
            const s = v[2] > 0 ? Math.min(v[2], 1 / v[2]) : 0;
            if (s < min) (min = s), (schwach = [n, Math.round(s * 1000) / 1000]);
            (lg += Math.log(Math.max(s, 1e-9))), k++;
        }
        return k ? { min, geo: Math.exp(lg / k), schwach } : { min: 0, geo: 0, schwach: null };
    }
    // (rein, O(n) je Liste von ≤ 5 Orten; A250) DER NERV DER SCHWÄCHSTEN URSACHE: am gewählten Ort ist die schwächste Ursache
    // (× frei) nicht schlechter als an einem anderen Ort der Liste (Toleranz 1e-3 = das Gewicht des Mittels). Mutante „alter Wert“
    // (Summe Band + Klima + Güte) wählt reise 48 156 mit Abfluss 0 ÷ 328,5 und reißt ihn
    function laufSchwachHaelt(Q) {
        const je = ((Q && Q.je) || []).filter((x) => x.wahl && x.wahl.beste && x.wert >= 0 && x.schwach), a = (Q && Q.je && Q.je[0]) || null; // prettier-ignore
        if (!a || !a.schwach || !je.length) return true;
        const v = (x) => x.schwach[1] * (x.frei >= 0 ? x.frei : 1);
        return je.every((x) => v(a) >= v(x) - 1e-3);
    }
    // (rein) DIE SCHRANKE EINES ORTS VOR SEINER WELT: der Wert (min + 1e-3·geo)·frei ist ≤ der schwächsten Ursache des KLIMAS + 1e-3,
    // denn das Glied fügt nur Ursachen hinzu (min fällt), geo ≤ 1, frei ≤ 1; ohne Klima ist sie 1 + 1e-3 (jede Güte ≤ 1)
    function laufSchranke(e, klima) {
        const UO = laufUrsachenDesOrts(e, null, klima); // der Bewuchs der Welt fügt erst mit ihr eine Ursache hinzu (min fällt nur)
        return (Object.keys(UO).length ? laufSchwaechste(UO).min : 1) + 1e-3;
    }
    // die Welten laden in der Folge der Schranke (Verzweigen und Schranke, Land & Doig 1960): sobald der beste Wert die Schranke des
    // nächsten Orts erreicht, kann kein weiterer ihn schlagen; und sobald jede Ursache im Faktor 2 der Seite steht (LAUF_DER_SEITE.mind,
    // eine Holdridge-Zone), genügt der Ort (Anspruchsniveau, Simon 1955) — so lädt die Wahl Welten nach dem Bedarf, nicht nach der Liste.
    // Steht am besten Ort eine Ursache außer dem Faktor 2, HÄLT die Wahl mit ihrem Namen (`halt`, ort null), statt ihn zu wählen
    function entwurfOrtAusUrsachen(GK, e, lauf, orte, o = {}) {
        if (typeof o.wo === "function") return flaecheOrtAusUrsachen(o);
        const PH = o.phyto || (typeof globalThis !== "undefined" ? globalThis.__phytoCore : null);
        const h = LAUF_DER_SEITE.halb, seite = lauf && Array.isArray(lauf.auge) ? Math.sign(lauf.auge[1]) : 0, je = []; // prettier-ignore
        const folge = (orte || []).map((c) => [c, laufSchranke(e, c.klima)]).sort((p, q) => q[1] - p[1]);
        let best = null, geladen = 0; // prettier-ignore
        for (const [c, schranke] of folge) {
            if (best && (best.wert >= schranke || best.wert >= LAUF_DER_SEITE.mind)) break;
            const W = typeof c.welt === "function" ? c.welt() : c.welt;
            geladen++;
            if (!W || !W.L) continue;
            const m = W.landung || { x: 0, z: 0 };
            const U = laufUrsachen(e, lauf, (gl, s) => GK.kornBett(W.L, gl.A, s) / 1000);
            const ab = typeof o.abschnitt === "function" ? o.abschnitt(W) : null;
            const wahl = laufWahl(GK.flussLaeufe(W.L, m.x - h, m.z - h, m.x + h, m.z + h, LAUF_DER_SEITE.schritt), W.L.waterLevel, U, LAUF_DER_SEITE.liste, ab, seite || undefined); // prettier-ignore
            const b = wahl.beste, kl = laufKlima(c.klima), UO = laufUrsachenDesOrts(e, b, c.klima, (W.L.ort && W.L.ort.wuchs) || null, PH), SW = laufSchwaechste(UO); // prettier-ignore
            const kahl = UO.Bewuchs && !(UO.Bewuchs[0] > 0);
            const wert = b && !kahl ? (SW.min + 1e-3 * SW.geo) * (b.frei >= 0 ? b.frei : 1) : -1;
            const x = { b: c.b, l: c.l, wert: Math.round(wert * 1e4) / 1e4, wahl, klima: kl, ursachen: UO, schwach: SW.schwach, frei: b && b.frei >= 0 ? b.frei : 1, fenster: { x: Math.round(m.x), z: Math.round(m.z), halb: h }, W }; // prettier-ignore
            je.push(x);
            if (b && (!best || wert > best.wert)) best = x;
        }
        je.sort((a, b) => b.wert - a.wert);
        const s = best && best.schwach, halt = best && !(best.wert >= LAUF_DER_SEITE.mind) ? `der beste Ort ${best.b}/${best.l} (Wert ${best.wert}) trägt ${s ? `${s[0]} ${(best.ursachen[s[0]] || []).slice(0, 2).join(" ÷ ")}, Güte ${s[1]}` : "keine Ursache"} unter ${LAUF_DER_SEITE.mind} — die Wahl hält` : null; // prettier-ignore
        if (halt) best = null;
        const ort = best ? { b: best.b, l: best.l, x: best.wahl.beste.x, z: best.wahl.beste.z } : null;
        return { ort, halt, wahl: best ? best.wahl : null, fenster: best ? best.fenster : null, W: best ? best.W : null, je, geladen, orte: folge.length };
    }
    // (rein; A250 der Fläche, Koordinator 18.12.: „die Fläche bekommt ihren Ort wie die Linie aus den URSACHEN … wo `_wo<Gesetz>`
    // der Seite am stärksten trägt“) DER ORT EINER FLÄCHE: o.wo(x, z) ist die Ursache ihres Gesetzes (entwurfWoGesetz `ursache`,
    // das Gewicht aus dem Gesetz des Orts; null, wo die Welt es nicht kennt). Jeder Ort des Rasters `schritt` (32 m) um o.mitte
    // bis ±o.halb (2 048 m) trägt das Mittel seines Fensters 3 × 3 — die Menge um jeden Ort im gleitenden Fenster (Riitters et al.
    // 2000, Conservation Ecology 4(2):3: 9 × 9 Pixel je Ort), hier 96 m: ein Feld, das ein Auge von Metern füllt, nie ein Einzelpunkt
    // —; der stärkste gewinnt, bei Gleichstand der nächste an der Mitte, in seinem Fenster der Ort mit dem größten eigenen Gewicht.
    // Ein Fenster mit einem Ort ohne Antwort zählt nicht. Nie die Heimat als Ersatz, nie ein fester Ort.
    // → { ort: { x, z }, wert, eigen, je (die fünf besten [wert, x, z]), proben, ohne } oder { ort: null, fehlt, proben, ohne }
    function flaecheOrtAusUrsachen(o) {
        const S = o.schritt || 32, N = Math.round((o.halb || 2048) / S), D = 2 * N + 1, m = o.mitte || { x: 0, z: 0 }; // prettier-ignore
        const V = new Float64Array(D * D);
        let proben = 0, ohne = 0; // prettier-ignore
        for (let i = 0; i < D; i++)
            for (let k = 0; k < D; k++) {
                const w = o.wo(m.x + (i - N) * S, m.z + (k - N) * S);
                if (w == null || !Number.isFinite(w)) (V[i * D + k] = NaN), ohne++;
                else (V[i * D + k] = w > 0 ? w : 0), proben++;
            }
        const je = [];
        let best = null;
        for (let i = 1; i < D - 1; i++)
            for (let k = 1; k < D - 1; k++) {
                let s = 0;
                for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) s += V[(i + a) * D + k + b];
                if (!(s > 0)) continue;
                const d = Math.hypot(i - N, k - N);
                const x = { wert: s / 9, d, i, k };
                if (!best || x.wert > best.wert + 1e-9 || (Math.abs(x.wert - best.wert) <= 1e-9 && d < best.d)) best = x;
                je.push(x);
            }
        if (!best) return { ort: null, fehlt: proben ? `das Gesetz trägt an keinem von ${proben} Orten im Raster ${S} m bis ±${N * S} m` : `kein Ort im Raster ${S} m bis ±${N * S} m antwortet (${ohne} ohne Antwort)`, proben, ohne }; // prettier-ignore
        let e = null;
        for (let a = -1; a <= 1; a++)
            for (let b = -1; b <= 1; b++) {
                const w = V[(best.i + a) * D + best.k + b];
                if (!e || w > e.w || (w === e.w && Math.abs(a) + Math.abs(b) < e.r)) e = { w, a, b, r: Math.abs(a) + Math.abs(b) };
            }
        const xz = (i, k) => [m.x + (i - N) * S, m.z + (k - N) * S];
        je.sort((p, q) => q.wert - p.wert || p.d - q.d);
        const r3 = (v) => Math.round(v * 1000) / 1000;
        const [x, z] = xz(best.i + e.a, best.k + e.b);
        return { ort: { x, z }, wert: r3(best.wert), eigen: r3(e.w), je: je.slice(0, 5).map((p) => [r3(p.wert), ...xz(p.i, p.k)]), proben, ohne }; // prettier-ignore
    }
    // Selbsttest (Laden, ≈ 1 ms): ein Feld 3 × 3 um (−1 312, −608) schlägt einen Einzelpunkt 1 an der Mitte (Mutante „das größte
    // eigene Gewicht“ wählte den nächsten Punkt, die Mitte), ein Ort ohne Antwort zählt nicht, kein tragender Ort → fehlt
    {
        const feld = (x, z) => (Math.abs(x + 1312) <= 32 && Math.abs(z + 608) <= 32 ? 0.8 : 0);
        const a = flaecheOrtAusUrsachen({ halb: 1600, wo: (x, z) => (x === 0 && z === 0 ? 1 : feld(x, z)) });
        const b = flaecheOrtAusUrsachen({ halb: 1600, wo: (x, z) => (x <= -1280 ? null : feld(x, z)) });
        const c = flaecheOrtAusUrsachen({ halb: 256, wo: () => 0 });
        if (!a.ort || a.ort.x !== -1312 || a.ort.z !== -608 || a.wert !== 0.8 || b.ort || !(b.ohne > 0) || c.ort || c.proben !== 289) // prettier-ignore
            throw new Error("samen-core.js: Selbsttest des Orts einer Fläche aus den Ursachen (flaecheOrtAusUrsachen)");
    }
    // (rein, O(n)) DIE ZEILE DES GLIEDS: in der Bahn `B` (x, z relativ zur Mitte, A je Zeile) die Zeile mit A = `A` nächst der
    // Mitte — nie die einer anderen Zeile, auch wenn sie näher liegt; -1 ohne Zeile des Glieds
    function gliedZeile(B, A) {
        let i = -1, d = Infinity; // prettier-ignore
        for (let k = 0; B && k < B.x.length; k++) {
            const dk = Math.hypot(B.x[k], B.z[k]);
            if (B.A[k] === A && dk < d) [i, d] = [k, dk];
        }
        return i;
    }
    // (rein; A250, Koordinator 18.12.: „Ein Ort heißt: die Welt reist an das Glied, das die Ortswahl nannte, und die Pose steht
    // dort; sonst HALT, nie ein anderes Glied“) DIE POSE AM GLIED: `g` ist das gewählte Glied der Ortswahl (`laufWahl`.beste,
    // `knoten` = seine Enden im Netz — dieselbe Identität in jeder Welt desselben Gesetzes). Die Lage `entwurfLinieLage` steht
    // um seinen Ort (g.x, g.z) und nimmt nur den Lauf, der dieses Glied trägt; die Pose ist die Zeile dieses Glieds nächst dem
    // Ort, ihr Spiegel ist y, die Richtung stromab. Bis hier wählte der Rufer im Fenster neu (ohne Klima, ohne Abschnitt),
    // rastete auf 32 m und nahm den Lauf mit dem größten Einzugsgebiet und dessen mittlere Zeile: die Ortswahl nannte 27,1 m,
    // die Pose stand an 27,8 m eines anderen Glieds. o = { halb, m, fein, schritt, hoehe } wie entwurfLinieLage → { ort: { x,
    // y, z, tx, tz, breite, grund }, punkte, weit (m vom Ort der Wahl), glied } oder { fehlt } (der Rufer hält)
    function entwurfGliedPose(GK, L, g, o = {}) {
        const kn = g && Array.isArray(g.knoten) && g.knoten.length === 4 ? g.knoten : null;
        if (!kn || !Number.isFinite(g.x) || !Number.isFinite(g.z)) return { fehlt: "die Ortswahl nennt kein Glied (beste.knoten [ax, az, bx, bz], x, z)" }; // prettier-ignore
        const halb = o.halb || 64, warum = {}; // prettier-ignore
        const lage = entwurfLinieLage(GK, L, { x: g.x, z: g.z, halb, m: o.m || 2, fein: o.fein || 0.5, schritt: o.schritt || 8, warum, hoehe: o.hoehe, knoten: kn }); // prettier-ignore
        const B = lage && lage.bahn, i = B ? gliedZeile(B, lage.lauf.glied) : -1; // prettier-ignore
        if (i < 0) return { fehlt: `das Glied ${kn.map(Math.round).join("/")} der Ortswahl trägt im Fenster ±${halb} um ${g.x} ${g.z} keine Zeile der Welt (${JSON.stringify(warum)})` }; // prettier-ignore
        // die Nachbarn derselben Glied-Zeilen tragen die Richtung, stromab = fallender Spiegel
        const nb = (k) => (k >= 0 && k < B.x.length && B.A[k] === B.A[i] ? k : i);
        const j = nb(i + 1), k = nb(i - 1), ab = B.spiegel[j] <= B.spiegel[k] ? 1 : -1; // prettier-ignore
        const x = g.x + B.x[i], z = g.z + B.z[i], grund = typeof o.hoehe === "function" ? o.hoehe(x, z) : null; // prettier-ignore
        let punkte = 0;
        for (let q = 0; q < B.x.length; q++) if (B.A[q] === B.A[i]) punkte++;
        const ort = { x, y: B.spiegel[i], z, tx: ab * (B.x[j] - B.x[k]), tz: ab * (B.z[j] - B.z[k]), breite: B.breite[i], grund };
        return { ort, punkte, weit: Math.round(Math.hypot(B.x[i], B.z[i]) * 10) / 10, glied: { knoten: kn, A: B.A[i] } };
    }
    // (rein, O(1); A250) DER NERV DER POSE: die Pose steht am Glied der Wahl — ihr Einzugsgebiet ist das des Glieds (Akm2 auf
    // 0,01 km², `laufWahl`) und sie liegt höchstens eine Breite plus einen Schritt der Bahn vom Ort der Wahl. Mutante „größter
    // Lauf“ (die Lage ohne knoten, die mittlere Zeile) reißt ihn, sobald im Fenster ein größerer Lauf fließt
    function gliedPoseHaelt(P, g, schritt) {
        if (!P || P.fehlt || !g) return true;
        const imA = Math.abs(P.glied.A / 1e6 - g.Akm2) <= 0.006;
        return imA && P.weit <= (g.breite || 0) + (schritt || 8);
    }
    // Selbsttest (Laden, O(1)): zwei Glieder in einer Bahn — die Zeile des kleinen Glieds liegt der Mitte näher, gewählt ist die
    // des genannten; ohne Zeile -1; der Nerv feuert am fremden Einzugsgebiet und in 40 m Abstand, still an der eigenen Zeile
    {
        const B = { x: [-30, -10, 2, 12, 24], z: [0, 0, 1, 0, 0], A: [5e6, 5e6, 9e5, 9e5, 9e5] };
        const riss = [];
        if (gliedZeile(B, 5e6) !== 1) riss.push("Zeile des genannten Glieds nicht gewählt");
        if (gliedZeile(B, 7e6) !== -1) riss.push("ohne Zeile nicht -1");
        const g = { Akm2: 5, breite: 27 };
        if (!gliedPoseHaelt({ glied: { A: 5e6 }, weit: 10 }, g, 8)) riss.push("eigene Zeile feuert");
        if (gliedPoseHaelt({ glied: { A: 9e5 }, weit: 2 }, g, 8)) riss.push("fremdes Glied still");
        if (gliedPoseHaelt({ glied: { A: 5e6 }, weit: 40 }, g, 8)) riss.push("40 m daneben still");
        if (riss.length) throw new Error("samen-core.js: Selbsttest der Pose am Glied — " + riss.join(" · "));
    }
    // (rein, O(1); A250, Koordinator 18.12.: „der Rufer der Linie wartet am Reise-Ort auf das Wasser-Netz statt HALT laeufe 0“)
    // DER ORT STEHT FÜR DIE POSE: die Pose (`entwurfGliedPose`) ist eine Funktion der Lage, das Netz des Wassers ein Gedächtnis
    // ihres Erbguts (gelaende-core `netzNeu`: Schlüssel mit Form `|f` und Querschnitt `|q`) — die Lage ist erst die des Orts, wenn
    // sein Gesetz ganz steht: die Reise (netz-portal `_ortTausch`) setzt Form → Querschnitt → Boden unter `_reiseLauf`. Bis hier
    // fragte der Rufer, sobald das Gesetz den Ort nannte: das Netz trug Form und Querschnitt noch nicht, kein Lauf trug das Glied
    // der Wahl (reise 44 152: HALT „laeufe 0“ nach 41,8 s, der zweite Ruf traf). s = { amOrt, gelaende, wechsel, tausch, reise
    // (die fertigen Glieder der Reise oder null), formFehlt } → null (der Ort steht) oder der Name dessen, was fehlt
    function reiseOrtFehlt(s) {
        if (!s.amOrt) return "die Welt steht nicht am Ort";
        if (!s.gelaende) return "das Gesetz des Orts trägt kein Gelände";
        if (s.wechsel) return "der Welt-Wechsel läuft";
        if (s.tausch) return "ein Tausch läuft";
        if (s.reise != null) return `die Reise baut (fertig: ${s.reise || "kein Glied"})`;
        if (s.formFehlt) return "die Form des Orts ist nicht gerufen";
        return null;
    }
    // Selbsttest (Laden, O(1)): der stehende Ort → null; die laufende Reise, die fehlende Form, der fremde Ort halten beim Namen
    {
        const da = { amOrt: true, gelaende: true, wechsel: false, tausch: false, reise: null, formFehlt: false };
        const riss = [];
        if (reiseOrtFehlt(da) !== null) riss.push("der stehende Ort hält");
        if (!/Reise baut \(fertig: Form\)/.test(reiseOrtFehlt(Object.assign({}, da, { reise: "Form" })) || "")) riss.push("die laufende Reise steht"); // prettier-ignore
        if (!/Reise baut/.test(reiseOrtFehlt(Object.assign({}, da, { reise: "" })) || "")) riss.push("die Reise vor ihrem ersten Glied steht"); // prettier-ignore
        if (!/Form/.test(reiseOrtFehlt(Object.assign({}, da, { formFehlt: true })) || "")) riss.push("die fehlende Form steht");
        if (!/nicht am Ort/.test(reiseOrtFehlt(Object.assign({}, da, { amOrt: false })) || "")) riss.push("der fremde Ort steht");
        if (riss.length) throw new Error("samen-core.js: Selbsttest des stehenden Orts — " + riss.join(" · "));
    }
    // mit dem Bogen (`B` { seite, kap }): unter den Punkten, deren Anteil höchstens 0,1 unter dem besten liegt, der Scheitel des Bogens
    // zur Seite des Auges — sonst der Mitte nächste
    function laufAbschnitt(lf, gl, { frei, halb }, B) {
        const P = [];
        for (const g of lf.glieder) for (const p of g.bahn) P.push(p);
        const [x0, x1, z0, z1] = gl.bahn.reduce((r, p) => [Math.min(r[0], p.x), Math.max(r[1], p.x), Math.min(r[2], p.z), Math.max(r[3], p.z)], [Infinity, -Infinity, Infinity, -Infinity]); // prettier-ignore
        const F = P.map((p) => p.x >= x0 - halb && p.x <= x1 + halb && p.z >= z0 - halb && p.z <= z1 + halb && !!frei(p.x, p.z)); // prettier-ignore
        const mitte = gl.bahn.length >> 1;
        const an = gl.bahn.map((c) => {
            let [alle, ja] = [0, 0];
            P.forEach((p, i) => Math.abs(p.x - c.x) <= halb && Math.abs(p.z - c.z) <= halb && (alle++, F[i] && ja++));
            return alle ? ja / alle : 0;
        });
        const oben = Math.max(...an), band = B ? 0.1 : 1e-9; // prettier-ignore
        const wert = (k) => (B ? B.seite * B.kap[k] : -Math.abs(k - mitte));
        let k = -1;
        an.forEach((a, j) => a >= oben - band && (k < 0 || wert(j) > wert(k)) && (k = j));
        const c = gl.bahn[k], [x, z] = [Math.round(c.x), Math.round(c.z)]; // prettier-ignore
        return { x, z, ab: Math.round(Math.hypot(x, z)), frei: Math.round(an[k] * 1000) / 1000, k };
    }
    // (rein; A246) DIE KRÜMMUNG DER BAHN: je Punkt (x[k], z[k], stromab geordnet) die vorzeichenbehaftete Krümmung 1/m des Kreises
    // durch die Punkte eine Breite `h` davor und danach (Menger) — > 0 biegt nach links (+n), die Innenseite des Bogens ist dort
    // links; an den Enden 0. Band des Scheitels: Krümmungsradius 2–3 Breiten (Leopold & Wolman 1960, die meisten Bögen)
    function bahnKruemmung(x, z, h) {
        const n = x.length, s = new Float64Array(n), kap = new Float64Array(n); // prettier-ignore
        for (let k = 1; k < n; k++) s[k] = s[k - 1] + Math.hypot(x[k] - x[k - 1], z[k] - z[k - 1]);
        for (let k = 0, a = 0, b = 0; k < n; k++) {
            while (a + 1 < k && s[k] - s[a + 1] >= h) a++;
            while (b < n - 1 && (b <= k || s[b] - s[k] < h)) b++;
            if (a >= k || b <= k || s[k] - s[a] < h || s[b] - s[k] < h) continue;
            const ax = x[k] - x[a], az = z[k] - z[a], bx = x[b] - x[k], bz = z[b] - z[k]; // prettier-ignore
            const d = Math.hypot(ax, az) * Math.hypot(bx, bz) * Math.hypot(x[b] - x[a], z[b] - z[a]);
            if (d > 0) kap[k] = (2 * (ax * bz - az * bx)) / d;
        }
        return kap;
    }
    // (rein) DIE STELLE DER LINIE: trägt die Hydrosphäre an (x, z) einen Lauf, auf dem eine Zeile des Werks steht? → { rv (der
    // Lauf `flussAm` oder null), nein: null · "see" (kein Lauf, das Becken eines Sees) · "aue" · "flach" (ohne Tiefe) } — EIN
    // Urteil für die Zeilen von `entwurfLinieLage` und die freie Bahn der Wahl (`laufWahl` abschnitt)
    function entwurfLinieStelle(GK, L, x, z) {
        const rv = GK.flussAm(L, x, z);
        const nein = rv ? (rv.aue ? "aue" : !(rv.depth > 0) ? "flach" : null) : GK.seeBecken(L, x, z) ? "see" : null;
        return { rv, nein };
    }
    // (rein; aus wasser-hydro `_linieFenster`, A250) DAS FENSTER DER LINIE GLEITET AM LAUF (A246): die Mitte ist ein Punkt der
    // BAHN — je Glied der Läufe ums Auge (± 4·halb, über dem Meer) die Punkte bei s = j·Raster ab seinem Anfang (der Schlüssel
    // Lauf · Glied · j, an jedem Ort und nach jedem Sprung derselbe), der nächste zum Auge, dessen Mitte fließt und dessen
    // Fenster keinen Punkt einer Bahn im See trägt — DIESELBE Frei-Regel wie die freie Bahn der Wahl (`entwurfLinieStelle`).
    // Steht das Auge fern jeder freien Bahn: null. In Scheiben wie die Lage (`entwurfLinieLageSchritte`): ein Schritt je Urteil
    function* entwurfLinieFensterSchritte(GK, L, ax, az, halb, raster) {
        const sicht = 4 * halb;
        const glieder = new Map();
        for (const lf of yield* GK.flussLaeufeSchritte(L, ax - sicht - halb, az - sicht - halb, ax + sicht + halb, az + sicht + halb, 8))
            for (const gl of lf.glieder) {
                const q = `${lf.k}:${Math.round(gl.ax)}/${Math.round(gl.az)}`;
                if (gl.bb > L.waterLevel && gl.bahn && gl.bahn.length && !glieder.has(q)) glieder.set(q, gl);
            }
        yield;
        const kand = [];
        for (const [q, gl] of glieder) {
            const B = gl.bahn;
            for (let j = 0, i = 0; j * raster <= B[B.length - 1].s; j++) {
                while (i + 1 < B.length && Math.abs(B[i + 1].s - j * raster) <= Math.abs(B[i].s - j * raster)) i++;
                const d = Math.hypot(B[i].x - ax, B[i].z - az);
                if (d <= sicht) kand.push({ x: Math.round(B[i].x), z: Math.round(B[i].z), d, schluessel: `${q}#${j}` });
            }
        }
        kand.sort((a, b) => a.d - b.d || (a.schluessel < b.schluessel ? -1 : 1));
        yield;
        const urteil = new Map();
        const drin = (p, c) => Math.abs(p.x - c.x) <= halb && Math.abs(p.z - c.z) <= halb;
        for (const c of kand) {
            if (!urteil.has(c)) (urteil.set(c, entwurfLinieStelle(GK, L, c.x, c.z).nein), yield);
            if (urteil.get(c)) continue;
            let see = false;
            for (const gl of glieder.values())
                for (const p of gl.bahn) {
                    if (!drin(p, c)) continue;
                    if (!urteil.has(p)) (urteil.set(p, entwurfLinieStelle(GK, L, p.x, p.z).nein), yield);
                    if (urteil.get(p) === "see") {
                        see = true;
                        break;
                    }
                }
            if (!see) return c;
        }
        return null;
    }
    // der Lauf der Schritte am Stück — DERSELBE Generator (Werkbank, Selbsttest, node)
    function entwurfSchritteZiehen(it) {
        for (;;) {
            const r = it.next();
            if (r.done) return r.value;
        }
    }
    // DAS BUDGET DER SCHEIBEN (RAIL, Google 2015: ein Bild 16,7 ms bei 60 Hz, die Arbeit des Spiels darin ≈ 10 ms; v1.0 p95 ≤
    // 33 ms): je Bild zieht der Rufer Schritte bis `budget` ms, die längste Arbeit im Haupt-Faden je Bild bleibt ≤ `soll` —
    // der Nerv `linieScheibeHaelt` feuert, wenn EIN Schritt allein das Soll reißt (die Scheibe ist zu grob, nie das Budget)
    const LINIE_SCHEIBE = Object.freeze({ budget: 3, soll: 4, vergessen: 0.9 });
    function linieScheibeHaelt(ms) {
        return ms > LINIE_SCHEIBE.soll
            ? `ein Schritt der Lage/des Fensters ${ms.toFixed(1)} ms > Soll ${LINIE_SCHEIBE.soll} ms je Bild (RAIL 2015) · Täter samen-core entwurfLinieLageSchritte/entwurfLinieFensterSchritte` // prettier-ignore
            : null;
    }
    // EINE SCHEIBE eines Laufs im Bild: job { it, ms, scheibe } wird bis `bis` (ms der Uhr `uhr`) gezogen — der erste Schritt
    // immer (der Lauf kommt voran), jeder weitere nur, wenn die Schätzung des nächsten Schritts noch vor `bis` endet; so
    // bleibt das Bild ≤ budget, solange kein Schritt länger ist als die vor ihm. Die Schätzung ist der GLEITENDE Größte (je
    // Schritt × VERGESSEN): ein Ausreißer des Sammlers (8 ms an d5eb979b94) hielte als Größter für immer jedes Bild bei einem
    // Schritt — 6 263 Schritte zu 0,06 ms in 2 790 statt ≈ 130 Bildern; job.max ist der längste je gemessene (der Nerv liest ihn).
    // Fertig: job.fertig, job.wert
    function entwurfSchritteScheibe(job, bis, uhr) {
        for (let n = 0; ; n++) {
            const t0 = uhr();
            if (n && t0 + job.scheibe > bis) return job;
            const r = job.it.next();
            const d = uhr() - t0;
            job.ms += d;
            job.scheibe = Math.max(d, (job.scheibe || 0) * LINIE_SCHEIBE.vergessen);
            if (!(d <= job.max)) job.max = d;
            if (r.done) return ((job.fertig = true), (job.wert = r.value), job);
        }
    }
    // (rein; platz51) DIE POSE DER EINSTELLUNG AM ORT EINER ART: e { auge, ziel } · ort { x, y, z [, tx, tz, breite] } [· lauf aus
    // einstellungLauf] → { welt: { px, py, pz, lx, ly, lz }, ueber, unter, ueberSpiegel, D, gegenLauf }. MIT `lauf` (die Linie): Auge
    // UND Ziel gehen durch DIESELBE Abbildung Werk → Welt — Scheitel → Punkt der Bahn, Tangente → Lauf der Welt, quer im Wasser ∝
    // Breite (Ufer → Ufer), an Land Meter ab dem Ufer; das Auge über der Fläche der Welt (flaecheAuge), das Ziel über ihrem Spiegel
    function einstellungArtPose(e, ort, flaecheAuge, lauf) {
        const r3 = (x) => Math.round(Number(x) * 1000) / 1000;
        if (!e || !ort) return null;
        const [ax, ay, az] = e.auge.map(Number), [zx, zy, zz] = e.ziel.map(Number), y0 = Number(ort.y) || 0; // prettier-ignore
        const fA = Number.isFinite(flaecheAuge) ? flaecheAuge : y0;
        let welt, ueber = ay; // prettier-ignore
        const tl = Math.hypot(ort.tx || 0, ort.tz || 0);
        if (lauf && tl) {
            const t = [ort.tx / tl, ort.tz / tl], nl = [-t[1], t[0]], b2 = Number(ort.breite) > 0 ? ort.breite / 2 : null; // prettier-ignore
            const quer = (n) => { const u = n >= 0 ? lauf.ufer[0] : lauf.ufer[1]; return b2 == null || !(u > 0) ? n : Math.abs(n) <= u ? (n * b2) / u : Math.sign(n) * (Math.abs(n) - u + b2); }; // prettier-ignore
            const an = (sn) => [ort.x + sn[0] * t[0] + quer(sn[1]) * nl[0], ort.z + sn[0] * t[1] + quer(sn[1]) * nl[1]];
            const A = an(lauf.auge), Z = an(lauf.ziel);
            ueber = lauf.ueberBoden;
            welt = { px: r3(A[0]), py: r3(fA + lauf.ueberBoden), pz: r3(A[1]), lx: r3(Z[0]), ly: r3(y0 + lauf.ueberSpiegel), lz: r3(Z[1]) }; // prettier-ignore
        } else welt = { px: r3(ort.x + ax - zx), py: r3(fA + ay), pz: r3(ort.z + az - zz), lx: r3(ort.x), ly: r3(y0 + zy), lz: r3(ort.z) }; // prettier-ignore
        const vx = welt.lx - welt.px, vz = welt.lz - welt.pz, vl = Math.hypot(vx, vz); // prettier-ignore
        const gegenLauf = tl && vl ? Math.round((Math.acos(Math.max(-1, Math.min(1, (vx * ort.tx + vz * ort.tz) / (tl * vl)))) * 180) / Math.PI) : null; // prettier-ignore
        return { welt, ueber: r3(ueber), unter: r3(fA), ueberSpiegel: r3(welt.py - y0), D: r3(Math.hypot(zx - ax, zz - az)), gegenLauf }; // prettier-ignore
    }
    // (rein; platz51 A239) DER RAHMEN DES LAUFS DER EINSTELLUNG: KERN.ansicht „Einstellung“ nennt Scheitel und Tangente des Laufs im
    // Bild; die gepinnte EINSTELLUNG liegt starr darauf (Drehung und Versatz von Auge → Ziel). Ausgabe in Metern des Laufs (s längs
    // stromab, n quer, links +), die Ufer am Scheitel je Seite (trocken, sobald Boden > Spiegel + 0,02 m), Auge über Boden, Ziel über
    // Spiegel → { auge: [s, n], ziel: [s, n], ufer: [links, rechts], ueberBoden, ueberSpiegel, drehung, rest } | { fehlt }
    function einstellungLauf(K, e) {
        const r3 = (x) => Math.round(Number(x) * 1000) / 1000;
        if (!K || typeof K.ansicht !== "function" || typeof K.feld !== "function") return { fehlt: "das Gesetz der Seite nennt keine Ansicht ihres Laufs (KERN.ansicht, KERN.feld)" }; // prettier-ignore
        if (!e || !e.p || !e.auge || !e.ziel) return { fehlt: "die EINSTELLUNG trägt keine Ursachen (p) zum Lauf" };
        const A = K.ansicht(e.p, "Einstellung");
        if (!A || !A.scheitel || !A.tangente || !A.auge || !A.ziel) return { fehlt: "KERN.ansicht „Einstellung“ nennt Scheitel und Tangente nicht" }; // prettier-ignore
        const ang = (x, z) => Math.atan2(z, x), dc = [A.ziel[0] - A.auge[0], A.ziel[2] - A.auge[2]], dp = [e.ziel[0] - e.auge[0], e.ziel[2] - e.auge[2]]; // prettier-ignore
        const th = ang(dp[0], dp[1]) - ang(dc[0], dc[1]), co = Math.cos(th), si = Math.sin(th), rot = (x, z) => [co * x - si * z, si * x + co * z]; // prettier-ignore
        const t = rot(A.tangente[0], A.tangente[1]), nl = [-t[1], t[0]], cr = rot(A.scheitel[0] - A.auge[0], A.scheitel[1] - A.auge[2]), c = [e.auge[0] + cr[0], e.auge[2] + cr[1]]; // prettier-ignore
        const sn = (P) => { const x = P[0] - c[0], z = P[2] - c[1]; return [r3(x * t[0] + z * t[1]), r3(x * nl[0] + z * nl[1])]; }; // prettier-ignore
        const nc = [-A.tangente[1], A.tangente[0]];
        const ufer = (sg) => { for (let s = 0; s < 300; s += 0.1) { const f = K.feld(e.p, A.scheitel[0] + nc[0] * s * sg, A.scheitel[1] + nc[1] * s * sg); if (f.hoehe > f.wasser + 0.02) return r3(s); } return null; }; // prettier-ignore
        const fa = K.feld(e.p, A.auge[0], A.auge[2]), fz = K.feld(e.p, A.ziel[0], A.ziel[2]); // prettier-ignore
        return { auge: sn(e.auge), ziel: sn(e.ziel), ufer: [ufer(1), ufer(-1)], ueberBoden: r3(A.auge[1] - fa.hoehe), ueberSpiegel: r3(A.ziel[1] - fz.wasser), drehung: r3((th * 180) / Math.PI), rest: r3(Math.hypot(dp[0], dp[1]) - Math.hypot(dc[0], dc[1])) }; // prettier-ignore
    }
    // (rein) DIE TIEFE AM LAUF: der kleinste Abstand Spiegel − Grund (bilinear) über die Zeilen der Bahn — > 0 heißt, das Werk
    // zeichnet an jeder Zeile Wasser im Bett; NaN ohne Zeile. Mit `zaehle` (A231) die Zahl der Zeilen mit dem Spiegel auf oder
    // unter dem Grund — Soll 0 (OMEN vorher: jede Zeile 0,50–1,87 m unter dem Grund, fund 0d26225d6b)
    function entwurfLinieTiefe(lage, zaehle) {
        const { bahn: B, grund: G } = lage;
        // die kleinste Tiefe: NaN, sobald eine Zeile keinen Grund trägt (bis hier setzte die nächste Zahl die Lücke still zurück)
        let t = Infinity;
        let unter = 0;
        for (let k = 0; k < B.n; k++) {
            const u = Math.min(G.nx - 1.000001, Math.max(0, (B.x[k] - G.x0) / G.m));
            const v = Math.min(G.nz - 1.000001, Math.max(0, (B.z[k] - G.z0) / G.m));
            const i = Math.floor(u);
            const j = Math.floor(v);
            const a = i + j * G.nx;
            const [fu, fv] = [u - i, v - j];
            const y = (G.h[a] * (1 - fu) + G.h[a + 1] * fu) * (1 - fv) + (G.h[a + G.nx] * (1 - fu) + G.h[a + G.nx + 1] * fu) * fv; // prettier-ignore
            const d = B.spiegel[k] - y;
            if (t === t && !(d >= t)) t = d;
            if (!(d > 0)) unter++;
        }
        return zaehle ? unter : B.n ? t : NaN;
    }
    // (rein) DIE NAHT DER FENSTER (die Lehre des Vertrags): zwei Lagen desselben Laufs → der größte Abstand (m) zweier Zeilen an
    // derselben s (Welt-Koordinaten), NaN ohne gemeinsame Zeile; dazu, ob der Spiegel überall zwischen Bett und Krone liegt und
    // stromab nie steigt → { naht, zeilen, spiegelBruch }
    function entwurfLinieNaht(a, ox, oz, b, px, pz) {
        const zu = new Map();
        for (let i = 0; i < a.bahn.n; i++) zu.set(a.bahn.s[i].toFixed(6), i);
        let naht = 0;
        let zeilen = 0;
        for (let j = 0; j < b.bahn.n; j++) {
            const i = zu.get(b.bahn.s[j].toFixed(6));
            if (i === undefined) continue;
            zeilen++;
            // der Spiegel an seiner Ruhe (Spiegel − Hub, A246): der Hub ist der Pegel des Tags — zwei Fenster, die die Welt zu zwei
            // Zeiten baut, trugen an derselben Zeile den Pegel zweier Tage, der Nerv las die Uhr als Naht
            const ru = (l, q) => l.bahn.spiegel[q] - (l.bahn.hub ? l.bahn.hub[q] : 0);
            const d = [a.bahn.x[i] + ox - b.bahn.x[j] - px, a.bahn.z[i] + oz - b.bahn.z[j] - pz, ru(a, i) - ru(b, j), a.bahn.sohle[i] - b.bahn.sohle[j]]; // prettier-ignore
            naht = Math.max(naht, ...d.map(Math.abs));
        }
        let spiegelBruch = 0;
        for (const l of [a, b]) {
            const B = l.bahn;
            // die Form des Betts gilt am Ruhe-Spiegel (Spiegel − Hub des Pegels, A217): die Flut steht über der Krone, das Bett nie
            const ruhe = (i) => B.spiegel[i] - (B.hub ? B.hub[i] : 0);
            for (let i = 0; i < B.n; i++) {
                if (!(B.sohle[i] < ruhe(i) && ruhe(i) < B.krone[i])) spiegelBruch++;
                if (i > 0 && B.s[i] < B.s[i - 1] && ruhe(i) > ruhe(i - 1) + 1e-9) spiegelBruch++;
            }
        }
        return { naht: zeilen ? naht : NaN, zeilen, spiegelBruch };
    }
    // (rein) DER NERV DER LINIE (die Ratsche, wo die Welt die Lage SETZT): die neue Lage gegen die vorige des Werks — reißt die
    // Naht über 1 mm an derselben s oder liegt ein Spiegel außerhalb Bett…Krone oder steigt stromab, nennt er es; still sonst.
    // O(n) über die ≈ 20 Zeilen, die das Bild ohnehin rechnet (Vertrag ergaenzer.md: Naht ≤ 1 mm · Spiegel zwischen Sohle und
    // Bordvoll, fallend stromab) → null oder der Riss
    function entwurfLinieHaelt(alt, ox, oz, neu, px, pz) {
        const N = entwurfLinieNaht(alt || neu, alt ? ox : px, alt ? oz : pz, neu, px, pz);
        if (N.spiegelBruch) return `${N.spiegelBruch} Zeilen mit dem Spiegel außerhalb Bett…Krone oder steigend stromab (Soll 0)`;
        if (N.zeilen && N.naht > 1e-3) return `Naht der Fenster ${(N.naht * 1000).toFixed(1)} mm über ${N.zeilen} Zeilen (Soll ≤ 1 mm)`; // prettier-ignore
        // der Grund trägt am Lauf Wasser: Spiegel − Grund > 0 an jeder Zeile (A157 — sonst zeichnet das Werk dort Gras statt Wasser)
        const unter = neu.grund ? entwurfLinieTiefe(neu, true) : 0;
        if (unter) return `${unter} Zeilen mit dem Spiegel unter dem Grund, kleinste Tiefe ${entwurfLinieTiefe(neu).toFixed(3)} m (Soll 0 Zeilen, Tiefe > 0)`; // prettier-ignore
        // der Fall (A181): eine Kante nur über einem freien Fall, zwischen Sohle und Spiegel (Rouse 1936: 0,715 y), der Spiegel
        // fällt dort; ohne Fall NaN — sonst hängt die Seite einen Strahl an eine Zeile, die fließt
        const B = neu.bahn;
        if (B.fall) {
            let falsch = 0;
            const ab = B.n > 1 && B.s[B.n - 1] > B.s[0] ? -1 : 1;
            for (let q = 0; q < B.n; q++) {
                const k = B.kante[q];
                if (B.fall[q] === 2 ? !(k >= B.sohle[q] && k <= B.spiegel[q] && B.spiegel[q] > B.spiegel[q + ab]) : k === k) falsch++;
            }
            if (falsch) return `${falsch} Zeilen mit einer Kante ohne freien Fall oder außerhalb Sohle…Spiegel (Soll 0)`;
        }
        return null;
    }
    // (rein) WER IM FENSTER DAS WASSER ZEICHNET (A250: EIN Fluss, nie zwei übereinander, nie keiner): zeichnet das Werk der Seite
    // den Körper `wasser` (`da`, was der Lauf nach WELT.ZEICHNET sichtbar ließ, `entwurfLauf` teile.da), weicht das Wasser des Buchs
    // im Loch; sonst läuft es durch das Fenster auf dem Bett der Seite, und sein Spiegel steht dort über der Sohle (sonst kein
    // Wasser im Fenster) und höchstens am Spiegel der Linie oder der Krone (sonst flutet es über das Ufer der Seite). `spiegelBuch(k)`
    // der Spiegel des Buchs an der Zeile k (gelaende-core flussAm.surfaceY; gemessen Bogen −7483:2260: −18 … +1 mm gegen die Linie
    // an 14 von 14 Zeilen). O(n) über die ≈ 20 Zeilen der Bahn, je Bau einmal → { weicht, riss: null oder Text }
    function entwurfLinieWasser(da, bahn, spiegelBuch) {
        const weicht = da.includes("wasser");
        if (weicht) return { weicht, riss: null };
        let [ohne, unter, ueber] = [0, 0, 0];
        for (let k = 0; k < bahn.n; k++) {
            const y = spiegelBuch(k);
            if (!Number.isFinite(y)) ohne++;
            else if (!(y > bahn.sohle[k])) unter++;
            else if (y > Math.max(bahn.krone[k], bahn.spiegel[k]) + 1e-3) ueber++;
        }
        const riss = ohne + unter + ueber ? `das Wasser des Buchs läuft durch das Fenster: ${ohne} Zeilen ohne Lauf des Buchs, ${unter} mit dem Spiegel unter der Sohle der Seite, ${ueber} über ihrer Krone (Soll 0 von ${bahn.n})` : null; // prettier-ignore
        return { weicht, riss };
    }
    // Selbsttest (Laden, O(1)): ein Lauf aus zwei Gliedern längs einer Welle (Sohle 10 → 8 → 6, D = 2, f = 1/4), zwei Fenster mit
    // 50 m Überlappung tragen an derselben s dieselbe Zeile (Naht 0), der Spiegel liegt zwischen Bett und Krone und fällt stromab,
    // der Grund ist der Boden des Rufers; eine Linie lässt `feld` mit Grund (m = n, ohne Lücke)
    {
        const glied = (ax, bx, ba, bb) => {
            const bahn = [];
            for (let x = ax, s = 0, px = ax, pz = 0; x <= bx; x += 5) {
                const z = 3 * Math.sin(x / 20);
                s += Math.hypot(x - px, z - pz);
                [px, pz] = [x, z];
                bahn.push({ t: (x - ax) / (bx - ax), x, z, s });
            }
            return { ax, az: 0, bx, bz: 3 * Math.sin(bx / 20), ba, bb, A: 1e6, breite: 10, bahn };
        };
        const GK = {
            flussLaeufe: () => [{ k: 1, ende: "meer", glieder: [glied(0, 100, 10, 8), glied(100, 200, 8, 6)] }],
            talWeg: (L, x) => ({ weg: 300 - x }),
            flussAm: (L, x) => ({ depth: 2, surfaceY: 9.7 - x * 0.02, hub: 0.05, breite: 10 }),
            flussKanal: (L, x) => ({ P: 8 - x * 0.02, L: 11, k: 0.5 }),
            kanalQuer: (H, d, hw, D, sp) => (d <= hw ? sp - (1 - H.spiegelFreibord) * D : Infinity),
            kanalWeite: (H, hw) => hw,
            kanalBiegung: () => 0,
            flussQuer: () => ({}),
            querWert: () => 2,
            flussTiefe: (H, p) => Math.min(H.kanalTiefe, p.hVoll * p.quelle),
            seeBecken: () => null,
        };
        const L = { hydroGesetz: { spiegelFreibord: 0.25, kanalTiefe: 3, quellBett: 100, quellWeitung: 0.25, waterfallSlope: 0.4, waterfallMinDrop: 6 } }; // prettier-ignore
        const o = (x) => ({ x, z: 0, halb: 60, m: 4, schritt: 5, hoehe: (x, z) => x * 0.01 + z });
        // die Attrappen tragen ihre Läufe als Liste; der Kern zieht sie als Scheiben (gelaende-core flussLaeufeSchritte) — die
        // Lage dieses Tests gibt jeder Attrappe ihren Generator aus genau ihrer Liste
        const stufen = (G) => Object.assign({}, G, { flussLaeufeSchritte: function* (...a) { return G.flussLaeufe(...a); } }); // prettier-ignore
        const entwurfLinieLage = (G, L2, oo) => entwurfSchritteZiehen(entwurfLinieLageSchritte(stufen(G), L2, oo));
        const a = entwurfLinieLage(GK, L, o(100));
        const b = entwurfLinieLage(GK, L, o(130));
        const N = entwurfLinieNaht(a, 100, 0, b, 130, 0);
        const riss = [];
        if (!(N.zeilen >= 10) || !(N.naht <= 1e-3)) riss.push(`Naht ${N.naht} m über ${N.zeilen} Zeilen (Soll ≤ 1 mm)`);
        if (N.spiegelBruch) riss.push(`${N.spiegelBruch} Spiegel außerhalb Bett…Krone oder steigend`);
        if (Math.abs(a.grund.h[1] - (100 - 60 + 4) * 0.01 - -60) > 1e-4) riss.push(`Grund ${a.grund.h[1]} ≠ Boden des Rufers`);
        // DIE LAGE IN SCHEIBEN (A250): Schritt für Schritt gezogen ist sie byte-gleich mit dem Lauf am Stück, in mehr als einem
        // Zeilen-Schritt je Gitter; der Nerv der Scheibe feuert über dem Soll und schweigt darunter
        const it = entwurfLinieLageSchritte(stufen(GK), L, o(100));
        let schritte = 0;
        for (let r = it.next(); !r.done; r = it.next()) schritte++;
        const a2 = entwurfLinieLage(GK, L, o(100));
        if (!(schritte > a.grund.nx) || a2.grund.h.some((v, k) => v !== a.grund.h[k]) || a2.bahn.n !== a.bahn.n) riss.push(`Scheiben: ${schritte} Schritte, Lage nicht byte-gleich`); // prettier-ignore
        if (!linieScheibeHaelt(LINIE_SCHEIBE.soll + 1) || linieScheibeHaelt(LINIE_SCHEIBE.soll - 1)) riss.push("Nerv linieScheibeHaelt feuert nicht über dem Soll oder feuert darunter"); // prettier-ignore
        // DIE NAHT (A246): ein Boden mit Rippen von 1 m (die 4-m-Masche verliert sie) und ein trockenes Ufer 4 m breit — jeder
        // trockene Knoten des Ufers liegt unter dem Boden des Rufers, sein Nerv still
        const rippe = (x, z) => x * 0.01 + z + 0.5 * Math.abs(Math.sin(z * 3));
        const GN = Object.assign({}, GK, { kanalWeite: (H, hw) => hw + 4 });
        const n = entwurfLinieLage(GN, L, Object.assign(o(100), { fein: 1, hoehe: rippe }));
        let [ufer, ueber] = [0, 0];
        for (let k = 0; n && k < n.grund.h.length; k++) {
            const [x, z] = [n.grund.x0 + (k % n.grund.nx), n.grund.z0 + Math.floor(k / n.grund.nx)];
            let r = Infinity;
            for (let q = 0; q < n.bahn.n; q++) r = Math.min(r, Math.hypot(x - n.bahn.x[q], z - n.bahn.z[q]));
            if (n.grund.nass[k] || r > n.bahn.breite[0] / 2 + 1.5) continue;
            ufer++;
            if (!nahtHaelt(n.grund.h[k], rippe(100 + x, z), 0) || !n.grund.ufer[k]) ueber++; // der Nerv der Welt liest `ufer`
        }
        if (!(ufer > 0) || ueber) riss.push(`Naht: ${ueber} von ${ufer} trockenen Knoten des Ufers über dem Boden (Soll 0 von > 0)`); // prettier-ignore
        const T = entwurfTeile({ K: { bindung() {}, derive() {}, feld() {}, build() {}, zeichne() {}, bewege() {} }, W: { VORKOMMEN: { art: "linie" } } }); // prettier-ignore
        if (T.m !== T.n || T.fehlt.length || !T.gelassen.includes("feld")) riss.push(`Linie Teile ${T.n} von ${T.m}, fehlt ${T.fehlt}`);
        // der Nerv: still am Gesetz; Mutante: der Spiegel über der Krone → er feuert
        if (entwurfLinieHaelt(a, 100, 0, b, 130, 0)) riss.push("der Nerv feuert ohne Bruch");
        const m = { bahn: Object.assign({}, b.bahn, { spiegel: b.bahn.krone.map((k) => k + 0.1) }) };
        if (!entwurfLinieHaelt(a, 100, 0, m, 130, 0)) riss.push("der Nerv schweigt beim Spiegel über der Krone");
        // DAS WASSER IM FENSTER (A250): zeichnet die Seite kein `wasser`, läuft das des Buchs durch — sein Spiegel auf dem der Linie:
        // still; Mutante: der Spiegel des Buchs unter der Sohle (kein Wasser im Fenster) → er feuert; mit `wasser` weicht es
        const WB = b.bahn;
        const wDurch = entwurfLinieWasser(["bett"], WB, (k) => WB.spiegel[k]);
        const wTrocken = entwurfLinieWasser(["bett"], WB, (k) => WB.sohle[k] - 0.1);
        const wWeicht = entwurfLinieWasser(["wasser", "bett"], WB, () => NaN);
        if (wDurch.weicht || wDurch.riss || !wTrocken.riss || !wWeicht.weicht || wWeicht.riss) riss.push(`Wasser im Fenster: durch ${wDurch.riss}, trocken ${wTrocken.riss}, weicht ${wWeicht.weicht} (Soll still, feuert, weicht)`); // prettier-ignore
        // die Rinne: ein Boden über der Krone (das grobe Netz verlor das Bett) — mit der Fräse trägt der feine Grund (1 m) die
        // Tiefe 1,5 m, der Nerv schweigt; Mutante „Boden ohne Rinne“ (die Fräse fehlt) → Tiefe < 0, er feuert
        const hoch = Object.assign(o(100), { hoehe: () => 20, fein: 1 });
        const r = entwurfLinieLage(GK, L, hoch);
        const tr = entwurfLinieTiefe(r);
        if (r.grund.m !== 1 || r.grund.nx !== 121 || !(Math.abs(tr - 1.7) < 1e-3)) riss.push(`Rinne: Grund ${r.grund.m} m × ${r.grund.nx}, Tiefe ${tr} (Soll 1 m × 121, Spiegel der Hydrosphäre 9,7 − Rinne 8)`); // prettier-ignore
        if (entwurfLinieHaelt(r, 100, 0, r, 100, 0)) riss.push("der Nerv feuert über der Rinne");
        // A231: ohne Rinne der Hydrosphäre fräst die Bahn ihr Bett selbst (Ruhe 9,65 − 0,75 · 2 → Tiefe 1,55 m), der Nerv schweigt;
        // Mutante „Boden ohne Fräse“ (der Grund auf dem Boden 20) → jede Zeile unter dem Grund, er feuert
        const ohne = entwurfLinieLage(Object.assign({}, GK, { flussKanal: () => null }), L, hoch);
        const tO = entwurfLinieTiefe(ohne);
        if (entwurfLinieTiefe(ohne, true) || !(Math.abs(tO - 1.55) < 1e-3) || entwurfLinieHaelt(ohne, 100, 0, ohne, 100, 0)) riss.push(`ohne Rinne der Hydrosphäre: ${entwurfLinieTiefe(ohne, true)} Zeilen unter dem Grund, Tiefe ${tO} (Soll 0, 1,55 m)`); // prettier-ignore
        const roh = { bahn: ohne.bahn, grund: Object.assign({}, ohne.grund, { h: ohne.grund.h.map(() => 20) }) };
        if (entwurfLinieTiefe(roh, true) !== ohne.bahn.n ||!entwurfLinieHaelt(roh, 100, 0, roh, 100, 0)) riss.push("der Nerv schweigt beim Boden ohne Fräse"); // prettier-ignore
        // der Lauf, der Zeilen trägt: ein größerer Lauf (A 9 km²), an dem die Hydrosphäre nur Aue trägt, lässt dem kleineren
        // das Werk; trägt keiner eine Zeile, ist die Lage null und `warum` zählt die Aue
        const gross = Object.assign(glied(0, 200, 10, 6), { A: 9e6 });
        for (const p of gross.bahn) p.z += 40;
        const zwei = Object.assign({}, GK, {
            flussLaeufe: () => [{ k: 2, ende: "meer", glieder: [gross] }, GK.flussLaeufe()[0]],
            flussAm: (L, x, z) => (z > 30 ? { aue: true, depth: 0 } : GK.flussAm(L, x, z)),
        });
        const w = {};
        const kl = entwurfLinieLage(zwei, L, Object.assign(o(100), { warum: w }));
        if (!kl || kl.lauf.k !== 1 || !(kl.bahn.n > 10)) riss.push(`Wahl: Lauf ${kl && kl.lauf.k} mit ${kl && kl.bahn.n} Zeilen (Soll Lauf 1, der Zeilen trägt)`); // prettier-ignore
        const w0 = {};
        const leer = entwurfLinieLage(Object.assign({}, zwei, { flussAm: () => ({ aue: true }) }), L, Object.assign(o(100), { warum: w0 })); // prettier-ignore
        if (leer || w0.laeufe !== 2 || !(w0.aue > 20) || w0.aue !== w0.punkte) riss.push(`ohne Zeile: Lage ${!!leer}, warum ${JSON.stringify(w0)} (Soll null, 2 Läufe, alle Punkte Aue)`); // prettier-ignore
        // EIN NETZ (A181): trägt die Hydrosphäre am Lauf nichts (Rand ihrer Kachel), trägt das Netz die Zeilen — dieselben wie mit ihr
        const nul = entwurfLinieLage(Object.assign({}, GK, { flussAm: () => null }), L, o(100));
        if (!nul || nul.bahn.n !== a.bahn.n || nul.bahn.sohle.some((y, q) => y !== a.bahn.sohle[q])) riss.push(`ein Netz: ohne Hydrosphäre ${nul && nul.bahn.n} Zeilen (Soll ${a.bahn.n}, dieselbe Sohle)`); // prettier-ignore
        // EIN SPIEGEL (A217): die Zeile trägt Spiegel und Hub der Hydrosphäre (Hub 0,05 am Ort des Rufers), ohne sie keinen Hub;
        // Mutante „der Hub über die Krone“ (die Flut) bricht das Bett nicht — der Nerv schweigt
        if (a.bahn.hub.some((h) => h !== 0.05) || nul.bahn.hub.some((h) => h !== 0)) riss.push(`ein Spiegel: Hub ${a.bahn.hub[0]} / ohne Hydrosphäre ${nul.bahn.hub[0]} (Soll 0,05 / 0)`); // prettier-ignore
        const sp = entwurfLinieLage(Object.assign({}, GK, { flussAm: () => ({ depth: 2, surfaceY: 7.7, hub: 0.05, breite: 10 }) }), L, o(100)); // prettier-ignore
        if (!sp || sp.bahn.spiegel.some((y) => y !== 7.7)) riss.push(`ein Spiegel: die Zeile trägt ${sp && sp.bahn.spiegel[0]} (Soll 7,7 = Spiegel der Hydrosphäre)`); // prettier-ignore
        const flut = entwurfLinieLage(Object.assign({}, GK, { flussAm: (L, x, z) => ((v) => v && Object.assign({}, v, { hub: v.hub + 1.2, surfaceY: v.surfaceY + 1.2 }))(GK.flussAm(L, x, z)) }), L, o(100)); // prettier-ignore
        if (!flut || flut.bahn.spiegel.some((y, q) => !(y > flut.bahn.krone[q])) || entwurfLinieHaelt(flut, 100, 0, flut, 100, 0)) riss.push("die Flut: Spiegel über der Krone bricht den Nerv oder fehlt"); // prettier-ignore
        const seeL = entwurfLinieLage(Object.assign({}, GK, { flussAm: () => null, seeBecken: () => ({ w: 1 }) }), L, o(100));
        if (seeL) riss.push("ein Netz: der See trägt Zeilen des Laufs (Soll keine)");
        // A246 DIE s EINES ZUFLUSSES: (a) der Talweg rastet beide Enden am selben Knoten ein (weg konstant) — s fällt dennoch streng
        // über beide Glieder, die Naht bleibt ≤ 1 mm; (b) das Fenster endet am Rand nach Glied 0, die Kette über den Knoten trägt
        // dieselbe s wie der ganze Lauf
        const rast = Object.assign({}, GK, { talWeg: () => ({ weg: 500 }) });
        const ra = entwurfLinieLage(rast, L, o(100));
        const rb = entwurfLinieLage(rast, L, o(130));
        const NR = entwurfLinieNaht(ra, 100, 0, rb, 130, 0);
        if (ra.bahn.s.some((s, q) => q && !(s < ra.bahn.s[q - 1])) || !(NR.naht <= 1e-3)) riss.push(`Zufluss am eingerasteten Talweg: s fällt nicht streng oder Naht ${NR.naht} m (Soll ≤ 1 mm)`); // prettier-ignore
        const gk = (ax, bx, ba, bb) => Object.assign(glied(ax, bx, ba, bb), { az: 3 * Math.sin(ax / 20) });
        const ganz = { k: 1, ende: "meer", glieder: [gk(0, 100, 10, 8), gk(100, 200, 8, 6)] };
        const kette = Object.assign({}, GK, { flussLaeufe: (L, x0, z0, x1) => (x1 - x0 < 10 ? [ganz] : [{ k: 1, ende: "rand", glieder: [ganz.glieder[0]] }]) }); // prettier-ignore
        const kG = entwurfLinieLage(Object.assign({}, kette, { flussLaeufe: () => [ganz] }), L, o(60));
        const kR = entwurfLinieLage(kette, L, o(60));
        const sG = new Map(Array.from(kG.bahn.x, (x, q) => [x, kG.bahn.s[q]]));
        if (!kR || kR.bahn.x.some((x, q) => !(Math.abs(sG.get(x) - kR.bahn.s[q]) < 1e-6))) riss.push("Zufluss am Rand des Fensters: die Kette trägt nicht die s des ganzen Laufs"); // prettier-ignore
        // (c) DAS BETT FÄLLT TROCKEN: beim Niedrigwasser (Hub −(1−f)·kanalTiefe = −2,25) trägt die Zeile mit D 2 keinen Spiegel über
        // ihrer Sohle — sie fällt aus dem Werk, `warum` zählt sie, keine Zeile liegt unter dem Grund
        const wT = {};
        const tro = entwurfLinieLage(Object.assign({}, GK, { flussAm: (L, x, z) => Object.assign(GK.flussAm(L, x, z), x < 100 ? { hub: -2.25 } : {}) }), L, Object.assign(o(100), { warum: wT })); // prettier-ignore
        if (!tro || tro.bahn.x.some((x) => x + 100 < 100) || !(wT.trocken > 0) || entwurfLinieTiefe(tro, true)) riss.push(`trockenes Bett: ${tro && tro.bahn.n} Zeilen ab x ${tro && Math.min(...tro.bahn.x)}, trocken ${wT.trocken}, unter ${tro && entwurfLinieTiefe(tro, true)} (Soll nur x ≥ 100, trocken > 0, 0 unter dem Grund)`); // prettier-ignore
        // (d) DER ABSCHNITT FREIER BAHN: die Mitte des Glieds (x 100) liegt im See bis x 120 — die Wahl rückt an x 160 (Anteil 1)
        const gW = glied(0, 200, 10, 8);
        const ohneA = laufWahl([{ glieder: [gW] }], 0, 10, 5);
        const mitA = laufWahl([{ glieder: [gW] }], 0, 10, 5, { frei: (x) => x >= 120, halb: 40 });
        if (ohneA.beste.x !== 100 || mitA.beste.x !== 160 || mitA.beste.frei !== 1) riss.push(`Abschnitt: ohne ${ohneA.beste.x}, mit ${mitA.beste.x} frei ${mitA.beste.frei} (Soll 100, 160 frei 1)`); // prettier-ignore
        // (d2) DIE URSACHEN (A250): zwei Glieder gleicher Breite, das nähere fällt 0,01, das fernere 0,001 — die Breite allein wählt
        // das nähere, die Ursachen der Seite (S 0,001, Korn ∝ S) das fernere; der Nerv steht still, die Mutante „nur Gefälle“
        // (ein Bach außer Band gewählt, während die Liste ein Glied im Band trägt) feuert
        const gF = glied(300, 500, 10.2, 10);
        const nurB = laufWahl([{ glieder: [gW, gF] }], 0, 10, 5);
        const mitU = laufWahl([{ glieder: [gW, gF] }], 0, laufUrsachen({ p: { S: 0.001, D50: 0.01 } }, { ufer: [4, 6] }, (g, S) => S * 10), 5); // prettier-ignore
        const nurS = { beste: Object.assign({}, mitU.beste, { zuSeite: 0.127 }), liste: mitU.liste };
        const steil = mitU.liste.find((e) => e.x === 100);
        if (nurB.beste.x !== 100 || mitU.beste.x !== 400 || !(mitU.beste.guete > 0.9) || !laufBreiteImBand(mitU) || laufBreiteImBand(nurS)) riss.push(`Ursachen: Breite ${nurB.beste.x}, Ursachen ${mitU.beste.x} Güte ${mitU.beste.guete} (Soll 100, 400 > 0,9, Nerv der Breite still, „nur Gefälle“ feuert)`); // prettier-ignore
        if (!laufUrsacheHaelt(mitU.beste) || !steil || laufUrsacheHaelt(steil)) riss.push(`Gefälle: gewählt ${mitU.beste.je && mitU.beste.je.S}, „steil“ ${steil && steil.je && steil.je.S} (Soll Nerv der Ursache still, „steil“ feuert)`); // prettier-ignore
        // (d3) DER ORT AUS DEN URSACHEN: Ort A trägt nur das steile Glied (0,01), Ort B nur das flache (0,001) — die Seite fällt
        // 0,001, der Kern wählt B und baut jede Welt höchstens einmal; die Mutante „ohne Bild“ (EINSTELLUNG ohne p) wählt A, den ersten,
        // und lädt B nie (A genügt dem Anspruch)
        const gebaut = [], ortW = (n, gl) => ({ b: n, l: 0, welt: () => (gebaut.push(n), { L: { waterLevel: 0, gl }, landung: { x: 0, z: 0 } }) }); // prettier-ignore
        const GKo = { flussLaeufe: (L) => [{ glieder: [L.gl] }], kornBett: (L, A, s) => s * 1e4 };
        const lfO = { ufer: [4, 6], auge: [0, 0] }, orteO = [ortW("A", gW), ortW("B", gF)]; // prettier-ignore
        const oU = entwurfOrtAusUrsachen(GKo, { p: { S: 0.001, D50: 0.01 } }, lfO, orteO);
        const oM = entwurfOrtAusUrsachen(GKo, {}, lfO, orteO);
        if (!oU.ort || oU.ort.b !== "B" || !laufUrsacheHaelt(oU.wahl.beste) || gebaut.join("") !== "ABA" || !oM.ort || oM.ort.b !== "A") riss.push(`Ort aus den Ursachen: ${oU.ort && oU.ort.b}, „ohne Bild“ ${oM.ort && oM.ort.b}, gebaut ${gebaut.join("")} (Soll B, A, ABA)`); // prettier-ignore
        // (d4) DAS KLIMA IM WERT: T (Tundra, 1,25 °C) und K (7,5 °C) tragen dasselbe Glied, die Seite steht bei 7 °C / 550 mm — der Kern
        // wählt K und der Nerv des Klimas schweigt; die Mutante „Tundra zuerst“ (T an der Spitze) reißt ihn
        const kOrt = (n, t) => Object.assign(ortW(n, gF), { klima: { tJahrC: [t, 7], niederschlagMm: [600, 550] } });
        const oK = entwurfOrtAusUrsachen(GKo, { p: { S: 0.001, D50: 0.01 } }, lfO, [kOrt("T", 1.25), kOrt("K", 7.5)]);
        // die Mutante trägt den Ort, den die Schranke nie lud, aus seinem eigenen Ruf (die Wahl lädt nur nach Bedarf)
        const tz = { je: [entwurfOrtAusUrsachen(GKo, { p: { S: 0.001, D50: 0.01 } }, lfO, [kOrt("T", 1.25)]).je[0], oK.je[0]] };
        if (!oK.ort || oK.ort.b !== "K" || !laufKlimaHaelt(oK) || laufKlimaHaelt(tz)) riss.push(`Klima im Wert: ${oK.ort && oK.ort.b}, Nerv ${laufKlimaHaelt(oK)}, „Tundra zuerst“ ${laufKlimaHaelt(tz)} (Soll K, still, feuert)`); // prettier-ignore
        // (d5) DIE SCHWÄCHSTE URSACHE: W trägt Temperatur und Niederschlag der Seite, aber Abfluss 0 ÷ 328,5 (die Wüste), F Abfluss
        // 82 ÷ 328,5 — der Kern wählt F, je Ursache steht ist ÷ soll, der Nerv schweigt; die Mutante „alter Wert“ (W zuerst) reißt ihn
        const sOrt = (n, sp) => Object.assign(ortW(n, gF), { klima: { tJahrC: [7, 7], niederschlagMm: [550, 550], spendeMm: [sp, 328.5] } }); // prettier-ignore
        const oS = entwurfOrtAusUrsachen(GKo, { p: { S: 0.001, D50: 0.01 } }, lfO, [sOrt("W", 0), sOrt("F", 82)]);
        const aw = { je: [entwurfOrtAusUrsachen(GKo, { p: { S: 0.001, D50: 0.01 } }, lfO, [sOrt("W", 0)]).je[0], oS.je[0]] };
        // F trägt Abfluss 82 ÷ 328,5 = Güte 0,25 < 0,5: die Wahl HÄLT mit dem Namen der Ursache statt F zu wählen; mit 300 wählt sie F
        if (oS.ort || !/F\/0 .*spendeMm 82 ÷ 329, Güte 0\.25 unter 0\.5/.test(oS.halt || "") || oS.je[0].b !== "F" || !oS.je[0].ursachen.spendeMm || oS.je[0].schwach[0] !== "spendeMm" || !laufSchwachHaelt(oS) || laufSchwachHaelt(aw)) riss.push(`Schwächste Ursache: ${oS.ort && oS.ort.b}, halt ${oS.halt}, ${JSON.stringify(oS.je[0] && oS.je[0].schwach)}, Nerv ${laufSchwachHaelt(oS)}, „alter Wert“ ${laufSchwachHaelt(aw)} (Soll hält an F spendeMm, still, feuert)`); // prettier-ignore
        const oF = entwurfOrtAusUrsachen(GKo, { p: { S: 0.001, D50: 0.01 } }, lfO, [sOrt("W", 0), sOrt("F", 300)]);
        if (!oF.ort || oF.ort.b !== "F" || oF.halt) riss.push(`Abfluss 300 ÷ 328,5: ${oF.ort && oF.ort.b}, halt ${oF.halt} (Soll F gewählt)`);
        // die Schranke: W (Abfluss 0, Schranke 0,001) wird nach F nie geladen — eine Welt statt zwei
        if (oS.geladen !== 1 || oS.orte !== 2) riss.push(`Schranke: geladen ${oS.geladen} von ${oS.orte} (Soll 1 von 2)`);
        // (d6) DER BEWUCHS DER WELT: K (Wuchs 0, die Kiesebene) steht vorn mit dem besseren Klima, G (Wuchs 1) trägt den Galerie-Wald —
        // die Wahl liest phyto forestAuwald am Ufer und wählt G; K allein hält mit „Bewuchs 0“; ohne phyto wirft sie (KERN-PFLICHT)
        const PHs = (typeof globalThis !== "undefined" && globalThis.__phytoCore && globalThis.__phytoCore.forestAuwald ? globalThis.__phytoCore : null) || { forestAuwald: (w, d) => Math.max(w, d) }; // prettier-ignore
        const wOrt = (n, w, t) => Object.assign(ortW(n, gF), { klima: { tJahrC: [t, 7] }, welt: () => ({ L: { waterLevel: 0, gl: gF, ort: { wuchs: { wald: w, decke: w } } }, landung: { x: 0, z: 0 } }) }); // prettier-ignore
        const eV = { p: { S: 0.001, D50: 0.01, veg: 0.75 } }, oB = entwurfOrtAusUrsachen(GKo, eV, lfO, [wOrt("K", 0, 7), wOrt("G", 1, 6)], { phyto: PHs }); // prettier-ignore
        const oK0 = entwurfOrtAusUrsachen(GKo, eV, lfO, [wOrt("K", 0, 7)], { phyto: PHs });
        let ohnePh = "still";
        try { entwurfOrtAusUrsachen(GKo, eV, lfO, [wOrt("K", 0, 7)], { phyto: { forestAuwald: null } }); } catch (x) { ohnePh = String(x.message); } // prettier-ignore
        if (!oB.ort || oB.ort.b !== "G" || !oB.je[0].ursachen.Bewuchs || oK0.ort || !/K\/0 .*Bewuchs 0 ÷ 0\.75/.test(oK0.halt || "") || !/KERN-PFLICHT/.test(ohnePh)) riss.push(`Bewuchs der Welt: ${oB.ort && oB.ort.b}, K allein ${oK0.halt}, ohne phyto ${ohnePh} (Soll G, hält an K Bewuchs 0, wirft)`); // prettier-ignore
        // (e) eine Zeile ohne Grund ist eine Lücke, nie eine Tiefe: die kleinste Tiefe ist NaN
        const lu = { bahn: { n: 2, x: [0, 1], z: [0, 0], spiegel: [NaN, 5] }, grund: { x0: 0, z0: 0, m: 1, nx: 3, nz: 3, h: new Float32Array(9) } }; // prettier-ignore
        if (entwurfLinieTiefe(lu) === entwurfLinieTiefe(lu) ) riss.push(`Tiefe über eine Lücke ${entwurfLinieTiefe(lu)} (Soll NaN)`);
        // der Fall: 0,02 fließt (0) · 0,3 stürzt (1) · 1,0 über 20 m fällt frei (2, Kante 0,715 y über der Sohle) · 0,5 über 5 m
        // Fallhöhe bleibt unter waterfallMinDrop 6 m (1)
        const prof = { x: [0, 10, 20, 30, 40, 50, 60, 70], z: [0, 0, 0, 0, 0, 0, 0, 0], spiegel: [30, 29.8, 26.8, 16.8, 6.8, 6.6, 1.6, 1.4] }; // prettier-ignore
        prof.sohle = prof.spiegel.map((y) => y - 1);
        prof.s = prof.x.map((x) => 70 - x);
        const FA = entwurfLinieFall(prof, L.hydroGesetz);
        const um = (a) => a.slice().reverse();
        const FU = entwurfLinieFall({ s: um(prof.s), x: um(prof.x), z: prof.z, spiegel: um(prof.spiegel), sohle: um(prof.sohle) }, L.hydroGesetz); // prettier-ignore
        if (FU.fall.join("") !== "00102210") riss.push(`Fall stromauf gereiht ${FU.fall.join("")} (Soll 00102210)`);
        if (FA.fall.join("") !== "01220100" || Math.abs(FA.kante[2] - (26.8 - 1 + 0.715)) > 1e-9 || FA.kante.filter((k) => k === k).length !== 2) riss.push(`Fall ${FA.fall.join("")} Kante ${FA.kante[2]} (Soll 01220100, 26,515)`); // prettier-ignore
        if (a.bahn.fall.some((v) => v !== 0)) riss.push("der flache Lauf (S 0,02) fällt");
        // der Nerv des Falls: still am Gesetz; Mutante „Kante über dem Spiegel“ → er feuert
        const fl = { n: 8, ...prof, krone: prof.spiegel.map((y) => y + 0.5), fall: FA.fall, kante: FA.kante }; // prettier-ignore
        if (entwurfLinieHaelt(null, 0, 0, { bahn: fl }, 0, 0)) riss.push("der Nerv des Falls feuert ohne Bruch");
        if (!entwurfLinieHaelt(null, 0, 0, { bahn: { ...fl, kante: FA.kante.map((k) => k + 5) } }, 0, 0)) riss.push("der Nerv des Falls schweigt bei der Kante über dem Spiegel"); // prettier-ignore
        if (riss.length) throw new Error("samen-core.js: Selbsttest der Lage einer Linie — " + riss.join(" · "));
    }
    // (rein) DER NERV DER FLÄCHE: die Dreiecke ALLER Flächen-Werke am Schirm (das Budget des Bilds) gegen ein Viertel des Profi-Bands —
    // Rezept moos-b §4: 7,8 M Dreiecke → 46 ms (5,9 ms je M, Radeon); ein Viertel von p95 33 ms = 8,25 ms → 1,4 M. O(1) auf der
    // Zahl, die der Rufer beim Einbau ohnehin zählt → null (hält) oder der Satz des Bruchs
    const FLAECHE_DREIECKE_MAX = (0.25 * 33) / (46 / 7.8);
    function entwurfFlaecheHaelt(dreieckeM) {
        if (!(dreieckeM >= 0)) return `das Werk zählt ${dreieckeM} Dreiecke (keine Zahl)`;
        return dreieckeM <= FLAECHE_DREIECKE_MAX ? null : `das Werk trägt ${dreieckeM.toFixed(2)} M Dreiecke, Schwelle ${FLAECHE_DREIECKE_MAX.toFixed(2)} M (ein Viertel von p95 33 ms bei 5,9 ms je M, Rezept moos-b §4)`; // prettier-ignore
    }
    // Selbsttest (Laden, O(1)): 0,13 M (Nähe 0,1) schweigt, 2,0 M und ein Werk ohne Zahl feuern; die Fläche ist ein Rufer der Welt
    if (entwurfFlaecheHaelt(0.13) || !entwurfFlaecheHaelt(2) || !entwurfFlaecheHaelt(NaN) || !ENTWURF_RUFT.flaeche)
        throw new Error("samen-core.js: Selbsttest des Nervs der Fläche (entwurfFlaecheHaelt oder ENTWURF_RUFT.flaeche)");
    // (rein) DIE TIEFE DER NAHT: welche Teile des Vertrags der Entwurf trägt (m) und welche die Welt ruft (n) — gerufen ist ein
    // Teil, wenn eine Art seines VORKOMMENS ihn nennt UND die Welt für diese Art einen Rufer hat (`rufer` = Liste der Arten mit
    // Rufer im Stamm); jeder getragene, nicht gerufene Teil steht beim Namen in `fehlt`, jeder Teil, den eine Art der Seite verlangt
    // und die Seite nicht trägt, in `ohne` (der Vertrag ist ein Soll an die Seite, nicht nur ein Angebot)
    function entwurfTeile(E, rufer) {
        const K = (E && E.K) || {};
        const W = (E && E.W) || {};
        const hat = (n) => typeof K[n] === "function" || typeof W[n] === "function";
        const alle = [];
        for (const a in ENTWURF_RUFT) for (const n of ENTWURF_RUFT[a]) if (!alle.includes(n) && hat(n)) alle.push(n);
        const arten = entwurfVorkommen(W).map((v) => v.art);
        const gerufen = [];
        for (const a of arten) if ((rufer || Object.keys(ENTWURF_RUFT)).includes(a)) for (const n of ENTWURF_RUFT[a] || []) if (hat(n) && !gerufen.includes(n)) gerufen.push(n); // prettier-ignore
        const ohne = [];
        for (const a of arten) for (const n of ENTWURF_RUFT[a] || []) if (!hat(n) && !ohne.includes(n)) ohne.push(n);
        // ein Teil, den eine Art der Seite mit Grund lässt (ENTWURF_LAESST), ist keine Lücke der Naht
        const gelassen = alle.filter((n) => !gerufen.includes(n) && arten.some((a) => ENTWURF_LAESST[a] && ENTWURF_LAESST[a][n])); // prettier-ignore
        const fehlt = alle.filter((n) => !gerufen.includes(n) && !gelassen.includes(n));
        return { m: alle.length - gelassen.length, n: gerufen.length, gerufen, fehlt, ohne, gelassen, arten };
    }
    // (rein) DER NERV DER UMWELT: die Welt reicht dem Werk eine Zeile je Größe (Licht, Auge, Uhr); eine nicht endliche Zahl in
    // ihr trägt das Werk als NaN durch jeden Strahl — das ganze Ereignis schwarz oder weiß (IEEE 754: NaN steckt jede Rechnung an).
    // O(n) über die 128 Zahlen, die der Takt ohnehin schreibt; → der Index der ersten nicht endlichen Zahl, sonst -1
    function entwurfUmweltHaelt(Edat) {
        if (!Edat) return -1;
        for (let i = 0; i < Edat.length; i++) if (!Number.isFinite(Edat[i])) return i;
        return -1;
    }
    // DER EINE EINBAU EINES WERKS (A159, 16.12.: die Welt rief build/zeichne/bewege mit Auge, Lage, Umwelt des Blocks und Tiefe,
    // das Skelett-Studio rief `zeichne(build(p, naehe))` ohne all das — ein Entwurf bestand beim Ergänzer und brach in der Welt,
    // 21 Änderungen an drei Seiten folgten). Beide sind nur FÜTTERER: F = { THREE, tsl, tiefe, tiefeBei, ort: {x,y,z}, auge: Kamera,
    // pix, breite, hoehe, sonne: [x,y,z], licht (E0 des Bilds / E0 heute), e0 (E0 heute), szene } — kein Wort aus Stamm oder Studio.
    // Der Vertrag (artifacts/meister-1512/ergaenzer.md „Was die Welt reicht“): T = { THREE, tsl, umwelt: { E, tiefe, tiefeBei, invP,
    // invV }, cache }, das Werk im Raum seines Ankers (positionWorld und Blick relativ zum Ort), ZEICHNET wählt die Körper.
    // (rein) DIE ARGUMENTE VON build aus dem Fütterer — dieselben im Werker (eine Art, die abseits baut) und im Einbau: die Nähe
    // (F.naehe, sonst das Auge relativ zum Ort mit dem Winkel je Bildpunkt), der Blick relativ zum Ort, die Lage der Welt (F.lage)
    // DIE SCHNITTANSICHT (F.schnitt = ±1: die Seite x des Werks, die offen ist; Schöpfer 16.12.: „wieso wurde sie nicht integriert“):
    // der Entwurf trägt sie fertig, der Einbau reichte den Schalter nie — er geht als naehe.schnitt (±1) und auge.schnitt ({ n, d }, der
    // Halbraum dot(n, P) > d ist weg) in den Bau, als opt.schnitt in bewege; das Werk steht dann mit ALLEN Teilen, auch seinem Boden
    // → { auge, lage }: das EINE Auge (entwurfRuf) relativ zum Ort; F.naehe (die Linie: die Nähe des Laufs) geht als auge.naehe mit
    function entwurfWerkBauArgs(F) {
        const o = F.ort, c = F.auge.position, cam = F.auge; // prettier-ignore
        const d = cam.matrixWorld ? cam.matrixWorld.elements : null;
        const dir = d ? [-d[8], -d[9], -d[10]] : [0, 0, -1];
        // pix: Winkel je Bildpunkt [rad], F.pix: Bildpunkte je rad
        const auge = { cx: c.x - o.x, cy: c.y - o.y, cz: c.z - o.z, pix: 1 / F.pix, dir, fov: cam.fov, px: F.hoehe, aspekt: F.breite / (F.hoehe || 1), frei: true }; // prettier-ignore
        if (F.naehe != null) auge.naehe = F.naehe;
        if (F.schnitt) {
            if (F.naehe != null && typeof F.naehe === "object") F.naehe.schnitt = F.schnitt;
            auge.schnitt = { n: [F.schnitt, 0, 0], d: 0 };
        }
        return { auge, lage: F.lage || null };
    }
    // DER EINE RUF EINES ENTWURFS (A238, Koordinator 17.12.: „die Welt ruft build in EINER Form, nicht in drei“). Das Blatt des
    // Entwerfers (artifacts/meister-0812/freier-entwurf.md Z. 25) verspricht `build(p, auge, nurWerk, lage)`; die Welt rief in drei
    // Formen (Ereignis/Linie `build(p, naehe, nurWerk, auge, lage)`, Fläche `build(p, Zahl, true, { pos, …, budget })`, Himmel
    // `build(p, [x, y, z], true)`). Jeder Rufer der Welt, des Werkers und des Einbaus ruft nur `entwurfRuf(K).build(p, auge, lage,
    // nurWerk)` mit dem EINEN Auge { cx, cy, cz, pix, dir, fov, px, aspekt } in Metern des Werks (dazu frei, budget, schnitt { n, d },
    // wo der Rufer sie hat). Die Form der Seite steht in der Parameterliste von build, gelesen EINMAL je Kern (Gedächtnis am Objekt):
    // zweites Argument `auge` = die Form des Blatts (bodenhaut, wolken-b, felswand-b), `naehe` = die Altform; reicht WELT.KERN.build nur
    // weiter (`(p, ...a)`), gilt die Form des Kern-Blocks dahinter. Eine andere Form bricht laut mit ihrer Parameterliste — nie ein Ersatz.
    // Selbstständig (kein Name der Datei; die zwei Gedächtnisse liegen am globalThis des Fadens): der Werker trägt die Funktion als Text (entwurfWerkerQuelle)
    function entwurfRuf(K) {
        const RUF = globalThis.__entwurfRuf || (globalThis.__entwurfRuf = new WeakMap()), ROH = globalThis.__entwurfKernRoh; // prettier-ignore
        const da = RUF.get(K);
        if (da) return da;
        // die Namen der Parameter einer Funktion: die Liste zwischen der ersten Klammer und ihrer Partnerin, auf oberster Ebene geteilt
        const namen = (f) => {
            const s = String(f);
            const kurz = /^\s*(?:async\s+)?([A-Za-z_$][\w$]*)\s*=>/.exec(s);
            if (kurz) return [kurz[1]];
            const a = s.indexOf("(");
            if (a < 0) return null;
            const teile = [];
            let tiefe = 0, von = a + 1; // prettier-ignore
            for (let i = a; i < s.length; i++) {
                const c = s[i];
                if (c === '"' || c === "'" || c === "`") {
                    for (i++; i < s.length && s[i] !== c; i++) if (s[i] === "\\") i++;
                } else if (c === "("|| c === "[" || c === "{") tiefe++;
                else if (c === ")" || c === "]" || c === "}") {
                    if (--tiefe === 0) {
                        teile.push(s.slice(von, i));
                        break;
                    }
                } else if (c === "," && tiefe === 1) teile.push(s.slice(von, i)), (von = i + 1);
            }
            return teile.map((t) => ((/^\s*(\.\.\.)?\s*([A-Za-z_$][\w$]*)/.exec(t) || [])[0] || t).replace(/\s+/g, "")).filter((t) => t); // prettier-ignore
        };
        const formVon = (k, tiefe) => {
            const n = k && typeof k.build === "function" ? namen(k.build) : null;
            if (!n) return { fehlt: k && typeof k.build === "function" ? "build(?)" : "kein build" };
            if (n[1] === "auge") return { blatt: true };
            if (n[1] === "naehe") return { blatt: false };
            const roh = ROH && ROH.get(k);
            if (tiefe === 0 && n[1] && n[1].startsWith("...") && roh) return formVon(roh, 1);
            return { fehlt: "build(" + n.join(", ") + ")" };
        };
        const F = formVon(K, 0);
        const R = {
            form: F.fehlt ? null : F.blatt ? "blatt" : "alt",
            build(p, auge, lage, nurWerk) {
                if (F.fehlt) throw new Error("entwurfRuf: die Seite ruft " + F.fehlt + " — zweites Argument weder auge (Blatt) noch naehe (Altform) · Vertrag freier-entwurf.md Z. 25"); // prettier-ignore
                if (!auge || typeof auge !== "object" || !Number.isFinite(auge.cx)) throw new Error("entwurfRuf: das Auge ist kein { cx, cy, cz, … } (" + JSON.stringify(auge) + ")"); // prettier-ignore
                const L = lage == null ? undefined : lage;
                if (F.blatt) {
                    const { naehe, ...A } = auge; // eslint-disable-line no-unused-vars
                    return K.build(p, A, nurWerk, L);
                }
                // DIE ALTFORM, EINMAL übersetzt in ihre fünf Argumente (fluss, moos-b, vulkanausbruch-b, felswand, zerfall auf der Linie):
                // naehe = auge.naehe, wo der Rufer die Nähe seiner Art reicht (Fläche: belagNaehe, eine Zahl · Himmel: [x, Höhe, z] · Linie:
                // die Nähe des Laufs), sonst { cx, cy, cz, pix, schnitt ±1 }; das Auge der Altform { pos, dir, fov, px, aspekt, frei, budget,
                // schnitt { n, d } } nur, wenn der Rufer einen Blick reicht (auge.dir) — der Himmel reichte keinen
                const { cx, cy, cz, pix, naehe, ...rest } = auge;
                const n = naehe !== undefined ? naehe : { cx, cy, cz, pix };
                if (naehe === undefined && auge.schnitt) n.schnitt = auge.schnitt.n[0];
                return K.build(p, n, nurWerk, auge.dir ? Object.assign(rest, { pos: [cx, cy, cz] }) : undefined, L);
            },
        };
        RUF.set(K, R);
        return R;
    }
    // (rein) LEUCHTET EIN STOFF IN DER EINHEIT DER SEITE? Ein Stoff ohne Licht-Modell und der Grundstoff: three setzt auch am
    // MeshBasicNodeMaterial `lights = true` (sein BasicLightingModel nimmt kein Licht der Szene an). A166 (16.12. 12:48) fragte nur
    // `lights !== true` — kein Teil des Vulkans bekam die Einheit, die Säule strahlte 19,6-mal zu hell (E0 8,17 gegen 160)
    function entwurfStoffLeuchtet(mat) {
        return mat.lights !== true || mat.isMeshBasicNodeMaterial === true;
    }
    {
        const S = [{ isMeshBasicNodeMaterial: true, lights: true }, { lights: false }, {}, { isMeshStandardNodeMaterial: true, lights: true }]; // prettier-ignore
        const r = S.map((m) => +entwurfStoffLeuchtet(m)).join("");
        // Mutante „nur lights“: die Frage von A166 — sie MUSS am Grundstoff fallen (0110), sonst misst der Satz nichts
        const alt = S.map((m) => +(m.lights !== true)).join("");
        if (r !== "1110" || alt !== "0110") throw new Error("samen-core.js: Selbsttest entwurfStoffLeuchtet (Grundstoff · ohne Modell · leer · belichtet): " + r + " statt 1110"); // prettier-ignore
    }
    // ── DER BELAG DER ART FLÄCHE (A161 → A189, Koordinator 16.12.: „die Art FLÄCHE ist kein Gegenstand, sie ist ein Belag“): Sprosse,
    // Nähe, Preis, Maß, Guss und Legen sind reine Funktionen HIER — die Welt (studio-bruecke _entwurfBelag*) und das Skelett-Studio
    // (worlds/huelle/skelett.js belagBauen) rufen dieselben; WO eine Zelle trägt und WANN ein Guss kommt, hält jeder Rufer selbst ──
    // die Sprosse k des Gusses steht auf D_k = 0,25 m · 2^k (k 0…7, bis 32 m), die größte Sprosse ≤ D: nie gröber, als das Auge sieht
    function belagSprosse(d) {
        return Math.max(0, Math.min(7, Math.floor(Math.log2(Math.max(0.25, d) / 0.25) + 1e-9)));
    }
    // die Nähe der Seite ist ihr Gesetz rückwärts (buildWelt: ohne Auge steht es über dem Werk in 0,05 · n^−2,2 + H_Werk)
    function belagNaehe(D, H) {
        return Math.min(1, Math.max(0.005, (0.05 / Math.max(0.01, D - H)) ** (1 / 2.2)));
    }
    // DIE EINE GRENZE DES SCHIRMS (A202): alle Beläge eines Bilds zusammen tragen höchstens, was der Nerv der Fläche hält (ein Viertel
    // von p95 33 ms bei 5,9 ms je M = 1,40 M) — kein Deckel je Werk mehr, die Leiber gehen durch den Haufen-Schnitt der Sicht
    // (stamm/bild-tiefe.js), gezeichnet wird nur, was sichtbar und unverdeckt ist
    const BELAG_SCHIRM = FLAECHE_DREIECKE_MAX * 1e6;
    // DER PREIS AM SCHIRM: die eine Grenze × der Anteil der Scheibe des Werks am Schirm (höchstens der ganze); Karis 2021
    // (Nanite, SIGGRAPH): über ≈ 1 Dreieck je Pixel zeigt Geometrie nichts mehr. Geteilt nach dem Verhältnis der Seite (budgetBei), nie über ihr Budget; ein Tropfen 80 Dreiecke; ohne budgetBei undefined, der Rufer meldet die Seite (belagBudgetRiss)
    function belagBudget(W, naehe, D, Rw, pxProRad, schirmPx) {
        if (!W || typeof W.budgetBei !== "function") return undefined;
        const B = W.budgetBei(naehe);
        const ziel = Math.min(1, (Math.PI * Rw * Rw * (pxProRad / D) ** 2) / schirmPx) * BELAG_SCHIRM;
        const summe = (B.blatt || 0) + (B.huelle || 0) + (B.sporophyt || 0) + 80 * (B.tropfen || 0);
        const s = summe > ziel ? ziel / summe : 1;
        const o = {};
        for (const k in B) o[k] = Math.max(1, Math.round(B[k] * s));
        return o;
    }
    // NERV (A161, platz53 18.12.: moos-b ohne budgetBei baute 0,26 seiner Blätter): ein Belag teilt den Preis am Schirm nach dem
    // Verhältnis seiner Seite (budgetBei, Karis 2021 ≈ 1 Dreieck je Pixel); fehlt es oder nennt es an den Enden der Nähe (0,005 · 1)
    // keine Zahlen, baut build mit dem eigenen Budget der Seite — Täter die Seite, nie ein Ersatz-Budget im Kern → Satz oder null
    function belagBudgetRiss(W) {
        if (!W || typeof W.budgetBei !== "function") return "die Seite trägt kein WELT.budgetBei(naehe) → { blatt, huelle, … }: belagBudget gibt undefined, build baut mit seinem eigenen Budget statt dem Anteil des Werks am Schirm · Täter die Seite"; // prettier-ignore
        for (const n of [0.005, 1]) {
            let B;
            try { B = W.budgetBei(n); } catch (e) { return `WELT.budgetBei(${n}) wirft: ${String(e && e.message).slice(0, 80)} · Täter die Seite`; } // prettier-ignore
            const z = B && typeof B === "object" ? Object.values(B) : [];
            if (!z.length || z.some((v) => !(Number.isFinite(v) && v >= 0)) || !z.some((v) => v > 0)) return `WELT.budgetBei(${n}) nennt keine Dreieck-Zahlen (${JSON.stringify(B)}) · Täter die Seite`; // prettier-ignore
        }
        return null;
    }
    {
        const gut = { budgetBei: (n) => ({ blatt: 1e5 * n, tropfen: 9 }) };
        if (!belagBudgetRiss({}) || belagBudgetRiss(gut) || !belagBudgetRiss({ budgetBei: () => ({ blatt: NaN }) })) throw new Error("samen-core.js: Selbsttest belagBudgetRiss"); // prettier-ignore
    }
    // DAS MASS EINES WERKS AN SEINER WELT: Hwerk und Rwerk aus derive(p), die Klasse des Gusses = Typ der Seite (satz am w, ohne w
    // leer) × Stufe von Hwerk in Faktor 2 (innerhalb der Klasse 0,71–1,41 des Bezugs)
    function belagMass(K, W, p, w) {
        const d = K.derive(p);
        if (!(d.Hwerk > 0 && d.Rwerk > 0)) return null;
        const typ = w && W && typeof W.satz === "function" ? W.satz(w).typ : "";
        return { w, H: d.Hwerk, R: d.Rwerk, kl: typ + ":" + Math.round(Math.log2(d.Hwerk / 0.001)) };
    }
    // (rein) DIE FORM EINER FLÄCHE (A227, Ergänzer der Bodenhaut 17.12.): eine Art „flaeche“ ist ENTWEDER ein Belag — ein Werk mit
    // Länge (derive: Hwerk, Rwerk > 0), gestreut in Zellen (belagMass) — ODER eine Haut des Grunds: kein Werk, das ein Raster trüge,
    // sondern der Grund selbst, den `build(p, auge)` (Blatt-Form, entwurfRuf) um das Auge legt, bis L/2 (derive: L > 0, in m). Eine
    // Fläche, die keines von beiden nennt, bricht laut mit dem, was fehlt — nie ein Ersatz-Maß. → { art: "belag", m } · { art: "haut",
    // L } · { art: null, fehlt }
    function flaecheForm(K, W, p) {
        const m = belagMass(K, W, p, null);
        if (m) return { art: "belag", m };
        const d = K.derive(p),
            fehlt = [];
        if (!(d.L > 0)) fehlt.push("derive nennt weder Hwerk/Rwerk (Belag) noch L (Haut des Grunds)");
        if (entwurfRuf(K).form !== "blatt") fehlt.push("eine Haut baut um das Auge: build(p, auge) (Blatt-Form, freier-entwurf.md Z. 25)");
        return fehlt.length ? { art: null, fehlt } : { art: "haut", L: d.L };
    }
    // NERV (A227): die Haut liegt um das Auge bis L/2 — das Ziel der Einstellung muss auf ihr liegen, sonst schaut das Auge über ihren
    // Rand ins Leere (das Bild trüge nur Himmel). Gerechnet auf den Zahlen, die das Paar ohnehin hält (Auge, Ziel, L) → Satz oder null
    function flaecheHautHaelt(L, auge, ziel) {
        const r = Math.hypot(ziel[0] - auge[0], ziel[2] - auge[2]);
        return r <= L / 2 ? null : `die Haut des Grunds reicht ${(L / 2).toFixed(1)} m um das Auge, das Ziel der Einstellung liegt ${r.toFixed(1)} m weit — Täter die Seite (derive L) oder ihre EINSTELLUNG`; // prettier-ignore
    }
    {
        // provoziert: ein Belag, eine Haut (Blatt-Form, L), eine Fläche ohne Maß und eine Haut in Altform je beim Namen; der Nerv still · feuert
        const belag = { derive: () => ({ Hwerk: 0.05, Rwerk: 0.03 }), build(p, naehe) { return naehe; } }; // prettier-ignore
        const haut = { derive: () => ({ L: 400 }), build(p, auge) { return auge; } }; // prettier-ignore
        const leer = { derive: () => ({}), build(p, auge) { return auge; } }; // prettier-ignore
        const alt = { derive: () => ({ L: 400 }), build(p, naehe) { return naehe; } }; // prettier-ignore
        const r = [belag, haut, leer, alt].map((K) => flaecheForm(K, null, {})).map((f) => f.art || "fehlt:" + f.fehlt.length).join(" "); // prettier-ignore
        const n = [flaecheHautHaelt(400, [0, 1.7, 0], [3, 0, 4]), flaecheHautHaelt(4, [0, 1.7, 0], [3, 0, 4])].map((s) => +!!s).join(""); // prettier-ignore
        if (r !== "belag haut fehlt:1 fehlt:1" || n !== "01") throw new Error("samen-core.js: Selbsttest flaecheForm (Belag · Haut · leer · Altform | Nerv): " + r + " | " + n); // prettier-ignore
    }
    // DER GUSS AN VIELEN ZELLEN: der Bau einer Stufe (`schar` = Vorlage × Instanz-Matrizen, `gitter` = Ecken und Index) je Platz auf
    // das Maß seiner Zelle (sy = H/H_Bezug, sr = R/R_Bezug), gedreht um die Hochachse, verschoben relativ zum Anker (ax, ay, az), dem
    // Hang angelegt (Scherung y += gx·x + gz·z; die Normale mit der inversen Transponierten); die Triebe einer Schar stehen lotrecht
    function belagGuss(bau, plaetze, ax, ay, az, bezug) {
        const P = plaetze.length;
        const schichten = bau.schichten.map((S) => {
            if (S.art === "schar") {
                const n = S.anzahl, m = S.instanzMatrix; // prettier-ignore
                const om = new Float32Array(n * P * 16), oA = new Float32Array(n * P * 4), oB = new Float32Array(n * P * 4); // prettier-ignore
                for (let p = 0; p < P; p++) {
                    const Q = plaetze[p], sy = Q.H / bezug.H, sr = Q.R / bezug.R; // prettier-ignore
                    const c = Math.cos(Q.dreh) * sr, s = Math.sin(Q.dreh) * sr; // prettier-ignore
                    const tx = Q.x - ax, ty = Q.y - ay, tz = Q.z - az, gx = Q.gx || 0, gz = Q.gz || 0, o = p * n * 16; // prettier-ignore
                    for (let k = 0; k < n * 16; k += 4) {
                        const x = m[k], z = m[k + 2], w = m[k + 3]; // prettier-ignore
                        const rx = c * x + s * z, rz = c * z - s * x; // prettier-ignore
                        om[o + k] = rx + tx * w;
                        om[o + k + 1] = m[k + 1] * sy + (ty + gx * rx + gz * rz) * w;
                        om[o + k + 2] = rz + tz * w;
                        om[o + k + 3] = w;
                    }
                    oA.set(S.attrA, p * n * 4);
                    oB.set(S.attrB, p * n * 4);
                }
                return Object.assign({}, S, { instanzMatrix: om, attrA: oA, attrB: oB, anzahl: n * P });
            }
            const pos = S.position, nor = S.normal, nv = pos.length / 3, ni = S.index.length; // prettier-ignore
            const oP = new Float32Array(nv * 3 * P), oN = new Float32Array(nv * 3 * P), oU = new Float32Array(S.uv.length * P); // prettier-ignore
            const oI = new Uint32Array(ni * P);
            const oA = S.attrA ? new Float32Array(S.attrA.length * P) : undefined;
            for (let p = 0; p < P; p++) {
                const Q = plaetze[p], sy = Q.H / bezug.H, sr = Q.R / bezug.R, c = Math.cos(Q.dreh), s = Math.sin(Q.dreh); // prettier-ignore
                const tx = Q.x - ax, ty = Q.y - ay, tz = Q.z - az, gx = Q.gx || 0, gz = Q.gz || 0, o = p * nv * 3; // prettier-ignore
                for (let v = 0; v < nv * 3; v += 3) {
                    const rx = (c * pos[v] + s * pos[v + 2]) * sr, rz = (c * pos[v + 2] - s * pos[v]) * sr; // prettier-ignore
                    oP[o + v] = rx + tx;
                    oP[o + v + 1] = pos[v + 1] * sy + ty + gx * rx + gz * rz;
                    oP[o + v + 2] = rz + tz;
                    const ny = nor[v + 1] / sy;
                    const nx = (c * nor[v] + s * nor[v + 2]) / sr - gx * ny, nz = (c * nor[v + 2] - s * nor[v]) / sr - gz * ny; // prettier-ignore
                    const l = Math.hypot(nx, ny, nz) || 1;
                    oN[o + v] = nx / l;
                    oN[o + v + 1] = ny / l;
                    oN[o + v + 2] = nz / l;
                }
                oU.set(S.uv, p * S.uv.length);
                for (let k = 0; k < ni; k++) oI[p * ni + k] = S.index[k] + p * nv;
                if (oA) oA.set(S.attrA, p * S.attrA.length);
            }
            return Object.assign({}, S, { position: oP, normal: oN, uv: oU, index: oI, attrA: oA });
        });
        return Object.assign({}, bau, { schichten });
    }
    // (rein) DER GRUND DER SEITE IM WERK (A161, Koordinator 18.12.: „Grundplatten der Seite im Guss“): ein Belag liegt auf dem Grund der
    // Welt; was ein Werk bei nurWerk unter seinem eigenen Grund zeichnet (die höchste Ecke eines gitter-Dreiecks y < 0 im Rahmen des
    // Werks), ist der Boden der Seite — den lässt die SEITE bei nurWerk weg (freier-entwurf.md Z. 25, kette §2: das EINE Mittel), die
    // Welt schneidet nie still nach. moos-b hielt es 16.12. selbst (7614331847: Platten-Dreiecke je Werk 11719 → 76) und verlor es mit
    // 409e32c7c1. → die Zahl der Dreiecke ganz unter dem Grund
    function belagGrundDreiecke(bau) {
        let n = 0;
        for (const S of bau && Array.isArray(bau.schichten) ? bau.schichten : []) {
            if (S.art !== "gitter" || !S.index || !S.position) continue;
            const pos = S.position, idx = S.index; // prettier-ignore
            for (let k = 0; k < idx.length; k += 3) if (Math.max(pos[idx[k] * 3 + 1], pos[idx[k + 1] * 3 + 1], pos[idx[k + 2] * 3 + 1]) < 0) n++; // prettier-ignore
        }
        return n;
    }
    // NERV (A161): zeichnet die Seite bei nurWerk Grund, steht ihre Platte im Bild der Welt — Täter die Seite → Satz oder null
    function belagGrundRiss(n) {
        return n > 0 ? `die Seite zeichnet bei nurWerk Grund: ${n} Dreiecke unter ihrem Grund, build liest nurWerk nicht · Täter die Seite (build, Vertrag freier-entwurf.md Z. 25)` : null; // prettier-ignore
    }
    {
        // provoziert: ein Viereck halb über dem Grund (eine Ecke > 0), eines ganz unter ihm, eine Schar unberührt — 3 Dreiecke von 4
        const P = new Float32Array([0, -0.001, 0, 1, -0.001, 0, 0, -0.001, 1, 1, 0.01, 1, 2, -0.001, 0, 3, -0.001, 0, 2, -0.001, 1]); // prettier-ignore
        const bau = { schichten: [{ art: "gitter", position: P, index: new Uint32Array([0, 2, 1, 1, 2, 3, 4, 6, 5, 4, 5, 6]) }, { art: "schar", anzahl: 1 }] }; // prettier-ignore
        const n = belagGrundDreiecke(bau), still = belagGrundDreiecke({ schichten: [{ art: "gitter", position: P, index: new Uint32Array([1, 2, 3]) }] }); // prettier-ignore
        if (n !== 3 || still !== 0 || belagGrundRiss(still) || !belagGrundRiss(n)) throw new Error("samen-core.js: Selbsttest belagGrundDreiecke (" + n + " · " + still + ")"); // prettier-ignore
    }
    // das Auge im Rahmen des Werks einer nahen Zelle (Sprosse k ≤ 2): die Drehung der Zelle zurück (belagGuss dreht x' = c·x + s·z,
    // z' = c·z − s·x), auf ein Raster von einem Achtel seines Abstands (2er-Potenz, 2 mm bis zur halben Sprosse) — je Zelle und
    // Rasterpunkt höchstens ein Guss. Das feste Raster der halben Sprosse (12,5 cm bei k 0) hob ein Auge 3,4 cm über dem Moos auf 12,5 cm
    function belagNahAuge(Z, k, auge) {
        const c = Math.cos(Z.dreh), s = Math.sin(Z.dreh), wx = auge[0] - Z.x, wy = auge[1] - Z.y, wz = auge[2] - Z.z; // prettier-ignore
        const q = Math.min(0.125 * 2 ** k, 2 ** Math.floor(Math.log2(Math.max(1 / 512, Math.hypot(wx, wy, wz) / 8))));
        return [Math.round((c * wx - s * wz) / q) * q, Math.max(q, Math.round(wy / q) * q), Math.round((s * wx + c * wz) / q) * q]; // prettier-ignore
    }
    // DER ABSTAND AUGE ↔ WERK, den die Nähe und der Preis eines Gusses lesen: die Seite stellt ihr Auge über die MITTE ihres Fusses
    // (build: pos [0, dN, 0], dN = 0,05 · n^−2,2 + Hwerk), also ist D der Abstand des Auges im Rahmen des Werks zum Ursprung — nie
    // die Sprosse 0,25 · 2^k, die ein Auge 10 cm vor dem Polster auf 25 cm stellte (Nähe 0,48 statt 0,87). Welt und Skelett rufen sie
    function belagNahD(lokal) {
        return Math.max(0.005, Math.hypot(lokal[0], lokal[1], lokal[2]));
    }
    {
        // provoziert: ein Auge 3,4 cm über dem Moos und 9 cm daneben bleibt unter 5 cm Höhe und unter 11 cm Abstand; ein Klassen-Auge über der Mitte in D_k trägt D_k
        const L = belagNahAuge({ x: 0, y: 0, z: 0, dreh: 0 }, 0, [0.089, 0.034, -0.022]);
        if (!(L[1] < 0.05 && belagNahD(L) < 0.11 && Math.abs(belagNahD([0, 2, 0.0001]) - 2) < 1e-6)) throw new Error("samen-core.js: Selbsttest belagNahD (" + L.join(",") + ")"); // prettier-ignore
    }
    // DIE NAHE EBENE IST EINE FUNKTION DES AUGES (platz51, Koordinator 18.12.): die Kamera der Welt stand fest auf 0,1 m (dirigent-
    // ankunft), die der Bühne ebenso — das kniende Auge der Moos-Einstellung 1,4 cm über dem Polster sah es zerrissen, alles näher als
    // die Ebene fiel weg. Sie steht auf einem Zehntel der Höhe h des Auges über seinem Grund (die Form der Werkstatt-Vorschau
    // `min(0.1, R/10)`), nie über 0,1 m (der Spieler im Stand bleibt byte-gleich), nie unter 1 mm, abgerundet auf Viertel-Oktaven
    // (ein Schreiber schreibt nur beim Wechsel). Welt (`_kamFov`) und Bühne lesen sie. Der Preis beim Namen (Reed 2015, NVIDIA „Depth
    // Precision Visualized“: d linear in 1/z, Δz ≈ z²·2⁻²⁴/near): am Moos-Auge (3,4 cm über dem Grund) 3,3 mm statt 0,1 m — die
    // Tiefe 100 m weit trennt 18 cm statt 6 mm.
    const KAMERA_NAH = Object.freeze({ maxM: 0.1, minM: 0.001, anteil: 0.1 });
    function kameraNah(h) {
        const roh = Number.isFinite(h) && h > 0 ? h * KAMERA_NAH.anteil : KAMERA_NAH.maxM;
        return roh >= KAMERA_NAH.maxM ? KAMERA_NAH.maxM : Math.max(KAMERA_NAH.minM, 2 ** (Math.floor(Math.log2(roh) * 4) / 4));
    }
    // DER NERV DER NAHEN EBENE: "" oder der Grund, warum sie hinter dem Grund unter dem Auge steht (near > h: der Boden zu Füßen fiele
    // aus dem Bild) — eine fremde Hand setzte near nach dem Gesetz; unter dem Grund (h ≤ 0) schweigt er
    function kameraNahRiss(near, h) {
        return Number.isFinite(h) && h > 0 && near > h ? "near " + near.toFixed(3) + " m > Auge über dem Grund " + h.toFixed(2) + " m" : ""; // prettier-ignore
    }
    {
        // provoziert: Stand 1,7 m → 0,1 (byte-gleich), Moos-Auge 3,4 cm → ≤ 3,4 mm, Grund 0,5 mm → 1 mm; gereizt feuert der Nerv, am Gesetz schweigt er
        const n = kameraNah, m = kameraNah(0.034); // prettier-ignore
        if (n(1.7) !== 0.1 || !(m <= 0.0034 && m > 0.0024) || n(0.005) !== 0.001 || n(NaN) !== 0.1) throw new Error("samen-core.js: Selbsttest kameraNah (" + m + ")"); // prettier-ignore
        if (kameraNahRiss(m, 0.034) || !kameraNahRiss(0.1, 0.034) || kameraNahRiss(0.1, -1)) throw new Error("samen-core.js: Selbsttest kameraNahRiss"); // prettier-ignore
    }
    // DER BLICK DES NAHEN GUSSES im Rahmen des Werks (platz51; Koordinator 18.12. 18:06: „der nahe Guss gehört ans ZIEL der EINSTELLUNG,
    // nicht an ein Raster neben dem Blick“): die Seite baut „den Blick zuerst“ (moos-b build: im Kegel von auge.dir zum Abstand, sonst
    // ×16) — ein Auge mit dir [0, −1, 0] gab das Budget dem Fleck unter dem Auge, die Mitte des Bilds blieb Teppich. Der Blick zielt vom
    // gerasterten Auge `lokal` auf den Punkt, an dem der Strahl der Kamera (auge, v) den Fuß der Zelle trifft, höchstens 0,5 · 2^k weit;
    // gedreht wie belagNahAuge, je Achse auf ein Achtel (je Zelle wenige Güsse). Dasselbe Gesetz trug das Skelett-Studio (skelett.js `blick`)
    function belagNahBlick(Z, k, auge, v, lokal) {
        const L = Math.min(v[1] < -1e-3 ? (auge[1] - (Z.y || 0)) / -v[1] : 1e9, 0.5 * 2 ** k), w = [auge[0] + v[0] * L - Z.x, auge[1] + v[1] * L - (Z.y || 0), auge[2] + v[2] * L - Z.z]; // prettier-ignore
        const c = Math.cos(Z.dreh || 0), s = Math.sin(Z.dreh || 0), q = (x) => Math.round(x * 8) / 8; // prettier-ignore
        const d = [c * w[0] - s * w[2] - lokal[0], w[1] - lokal[1], s * w[0] + c * w[2] - lokal[2]], l0 = Math.hypot(d[0], d[1], d[2]) || 1; // prettier-ignore
        const dq = d.map((x) => q(x / l0)), l = Math.hypot(dq[0], dq[1], dq[2]);
        if (!(l > 0.1)) throw new Error("samen-core belagNahBlick: kein Blick (" + v.join(",") + ")");
        return dq.map((x) => x / l);
    }
    {
        // provoziert: das Auge der EINSTELLUNG von moos-b (3,4 cm über dem Fuß, Ziel 20 cm voraus) blickt im Rahmen des Werks zum Ziel
        // (cos ≥ 0,97), auch in einer um 90° gedrehten Zelle; die Mutante dir [0, −1, 0] trägt cos 0,05
        const a = [0.089, 0.034, -0.022], zl = [0.067, 0.024, -0.226], n = Math.hypot(zl[0] - a[0], zl[1] - a[1], zl[2] - a[2]), v = [(zl[0] - a[0]) / n, (zl[1] - a[1]) / n, (zl[2] - a[2]) / n]; // prettier-ignore
        const cos = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
        const b0 = belagNahBlick({ x: 0, y: 0, z: 0, dreh: 0 }, 0, a, v, belagNahAuge({ x: 0, y: 0, z: 0, dreh: 0 }, 0, a));
        // gedreht um π/2: Welt (x, z) = Werk (−z, x) wie belagGuss legt; Auge und Blick der Welt gedreht, im Rahmen wieder der Blick zum Ziel
        const Zd = { x: 0, y: 0, z: 0, dreh: Math.PI / 2 }, aw = [a[2], a[1], -a[0]], vw = [v[2], v[1], -v[0]];
        const b1 = belagNahBlick(Zd, 0, aw, vw, belagNahAuge(Zd, 0, aw));
        if (!(cos(b0, v) >= 0.97 && cos(b1, v) >= 0.97 && cos([0, -1, 0], v) < 0.1)) throw new Error("samen-core.js: Selbsttest belagNahBlick (" + b0.join(",") + " · " + b1.join(",") + ")"); // prettier-ignore
    }
    // (rein) DAS AUGE DER SEITE AM p DER WELT (Koordinator 18.12. 18:44: „die Pose der Seite gilt für IHR p, das Werk der Welt ist
    // grösser … EINE Quelle für beide“): trägt der Kern `einstellung(p)` (die Eröffnung als Funktion der Ursachen), steht das Auge
    // dort, wo die Seite es an DIESEM p stellt — dieselbe Funktion, die der Spiegel ruft (skelett.js 072846d514); sonst null (der
    // Vertrag EINSTELLUNG gilt). `ueberWerk` = Auge über der Fläche der Seite unter ihm (feld(p, x, z).hoehe, m): < 0 steht das Auge
    // IM Werk — ein Mangel der Seite, nie des Griffs. → { auge, ziel, fov, ueberWerk } | null
    function entwurfAugeAmP(K, p) {
        if (!K || typeof K.einstellung !== "function") return null;
        const e = K.einstellung(p);
        if (!e || !Array.isArray(e.auge) || !Array.isArray(e.ziel)) throw new Error("samen-core entwurfAugeAmP: einstellung(p) der Seite gibt kein Auge und Ziel");
        const f = typeof K.feld === "function" ? K.feld(p, e.auge[0], e.auge[2]) : null;
        const ueberWerk = f && Number.isFinite(f.hoehe) ? Math.round((e.auge[1] - f.hoehe) * 10000) / 10000 : null;
        return { auge: e.auge.slice(), ziel: e.ziel.slice(), fov: e.fov, ueberWerk };
    }
    {
        const K = { einstellung: (p) => ({ auge: [0.1, p.h, 0], ziel: [0, 0.01, 0], fov: 15 }), feld: () => ({ hoehe: 0.02 }) };
        if (entwurfAugeAmP({}, {}) !== null || entwurfAugeAmP(K, { h: 0.05 }).ueberWerk !== 0.03 || !(entwurfAugeAmP(K, { h: 0.01 }).ueberWerk < 0)) throw new Error("samen-core.js: Selbsttest entwurfAugeAmP"); // prettier-ignore
    }
    // DAS LEGEN: jede tragende Zelle (liste nach Abstand, e = { k: Schlüssel, Z: Zelle }) an den Guss ihrer Sprosse am Abstand des
    // Auges zum nächsten Punkt des Werks — bis 1 m (k ≤ 2) der Guss DIESER Zelle mit dem Auge in ihrem Rahmen (`wahl.nah(e, k, lokal)`),
    // sonst der der Klasse (`wahl.klasse(Z, k ≥ 3)`); die nächsten zuerst, bis die eine Grenze des Schirms (`BELAG_SCHIRM`) voll ist — reicht es nicht,
    // trägt die Zelle eine fernere, billigere fertige Sprosse (`wahl.fertig(Z, j)`) statt keiner. Zurück: die Plätze je Guss
    function belagLegen(liste, auge, wahl, frei) {
        const lagen = new Map();
        let rest = frei == null ? BELAG_SCHIRM : frei, sig = "", erst = null; // prettier-ignore
        for (const e of liste) {
            const Z = e.Z;
            const k = belagSprosse(Math.hypot(Math.max(0, Math.hypot(Z.x - auge[0], Z.z - auge[2]) - Z.R), auge[1] - Z.y));
            let G = k <= 2 ? wahl.nah(e, k, belagNahAuge(Z, k, auge)) : null;
            if (!G) G = wahl.klasse(Z, Math.max(3, k));
            if (!G) continue;
            let d = G.bau.dreiecke || 1;
            if (rest < d) {
                G = null;
                for (let j = Math.max(3, k + 1); j <= 7 && !G; j++) {
                    const H = wahl.fertig(Z, j);
                    if (H && H.bau && (H.bau.dreiecke || 1) <= rest) G = H;
                }
                if (!G) continue;
                d = G.bau.dreiecke || 1;
            }
            let L = lagen.get(G);
            if (!L) lagen.set(G, (L = []));
            L.push(Z);
            rest -= d;
            sig += e.k + ":" + G.key + ",";
            if (!erst) erst = Z;
        }
        return { lagen, sig, erst, frei: rest };
    }
    // DAS AUGE DES BELAGS aus dem Auge des BILDS (Öffnung, gezeichnete Bildpunkte `entwurfPixel`), nie aus der Kamera, die gerade
    // zeichnet, und nie aus der Leinwand: ohne Öffnung kein Maß (wirft), kein Ersatzwert
    function belagAuge(fov, breite, hoehe) {
        if (!(fov > 0 && breite > 0 && hoehe > 0)) throw new Error("samen-core belagAuge: fov " + fov + " · Bild " + breite + " × " + hoehe); // prettier-ignore
        return { fov, px: hoehe, pxProRad: hoehe / ((fov * Math.PI) / 180), schirmPx: breite * hoehe };
    }
    // ── DIE PUFFER EINER SCHICHT (A211): W3C WebGPU (GPUSupportedLimits, 2024) erlaubt je Pipeline maxVertexBuffers 8 und
    // maxVertexAttributes 16 — darüber weist das Gerät die Pipeline ab, die Schicht fehlt (16.12. :4496: das Bett des Flusses trug
    // 9 Puffer, im Boden stand ein Loch). Liegt ein Netz über 8, faltet der Einbau seine ruhenden Float-Attribute (gleiche Zahl,
    // gleiche Rate) in EINEN verschränkten Puffer; `position` bleibt eigen (die Tiefe-Stufe und die Leser des Stamms lesen sie
    // dicht), ein Attribut, das die Seite je Bild schreibt (Usage ≠ Static), und jedes nicht-Float bleiben eigen. Unter der Grenze
    // bleibt jedes Netz Byte für Byte, wie die Seite es baute: die Seiten schreiben ihre Arrays roh (vulkanausbruch-b `a0`) ──
    const PUFFER_MAX = 8, ATTRIBUTE_MAX = 16; // prettier-ignore
    // (rein) der Plan: A = [{ name, n, puffer, faltbar, je, zahl }] (je: 0 je Ecke, sonst Instanzen je Wert), extra = was das Netz
    // selbst trägt (instanceMatrix 1 Puffer / 4 Attribute, instanceColor 1 / 1) → { vorher, nachher, gruppen: [[name…]], riss }
    function entwurfPufferPlan(A, extra) {
        const xp = (extra && extra.puffer) || 0, xa = (extra && extra.attribute) || 0; // prettier-ignore
        const vorher = new Set(A.map((a) => a.puffer)).size + xp;
        const attribute = A.length + xa;
        const gruppen = [];
        let nachher = vorher;
        if (vorher > PUFFER_MAX) {
            const nach = new Map();
            for (const a of A) {
                if (!a.faltbar) continue;
                const k = a.je + ":" + a.zahl;
                if (!nach.has(k)) nach.set(k, []);
                nach.get(k).push(a.name);
            }
            for (const g of nach.values()) if (g.length > 1) (gruppen.push(g), (nachher -= g.length - 1)); // prettier-ignore
        }
        const riss = nachher > PUFFER_MAX || attribute > ATTRIBUTE_MAX ? `trägt ${nachher} Ecken-Puffer (vorher ${vorher}) und ${attribute} Attribute — Schwelle ${PUFFER_MAX} / ${ATTRIBUTE_MAX} (W3C WebGPU maxVertexBuffers / maxVertexAttributes), das Gerät weist die Pipeline ab · Täter die Seite` : null; // prettier-ignore
        return { vorher, nachher, gruppen, riss };
    }
    // das Falten an einem Werk: jede Geometrie EINMAL (geteilte Geometrien mehrerer Netze), die Werte unverändert Float →
    // { liste: [[Schicht, vorher, nachher]], riss } — der Riss geht an werk.G.userData.riss (entwurfWerkSetzen meldet ihn)
    function entwurfPufferFalten(G, TH) {
        const gesehen = new Set(), liste = [], risse = []; // prettier-ignore
        G.traverse((m) => {
            const geo = m.geometry;
            if (!geo || !geo.attributes || gesehen.has(geo)) return;
            gesehen.add(geo);
            const A = [];
            for (const name in geo.attributes) {
                const a = geo.attributes[name];
                const eigen = !a.isInterleavedBufferAttribute && a.array instanceof Float32Array && !a.normalized && a.usage === TH.StaticDrawUsage; // prettier-ignore
                A.push({ name, n: a.itemSize, puffer: a.isInterleavedBufferAttribute ? a.data : a, faltbar: eigen && name !== "position" && a.itemSize <= 4, je: a.isInstancedBufferAttribute ? a.meshPerAttribute || 1 : 0, zahl: a.count }); // prettier-ignore
            }
            const ic = m.isInstancedMesh && m.instanceColor ? 1 : 0;
            const P = entwurfPufferPlan(A, m.isInstancedMesh ? { puffer: 1 + ic, attribute: 4 + ic } : null);
            for (const g of P.gruppen) {
                const at = g.map((k) => geo.attributes[k]);
                const stride = at.reduce((s, a) => s + a.itemSize, 0), zahl = at[0].count, je = at[0].isInstancedBufferAttribute ? at[0].meshPerAttribute || 1 : 0; // prettier-ignore
                const arr = new Float32Array(zahl * stride);
                let off = 0;
                const lage = at.map((a) => {
                    for (let i = 0; i < zahl; i++) for (let c = 0; c < a.itemSize; c++) arr[i * stride + off + c] = a.array[i * a.itemSize + c]; // prettier-ignore
                    return (off += a.itemSize) - a.itemSize;
                });
                const ib = je ? new TH.InstancedInterleavedBuffer(arr, stride, je) : new TH.InterleavedBuffer(arr, stride);
                g.forEach((k, i) => geo.setAttribute(k, new TH.InterleavedBufferAttribute(ib, at[i].itemSize, lage[i])));
            }
            if (P.vorher > PUFFER_MAX || P.riss) liste.push([m.name, P.vorher, P.nachher]);
            if (P.riss) risse.push(`die Schicht ${m.name || "(ohne Namen)"} ${P.riss}`);
        });
        return { liste, riss: risse.length ? "PUFFER: " + risse.join(" · ") : null };
    }
    {
        // provoziert: das Bett des Flusses (9 Puffer → 2), ein Netz an der Grenze (8, bleibt Byte für Byte), ein je Bild
        // geschriebenes Attribut (bleibt eigen), 17 Attribute (Riss); die Werte stehen nach dem Falten an ihrem Platz
        const f = [];
        class IB { constructor(a, s) { Object.assign(this, { array: a, stride: s }); } } // prettier-ignore
        class IIB extends IB { constructor(a, s, m) { super(a, s); this.meshPerAttribute = m; } } // prettier-ignore
        class IBA { constructor(d, n, o) { Object.assign(this, { data: d, itemSize: n, offset: o, isInterleavedBufferAttribute: true, count: d.array.length / d.stride }); } } // prettier-ignore
        const TH = { StaticDrawUsage: 35044, InterleavedBuffer: IB, InstancedInterleavedBuffer: IIB, InterleavedBufferAttribute: IBA }; // prettier-ignore
        const attr = (n, v, usage) => ({ itemSize: n, array: Float32Array.from({ length: 3 * n }, (_, i) => v + i), count: 3, usage: usage || 35044 }); // prettier-ignore
        const netz = (name, namen, dyn) => {
            const geo = { attributes: {}, setAttribute(k, a) { this.attributes[k] = a; } }; // prettier-ignore
            namen.forEach((k, i) => (geo.attributes[k] = attr(k === "position" || k === "normal" ? 3 : 1 + (i % 4), 100 * i, k === dyn ? 35048 : 0)));
            return { name, geometry: geo, traverse(fn) { fn(this); } }; // prettier-ignore
        };
        const bett = netz("bett", ["position", "normal", "aW1", "aW2", "aWl", "aKanal", "aAus", "aFluss", "aNarbe"]);
        const r = entwurfPufferFalten(bett, TH), b = bett.geometry.attributes; // prettier-ignore
        if (r.liste.join() !== "bett,9,2" || r.riss) f.push("Bett " + r.liste.join() + " " + r.riss);
        if (!b.aNarbe.isInterleavedBufferAttribute || b.aNarbe.data.array[2 * b.aNarbe.data.stride + b.aNarbe.offset] !== 802 || b.position.isInterleavedBufferAttribute) f.push("Werte des Betts"); // prettier-ignore
        const acht = netz("acht", ["position", "normal", "a", "b", "c", "d", "e", "g"]);
        const vor = acht.geometry.attributes.a;
        if (entwurfPufferFalten(acht, TH).liste.length || acht.geometry.attributes.a !== vor) f.push("an der Grenze gefaltet");
        const dyn = netz("dyn", ["position", "normal", "a", "b", "c", "d", "e", "g", "h"], "h");
        entwurfPufferFalten(dyn, TH);
        if (dyn.geometry.attributes.h.isInterleavedBufferAttribute || !dyn.geometry.attributes.g.isInterleavedBufferAttribute) f.push("das je Bild geschriebene Attribut");
        const voll = entwurfPufferPlan(Array.from({ length: 17 }, (_, i) => ({ name: "a" + i, puffer: i, faltbar: i > 0, je: 0, zahl: 3 })), null); // prettier-ignore
        if (voll.nachher !== 2 || !voll.riss) f.push("17 Attribute schweigen");
        if (f.length) throw new Error("samen-core.js: Selbsttest der Puffer einer Schicht — " + f.join(" · "));
    }
    // DER EINE VERTRAG VON zeichne FÜR DEN BELAG (A189): jede Art bekommt { THREE, tsl, umwelt } wie das Ereignis
    // (entwurfWerkBauen), die Fläche dazu `TSL`, bis beide Seiten neu stehen — Welt und Skelett-Studio rufen nur das;
    // die Puffer jedes Gusses faltet entwurfPufferFalten wie beim Ereignis
    function belagZeichne(K, G, plaetze, ax, ay, az, TH, TS, umwelt, vorher) {
        const g = K.zeichne(belagGuss(G.bau, plaetze, ax, ay, az, G), { THREE: TH, tsl: TS, TSL: TS, umwelt, cache: {} }, vorher || null); // prettier-ignore
        const P = entwurfPufferFalten(g, TH);
        if (P.riss && !g.userData.riss) g.userData.riss = P.riss;
        return g;
    }
    {
        // provoziert: Sprossen am Rand, ein Dreieck an zwei Plätzen, ein Budget, das nur die fernere Sprosse trägt
        const f = [];
        if ([0.1, 1, 3, 100].map(belagSprosse).join("") !== "0237") f.push("Sprosse " + [0.1, 1, 3, 100].map(belagSprosse).join(""));
        const tri = { schichten: [{ art: "gitter", position: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), normal: new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0]), uv: new Float32Array(6), index: new Uint32Array([0, 1, 2]) }] }; // prettier-ignore
        const g = belagGuss(tri, [{ x: 5, y: 0, z: 0, H: 2, R: 1, dreh: 0 }, { x: 0, y: 0, z: 0, H: 1, R: 1, dreh: 0 }], 0, 0, 0, { H: 1, R: 1 }).schichten[0]; // prettier-ignore
        if (g.index.length !== 6 || g.position[0] !== 5 || g.position[7] !== 2 || g.index[3] !== 3) f.push("Guss " + g.index.length + " " + g.position[0] + " " + g.position[7]); // prettier-ignore
        const nah = { key: "n", bau: { dreiecke: 2 * BELAG_SCHIRM } }, fern = { key: "f", bau: { dreiecke: 10 } }; // prettier-ignore
        const r = belagLegen([{ k: "a", Z: { x: 0, y: 0, z: 0, R: 0.1, dreh: 0 } }], [0, 0.5, 0], { nah: () => nah, klasse: () => null, fertig: (Z, j) => (j === 3 ? fern : null) }); // prettier-ignore
        if (!r.lagen.has(fern) || r.sig !== "a:f,") f.push("Legen " + r.sig);
        if (f.length) throw new Error("samen-core.js: Selbsttest des Belags — " + f.join(" · "));
    }
    // DER EINBAU JEDER ART (Ereignis, Linie, …): F.bau ist der Bau aus dem Werker, sonst baut der Einbau selbst (entwurfWerkBauArgs);
    // F.vorBoden nennt die Kinder, die auf dem gezeichneten Boden liegen (die Tiefe-Stufe vor, Vertrag der Linie)
    // DER VORRAT ZEICHNET NICHT (A215): hält eine Seite ihre Kacheln in einem Puffer mit Plätzen (userData cap, slots: Schlüssel → Platz),
    // zeichnet das Werk der Welt nur bis zum letzten belegten Platz — an der Wand liefen 700 Plätze durch den Eckenteil der GPU, gleich
    // wie viele belegt waren. Alle Netze derselben Geometrie (die Tiefe zuerst) teilen die Grenze. → die Dreiecke, die das Netz zeichnet
    function entwurfDreiecke(m) {
        const geo = m.geometry;
        const ganz = geo.index ? geo.index.count : geo.attributes.position ? geo.attributes.position.count : 0;
        const u = m.userData;
        if (u && u.slots instanceof Map && u.cap > 0 && ganz % u.cap === 0) {
            let ende = 0;
            for (const platz of u.slots.values()) ende = Math.max(ende, platz + 1);
            geo.setDrawRange(0, (ende * ganz) / u.cap);
        }
        return (Math.min(ganz, geo.drawRange.count) / 3) * (m.isInstancedMesh ? m.count : 1);
    }
    function entwurfWerkBauen(K, W, p, F) {
        const t0 = (globalThis.performance || Date).now();
        const TH = F.THREE, TS = F.tsl; // prettier-ignore
        const uWerk = TS.uniform(new TH.Matrix4());
        const uWerkInv = TS.uniform(new TH.Matrix4());
        const tsl = Object.assign({}, TS, {
            positionWorld: uWerkInv.mul(TS.vec4(TS.positionWorld, 1)).xyz,
            cameraPosition: uWerkInv.mul(TS.vec4(TS.cameraPosition, 1)).xyz,
            cameraViewMatrix: TS.cameraViewMatrix.mul(uWerk),
        });
        const Edat = new Float32Array(32 * 4);
        const texE = new TH.DataTexture(Edat, 32, 1, TH.RGBAFormat, TH.FloatType);
        texE.minFilter = texE.magFilter = TH.NearestFilter;
        texE.generateMipmaps = false;
        texE.needsUpdate = true;
        const invP = TS.uniform(new TH.Matrix4());
        const invV = TS.uniform(new TH.Matrix4());
        // die TSL liegt auch flach in T (wie belagZeichne `TSL`): eine Seite, die `{ Fn, vec3, … } = T` liest, bekommt dieselben
        // Knoten im Raum des Werks
        const T = Object.assign({}, tsl, { THREE: TH, tsl, TSL: tsl, umwelt: { E: TS.texture(texE), tiefe: F.tiefe, tiefeBei: F.tiefeBei, invP, invV }, cache: {} }); // prettier-ignore
        const o = F.ort;
        const A = F.bau ? null : entwurfWerkBauArgs(F);
        let G = K.zeichne(F.bau || entwurfRuf(K).build(p, A.auge, A.lage, !F.schnitt), T);
        // gibt zeichne `{ gruppe, werk }` (die Bühne des Studios um das Werk), legt die Welt nur `werk`; die Bühne geht
        if (G && !G.isObject3D && G.werk && G.werk.isObject3D) {
            const { gruppe, werk } = G;
            werk.removeFromParent();
            if (gruppe && gruppe.isObject3D) gruppe.traverse((m) => m.geometry && m.geometry.dispose());
            if (gruppe && gruppe.isObject3D) for (const m of entwurfWerkStoffe(gruppe)) m.dispose();
            G = werk;
        }
        if (!G || !G.isObject3D) throw new Error("zeichne(build) der Seite gibt kein Werk");
        const puffer = entwurfPufferFalten(G, TH);
        if (puffer.riss && !G.userData.riss) G.userData.riss = puffer.riss;
        G.position.set(o.x, o.y, o.z);
        // F.dreh: die Drehung um y, mit der die Welt das Werk an sein Vorkommen legt (die Wand: lokal +z das Gefälle hinauf)
        G.rotation.y = F.dreh || 0;
        G.updateMatrixWorld(true);
        uWerk.value.copy(G.matrixWorld);
        uWerkInv.value.copy(G.matrixWorld).invert();
        // die Einheit des Lichts: das Werk strahlt in seiner (die Sonne = W.LICHT), die Welt in E0 der heutigen Sonne
        const uE = TS.uniform(1);
        const Z = !F.schnitt && W && Array.isArray(W.ZEICHNET) ? W.ZEICHNET : null;
        const vor = Array.isArray(F.vorBoden) ? F.vorBoden : [];
        let n = 0, dreiecke = 0; // prettier-ignore
        const stoffe = [];
        for (const k of G.children) {
            k.visible = !Z || Z.includes(k.name);
            if (!k.visible) continue;
            n++;
            k.traverse((m) => {
                m.layers.enable(0);
                const geo = m.isMesh && m.geometry;
                if (geo) dreiecke += entwurfDreiecke(m);
                if (m.material && !stoffe.includes(m.material)) stoffe.push(m.material);
                if (m.material && vor.includes(k.name) && !m.material.polygonOffset) Object.assign(m.material, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); // prettier-ignore
            });
        }
        for (const mat of stoffe) {
            // die Einheit gilt dem Leuchten (ein Stoff ohne Licht strahlt in der Einheit der Seite); ein belichteter Stoff trägt
            // eine Albedo ohne Einheit, ihn trifft das Licht der Welt
            if (mat.colorNode && entwurfStoffLeuchtet(mat) && !mat.userData.einheitWelt) {
                const cn = mat.colorNode;
                mat.colorNode = TS.vec4(cn.rgb.mul(uE), cn.a);
                mat.userData.einheitWelt = true;
            }
            // DIE FERN-EBENE SCHNEIDET KEINEN STOFF OHNE TIEFE (A155): ein Medium ohne Tiefen-Test (BackSide) klemmt sein Clip-z in
            // die Fern-Ebene (WebGPU-Clip 0 ≤ z ≤ w; umgekehrte Tiefe: die Fern-Ebene ist z = 0), xy/w bleibt
            if (mat && mat.depthTest === false && !mat.vertexNode) {
                mat.vertexNode = TS.Fn((builder) => {
                    const v = TS.cameraProjectionMatrix.mul(TS.modelViewMatrix.mul(TS.vec4(TS.positionLocal, 1)));
                    const z = builder.renderer.reversedDepthBuffer === true ? TS.max(v.z, v.w.mul(1e-6)) : TS.min(v.z, v.w.mul(1 - 1e-6)); // prettier-ignore
                    return TS.vec4(v.x, v.y, z, v.w);
                })();
            }
        }
        if (F.szene) F.szene.add(G);
        const bauMs = (globalThis.performance || Date).now() - t0;
        return { G, T, Edat, texE, invP, invV, uWerk, uWerkInv, uE, ort: { x: o.x, y: o.y, z: o.z }, bauMs, bild: 0, dreiecke, puffer: puffer.liste, teile: { n, m: G.children.length, da: G.children.filter((m) => m.visible).map((m) => m.name), ohne: Z ? Z.filter((z) => !G.children.some((m) => m.name === z)) : [] } }; // prettier-ignore
    }
    // der Ort des Werks wandert (der Fuß ist eine Funktion des Bodens): eine Zeile, beide Matrizen im selben Bild
    function entwurfWerkOrt(werk, y) {
        if (werk.ort.y === y) return false;
        werk.ort.y = y;
        werk.G.position.y = y;
        werk.G.updateMatrixWorld(true);
        werk.uWerk.value.copy(werk.G.matrixWorld);
        werk.uWerkInv.value.copy(werk.G.matrixWorld).invert();
        return true;
    }
    // JE BILD: bewege, die Umwelt des Blocks (UMWELT) im Raum des Werks, die Einheit des Lichts → null oder der Satz eines Risses
    // (die Umwelt trägt eine nicht endliche Zahl · das Werk legt userData.riss)
    function entwurfWerkSetzen(werk, K, W, p, F) {
        const cam = F.auge;
        // die Welt-Uhr (F.tWelt, s): Wasser, Schaum, Treibgut sind Funktionen von ihr — nach einem Sprung steht dasselbe wie kalt
        const opt = { belichtung: 1 / 48 };
        if (Number.isFinite(F.tWelt)) opt.tWelt = F.tWelt;
        if (F.schnitt) opt.schnitt = F.schnitt;
        // bewege ruft nur eine Art, die es nennt (ENTWURF_RUFT): die Gelände-Form steht still
        if (typeof K.bewege === "function") K.bewege(werk.G, p, opt);
        const m = cam.matrixWorld.elements.slice();
        m[12] -= werk.ort.x;
        m[13] -= werk.ort.y;
        m[14] -= werk.ort.z;
        // DAS HIMMELSLICHT DER WELT (`himmel`, 16.12.): die Bestrahlung der waagrechten Fläche durch den Himmel je Kanal, als Anteil der
        // Sonne vor der Luft (E0 = 1; mal W.LICHT: die Einheit der Seite) — null, bis die Welt ihn kennt. Bis hier reichte die Welt nur
        // die Richtung der Sonne, und jede Seite erfand ihren Himmel: die Säule von Vulkan B leuchtete in der Dämmerung als Lampe. Bezug:
        // 760 lx bei 0°, 3,01 lx bei −6° (USNO Circular 171, spec/farbe/tag-ref.json)
        const welt = { sonne: F.sonne, himmel: F.himmel || null, auge: [m[12], m[13], m[14]], near: cam.near, kamera: m, pix: F.pix, breite: F.breite, hoehe: F.hoehe, bild: werk.bild++, schritte: 48, licht: F.licht }; // prettier-ignore
        if (W && typeof W.UMWELT === "function") W.UMWELT(werk.Edat, p, werk.G, welt);
        werk.texE.needsUpdate = true;
        werk.invP.value.copy(cam.projectionMatrixInverse);
        werk.invV.value.multiplyMatrices(werk.uWerkInv.value, cam.matrixWorld);
        werk.uE.value = F.e0 / ((W && W.LICHT) || 1);
        const nan = entwurfUmweltHaelt(werk.Edat);
        if (nan >= 0) return `die Umwelt trägt in Zeile ${nan >> 2} (Feld ${nan & 3}) ${werk.Edat[nan]} statt einer endlichen Zahl (Schwelle: endlich, IEEE 754) · Täter der Welt-Block UMWELT der Seite`; // prettier-ignore
        return werk.G.userData.riss || null;
    }
    // (rein) DIE STOFFE EINES BAUS: jeder Stoff seiner Körper einmal (auch die Liste eines Körpers mit Gruppen). Grund (A250, 18.12.):
    // three.webgpu gibt ein RenderObject — Pipeline, Shader-Text, NodeBuilderState samt Knoten-Graph — nur beim `dispose` seines
    // STOFFS frei, `geometry.dispose` löscht nur seine Attribute; die Seite gießt ihre Stoffe je zeichne neu, der Weg gab nur
    // T.cache frei — jeder Sprung der Uhr ließ den ganzen Stoff-Satz des alten Baus im Renderer (V8-OOM an :4496, 17:50)
    function entwurfWerkStoffe(G) {
        const stoffe = new Set();
        if (G && typeof G.traverse === "function")
            G.traverse((o) => {
                for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m && m.isMaterial) stoffe.add(m);
            });
        return stoffe;
    }
    // Selbsttest (Laden, O(1)): zwei Körper teilen einen Stoff, einer trägt eine Liste → 2 Stoffe; ohne Werk → 0
    {
        const a = { isMaterial: true }, b = { isMaterial: true }; // prettier-ignore
        const G = { traverse: (f) => [{ material: a }, { material: [a, b] }, {}].forEach(f) };
        if (entwurfWerkStoffe(G).size !== 2 || entwurfWerkStoffe(null).size !== 0) throw new Error("samen-core.js: Selbsttest der Stoffe eines Baus (entwurfWerkStoffe)"); // prettier-ignore
    }
    function entwurfWerkWeg(werk, szene) {
        if (!werk || !werk.G) return;
        if (szene) szene.remove(werk.G);
        werk.G.traverse((o) => o.geometry && o.geometry.dispose());
        const stoffe = entwurfWerkStoffe(werk.G);
        for (const k in werk.T.cache) if (werk.T.cache[k] && werk.T.cache[k].isMaterial) stoffe.add(werk.T.cache[k]);
        for (const m of stoffe) m.dispose();
        werk.texE.dispose();
    }
    // (rein) DER LEBENSLAUF EINES VORKOMMENS: der Schlüssel aus ALLEN Eingaben (`ein`: Zahlen und Wörter), die Tat aus Stand L und
    // Eingabe E — wartet (eine Eingabe fehlt; nie gemerkt) · steht (das Werk trägt den Schlüssel) · baue (ein neuer Schlüssel; der
    // alte Bau steht, bis der neue steht). Satz 8: ein Gedächtnis trägt jede Eingabe in seinem Schlüssel, es ist wegwerfbar, nie falsch
    function entwurfLaufSchluessel(ein) {
        return Object.keys(ein || {})
            .sort()
            .map((k) => k + "=" + ein[k])
            .join("|");
    }
    function entwurfLaufTat(L, E) {
        if (!E || E.wartet || !E.ein) return "wartet";
        return L && L.werk && L.werk.schluessel === entwurfLaufSchluessel(E.ein) ? "steht" : "baue";
    }
    // Selbsttest (Laden, O(1)): die Folge der Felder ändert den Schlüssel nicht, eine fehlende Eingabe wartet, ein neuer sha oder
    // ein neues Fenster baut, derselbe Schlüssel steht
    {
        const E = { ein: { sha: "a", fenster: 1 } }, k = entwurfLaufSchluessel(E.ein); // prettier-ignore
        if (k !== entwurfLaufSchluessel({ fenster: 1, sha: "a" }) || entwurfLaufTat({}, { wartet: "ruht" }) !== "wartet" || entwurfLaufTat({}, E) !== "baue" || entwurfLaufTat({ werk: { schluessel: k } }, E) !== "steht" || entwurfLaufTat({ werk: { schluessel: k } }, { ein: { sha: "b", fenster: 1 } }) !== "baue") // prettier-ignore
            throw new Error("samen-core.js: Selbsttest des Lebenslaufs (entwurfLaufSchluessel oder entwurfLaufTat)");
    }
    // (rein, NERV A240) DIE URSACHE EINES BAUS: eine Stelle mit festen Ursachen `s.p` (das Paar in der Einstellung der Seite)
    // verlangt einen Bau, den der Werker aus `p` rechnete (`ursache: "p"`); ein Bau aus `bindung(w)` reisst. O(1), still ohne `s.p`.
    // Grund: fluss 60,120 baute aus der Einstellung 5 der 6 gezeichneten Namen, aus `bindung(w)` der Weltruhe 3 (node, 17.12.)
    function entwurfLaufUrsacheReisst(s, m) {
        return !!(s && s.p && m && m.bau && m.ursache !== "p");
    }
    // Selbsttest (Laden, O(1)): feste Ursachen + Bau aus w feuert (Mutante „Werker ueberhoert q.p, ursache w“), + Bau aus p
    // schweigt, ohne feste Ursachen schweigt jeder Bau
    if (!entwurfLaufUrsacheReisst({ p: { Q: 1 } }, { bau: {}, ursache: "w" }) || !entwurfLaufUrsacheReisst({ p: { Q: 1 } }, { bau: {} }) || entwurfLaufUrsacheReisst({ p: { Q: 1 } }, { bau: {}, ursache: "p" }) || entwurfLaufUrsacheReisst({ w: {} }, { bau: {}, ursache: "w" })) // prettier-ignore
        throw new Error("samen-core.js: Selbsttest des Nervs der Ursache (entwurfLaufUrsacheReisst)");
    // (rein, NERV A248) DIE BINDUNG RUHT: w, p = bindung(w) und ihr Schlüssel sind ein Gedächtnis je Vorkommen über (s.w, s.p, weltTag);
    // n Neubindungen in ms ≥ 1000 reißen über ENTWURF_LAUF_BINDUNG_JE_S je Sekunde — dann reicht der Wirt je Bild ein neues w (Täter
    // wirt.stellen) und der Lauf bindet je Bild neu. Grund: die Linie der Welt band je Bild neu, _pegelUhr 0,23 → 0,67 ms (OMEN, 17.12.);
    // die Stelle der Linie wechselt ihre Lage höchstens je Sekunde (wasser-hydro _linieStelle)
    const ENTWURF_LAUF_BINDUNG_JE_S = 2;
    function entwurfLaufBindungReisst(n, ms) {
        return ms >= 1000 && n > (ENTWURF_LAUF_BINDUNG_JE_S * ms) / 1000;
    }
    // Selbsttest (Laden, O(1)): 60 Bindungen in 1 s feuern (Mutante „Lauf bindet je Bild neu“), 1 in 1 s schweigt, vor 1 s schweigt jeder
    if (!entwurfLaufBindungReisst(60, 1000) || entwurfLaufBindungReisst(1, 1000) || entwurfLaufBindungReisst(60, 500))
        throw new Error("samen-core.js: Selbsttest des Nervs der Bindung (entwurfLaufBindungReisst)");
    // (rein) DIE NÄHE EINES FENSTERS (feld-dsl `entwurfNaehe`): der Anteil der Bildhöhe, den das Fenster 2·halb im Abstand ab
    // füllt, höchstens 1; die STUFE ist ihr ganzer log2 (Williams 1983, „Pyramidal Parametrics“: eine Stufe = Faktor 2 der Schirmgröße)
    function entwurfLaufNaehe(halb, ab, fov) {
        return Math.min(1, halb / (Math.max(1, ab) * Math.tan(((fov || 60) * Math.PI) / 360)));
    }
    // (rein) DIE UHR IM EREIGNIS (kette.md Glied 3): ein Werk mit Beginn und Ende (weltBeginnTag · weltEndeTag der Bindung) zeigt sich
    // an seinem Höhepunkt (`weltHoehepunktTag`, sonst ein Drittel der Dauer), zur nächsten Stunde `uhr` (Bruchteil des Tags), wenn sie
    // in seiner Phase liegt (`weltHoehepunktStd`) — sonst am Höhepunkt; ein Werk ohne Fenster behält seinen Tag. → weltTag
    function entwurfHoehepunkt(bindung, w, uhr) {
        if (typeof w.weltTag !== "number") return w.weltTag;
        let q = bindung(w), tag0 = w.weltTag; // prettier-ignore
        if (Number.isFinite(q.weltHoehepunktTag)) q = bindung(Object.assign({}, w, { weltTag: (tag0 = q.weltHoehepunktTag) }));
        const [a, b, h] = [q.weltBeginnTag, q.weltEndeTag, q.weltHoehepunktTag];
        if (!(Number.isFinite(a) && b > a)) return tag0;
        const amHoch = h >= a && h <= b, tag = amHoch ? h : a + (b - a) / 3; // prettier-ignore
        const zurStunde = Math.round(tag - uhr) + uhr, halb = amHoch && q.weltHoehepunktStd > 0 ? (q.weltHoehepunktStd / 48) * 0.75 : amHoch ? 0 : 1; // prettier-ignore
        return zurStunde > a && zurStunde < b && Math.abs(zurStunde - tag) <= halb ? zurStunde : tag;
    }
    // DER LAUF DER SENKE „WERK AM ORT“ (A240, Koordinator 17.12.: „ein Lauf für jedes Werk am Ort“): Werker, Lebenslauf und Einbau
    // EINMAL — der Wirt (Welt, Skelett-Studio) reicht nur Quellen: { THREE, tsl, szene, quelle(auge, bau) → Felder des Einbaus
    // (himmel, sonne, e0, licht, pix, breite, hoehe, tiefe, tiefeBei, schnitt), stellen(seite, auge) → [{ id, ort, dreh, w, lage,
    // fenster { x, z, halb }, naehe, vorBoden, legen(bau) → { ort, dreh } }], uhr() → { tWelt, weltTag }, werker(quelle) → Worker,
    // melde(text), gebaut(werk, stelle) }. Je Art N Seiten (g), je Seite N Vorkommen (id); `aktiv(p, t)` der Seite schaltet (fehlt
    // es: immer an); der Schlüssel trägt g, sha, id, Fenster, Stufe der Nähe, Schnitt und w ohne die Uhr — ein Sprung der Uhr baut
    // nicht, ein neues Fenster baut; der Bau läuft im Werker, das alte Werk steht, bis das neue steht (Satz 8)
    // DER WERKER DES LAUFS (A248): ohne `wirt.werker` hebt der Kern die Quelle selbst als Modul-Werker — kein Wirt trägt einen eigenen;
    // `terminate` gibt die Blob-Adresse mit frei
    function entwurfLaufWerker(q) {
        const url = URL.createObjectURL(new Blob([q], { type: "text/javascript" }));
        const w = new Worker(url, { type: "module", name: "entwurf-lauf" });
        const ende = w.terminate.bind(w);
        w.terminate = () => (ende(), URL.revokeObjectURL(url));
        return w;
    }
    // DIE SENKE „GUSS AUF N ZELLEN“ (S6, kette.md §2): mit `wirt.senke === "guss"` ist ein Vorkommen ein GUSS (Klasse@Stufe oder
    // Zelle|Stufe|Auge), seine Stelle { id, w, auge, lage, naehe } — das Auge im Rahmen des Werks reicht die Stelle; der Lauf merkt
    // nur den Bau (`werk.bau`), kein Einbau, kein Setzen: legen tut der Wirt (samen-core belagLegen). Werker, Lebenslauf und
    // Gedächtnis bleiben die des Laufs — die Welt und das Skelett-Studio tragen keinen eigenen. DIE SENKE HÄNGT AM TEIL (S6,
    // Koordinator 18.12.): jedes Vorkommen einer Seite geht in den Lauf seiner Art — ein Vorkommen { art: "flaeche", teil, buch }
    // einer Seite, deren Lauf eine Linie ist (das Kiesbett des Flusses), ist ein Guss wie das Moos; der Teil reist als auge.teil
    // WO EINE FLÄCHE STEHT (S6): das Buch, das ihr VORKOMMEN nennt, trägt das Gesetz des Kerns beim Namen (gelaende-core.js
    // moosDeckung …); die Welt bietet je Gesetz EINEN Leser `_wo<Gesetz>(x, z, u)` in dem Buch, das es rechnet: u ∈ [0, 1) ist der
    // Wurf der Zelle, die Antwort das Gewicht, mit dem sie trägt, oder 0 — ob eine Zelle trägt, ist ein Gesetz des Buchs, nie des
    // Rufers. → { gesetz, leser, ursache } für das erste Wort des Buchs, dessen Leser die Welt bietet, sonst null — keine Tafel im
    // Stamm; `ursache` ist der Leser `_ursache<Gesetz>(x, z)` desselben Buchs (das Gewicht aus dem GESETZ des Ortes, nie aus dem
    // gezeichneten Bild: der Ort der Fläche aus den Ursachen, entwurfOrtAusUrsachen) oder null, wo das Buch keinen bietet
    function entwurfWoGesetz(buch, welt) {
        for (const n of String(buch || "").match(/[A-Za-z_]\w*/g) || []) {
            const N = n[0].toUpperCase() + n.slice(1), f = welt && welt["_wo" + N], u = welt && welt["_ursache" + N]; // prettier-ignore
            if (typeof f === "function") return { gesetz: n, leser: (x, z, w) => f.call(welt, x, z, w), ursache: typeof u === "function" ? (x, z) => u.call(welt, x, z) : null }; // prettier-ignore
        }
        return null;
    }
    // Selbsttest (Laden, O(1)): das Buch der Moos-Seite findet den Leser seines Gesetzes und reicht ihm den Wurf, ein Buch ohne
    // gebotenen Leser findet keinen (Mutante „Leser-Tafel moosDeckung“: ein Buch, das das Gesetz nicht nennt, fände ihn über eine
    // feste Tafel)
    {
        const welt = { _woMoosDeckung: (x, z, u) => (u < x / 10 ? x / 10 : 0), _ursacheMoosDeckung: (x) => x / 20 };
        const a = entwurfWoGesetz("gelaende-core.js moosDeckung × moosKlima", welt);
        const b = entwurfWoGesetz("gelaende-core.js flaecheGroessen (Boden)", Object.assign({ _woBoden: () => 1 }, welt));
        if (!a || a.gesetz !== "moosDeckung" || a.leser(5, 0, 0.2) !== 0.5 || a.leser(5, 0, 0.7) !== 0 || !a.ursache || a.ursache(5, 0) !== 0.25 || !b || b.gesetz !== "Boden" || b.ursache !== null || entwurfWoGesetz("gelaende-core.js flaecheGroessen (Boden)", welt) || entwurfWoGesetz("moosDeckung", null)) // prettier-ignore
            throw new Error("samen-core.js: Selbsttest der Auskunft WO (entwurfWoGesetz)");
    }
    function entwurfLauf(wirt) {
        const seiten = new Map(), vork = new Map(); // prettier-ignore
        const guss = wirt.senke === "guss";
        let auge = null;
        const jetzt = () => (globalThis.performance || Date).now();
        const werkWeg = (L) => {
            if (L.werk && !guss) entwurfWerkWeg(L.werk, wirt.szene);
            L.werk = null;
            L.bestellt = null;
        };
        const seiteWeg = (S) => {
            if (S.werker) S.werker.terminate();
            for (const f of S.antwort.values()) f({ fehler: "die Seite ging" });
            S.antwort.clear();
        };
        function antwort(L, S, schl, p, m) {
            if (L.bestellt !== schl || seiten.get(S.g) !== S) return;
            L.baut = 0;
            if (m.fehler) {
                L.fehler = String(m.fehler).split("\n")[0];
                if (m.fehler !== "die Seite ging") wirt.melde(`LAUF ${S.g}:${L.id}: build warf im Werker — ${L.fehler} · Täter die Seite (build)`); // prettier-ignore
                return;
            }
            const s = L.s;
            if (guss) {
                L.werk = { bau: m.bau, schluessel: schl, msWerker: jetzt() - L.seit, bauMs: 0, teile: null, G: null };
                L.fehler = null;
                L.bauten++;
                if (typeof wirt.gebaut === "function") wirt.gebaut(L.werk, s);
                return;
            }
            const O = typeof s.legen === "function" ? s.legen(m.bau) : null;
            // NERV (A240): eine Stelle mit festen Ursachen bekommt einen Bau aus genau ihnen — ein Werker, der `p` überhört (ein
            // Werker-Blob eines älteren Kerns), baut aus `bindung(w)`, und das Paar zeigt still die Welt statt der Seite
            if (entwurfLaufUrsacheReisst(s, m)) wirt.melde(`LAUF ${S.g}:${L.id}: der Werker baute aus bindung(w) (ursache ${m.ursache || "—"}), die Stelle trägt feste Ursachen p · Täter der Werker (entwurfWerkerQuelle)`); // prettier-ignore
            const F = Object.assign(wirt.quelle(auge, true), { auge, THREE: wirt.THREE, tsl: wirt.tsl, szene: wirt.szene, ort: s.ort, dreh: s.dreh || 0, vorBoden: s.vorBoden, bau: m.bau }, O); // prettier-ignore
            const alt = L.werk;
            L.werk = entwurfWerkBauen(S.K, S.W, p, F);
            L.werk.schluessel = schl;
            L.werk.msWerker = jetzt() - L.seit;
            L.fehler = null;
            if (alt) entwurfWerkWeg(alt, wirt.szene);
            L.bauten++;
            if (typeof wirt.gebaut === "function") wirt.gebaut(L.werk, s);
        }
        const lauf = {
            // die Seiten [{ g, sha, K, W, block, namen }]: eine neue Seite oder ein neuer sha bekommt ihren Werker, eine fehlende geht
            stoss(liste) {
                const neu = new Map((liste || []).map((s) => [s.g, s]));
                for (const [g, S] of seiten) if (!neu.has(g) || neu.get(g).sha !== S.sha) (seiteWeg(S), seiten.delete(g)); // prettier-ignore
                for (const s of neu.values()) {
                    if (seiten.has(s.g)) continue;
                    const S = Object.assign({}, s, { bindung: (s.W && s.W.bindung) || s.K.bindung || ((w) => w), antwort: new Map(), id: 0 }); // prettier-ignore
                    S.werker = (wirt.werker || entwurfLaufWerker)(entwurfWerkerQuelle(s.block, s.namen || entwurfBlockNamen(s.block)));
                    S.werker.onmessage = (ev) => {
                        const f = S.antwort.get(ev.data && ev.data.id);
                        if (f) (S.antwort.delete(ev.data.id), f(ev.data));
                    };
                    S.werker.onerror = (ev) => {
                        for (const f of S.antwort.values()) f({ fehler: "der Werker bricht — " + ((ev && ev.message) || ev) });
                        S.antwort.clear();
                    };
                    seiten.set(s.g, S);
                }
                for (const [k, L] of vork) if (!seiten.has(L.g)) (werkWeg(L), vork.delete(k)); // prettier-ignore
            },
            // je Bild: die Stellen jeder Seite, die Tat je Vorkommen (wartet · steht · baue), bewege/UMWELT/Einheit am stehenden Werk
            takt(a) {
                auge = a;
                const U = (wirt.uhr && wirt.uhr()) || {};
                const da = new Set();
                for (const S of seiten.values()) {
                    for (const s of wirt.stellen(S, a) || []) {
                        const k = S.g + ":" + s.id;
                        da.add(k);
                        let L = vork.get(k);
                        if (!L) vork.set(k, (L = { g: S.g, id: s.id, werk: null, baut: 0, bauten: 0, bestellt: null, tat: null }));
                        L.s = s;
                        // feste Ursachen (A240): eine Stelle mit `s.p` (das Paar: dieselben Ursachen wie die Seite in ihrer Einstellung)
                        // baut und setzt aus genau ihnen — sonst band der Lauf `bindung(s.w)` der Welt und das Paar verlor, was die
                        // Seite dort baut (fluss 60,120: 5 Namen aus der Einstellung, 3 aus der Ruhe der Welt, node 17.12.)
                        // GEDÄCHTNIS je Vorkommen (A248): w, p und ihr Text sind eine Funktion von (s.w, s.p, weltTag) — die Bindung
                        // läuft, wenn eine Eingabe wechselt, nie je Bild (die Linie der Welt band 0,4 ms je Bild neu, OMEN 17.12.)
                        const wTag = Number.isFinite(U.weltTag) ? U.weltTag : null;
                        if (L.wQ !== s.w || L.pQ !== s.p || L.wTag !== wTag) {
                            // der Nerv zählt nur den Wechsel der STELLE (s.w, s.p): die Uhr bindet ein Ereignis je Bild neu, weil
                            // p.t ihre Funktion ist (A249: der Vulkan bewegt aus p.t) — ein neues w je Bild bleibt der Täter des Wirts
                            const stelle = L.wQ !== s.w || L.pQ !== s.p;
                            const w0 = Object.assign({}, s.w);
                            if (wTag != null) w0.weltTag = wTag;
                            // der Schlüssel des Baus trägt die Stelle ohne Uhr: sein Text entsteht nur, wenn die Stelle wechselt
                            if (stelle || L.wText == null) L.wText = JSON.stringify(s.p ? { p: s.p } : Object.assign({}, w0, { weltTag: 0, tWelt: 0 })); // prettier-ignore
                            Object.assign(L, { wQ: s.w, pQ: s.p, wTag, w: w0, p: s.p ? Object.assign({}, s.p) : S.bindung(w0) }); // prettier-ignore
                            const t = jetzt();
                            if (stelle && !(L.bindN >= 0 && t - L.bindSeit < 1000)) {
                                if (L.bindN >= 0 && entwurfLaufBindungReisst(L.bindN, t - L.bindSeit)) wirt.melde(`LAUF ${S.g}:${s.id}: ${L.bindN} Bindungen in ${Math.round(t - L.bindSeit)} ms (Soll ≤ ${ENTWURF_LAUF_BINDUNG_JE_S} je s) — der Wirt reicht je Bild ein neues w · Täter wirt.stellen`); // prettier-ignore
                                Object.assign(L, { bindN: 0, bindSeit: t });
                            }
                            if (stelle) L.bindN++;
                        }
                        const w = L.w;
                        const p = L.p;
                        const an = typeof S.K.aktiv !== "function" || S.K.aktiv(p, p.t) > 1e-6;
                        const F = Object.assign(guss ? {} : wirt.quelle(a, false), { auge: a, ort: s.ort, lage: s.lage || null }); // prettier-ignore
                        const fe = s.fenster;
                        const naehe = s.naehe != null ? s.naehe : fe && fe.halb > 0 ? entwurfLaufNaehe(fe.halb, Math.hypot(a.position.x - fe.x, a.position.z - fe.z), a.fov) : null; // prettier-ignore
                        if (naehe != null) F.naehe = naehe;
                        // A250: der Schlüssel trägt Fenster UND Stufe der Uhr (ein Gedächtnis trägt jede Eingabe) — sonst bliebe das Werk nach einem Fenster-Wechsel in derselben Stufe auf der alten Lage
                        const beginn = Number.isFinite(p.weltBeginnTag) ? Math.round(p.weltBeginnTag * 1e3) : null;
                        const fenster = fe ? (beginn == null ? `${fe.x}:${fe.z}` : `${fe.x}:${fe.z}@${beginn}`) : beginn == null ? 0 : beginn; // prettier-ignore
                        const E = an ? { ein: { g: S.g, sha: S.sha, id: s.id, fenster, stufe: naehe == null ? "-" : Math.floor(Math.log2(naehe) + 1e-9), schnitt: F.schnitt || 0, w: L.wText } } : { wartet: "ruht" }; // prettier-ignore
                        L.tat = entwurfLaufTat(L, E);
                        if (L.tat === "wartet") {
                            werkWeg(L);
                            continue;
                        }
                        const schl = E.ein && entwurfLaufSchluessel(E.ein);
                        if (L.tat === "baue" && L.bestellt !== schl) {
                            const A = guss ? s : entwurfWerkBauArgs(F), id = ++S.id; // prettier-ignore
                            Object.assign(L, { bestellt: schl, baut: id, seit: jetzt() });
                            L.zug = new Promise((ok) => S.antwort.set(id, (m) => ok(antwort(L, S, schl, p, m))));
                            S.werker.postMessage({ id, w, p: s.p ? p : null, auge: A.auge, lage: A.lage, nurWerk: !F.schnitt });
                        }
                        if (!L.werk || guss) continue;
                        // der Fuß der Stelle ist eine Funktion des Bodens (A249, das Ereignis): wandert er, wandert das Werk im selben Bild
                        if (s.ort && Number.isFinite(s.ort.y)) entwurfWerkOrt(L.werk, s.ort.y);
                        if (Number.isFinite(U.tWelt)) F.tWelt = U.tWelt;
                        const riss = entwurfWerkSetzen(L.werk, S.K, S.W, p, F);
                        if (riss && L.riss !== riss) wirt.melde(`LAUF ${S.g}:${s.id}: ${riss}`);
                        L.riss = riss;
                    }
                }
                for (const [k, L] of vork) if (!da.has(k)) (werkWeg(L), vork.delete(k)); // prettier-ignore
            },
            // → Promise, wenn jeder bestellte Bau steht (oder warf)
            warte() {
                return Promise.all([...vork.values()].map((L) => (L.baut ? L.zug : null)));
            },
            weg() {
                for (const L of vork.values()) werkWeg(L);
                vork.clear();
                for (const S of seiten.values()) seiteWeg(S);
                seiten.clear();
            },
            // je Vorkommen: Tat, Schlüssel des stehenden Werks, bauMs (Hauptfaden), msWerker (Bestellung bis Antwort), Teile n von m
            stand() {
                return [...vork.values()].map((L) => ({ g: L.g, id: L.id, tat: L.tat, schluessel: L.werk ? L.werk.schluessel : null, baut: !!L.baut, bauten: L.bauten, bauMs: L.werk ? Math.round(L.werk.bauMs) : null, msWerker: L.werk ? Math.round(L.werk.msWerker) : null, teile: L.werk ? L.werk.teile : null, fehler: L.fehler || null, G: L.werk ? L.werk.G : null, p: L.p || null })); // prettier-ignore
            },
        };
        return lauf;
    }
    // der sha eines Kern-Blocks: SHA-256 seines Texts, die ersten 6 Bytes hex (der Schlüssel des Gedächtnisses der Welt) → Promise
    function entwurfKernHash(block) {
        return globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(block)).then((b) => Array.from(new Uint8Array(b).slice(0, 6), (x) => x.toString(16).padStart(2, "0")).join("")); // prettier-ignore
    }
    // (rein) DIE NETZE EINES BAUS (A147): `build(p, naehe, true)` einer Seite ohne `zeichne` und ohne Einbau legt ihre Körper als
    // getypte Felder ab — Ecken (pos · position · positionen, Vielfaches von 3), Dreiecke (idx · index · indizes), Normalen gleicher
    // Länge, Instanzen (matrizen · inst, Vielfaches von 16) über einer Vorlage (netz · form · koerper). Die Form ist die Liste dieser
    // Netze bis Tiefe 4; ein Index über die Ecken hinaus fällt (dann ist das Feld verschränkt, kein Netz). Leer: build trägt kein Netz.
    const FORM_POS = ["pos", "position", "positionen"],
        FORM_IDX = ["idx", "index", "indizes"],
        FORM_NOR = ["nor", "nrm", "normal", "normalen"],
        FORM_INST = ["matrizen", "inst"],
        FORM_VORLAGE = ["netz", "form", "koerper"];
    function formNetz(o) {
        const feld = (namen, ok) => namen.map((k) => o[k]).find((v) => ArrayBuffer.isView(v) && ok(v));
        const pos = feld(FORM_POS, (v) => v.length >= 9 && v.length % 3 === 0);
        if (!pos) return null;
        const idx = feld(FORM_IDX, (v) => v.length >= 3) || null;
        if (idx) for (let i = 0, n = pos.length / 3; i < idx.length; i++) if (idx[i] >= n) return null;
        return { pos, idx, nor: feld(FORM_NOR, (v) => v.length === pos.length) || null };
    }
    function formSchichten(b) {
        const aus = [],
            gesehen = new Set();
        (function lauf(o, pfad, tiefe) {
            if (!o || typeof o !== "object" || ArrayBuffer.isView(o) || gesehen.has(o) || tiefe > 4) return;
            gesehen.add(o);
            const netz = formNetz(o);
            if (netz) return void aus.push(Object.assign({ name: pfad, inst: null }, netz));
            const m = FORM_INST.map((k) => o[k]).find((v) => ArrayBuffer.isView(v) && v.length >= 16 && v.length % 16 === 0);
            const v = m && FORM_VORLAGE.map((k) => (o[k] && typeof o[k] === "object" ? formNetz(o[k]) : null)).find(Boolean);
            if (v) return void aus.push(Object.assign({ name: pfad }, v, { inst: m }));
            for (const k of Object.keys(o)) lauf(o[k], pfad ? pfad + "." + k : k, tiefe + 1);
        })(b, "", 0);
        return aus;
    }
    // (rein) der Wert eines Parameter-Eintrags: wert · szene · value · default · Mitte des Bereichs (vorher entwurf-saug, A147)
    function parameterWert(e) {
        if (typeof e === "number" || typeof e === "string" || typeof e === "boolean") return e;
        if (!e || typeof e !== "object") return e;
        for (const k of ["wert", "szene", "value", "scene", "default", "def"]) if (e[k] !== undefined) return e[k];
        const b = e.bereich || e.range;
        if (Array.isArray(b) && b.length >= 2) return (b[0] + b[1]) / 2;
        return undefined;
    }
    // (rein) die Parameter-Tafel → p; auch die Zeile als Tupel [Name, min, max, Quelle, Wert] (platz1, A97)
    function parameterP(T, ns) {
        const p = {};
        const tupel = (e) => Array.isArray(e) && typeof e[0] === "string";
        const zahlen = (e) => e.filter((x) => typeof x === "number");
        if (Array.isArray(T)) for (const e of T) if (tupel(e)) p[e[0]] = typeof e[e.length - 1] === "number" && zahlen(e).length > 2 ? e[e.length - 1] : zahlen(e).length >= 2 ? (zahlen(e)[0] + zahlen(e)[1]) / 2 : zahlen(e)[0]; else p[e.name || e.id] = parameterWert(e); // prettier-ignore
        else if (T && typeof T === "object") for (const k of Object.keys(T)) p[k] = parameterWert(T[k]);
        return parameterVorgabe(ns, p);
    }
    // (rein) DIE VORGABE DER LEEREN ZEILE (platz6, C14): trägt eine Zeile `wert: null`, gibt das Werk den Wert aus seiner Heimat
    // (`szene(w)` oder `standard(w)` des Entwurfs) — nur wo eine Zeile leer ist und die Vorgabe jede leere Zeile endlich füllt → p
    function parameterVorgabe(ns, p) {
        const leer = Object.keys(p).filter((k) => p[k] === null);
        const geber = ns && ["szene", "standard"].map((n) => ns[n]).find((f) => typeof f === "function");
        if (!leer.length || !geber) return p;
        const w = {};
        for (const k of Object.keys(p)) if (p[k] !== null) w[k] = p[k];
        let v;
        try {
            v = geber(w);
        } catch (e) {
            return p;
        }
        return v && typeof v === "object" && leer.every((k) => Number.isFinite(v[k])) ? Object.assign({}, p, v) : p;
    }
    // DER LEIB AUS DER SAAT (ZERFALL masse „Saat (Alter, Geschlecht)“, alterWochen „Jahreszeit (Frischzeit März–Mai) · Saat“): der
    // Tote eines Bestands mit festem Jahres-Überleben S stirbt im Lebensjahr n = ⌊ln u / ln S⌋ (geometrisch; Toïgo et al. 2008,
    // J Wildl Manage 72(7): Sus scrofa jährliche Sterblichkeit > 50 %, gleich über Alter und Geschlecht → S = 0,5), geboren im
    // Frühling (Phase 0 der Welt-Uhr) — sein Alter ist n + Phase. M∞ liegt im Band der Kohorten (Douhard, Gamelon et al. 2021, Ecol
    // Evol, Gompertz Châteauvillain: ♂ 70,41–158,89 kg, ♀ 48,54–80,56 kg); die Masse zur Zeit rechnet das EINE Wachstum der Welt
    const LEIB_SAAT = Object.freeze({
        wildschwein: Object.freeze({ S: 0.5, mInf: Object.freeze([[48.54, 80.56], [70.41, 158.89]]) }),
    });
    function saatMisch(s, k) {
        let h = (s ^ Math.imul(k, 0x9e3779b1)) >>> 0;
        h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
        h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    }
    // leibAusSaat(gattung, saat, phase) → { alterJahre, mInf, maennlich } | null (Gattung ohne Band)
    function leibAusSaat(gattung, saat, phase) {
        const L = LEIB_SAAT[gattung];
        if (!L || !Number.isFinite(saat) || !Number.isFinite(phase)) return null;
        const s = saat >>> 0,
            n = Math.floor(Math.log(1 - saatMisch(s, 1)) / Math.log(L.S)),
            maennlich = saatMisch(s, 2) < 0.5,
            b = L.mInf[maennlich ? 1 : 0];
        return { alterJahre: n + (((phase % 1) + 1) % 1), mInf: b[0] + (b[1] - b[0]) * saatMisch(s, 3), maennlich };
    }
    function fadenAm(r) {
        const f = r && FADEN[r.name];
        return f && f.einheit === r.einheit ? f : null;
    }
    function fadenWert(r, f, roh) {
        const v = f.achse ? (Array.isArray(r.achse) && r.achse.length && Number.isFinite(roh) ? zeitAchse(r.achse, roh) : NaN) : roh * f.k;
        const b = r.bereich;
        return b ? Math.min(b[1], Math.max(b[0], v)) : v;
    }
    // entfalte(PARAMETER, feld, p) → { p, faeden }: p trägt je Faden den Wert des Felds, sonst die Vorgabe; faeden nennt sie
    function entfalte(PARAMETER, feld, p) {
        const aus = Object.assign({}, p);
        const faeden = [];
        for (const r of PARAMETER || []) {
            const f = fadenAm(r);
            if (!f || !feld || feld[f.feld] === undefined) continue;
            aus[r.name] = fadenWert(r, f, feld[f.feld]);
            faeden.push({ name: r.name, feld: f.feld, roh: feld[f.feld], wert: aus[r.name] });
        }
        return { p: aus, faeden };
    }
    // Nerv (O(1) je Faden, auf dem Wert, den der Bau ohnehin setzt): ein Feld-Wert, der keine Zahl ist, oder ein gesetzter Wert,
    // der nicht der Faden seines Felds ist (außerhalb des Bereichs, eine Szenen-Zahl statt des Orts) — null, wenn er hält
    function fadenBruch(r, roh, wert) {
        const f = fadenAm(r);
        if (!f) return { was: "faden", wert: r ? r.name : null, band: Object.keys(FADEN) };
        if (!Number.isFinite(roh)) return { was: "feld", wert: roh, band: [f.feld] };
        const soll = fadenWert(r, f, roh);
        if (!(Math.abs(wert - soll) <= 1e-9 * Math.max(1, Math.abs(soll)))) return { was: "wert", wert, band: [soll, soll] };
        return null;
    }
    // Selbsttest (Laden, O(1)): Zerfall bei 22,1 °C Luft und Stunde 0,654 trägt 22,1 °C und 15,7 h; die Szene (17 °C) schweigt
    // nicht, ein Feld ohne Zahl feuert, ein Faden auf fremder Einheit gilt nicht
    {
        const P = [
            { name: "temperatur", einheit: "°C", bereich: [-5, 38], wert: 17 },
            { name: "tageszeit", einheit: "h", bereich: [0, 24], wert: 19.2 },
            { name: "masse", einheit: "kg", bereich: [0.75, 150], wert: 2.4 },
        ];
        const e = entfalte(P, { tLuftC: 22.1, stunde: 0.654 }, { temperatur: 17, tageszeit: 19.2, masse: 2.4 });
        const riss = [];
        if (e.p.temperatur !== 22.1 || Math.abs(e.p.tageszeit - 15.696) > 1e-9 || e.p.masse !== 2.4 || e.faeden.length !== 2) riss.push("die Fäden des Zerfalls");
        if (fadenBruch(P[0], 22.1, 22.1)) riss.push("ein gehaltener Faden feuert");
        if (!fadenBruch(P[0], 22.1, 17) || !fadenBruch(P[0], NaN, 17)) riss.push("Szenen-Zahl oder Feld ohne Zahl schweigt");
        if (fadenAm({ name: "temperatur", einheit: "K" }) || entfalte(P, { tLuftC: 99 }, {}).p.temperatur !== 38) riss.push("Einheit oder Bereich");
        // der Leib: im ersten Lebensjahr stirbt 1 − S = 0,5 ± 0,08 der Saaten, M∞ im Band des Geschlechts, Alter = n + Phase
        let jung = 0;
        for (let s = 1; s <= 512; s++) {
            const l = leibAusSaat("wildschwein", s, 0.25),
                b = LEIB_SAAT.wildschwein.mInf[l.maennlich ? 1 : 0];
            if (l.alterJahre < 1) jung++;
            if (l.mInf < b[0] || l.mInf > b[1] || ((l.alterJahre - 0.25) % 1) !== 0) riss.push("Leib der Saat " + s);
        }
        if (Math.abs(jung / 512 - 0.5) > 0.08 || leibAusSaat("einhorn", 1, 0) !== null) riss.push("Überleben " + jung + "/512 oder fremde Gattung");
        // die Epoche: 1300 liegt nach dem Tretrad (1220) vor der Hydraulik (1846) → Stufe 1,x; 2000 nach 1996 → 6; ohne Achse kein Wert
        const E = { name: "epoche", einheit: "Stufe", bereich: [0, 6], achse: [-25, 1220, 1846, 1853, 1880, 1903, 1996] };
        const ep = (j) => entfalte([E], { jahrOrt: j }, {}).p.epoche;
        if (Math.floor(ep(1300)) !== 1 || ep(2000) !== 6 || fadenBruch(E, 1300, ep(1300)) || !Number.isNaN(fadenWert({ name: "epoche" }, FADEN.epoche, 1300))) riss.push("die Epoche am Ort");
        if (riss.length) throw new Error("samen-core.js: Selbsttest der Fäden — " + riss.join(" · "));
    }

    // DIE SAAT DER EINGANGS-WELT (Welle saat-argument): die Wurzel der Welt, die ohne genannte Saat geboren wird (brandneuer
    // Spieler, ein Save ohne Saat) — hier EINMAL, weil Seite, Faden und Studio sie lesen. Ihr EINER Leser in der Welt ist das Heil
    // (`_weltMetaHeil`, stamm/speicher-welten.js); kein Leser der Saat ersetzt eine fehlende still durch sie.
    const EINGANG = "anazh-realm-seed";

    root.__samenCore = Object.freeze({
        EINGANG: EINGANG,
        ALTER_EINHEIT: ALTER_EINHEIT,
        ALTER_TERM: ALTER_TERM,
        ALTER_STUFE: ALTER_STUFE,
        alterMassstab: alterMassstab,
        alterInEinheit: alterInEinheit,
        alterTraeger: alterTraeger,
        alterWert: alterWert,
        alterStufeNeu: alterStufeNeu,
        alterBruch: alterBruch,
        FADEN: FADEN,
        WELT_SPRACHE: WELT_SPRACHE,
        MORRIS: MORRIS,
        ursachenDerTafel: ursachenDerTafel,
        formFlach: formFlach,
        formWeicht: formWeicht,
        feldRufer: feldRufer,
        morrisGang: morrisGang,
        achseNennt: achseNennt,
        entwurfKernBlock: entwurfKernBlock,
        entwurfWeltBlock: entwurfWeltBlock,
        entwurfEinKern: entwurfEinKern,
        entwurfEinstellung: entwurfEinstellung,
        entwurfPaarRahmen: entwurfPaarRahmen,
        entwurfSonneGier: entwurfSonneGier,
        entwurfSonneHaelt: entwurfSonneHaelt,
        entwurfSonneDerBuehne: entwurfSonneDerBuehne,
        entwurfSichtLicht: entwurfSichtLicht,
        schattenFensterSicht: schattenFensterSicht,
        schattenFensterHaelt: schattenFensterHaelt,
        STANDPUNKT_SICHT: STANDPUNKT_SICHT,
        standpunkt: standpunkt,
        standpunktPruefe: standpunktPruefe,
        standpunktHaelt: standpunktHaelt,
        entwurfGroesseAm: entwurfGroesseAm,
        entwurfGroessenRuhe: entwurfGroessenRuhe,
        ENTWURF_BUECHER: ENTWURF_BUECHER,
        entwurfBuecher: entwurfBuecher,
        entwurfSpiegelSaetze: entwurfSpiegelSaetze,
        entwurfSpiegel: entwurfSpiegel,
        entwurfSpiegelHaelt: entwurfSpiegelHaelt,
        entwurfBlockNamen: entwurfBlockNamen,
        entwurfTiefeHaelt: entwurfTiefeHaelt,
        entwurfModulQuelle: entwurfModulQuelle,
        entwurfPixel: entwurfPixel,
        entwurfPixelHaelt: entwurfPixelHaelt,
        entwurfVorkommen: entwurfVorkommen,
        ENTWURF_RUFT: ENTWURF_RUFT,
        entwurfTeile: entwurfTeile,
        entwurfWerkerQuelle: entwurfWerkerQuelle,
        entwurfHimmelRufer: entwurfHimmelRufer,
        entwurfHimmelNimm: entwurfHimmelNimm,
        entwurfLinieLage: entwurfLinieLage,
        entwurfLinieLageSchritte: entwurfLinieLageSchritte,
        entwurfLinieFensterSchritte: entwurfLinieFensterSchritte,
        entwurfSchritteZiehen: entwurfSchritteZiehen,
        entwurfSchritteScheibe: entwurfSchritteScheibe,
        LINIE_SCHEIBE: LINIE_SCHEIBE,
        linieScheibeHaelt: linieScheibeHaelt,
        LAUF_DER_SEITE: LAUF_DER_SEITE,
        NAHT: NAHT,
        nahtHaelt: nahtHaelt,
        laufWahl: laufWahl,
        laufUrsachen: laufUrsachen,
        laufUrsacheHaelt: laufUrsacheHaelt,
        entwurfOrtAusUrsachen: entwurfOrtAusUrsachen,
        entwurfGliedPose: entwurfGliedPose,
        gliedPoseHaelt: gliedPoseHaelt,
        reiseOrtFehlt: reiseOrtFehlt,
        laufUrsachenDesOrts: laufUrsachenDesOrts,
        laufSchwachHaelt: laufSchwachHaelt,
        laufKlima: laufKlima,
        laufKlimaHaelt: laufKlimaHaelt,
        laufBreiteImBand: laufBreiteImBand,
        bahnKruemmung: bahnKruemmung,
        entwurfLinieStelle: entwurfLinieStelle,
        einstellungArtPose: einstellungArtPose,
        einstellungLauf: einstellungLauf,
        entwurfLinieNaht: entwurfLinieNaht,
        entwurfLinieHaelt: entwurfLinieHaelt,
        entwurfLinieWasser: entwurfLinieWasser,
        entwurfLinieFall: entwurfLinieFall,
        entwurfLinieTiefe: entwurfLinieTiefe,
        ENTWURF_LAESST: ENTWURF_LAESST,
        entwurfFlaecheHaelt: entwurfFlaecheHaelt,
        entwurfUmweltHaelt: entwurfUmweltHaelt,
        entwurfWerkBauen: entwurfWerkBauen,
        entwurfDreiecke: entwurfDreiecke,
        entwurfWerkBauArgs: entwurfWerkBauArgs,
        entwurfRuf: entwurfRuf,
        entwurfPufferPlan: entwurfPufferPlan,
        entwurfPufferFalten: entwurfPufferFalten,
        belagSprosse: belagSprosse,
        belagNaehe: belagNaehe,
        belagBudget: belagBudget,
        belagBudgetRiss: belagBudgetRiss,
        belagMass: belagMass,
        flaecheForm: flaecheForm,
        flaecheHautHaelt: flaecheHautHaelt,
        belagGuss: belagGuss,
        belagGrundDreiecke: belagGrundDreiecke,
        belagGrundRiss: belagGrundRiss,
        belagNahAuge: belagNahAuge,
        KAMERA_NAH: KAMERA_NAH,
        kameraNah: kameraNah,
        kameraNahRiss: kameraNahRiss,
        belagNahBlick: belagNahBlick,
        entwurfAugeAmP: entwurfAugeAmP,
        belagNahD: belagNahD,
        belagLegen: belagLegen,
        belagZeichne: belagZeichne,
        belagAuge: belagAuge,
        entwurfWerkOrt: entwurfWerkOrt,
        entwurfWerkSetzen: entwurfWerkSetzen,
        entwurfWerkWeg: entwurfWerkWeg,
        entwurfLaufSchluessel: entwurfLaufSchluessel,
        entwurfLaufTat: entwurfLaufTat,
        entwurfLaufUrsacheReisst: entwurfLaufUrsacheReisst,
        entwurfLaufBindungReisst: entwurfLaufBindungReisst,
        entwurfLauf: entwurfLauf,
        entwurfWoGesetz: entwurfWoGesetz,
        entwurfLaufNaehe: entwurfLaufNaehe,
        entwurfHoehepunkt: entwurfHoehepunkt,
        entwurfKernHash: entwurfKernHash,
        formSchichten: formSchichten,
        parameterWert: parameterWert,
        parameterP: parameterP,
        parameterVorgabe: parameterVorgabe,
        fadenAm: fadenAm,
        entfalte: entfalte,
        fadenBruch: fadenBruch,
        LEIB_SAAT: LEIB_SAAT,
        leibAusSaat: leibAusSaat,
        mulberry32: mulberry32,
        mulberrySchritt: mulberrySchritt,
        samenHash: samenHash,
        salzStrom: salzStrom,
        samenStrom: samenStrom,
        samenStromRoh: samenStromRoh,
        samenStromSchritt: samenStromSchritt,
        xorshiftStrom: xorshiftStrom,
        haarStrom: haarStrom,
        samenSaat: samenSaat,
        samenBaum: samenBaum,
        mischeMurmur: mischeMurmur,
        mischeLowbias: mischeLowbias,
        samenOrt: samenOrt,
        ORT_VEKTOR: ORT_VEKTOR,
        samenOrtProbe: samenOrtProbe,
        ZEIT_GESETZ: ZEIT_GESETZ,
        zeitLage: zeitLage,
        zeitKurve: zeitKurve,
        zeitAchse: zeitAchse,
        zeitStufe: zeitStufe,
        epocheVon: epocheVon,
        zeitKnotenBruch: zeitKnotenBruch,
        zeitJahr: zeitJahr,
        zeitPhase: zeitPhase,
        zeitTafel: zeitTafel,
        STAND_GESETZ: STAND_GESETZ,
        standVermoegen: standVermoegen,
        standStufe: standStufe,
        standReichAnteil: standReichAnteil,
        standBruch: standBruch,
        STAND_PFLEGE: STAND_PFLEGE,
        standPflege: standPflege,
        standPflegeBruch: standPflegeBruch,
        STAND_SCHADEN: STAND_SCHADEN,
        standSchaden: standSchaden,
        standSchadenBruch: standSchadenBruch,
        STAND_LOS: STAND_LOS,
        standLos: standLos,
        standLosVerhaeltnis: standLosVerhaeltnis,
        standLosBruch: standLosBruch,
        VERSION: VERSION,
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt
    });
})(typeof self !== "undefined" ? self : globalThis);
