# Stand-Blatt gelaende-kern-1 — ZWISCHENSTAND

Bahn `gelaende-kern` · Zweig `gelaende-kern-1` · Basis main c14ec95b995856778d3237dc3ad7c2e94dfad066 · Start 1.12. 08:54 UTC.

## Täter-Zahl (gemessen vor dem Schnitt, node am Kopf c14ec95b)

- `planet.zeit.archiv#3` — Radeon „Cannot read properties of undefined (reading 'cs')": das ist ein APPARAT-ROT der Station, nicht des
  Spiels. Die Station ruft `K.felsLage(x, y, z, 0, q)` mit fünf Argumenten (Zweig `punkte-maschine`,
  meisterkarte-quelle/punkte/stationen/k2-planet.js:7262, :7264, :7270); das Gesetz verlangt seit 3e475de die Geologie der Lage als
  sechstes (gelaende-core.js:4901 `felsLageO(o, x, y, z, welle, aus, G)`, `G.cs` an :4903). node: `felsLage(0, 90, 0, 0, q)` wirft
  „Cannot read properties of undefined (reading 'cs')". Der Leser muss `K.felsGeologie(L)` reichen (gelaende-core.js:4676).
- Das Spiel-Täter-Wort der Leiter bleibt wahr: `felsLageO` (gelaende-core.js:4901) trägt Paket und Bank aus Rausch und Neigung,
  0 Felder für Alter oder Fazies (Ausgabe `{ s, h1, h2, paket, bank, d, dicke, unten, oben }`).
- `leben.evolution.fossil#1` — 0 Exporte des Kerns zu Fossil (grep fels|schicht|alter|fossil|hoehl|karst|strati: 23 Namen, keiner trägt Alter).
- `planet.wetter.klimazonen#2` — gelaende-core.js:7612 `kuehlungKJeM = 18 / 162,5 = 0,110769 K/m` → Null-Grad-Linie des Sommers
  162,5 m (Erde ICAO 6,5 K/km: 2 769 m). Die Höhe der Welt ist GESTAUCHT (planet-core.js:3207 `sv = 0,0065 / kuehlungKJeM` = 0,0587).
- `planet.geologie.unterwelt#3` — die Höhle ist das Rausch-Band in `dichte` (gelaende-core.js), kein Netz.

## Plan (eine Zeile)

Chokepoint `felsLageO` → die Säule als Funktion der bereisten Geschichte (Episode → Lage mit Alter in Ma und Fazies, Lücke wo Land
abträgt); Fossil und Karst lesen dieselbe Säule. Was stirbt: die altersfreie Bank als einzige Wahrheit der Tiefe.

## Geschnitten (Abgabe-Schub 1, Vorprüfung auf main c14ec95b)

- gelaende-core.js `schichtfolge(geschichte, teil)`: die bereiste Geschichte (planet-ort je 10 Ma ab −540 Ma) → Lagen mit Alter (Ma),
  Fazies, Gestein, Milieu; Abtrag frisst von oben, die Diskordanz trägt ihre Phasen. `schichtfolgeAn` (Tiefe → Lage) und
  `schichtfolgeBei` (die Bank-Fläche `s` des Fels-Gesetzes → Lage: Falte und Tal schneiden in die Zeit).
- `schichtZeiten`/`schichtfolgeAus`: der Zeitplan der planet-ort-Fragen und ihr Abbild (Niederschlag aus `ortGesetz`, arid
  < 250 mm nach Meigs 1953) — Spiel-Leser und Station rechnen über dieselbe Kern-Funktion.
- Leser im Spiel: `_schichtfolgeDerWelt` (stamm/gelaende-chunks.js, Planet-Leser „Bohrung“; ein Bruch bleibt laut im Gedächtnis) und
  das Graben unter 12 m (stamm/kampf.js) nennt Gestein, Alter und Lücke der Grube.
- `hoehe()` nicht berührt: Heimat und Messorte byte-gleich.

## Gemessen (Kopf 1, node, Samen anazh-standard — nicht die Heimat des Spiels; die Heimat liest `anazh-realm-seed`)

- Heimat-Anker 47,18° N / 41,46° O: 5 Lagen bis 181,9 Spiel-m (Dünensand −50…−32 Ma, Evaporit −60…−50 Ma, …), 3 Diskordanzen mit 18
  Abtragsphasen, darunter Grundgebirge 2 740 Ma.
- Bohrung (die Probe von archiv#5, 20 Land-Orte × 9 Zeiten 10…90 Ma): Gestein der Lage jenes Alters trifft das Milieu der Zeitreise
  in 126 von 126 vergleichbaren Altern (100 %); 54 von 180 Altern sind abgetragen (benannte Lücke, 30 %).

## Gemessen (Spiel, Werkbank swiftshader, Heimat, Arbeitsbaum)

- Leser `_schichtfolgeDerWelt("Bohrung")`: 55 planet-ort-Fragen im Planet-Arbeiter — kalt 9 421 ms (Arbeiter frisch), warm 374 ms,
  danach 0 ms (Gedächtnis je Samen·Ort·Zeit). Heimat: Dünensandstein −40…−32 Ma über einer Lücke 540–40 Ma (29 Abtragsphasen), darunter Grundgebirge 2 616 Ma.
- Was der Spieler sieht (der echte Grabe-Pfad `tryMouseBreak`, Blick senkrecht in die Grube, Heimat): ab 14 m Tiefe liest er im Chat
  und im Feed über der Welt „Die Grube steht im Dünensandstein (Wüste), 32 Ma alt; darunter fehlen 540–40 Ma (29 Phasen Abtrag).“
  (Sprach-Tafel `welt.grube.*`, de + en). Vorher (Kopf 23f0bf91): dieselbe Grube 17,5 m tief gab „glut“ und kein Wort — das Graben
  maß die Tiefe gegen die eigene Sohle (`_voxelSurfaceY` nach dem Hieb); jetzt misst es gegen den gewachsenen Boden (`_gewachsenY`),
  der Ertrag wird ab 14 m Stein. Das Bild ist im Container nicht schießbar (der GPU-Prozess stürzt bei jedem Werkbank-Start).
- Stations-Kandidat (`cloud-post/gelaende-kern-1-station/`, Diff gegen Zweig `punkte-maschine` a8fa6792, Mess-Seite wörtlich, 22 410 ms):
  archiv#3 lagen3m 3 gegen episoden3m 1 → ROT · archiv#4 1 000 Säulen, 495 Lücken, 495 einer Phase zugeordnet (100 %) · archiv#5 152 von
  153 vergleichbaren Altern (99,3 %), 47 abgetragen beim Namen, 609 ms je Ort.

## Geschnitten (Kopf 2 — das Buch der Schichten und Fossilien, GESETZBUCH-MODUS)

- Eigener Gesetz-Kern schicht-core.js (`__schichtCore`, cores.manifest.json `schicht`, Vertrag docs/studio-vertrag.md): die Schichtfolge
  zog aus gelaende-core.js aus (227 Zeilen → 0; Absenz-Grep `schichtfolge|SCHICHT_FAZIES` in gelaende-core.js = 0). Die Episode ist die
  Bank in ihrer Lage (`schichtfolgeBei`: `lage:paket/bank`, Dauer `bankMa`, Band Vail et al. 1991 0,01–3 Ma).
- DAS BUCH DER FOSSILIEN im selben Kern: `FOSSIL` (12 Kladen mit Reichweite nach ICS 2023 / Benton 1993, Artdauer nach Raup 1991 und
  Stanley 1979, Fazies-Bindung nach Allison & Briggs 1991), `formenBaum(samen)` (der Baum der Formen des Planeten-Samens: je Klade drei
  Linien aufeinander folgender Arten mit Vorfahr und Namen), `fossilBei(baum, lage, x, y, z)` (der Fund der Zelle: nur eine Art, die zum
  Alter der Lage in ihrer Fazies lebte).
- EIN Anschluss im Stamm: das Modul Gelaende/grube (stamm/gelaende-grube.js: `_schichtfolgeDerWelt`, `_schichtfolgeWort`, `_fossilAn`,
  `_fossilWort`); das Graben (stamm/kampf.js) sagt nach dem Gestein den Fund in den Chat des Spielers (Sprach-Tafel `welt.grube.fund*`,
  12 Kladen, de + en).
- Prüfbühne worlds/schicht (eigenes Document, strikte CSP) mit Bild und Richter `npm run probe:schicht-buehne` (sieben Lehren, zwei
  Selbsttests: die Episode ohne Bank, der gewürfelte Fund).

## Gemessen (Kopf 2)

- IM SPIEL (Werkbank swiftshader, frische Welt, Heimat `anazh-realm-seed`, der echte Grabe-Pfad `tryMouseBreak`): Messort X −38,5,
  Z −68,5, Sohle 14 m — der Spieler liest „Fund im Dünensandstein: Trithetherium gormiensis (Säugetier), lebte vor 32.1–30.8 Ma,
  ausgestorben.“ Vorher (Kopf 92e1f5a9): 0 Funde, 0 Gesetze.
- Mess-Seite des Fossil-Kandidaten (12 963 ms kalt): S1 100 Funde, 100 im Baum (100 %), alle ausgestorben; S2 100 Aufschlüsse,
  495 von 495 Paaren in der Folge (100 %), Erstauftreten je Klade 96,8 %.
- Prüfbühne (node, 12 Land-Orte): 11 769 von 11 769 Funden im Baum (8 Kladen); 328 438 Paare in 235 Aufschlüssen ohne umgekehrte
  Reichweite; ROT ehrlich: Bank-Dauer im Vail-Band 74,6 % (Tiefsee außerhalb), 872 Fels-Bänke im Grundgebirge in 141 Grabungen
  (Täter `felsLageO`).

## Offen (mit Adresse)

- archiv#3: im Buch ist die Bank die Episode; an der Heimat-Stufe liegt die 3-m-Grabung aber im Grundgebirge (2 616 Ma), wo das
  Fels-Gesetz `felsLageO` (gelaende-core.js, auch WGSL) noch Bänke zeichnet — 3 Lagen gegen 1 Episode, ROT. Die Prüfbühne nennt den Täter.
- archiv#6–#8: Wand km, Fachjury, 100 Welten — nicht angefasst.
- fossil#3–#6: nicht angefasst (Baum und Funde stehen; die weiteren Sprossen messen darüber).
- klimazonen#2: das Soll misst Erd-Höhe, die Welt ist gestaucht (planet-core.js `sv` = 0,0587; Kühlung 0,1108 K/m). Kühlung auf
  0,0065 K/m setzen nimmt der Heimat jeden Schnee (Berge ≈ 250 Spiel-m) — Entscheid des Koordinators.
- unterwelt#3–#6: das Höhlen-Netz 10 km ist nicht gebaut (die Höhle bleibt das Rausch-Band in `dichte`).
- Station nicht gefahren: der Läufer der Liste im Zweig `punkte-maschine` verlangt den Spiel-Klon (im Container 115 s ohne Urteil).

## Status

Geschnitten: das Buch der Schichten und Fossilien als eigener Gesetz-Kern mit Prüfbühne und EINEM Anschluss im Graben · Gemessen: Funde
im Spiel 0 → 100 im Baum (100 %), Folge 495/495 · Offen: siehe oben mit Adresse · Kopf: Vorprüfung 3 im Zweig `gelaende-kern-1` (Basis
c14ec95b995856778d3237dc3ad7c2e94dfad066) · buchbar: leben.evolution.fossil#1, #2 (mit dem Stations-Kandidaten); archiv#4, #5 aus Kopf 1
· Karte 2 gebucht 174 von 1 718 · ZWISCHENSTAND.
