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
    });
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

    // DIE SAAT DER EINGANGS-WELT (Welle saat-argument): die Wurzel der Welt, die ohne genannte Saat geboren wird (brandneuer
    // Spieler, ein Save ohne Saat) — hier EINMAL, weil Seite, Faden und Studio sie lesen. Ihr EINER Leser in der Welt ist das Heil
    // (`_weltMetaHeil`, stamm/speicher-welten.js); kein Leser der Saat ersetzt eine fehlende still durch sie.
    const EINGANG = "anazh-realm-seed";

    root.__samenCore = Object.freeze({
        EINGANG: EINGANG,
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
        VERSION: VERSION,
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt
    });
})(typeof self !== "undefined" ? self : globalThis);
