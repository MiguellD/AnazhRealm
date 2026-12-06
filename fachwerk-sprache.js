// AnazhRealm — fachwerk-sprache.js: die Sprache (Sprach-Baum, Lautwandel, Mundart, Namen, Wort, Satz und Silben) — eine Familie von fachwerk-core.js (dort der Namensraum und die Naht der
// Familien). Wörtlich umgezogen aus fachwerk-core.js (SPRACHE_GESETZ … sprachSilben; scripts/kern-umzug.cjs --naht):
// kein Name ist geändert — was sie vom Buch und den anderen Familien liest, bindet die Naht. Lädt VOR fachwerk-core.js (Manifest `scripts`).
(function (root) {
    "use strict";
    // DIE NAHT DER FAMILIEN (fachwerk-core.js schließt sie): die Namen des Buchs und der anderen Familien, gebunden beim Laden und noch
    // einmal, wenn fachwerk-core.js als letzte Datei steht.
    const N = root.__fachwerkNaht || (root.__fachwerkNaht = { binde: [] });
    // der Zugriff beim Namen, kopiert aus fachwerk-core.js (er liest den globalen Namen je Ruf, auch beim Laden)
    function samenKern() {
        var S = root.__samenCore;
        if (!S) throw new Error("fachwerk-core: der Samen-Kern fehlt (samen-core.js lädt vor jedem Kern)");
        return S;
    }
    // DIE SPRACHE DES ORTS (kultur-aus-klima, Karte 2 mensch.kultur.sprache#1–#3): die Lautgestalt jedes Namens ist eine FUNKTION der
    // Kultur-Region und des Samens des Orts — EIN Gesetz für den Ortsnamen (`ORTSNAME`) und die Namen seiner Leute (der Wirt
    // `_bewohnerLauf` über `sprachName`), darum klingen Ort und Leute einer Region verwandt. Keine Namens-Liste, kein Wörterbuch.
    //  · DIE FAMILIE ist die Region: ihr phonotaktisches Gesetz nach den Klassen der Typologie (WALS, Maddieson 2013: 12A Silbenbau
    //    einfach (C)V · mäßig · komplex; 1A die Größe des Konsonanten-Inventars; 2A die Zahl der Vokal-Qualitäten) — der Anlaut, der
    //    zweigliedrige Anlaut (`cluster`: die Sonorität steigt zum Vokal, Clements 1990), die Vokale, die Koda in der Silbe und am
    //    Wortende, die Verdopplung zwischen Vokalen (`doppel`), der Vokal der unbetonten Folgesilbe (`neben`). Jedes Inventar steht
    //    nach seiner Häufigkeit; gezogen wird nach dem Rang (Gewicht 1/r: die Laut-Häufigkeiten der Sprachen folgen einer Rang-
    //    Verteilung, Sigurd 1968, Tambovtsev & Martindale 2007). Aus dem Gesetz der Familie wächst ihre URSPRACHE: die Grundwörter der
    //    Orte (Siedlung, Wasser, Berg, Feld, Wald, Burg) und das Wort für das Haus (die Endung der Familiennamen).
    //  · DIE SPRACHE ist ein Blatt im Stammbaum der Familie (Tiefe `SPRACH_BAUM.tiefe`, der Same des Orts wählt das Blatt): jeder Knoten
    //    auf dem Weg von der Wurzel erneuert EIN Lautgesetz aus der Drift seiner Familie (`wandel`, Sapir 1921), in der Folge des Wegs —
    //    ausnahmslos auf jedes Wort (Osthoff & Brugmann 1878). Darum sind die Wörter verwandter Sprachen Kognaten (Ursprache → Tochter
    //    über die Lautgesetze), und Schwestern teilen die Neuerungen ihres Ahnen: der Stammbaum ist aus den Wortlisten lesbar.
    //    Die Lautgesetze sind die häufigsten der Sprachgeschichte (Campbell 2013, Kap. 2; Kümmel 2007): Auslautverhärtung,
    //    Lenisierung zwischen Vokalen, Apokope, Hebung, die zweite Lautverschiebung, Rhotazismus, Monophthongierung, Affrizierung vor
    //    i/u, h-Schwund. Die Anteile der Silben (Cluster, Koda, Endung) dreht das Blatt um ±25 %.
    // Leser: `ORTSNAME`, der Wirt (`_bewohnerLauf`: Vor- und Familienname), die Station (der Zweier-Laut-Leser ordnet je Name die Region zu).
    //  · DIE SCHRIFT UND DER EINSATZ (sprache#5, die Lautung des Satzes `sprachSilben`): `schrift` der Lautwert der Buchstaben, die
    //    die Familie anders liest als die Tafel `SPRACH_LAUTE` (z als [ts] im Deutschen und Italienischen, w als [v] im Deutschen und
    //    Nordischen); `einsatz` die Stimmhaftigkeit am Verschluss (Lisker & Abramson 1964, Word 20: die Sprachen mit zwei Plosiv-Reihen
    //    trennen sie entweder als behaucht gegen kurz verzögert — Englisch — oder als unbehaucht gegen vorstimmhaft — Niederländisch,
    //    Spanisch); die Zuordnung der Familien folgt ihren Vorbildern (QUELLE UNGEPRUEFT für das Deutsche, Nordische, Japanische und
    //    Lateinische: dort nicht gemessen). Leser: klang `stimmPuffer` (`STIMME.einsatz`).
    // prettier-ignore
    var SPRACHE_GESETZ = {
      // komplex (12A), groß (1A), 7 Vokale + Zwielaute (2A): Cluster im An- und Auslaut, die Folgesilbe auf e (die Schwa-Silbe)
      mitteleuropa: { anlaut:['b','d','s','h','w','g','m','k','f','l','r','n','t','sch','z','p'], cluster:['br','gr','fr','st','kr','tr','dr','bl','fl','gl','kl','schl','schw','schm','schn','schr','sp'], pCluster:0.25,
        vokale:['e','a','i','o','u','ei','au','ä','ü','ö'], koda:['n','r','l','s','t','ch','nd','rt','ld','st','ng','rg','lf'], pKoda:0.4, pEnde:0.85, doppel:[], neben:'e',
        schrift:{ z:'ts', w:'v' }, einsatz:'behaucht',
        wandel:['verschiebung','spirans','fortis','apokope','monophthong','diphthong','rhotazismus','hebung','senkung','entrundung','umlaut','schwund','lenis'] },
      // komplex, mittel, 5 Vokale + Zwielaute ia/ua/oa: die Koda auf g/ck/ch, die Folgesilbe auf i
      alpin: { anlaut:['b','g','s','t','d','m','l','r','w','k','n','f','h','z','tsch'], cluster:['gr','br','tr','kr','fl','gl','st','schn','schw','schl'], pCluster:0.2,
        vokale:['a','i','o','u','e','ia','ua','ei','oa'], koda:['g','ch','l','n','r','ck','tz','ss','gg'], pKoda:0.45, pEnde:0.7, doppel:[], neben:'i',
        schrift:{ z:'ts', w:'v' }, einsatz:'behaucht',
        wandel:['verschiebung','spirans','fortis','monophthong','diphthong','apokope','hebung','senkung','entrundung','umlaut','affrikat','schwund','lenis'] },
      // einfach (12A), mittel (1A), 5 Vokale: offene Silben, das Wort endet auf einem Vokal, der Laut zwischen Vokalen verdoppelt sich
      mediterran: { anlaut:['m','c','s','b','p','t','l','r','g','f','v','d','n','gi','ci'], cluster:['pr','tr','br','gr','fr','cr','st','sc'], pCluster:0.12,
        vokale:['a','o','e','i','u'], koda:['n','l','r','s'], pKoda:0.15, pEnde:0, doppel:['ll','tt','nn','rr','ss','cc'], neben:'',
        schrift:{ z:'ts' }, einsatz:'unbehaucht',
        wandel:['lenis','rhotazismus','spirans','hebung','senkung','diphthong','schwund','apokope','affrikat'] },
      // komplex, mittel, 9 Vokale (y ø å æ): s-Cluster und j-Cluster im Anlaut, die Koda auf d/nd/rk
      nordisch: { anlaut:['h','s','b','g','v','k','t','f','l','r','m','n','d','j'], cluster:['sk','st','sv','sn','fj','kj','hj','bj','br','dr','fr','gr','kr','tr','bl','fl','gl','kl'], pCluster:0.3,
        vokale:['a','e','i','o','u','y','ø','å','æ'], koda:['d','n','r','k','t','s','nd','rd','rk','ld','ng','rn','lm'], pKoda:0.5, pEnde:0.8, doppel:['nn','ll','kk','tt'], neben:'',
        schrift:{ w:'v' }, einsatz:'behaucht',
        wandel:['lenis','spirans','apokope','hebung','senkung','monophthong','diphthong','entrundung','umlaut','schwund','fortis'] },
      // einfach (12A): (C)(j)V(N) — die Koda ist nur der Nasal, 5 Vokale
      fernost: { anlaut:['k','t','s','n','m','h','y','r','w','g','z','d','b','p'], cluster:['ky','ry','ny','hy','my','gy'], pCluster:0.1,
        vokale:['a','i','u','o','e'], koda:['n'], pKoda:0.25, pEnde:0.35, doppel:[], neben:'',
        schrift:{}, einsatz:'unbehaucht',
        wandel:['affrikat','hebung','senkung','lenis','schwund','monophthong','apokope'] },
      // mäßig (12A), 6 Vokale + Zwielaute: die Koda auf s/m/n/r/x, Behauchte im Anlaut
      antik: { anlaut:['c','p','t','m','s','l','d','n','r','v','f','g','qu'], cluster:['pr','tr','cr','pl','cl','br','gr','fl','st','sc','ph','th'], pCluster:0.2,
        vokale:['a','e','i','o','u','ae','au','y'], koda:['s','m','n','r','x','ns','l','t'], pKoda:0.4, pEnde:0.9, doppel:[], neben:'',
        schrift:{}, einsatz:'unbehaucht',
        wandel:['rhotazismus','monophthong','diphthong','hebung','senkung','lenis','spirans','schwund','apokope','affrikat'] },
    };
    // DER STAMMBAUM UND DIE BEDEUTUNGEN DER URSPRACHE. `bedeutungen`: die Grundliste nach Swadesh (1971, die 100 Bedeutungen, die in jeder
    // Sprache ein eigenes Wort tragen und am langsamsten ersetzt werden — der Stoff der Lexikostatistik und der Stammbäume der ASJP,
    // Wichmann u. a. 2010), dazu die Grundwörter der Ortsnamen (`grundwoerter`) und das Haus (die Endung der Familie). Je Bedeutung
    // EIN Wort der Ursprache (`_urLex`); `kurz`: einsilbig (das Gesetz der Abkürzung: das Häufige ist kurz, Zipf 1935 — die Fürwörter,
    // die Zahlen, das Nein, die Grundwörter). `sichtbar`: ein Lautgesetz ist erst eines, wenn es mindestens so viele Wörter der Ursprache
    // ändert (ein Gesetz ohne Wort hinterlässt keine Spur, aus der der Baum lesbar wäre).
    // prettier-ignore
    var SPRACH_BAUM = { tiefe: 5, sichtbar: 3, grundwoerter: ['siedlung', 'wasser', 'berg', 'feld', 'wald', 'burg'],
      bedeutungen: ['ich', 'du', 'wir', 'dieser', 'jener', 'wer', 'was', 'nicht', 'alle', 'viele', 'eins', 'zwei', 'groß', 'lang', 'klein',
        'frau', 'mann', 'mensch', 'fisch', 'vogel', 'hund', 'laus', 'baum', 'same', 'blatt', 'wurzel', 'rinde', 'haut', 'fleisch', 'blut',
        'knochen', 'fett', 'ei', 'horn', 'schwanz', 'feder', 'haar', 'kopf', 'ohr', 'auge', 'nase', 'mund', 'zahn', 'zunge', 'klaue', 'fuß',
        'knie', 'hand', 'bauch', 'hals', 'brust', 'herz', 'leber', 'trinken', 'essen', 'beißen', 'sehen', 'hören', 'wissen', 'schlafen',
        'sterben', 'töten', 'schwimmen', 'fliegen', 'gehen', 'kommen', 'liegen', 'sitzen', 'stehen', 'geben', 'sagen', 'sonne', 'mond',
        'stern', 'wasser', 'regen', 'stein', 'sand', 'erde', 'wolke', 'rauch', 'feuer', 'asche', 'brennen', 'weg', 'berg', 'rot', 'grün',
        'gelb', 'weiß', 'schwarz', 'nacht', 'warm', 'kalt', 'voll', 'neu', 'gut', 'rund', 'trocken', 'name', 'siedlung', 'feld', 'wald',
        'burg', 'haus'],
      kurz: ['ich', 'du', 'wir', 'dieser', 'jener', 'wer', 'was', 'nicht', 'alle', 'eins', 'zwei', 'siedlung', 'wasser', 'berg', 'feld',
        'wald', 'burg', 'haus'],
      // die Bestimmungswörter der Ortsnamen: das Wort der Sprache für Größe, Alter, Form, Farbe, Wärme, Boden, Gewächs, Tier, Himmel,
      // und Weg — die Gruppen der Bestimmungswörter der Siedlungsnamen (Bach 1953, Deutsche Namenkunde II: Lage und
      // Beschaffenheit, Pflanzen, Tiere; Steinbach, Rotenburg, Neudorf, Langenfeld, Eichwald, Fischbach). Die Grundwörter selbst
      // stehen nicht darin: „Bergberg“ trägt kein Ort.
      bestimmung: ['groß', 'klein', 'lang', 'neu', 'rund', 'rot', 'weiß', 'schwarz', 'grün', 'gelb', 'warm', 'kalt', 'trocken', 'stein',
        'sand', 'erde', 'baum', 'wurzel', 'fisch', 'vogel', 'hund', 'horn', 'sonne', 'mond', 'stern', 'feuer', 'asche', 'wolke', 'regen',
        'weg'] };
    // DIE LAUTGESETZE (Campbell 2013 Kap. 2; Kümmel 2007; die zweite Lautverschiebung: Braune/Reiffenstein, Ahd. Grammatik §83 ff.).
    // Ein Gesetz ist TYP · LAUT · ORT („typ:laut@ort“): der Typ ist die Drift der Familie (Sapir 1921: `SPRACHE_GESETZ[..].wandel`), der
    // Laut und der Ort sind die Neuerung des Knotens — „t wird zwischen Vokalen d“ ist ein anderes Gesetz als „k wird zwischen Vokalen
    // g“, „e wird i am Wortende“ ein anderes als „e wird i in offener Silbe“. Erst so trägt jeder Knoten des Stammbaums seine EIGENE
    // Neuerung: wiederholte sich ein Gesetz in fremden Zweigen (Homoplasie), wäre der Baum aus den Wörtern nicht lesbar (gemessen:
    // 9–13 Gesetze je Familie auf 62 Knoten, Robinson-Foulds 0,81–0,98). `laute`: der Laut und was aus ihm wird; `orte`: wo das Gesetz
    // greifen kann. Die Orte: `anlaut` vor dem Vokal am Wortanfang · `zwischen` zwischen Vokalen · `nachvokal` nach einem Vokal ·
    // `ende` am Wortende (der Konsonant nach Vokal oder Sonorant) · `ueberall` jede Stelle (der Vokal: kein Teil eines Zwielauts) ·
    // `offen` der Vokal vor einem Konsonanten und einem Vokal (die offene Silbe) · `apokope` der Endvokal nach Vokal + einem Laut im Wort
    // aus mindestens zwei Silben (der unbetonte Auslaut; die Mundarten Norditaliens: pan, fradel) · `zu` der Vokal der geschlossenen Silbe
    // (vor zwei Konsonanten oder einem am Wortende) · `umlaut` der Vokal vor Konsonant(en) und i (der i-Umlaut des Germanischen:
    // ahd. gast → gesti). Ausnahmslos (Osthoff & Brugmann 1878).
    // Die Typen: Verhärtung (die Auslautverhärtung, die Anlautverhärtung des Alemannischen) · Lenisierung (lat. lacus → sp. lago) · Rhotazismus · Spirantisierung nach Vokal (die zweite
    // Lautverschiebung im Inlaut, die gorgia toscana) · Verschiebung im Anlaut · Schwund (h, w, j, g, f: kastil. f > h > Ø; am Wortende
    // n, r, s: lat. -s im Italienischen, das r des nicht-rhotischen Englisch) · Apokope · i-Umlaut ·
    // Hebung · Senkung (lat. ĭ > rom. e) · Entrundung (bair. schee) · Monophthongierung · Diphthongierung (mhd. mîn → nhd. mein, it.
    // pietra, buono) · Affrizierung vor i/u und die Palatalisierung vor e/i (lat. centum, jap. chi/tsu/fu).
    var _V = 'aeiouyäöüøåæ', _VK = '[' + _V + ']', _NV = '[^' + _V + ']', _SILBE = new RegExp(_VK + '+', 'g');
    // prettier-ignore
    var LAUTWANDEL = {
      fortis:       { orte: ['ende', 'anlaut'],           laute: { b: 'p', d: 't', g: 'k', v: 'f', z: 's' } },
      lenis:        { orte: ['zwischen'],                 laute: { p: 'b', t: 'd', k: 'g', c: 'g', f: 'v', s: 'z', b: 'v', g: 'j' } },
      rhotazismus:  { orte: ['zwischen'],                 laute: { s: 'r', z: 'r', d: 'r', l: 'r' } },
      spirans:      { orte: ['nachvokal'],                laute: { p: 'f', t: 's', k: 'ch', c: 'h', b: 'v' } },
      verschiebung: { orte: ['anlaut'],                   laute: { p: 'pf', t: 'z', k: 'ch' } },
      schwund:      { orte: ['anlaut', 'zwischen', 'ende'], laute: { h: '', w: '', j: '', g: '', f: '', d: '', n: '', r: '', s: '' } },
      apokope:      { orte: ['apokope'],                  laute: { e: '', a: '', i: '', o: '', u: '' } },
      hebung:       { orte: ['ueberall', 'offen', 'zu', 'ende'], laute: { e: 'i', o: 'u', a: 'e', 'å': 'o', 'æ': 'e', 'ø': 'y' } },
      senkung:      { orte: ['ueberall', 'offen', 'zu', 'ende'], laute: { i: 'e', u: 'o', e: 'a', y: 'ø' } },
      umlaut:       { orte: ['umlaut'],                   laute: { a: 'e', o: 'ö', u: 'ü', 'å': 'æ' } },
      entrundung:   { orte: ['ueberall'],                 laute: { 'ü': 'i', 'ö': 'e', 'ø': 'e', y: 'i' } },
      monophthong:  { orte: ['ueberall'],                 laute: { ei: 'e', ai: 'e', ae: 'e', au: 'o', ia: 'i', ua: 'u', oa: 'o', ie: 'i', uo: 'u' } },
      diphthong:    { orte: ['ueberall', 'offen'],        laute: { i: 'ei', u: 'au', e: 'ie', o: 'uo' } },
      affrikat:     { orte: ['ueberall'],                 laute: { ti: 'chi', si: 'shi', hu: 'fu', tu: 'tsu', di: 'ji', zi: 'ji', ki: 'tschi', ke: 'tsche', gi: 'dschi' } },
    };
    // das Gesetz „typ:laut@ort“ als Funktion des Worts (EINE Gestalt je Gesetz, gemerkt)
    var _GESETZE = new Map();
    // prettier-ignore
    function lautGesetz(k) {
      var f = _GESETZE.get(k); if (f) return f;
      var i = k.indexOf(':'), j = k.indexOf('@'), T = LAUTWANDEL[k.slice(0, i)], x = k.slice(i + 1, j), ort = k.slice(j + 1), y = T && T.laute[x];
      if (y == null || j < i || T.orte.indexOf(ort) < 0) throw new Error("fachwerk lautGesetz: das Gesetz „" + k + "“ steht nicht in LAUTWANDEL");
      var vokal = new RegExp('^' + _VK + '$').test(x), kette = !vokal && new RegExp('^' + _VK + '+$').test(x);
      var re = ort === 'apokope' ? new RegExp('(' + _VK + _NV + ')' + x + '$')
        : ort === 'anlaut' ? new RegExp('^()' + x + '(?=' + _VK + ')') : ort === 'zwischen' ? new RegExp('(' + _VK + ')' + x + '(?=' + _VK + ')', 'g')
        : ort === 'nachvokal' ? new RegExp('(' + _VK + ')' + x, 'g') : ort === 'ende' ? new RegExp(vokal ? '(^|' + _NV + ')' + x + '$' : '([' + _V + 'rlnm])' + x + '$')
        : ort === 'offen' ? new RegExp('(^|' + _NV + ')' + x + '(?=' + _NV + _VK + ')', 'g') : ort === 'zu' ? new RegExp('(^|' + _NV + ')' + x + '(?=' + _NV + '(' + _NV + '|$))', 'g')
        : ort === 'umlaut' ? new RegExp('(^|' + _NV + ')' + x + '(?=' + _NV + '+i)', 'g')
        : vokal ? new RegExp('(^|' + _NV + ')' + x + '(?!' + _VK + ')', 'g') : kette ? new RegExp('()' + x, 'g') : new RegExp('()' + x, 'g');
      f = ort === 'apokope' ? function (w) { return (w.match(_SILBE) || []).length >= 2 ? w.replace(re, '$1') : w; } : function (w) { return w.replace(re, '$1' + y); };
      _GESETZE.set(k, f); return f; }
    function _sprachU(saat, k) { return samenKern().samenHash(String(saat) + "|" + k) / 4294967296; }
    // der Zug nach dem Rang: Gewicht 1/r
    function _rangZug(A, u) { var H = 0, i; for (i = 0; i < A.length; i++) H += 1 / (i + 1); var a = u * H; for (i = 0; i < A.length; i++) if ((a -= 1 / (i + 1)) < 0) return A[i]; return A[A.length - 1]; }
    // die Ursprache der Familie: das Gesetz der Region, je Bedeutung EIN Wort (aus dem Gesetz gebaut, nie aus einer Liste von Formen),
    // die Grundwörter und das Haus als Wörter dieser Bedeutungen, dazu der Raum ihrer Lautgesetze (`raum`: jedes Gesetz der Drift, das
    // mindestens `sichtbar` Wörter der Ursprache ändert, in der Folge der Drift)
    var _URSPRACHEN = new Map(), _SPRACHEN = new Map();
    // prettier-ignore
    function _ursprache(region) {
      var u = _URSPRACHEN.get(region); if (u) return u;
      var G = SPRACHE_GESETZ[region], U = { region: region, gesetz: G, anteil: { cluster: G.pCluster, koda: G.pKoda, ende: G.pEnde }, wandel: [] };
      U.lex = SPRACH_BAUM.bedeutungen.map(function (b) { var z = "ur|" + region + "|" + b; return _urWort(U, z, SPRACH_BAUM.kurz.indexOf(b) >= 0 || _sprachU(z, "n") < 0.5 ? 1 : 2, true); });
      U.grund = SPRACH_BAUM.grundwoerter.map(function (b) { return U.lex[SPRACH_BAUM.bedeutungen.indexOf(b)]; });
      U.haus = U.lex[SPRACH_BAUM.bedeutungen.indexOf("haus")];
      U.raum = [];
      G.wandel.forEach(function (typ) { var T = LAUTWANDEL[typ]; Object.keys(T.laute).forEach(function (x) { T.orte.forEach(function (o) { var k = typ + ":" + x + "@" + o, f = lautGesetz(k), n = 0;
        U.lex.forEach(function (w) { if (f(w) !== w) n++; }); if (n >= SPRACH_BAUM.sichtbar) U.raum.push(k); }); }); });
      U.knoten = _knotenGesetze(region, U.raum);
      _URSPRACHEN.set(region, Object.freeze(U)); return U; }
    // DIE NEUERUNGEN DES STAMMBAUMS: je Knoten (Tiefe t, Index p) EIN Gesetz aus dem Raum der Familie — nie eines, das ein Ahne schon trägt
    // (ein Lautgesetz ändert ein Wort nur einmal: wiederholt, wäre der Knoten ohne Spur), und die beiden Kinder eines Knotens nie
    // dasselbe (sonst trennte nichts die Schwestern). Unter den Freien zuerst das im Baum seltenste (Homoplasie, die parallele Neuerung
    // zweier Zweige, verwischt den Baum, Ringe, Warnow & Taylor 2002), unter Gleichen der Wurf des Knotens. Schwestern teilen so die
    // Neuerungen ihres Ahnen und nur sie: der Stammbaum ist aus den Wortlisten lesbar (gate:settlement Teil R10, Robinson-Foulds).
    // prettier-ignore
    function _knotenGesetze(R, raum) {
      var T = SPRACH_BAUM.tiefe, K = [[[]]], zahl = {};
      if (raum.length < T + 1) throw new Error("fachwerk Stammbaum: die Familie „" + R + "“ trägt " + raum.length + " sichtbare Gesetze, der Baum der Tiefe " + T + " braucht " + (T + 1));
      raum.forEach(function (k) { zahl[k] = 0; });
      for (var t = 1; t <= T; t++) { K[t] = [];
        for (var q = 0; q < 1 << (t - 1); q++) {
          var ahnen = K[t - 1][q] || [], frei = raum.filter(function (k) { return ahnen.indexOf(k) < 0; });
          frei.sort(function (a, b) { return zahl[a] - zahl[b] || _sprachU("knoten|" + R + "|" + t + "|" + q, a) - _sprachU("knoten|" + R + "|" + t + "|" + q, b); });
          for (var c = 0; c < 2; c++) { zahl[frei[c]]++; K[t][2 * q + c] = ahnen.concat([frei[c]]); } } }
      return K[T]; }
    // DIE MUNDART DES ORTS (Karte 2 mensch.kultur.sprache#4): das Blatt des Stammbaums ist eine FUNKTION von Welt-Saat und Ort, nie
    // ein Wurf des Samens. Bis sprache-dialekt wählte der Same das Blatt — zwei Nachbar-Orte und zwei Orte am anderen Ende der Welt
    // trugen mit derselben Wahrscheinlichkeit dieselbe Sprache (0,0255 über 2 000 Paare), kein Kontinuum, keine Isoglosse.
    // Das Gesetz (das Band: Burridge 2017, Phys. Rev. X 7, 031008 — die Sprecher gleichen sich im Pendel-Radius σ an, 5 km < σ < 15 km;
    // die Isoglossen sammeln sich an den Einschnitten der Küste, an Flüssen und Mündungen; Séguy 1971, Nerbonne 2010: der Abstand der
    // Mundarten wächst mit dem Logarithmus des Wegs): der Ort spricht, was sein TAL spricht — die Senke seines Einzugsgebiets
    // (gelaende-core `talWeg`, der Weg des Wassers bis zum See oder Meer; der Wirt liest sie, `_mundartAm`). Ein Tal ist eine
    // Sprachgemeinschaft, die Wasserscheide die Grenze (die Mundart-Räume der Alpen und des Schwarzwalds folgen den Tälern).
    // Je Ebene t des Stammbaums (1 … tiefe) entscheidet ein Feld von Neuerungs-Herden das Bit des Zweigs — der nächste Herd im
    // Maßstab σ·2^(tiefe − t): die alten Spaltungen sind groß (Familie → Hauptzweige über 80 km), die jungen klein (die Mundart, σ).
    // DER FÄCHER (die lexikalische Diffusion, Wang 1969; der Rheinische Fächer: ik/ich, maken/machen, dat/das enden an verschiedenen
    // Linien): jedes Wort liest das Feld seiner Ebene an einem eigenen Punkt, `faecher`·Maßstab um die Senke versetzt — die
    // Isoglossen der Wörter bündeln sich, wo die Herde wechseln, und fächern im Grenzsaum. `kern`: das Blatt an der Senke selbst (der
    // Zweig, die Lautgesetze, die Namen), `worte`: je Bedeutung das Blatt, dessen Wort der Ort spricht.
    // Leser: `spracheVon` (die Sprache des Plans), der Wirt (`_mundartAm` → `_zellEingang` → `DP.mundart`), die Station (sprache#4).
    var SPRACH_RAUM = { sigma: 5000, faecher: 0.3 };
    var _FAECHER = new Map();
    // prettier-ignore
    function mundartVon(saat, x, z) {
      if (!(Number.isFinite(x) && Number.isFinite(z))) throw new Error("fachwerk mundartVon: die Senke (" + x + ", " + z + ") ist kein Ort");
      var T = SPRACH_BAUM.tiefe, NB = SPRACH_BAUM.bedeutungen.length, S = String(saat), herde = new Map();
      var F = _FAECHER.get(S);
      if (!F) { F = [];
        for (var t = 1; t <= T; t++) for (var i = 0; i < NB; i++) { var k = S + "|f|" + t + "|" + i, a = 2 * Math.PI * _sprachU(k, "a"), r = SPRACH_RAUM.faecher * _sprachU(k, "r");
          F.push(r * Math.cos(a), r * Math.sin(a)); }
        if (_FAECHER.size >= 16) _FAECHER.delete(_FAECHER.keys().next().value);
        _FAECHER.set(S, F); }
      // das Bit der Ebene t am Punkt (px, pz): das Bit des nächsten Herds (je Zelle des Maßstabs EIN Herd, gehasht aus Saat, Ebene, Zelle)
      var bit = function (t, px, pz) { var s = SPRACH_RAUM.sigma * Math.pow(2, T - t), cx = Math.floor(px / s), cz = Math.floor(pz / s), d0 = Infinity, b = 0;
        for (var di = -1; di <= 1; di++) for (var dj = -1; dj <= 1; dj++) { var hk = t + "|" + (cx + di) + "," + (cz + dj), h = herde.get(hk);
          if (!h) { var q = S + "|" + hk; h = [(cx + di + _sprachU(q, "x")) * s, (cz + dj + _sprachU(q, "z")) * s, _sprachU(q, "b") < 0.5 ? 0 : 1]; herde.set(hk, h); }
          var d = (h[0] - px) * (h[0] - px) + (h[1] - pz) * (h[1] - pz); if (d < d0) { d0 = d; b = h[2]; } }
        return b; };
      var kern = 0, worte = new Array(NB);
      for (var t2 = 1; t2 <= T; t2++) kern = kern * 2 + bit(t2, x, z);
      for (var j = 0; j < NB; j++) { var w = 0;
        for (var t3 = 1; t3 <= T; t3++) { var m = SPRACH_RAUM.sigma * Math.pow(2, T - t3), o = 2 * ((t3 - 1) * NB + j); w = w * 2 + bit(t3, x + F[o] * m, z + F[o + 1] * m); }
        worte[j] = w; }
      return Object.freeze({ kern: kern, worte: Object.freeze(worte) });
    }
    // die Mundart, die ganz ein Blatt spricht (jedes Wort aus dem Blatt `b`): der Leser des Stammbaums (die Station sprache#3, gate:settlement R11)
    function mundartBlatt(b) {
      var T = SPRACH_BAUM.tiefe;
      if (!(b === (b | 0) && b >= 0 && b < 1 << T)) throw new Error("fachwerk mundartBlatt: das Blatt " + b + " steht nicht im Baum der Tiefe " + T);
      return Object.freeze({ kern: b, worte: Object.freeze(SPRACH_BAUM.bedeutungen.map(function () { return b; })) });
    }
    // DIE SPRACHE DES PLANS: die Familie ist die Region (ohne Region die Familie Mitteleuropas, wie der Wurf ohne Klima), die Mundart
    // der Ort (`mundartVon`) — der Zweig, die Lautgesetze und die Namen aus dem Kern-Blatt, jedes Wort der Grundliste aus SEINEM Blatt.
    // Ohne Ort keine Drift: ein Plan ohne Mundart (das Labor, das Wort, die Kachel einer Stadt des Worts) spricht die Ursprache seiner
    // Familie — wie der Plan ohne Klima ohne Ort baut. Ein Same an der Stelle der Mundart ist der Täter von sprache#4 und bricht laut.
    var _MUNDARTEN = new Map();
    // prettier-ignore
    function spracheVon(region, mundart) {
      var R = SPRACHE_GESETZ[region] ? region : "mitteleuropa", NB = SPRACH_BAUM.bedeutungen.length;
      if (mundart == null) return _urSprache(R);
      if (!(mundart.worte && mundart.worte.length === NB && mundart.kern === (mundart.kern | 0)))
        throw new Error("fachwerk spracheVon: der Ort trägt keine Mundart ({kern, worte}, fachwerk mundartVon), sondern " + JSON.stringify(mundart));
      var K = _blattSprache(R, mundart.kern), gleich = true;
      for (var i = 0; i < NB && gleich; i++) gleich = mundart.worte[i] === mundart.kern;
      if (gleich) return K;
      var key = R + "|" + mundart.kern + "|" + Array.prototype.join.call(mundart.worte, ","), m = _MUNDARTEN.get(key);
      if (m) return m;
      var L = Object.assign({}, K, { worte: Object.freeze(Array.prototype.slice.call(mundart.worte)) });
      L.lex = L.worte.map(function (b, j) { return _blattSprache(R, b).lex[j]; });
      if (_MUNDARTEN.size >= 4096) _MUNDARTEN.delete(_MUNDARTEN.keys().next().value);
      _MUNDARTEN.set(key, Object.freeze(L));
      return L;
    }
    // die Ursprache als Sprache (kein Zweig, kein Lautgesetz, kein Ersatz): der Plan ohne Ort
    // prettier-ignore
    function _urSprache(R) {
      var key = R + "|ur", m = _SPRACHEN.get(key);
      if (m) return m;
      var U = _ursprache(R), L = { region: R, blatt: null, zweig: "", wandel: [], gesetz: U.gesetz, ursprache: U, anteil: U.anteil };
      L.lex = U.lex.map(function (w) { return _ocp(L, w); });
      L.grund = U.grund.slice();
      L.haus = U.haus;
      _SPRACHEN.set(key, Object.freeze(L));
      return L;
    }
    // die Sprache eines Blatts des Stammbaums: `zweig` ist der Weg von der Wurzel (Bits), `wandel` die Lautgesetze der Knoten auf dem Weg („typ:laut“)
    function _blattSprache(R, blatt) {
      var T = SPRACH_BAUM.tiefe, key = R + "|" + blatt, m = _SPRACHEN.get(key);
      if (m) return m;
      var U = _ursprache(R), G = U.gesetz, saat = "sprache|" + key;
      var dreh = function (p, k) { return p * (0.75 + 0.5 * _sprachU(saat, k)); };
      var L = { region: R, blatt: blatt, zweig: blatt.toString(2).padStart(T, "0"), wandel: U.knoten[blatt], gesetz: G, ursprache: U,
        anteil: { cluster: dreh(G.pCluster, "cluster"), koda: dreh(G.pKoda, "koda"), ende: Math.min(1, dreh(G.pEnde, "ende")) } };
      L.lex = U.lex.map(function (w, i) { return _ocp(L, _lexWort(L, w, i)); });
      L.grund = U.grund.map(function (w) { return wandle(L, w); });
      L.haus = wandle(L, U.haus);
      _SPRACHEN.set(key, Object.freeze(L));
      return L;
    }
    // die Tochterform eines Worts der Ursprache: die Lautgesetze des Zweigs in der Folge des Wegs, ausnahmslos
    function wandle(L, w, ab) { for (var i = ab || 0; i < L.wandel.length; i++) w = lautGesetz(L.wandel[i])(w); return w; }
    // DER ERSATZ DES WORTS (die Lexikostatistik: Lees 1953, Swadesh 1955): eine Sprache behält von der Grundliste je Jahrtausend
    // `ERSATZ.halten` (86 %) ihrer Wörter, die übrigen ersetzt ein neues Wort. Der Stammbaum der Familie misst `ERSATZ.alter` Jahre,
    // jede Ebene ein `tiefe`-tel davon: 32 Sprachen in fünf Spaltungen sind eine Familie wie das Bantu (die Ausbreitung ~4 000 bis
    // 5 000 Jahre: Holden 2002, Grollemund u. a. 2015), nicht wie das Romanische (~2 000 Jahre, ein Zehntel der Sprachen). Zwei Blätter
    // über die Wurzel teilen 0,86^8 ≈ 30 % der Grundliste, Schwestern 0,86^1,6 ≈ 79 %. Je Knoten fällt jede Bedeutung mit 1 − halten^(Jahre/1000) — das neue Wort wächst aus dem Gesetz der
    // Ursprache (eine eigene Saat je Knoten und Bedeutung, nie zweimal dasselbe) und trägt danach nur die Lautgesetze der Knoten UNTER
    // ihm. Die Kognaten-Klasse einer Bedeutung ist darum der Zweig, der ihr Wort trägt: die Wortliste trägt den Baum (die Kognaten-
    // Bäume der Indogermanistik, Ringe, Warnow & Taylor 2002; Gray & Atkinson 2003). Fest bleiben die Grundwörter der Orte und das
    // Haus: der Name trägt sie, und das Toponym ist die beständigste Schicht der Sprache (es überdauert sogar den Sprachwechsel).
    var ERSATZ = { halten: 0.86, alter: 4000 };
    // prettier-ignore
    function _lexWort(L, w, i) {
      var T = SPRACH_BAUM.tiefe, b = SPRACH_BAUM.bedeutungen[i], ab = 0;
      if (SPRACH_BAUM.grundwoerter.indexOf(b) < 0 && b !== "haus") {
        var p = 1 - Math.pow(ERSATZ.halten, ERSATZ.alter / T / 1000);
        for (var t = 1; t <= T; t++) { var z = "ersatz|" + L.region + "|" + L.zweig.slice(0, t) + "|" + b;
          if (_sprachU(z, "fall") < p) { ab = t; w = _urWort(L.ursprache, z, SPRACH_BAUM.kurz.indexOf(b) >= 0 || _sprachU(z, "n") < 0.5 ? 1 : 2, true); } } }
      return wandle(L, w, ab); }
    // das Wort einer Bedeutung in der Sprache L (die Bedeutung als Wort der Grundliste oder ihr Index)
    function sprachWort(L, b) {
      var i = typeof b === "number" ? b : SPRACH_BAUM.bedeutungen.indexOf(b);
      if (!(i >= 0 && i < L.lex.length)) throw new Error("fachwerk sprachWort: die Bedeutung „" + b + "“ steht nicht in SPRACH_BAUM.bedeutungen");
      return L.lex[i]; }
    // ein Wort in der Gestalt der Ursprache aus n Silben, gewürfelt aus dem Strom `saat` (deterministisch); `ende`: die letzte Silbe ist das Wortende
    function _urWort(L, saat, n, ende) {
      var G = L.gesetz, P = L.anteil, s = "", u = function (i, k) { return _sprachU(saat, i + ":" + k); };
      for (var i = 0; i < n; i++) {
        var letzte = ende && i === n - 1, vokalVor = s && _V.indexOf(s.charAt(s.length - 1)) >= 0;
        if (i > 0 && vokalVor && G.doppel.length && u(i, "doppel") < 0.3) s += _rangZug(G.doppel, u(i, "doppel-zug"));
        // der zweigliedrige Anlaut nur am Wortanfang oder nach einem Vokal: über die Silbengrenze fällt die Sonorität (das Silbenkontakt-Gesetz, Vennemann 1988)
        else if (i === 0 || vokalVor || u(i, "anlaut") < 0.8) { var an = (i === 0 || vokalVor) && G.cluster.length && u(i, "cluster") < P.cluster ? _rangZug(G.cluster, u(i, "cluster-zug")) : _rangZug(G.anlaut, u(i, "anlaut-zug"));
          if (vokalVor || i === 0 || an.charAt(0) !== s.charAt(s.length - 1)) s += an; } // kein Doppel-Laut über die Grenze (der trägt nur `doppel`)
        s += i > 0 && G.neben && u(i, "neben") < 0.6 ? G.neben : _rangZug(G.vokale, u(i, "vokal"));
        if (u(i, "koda") < (letzte ? P.ende : P.koda)) s += _rangZug(G.koda, u(i, "koda-zug"));
      }
      return s;
    }
    function _gross(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    // DAS OCP (Obligatory Contour Principle, Leben 1973; McCarthy 1986): zwei gleiche Konsonanten nebeneinander verschmelzen zu
    // einem, an der Fuge (Wurzel + Grundwort: „Betz“ + „zel“ ist „Betzel“) wie über die Silbe, außer den Geminaten, die das Gesetz der
    // Region trägt (`doppel`, mediterran ll · tt · nn …). Vorher trugen 4,19 % von 36 000 Namen einen Doppel-Laut ohne Gesetz.
    // prettier-ignore
    function _ocp(L, w) { var D = L.gesetz.doppel; return w.replace(/([^aeiouyäöüøåæ])\1+/g, function (m, c) { return D.indexOf(c + c) >= 0 ? c + c : c; }); }
    // DER NAME in der Sprache L: `ort` (Bestimmungswort + Grundwort der Ursprache), `vorname` (2–3 Silben), `familie` (der Stamm des
    // Hauses + das Wort für das Haus) — gebaut in der Ursprache, gewandelt nach den Lautgesetzen des Zweigs (darum klingen Ort und
    // Leute verwandt und sind die Namen der Schwestersprachen Kognaten)
    // prettier-ignore
    function sprachName(L, art, saat) {
      var U = L.ursprache, z = art + "|" + saat;
      // der Ort: das Bestimmungswort ist ein Wort der Sprache (`SPRACH_BAUM.bestimmung`, seine Tochterform mit dem Ersatz des Zweigs) —
      // die Namen der Schwestern sind darum Kognaten, wo ihr Wort es ist, und fremd, wo ein Zweig es ersetzte
      if (art === "ort") { var B = SPRACH_BAUM.bestimmung, g = Math.floor(_sprachU(z, "grund") * L.grund.length) % L.grund.length;
        return _gross(_ocp(L, sprachWort(L, B[Math.floor(_sprachU(z, "bestimmung") * B.length) % B.length]) + L.grund[g])); }
      if (art === "vorname") return _gross(_ocp(L, wandle(L, _urWort(L, z, _sprachU(z, "n") < 0.35 ? 3 : 2, true))));
      if (art === "familie") return _gross(_ocp(L, wandle(L, _urWort(L, z, 1, false) + U.haus)));
      throw new Error("fachwerk sprachName: unbekannte Art " + art);
    }
    // prettier-ignore
    function ORTSNAME(region, seed, mundart){ return sprachName(spracheVon(region, mundart), "ort", seed >>> 0); }
    // DER SATZ in der Sprache L (Karte 2 mensch.kultur.sprache#2): ein Bewohner spricht aus den Wörtern SEINER Sprache (`sprachWort`,
    // die Grundliste nach Swadesh: Laute und Silben aus dem Gesetz der Familie, gewandelt nach den Lautgesetzen des Zweigs) in der
    // Folge seiner Familie. Die Folge ist ein Erbe der Ursprache (ein Wurf je Familie, nach dem Rang der Typologie gewogen — Dryer 2013,
    // WALS 81A über 1 376 Sprachen: SOV 564 · SVO 488 · VSO 95 · VOS 25 · OVS 11 · OSV 4; 87A über 1 252: Nomen–Adjektiv 879 ·
    // Adjektiv–Nomen 373; 143A die Verneinung als Wort vor dem Verb 525 · danach 171, als Vorsilbe 162 · als Nachsilbe 202; 69A die
    // Zeit am Verb als Nachsilbe 667 · Vorsilbe 153 · ohne 152; 85A die Adposition danach 577 · davor 511). Die Wörter der Grammatik
    // (Zeit, Ort) sind Wörter der Ursprache (`_urWort`), gewandelt wie jedes Wort des Zweigs.
    // DAS BAND DER TRENNBARKEIT (Cavnar & Trenkle 1994, Table 2): Dokumente ≤ 300 Bytes, Profil 400 — 98,3 % der Sprache richtig erkannt.
    // Der Rahmen ist ein Verb der Grundliste mit dem, was es trägt (`verben`: wer es tut, woran — ein Hund fliegt nicht, man trinkt
    // Wasser, nie Stein); die Glieder sind Wörter derselben Liste. `anteil` (QUELLE UNGEPRUEFT im Wert): die Hälfte der Nomen trägt
    // ein Adjektiv, ein Achtel der Sätze ist verneint. Leser: der Wirt (`_bewohnerLauf` „rede“), die Rede der Menge (klang.js
    // `_bewohnerLautTakt`: die Silben des Satzes `sprachSilben` sind die Laute der Stimme), die Station (die Sätze getrennt).
    // prettier-ignore
    var SATZ_GESETZ = {
      folge: ['SOV', 'SVO', 'VSO', 'VOS', 'OVS', 'OSV'], folgeZahl: [564, 488, 95, 25, 11, 4],
      adjektiv: ['NA', 'AN'], adjektivZahl: [879, 373],
      nicht: ['vor', 'nach', 'vorsilbe', 'nachsilbe'], nichtZahl: [525, 171, 162, 202],
      zeit: ['nachsilbe', 'vorsilbe', 'ohne'], zeitZahl: [667, 153, 152],
      adposition: ['nach', 'vor'], adpositionZahl: [577, 511],
      orte: ['wald', 'berg', 'feld', 'wasser', 'haus', 'siedlung', 'weg', 'burg', 'erde', 'stein', 'baum', 'feuer'],
      anteil: { adjektiv: 0.5, nicht: 0.125, ort: 0.5 },
      klassen: {
        leute: ['ich', 'du', 'wir', 'wer', 'frau', 'mann', 'mensch'],
        tier: ['hund', 'vogel', 'fisch'],
        speise: ['fisch', 'fleisch', 'ei', 'same', 'blatt', 'fett', 'wurzel'],
        trank: ['wasser', 'blut'],
        ding: ['stein', 'baum', 'feuer', 'wasser', 'ei', 'feder', 'horn', 'knochen', 'blatt', 'same', 'sand', 'asche', 'haus', 'weg',
          'berg', 'feld', 'wald', 'burg', 'siedlung', 'sonne', 'mond', 'stern', 'wolke', 'rauch', 'regen', 'erde'],
        laut: ['vogel', 'hund', 'regen', 'feuer', 'name'],
        wissen: ['name', 'weg', 'wasser', 'berg', 'wald'],
      },
      // je Verb: [wer es tut, woran (ohne: es steht allein)] — Klassen oder Wörter der Grundliste
      verben: {
        essen: [['leute', 'tier'], ['speise']], trinken: [['leute', 'tier'], ['trank']], 'beißen': [['tier', 'leute'], ['speise', 'tier']],
        sehen: [['leute', 'tier'], ['ding', 'tier', 'leute']], 'hören': [['leute', 'tier'], ['laut', 'leute']], wissen: [['leute'], ['wissen']],
        'töten': [['leute', 'tier'], ['tier']], geben: [['leute'], ['ding', 'speise']], sagen: [['leute'], ['name']],
        schlafen: [['leute', 'tier']], sterben: [['leute', 'tier', 'baum', 'feuer']], schwimmen: [['leute', 'fisch', 'hund']],
        fliegen: [['vogel', 'feder', 'rauch', 'wolke', 'asche']], gehen: [['leute', 'hund']], kommen: [['leute', 'tier', 'regen', 'nacht', 'wolke']],
        liegen: [['leute', 'tier', 'stein', 'knochen', 'baum']], sitzen: [['leute', 'vogel']], stehen: [['leute', 'baum', 'haus', 'burg', 'berg', 'stein']],
        brennen: [['feuer', 'baum', 'haus', 'wald', 'sonne']],
      },
      adjektive: ['groß', 'klein', 'lang', 'rot', 'grün', 'gelb', 'weiß', 'schwarz', 'warm', 'kalt', 'voll', 'neu', 'gut', 'rund', 'trocken'],
      // die Fürwörter tragen kein Adjektiv (*„großer ich“)
      fuerwort: ['ich', 'du', 'wir', 'wer'],
      // DER SATZ AM AKT (sprache#5 „Satz ↔ Handlung“): wer spricht, spricht von dem, was er tut — je Akt des Tags (koerper
      // `tagesPlan`, die Tat der Rolle, das Spiel des Abends, der Hieb der Wache) das Verb der Grundliste, das ihm am nächsten liegt;
      // wer es tut, sind Leute. Ein Akt ohne Zeile bricht laut (`sprachSatz`); ohne Akt spricht der Satz frei.
      // QUELLE UNGEPRUEFT im Wert: die Zuordnung (die Grundliste nach Swadesh kennt weder arbeiten noch spielen noch kämpfen).
      handlung: { schlaf: 'schlafen', morgen: 'trinken', mittag: 'essen', abend: 'sitzen', einkauf: 'geben', besuch: 'kommen',
        streife: 'gehen', arbeit: 'stehen', hilft: 'geben', spiel: 'sehen', zuschauen: 'sehen', wettkampf: 'gehen', zweikampf: 'beißen',
        brett: 'wissen', jagd: 'töten', fischfang: 'töten', hieb: 'töten' },
    };
    // der Wurf nach den Zahlen der Typologie (Gewicht = Zahl der Sprachen)
    function _zahlZug(A, Z, u) { var H = 0, i; for (i = 0; i < Z.length; i++) H += Z[i]; var a = u * H; for (i = 0; i < A.length; i++) if ((a -= Z[i]) < 0) return A[i]; return A[A.length - 1]; }
    // die Satz-Gestalt der Familie (ein Erbe der Ursprache, gemerkt)
    var _SATZBAU = new Map();
    function _satzBau(region) {
      var g = _SATZBAU.get(region); if (g) return g;
      var G = SATZ_GESETZ, z = "satz|" + region;
      var U = _ursprache(region);
      g = Object.freeze({ folge: _zahlZug(G.folge, G.folgeZahl, _sprachU(z, "folge")), adjektiv: _zahlZug(G.adjektiv, G.adjektivZahl, _sprachU(z, "adjektiv")),
        nicht: _zahlZug(G.nicht, G.nichtZahl, _sprachU(z, "nicht")), zeit: _zahlZug(G.zeit, G.zeitZahl, _sprachU(z, "zeit")),
        adposition: _zahlZug(G.adposition, G.adpositionZahl, _sprachU(z, "adposition")),
        gram: { zeit: _urWort(U, z + "|zeit", 1, true), ort: _urWort(U, z + "|ort", 1, true) } });
      _SATZBAU.set(region, g); return g; }
    // prettier-ignore
    function sprachSatz(L, saat, akt) {
      var G = SATZ_GESETZ, B = _satzBau(L.region), z = "satz|" + saat, u = function (k) { return _sprachU(z, k); };
      var aus = function (liste, k) { var W = []; liste.forEach(function (x) { W = W.concat(G.klassen[x] || [x]); }); return W[Math.floor(u(k) * W.length) % W.length]; };
      var V = Object.keys(G.verben), verb = akt == null ? V[Math.floor(u("verb") * V.length) % V.length] : G.handlung[akt], R = G.verben[verb];
      if (!R) throw new Error("fachwerk sprachSatz: der Akt „" + akt + "“ trägt kein Verb in SATZ_GESETZ.handlung");
      if (akt != null) R = [['leute'], R[1]];
      var nominal = function (b, k) { var w = sprachWort(L, b);
        if (G.fuerwort.indexOf(b) >= 0 || !(u(k + "-adj") < G.anteil.adjektiv)) return w;
        var a = sprachWort(L, G.adjektive[Math.floor(u(k + "-adj-zug") * G.adjektive.length) % G.adjektive.length]);
        return B.adjektiv === "AN" ? a + " " + w : w + " " + a; };
      var S = nominal(aus(R[0], "s"), "s"), O = R[1] ? nominal(aus(R[1], "o"), "o") : null, v = sprachWort(L, verb);
      var zeit = wandle(L, B.gram.zeit);
      if (B.zeit === "nachsilbe") v = _ocp(L, v + zeit); else if (B.zeit === "vorsilbe") v = _ocp(L, zeit + v);
      if (u("nicht") < G.anteil.nicht) { var n = sprachWort(L, "nicht");
        v = B.nicht === "vor" ? n + " " + v : B.nicht === "nach" ? v + " " + n : B.nicht === "vorsilbe" ? _ocp(L, n + v) : _ocp(L, v + n); }
      var ort = null;
      if (u("ort") < G.anteil.ort) { var an = nominal(G.orte[Math.floor(u("ort-zug") * G.orte.length) % G.orte.length], "ort"), ad = wandle(L, B.gram.ort);
        ort = B.adposition === "nach" ? an + " " + ad : ad + " " + an; }
      var glied = { S: S, O: O, V: v }, teile = [], ov = B.folge.indexOf("O") < B.folge.indexOf("V");
      B.folge.split("").forEach(function (c) { if (c === "V" && ort && ov) teile.push(ort); if (glied[c]) teile.push(glied[c]); if (c === "V" && ort && !ov) teile.push(ort); });
      return _gross(teile.join(" ")) + "."; }
    // DIE LAUTUNG DES SATZES (sprache#5): bis hier las die Stimme nur die Kerne (die Vokal-Folgen) — im Ohr klangen 0,346 der Laute,
    // kein Konsonant. Nun ist der Satz eine Folge von SILBEN { an, k, ab }: der Kern `k` (die Vokal-Folge, `_SILBE`: ein Zwielaut ist
    // EIN Kern — sein erster Buchstabe wählt die Qualität, klang `STIMME.kern`), An- und Abglied als LAUTE der Tafel `SPRACH_LAUTE`
    // (Art, Ort, Stimme). Die Schrift → Laut: die längste Folge zuerst (tsch, sch, ch, ck, ph, th, qu, ng, tz, pf, x), dann der
    // Buchstabe; die Familie liest z und w nach ihrer `schrift`. Ein Doppel-Buchstabe ist zwei Laute: die Geminate gehört beiden
    // Silben (Ende der einen, Anfang der nächsten). DIE GRENZE der Silben: das Prinzip des maximalen Anlauts unter der Sonoritäts-
    // Folge (Clements 1990; Selkirk 1984): zwischen zwei Kernen gehört dem Anlaut der längste Rest, dessen Laute zum Kern hin an
    // Sonorität steigen (Plosiv 1 < Frikativ 2 < Nasal 3 < Liquid 4 < Gleitlaut 5), dazu ein s/sch vor dem Plosiv (das s-Cluster,
    // die Ausnahme jeder Sprache mit st, sp, sk); der Rest ist der Abglied der Silbe davor. Ein Wort ohne Kern hängt am Abglied.
    // Je Silbe ihr Ort im Wort und im Satz (die Dauer-Regeln der Stimme lesen ihn, Klatt 1979): `w` das Wort, `anfang` / `ende` die
    // erste / letzte Silbe des Worts, `nWort` seine Silbenzahl, `satzEnde` die letzte des Satzes.
    // prettier-ignore
    var SPRACH_LAUTE = {
      p: ['plosiv', 'labial', 0], b: ['plosiv', 'labial', 1], t: ['plosiv', 'alveolar', 0], d: ['plosiv', 'alveolar', 1],
      k: ['plosiv', 'velar', 0], g: ['plosiv', 'velar', 1],
      pf: ['affrikat', 'labiodental', 0], ts: ['affrikat', 'alveolar', 0], 'tʃ': ['affrikat', 'postalveolar', 0], 'dʒ': ['affrikat', 'postalveolar', 1],
      f: ['frikativ', 'labiodental', 0], v: ['frikativ', 'labiodental', 1], 'θ': ['frikativ', 'dental', 0], s: ['frikativ', 'alveolar', 0],
      z: ['frikativ', 'alveolar', 1], 'ʃ': ['frikativ', 'postalveolar', 0], x: ['frikativ', 'velar', 0], h: ['hauch', 'glottal', 0],
      m: ['nasal', 'labial', 1], n: ['nasal', 'alveolar', 1], 'ŋ': ['nasal', 'velar', 1],
      l: ['liquid', 'alveolar', 1], r: ['liquid', 'uvular', 1], j: ['gleit', 'palatal', 1], w: ['gleit', 'labial', 1]
    };
    var _SONOR = { plosiv: 1, affrikat: 1, frikativ: 2, hauch: 2, nasal: 3, liquid: 4, gleit: 5 };
    var _LAUT = {};
    Object.keys(SPRACH_LAUTE).forEach(function (l) { var a = SPRACH_LAUTE[l]; _LAUT[l] = Object.freeze({ l: l, art: a[0], ort: a[1], stimme: a[2] }); });
    // die Schrift: Buchstabenfolge → Laute (die längste zuerst); c und q sind k, x ist k + s, ng vor dem Vokal ŋ + g
    // prettier-ignore
    var _SCHRIFT = [['tsch', ['tʃ']], ['sch', ['ʃ']], ['ch', ['x']], ['ck', ['k']], ['ph', ['f']], ['th', ['θ']], ['qu', ['k', 'w']],
      ['tz', ['ts']], ['pf', ['pf']], ['x', ['k', 's']], ['c', ['k']], ['q', ['k']]];
    function _schriftLaute(w, G) {
      var aus = [], i = 0, S = (G && G.schrift) || {};
      while (i < w.length) {
        var c = w.charAt(i);
        if (_V.indexOf(c) >= 0) { var m = w.slice(i).match(_SILBE)[0]; aus.push(m); i += m.length; continue; }
        if (w.substr(i, 2) === 'ng') { aus.push(_LAUT['ŋ']); if (_V.indexOf(w.charAt(i + 2)) >= 0) aus.push(_LAUT.g); i += 2; continue; }
        var hit = null;
        for (var s = 0; s < _SCHRIFT.length && !hit; s++) if (w.substr(i, _SCHRIFT[s][0].length) === _SCHRIFT[s][0]) hit = _SCHRIFT[s];
        if (hit) { hit[1].forEach(function (l) { aus.push(_LAUT[l]); }); i += hit[0].length; continue; }
        var l = S[c] || c;
        if (!_LAUT[l]) throw new Error('fachwerk sprachSilben: der Buchstabe „' + c + '“ hat keinen Laut in SPRACH_LAUTE');
        aus.push(_LAUT[l]);
        i++;
      }
      return aus;
    }
    // der Anlaut aus der Konsonanten-Folge C zwischen zwei Kernen: der längste steigende Rest (+ s/sch vor dem Plosiv)
    function _anlautAb(C) {
      var a = C.length - 1;
      if (a < 0) return 0;
      while (a > 0 && _SONOR[C[a - 1].art] < _SONOR[C[a].art]) a--;
      if (a > 0 && (C[a - 1].l === 's' || C[a - 1].l === 'ʃ') && C[a].art === 'plosiv') a--;
      return a;
    }
    function sprachSilben(satz, L) {
      var G = L && L.gesetz, silben = [], vor = [], wort = 0;
      String(satz).toLowerCase().split(/[^a-zäöüøåæß]+/).forEach(function (w) {
        if (!w) return;
        var teile = _schriftLaute(w.replace(/ß/g, 'ss'), G), C = vor, erste = true, eigene = [];
        vor = [];
        teile.forEach(function (t) {
          if (typeof t !== 'string') { C.push(t); return; }
          var a = erste ? 0 : _anlautAb(C);
          if (!erste) eigene[eigene.length - 1].ab = C.slice(0, a);
          eigene.push({ an: C.slice(a), k: t, ab: [] });
          C = [];
          erste = false;
        });
        if (eigene.length) eigene[eigene.length - 1].ab = C;
        else if (silben.length) silben[silben.length - 1].ab = silben[silben.length - 1].ab.concat(C);
        else vor = C;
        eigene.forEach(function (e, i) { e.w = wort; e.anfang = i === 0; e.ende = i === eigene.length - 1; e.nWort = eigene.length; e.satzEnde = false; });
        if (eigene.length) wort++;
        silben.push.apply(silben, eigene);
      });
      if (silben.length) silben[silben.length - 1].satzEnde = true;
      return silben;
    }

    Object.assign(N, {
        SPRACHE_GESETZ, SPRACH_BAUM, _V, _VK, _NV, _SILBE, LAUTWANDEL, _GESETZE, lautGesetz, _sprachU, _rangZug, _URSPRACHEN,
        _SPRACHEN, _ursprache, _knotenGesetze, SPRACH_RAUM, _FAECHER, mundartVon, mundartBlatt, _MUNDARTEN, spracheVon,
        _urSprache, _blattSprache, wandle, ERSATZ, _lexWort, sprachWort, _urWort, _gross, _ocp, sprachName, ORTSNAME,
        SATZ_GESETZ, _zahlZug, _SATZBAU, _satzBau, sprachSatz, SPRACH_LAUTE, _SONOR, _LAUT, _SCHRIFT, _schriftLaute, _anlautAb,
        sprachSilben,
    });
})(typeof self !== "undefined" ? self : globalThis);
