# Stand-Blatt markt-buch-1 — Markt und Waren als Gesetzbuch (`markt-core.js`)

Dateien (Gebiet der Bahn, Post des Koordinators an alle 09:50): markt-core.js · fachwerk-core.js (Marktstand, Platz-Plan) · koerper-core.js · stamm/siedlung-bewohner.js (Händler an der Theke, Stand des Abends, Schritt am besetzten Ende — Leib am Stadtplatz) · stamm/siedlung-ort.js · stamm/daten.js · stamm/dienst.js · index.html · worlds/fachwerk/index.html · worlds/markt/ · cores.manifest.json · package.json · scripts/diag-markt-buch.cjs · scripts/diag-fachwerk-contract.cjs · scripts/diag-koerper-kern.cjs · scripts/diag-studio-vertrag.cjs · scripts/lib/kreatur-mensch.cjs · scripts/lib/welt-boot.cjs · spec/asset-contract/ (Golden ausstattung, Ratsche) · spec/stamm/modul-karte.json · docs/studio-vertrag.md — nicht berührt: stamm/gelaende-kollision.js

Status: ZWISCHENSTAND · Karte 2 gebucht 182 von 1 718 · Basis main 9cc72f3e55806bb06b32d0ad8a4d1929460f91f5 · Kopf 2 85d0d36af51ed0d07b5ae5bd1ab7f56aae181ca6

## 1.12. — Täter-Zahl (gemessen in node an main abb95ad5, vor dem ersten Schnitt)

- `koerper-core.js:7281` `BESTAND_GESETZ.herstellung` trägt **3 Waren** (kraut, eisen, fleisch) — Soll 10 an einem Markt.
- Preis-Schlüssel im Kern `__koerperCore`: **0**; ein Stand-Halter (`koerper-core.js:7369` `bestandHalter("stand", …)`) trägt die
  Felder art · ware · h · n · cap · rate · fenster · her · ver — **kein Preis**, **eine Ware** je Stand.
- `stamm/siedlung-bewohner.js:1622` `_bestandAnlegen`: je Händler EIN Stand mit EINER Ware „der Reihe nach“ aus den Waren der Berufe —
  der Stand verteilt drei Waren über die Stände, kein Stand trägt mehr als eine.
- `stamm/bau-vorlagen.js:1197` `marktstand_dorf`: nur Gestalt (Tisch, Pfosten, Plane) — kein Bestand, kein Preis am Bauplan.
- Stände der Standard-Welt mit Preis: **0** (Station Radeon @ff161c95: 10 Stände, 3 Waren; GTX @e80f9c5d: 19 Stände) —
  Akten im Zweig `punkte-maschine` unter `vision/richter/mensch.wirtschaft.markt.2.*`.
- Zwischen ff161c95 und abb95ad5 fasste kein Commit `koerper-core.js` oder `stamm/bau-vorlagen.js` an (`git log` leer) — die Täter-Zeilen stehen.

## Plan (Chokepoint + was stirbt)

Chokepoint: `BESTAND_GESETZ.herstellung` + `_bestandAnlegen` — das Buch `markt-core.js` trägt Waren, Rezepte, Herstellung je Tag,
Bestand je Stand und Preis aus Knappheit; der Stand liest Bestand und Preis aus dem Buch. Stirbt: die Tafel `herstellung` mit drei
Waren als eigene Quelle in `koerper-core.js` und die „eine Ware der Reihe nach“ je Stand.

## Sprossen (beansprucht)

- `karte2.mensch.wirtschaft.markt#2` — Kandidat steht (cloud-post/markt-buch-1-station/), am Wirt grün gelesen, Station an der GPU offen
- `karte2.mensch.wirtschaft.stoffstrom#2` — Kandidat steht, am Wirt grün gelesen, Station an der GPU offen

## 1.12. 17:00 UTC — ZWISCHENSTAND

**Geschnitten:**
- `markt-core.js` (neuer Gesetz-Kern `__marktCore`, §9 FUNKTION): 13 Waren (korn, mehl, brot, gerste, bier, kraut, fleisch, eisen, salz,
  holz, kohle, wolle, tuch), Rezepte mit Erhaltung (je Rezept hinein = hinaus, benannter Schwund), Herstellung je Tag, Bestand je
  Stand, Preis aus Knappheit (King/Davenant-Tafel, Jevons außerhalb), Kosten tragen den Preis des Rezepts (Assize of Bread and Ale
  1266), Missernte als Eingang (`marktErnte`); elf Bänder mit Quelle (`LEHREN`), Selbsttest mit drei Mutanten in gate:studio-vertrag.
- koerper `BESTAND_GESETZ.herstellung` fällt — die EINE Quelle ist markt-core `HERSTELLUNG` (Absenz-Grep: 0 Leser im Spiel).
- Der Anschluss: `_bestandAnlegen` legt das Buch jedes bewohnten Orts an (`S.markt`, auch das Dorf ohne Stand), `_marktLesen`
  nennt Bestand und Preis, `_marktTafel` schreibt vor jedem Tausch die Tafel des Stands ins Tagebuch (`journal.markt-tafel`).
- Prüfbühne `worlds/markt/` (Regler der Hülle: Ernte-Faktor, ab Tag, Tag der Tafel, Esser, Stände; Tafel, Brotkurve, Lehren).
- Linse `gate:markt-buch` (B1–B6, fünf Täter beim Namen im Selbsttest; in check:statik, < 1 s).

**Gemessen vorher → nachher** (Werkbank an main abb95ad5 + Kopf, echte Siedlungen, Liste mit `_bewohnerListe`):
- Stadt „dorf 7 120“ (300 Köpfe, 12 Händler): Stände mit Preis **0 → 12 von 12**, Waren am Markt **1 (fleisch) → 11** mit Preis;
  Missernte 7/10: Brot 1.328 → 2.02 (+52,1 % in 3 Tagen), nach der Ernte −4,2 %; 12 Tafeln im Tagebuch.
- Dorf „start“ (89 Köpfe, 0 Stände): Waren im Strom über 7 Tage **1 (kraut) → 11**, hinein 3418.352 · hinaus 3370.352 (bilanz +0,0071).

**Vor-Schub (17:35 UTC, Tafel vom 1.12. 13:40, 16 Befehle):** 14 grün; ROT auch auf main abb95ad5 in derselben Zeile (nicht dieser Kopf):
`gate:chunk-satz` (URTEIL AWAIT nach 314 s — die Seite unter swiftshader, main 317 s) · `gate:takt` T18 „die Rückkehr zeigt denselben
Bestand: … anders 53 … Täter _saatGeht (die Saat)“ (main: dieselben 53).

**Die WIP-Rufe 16:21 und 17:22 liefen nie:** `[skip ci]` in der Message hält JEDEN Push-Lauf an, auch die GPU-Probe (gpu-probe.yml
`on: push`) — 0 Läufe am Zweig markt-buch-1-wip. Auch der dritte Ruf 17:48 UTC (6de03c6b) lief nie: sein Betreff NANNTE die Marke
im Satz („ohne [skip ci]“), und GitHub liest sie überall in der Message — 0 Läufe am sha. Der Ruf 18:2x UTC nennt sie nicht.

**Offen mit Adresse:**
- Der Lauf der Station an der echten GPU (Station nicht gefahren: swiftshader-Absturz des GPU-Prozesses) — Vor-Richter.
- Das Bild-Dreier (vorher/nachher von der echten GPU, probe-post) — nach dem nächsten WIP-Ruf.
- Die doppelte Zählung des Mehlbodens (koerper MEHL_GESETZ ↔ Buch) — `karte2.mensch.wirtschaft.energie#2`.
- Die Kiste der Stadt ohne eigenes Feld und ohne Schmiede trägt kein Kraut und kein Eisen (der Wagen fährt nur im Ort) — `karte2.mensch.wirtschaft.handel#2` (Routen zwischen Orten).

## 1.12. ~21:30 UTC — ZWISCHENSTAND: der Markt, den man sieht

**Geschnitten:**
- Der Stand zeichnet das Buch: fachwerk `ausMarktstand` liest das Sortiment beim Namen (markt-core `auslageWaren` aus dem Samen
  des Stands) und legt je Ware ihr Gebinde auf feste Plätze (Tisch vorn und hinten, Ablage, Boden seitlich): Sack (Korn, Mehl,
  Gerste, Salz — offen, die Ware im Mund), Laibe, Firkin mit Krug (Bier), Raummeter-Scheite, Korb Kohle, Ballen Wolle, Tuchrollen.
  Bis hier würfelte der Same Obst, Rüben und Brot, die kein Buch kannte. Ohne das Buch steht kein Stand (laut, kein Fallback).
- Die Welt stempelt das Sortiment (`ORT_AUSSTATTUNG.stand.gestalt` → `__gestalt`, in `_ortStuecke` — der Leser `_dorfErlebnis` reicht
  es jetzt wie der Vorrat); das Buch zählt die Stände des Plans (`standI` = `orte.werk.stand`): Stand k am Platz = Stand k im Buch.
- Linse `gate:markt-buch` B7: der Stand k, gebaut wie die Welt ihn stellt (nah und mittel), zeigt genau die Waren des Buchs —
  gemessen am Farbton jeder Ware in den Feldern der Auslage; Mutant „Auslage aus dem Würfel“ ROT beim Namen.
- Hinweis an zeit-sprung-1: `fachwerk-core.js` nur in `ausMarktstand` (Waren-Abschnitt) und im Schatten-Wurf des Stands,
  `stamm/siedlung-ort.js` nur `_ortStuecke`, `ORT_AUSSTATTUNG.stand` und die Stand-Zeile in `_dorfErlebnis`.

**Gemessen:** Waren an einem Stand (Werk-Blick, Same 585 = Stand 0 von 3): vorher 2 Körbe + 1 Fass (Zufall) → nachher 4 Waren
des Buchs in 12 Gebinden (Korn, Brot, Holz, Tuch); Albedo des Stands über alle 1 023 Sortimente × 2 Stufen 0,093–0,443 (Band 0,08–0,45);
Asset-Vertrag v6a: 9 Fälle marktstand neu gemünzt, die übrigen byte-gleich.

**Offen mit Adresse:** das Bild-Dreier an der Kamera des Platzes (`bild:stadt-voll@0.5`: vorher main 0c7c6e84 · nachher 0425123a,
Rufe 1.12. ~21:20 UTC) — danach der Kopf.

Kopf: (folgt) · Karte 2 gebucht 176 von 1 718 · Status ZWISCHENSTAND

## 2.12. ~00:00 UTC+1 — ZWISCHENSTAND: die Szene nach dem Urteil NÄHER (a0df53c2)

**Geschnitten** (WIP `markt-buch-1-wip`, auf main cc9b0ed349cb6876f7d92ceed83b88d68a0ea7d1):
- **0 Leute in der Kiste:** die Kiste weicht dem Menschen, nie der Mensch der Kiste. Der freie Fuß jeder Kiste (stamm
  `_bestandFuesse`, EINE Lage für das Bild `_bestandKisten` und die Linse) meidet jeden Stand der Siedlung (halbe Diagonale + Saum
  `BEWOHNER.saumM`); der Wurf der Leute bleibt byte-gleich main. Die erste Fassung (der Mensch weicht) zog an stadt-voll den Wurf
  aller späteren Stände mit — ein Steckenbleiber am Abend (wohnhaus #606911, 19.23 Uhr), am main grün: verworfen, nicht gepflastert.
- **Die Ware als Stück:** die Fleisch-Kiste trägt Keulen mit Knochen (Stoff `knochen` 0xe8dfc4) statt der Platte („Mauer“, a0df53c2)
  und statt der knochenlosen Keule („Scheit“, f0b4feda).
- **Die Mitte zeigt jede Ware einmal:** marktstand L1 grob je Gebinde, Plätze nach dem Sortiment — L1 max 704/1 158 → 580 (Budget 620)
  über alle 1 023 Sortimente, Albedo 0,091–0,443, Deckungsgleich ± 8 cm; Asset-Vertrag v6 ausstattung neu gemünzt.
- **Linse:** kreatur-mensch `standImStueck` misst an den echten Füßen (Stand · Scheune · Ofen) und nennt „Kisten ohne Fuß“;
  Täter `bewohner-in-kiste` (die Kiste, die den Stand nicht kennt) — ohne den Schnitt ROT am Täter (657.0/443.0 an stadt-voll).

**Gemessen:** Linse bewohner `--selftest`: Täter 27 von 27 rot beim Namen, Grund grün, 915 s (main cc9b0ed3 Grund 467 s ohne
Selbsttest). gate:markt-buch B1–B8 grün, sieben Täter. Bild f0b4feda (stadt-voll, 12.30): niemand im Kisten-Block (a0df53c2: einer darin).

**Offen mit Adresse** (die drei zählbaren Merkmale des Urteils 22:45):
- „≥ 3 Stände mit je ≥ 2 Waren-Arten im Bild“: der Messort stadt-voll zeigt **2 Stände** (der grün-gestreifte: Säcke + Krüge;
  der violette: Ballen + Rollen) — der dritte liegt außerhalb des Blicks; Stand-Lage und Kamera sind nicht diese Bahn.
- „an ≥ 2 Ständen ein Kunde zugewandt“: die Orte vor jedem Stand liefert der Plan (fachwerk `platzAnziehung` „gast“, Blick `zu`),
  das Zuwenden baut leib-ruhe-1.
- Der Kisten-Block bleibt dunkel (6 geschlossene Holz-Kisten, 2 cm Fuge): `BESTAND_BILD.kisteM` liest auch die Ladung des Wagens
  (`stamm/siedlung-verkehr.js`), nicht ohne dessen Bahn.
- Kein Vorprüf-Kopf bis „W10 heil“ (Koordinator 23:48); das Nachher-Bild 0ec78fe5 folgt im WIP.

Kopf: (folgt, W10) · beansprucht `karte2.mensch.wirtschaft.markt#2`, `karte2.mensch.wirtschaft.stoffstrom#2` · tiefste offene Sprosse:
markt → markt#2, stoffstrom → stoffstrom#1 (Preis beim Setzer) · Karte 2 gebucht 181 von 1 718 · Status ZWISCHENSTAND

## 2.12. ~01:30 UTC+1 — ZWISCHENSTAND: die Kisten als Stücke (Bilder 0ec78fe5 · 50faf759 · 8b51d802, stadt-voll 0,5, Radeon)

**Geschnitten:** der Stand zeigt seine sechs Kisten offen in EINER Lage (`BESTAND_BILD.lagen.stand` 1; die Scheune lagert weiter in
zwei, die zweite Lage jetzt auf der Kistenhöhe statt dem Abstand), 10 cm Fuge je Kiste (`fugeM`, nur im Fuß — die Ladung des Wagens
liest `kisteM` unverändert); die Kisten eines Stands suchen ihren Ort als GANZES Muster am nächsten freien Versatz, erst dann je Kiste
(`_bestandFuesse`); die Keule trägt ihren Knochen ⌀ 8,5 cm.

**Gemessen (Bild):** a0df53c2 ein 1,9 × 1,2 m dunkler Quader, einer darin → 0ec78fe5 zwei 1,2 m hohe Säulen, niemand darin →
50faf759 / 8b51d802 sechs offene Kisten, jede mit drei Keulen und zwei quer obenauf, niemand darin. Linse bewohner `--selftest`
27 von 27 Täter rot beim Namen, Grund grün (900 s); gate:markt-buch B1–B8 grün.

**Merkmale des Urteils 22:45 im Bild 8b51d802:** 1 von 3 — „0 Leute in Kiste oder Theke“ ✔ · „≥ 3 Stände mit ≥ 2 Waren-Arten“ 2 von 3
im Blick (Stand-Lage und Kamera nicht diese Bahn) · „Kunde zugewandt“ 0 (leib-ruhe-1; der Einkauf des Haushalts liegt um 8 Uhr,
koerper `TAGES_GESETZ.einkauf` — um 12.30 kauft niemand).

Kopf: (nach „W10 heil“) · Karte 2 gebucht 181 von 1 718 · Status ZWISCHENSTAND

## 2.12. ~02:05 UTC+1 — ZWISCHENSTAND: die Reihe blickt zur Gasse, der Händler steht hinter seiner Theke (WIP 92ec1a12)

**Geschnitten:** Im Plan (fachwerk `dorfLayout`) richtete sich die Reihe nach der Parität ihres Index (`th: zi % 2 ? 0 : π`).
Die Reihe 0–2 kehrte deshalb der Gasse und dem Blick den Rücken, und ihr Händler stand auf der Seite der Gasse. Jetzt richtet
sich jeder Stand nach seiner Lage zur Platzmitte (`th: z < cz ? π : 0`). gate:markt-buch B9 prüft zusätzlich die Front: der Gast
steht näher an der Gasse als sein Stand, Täter `frontWeg`.

**Gemessen:** Gast näher an der Gasse als sein Stand: vorher 3 von 6, nachher 6 von 6. Selbsttest 10 von 10 Tätern beim Namen.
Bild b8cda2c7 (GRÜN): die Rolle liest sich als Tuch, hinter der grünen Bude steht kein Leib. Bild 92ec1a12 (GRÜN, Radeon 890M,
223 s): die grüne Bude zeigt ihre Front in die Gasse, ihr Händler steht an der Theke, und hinter der violetten Tuch-Bude steht
der zweite. check:statik am neuen Plan grün (607 s). Kreatur-Linse bewohner am neuen Plan: 27 von 27 Tätern beim Namen, Grund
grün, 872 s.

**Geschnitten (Golden):** Die Samen 1..3 des Marktstands sind die Masken 1..3 des Buchs (Korn, Mehl, Korn+Mehl). Unter dem
Golden stand damit nur der Sack, deshalb blieb ausstattung.json byte-gleich, als die Rolle von ⌀ 0,22 auf 0,15 m schrumpfte. Der
volle Stand (Same 1023, alle zehn Waren, L0 und L1) ist jetzt eingefroren. gate:fachwerk-contract hat eine neue Zeile: je Gebinde
färbt ein Mutant seine Waren um, und mindestens ein Fall des Marktstands muss seinen Abdruck ändern. Der Golden liest Gebinde
1 von 7 → 7 von 7. Der Selbsttest ohne den vollen Stand ist ROT beim Namen (laib, fass, stapel, korb, ballen, stueck). Ratsche
v6a 241 → 243 Fälle, keiner kippt; 120 s (9b62b74).

**Offen:** die fünf Teile der Kreatur-Linse mit Stoppuhr für den Kopf (laufen) · der Kunde vor dem Stand (leib-ruhe-1) ·
**die unterste offene Sprosse** (Front-Tafel 30.11.): Leiter markt → `markt#2` (beansprucht, sie ist die unterste); Leiter
stoffstrom → `stoffstrom#1` (Richter „Zeitraffer: Halde kleiner, Barren am Ofen, Werkzeug in der Hand“, Akte GTX @c14ec95b
„keine Kette Erz → Barren → Werkzeug“). Der Kandidat `stoffstrom#2` bucht erst über #1. Die Kette der Hütte ist nicht das Buch
des Markts, deshalb ziehe ich sie nicht an diese Bahn; Koordinator, bitte entscheide, ob #1 eine eigene Bahn bekommt oder ob
markt-buch-1 sie trägt.

Kopf: (nach „W10 heil“, Kopf 1 auf main 6fe56b146bb9c8fc1e729e0a17d9d8a3808b393c) · beansprucht `karte2.mensch.wirtschaft.markt#2`,
`karte2.mensch.wirtschaft.stoffstrom#2` · Karte 2 gebucht 181 von 1 718 · Status ZWISCHENSTAND

## 2.12. ~02:30 UTC+1 — ZWISCHENSTAND: die Szene 00:54 (Händler hinter jeder Theke · Tuch im Maß des Stoffs · je Bude eine andere Kiste), WIP b8cda2c7

**Geschnitten:** (1) Der Laternen-Setzer des Plans (fachwerk `dorfLayout` setz) hält den Raum des Händlers frei
(`haendlerPunkt`, EINE Quelle mit `platzAnziehung`; `MARKT_GESETZ.haendlerRaumM` 1,1 m = Kapsel 0,35 + Raum eines Gehenden 0,75).
(2) Die Tuchrolle hat das Maß des Stoffs: markt-core `GEBINDE.stueck` aus dem Kersey-Band (1 Yard + Nail breit, 17 Pfund auf
15–16 Yards), doppelt gelegt, ⌀ 0,15 × 0,49 m, 3,2 kg. (3) Die Kiste des Stands (`_bestandAnlegen`) trägt eine andere Ware als
seine zwei nächsten Stände.

**Gemessen:** Die Sonde an stadt-voll um 12 Uhr fand den Händler von Stand 4 3,0 m neben seinem Punkt; der Täter ist
laterne_dorf #1026, 1,16 m hinter der Theke. Am Plan dorf 7 300: nächste Laterne 1,16 → 1,66 m; an dorf 7 30: 1,46 → 1,71 m;
Laternen 1 229 → 1 229. Am Raster der Stadt trug vorher jede Spalte dieselbe Kiste, jetzt keine (eisen, fleisch, kraut, kraut,
eisen, fleisch). gate:markt-buch B1–B10 grün, Selbsttest 9 von 9 Tätern beim Namen (neu: B9 Laterne an der Theke, B10 Spalte
mit einer Ware).

**Offen:** das Bild zu b8cda2c7 (stadt-voll 0,5, die Probe läuft) · die Kreatur-Linse bewohner und check:statik am neuen Plan
(laufen) · der Fingerabdruck des Goldens ausstattung.json liest die Tuchrolle nicht (byte-gleich trotz geänderter Ware am
Tuch-Stand; `scripts/diag-fachwerk-contract.cjs` `goldenWand`) · der Kunde vor dem Stand (leib-ruhe-1).

Kopf: (nach „W10 heil“, Kopf 1 auf main 6fe56b146bb9c8fc1e729e0a17d9d8a3808b393c) · beansprucht `karte2.mensch.wirtschaft.markt#2`,
`karte2.mensch.wirtschaft.stoffstrom#2` · Karte 2 gebucht 181 von 1 718 · Status ZWISCHENSTAND

## 2.12. ~03:50 UTC+1 — ZWISCHENSTAND: der Händler steht AN der Theke (Merkmal 03:13), WIP d745f2b5

**Geschnitten:** (1) `fachwerk-core.js` `haendlerPunkt` setzt den Händler aus dem Gesetz, nicht aus einer Zahl: Mitte des Stands +
halbe Tischtiefe (`MARKT_GESETZ.thekeM` 0,48 = `marktstand_dorf` Tisch 0,96/2) + Kapsel 0,35 (LEIB) + Spalt 0,1 m — die Hand
reicht über die Theke (Greifraum DIN 33402, 5. Perzentil ≈ 0,6 m); `hinterM` 1,85 fällt (sein einziger Leser war `haendlerPunkt`).
(2) Der Wirt (`stamm/siedlung-bewohner.js`) liest den Punkt als Werk mit Theke (`_haendlerWerk`, `theke: true`); `_standRand`
gibt an der Theke den Gehraum 0 — vorher hielt `standRandM` 0,75 jeden Punkt unter 1,58 m von der Mitte für Wand.
(3) Der Golden `ausstattung.json` liest jede Ware: zwei Fälle `marktstand` Saat 1023 (alle zehn Waren, L0 und L1), Fälle
241 → 243 (Ratsche v6a mit).

**Gemessen:** Sonde stadt-voll (Kopf d745f2b5, das Spiel im Browser): 5 von 5 Händlern bei 0,93 m hinter der Mitte (vorher 1,85),
Leib = Werk = Punkt, Blick zur Front cos 1, der Wirt rückt keinen (ist = ur). Luft vor der Tischkante 1,37 → 0,10 m.
gate:markt-buch B1–B11 grün, Selbsttest 12 von 12 Tätern beim Namen (neu B11: `fernVonTheke` Spalt 0,92 · `randAnTheke` Gehraum
an der Theke). Golden: Gebinde im Fingerabdruck 1 → 7 von 7 (Linse in `diag-fachwerk-contract.cjs`, Mutant je Gebinde). Laternen
1 229 → 1 229. Kreatur-Teile 850 · 848 · 834 · 765 · 748 s (je ≤ 1 150). jagdkreis rudel 11/55 = 0,20 am Rand des Bands
[0,2, 0,4], gleich am Kopf und an main cc9b0ed (unter Last 32/235 = 0,14 ROT, geerbt).

**Bild d745f2b5** (stadt-voll 0,5, GTX 1050, GRÜN 478 s): die Händlerin des linken Stands steht HINTER der Theke, die Hand auf dem
Tisch zwischen den Pfosten (92ec1a12: an der Ecke). Der Händler des rechten Stands (Stand 4, th 0, Front −z) steht 0,93 m hinter
der Mitte bei z 458,07 — 50° rechts der Blickachse, außerhalb des Bildrands; die Sonde zählt ihn (5 von 5 an der Theke).
check:statik grün 539 s am Kopf. jagdkreis an main 6fe56b14: rudel 11/55 = 0,20, gleich am Kopf — der Rand ist geerbt.

**Offen:** Kreatur-Linse bewohner und vor-schub am Kopf (laufen) · Teil 4/5 an main 6fe56b14 unter Last (folgt) · der Kunde vor
dem Stand (leib-ruhe-1).

Kopf: (nach „W10 heil“, Kopf 1 auf main 6fe56b146bb9c8fc1e729e0a17d9d8a3808b393c) · beansprucht `karte2.mensch.wirtschaft.markt#2`,
`karte2.mensch.wirtschaft.stoffstrom#2` · unterste offene Sprosse markt#2 · Karte 2 gebucht 182 von 1 718 · Status ZWISCHENSTAND

## 2.12. ~04:50 UTC+1 — ZWISCHENSTAND: der Händler am rechten Stand (Post 04:16), der Knoten am Abend, WIP 97499c1

**Der rechte Stand im Bild d745f2b5:** die Kamera von stadt-voll steht bei 842,49/451,79 und blickt nach 857,26/449,21, der Rahmen
reicht ±53,8° um die Achse (75° senkrecht, 16:9). Der Händler von Stand 4 steht bei 847,69/458,07 (Sonde im Browser: Leib = Werk =
Punkt, 0,93 m hinter der Mitte, Blick zur Front cos 1) — **60,3° rechts, 6,5° jenseits des Rands**. Der Stand selbst reicht von
48,7° (fernes Ende, im Bild: die Pfosten mit den Stoffrollen) bis 64,9°; seine Mitte liegt bei 55,7°, schon außerhalb. Gegenprobe
am linken Stand: Händlerin 1 bei −32,7° → Pixel 510 von 1 920, im Bild steht sie bei ≈ 515. Mein Satz von 03:50 („50° rechts“)
war falsch gerechnet — die Zahl ist 60,3°. Der Händler steht also hinter seiner Theke; das Bild zeigt nur das ferne Ende seines
Stands. Ihn ins Bild zu rücken hieße, ihn vom Gesetz (`haendlerPunkt`, Mitte der Theke) an das Ende zu schieben, das die Kamera
sieht. Das tue ich nicht: die Kamera ist nicht Gesetz dieser Bahn. Frage an die Koordination: gilt das Merkmal mit dieser Rechnung
und der Sonde 5 von 5 als erfüllt, oder fährt ein zweiter Blick (Kamera auf den rechten Stand)?

**Geschnitten seit d745f2b5:** (1) `fachwerk-core.js` `imPlatzStueck(…, eigen)`: der Tritt eines Stands gehört seinem Händler, jedem
anderen bleibt er ein Stück (die Kreatur-Linse zählte die fünf Händler an der Theke als „Stände in einem Stück“). gate:markt-buch
B11 liest dasselbe, Mutant `eigenOhneWirkung` → B11, Selbsttest 13 von 13. (2) Die Höfe in `S.scheunen` tragen ihre Siedlung
(`sied: S`): `_bestandStaende` warf je Takt nah einer Scheune „der Halter undefined gehört keiner Siedlung“ (mein Bruch aus
`_bestandFuesse`). Die Linse `kistenFuesse` liest die Höfe mit. (3) `_spielProgramm` `traegt`: der Stand des Abends liegt nie auf
der Fahrbahn (`_verkehrAufSpur`, dasselbe Urteil wie `_bewohnerPlatz`). Wurzel des Knotens: wohnhaus #606911 stak um 19,23 Uhr
zwischen vier Zuschauern im Ring (kind #846868, kind #351993, wohnhaus #918856, torhaus #279834, je 1,2 m, alle auf der Bahn) —
jeder Punkt beiseite lag in der Bahn. Linse: kreatur-mensch „Stadt: Stände des Abends auf der Fahrbahn“ Soll 0, Täter
`bewohner-spiel-fahrbahn`.

**Gemessen:** Kreatur-Linse bewohner am WIP 97499c1 GRÜN 377 s (vorher am Kopf d745f2b5 ROT): Stadt Stände im Stück 5 → 0, Steckenbleiber 1 → 0, Stände des Abends auf der Fahrbahn 23 → 0 (die 23 zählt der Täter `bewohner-spiel-fahrbahn` mit dem alten Gesetz, rot beim Namen; die vier am Knoten von #606911 waren ein Teil davon), Berührung 0, Wand 0, Händler an jedem der 5 Stände; Dorf Stände im Stück 0, Wiederkehr 1 424 ohne Überlauf.

Kreatur `--selftest --teil=1/5` GRÜN 756 s (45 von 45 Tätern rot beim Namen).

Kreatur Teil 2/5 am WIP 97499c1 ROT 803 s: der Grund schreck warf zweimal je Lauf (`_bewohnerSchritt` las `pts[b.wi]` hinter
dem Ende). Sonde a659ef7: DAS BESETZTE ENDE (`_bewohnerAusweichen`) zählt den letzten Punkt, der Erschrockene trägt den Schritt mit
seinem Fluchtvektor weiter — ein schlafender Bruch, an main 6fe56b14 grün (125 s), geweckt durch die neue Lage der Stadt am Kopf.
Schnitt 6a2ab93: der Schritt mit Lenker fragt den Punkt hinter dem Ende nicht, der Weg endet wie jeder erreichte. schreck am
Kopf: Loop-Würfe 2 → 0, GRÜN 128 s. Die Linse, die ihn beim Namen nannte, ist der Loop-Wurf des Kreatur-Grunds (Datei und Zeile).

Main 9cc72f3e (heißer Tausch) eingemischt, WIP 3946ccd: markt-core trägt ?v=18.546.488 an index.html, worlds/fachwerk und
worlds/markt; merge-tree 0. Kreatur am WIP 3946ccd: Teil 1/5 GRÜN 735 s · Teil 2/5 GRÜN 775 s (schreck ohne Loop-Wurf).

Teil 3/5 GRÜN 732 s · Teil 4/5 ROT 740 s: jagdkreis rudel 32/235 = 0,14 (Band [0,2, 0,4]) — byte-gleich am Lauf vor jedem
Stamm-Schnitt dieser Bahn, Wölfe fasst der Diff nicht an; Gegenprobe Teil 4/5 an main 9cc72f3e eingereiht. check:statik GRÜN
545 s, lint 0 Fehler, format:check grün.

**Kopf 1 geschoben (Zuruf 06:04):** markt-buch-1 = cbabfd7af6a8b4b5b402f6204b960495fc70ad0f auf main
9cc72f3e55806bb06b32d0ad8a4d1929460f91f5 (merge-tree 0, byte-gleich zum WIP 40bb2f6).

**Offen:** Kreatur Teil 5/5 (läuft) · vor-schub (danach) · Teil 4/5 an main 9cc72f3e (danach) · Station an der GPU (Vor-Richter)
· der Kunde vor dem Stand (leib-ruhe-1) · vor-schub und Kreatur-Teile am Kopf (folgen) · Teil 4/5 an main 6fe56b14 unter Last · der Kunde vor dem Stand (leib-ruhe-1).

Kopf: Kopf 1 auf main 6fe56b146bb9c8fc1e729e0a17d9d8a3808b393c (W10 sperrt die Landung) · beansprucht `karte2.mensch.wirtschaft.markt#2`,
`karte2.mensch.wirtschaft.stoffstrom#2` · unterste offene Sprosse markt#2 · Karte 2 gebucht 182 von 1 718 · Status ZWISCHENSTAND

## 2.12. ~07:10 UTC+1 — ZWISCHENSTAND: Kopf 2 trägt das Bildpaar (Post 06:23)

**Geschnitten:** Kopf 2 = 85d0d36af51ed0d07b5ae5bd1ab7f56aae181ca6 auf main 9cc72f3e55806bb06b32d0ad8a4d1929460f91f5 (merge-tree 0),
Vorgänger Kopf 1 cbabfd7af6a8b4b5b402f6204b960495fc70ad0f. Der Code-Baum ist byte-gleich zu Kopf 1; neu sind nur
`cloud-post/markt-buch-1-bild/vorher-9cc72f3e.png` (WIP 0b0e9d33, main ohne das Buch, OMEN GTX 1060, bild:stadt-voll 0,5 GRÜN 205 s),
`nachher-cbabfd7a.png` (WIP 4942198e, Baum des Kopfs, dieselbe Kamera, GRÜN 205 s) und `referenz.txt` (Nr. 6, Viktualienmarkt).

**Gemessen:** GPU-Probe Kopf 1 cbabfd7a auf radeon-890m GRÜN 2 560 s (sippen-wirt 180 s · studio-begehen 289 s · pruefbuehne-licht
94 s · weltbild-frost:echt 168 s · webgl-probe 122 s). vor-schub 14 von 16 grün; die 2 roten byte-gleich rot an main 9cc72f3e
(gate:chunk-satz AWAIT, an main 318 s · gate:takt T18, an main dieselben 53 Bäume), Kreatur Teil 4/5 jagdkreis 32/235 an main
byte-gleich (800 s) — geerbt.

**Der rechte Stand im Bild:** das Nachher zeigt links die Händlerin hinter ihrer Theke (Krüge, Säcke), Scheite, rechts die Tuchrollen.
Der Händler des rechten Stands steht im Spiel hinter seiner Theke (Sonde 5 von 5) bei 847,69/458,07: von der Kamera
842,49/57,57/451,79 (`_ortPose("platz")` der Orts-Tafel) 60,3° rechts der Achse, der Bildrand liegt bei 53,8° (75° vertikal, 16:9);
vom Stand reicht nur das ferne Ende (48,7°–53,8°) ins Bild. Ein gedrehtes Sonden-Bild unter swiftshader blieb in 300 s an der
Navigation hängen (JS-Schleife in traverse) — ein zweiter Bild-Ort mit dem rechten Stand in der Mitte trüge den Beweis an der GPU.

**Offen:** das Auge am rechten Stand (der Händler außerhalb des Bildrands, oben) · Station an der GPU (Vor-Richter) · der Kunde vor
dem Stand (leib-ruhe-1) · Kiste der Stadt ohne Feld — karte2.mensch.wirtschaft.handel#2 · Mehlboden doppelt — karte2.mensch.wirtschaft.energie#2.

Kopf 40: 85d0d36af51ed0d07b5ae5bd1ab7f56aae181ca6 · beansprucht `karte2.mensch.wirtschaft.markt#2`, `karte2.mensch.wirtschaft.stoffstrom#2`
· unterste offene Sprosse markt#2 · Karte 2 gebucht 182 von 1 718 · Status ZWISCHENSTAND

## 2.12. ~07:35 UTC+1 — ZWISCHENSTAND: Kopf 2 am Auge frei (Post 07:27), der Rest am rechten Stand gerechnet

**Gemessen:** Kopf 2 85d0d36a ist am Auge frei, die Stempel-Kette läuft (Lauf 46822279650). Zum Rest „am rechten Stand
(x 1750–1920) kein Händler im Bild“: hinter der Theke kann der Händler dieses Stands nirgends ganz ins Bild kommen. Die Mitte des
Stands liegt bei 55,7°, sein Händler 0,93 m dahinter bei 60,3° (der Schritt nach hinten kostet 4,6°), der Bildrand bei 53,8°. Das
ferne Ende der Theke liegt bei 48,7°; ein Händler dort hinten stünde bei 48,7° + 4,6° = 53,3°, die Mitte seines Leibs 0,5° vor dem
Rand, halb abgeschnitten — und an der ECKE, die das Urteil 03:13 verwarf. Wo der Händler steht, ändert also nichts am Bild; nur die
Kamera (`_ortPose("platz")` der Orts-Tafel, ≥ 10° nach rechts gedreht) zeigt ihn. Die Kamera gehört nicht dieser Bahn, darum
verschiebe ich keinen Händler zur Kamera.

**Offen:** der rechte Händler im Bild — an der Kamera der Orts-Tafel, nicht an dieser Bahn (Koordinator: wer trägt den Blick?) ·
Station an der GPU (Vor-Richter) · der Kunde vor dem Stand (leib-ruhe-1) · handel#2 · energie#2.

Kopf 40: 85d0d36af51ed0d07b5ae5bd1ab7f56aae181ca6 (am Auge frei, Kette läuft) · beansprucht `karte2.mensch.wirtschaft.markt#2`,
`karte2.mensch.wirtschaft.stoffstrom#2` · unterste offene Sprosse markt#2 · Karte 2 gebucht 182 von 1 718 · Status ZWISCHENSTAND

## 2.12. ~09:45 UTC+1 — ZWISCHENSTAND: das Rot von Kopf 2 beim Namen geheilt (WIP), kein neuer Kopf (ORDNUNG 09:37)

**Letzter Kopf:** 85d0d36af51ed0d07b5ae5bd1ab7f56aae181ca6 (am Auge frei 07:27; GPU-Probe GRÜN; Batterie voll 13/18 ROT, die übrigen bis
hier grün, offen 1/18 · 2/18 · 7/18 · 11/18). Der heilende Baum liegt auf `markt-buch-1-wip` 5371322 + Golden-WIP danach.

**Offen:** das eigene Rot von Kopf 2 — gate:haus-fern „marktstand/s1–s3: Wurf L1 IoU 0,781/0,786/0,785 < 0,85“ (an main 0,867/0,860/0,860).
Wurzel: der Werfer der Stufe 3 (`ausWurf` marktstand) zeichnete die Auslage als zwei starre Flächen 0,3 m über dem Tisch und am Boden
nur das Fass; die Gebinde des Buchs reichen bis 1,30 m, die Boden-Plätze liegen bei x ±1,36. Geschnitten (WIP): `ausMarktstand` legt je
Platz die Hülle seines Gebindes in `userData.auslage` (ersetzt `userData.fass`, EINE Quelle), `ausWahl` liest sie aus der L0, der Werfer
wirft je Tisch-Reihe Fläche + Deckel und je Boden-Platz Kreuz + Deckel, die Pfosten-Kreuze liegen auf den Diagonalen des Vierkants
(≤ 48 Dreiecke, Budget 48). Gemessen: Wurf L1 0,781 → 0,858 · 0,786 → 0,856 · 0,785 → 0,857 (Soll 0,85), gate:haus-fern GRÜN 135 s;
Golden ausstattung.json: 3 von 243 Fällen kippen (marktstand s1–s3 L3, 64 → 96 Ecken), gate:fachwerk-contract GRÜN 100 s;
gate:markt-buch GRÜN 27 s. Dazu offen: der rechte Händler im Bild (Kamera der Orts-Tafel) · Station an der GPU · leib-ruhe-1 ·
handel#2 · energie#2.

**Nächster Schnitt:** am WIP lint 0 Fehler · format:check grün · check:statik GRÜN 493 s; die vier offenen Jobs von Kopf 2 lesen; ist jedes Rot geheilt,
Kopf 3 = derselbe Baum flach auf main, sobald W10 (haus-gang-1 Kopf 2) und mp-folge-3 Kopf 5 am main stehen.

Kopf 40: 85d0d36af51ed0d07b5ae5bd1ab7f56aae181ca6 · beansprucht `karte2.mensch.wirtschaft.markt#2`, `karte2.mensch.wirtschaft.stoffstrom#2`
· unterste offene Sprosse markt#2 · Karte 2 gebucht 182 von 1 718 · Status ZWISCHENSTAND

## 2.12. ~11:00 UTC+1 — ZWISCHENSTAND: der heilende Baum auf main ea518a25 (W10 gelandet), kein Kopf vor „beide Wände heil“

**Letzter Kopf:** 85d0d36af51ed0d07b5ae5bd1ab7f56aae181ca6. **Offen:** Kopf 3 wartet auf den Post „beide Wände heil“ (mp-folge-3 Kopf 5);
der rechte Händler im Bild (Kamera der Orts-Tafel). **Nächster Schnitt:** Kopf 3 = WIP bbebc15+ flach auf main (merge-tree 0 gegen ea518a25).

**Gemessen am WIP mit main ea518a25** (Konflikte markt ↔ wolken: beide stehen, Manifest · Kern-Liste · Studio-Vertrag · check:vorab;
?v=18.546.490): lint 0 Fehler · format:check grün · gate:haus-fern GRÜN (marktstand 0,858/0,856/0,857) · gate:fachwerk-contract GRÜN ·
gate:markt-buch GRÜN · check:statik GRÜN (508 s bis zur Zitat-Wand, die das Stand-Blatt beim Namen einer nicht verfolgten Datei fasste — umformuliert,
gate:betriebsgesetz GRÜN 4 s — und der Rest der Kette 69 s) · gate:studio-vertrag GRÜN 4 s.

Kopf 40: 85d0d36af51ed0d07b5ae5bd1ab7f56aae181ca6 · beansprucht `karte2.mensch.wirtschaft.markt#2`, `karte2.mensch.wirtschaft.stoffstrom#2`
· unterste offene Sprosse markt#2 · Karte 2 gebucht 182 von 1 718 · Status ZWISCHENSTAND

