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
// Eine neue Art kommt nur mit festem Vektor in `ORT_VEKTOR` hierher — heute elf Arten (gitter · planet · netz · paar · sinus · sinusRaster · totholz · locke · haarTon · stummel · blatt).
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
        h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
        return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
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
    });
    function ortVektor(art) {
        const f = samenOrt[art];
        let p = 2166136261;
        for (let n = 0; n < 1000; n++) {
            const a = n * 7 - 300,
                b = n * 13 - 500,
                c = n % 11,
                s = Math.imul(n + 1, 0x9e3779b1) >>> 0;
            let v;
            if (art === "gitter") v = f(s, a, b, c);
            else if (art === "planet") v = f(s, a, b, c);
            else if (art === "netz") v = f(s, a, b, c, n);
            else if (art === "paar" || art === "locke") v = f(s, a);
            else if (art === "totholz") v = f(s, a, b);
            else if (art === "haarTon") v = f(s);
            else v = f(a * 0.37, b * 0.11, c * 1.3);
            const u = v < 1 ? Math.floor(v * 4294967296) >>> 0 : v >>> 0;
            p = Math.imul(p ^ u, 16777619);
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
    for (const art of ["gitter", "planet", "netz", "paar", "totholz", "locke", "haarTon"]) {
        const ist = ortVektor(art);
        if (ist !== ORT_VEKTOR[art])
            throw new Error("samen-core: der Orts-Zufall `" + art + "` weicht vom festen Vektor ab (" + ist + " ≠ " + ORT_VEKTOR[art] + ")");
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
        VERSION: VERSION,
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt
    });
})(typeof self !== "undefined" ? self : globalThis);
