# Stand-Blatt gelaende-kern-1 — ZWISCHENSTAND

## 2.12. 11:40 — main ea518a25 im Kopf-13-Baum (W10 haus-gang-1 steht am main; die Mehrspieler-Heilung noch nicht)

- **Berührte Dateien (mein Gebiet):** `gelaende-core.js` · `hoehlen-core.js` · `spec/profiband/haushalt.json` · dieses Blatt. Der Merge rührt fremde Dateien nur als Vereinigung an: `package.json` check:vorab (meine drei Kerne + `wolken-core.js` von himmel-buch-1), `spec/stamm/modul-karte.json` (Wasser/hydro `_kreaturDachRichtung` + `_gezeitHafen`/`_gezeitMond`; Stoff/material meine fünf Gestein-Namen + `_durchsichtTsl`/`_streuWeichGewicht`/`_streuWeicht`), die Versions-Stempel auf 18.546.490 (auch `worlds/hoehlen|krater|schicht`). merge-tree der Wurzeln: 6 Konflikte, alle Listen oder Stempel, 0 im Gesetz.
- **Vor-Schub am Merge 8c97387:** check:statik · format:check · lint — 3 Befehle grün. Gegen-Lauf am Merge (node, gleiche Saat): Bär ruhen 0,457 · Nahrung 0,396 · ziehen 0,147 — `tagesbudget` GRÜN wie main; Stadtverkehr (`--verkehr --stunde 10 --sek 60`) Urteil für Urteil gleich dem Lauf am main 9cc72f3e (K2–K11 GRÜN, VK nur das kurze Fenster 60 s < 300 s, 5 Ankünfte).
- **Bilder am WIP 7221c5e1 (Radeon 890M, unter dem Himmel von main ea518a25):** bild:hoehle-gang GRÜN (Ziel 5,99 m frei, bodenSatz 97,2 %; die Röhre, hangauf das Portal mit Himmel und Fichten) · bild:krater-rand GRÜN (bodenSatz 33,9 %, Ziel 1 700 m frei; der Napf mit Wall und Zentralberg, am Rand Schnee — klimazonen#2 offen) · gate:webgl-probe GRÜN. Der Vorprüf-Kopf 13 wartet auf „beide Wände heil“ (Post 12:21: W10 heil, die Mehrspieler-Wand steht noch).
- **Kein Vorprüf-Kopf** bis „beide Wände heil“ (Ordnung 09:50); dieser Stand liegt als WIP mit `bild:`-Ruf.

## 2.12. 11:25 — die Bilder und der Verkehr

- **Bilder (Radeon 890M, WIP 84cea2a3):** bild:hoehle-gang GRÜN (Ziel 6 m voraus im Gang frei, Vordergrund 80,0 % → 0,0 %; im Bild die Röhre, hangauf das Portal mit Himmel und Fichten) · bild:hoehle-muendung GRÜN (die Kluft als Grashalde, am Knick die Fels-Stirn mit dem Portal, keine Spalte, keine Platte) · krater-rand GRÜN an a0f43dba (bodenSatz 16,1 → 33,9 %).
- **gate:fahr-leben (lokal voll, 1 193 s):** S2 Klippe und L2 Spaltkante GRÜN; VK ROT — „am Steuer 18 von 21, ohne Platz 3“. Gegen-Lauf (`--verkehr --stunde 10 --sek 60`): main, Kopf 10, 11, 12 alle Wagen am Steuer; Kopf 12 + allein mein neues `hoehlen-core.js` 18 von 21 — EIGEN. Der waagrechte Gang des Munds bei der Stadt läuft 82 m (951,8, 423,9) → (1009,8, 365,9) unter ihrem Erdbau; das Urteil des ganzen Stücks öffnete ihn. Geschnitten: einbrechen kann nur der waagrechte Gang, und nur wo die Fläche der Spalte weniger als `decke` m über ihm trägt; hinter dem Knick nie. Nachher: VK wie main (alle 21 am Steuer), Bär 0,457 · 0,396 · 0,147 GRÜN, gate:hoehlen-sicht GRÜN, der Heimat-Mund byte-gleich zum Bild.

## 2.12. 10:20 — das Rot meines Kopfs (Ordnung 09:49 Punkt 3): EIGEN, an der Wurzel geschnitten

- **Berührte Dateien:** `hoehlen-core.js` (der Einsturz des Ausgangs), dieses Blatt. Kein Schnitt in `stamm/gelaende-kollision.js` oder am Stadtplatz.
- **Gegen-Lauf (node, `diag-kreatur-takt.cjs --proben tagesbudget`, gleiche Saat):** main 9cc72f3e GRÜN — Bär ruhen 0,457 · Nahrung 0,396 · ziehen 0,147; Kopf 10 und Kopf 11 GRÜN, dieselben Zahlen; Kopf 11 + allein `hoehlen-core.js` von Kopf 12 ROT 0,303 · 0,266 · 0,431, Zahl für Zahl die CI. Nicht gewürfelt: eigen.
- **Die Wurzel:** der erste Bär der Probe stand 72 Spielstunden am Höhlenmund (−239, −196), ohne einen Trunk (3 → 0). Kopf 12 ließ die Kluft im Schüttwinkel zurückweichen, aber erst ab der Achse: darunter stand die runde Flanke der Röhre mit 52° (41,5 → 44,1 m auf 2 m), und jede Spalte urteilte mit ihrer eigenen Fläche, ob das Dach bricht — über der Rampe hinter dem Knick brach der waagrechte Gang (Deck 5,7 m), die Rampe hielt (8,7 m), dazwischen blieb eine 0,8 m dünne Platte.
- **Der Schnitt (WIP):** der Einsturz ist ein Urteil des STÜCKS (`netzAusgang` setzt den Knick, wo nur noch `decke` m Fels stehen: der waagrechte Gang bricht ganz, die Rampe hält ganz), die Kluft endet am Knick an der Portal-Wand, und ihre Halde liegt als Tangente an der Röhre — keine Wand der Kluft steiler als 35°. Nachher: Bär 0,457 · 0,396 · 0,147, Trünke 0 → 3, GRÜN; gate:hoehlen-sicht GRÜN; der Strahl des Messorts hoehle-gang bleibt 2,00 m über der Sohle und tritt 19 m vor dem Spieler ins Freie.

## 2.12. 09:45 — die drei Zeilen (ORDNUNG des Koordinators 09:37)

- **Letzter Kopf:** 40516a2181ddee8d65cf8976c5c04980f164c829 (Kopf 12, gelaende-kern-1; GPU-Probe GRÜN 09:04; voll 10/18 „Die Kreatur-Linse Teil 2“ ROT 09:14 am Tagesbudget des Bären — ruhen 0,303 gegen 0,45, ziehen 0,431 gegen 0,15; die Wurzel lese ich gegen den Lauf am main). Der Arbeitsstand liegt als WIP auf gelaende-kern-1-wip (Baum von a0f43dba plus dieses Blatt).
- **Offen:** das Bären-Rot an Kopf 12 (eigen oder gewürfelt: der Gegen-Lauf am main steht aus) · die Bilder krater-rand und hoehle-gang am WIP a0f43dba (Probe-Ruf in der Schlange) · das Voxel-Band (−135 … +282,6 m) trägt den Napf (−396 m) nicht · voxel-worker `fernNass` vor der Hydrosphäre (Datei der Saat-Sitzung) · archiv#2, einschlag#1, fossil#4, unterwelt#4–6, klimazonen#2 (Schnee).
- **Nächster Schnitt:** Kopf 13 = die Flussdämme im Napf (gelaende-core `hydrosphaere`: der Boden jenseits des Bands ist das Gesetz — Dämme > 10 m 1 974 → 0, im Bild 9caf8fa4 keine Felsnadel mehr) + die zwei Messorte (krater-rand Nick −20°, hoehle-gang Nick 26,6°) + die Heilung des Bären-Rots, als Vorprüf-Kopf erst, wenn W10 und die Mehrspieler-Heilung am main stehen.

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

## Gemessen (Kopf 3 im Bau — die Erhaltung je Bauplan, fossil#5)

- Das Buch trägt den Bauplan je Klade (schicht-core.js `FOSSIL`: hart · weich · pflanze; Qualle und Ringelwurm als Weichkörper der
  Meere, Erhaltungs-Potential 0,02–0,03 gegen 0,4–0,95 der Hartteile; Band Allison & Briggs 1991, Schopf 1978).
- IM SPIEL (Werkbank, Mess-Seite des Kandidaten S5, 13 896 ms die ganze Seite): 12 Land-Orte, 1 813 Funde über den Leser `_fossilAn`
  — Erhaltung hart 1,676, weich 0,0555 → hart : weich 30,2 (Soll > 1, Band ≥ 10). Vorher: 0 (kein Bauplan im Buch).
- Der Satz im Chat (#chat-output, de + en): „Seltener Fund im Tonstein: der Abdruck von Gorsulannelis ramiensis (Ringelwurm), lebte vor
  207.3–204.2 Ma — ein Weichkörper, erhalten nur, wo das Gestein ihn rasch versiegelte.“ (Schichtfolge des Orts 62,69° / −159,94°).
- Prüfbühne: hart : weich 27,8; Selbsttest „jede lebende Art gleich“ fällt auf 1,11.

## Geschnitten und gemessen (Kopf 4 — das Buch der Höhlen, unterwelt#3)

- hoehlen-core.js (`__hoehlenCore`, eigener Gesetz-Kern, Manifest, Vertrag): je Zelle 160 m ein Knoten unter der Basis; das Potential
  des Wassers legt den Abfluss zum tiefsten Nachbarn fest (sonst die Quelle), Röhren 4,4–9 m stromauf → stromab, Hallen an Kreuzungen,
  8 % Schleifen; unter weniger als 6 m Fels schließt der Gang. Bänder: Palmer 1991, Horton 1945/Strahler 1957, Ford & Williams 2007.
- EIN Anschluss: gelaende-core `dichteSpalte` → `out.netz`, `dichteBasis` nimmt das Minimum mit dem Abstand zur Wand — Main
  (index.html) und Boden-Faden (`FADEN_QUELLE.kerne`) rechnen dieselbe Funktion; ohne das Buch bricht die Dichte beim Namen.
- Der Zugang: jede Quelle ist ein Ausgang — die Röhre steigt mit Steigung 0,5 (26,6°) in der besten von 8 Richtungen zur Fläche
  (hoehlen-core `netzAusgang`, Radius 3 m, frei von der Decken-Regel); das Netz der Welt liest gelaende-core `hoehlenNetzDer` (die Fläche
  ohne Erdbau, unter Wasser kein Ausgang) — dasselbe Netz schneidet die Dichte und misst die Station.
- Gemessen im Spiel (Werkbank, Heimat, Spiel-Dichte `_fieldDensityAt`, je 2 m entlang jedes Gangs und Ausgangs: Fels bis 12 m unter
  der Achse, Luft in 0,3 · 1,0 · 1,8 m): das System am Spawn plant 101,5 km (593 Knoten), **begehbar am Stück und von der Fläche
  erreichbar 0 → 100,97 km** (607 von 610 Gängen offen, 43 von 54 Ausgängen begehbar, 179 Hallen, Durchmesser-Median 6,25 m, 54 227
  Proben, 800 ms; Soll ≥ 10 km). Der Satz des Spielers: am Ausgang (1451, −112) an der Fläche 20 m steigt die Röhre 82 m hinab ins
  System, das 101 km am Stück trägt. Der Schnitt der Spiel-Dichte zeigt Gang und Halle 80 m unter dem Hügel.
- Prüfbühne worlds/hoehlen (node, 30 Saaten): System ≥ 10 km in 27 von 30 · Horton Rb 4,33 · Gefälle p95 0,62 % · Durchmesser
  Median 6,1 m · Schleifen 8,4 % — alle GRÜN; Selbsttests (kein Abfluss, wilde Höhe, feste Röhre) fallen beim Namen.
- Stations-Kandidat unterwelt S3 im Ordner cloud-post/gelaende-kern-1-station (Diff am Zweig `punkte-maschine` Kopf 98e0b61f: apply OK).

## Geschnitten und gemessen (Kopf 4 — die Fährte, fossil#3)

- Das Buch der Fossilien tritt die Fährte (schicht-core.js `faehrteVon`, `faehrteLesen`): Säuger (4 Füße, Hüfte 0,1–1,2 m) und
  Dinosaurier (2 Füße, 0,5–3,5 m) hinterlassen im Dünensandstein in der Hälfte der Funde eine Fährte statt Knochen, gelegt vom EINEN
  Gang-Gesetz der lebenden Tiere (tetrapoda-core `gangSchritt` bei Fr 0,25 in der Schwere der Welt); Bänder Alexander 1976, Lockley
  1991, Thulborn 1990. Der Anschluss: stamm `_fossilAn` reicht `_gangZeile(false)`, das Wort der Grube liest den Schritt an den Siegeln.
- IM SPIEL (Werkbank, Mess-Seite des Kandidaten S3 wörtlich, 7 119 ms die ganze Seite): 100 Fährten um die Heimat (Säugetier im
  Dünensandstein 40–32 Ma), Abweichung gegen den lebenden Gang p95 **0 → 4,33 %** (Soll ≤ 10 %; vorher keine Fährte). Der Satz
  (#chat-output, de + en) am Messort X 85, Y 90, Z −35: „Fährte im Dünensandstein: 24 Trittsiegel von Trithetherium gormiensis
  (Säugetier), lebte vor 32.1–30.8 Ma — Schritt 0.79 m an den Siegeln gemessen, Hüfte 0.58 m, im Schritt.“
- Prüfbühne worlds/schicht: 990 Fährten (740 Säuger, 250 Dinosaurier), 95 % ≤ 4,20 %; Selbsttest „fester Schritt“ fällt auf 357,8 %.

## Das Paket zu Kopf 4 (Kopf 5, nach dem Wort des Koordinators 12:27 und 13:03)

- **Bild, Höhle (Dreier):** cloud-post/gelaende-kern-1-bild/hoehle-dreier.png — Referenz Jomblang-Höhle (landschaftsform #9, Thomas
  Fuhrmann, CC BY-SA 4.0) ↔ Spiel vorher (main ff161c95) ↔ Spiel nachher (Kopf 4): derselbe senkrechte Schnitt der Spiel-Dichte
  `_fieldDensityAt` von der Quelle (1393, −21, −54) zum Ausgang (1451, 20, −112), 162 m × 85 m, Raster 0,5 m, in zwei Werkbänken.
  Vorher nur die Rausch-Höhle (Luft unter Fels 422 m²), nachher steigt die Röhre von der Quelle zur Fläche (906 m²).
- **Bild, Fährte (Paar):** cloud-post/gelaende-kern-1-bild/faehrte-paar.png — Grabungsfeld 60 m × 60 m um den Messort, je Säule der
  erste Fund bis 10 m: vorher 0 (main kennt `_fossilAn` nicht), nachher 647 Fährten · 603 Knochen; dazu die 24 Siegel der Fährte am
  Messort (X 85, Z −35, 4 m tief) und der Satz im Chat. Kein Dreier: im Bestand fehlt das Foto der Fährte im Aufschluss.
- **Die Richter-Zahl (Mess-Seite der Kandidaten wörtlich, Werkbank am Kopf):** unterwelt#3 systemKm ungemessen („kein
  Höhlensystem“) → 100,97 (Soll ≥ 10) · fossil#3 faehrteAbwProzent ungemessen („keine Fährte“) → 4,33 (Soll ≤ 10).
- **Was am Foto steht und im Spiel fehlt — das nächste Teilsystem beim Namen:** die Einsturz-Doline mit senkrechtem Lichtschacht
  (heute ist der Ausgang eine gerade Rampe mit 26,6°), der Höhlenbach am Grund des Gangs, Tropfstein; an der Fährte das Trittsiegel
  als Relief in der Bank-Fläche (heute liest der Spieler die Fährte als Wort beim Graben).
- **Befund am Apparat (eine Zeile):** kein `:bild`- oder `:echt`-Tor zeigt Höhle oder Fossil am echten Gerät (die vorhandenen: Wasser,
  Tag-Achse, Frost, Kamera, Tier-Gang, Licht) — Ziel: ein Echt-Tor der Höhlen-Sicht (noch ohne Namen in package.json: der Blick durch den Ausgang ins System an der GPU);
  bis dahin trägt der Ruf gate:hoehlen-sicht (Null-Renderer, Spiegel Main ↔ Faden) und das Bild hier.

## Die Heilung zu Kopf 5 (Kopf 6, nach dem Rot des Automaten 14:59)

K8 (gate:koerper-stand) fiel an Kopf 5: die Hang-Suche `__weltOrt` (scripts/lib/welt-orte.cjs) fand bei (−355, −1236) eine
Höhlen-Mündung (das Netz bricht durch die Fläche, hoehlen-core `netzAusgang`, Rampe 26,6°) — das Gesetz sagt dort 3,1°, der Boden
26,1°, der Fuß fand keinen Hang, sondern den Mund. Die Wurzel: das Prädikat `hang` verlangt jetzt, dass der Boden der fünf Proben das
Gesetz IST (`_voxelSurfaceY` = `_terrainMacroSurfaceY` auf 5 cm) — eine Mündung ist Höhle wie der Fels darüber, nie ein Hang. Gemessen:
K8 Hang fein p95 15,2 → 4,7 cm (Ort jetzt (−526, −853)); gate:kamera-laub, gate:werk-im-wasser, gate:welt-boot, playtest grün am Kopf;
gate:chunk-satz (AWAIT 300 s) und gate:takt T18 rot wie auf main ff161c95 (byte-gleich, im Container).

## Die Wurzel von archiv#3 und dem Höhlen-Netz nach Gestein (unterwelt#4–#6)

Beide brauchen die Schichtfolge der Welt im Boden, bevor der erste Chunk steht: archiv#3 die Oberkante des Grundgebirges im
Fels-Gesetz (`felsLageO`, gelaende-core.js, Vertex im Arbeiter und Fein-Term im Shader), das Höhlen-Netz das Gestein im Höhlen-Band
(Karst nur in Karbonat und Evaporit). Heute kennt die Welt ihre Schichtfolge erst über den Planet-Faden (`_schichtfolgeDerWelt`,
kalt 9,4 s, warm 374 ms), und der Stand des Boden-Arbeiters trägt kein Feld dafür: `applyStateSnapshot` in voxel-worker.js kopiert
Feld für Feld (seed, ort, erbgut, …) — die Datei führt die Bahn saaten-sitzung-1. Ohne dieses Feld wären Main und Arbeiter
ungleich (der Spiegel von gate:hoehlen-sicht (a) fiele). Der Schnitt: die Schichtfolge der Welt als Teil des Welt-Stands (ein Feld im
Arbeiter-Stand, gefüllt vor dem ersten Chunk), dann Grundgebirge massig und Netz nach Gestein.

## Kopf 7 — die Heilung von Kopf 6 (Koordinator 17:24: „Kopf 7 heilt das an der Wurzel, VOR dem Buch der Krater")

Die Kreatur-Linse Teil 2, Probe `tagesbudget` (`node scripts/diag-kreatur-takt.cjs --proben tagesbudget`, node, nacheinander):

| Stand | Bär ruhen · nahrung · ziehen | Wolf ruhen · ziehen |
|---|---|---|
| main ff161c95 (Basis von Kopf 6, GRÜN) | 0,457 · 0,396 · 0,147 | 0,595 · 0,405 |
| Kopf 6 9d37fa51 (ROT, zweimal gleich im Automaten) | 0,303 · 0,266 · 0,431 | 0,412 · 0,588 |
| Kopf 7 (Kopf 6 + Heilung, auf main abb95ad5) | 0,457 · 0,396 · 0,147 | 0,595 · 0,405 |

Der Täter (gelesen, nicht geraten): der erste Bär (Fluss bei (−228,8, −254,5)) zieht zum Anker 2,2 km nördlich; sein Kurs führt
genau auf den Ausgang der Höhle bei (−238, −202) (hoehlen-core `netzAusgang`). Dort trug die Röhre ein 2,5 m dickes Dach (46,0–48,6 m
über dem Grund 39,7) — zwischen den Proben 6 und 9 m von `_kreaturUnterFels` (stamm/wasser-hydro.js): der Bär hielt die Zelle für
Himmel, trat unter das Dach, stand rundum „unter Fels“ und kam 72–82 Spielstunden weder vor noch seitlich hinaus. Ohne das Netz
(`out.netz = null`) liest Kopf 6 grün — der Täter ist das Netz an der Mündung, nicht der Bär.

Das EINE Gesetz, drei Leser derselben Wurzel:
- DER LEIB BLEIBT UNTER DEM HIMMEL (stamm/wasser-hydro.js `_creatureGroundY`, `_kreaturBlickVoraus`): Revier, Wasser und Ziel liest
  das Tier an der Fläche; der Schritt aus freiem Himmel unter Fels ist Wand. `_kreaturUnterFels` probt jetzt im Schritt des
  Säulen-Scans (2,5 … 13,3 m je 1,2 m statt fünf Proben): jedes Dach, das der Scan sieht, trifft eine. Die Ebene der Wand steht quer zur
  Richtung in das Dach (`_kreaturDachRichtung`, die Außen-Normale des Felds) — der Leib gleitet längs des Dach-Rands, nie darunter.
- DER WEG UM DIE WAND (stamm/kreatur-verhalten.js `_creatureCharacterWander`): das Wandern liest das EINE Umweg-Gesetz des Ziels
  (`_kreaturUmwegSeite`, tetrapoda `UMWEG_GESETZ`/`umwegSeite`) — kein Zwilling; vorher hielt das Wandern keinen Umweg.
- DER WEG DORTHIN TRÄGT (hoehlen-core.js `netzSpalte`/`netzDichte`): trägt über dem Ausgang weniger als `decke` (6 m) Fels, ist sein
  Dach eingebrochen — eine offene Kluft mit senkrechten Wänden bis zum Portal (Einsturz-Eingang, Ford & Williams 2007). Vorher stand
  die Röhre bis zur Fläche geschlossen und schnitt den Hang als Schlüsselloch mit überhängender Brücke.
- DAS REVIER LIEST STEHENDE WAHRHEIT (stamm/kreatur-leben.js `_kreaturRevierSteht`, wie `_bestandBereit`): die Heilung des Eingangs
  verschob den Takt des Fadens, und der Playtest (G) fiel (2 Invarianten ROT) — sein Bär (−120 m vor dem Spieler, Leine 939 m) legte
  den Anker nach (1289, −2) statt (350, 811): an 5 von 26 Revier-Proben las `_bodenKlasseAt` „kein Fluss“, weil die Hydro-Kacheln
  östlich noch im Faden standen (gelaende-core `hydroRegion` antwortet dann aus der Heimat). Gemessen: mit dem alten hoehlen-core
  ankert er bei (350, 811), mit dem neuen bei (1289, −2) — der Unterschied ist die Bereitschaft der Kacheln, nicht der Fels. Schnitt:
  der Anker legt sich erst, wenn die Kacheln bis 2,4 Leinen stehen — bis dahin ist er FREI (das Tier zieht in der Leine und liest
  keine Klasse); jeder Slot hält sie danach über 1,2 Leinen (wasser-halter), fiel eine, steht das Tier, bis sie wieder steht
  (`AnazhRealm.REVIER_WAHRHEIT` legen 2,4 · halten 1,2). Ein Stillstand schon beim Warten aufs Legen fiel in gate:kreatur-takt
  `windwahl` (die Jagden rechnen ohne Pause: das Kitz stand eingefroren, die Nase roch 0 statt 28 Witterungen; mit dem freien Anker 19, Soll > 0). Nachher: Anker (350, 811) wie main, Playtest 0 Invarianten
  ROT. Dieselbe Reichweite liest die Probe `tagesbudget` für ihre Kacheln vor dem ersten Takt (vorher Abstand + 1 Leine: der Tag
  rechnet ohne Pause, die Kacheln dahinter kamen nie, der Anker legte sich auch dort über „kein Fluss“) — das Soll unberührt;
  mit dem Wartegesetz und der alten Reichweite stand der Bär bei 0,304 · 0,265 · 0,431 und Fuchs und Wolf „ziehen 1“ (die
  Tiere standen den Tag lang), mit der Reichweite des Gesetzes bei 0,457 · 0,396 · 0,147 und Wolf 0,595 · 0,405.
- Bild (Dreier): cloud-post/gelaende-kern-1-bild/eingang-dreier.png — Referenz Škocjan-Höhlen (Bogen fossil-aufschluss-hoehle #17,
  Kanal 10–60 m breit, > 140 m hoch, xiquinhosilva, CC BY 2.0) ↔ Schnitt der Spiel-Dichte (`_terrainDensityAt`, Raster 0,5 m,
  60 m × 45 m) an der Mündung (−238, −202) vorher (Kopf 6) ↔ nachher: die Brücke 1 m unter der Fläche fällt, die Kluft steht offen.
- Der Satz des Spielers am Messort: an der Mündung (−238, −202) steht die Höhle als offene Kluft im Hang; der Bär vom Fluss geht an
  ihrem Rand vorbei nach Norden und ruht am Abend, statt unter ihrem Dach zu stehen.
- `hoehe()` nicht berührt (gelaende-core.js byte-gleich zu Kopf 6): Heimat und Messorte auf vier Dezimalen gleich.

## Kopf 8 — der Hang, der Gipfel, die Gesteinsart je Lage (Koordinator 20:13, 20:28, 20:50, 22:06, 22:50)

- **Der Stein liegt im Raum (der Hang am Dorf, 20:13: „Fels-Textur in Fallrichtung gezogen“):** `schuttKornO` (gelaende-core.js,
  der Detail-Term des Schutts im Boden-Shader) legte die Zellen der Steine in die Waagerechte (x, z) — der Hang zog jeden Stein um
  1/cos θ in die Falllinie. Jetzt 27 Raum-Zellen (x, y, z), die Fläche schneidet sie. Gemessen (Halbwerts-Länge der
  Autokorrelation längs : quer): 42° 1,356 → 1,012 · 60° 2,021 → 1,03 · 75° 3,94 → 1,013; die Ebene hält Mittel 0,465 → 0,464,
  σ/Mittel (2 m) 0,789 → 0,749, Halbwert 0,210 → 0,213 m. Linse: gate:gelaende-realismus „Korn am Hang“, Selbsttest „der Stein in
  der Waagerechten“ fällt ROT (1,326 / 1,982). WIP a318add3 ruft `bild:dorf@0.5`.
- **Der Gipfel ist ein Schnee-Schleier (20:28: „EINE hellgraue Rausch-Fläche“):** gemessen am Gesetz (node, Heimat): der Gipfel
  (−433,6, −3146,4) steht 172,2 m über dem Meer, im Band der Schneegrenze 140 … 185 m (gelaende-core `SCHNEE`); `schnee()` gibt dort
  den ANTEIL 0,20 · 0,26 · 0,36 · 0,48 · 0,76 an fünf Punkten des Gipfels, und die Boden-Farbe mischt ihn als Schleier über die
  Wiese (voxel-worker.js:3882 `mix(P.schnee, G.schnee(…))`, Stamm `_bodenFarbeAt` gelaende-boden.js:3045). Die Natur legt den Anteil
  als FLECKEN (die Lehre des Schutts am Steilen, `hangSchutt`: „nie als grauer Schleier“) — Schnee in Mulden und am Nordhang, dazwischen
  Rasen, Schutt und Fels. Der Schnitt braucht ZWEI Fragen an den Kern: den Anteil (die Waldgrenze liest ihn, voxel-worker.js:1954
  `waldSchnee` → phyto-core `forestWaldgrenze`, Schwelle 0,1) und den Fleck (die Farbe). Beide Leser im Faden rufen heute dieselbe
  Funktion `G.schnee`; voxel-worker.js gehört der Bahn saaten-sitzung-1 (für mich nur lesen). Bitte an den Koordinator: die Zeile
  voxel-worker.js:3882 liest `G.schneeFleck` — der Kern-Teil (`schneeFleck`, die Flecken nach dem Quantil wie `hangSchutt`, und der
  Spiegel `_bodenFarbeAt`) kommt in DEMSELBEN Kopf, sobald die Zeile freigegeben ist; ohne sie wäre der Stamm ein Zwilling des Fadens.

- **archiv#3 — die Bank ist die Episode, das Grundgebirge EIN Körper (Koordinator 20:50: „lagenJeEpisoden 3 gegen Soll 1 ± 10 %“):**
  die Schichtfolge des Spiels (am Anker −50,51° / −98,27°, 55 Zeiten planet-ort) trägt über dem Grundgebirge (2 616 Ma) nur
  9,4 m äolischen Sandstein (−40 … −32 Ma, darunter die Lücke des Abtrags) — `datumY` 44,91, Basis `grundS` = 35,52. Die
  Heimat-Stufe (−7833, −6968) liegt bei s −614,4, 659 m unter dem Kopf, im Grundgebirge; der Fels zeichnete dort 3 Bänke
  (Rausch), jetzt EINEN Körper: lagen3m 3 → 1 bei episoden3m 1. An 200 Zufallsorten (± 10 km) im Band 1 ± 10 %: 96 → 200 (die 96
  Orte mit Sediment an der Fläche waren schon im Band); über der Basis ist der Fels byte-gleich (991 von 991 Proben); stetigM 100 m
  (Spuren ab Sediment, 8 von 10 über 100 m — um die Heimat-Stufe ± 2 km steht nur Grundgebirge, 400 von 400 Starts).
  Grundgebirge an der Fläche: 50,2 %. Der Gipfel (s 22,5 < 35,52) liegt im Grundgebirge — dort zeigt der Anschnitt nach dem Gesetz
  keine Bänke, sondern den Körper mit seinen Klüften; Bänke laufen, wo die Fläche über s 35,52 steht (das Dorf s 90,3).
- **Ein Befund am Rand (nicht mein Kern):** mein node-Nachbau der Schichtfolge (planet-core `planetOrt` direkt) gab vier Lagen bis
  125,6 m; das Spiel (planet-ort am Faden) gibt eine. Die Antworten gleichen sich in Land, Höhe und Krustenalter, aber `orogenAktiv`
  ist im Faden bei −120 und −60 Ma wahr, im Nachbau falsch — mehr Hebung, mehr Abtrag. Gemessen wird am Spiel; der Nachbau ist
  verworfen. Halter des Fadens: saaten-sitzung-1.
- **Der Übergang:** die Welt fragt ihre Schichtfolge nach dem ersten Weltbild; sie steht 7,2 s später (Werkbank, swiftshader,
  kalt). Bis dahin zeichnet der Fels Bänke auch im Grundgebirge (die Lage ohne Basis); dann setzt die Basis das Erbgut, der Faden
  baut die Netze unter ihr neu (`_schichtGrundSetzen`), der Fein-Term liest die Uniform im nächsten Bild.

- **Die Gesteinsart je Lage (22:06, archiv#2 + #3 an einer Wurzel):** die Schichtfolge der Welt steht als Folge im Erbgut
  (schicht-core `schichtFolgeS` → `erbgut.schicht {grundS, folge}`, stamm `_schichtGrundSetzen`), `felsGeologie` trägt sie, und
  `felsFarbe` färbt jede Lage aus dem Stoff ihres Milieus (gelaende-core `GESTEIN` → `gesteinAn` an `felsBankFlaeche` →
  `gesteinBasis`): Karbonat 10YR 8/2 · Klastika 5YR 5/4 · Tiefsee 5GY 6/1 · Evaporit N 9 · Äolisch 10YR 7/4 · Kohle N 2 ·
  Grundgebirge 5YR 3/1 (McKee, Beus & Morales 2003; Newhall 1943). Derselbe Ton im Fern-Shader (stoff-material `_gesteinTonFern`:
  EINE Uniform-Reihe (Unterkante s, Ton) je Lage, 55 Zeilen aus `schichtZeiten`, die Schleife läuft so oft, wie die Welt Lagen
  trägt — an der Heimat 2) — vorher der Mittelton der Palette. Die erste Fassung (eine Tafel als Textur) war der 17. Sampler des
  Fern-Rings: gate:webgl-probe W5 „fern-ring LINKT NICHT“ (GTX 1060, WIP 2ef946e2); die Reihe trägt keinen Sampler. Gemessen (node, Spiel-Schichtfolge): Gesteinsarten an der
  Fläche 0 → 2 (Grundgebirge 50,2 %, äolisch 49,8 %); steile Zellen ±4 km mit ≥ 2 Gesteinsarten in 30 m 0 → 124 von 3 707;
  Heimat-Wand 0 (Palette) → 1 (Grundgebirge); Lagen je Episode 3 → 1. Die freie Wand der Station: 105,0 / −250,9 (44°,
  äolisch + Grundgebirge), das Auge 45 m hangab. Offen: Bank-Dicke und Härte je Gestein (Stufe/Hang verlangt hoehe()),
  Fluss → Konglomerat (schicht-core trägt keine fluviatile Fazies), das 2AFC-Panel am Gerät.
- **Der Messort gipfel-blick aus dem Gesetz (22:50):** `_ortPose` „gipfel" (`_gipfelPose`, stamm/siedlung-ort.js): der höchste
  Punkt binnen 3 km um den Platz der Stadt, dessen Sichtlinie zum Platz frei über dem Gelände und — außerhalb der Stadt, jenseits
  30 m vor dem Auge — über der größten Krone (`KRONE_MAX_M` 36 m) läuft. Vorher die Zahl −433,6 / −3146,4 (172,2 m): die Kuppe
  71 m vor dem Auge 0,9 m über dem Strahl. Nachher (Werkbank-eval am Stamm, Reichweite 295 m): −213,6 / −3206,4, 133,15 m, Nick
  −1,07°, 416 ms — 39 m unter dem alten Gipfel, unter der Schneegrenze (140 … 185 m). Der Boden dort ist Grundgebirge (5YR 3/1,
  Y 0,023) statt der hellen Palette. Bild: WIP 2ef946e2 rief `bild:gipfel-blick@0.62` —
  ROT „kein Punkt … um den Platz −356,1 −3238,6 der Siedlung -2,-13 (Reichweite 105 m)“: der zweite Gang der Werkbank fragte die
  Siedlung vom Stand des ersten (dem Gipfel, 1,1 km vor der Metropole) und fand das Dorf daneben. Geschnitten: die Siedlung fragt der
  Anlauf/Anker, einmal je Ort (scripts/werkbank.cjs `nahe`).

- **Die zwei Spiel-Bilder von Kopf 7 (GPU-Probe ef103198, radeon-890m, 23:28):** beide stehen, beide Abnahmen ROT an der Pose
  („Ziel Blickziel verdeckt von Gelände“ in 19,14 m und 13,65 m; Vordergrund Gelände 29,9 % und 83,5 %). Mein Auge: der Mund
  (−238, −202) liest als KASTEN in der Wiese — gerade Kanten, senkrechte Erd-Wände, kein Felsmund; der Gang zeigt den Ausgang und den
  Himmel von innen, aber das einfallende Licht steht als weißer, durchscheinender Klumpen im Gang. Beides offen benannt; die Posen
  der zwei Messorte zielen durch den Hang (die Linse nennt es) — sie fallen in die Pose aus dem Gesetz wie gipfel-blick.

## Kopf 9 — das Buch der Krater im Spiel (planet.geologie.einschlag, Koordinator 15:04, 16:55; aus dem Stand `krater-stand`)

Geschnitten: `krater-core.js` (`__kraterCore`) als Buch neben `gelaende-core.js`, EIN Anschluss in der Höhe (`hoeheGrund` = die Terme
des Erbguts `hoeheTerme`, darauf `kraterAn`, darauf der Erdbau). Je Größenklasse D = 160 m · 2^k (6 Klassen) eine Zelle der Saat (8 D,
30 % besetzt); der Napf räumt die Fläche aus (Parabel, d/D 0,196 frisch, Pike 1977), der Rand 0,036 D (Pike 1977), der Auswurf fällt mit
r⁻³ bis 3 R (McGetchin 1973); über 3 200 m komplex: flacher Boden und Zentralberg (Pike 1980); das Alter q = e^−alter verflacht ihn
(Fassett & Thomson 2014). Kosten an Schirm und Änderung: die Klassen unter 2 × Fuß fallen im Fernfeld (`kraterStufe`), der Bezug jedes
Kraters EINMAL je Lage (`kraterLage`, WeakMap wie `netzFuer`). Jeder Lader trägt das Buch VOR dem Gelände: Script-Zeile (index.html und
die Studios fachwerk, garage, terrain, schicht), der Faden (`FADEN_QUELLE.kerne`), die Foundry (cores.manifest.json), der Makro-Arbeiter
(`importScripts`), die vm-Sandkästen (welt-boot `KERN_LIEST`); in Node zieht gelaende-core es selbst. Ohne Buch wirft `kraterLage` laut.
`BODEN_GENERATION` 2 → 3 (der Speicher kennt die Höhe der alten Welt nicht mehr).

Gemessen: Prüfbühne worlds/krater + `npm run probe:krater-buehne` (node, 25 Welten): 884 Näpfe, d/D 0,172, Profil 0 %, Rand 85,7 %,
Größen-Häufigkeit −2,08, komplex 96 % mit Berg; fünf Mutanten fallen beim Namen. Die Station (Kandidat `k2-planet.einschlag.diff`): Näpfe
mit Rand 0 → 43 in 9 Welten, tiefeDurchmesser 0,172, profilAbwProzent 1,07. `hoehe()` an Heimat und Messorten gegen Kopf 8: 16 von 19 auf
vier Dezimalen gleich; abweichend wiese und wiese-auge 27,6125 → 27,1082 (−0,5043 m, Auswurf eines Napfs), ufer am alten Ort −11,8451 m
(der Ort liegt im Napf D 183 m bei (−96, −897), ein See füllt ihn) — der Messort ufer steht 220 m nördlich an derselben offenen Bank
(−76, −622), neu belegt (Höhe 27,09, Spiegel 26,66). Die Linse der Küste (gate:profiband, Bühne mündung) liest den Fluss jetzt 57,5 m
längs des Blicks statt am Auge; ihr Beleg nimmt die Zahl, nicht mehr die Null.
Der Spieler-Satz: „Am Hang östlich der Heimat (1120, −419) liegt ein Napf von 215 m mit erhobenem Rand, 39 m tief — man steht auf dem
Wall und sieht hinab." Das eigene Auge (Dreierbild `cloud-post/gelaende-kern-1-bild/krater-dreier.png`): der Napf liest als Krater mit
Wall; zu glatt und zu rund gegen Meteor Crater (offen unten).

Überholt in Kopf 10 (die Krater der Erde, unten): die Dichte 30 % je Zelle war die des Mondes; die Abweichungen an wiese, wiese-auge
und ufer, die Verlegung des Messorts ufer, der Beleg der Küsten-Linse und der Napf bei (1120, −419) sind zurückgenommen.

archiv#3 fiel in Kopf 8 (Lagen je Episode 3 → 1).

## Kopf 10 — die Bank ist Zeit: die Bank-Dicke je Gesteinsart (archiv#2, Koordinator 22:06 „Farbe, Bank-Dicke und Härte“)

Geschnitten: wo die Welt ihre Schichtfolge trägt, bankt der Fels jede Lage nach ihrer Rate — Mächtigkeit = Rate der Fazies × Dauer der
Sequenz × Stauchung (gelaende-core `felsLageO` mit `lageBankO`, `FELS.bankMa` 0,1–1,2 Ma log-gleich je Paket; die Rate je Lage als dritte
Spalte der Folge `folge[k][2]` = schicht-core `SCHICHTFOLGE.rate` × `stauchung`, EINE Quelle). Die Grenze einer Lage ist eine Fuge (das
Paket endet an ihr), jede Lage trägt eigene Banknummern (`FELS_LAGE_BANK`). Ohne Folge (Foundry, Gelände-Studio) bankt die Palette
byte-gleich. Der Pixel liest dieselbe Regel (`folgeLage`) aus der Reihe der Lagen (stamm/stoff-material.js `_gesteinLageAn`: eine
Halbierung über die geordnete Reihe, die Lage reist als Argument in `felsFein`).
schicht-core `schichtFolgeS` bricht laut, wenn das Band des Fels-Gesetzes nicht im Band der Sequenz liegt.

Der Absturz am Gerät (gate:webgl-probe, 0xc000001d im GPU-Prozess, „WebGL Device Lost“, schwarze Welt) — seine Wurzel, in drei
Bisektionen am Gerät gemessen: ohne die Reihe GRÜN (46058ff3 GTX 1050 94 s, Radeon 68 s), mit der echten Lage als Uniform GRÜN (e8b49bda
Radeon 51 s: die Werte sind es nicht), die Reihe nur für den Ton ABSTURZ (fd50e02d GTX 1050); dazu stürzten die Schleife (ef8bcd49,
5b4af058), die Halbierung (11fa2a5b) und feste Indizes (9e112529, Radeon). Gemeinsam ist allein die Uniform-Reihe mit 55 Gliedern:
ANGLE übersetzt im WebGL2-Rückfall auf D3D11 einen std140-Block, dessen einziges Glied eine Reihe ab 50 Gliedern ist, in einen
StructuredBuffer auf einem SRV-Register neben den Samplern (angle `tree_ops/hlsl/RecordUniformBlocksWithLargeArrayMember.cpp`,
`kMinArraySizeUseStructuredBuffer = 50u`) — das Fels-Programm trägt 16 Sampler. Der Schnitt: die Reihe in Bändern zu
`GESTEIN_BAND` = 32 Zeilen (32 + 23, jedes ein cbuffer; `_gesteinZeile`), Fragment-Text 172 555 → 174 984 Zeichen; am Gerät GRÜN:
227f612c Radeon 67 s (dort stürzte 9e112529), 796836bf GTX 1050 121 s (dort stürzten 11fa2a5b und fd50e02d). Die Linse:
gate:webgl-probe W7 — jeder Stoff mit einem solchen Block fällt beim Namen (am alten Baum ROT: „fern-ring fragment trägt
NodeBuffer[55], NodeBuffer[55]“), Selbsttest „selbsttest:reihe-50“; swiftshader allein merkte es nie.

Gemessen (node, probe:schicht-buehne, die Schichtfolge der Heimat des Spiels, 12 Orte): Bank-Dauer im Vail-Band (0,01–3 Ma) 74,6 % →
100 % von 6 039 Proben, Median 1,18 → 0,505 Ma (außerhalb vorher: Tiefsee 1 536, nachher keine); Bänke in 99 Grabungen 474 → 1 512, Lagen
je Episode 1 → 1; Grundgebirge massig 0 → 0. Mutant „die Bank ohne Zeit“ (Rate 0, die Palette) fällt beim Namen: 71,8 %. Die Bank-Dicke
je Gestein in Erd-m: Tiefsee-Ton 0,4–4,8 m · Dünensandstein 2–24 m · Kalk 3–36 m · Küsten-Sandstein 6–72 m (Spiel-m × 1/0,0587).
`hoehe()` nicht berührt: Heimat und 18 Messorte auf vier Dezimalen gleich Kopf 9 (19 von 19).
Offen: die Härte (harte Lage = Stufe, weiche = Hang) verlangt die Treppe des Schicht-Gesetzes (T5, gelaende-core `treppe`/`schichtMass`
mit `hartAnteil` 0,55 je Periode) an der Folge. Die Wurzel: die Folge kommt asynchron aus dem Planet-Faden (stamm/gelaende-grube.js
`_schichtGrundSetzen`, nach dem ersten Weltbild; planet-core gehört saaten-sitzung-1) — läse `hoehe()` sie, spränge das Tafelland nach
dem Laden unter Spieler, Wegen und Häusern. Erst wenn die Folge mit der Lage entsteht (synchron aus der Saat), fällt sie. Fluss →
Konglomerat (schicht-core trägt keine fluviatile Fazies).

### Kopf 10 — die Krater der Erde (planet.geologie.einschlag)

Geschnitten: die Besetzung der Zelle (`je` 0,3, mondartig) fällt; sie folgt jetzt aus zwei Bändern der Erde — dem Fluss Φ₂₀ = 5,5·10⁻¹⁵
je km² und Jahr für Krater ≥ 20 km, kumulativ ∝ D⁻² (Grieve & Shoemaker 1994), und der Abtragszeit eines Kraters `fenster` · D²/κ mit der
Hang-Diffusion κ = 0,0036 m²/a (Fernandes & Dietrich 1997). Die Erde behält je Oktave dieselbe Dichte 2 ln 2 · Φ₂₀ (20 km)² · fenster/κ =
1,69·10⁻⁴ je km² (krater-core `KRATER_DICHTE`, `JE[k]` = Dichte × Zellfläche 2,8·10⁻⁴ … 0,28, laut geworfen außerhalb (0, 1)).
Ausgelöst hat es gate:gelaende-studio: die Mond-Dichte riss den Natur-Korridor (kueste Senken 0,31 → 1,13 je km², R² 0,826 → 0,312).
Die Prüfbühne misst im Feld ±48 km je Welt (das alte ±6-km-Fenster trug auf der Erde im Mittel 0,15 Krater) und zählt die Produktion
zurück: jeder Krater mal 1/Lebensdauer; der Mutant „die Größen-Klasse ohne Maß“ biss nicht mehr (gleiche Dichte je Klasse) und ist durch
„die Krater ohne Zeit“ (je 0,3 jeder Klasse) ersetzt.

Gemessen (node, probe:krater-buehne, 25 Welten, 230 400 km², 11,7 s): 177 Näpfe, d/D 0,177, Profil 0 %, Rand 96 %, Produktion je Oktave
Steigung −2,01 (Soll −2 ± 0,3; je Oktave 48/29/46/33/39/41), Rate der Erde Faktor 1,17 (Soll ≤ 2), komplex 100 % mit Berg, d/D 0,07;
sechs Mutanten fallen beim Namen („ohne Zeit“: Steigung −3,94, Faktor 232). gate:gelaende-studio wieder GRÜN (62 s; kueste Senken
0,08 → 0,15 je km², R² 0,967 → 0,966 gegen Kopf 8). `hoehe()` an Heimat und 18 Messorten auf vier Dezimalen gleich Kopf 8 (19 von 19).
Der Spieler-Satz: „20 km westlich der Heimat (−20 258, 2 676) liegt ein Napf von 683 m, vom Kamm 119 m tief, der Rand in allen 16
Richtungen über dem Umland."
Das eigene Auge (`cloud-post/gelaende-kern-1-bild/krater-erde.png`, die Prüfbühne im Browser, Urteil grün): der größte Napf der Heimat
(16 795, −18 847), D 1 544 m, d/D 0,176, liest als Schüssel mit Wall und Höhenlinien des Auswurfs; der Rand im Median-Profil liegt unter
dem frischen Soll (das Alter verflacht ihn). Der Napf ist innen glatt — die Rinnen des Hangs enden am Wall (offen unten, Meteor Crater).
einschlag#1 ROT erwartet und aus dem Anspruch genommen: das Fenster der Station (±1 500 m um 400 Adressen = 3 600 km²) trägt bei der
Erd-Dichte im Mittel 3,7 Krater — das Soll verlangt ≥ 5 Näpfe in ≥ 3 Welten (Station nicht gefahren: die Werkbank schwingt im Container
nicht ein).

## Offen (mit Adresse)

- archiv#2: das Soll „2AFC ≤ 80 %“ misst das Panel am Gerät; die Bank-Dicke je Gestein fiel in Kopf 10, die Härte und das Konglomerat stehen offen (oben).
- Der Krater gegen das Foto: die steile Felswand oben, der flache aufgefüllte Boden (Meteor Crater T/D 0,142) und der höckrige Auswurf
  fehlen; der Zentralberg 0,3 d trägt kein Band. einschlag#1: die Station misst im Fenster ±1 500 m — auf der Erde zu wenig Krater
  (3,7 erwartet, Soll ≥ 5); ein Kandidat mit größerem Fenster ist eine Mess-Änderung der Station, noch nicht gebaut.
  planet-core `punktKern` (Bahn saaten-sitzung-1) trägt keinen Einschlag. Das Spielbild im Napf: die Werkbank (swiftshader) kam an
  (1120, −419) nicht zum Bild (Umstellen > 400 s) — kein Messort sieht einen Napf (buehne sieht D 215 m in 921 m, 27° seitlich).
- archiv#5 (Bohrung → Gestein der Lage jenes Alters ≥ 95 %, Zeuge 20 Orte mit Milieu-Wechsel): am Anker trifft die Bohrung 28 692 von
  28 692 Proben (node, die 55 Antworten des Spiels) — aber der Anker trägt EINE Lage (äolisch −40 … −32 Ma), und die Folge entsteht aus
  denselben Antworten: das wäre eine Attrappe. Ehrlich misst sie je Ort die eigene Folge (20 × 55 planet-ort-Antworten, ~13 s je Ort
  kalt) — über dem Deckel der Station; nicht gebaut.
- archiv#6–#8: Wand km, Fachjury, 100 Welten — nicht angefasst.
- fossil#6 (Fauna der Epoche in der Zeitreise, stamm/kreatur-leben.js): nicht angefasst.
- klimazonen#2: das Soll misst Erd-Höhe, die Welt ist gestaucht (planet-core.js `sv` = 0,0587; Kühlung 0,1108 K/m). Kühlung auf
  0,0065 K/m setzen nimmt der Heimat jeden Schnee (Berge ≈ 250 Spiel-m) — Entscheid des Koordinators.
- unterwelt#4–#6: der Höhlen-Typ je Gestein und Lösungsmittel (#4, #6) braucht die Schichtfolge im Arbeiter-Stand (siehe Wurzel);
  #5 (System ≥ 100 km in ≥ 20 % der Karst-Saaten) braucht Karst-Saaten — die Heimat plant 101,5 km, ohne Gestein ist keine Saat Karst.
- fossil#4: die Leitart an getrennten Küsten braucht die Paläo-Lage des Orts (planet-core `planetOrtDerZeit`); die Antwort des
  Planet-Fadens (voxel-worker.js `planetOrtAuftrag`, Bahn saaten-sitzung-1) trägt sie nicht.
- Station nicht gefahren: der Läufer der Liste im Zweig `punkte-maschine` verlangt den Spiel-Klon (im Container 115 s ohne Urteil).

## Status

Geschnitten: das Buch der Höhlen (hoehlen-core.js, EIN Anschluss in der Dichte, Zugang an den Quellen) und die Fährte im Buch der
Fossilien (schicht-core.js `faehrteVon`/`faehrteLesen`, Anschluss `_fossilAn` mit dem Gang der Welt) · Gemessen im Spiel: Höhlen-System
von der Fläche begehbar 0 → 100,97 km, Fährten 0 → 100 mit p95 4,33 % gegen den lebenden Gang · Offen: siehe oben mit Adresse · Kopf:
Vorprüfung 7 im Zweig `gelaende-kern-1` (die Heilung von Kopf 6 an `tagesbudget`; auf main abb95ad5953307d60c442740d59257d74d3b62dc) ·
als nächstes: Kopf 8 (Gesteinsart je Lage, archiv#2 + #3; der Messort gipfel-blick aus dem Gesetz), danach das Buch der Krater aus `krater-stand` · buchbar: planet.geologie.unterwelt#3,
leben.evolution.fossil#3 (Vorprüfung 4 und 5); fossil#1, #2 (Vorprüfung 3); archiv#4, #5 hinter der roten archiv#3; fossil#5 hinter der roten
fossil#4 · Karte 2 gebucht 179 von 1 718 · ZWISCHENSTAND.
