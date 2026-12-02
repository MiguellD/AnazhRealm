# Stand-Blatt zeit-sprung-1 — ZWISCHENSTAND

Basis main 1b51aec46bbb55b889e6e186ae67c931dfc59ed5 (WIP; Start an c14ec95b 1.12. 08:54 UTC) · Karte 2 gebucht 177 von 1 718 (diese Bahn bucht 0, bis eine Station am Gerät grün liest).

## Kopf 4 — die Szene „Dorf und Hof um 1320“ (Bild-Buch 1.12. 19:59/20:00, Referenz Ferme Saint-Gilles, Elsass 1325)
Vorher (WIP 161fb3ba, `bild:dorf@0.5` Radeon 890M, Augenhöhe am Platz des Messorts `dorf`, Same 4291161376, 13 Häuser, Mittag): ein
schmaler Holzturm mit Fenstern in jedem Band über dem Fachwerkhaus, zwei gusseiserne Laternen am Weg, dreigeschossige Häuser, kahler Boden.

### Geschnitten (je Merkmal an der Wurzel)
- **(a) niedrig und breit** — `fachwerk-core.js` LAND_BAU + `traufeVon` (GESCHOSS_MASS, die EINE Traufe des HAUS): ein Wohnbau des Lands vor
  1500 trägt ≤ 2 Geschosse und Länge ≥ 2 × Traufe (Hound Tor 14,2 × 4,3 m; Ferme Saint-Gilles); `bauProgramm` wählt Grundriss und Geschosse
  im Band, `bauRezept`-Deckel und PASSUNG halten es (`_bauFlach`), der Flügel weicht vor dem Splitter (PASSUNG_MIN 4 m). Kirche/Kapelle außen vor.
- **(b)+(c) der Hof als Ensemble** — HOF_GESETZ (Historic England toft/croft, Wharram Percy 16–22 m): je Dorf-Haus mit Scheune Zaun an drei
  Seiten, Garten (Schicht `felder`), zwei Hof-Bäume; Hof-Gesetz der Scheune: jedes Wohnlos ≥ 6,5 m im Dorf trägt sie (der Strom `rnd` bleibt);
  `zaunVorBau` schneidet jeden Zaun 0,25 m vor dem endgültigen Grundriss.
- **Der volle Hof (Auge 21:28: ≥ 5 Bauten um einen Hof-Platz)** — `HOF_GESETZ.bauten` + `hofVoll` (DORF): je Dorf-Hof vor 1500 hinter dem
  Hof-Platz (12 m: Saum, längster Seitenbau samt Traufe, Luft) die Scheune, an seinen Seiten quer Stall und Kornspeicher, neben dem Haus das
  Backhaus — jeder ein Los mit `parent`, gemessen wie die Scheune; die Zeilen `hof:stall` · `hof:speicher` in BAU_NUTZUNG, die Scheune trägt
  Tenne 30 m² + zwei Bansen je 30 m² (Quereinfahrtscheune, 15 × 8,5 m statt 4,5 × 4 m). Geschwister stehen 0,9 m wie Haus und Scheune, der
  Nachbar hält die Brandgasse. Der Zaun (Toft) umfasst jeden Bau des Hofs. Der Speicher bleibt eingeschossig: `LAND_BAU.lang` trägt bei 5 m
  Länge kein zweites (Merkmal a).
- **Das Dorf-Gotteshaus ohne Turm** — `kirche` in DORF: auf dem Land vor `LAND_BAU.bis` trägt es `turm 0` (die Dorfkirche um 1320 trägt
  höchstens einen Dachreiter); der sechsstöckige Holzturm am Messort fällt an der Wurzel.
- **Die Tracht ihres Jahrs** — `trachtBei`: liegt das Jahr des Orts außerhalb der Epoche, die der Stand wählte, trägt der Mensch die Tracht der
  Epoche seines Jahrs auf der Zeitachse der Region (Rückfall mitteleuropa) — nur wo kein Stand die Epoche trägt (Richter J2 EPOCHE).
- **Der Kittel** — `koerper-core.js` `kleidZonen` Schnitt `kittel` (knielange Woll-Cotte mit langen Ärmeln, Saum an der Knie-Kappe jedes
  Körpers; Luttrell-Psalter um 1325–35; clo 0,47 ASHRAE 55 „long-sleeve shirtdress, thick“), `EPOCHEN.mittelalter.tracht.top`. Wurzel
  `trachtDesTags`: jede Epoche begann im T-Shirt und nahm ihr Oberteil erst bei ≤ 3 °C um 6 Uhr — ein Oberteil, das das Kleid IST
  (`LEIB_SATZ.tracht.kleid`), steht jeden Tag. Oberschenkel unter Stoff 0,7 % → 89,6 %, Unterarm 0,7 % → 100 % (Ofen L0).
- **Das Licht hat ein Jahr** — `LATERNE_FORM` / `laterneGestalt(jahrDerWelt)`: vor 1667 (Paris, La Reynie: 2 736 Laternen, die erste
  öffentliche Beleuchtung) steht KEIN Mast — `dorfLayout` setzt im Jahr der Welt keinen, jedes Feld des Wegs trägt seine Marke und die
  Wandlaterne am Haus deckt sie (`wandLaternen`; davor das Licht am Haus: London 1417, Henry Barton) als Hornlaterne am geschmiedeten Arm
  (Pitt Rivers · LWL Westfalen, Horn statt Glas); ab 1667 die heutige Laterne byte-gleich. Der Holzpfahl (WIP e34897be) ist gestrichen,
  kein Zwilling: die Gestalt 2 des Masts, `ausLaternePfahl`, sein Wurf und seine Hülle. DORF-LICHT je Meter (die 22 Pläne des Gates,
  `mess licht`, derselbe Code): 1 140 Laternen (538 Wand) → 974 (974 Wand, 0 Masten), dunkle Gasse 0/84 → 0/84 Meter.
- **Der Boden vor der Tür** — `ortPlan`: ein Bau ohne Gasse und ohne Platte eines Nachbarn vor der Tür steht auf dem Grund, den sein Gang
  betritt (Median des ersten Meters hinter dem Vorplatz), nicht mehr auf dem Median seines Grundrisses — am Hang lag die Schwelle von
  Scheune, Stall und Speicher 0,42–0,70 m neben dem Boden vor der Tür (Auto-Dorf: Türen erreichbar 38/50).
- **Der Hof steht auf EINEM Boden** — `dorfLayout`: Stall (Stelle 1) und Kornspeicher (Stelle 2) drehen mit dem Tor IN den Hof (bis hier
  drehten beide +90°: der Stall schaute hinaus in den Hang); `exportSettlement` gibt jedem Bau des Hofs `hof` (der Slot seines Hauses);
  `ortPlan` stellt ihn ohne Gasse auf die Höhe seines Hauses und legt den Hof-Platz als Platte (`hofPlatz`, hinter dem Haus bis an die
  Front der Scheune, so breit wie das Haus). Gemessen in der Welt (Zug am Messort `dorf`, je Tür 4 m vor der Schwelle in 0,25 m):
  Türen mit Absatz > 0,3 m **8/50 → 0/46** (vorher 0,43–0,58 m 2 m vor dem Tor, der Hang 0,25–0,5 m je 0,25 m).
- **(d) die Mühle 200–350 m außerhalb** — MUEHLE_GESETZ.lage (windM 200–350, wasserM 30–130; Serooskerke 200 m · IJsbrechtum 300 m · Itens
  350 m), Leser `stamm/siedlung-ort.js` `_muehlenSetzen`. **Was steht, bleibt — in seinem Ring**: eine Mühle des Orts (ihr Ort, ihr Same)
  zählt nur, wo das Gesetz sie heute sucht; jede andere stand nach dem alten Gesetz (27–34 m von der Mitte) oder um eine alte Mitte und
  fällt — im Bild aa7a7ad7 stand die Bockmühle so vor dem Platz, ihr Same hielt sie. Am Zug des Messorts: Windmühle 224 m → 200 m.
  Die Linse: gate:settlement **C3m** (die Mühle des alten Gesetzes 30 m vor der Mitte wird eingesetzt und muss fallen, jede Mühle im Ring),
  Selbst-Test 11r ROT am Täter (`muehle_wind 30 m von der Mitte`).
- **Der Glockenturm öffnet nur im obersten Band** (`turm()` `_lv` mit `mark`): der Holzturm trägt keine Fensterreihe je Geschoss mehr.
- **haus-welt (das eigene Rot, haus_renaissance)** — `stamm/gelaende-kollision.js` `_blockerComputePartAABB`: das gekippte Teil (um x/z gedreht)
  trägt das Umrechteck seiner Ecken im Rahmen der Gier als `obb` (OBBTree, Gottschalk/Lin/Manocha 1996). Vorher stand das Flügelkreuz der
  Bockmühle (19 × 0,35 × 19 m, Gier 207°) als Welt-AABB 154 m² statt 6,65 m² — 5,8 m im Treppenhaus von haus_renaissance; die Gier folgt dem
  Wind zur Bildzeit, daher wanderte das Rot von Lauf zu Lauf.
- **Der Stand des Auges neben den Stücken des Plans** — `stamm/siedlung-ort.js` `_ortPose`: der Stand am Platz hält 1,5 m zu jedem Baum,
  Stand, Brunnen und jeder Laterne; die Laterne ist im Sicht-Test ein Pfahl (r 0,5 m). Bild e34897be ROT „Sicht verdeckt 10,4 %: Bau nah
  0,407 m“ (der Holzpfahl stand vor dem Auge) → der Stand steht 1,5 m neben der Laterne.
- **Der Nebenbau hält den Ort nicht** — `fachwerk-core.js` `ortImWasser` und voxel-worker `ortTraegt`: ein Bau des Hofs im Wasser fällt mit
  seinem Slot (`neuSi`), statt das ganze Dorf zu verschieben. Vorher rückte die Ort-Wahl das Hangdorf −3,−12 um 32 m auf Hang 1,21 (Gassen
  p95 12,3 %, gate:settlement C-K3 ROT); nachher steht es am Wunsch auf Hang 0,51, p95 11,4 %, 32 von 33 Slots.
- **Die Häuser eines Plans** — `fachwerk-core.js` `siedlungsHaeuser` (Slots ohne `hof`), Leser jedes Reichs des Rangs und des Gebiets
  (`_wortOrtVerdraengt`, `_viertelInfo`, Grenze am Weg, Grenze im Land); das Land des Orts (Rand des Walds, Ort in Arbeit, Ferne der
  Bewohner) misst weiter über alle Bauten — gemessen: mit den Häusern auch am Waldrand wuchsen 15 Kronen in die Grundrisse der Höfe. Bis hier
  zählte `slots.length` Scheune, Stall, Speicher und Backhaus als Häuser (Spiel-Dorf 17 → 49 Slots): das Reich eines Wort-Dorfs wuchs um
  √(Slots/Häuser), es verdrängte die Zelle −6,−6 im Vorlauf (`_autoSettlementZelle`, Stapel gemessen), und gate:settlement C-K5 lief in die
  Frist.
- **(e) 1320 nicht leerer als 1410**: an 12 von 12 Saaten GRÜN (`mess leer2`, Häuser/Slots: 7/12 12/13 @1320 ↔ 11/11 @1410,
  12345/6 6/17 ↔ 5/12, 11/40 40/40 ↔ 39/39, 3/9 9/9 ↔ 9/9; vorher 1–4 Häuser @1320 gegen 4–41 @1410). Drei Gesetze am Jahr des Loses
  (`CHRONIK_GESETZ`, `WUESTUNG_GESETZ` in fachwerk-core.js), nie am Baujahr: (1) die Planform — die Hufen (Band 10–20, Pommern) auf
  einmal, höchstens 40 % der Gegenwart (die unterbäuerlichen Häuser > 60 % der Haushalte Mitte 18. Jh., Brandenburg, nach Melton 1988);
  (2) der Stillstand 1315–1500: kein Los wird in der Krise gegründet; (3) die Wüstung am Hof — die Krise leert Höfe, Haus samt Hof:
  1349 → 1450 bis 24 % (≈ 40 000 von 170 000 Siedlungen Deutschlands), bis 1500 neu besetzt. Der Kern liegt nie wüst. Der
  Dreißigjährige Krieg (Bochow, Fläming: 16/31 Höfe 1648) fiel aus dem Gesetz: an den J1-Schnitten 1676 und 1694 (Anteil 0,40 · 0,32)
  fehlte der wüste Hof im jüngeren Plan — J1 0,868 → 0,762, mit Zahl 0,904 → 0,717 (gate:settlement set8 ROT); ohne ihn 0,868 · 0,91
  (`mess j1`). Er kehrt zurück, wenn die wüste Hofstelle als Ruine auf ihrem Los steht. T6 (60 Halte Same 7): 15 Orte → 9 (nur Planform) → 11
  (mit dem Anteil) → **15** (mit der Wüstung; Soll ≥ 13) — der Ort liest sein Jahr in der Krise am leeren Hof. Fehler-Klasse
  dabei geheilt: ein übersprungener Hof verschob jeden späteren Platz im Schnitt — die Bauten der Höfe fanden ihr Haus nicht
  (12345/6 @1410 17 → 5 Slots), und das Layout packte den Ort neu (J1 Jahresringe 0,868 → 0,532, W1 Ringe 0,583); jetzt behält
  der wüste Hof sein Los im Layout und nur der Export setzt keinen Bau darauf (`wuest`): 5/12 — genau ein Hof fehlt, die Ringe liegen.

### Szene 2 (Post 1.12. 00:54: drei Baustoffe · kein Anachronismus 1320 · der Mast vor der Kamera)
- **Der Mast beim Namen** (`mess mast`, Browser, der Messort `dorf` wie die Werkbank ihn stellt: Spieler −841/−861, Pose „platz“): vor dem
  Schnitt steht `laterne_dorf` 1,5 m neben der Kamera, 1,13 m vor ihr — der Holzpfahl der Laterne aus dem Raster des Platzes. Er fällt mit
  dem Gesetz „vor 1667 kein Mast“ (oben).
- **Kein gemauerter Schornstein am Bau des Lands** — `herd()` DAS RAUCHHAUS: der Bau mit `land` trägt keinen Schlot; das Feuer brennt am
  Herd, der Rauch tritt am First aus (die Quelle `chimney` an der Öffnung) — „der Rauch zog von der Kochstelle durch das ganze Haus“, auf dem
  Land bis zum Ende des 19. Jh. (Rauchhaus).
- **Das Dach des Bauern in Stroh** — `deckungVon`: der Fachwerkbau des Lands (`land`, Stil alt) deckt in Reet statt Biber (Zürich verbot das
  Weichdach erst 1832; auf dem Land bis ins frühe 20. Jh.).
- **Kein Glas am Bau des Lands** — `fensterTeile`, `fensterFern` und das Oberlicht der Haustür (`tueren`): der Bau mit `land` schließt
  in Holz (Brett und Laden), nie in Scheibe; kein Fenster-Licht ohne Glas. Band: „Of old time our country houses instead of glass did use
  much lattice … of wicker or fine rifts of oak“ (William Harrison, Description of England, 1577). Messname `glas land` (node, Messort `dorf`,
  Same 4291161376, 48 Bauten des Lands, Klima der Heimat): Glas-Dreiecke Land **L0 3 132 → 0 · L1 1 428 → 0 · L2 816 → 0**; Stadt
  312 · 112 · 96 byte-gleich. Zweiter Täter beim Namen: das Oberlicht über der Tür, 1,10 × 0,19 m, eins je Haus (576 Dreiecke).
- **Das Holz im Wetter (die Blockwand)** — `WETTER_HOLZ`, `wetterHolz`: die Wand des Blockbaus ist das Holz der Kultur × 61/79 — Kiefer im
  Freien fällt in 9 Monaten von L* 79 auf 61 (Ulay 2023, BioResources 18(3) 5325). EINE Quelle für Labor und Welt: bis hier hellte das Labor
  (`tintM`) die Wand ohne Quelle × 1,4 auf, die Welt (`_colFor`, der Vertex) trug für JEDE Kultur den festen Grundton 0x8a6a3e — ein
  Zwilling. Messname `stoff isba`: Isba-Wand **0x8a6a3e (Y 0,161) → 0x61452b (Y 0,070)**; das Reet-Dach 0x6e6242 (Y 0,124) steht jetzt
  **1,78× heller als die Wand statt 0,77×** — Holz dunkel, Stroh hell, das Lehm-Gefach des Fachwerks (0xcac0a4) am hellsten.
  norwegisch 0x553e25 (Dach/Wand 2,26) · alpenchalet 0x6b4f2b (1,40) · schwarzwald 0x453525 (3,15).
- **Der Mast belegt** (`mess mast`, nachher): im 8-m-Kreis der Kamera steht keine Laterne mehr — nur der Marktstand 2,99 m entfernt, 2,04 m
  HINTER der Kamera.
- **Der Strahl zum Fuß** — `_ortPose` (stamm/siedlung-ort.js, `SICHT_FUSS_M` · `SICHT_FUSS_RAND_M`) und die Linse `poseSicht`
  (scripts/lib/ort-proben.cjs): die Pose fragt das Gelände nicht nur unter dem waagrechten Blick, sondern unter dem Strahl zum Fuß der
  Fassade (Boden + 0,3 m) — dasselbe Maß wie die Abnahme des Bilds. Täter beim Namen (gpu-probe 06760dff und ddfafb28, beide ROT „Blickziel
  verdeckt von an Punkt 1 Gelände in 25.16 m“): headless nachgestellt (`mess fuss`, dieselbe Pose −699,86/−931,02) ragt ein Rücken 23–26 m
  vor dem Auge bis **+0,09 m** über den Strahl zum Fuß des Hauses in 31,3 m. Nachher wählt die Pose das Haus in 50,6 m, das Gelände bleibt
  überall **≥ 0,30 m** unter dem Strahl zum Fuß. Linse: Selbst-Test P4 (die Kuppe fällt „Gelände 0.24 m über dem Strahl zum Fuß in
  12.25 m“) und O Pose „Kuppe“ (am alten Stamm blickt die Pose auf das nahe Haus — ROT am Täter).
- **Der Schatten der Hornlaterne** — `ausHornKopf` / Wurf (fachwerk-core.js): die Wandlaterne trägt das Maß Westfalens (0,15 m) und einen
  Leib aus Blech mit drei Horn-Scheiben, die vierte Seite Eisen (die Rückwand im Blech, der Wurf mit ihr); der Kegel des Wurfs als Vierkant
  gleicher Fläche; der Eckstab als Kreuz zweier Flächen (die Diagonal-Fläche lag bei zwei Sonnen parallel zum Licht und warf nichts).
  Messname `horn wurf`: `wandlaterne/s2` IoU je Sonne **0,750/0,714/1,000 → 0,880/0,929/1,000** bei 46 Dreiecken (Budget 48); s1
  0,872/0,900/0,900 unverändert. Die Goldens des Vertrags: 3 Fälle Hornlaterne neu (241 → 244, keiner kippt), 56 Farb-Fälle der 7
  Blockbau-Kulturen (`WETTER_HOLZ`, Geometrie gleich); die Plattform-Ratsche gehoben mit Grund (kippt sin 7 → 8: holzhuette L2,
  sichtTon 2^-10).
- **Der Ring hält auch im Takt frei** — `ringGasse` (fachwerk-core.js): der Ring der Gasse prüft jeden im Takt abgesetzten Punkt mit
  `frei` und schneidet dort. Täter beim Namen (`gate:fachwerk-contract`, Ringstraße): Same 2, Jahr 1900, Slot 23 — 2,48 m < 2,51 m.
  Punkte **1 → 0**; die Golden-Pläne byte-gleich (nur Same 2 @1900 ändert sich).
- **Keine Gaube am Bau des Lands** — `DORMER` (fachwerk-core.js, die EINE Gauben-Quelle für Dachwerk und Dachhaut): der Bau mit `land`
  trägt keine Gaube; sein Dach ist Speicher und Rauchfang, nicht Wohnraum. Täter beim Namen (eigenes Auge im grünen Bild df10d507,
  vergrößert): auf der Dachfläche der Isba rechts ein Kasten mit flachem Deckel neben dem Rauch — er las sich als Schlot. Die Probe
  `mess schlot` (Browser, Pose wie die Werkbank) belegt: alle 18 Wohn- und Hofbauten im 60-m-Kreis tragen `land` (die Kirche nicht), der
  Herd baut dort keinen Stein über Dach — der Kasten ist die Gaube.
- **Bild** df10d507 (`bild:dorf@0.5`, nvidia pascal) **GRÜN**: Ziel frei in 50,6 m, Inhalt bauSatz 13,1 %.
- **Bild** b196e9bb (`bild:dorf@0.5`, amd rdna-3) **GRÜN**: Ziel frei in 50,6 m, Inhalt bauSatz 13,0 %; die Gaube auf der Isba ist fort
  (Vergleich df10d507 ↔ b196e9bb, derselbe Ausschnitt).
- **Das Rauchloch ist kein Kamin** — `masseVon` (fachwerk-core.js): am Bau des Lands ist `chimney` die Öffnung am First (`herd`, `loch`),
  die Quelle des Rauchs — sie wird keine Masse `kamin` mehr. Täter beim Namen (eigenes Auge im Bild b196e9bb, vergrößert): neben dem First
  des Gasthauses rechts ein grauer Kasten 0,3 m — die ferne Stufe baute aus der Rauch-Quelle den Stein des Kamins (Hülle `kamin`,
  Stoff stein), sein Wurf fiel aufs Dach. Messname `rauchloch`: Bau des Lands (russisch · alemannisch, 2 Geschosse) L2 **3 572 → 3 564**
  und **5 348 → 5 340**, L3 **50 → 42** Dreiecke; L0 und L1 byte-gleich, der Rauch steigt an derselben Spitze.
  Bild 0ae9d2f3 (`bild:dorf@0.5`, nvidia pascal) **GRÜN**, Ziel frei 50,6 m: der Kasten am First ist fort (derselbe Ausschnitt
  b196e9bb ↔ 0ae9d2f3), der Rauch steigt am First.
- **Wände nach Gaube · Hauszeichen · Rauchloch** (k4, lokal): gate:fachwerk-contract **GRÜN** (258 + 358 Fälle byte-genau) ·
  gate:settlement Selbsttest + voll **GRÜN** Exit 0 in 934 s (GOLDEN byte-treu 2a79be02 · b210da31) · gate:haus-welt haus+start
  **GRÜN** 82 s · gate:asset-contract zuerst **ROT** am Täter (render-config `gestalten.relief` 76 ≠ eingefroren 38), nach dem
  Vertrags-Akt `MINT_NUR_DATEN=1` (nur diese Zahl und der Hash im Manifest) **GRÜN** (byte-genau, cv:1).
- **Das Hauszeichen seiner Epoche** — `reliefMass` / `reliefTeile` (fachwerk-core.js, `HAUSZEICHEN_GESETZ.steinAb` 1558): vor dem
  ältesten datierten Gevelsteen (Amsterdam, Damrak, 1558) trägt der Bau sein Zeichen als Eichentafel — geschnitzter Rahmen, erhabenes
  Motiv, ungefasst; dasselbe Maß, dasselbe Bild, der Stoff holz. Die Gestalt trägt die Epoche (1 … 38 Stein, 39 … 76 Holz). Messname
  `hauszeichen epoche` (node, `mess zeichen2`): Spiel-Dorf **4 Stein → 4 Holz** · dorf7 4 → 4 · dorf7@1320 2 → 2 · 7/300 15 → 15 ·
  3/600 13 → 13 · 11/120 16 → 16 · 11/40@1700 (Jahr 1539) 1 → 1 Holz; 5/80@1890 3 Stein bleiben. Die Zahl der Zeichen je Ort gleich —
  der Richter `ort-zeichen` (f:relief) behält seine Tafel. Vertrag: 114 Fälle mehr (244 → 358, die Tafel in Eiche, keiner kippt; die
  Ratsche v6a gehoben mit Grund), die alten 244 byte-gleich; der Siedlungs-Golden neu (der Plan unterscheidet sich NUR in der Gestalt
  des Hauszeichens: zurückgerechnet byte-gleich c1da4f53 · 9ce13ae3).

### Szene 3 (Post 2.12. 03:13: drei Baustoffe · zwei Laternen und ein Schild am großen Haus rechts, x 1460 und 1530)
- **Das Dorf liest Bilder, keine Schrift** — `ortAusstattung` (fachwerk-core.js): das Schild mit dem Wort hängt nur am Ort, der im Jahr
  seines Schnitts städtisch ist (`plan.schnitt.staedtisch`, die Quelle des Export-Felds `staedtisch`) oder nach `LAND_BAU.bis`; das Dorf
  davor trägt sein Zeichen als Bild (das Hauszeichen bleibt). Quellen: Dent (Warwick, Reinvention 4(1), die Schilder der Stadt), Cambridge
  1430/31 (die Pflicht zum Schild der Schänke gilt der Stadt). Messname `schild dorf` (node, `mess zeichen3`): Spiel-Dorf **13 → 0** ·
  dorf7 12 → 0 · dorf7@1320 2 → 0 · 12345/6 2 → 0; die Städte 7/300 · 3/600 · 11/120 · 5/80@1890 · 11/40@1700 gleich.
- **Die Laterne an der Tür ist ein Gesetz der Stadt** — `wandLaternen` (`tuerLicht`): die Laterne an Gasthaus und Schmiede hängt nur
  in der Stadt (London 1417, die Pflicht des Hauses zur Laterne) oder in der Gegenwart der Laterne `heute`. Messname `tuerlicht dorf`:
  Wandlaternen dorf7 **17 → 15** · dorf7@1320 29 → 28 · Spiel-Dorf 16 → 16 (dort hing keine Tür-Laterne, die 16 sind das Licht der Gasse).
  Der Siedlungs-Golden neu als Vertrags-Akt: der Plan unterscheidet sich NUR in `laternen` und `gegenstaende`.
- **Der Norden baut vor dem Laft in Lehm** — `REGION_HIST.nordisch` · `markBei` · der Bau des Herrn (fachwerk-core.js, `LAFT_AB` 1000):
  das Spiel-Dorf des Messorts liegt in der Region nordisch, gegründet 904; es stand mit 49 Blockbauten in EINEM Braun. Der Kreuz-
  Blockbau (laft) kommt um 1000 nach Norwegen (Sørheim; das älteste ländliche Laft Foss Lian, Melhus, 1025–1165, NTNU); davor steht
  das Pfostenhaus mit Flechtwerk und Lehmbewurf (Haithabu dendro 870, Reykjavík 870–930). Die Isba bleibt (Staraja Ladoga, Blockbau seit
  dem 8. Jh.). Vor 1000 trägt das Band das Lehm-Fachwerk `mittelalterlich`: Holz dunkel 0x5e4226, Gefach Lehm hell 0xcabfa4, Sockel Stein
  0x8d857a (0,55 m, `GESCHOSS_MASS.foundH`). Messname `laft` (node, `mess laft`, 61 Heimat-Pläne, davon 12 nordisch): norwegischer
  Blockbau vor 1000 **27 → 0**, Lehm-Fachwerk vor 1000 0 → 20; Spiel-Dorf russisch 37 · norwegisch 12 → russisch 37 · norwegisch 6 ·
  Lehm-Fachwerk 6 (die Kirche von 904, ein Wohnhaus von 959 und sein Hof: Scheune, Stall, Speicher, Backhaus — die Scheune des Lehm-
  Hauses steht vor dem Laft in Lehm wie ihr Haus, die Höfe der Isba behalten den Block). Der Siedlungs-Golden (7/12 mitteleuropa,
  12345/6 mediterran) byte-gleich.
- **Bild** 5ea2980e (`bild:dorf@0.5`, amd rdna-3) **GRÜN**, Ziel frei 50,6 m, Inhalt bauSatz 13,2 %: am großen Haus rechts ist das
  Schild fort (derselbe Ausschnitt 0ae9d2f3 ↔ 5ea2980e, x 1300–1700); hinter ihm steht ein Fachwerk-Bau (dunkles Holz im Raster), sein
  Gefach liegt im Schatten und liest sich im Bild nicht hell; der Sockel des großen Hauses trägt sein Grau. Die Dorfmitte zeigt weiter
  Isbas (russisch 37 von 49, Blockbau seit dem 8. Jh. ist ihr Gesetz). Die zwei Laternen der Gasse hängen (offen, unten).
- **Wände nach Szene 3 und Laft** (k5, lokal): gate:fachwerk-contract **GRÜN** (Posen 3084bd87) · gate:settlement Selbsttest + voll
  **GRÜN** Exit 0 in 874 s (T6 13 Orte, J2 0 Brüche, GOLDEN byte-treu 5316f7be · 257d487f).

### Gemessen (node, vorher Kopf 3 ↔ nachher Kopf 4)
- (a) Bauform-Verstöße (Länge < 2 × Traufe oder > 2 Geschosse): Spiel-Dorf **8/12 → 0/12** · dorf7@1320 3/3 → 0/3 · 40 Pläne Mittelalter@1320
  49/49 → 0/49 · 40 Heimat-Pläne vor 1500 295/352 → 0/352 · Splitter < 3,5 m 4 → 0. Städte 7/300 · 11/120 · 3/600 · 5/80@1890 · 9/200@1400
  byte-gleich (SHA der Slots).
- (b) Hof-Ensembles (Scheune + Zaun + Garten + ≥ 2 Bäume ≤ 25 m): Spiel-Dorf **0/12 → 11/12** · dorf7 0/11 → 6/11 · 12345/6 0/6 → 3/6; Zaun im
  Bau 0, Baum im Bau 0, Feld im Bau 0.
- Der volle Hof (Wohnhaus + Scheune + Stall + Speicher + Backhaus ≤ 30 m, Zaun ≤ 20 m): Spiel-Dorf **0/10 → 8/10** (davon 6 mit Garten und
  2 Hof-Bäumen) · dorf7 0/9 → 7/9 · 12345/6 0/6 → 2/6; Zaun im Bau 0; Slots Spiel-Dorf 17 → 49.
- Turm am Spiel-Dorf: Kirche `turm` 1 → 0.
- gate:haus-welt Hauptlauf Phasen haus+start lokal **GRÜN** in 92 s (25 Häuser, Start-Dorf 17/17).
- npm run gate:settlement (Selbsttest + voll) **GRÜN** Exit 0 in 999 s (C-K3, C-K5, C3m, O Auto-Dorf, GOLDEN byte-treu 7/12 und 12345/6) ·
  npm run gate:asset-contract **GRÜN** Exit 0 in 336 s (byte-genau, cv:1).

### Ehrlich offen in Kopf 4 (Grund · Messname)
- **Geschnitten aus dieser Liste:** `auto-dorf mast` (das Urteil `ortVerdikt` liest das Gesetz des Jahrs: vor der Öllaterne Soll 0 Masten,
  ein Mast dort ROT beim Namen — Selbst-Test 12b) · `golden laterne` (der Siedlungs-Golden neu eingefroren als Vertrags-Akt: der Plan-
  Unterschied ist NUR die Laternen-Liste und ein Schild, der 1,4 m rückt) · `vertrag laterne` (die Goldens des Asset-Vertrags v1 neu gemintet,
  152/152 byte-gleich) · Atlas R7 (`_laterneGestaltOv` in der Modul-Karte) · `horn wurf` (0,818 → 0,880, oben) · `hauszeichen epoche` (die Tafel in Eiche vor 1558, oben) · `lehm messort` (der Norden baut vor dem Laft in Lehm, Szene 3).
- **Der Hof im Ort seiner Gründung** (gebaut, nicht in diesem Stand): das HOF-GESETZ liest die Stadt der Gegenwart — dorf7@1320 trägt
  0 volle Höfe. Der Schnitt (`stadtBei`: das Los trägt den Hof, wenn der Ort bei seiner Gründung ein Dorf war; die Scheune im Stoff des
  Hauses ihrer Gründung) hebt dorf7@1320 auf **2 volle Höfe mit Zaun, Garten und 2 Bäumen** und hält J2 (0 Brüche) und den
  Siedlungs-Golden; er kippt aber T6 (gate:settlement): die Halte 1400 und 1450 tragen danach dieselbe Signatur des Orts, **13 → 12
  Orte** (Soll ≥ 13) — die Höfe schichten das Layout der Chronik um. Der Richter bleibt, wie er ist; der Schnitt wartet, bis die
  Umschichtung an ihrer Wurzel steht. Messname `hof chronik`.
- **Die Laternen der Gasse im Dorf vor der Öllaterne** (Post 03:13, x 1460 und 1530): die zwei Laternen am großen Haus rechts sind
  NICHT Tür-Laternen, sie tragen das Licht der Gasse. Das Soll DORF-LICHT (gate:settlement, EN 13201-2 P5 je Meter, „die Klasse folgt dem
  Gebrauch, nie dem Jahr“, geprüft auch an der Antike) verlangt sie in jedem Dorf; ein Soll ändert keine Bahn — die Entscheidung liegt
  beim Koordinator. Messname `dorf-licht jahr`.

## Kopf 4 (Auftrag 1.12. 18:14: Kopf 3 zweimal ROT an `gate:haus-welt`) — die eine Messung zuerst
- `npm run gate:haus-welt` am blanken main abb95ad5 (1 209 s): **ROT (2)** — `W10 Anti-Clip-Hub: haus_renaissance lauf 1: Fuß 3.10 → 3.64 m` ·
  `W10 Spielgang: haus_renaissance@125° keller 0.43 m neben … lauf 1 1.21 m neben … fuß attic 1.82 m neben`.
- `npm run gate:haus-welt` an Kopf 3 35b948a8 (948 s, allein; der erste Lauf neben zwei Browsern starb „Page crashed“, Code 9):
  **ROT (2)** — `W10 Anti-Clip-Hub: haus_renaissance lauf 1: Fuß 2.92 → 3.46 m` · `W10 Spielgang: haus_renaissance@125° keller 1.03 m
  neben … lauf 1 1.28 m neben … fuß attic-um 1.98 m neben`.
- Urteil: ROT an beiden, dasselbe Haus (haus_renaissance@125°), dieselben zwei Zeilen, die Zahlen wandern von Lauf zu Lauf (der
  Spielgang an der Automaten-Batterie: `lauf attic 0.54 → 1.10`, keller 1.25 m) — **geerbt und umgebungsabhängig**, nicht von Kopf 3.
  Nicht nebenbei geheilt. Kopf 3 liegt glatt auf main 1b51aec4 (Golden byte-genau, `gate:asset-contract` GRÜN 320 s) samt `ANSPRUCH.txt`; der Kopf kommt erst mit der Szene.


## Täter-Zahl (node, Kopf c14ec95b, 0,9 s)
- `fachwerk-core.js:6280 epocheImJahr` über 60 Halte (−1000 … 1950, Schritt 50 J): 5 Epochen (mittelalter, hanse, barock, gruenderzeit, moderne), daraus `exportSettlement({seed 7, nH 12, epoche})` **3 verschiedene Orte** (die Radeon las am selben Kopf 3, die GTX @31ea3847 5). Alle 20 Halte vor 1320 tragen denselben Ort des Mittelalters.
- `fachwerk-core.js:5151 TECHNIK.graph`: **14 Techniken**, keine trägt ein Jahr — das Jahr ist keine Eingabe des Technik-Gesetzes; der Stand hängt nur an (Saat, Region).
- Die Station `mensch.wirtschaft.technik` S2–S5, S7 ruft `K.nicht(n, { n: 0 })` ohne Leser (Zweig `punkte-maschine`, `meisterkarte-quelle/punkte/stationen/k2-mensch-wirtschaft.js:851`): sie kann heute nicht grün lesen, gleich was die Welt trägt — Stations-Kandidat nötig.
- `mensch.zeit.spanne` S2 (Zweig `punkte-maschine`, `meisterkarte-quelle/punkte/stationen/k2-mensch-zeit.js:85`) reicht dem Export nur `epoche: epocheImJahr(jahr)` — das Jahr selbst erreicht den Plan nie.

## Schnitt
- `fachwerk-core.js` TECHNIK.graph: 14 → **157 Techniken in 7 Pfaden** (bau 20 · metall 20 · energie 24 · verkehr 25 · nahrung 14 · stoff 18 · wissen 36), je Technik `jahr` (die Front) und `pfad`; Sand → Chip lückenlos (quarz → reinstsilizium → schaltkreis → mikroprozessor → smartphone).
- `technikLag` + `technikStand(samen, region, vorkommen, graph, jahr)`: je Technik ihr Jahr am Ort = Front + Übernahme lognormal (Comin & Hobijn 2008, CHAT, 166 Länder: Mittel 47 J, Streuung 39 J; je Hälfte der Varianz Pfad und Technik), nie vor Vorgänger + 1; ohne Jahr der Front ein lauter Bruch. Rückgabe `jahre`.
- DORF (Kopf 1): jeder Bau trug den Stand SEINES Baujahrs (`standBei`) — an Kopf 2 zurückgenommen, siehe unten; der Plan mit Jahr trägt `technik.jahr`/`.jahre`. `epocheImJahr(j, samen)` liest denselben Stand (kein zweiter Epochen-Wähler); der Akt mit Jahr (`stamm/siedlung-ort.js` `_dorfAkt`) reicht Same UND Jahr in den Plan.
- Linse gate:settlement Teil T4–T6 (`technikJahrGang`, `--nur-t`) mit zwei Mutanten in derselben Familie.

## Gemessen
- 60 Halte Same 7 → **3 → 15 Orte** (Same 11: 14, Same 42: 13); Stand am Ort 43 Techniken (1200) → 72 (1950). Teil T GRÜN in 22,4 s: T4 157/7/0 Brüche · T5 Verzögerung Mittel 50,8 J (Band 35–80), 50 Pfadfolgen, Streuung 0,69 · T6 15 Orte, 0 Bauten vor ihrer Technik (Kopf 1; an Kopf 2 offen 24, siehe unten).
- Selbsttest Teil T: „jede Saat lebt an der Front“ → ROT in T5 ✅ · „der Bau ohne Baujahr“ → ROT in T6 (Kopf 1; an Kopf 2 mit dem Stand je Baujahr gestrichen, offen benannt).
- Abdruck 240 Pläne (60 Saaten × 12/60 Häuser × 2 Epochen): 20 verschieden (8,3 %, die Bauten jünger als ihre Technik am Ort), 102,8 s → 107,1 s.
- gate:settlement Teil WW (Browser, `--nur-ww`, 28 s): an main c14ec95b ROT in WW1, WW2, WW3 (Wachstum 1412 → 1922, die alten Häuser 0,714, 0 neue Häuser im Ring); am Kopf ROT nur noch WW1 — WW2 GRÜN (1320 → 1396, Häuser 5 → 12, die alten 1,0), WW3 GRÜN (7 neue Häuser, Median 50,7 m vom Haus < 92,5 m vom Ort), WW4 GRÜN.

## Kopf 2 (Auftrag 1.12. 11:58: Golden nicht byte-treu, Stall-Akte)
- Wurzel: DORF las den Stand des Baujahrs (`standBei`) — die Siedlung von heute verschob Lose (bis 0,26 m) und Hüllen, und das Wachstum aus der Gegenwart riss: ein Ort ohne Jahr trägt den Stand der Gegenwart, sein Plan mit Jahr (der Takt `_ortWachstumTakt` bestellt `ort(Z.jahr)`) baute die alten Häuser neu (gate:settlement W1 Ringe 0,884 → 0,57; mit dem Stand am Schnitt 0,343, dazu J1 0,815 → 0,607). Schnitt: das Jahr ist die Eingabe des Technik-Gesetzes am EINEN Punkt — es wählt die Epoche (`epocheImJahr(j, samen)`, TECHNIK `jahre`) und schneidet die Chronik (`DP.jahr`); die Bauten und die Epoche tragen den Stand des Orts wie an main; der Plan mit Jahr meldet `technik.jahr` und `technik.jahre`.
- Gemessen: 7 Pläne (7/12 · 12345/6 · 2/120 · 3/60 · 10/60 · 16/60 · 42/300) ohne das Feld `technik` byte-gleich zu main c14ec95b (Los-Versatz 0,26 m → 0). Das Feld `technik.stand` trägt den gewachsenen Graphen (Same 7: 11 → 154 Techniken) — Vertrags-Akt: die zwei Fingerabdrücke in `spec/asset-contract/v6/golden/siedlung.json` neu gemintet (e05771b78111 → b45013798810, a7abde6814e0 → fd42696f9e1d), Slots, Name und Größe gleich; das Bild ist byte-gleich (die Geometrie ohne `technik` ist es). Teil J GRÜN (J1 0,907 · 0,815, J2 0 Brüche), Teil W GRÜN (W1 Ringe 0,884), Teil T GRÜN (T6 15 Orte).
- Linse: der Median der Streuung aus `rang` (keine zweite Rang-Rechnung); T6 misst die Bauten vor ihrer Technik am Ort OFFEN (24: stahlbau 7, stahlbeton 17 an Orten von 1950, Saaten 2 · 3 · 10 · 16), die Mutante „der Bau ohne Baujahr“ fällt mit dem Stand je Baujahr.
- TECHNIK.graph 157 Techniken · 7 Pfade unverändert; die 11 Pfade (CHAT-Sektoren, Linse T7) liegen auf WIP d77b96fbef73da3183c90f3caf922359978ba130 für den nächsten Kopf.

## Auf WIP, NICHT in Kopf 4 (Auftrag 1.12. 16:44: `mensch.wirtschaft.technik#3`) — die Zahl vor dem Schnitt (node, Kopf 3 auf main 3b5b53e0, 35 s)

Je Klasse, wie viele der 157 Techniken heute ein sichtbares Ding in der Welt tragen (der Leser beim Namen):
- **Bau 9** (kupfer · zimmerei · kalkmoertel · ziegelei · stahlbeton · stahlbau · lehmbau · eisen · stahl): `fachwerk-core.js:5383 bauTechnik`
  (TECHNIK.stil · kultur · rolle, die Kuppel = Kupfer), Leser `technikBau` :5390 (die Umlegung am Schreiber-Ende).
- **Fahrzeug 0**: `vehicle-core.js:5903 FLOTTE` ist ein fester Satz von heute (Kompakt 0,34 · SUV 0,24 · Limousine 0,18 · Transporter 0,12 ·
  GT 0,07 · Supersport 0,05), `flotte(n, same)` :5904 liest kein Jahr; die Zeit-Achse `EPOCHE_GESETZ` (Schleife −5000 … Zukunft 2150) und
  `epocheAusJahr` :6082 hat KEINEN Leser in der Welt — der Verkehr der Siedlung (`stamm/siedlung-verkehr.js:790 _verkehrWagenStellen`)
  stellt jeden Wagen ohne Stempel `epoche`.
- **Werkzeug 0**: `fachwerk-core.js:3325 RAUM_GERAET.werkzeug` ist ein fester Satz je Raum-Klasse ohne Jahr (die Wache trägt Langschwert,
  Kriegshammer, Großschwert, Kriegsaxt, Degen — in der Antike wie 1290); die Wache in der Hand `stamm/siedlung-bewohner.js:5831` (bis 1829
  Langschwert, danach Keule; die Datei ist dieser Bahn nur lesbar).

Im Bild, passend zum Pfad der Saat (20 Saaten × 60/120 Häuser = 40 Orte; passt = die Techniken des Dings sind am Ort bis zu seinem Jahr
angekommen, `technikStand jahre`): Häuser **3 816 von 3 822** (0,998) · Wagen der Städte **14 von 280 (0,05)** — 224 von 280 fahren in
Orten, deren Gegenwart vor 1886 liegt. Der Messort stadt-voll (Lusi, „dorf 7 300“) steht im Jahr 1290 (das Automobil kommt an dieser
Saat 1996 an) und fährt 21 Wagen von heute.

Der Schnitt dieses Kopfs: die Klasse Fahrzeug an derselben Quelle (TECHNIK.graph) — der feste Satz von heute fällt. `spanne#1` ist NICHT
gebucht (Stand `punkte-maschine` 850b37d5: radeon und gtx „ungemessen (R10)“) — nach diesem Kopf kommt darum `spanne#1` vor `spanne#2`.

Zwischenstand 18:30 UTC (WIP 1d020f18, echte GPU): `bild:stadt-voll@0.5` GRÜN vorher (radeon) und nachher (gtx) — auf dem Platz von Lusi
1290 steht statt Limousine und Transporter die Kutsche ihres Jahrs (der Dreier liegt im Bildsatz von WIP 5434adac, Datei „dreier-kopf4-stadt-voll-1290.png“;
im Foto Pferd und Geschirr, im Spiel fehlt das Zugtier: offen „zugtier leib“). `zeit:gate:verkehr-takt` ROT nachher (radeon), lokal
bitgleich, vorher GRÜN bis auf die Band-Geräte-Zeilen: 33 308 Stöße Wagen an Wagen, 1 statt 51 Ankünfte. Täter: die Deichsel — die
gezeichnete Gestalt (`gestaltMass`) trägt sie 2,4 m vor dem Bug, `exportDrive.huelle.noseX` nicht, der Verkehr plant mit dem Kasten.
Erster Schnitt (Gesetz = Gestalt: `DEICHSEL_VOR`, `huelle.noseX` des Gespanns, `kastenX` für die Wasserlinie): Stöße 33 308 → 0, aber
der Verkehr rechnet jeden Wagen symmetrisch um den Ursprung (hl = max(Bug, −Heck), 36 Leser in `stamm/siedlung-verkehr.js`) — die
Kutsche wird so vorn UND hinten 3,9 m lang, Warte-Kreis an der Kreuzung 836/438, 1 Ankunft. Offen in diesem Kopf: der Wagen als
Rechteck Bug–Heck (nicht ±hl). Dazu der Auftrag 18:14: `gate:haus-welt` an main abb95ad5 ↔ Kopf 3 läuft.

Zwischenstand 19:10 UTC (WIP 5434adac580a7052a2600aa066fb35f5f16217e5): der Wagen hat ein Vorn und ein Hinten (`_verkehrMass`
`W.vorn` = Bug samt Deichsel, `W.hinten` = Kasten/Heck; Wagen von heute vorn = hinten = hl, byte-gleich; die Linse `lage` mit Mitte,
der Mass-Zwilling nennt ein falsches Heck) — `gate:verkehr-takt` lokal: Stöße 0, ineinander 0, aber **Warte-Kreis „4>11“ ab Probe
2520, 2 von 21 Ankünften** (vorher 51). Die Linse nennt jetzt Gattung und Reichweite im Kreis: `kompakt_fwd:3.87/1.65` am Zulauf der
Wende 674/452 gegen `suv:3.96/1.84`, der aus ihr kommt — beide reichen mit der Deichsel in die Bahn des anderen (`eng`), der Rang
nimmt nur den Rand. Die Klasse: die gezeichnete Deichsel ist starr (vehicle `buildDeichsel` am Kasten) und schert im Bogen kurveR 5,5 m
um ≈ 1,6 m aus; das Stadt-Gesetz (`fachwerk-core.js` VERKEHR_GESETZ parkL 5,4, die Begegnung `engen` mit (parkL/2)²/(2R) = 0,66 m)
legt Engen und Plätze für den Wagen von heute. Die Gegenprobe (der Verkehr liest quer nur den Kasten, wie ein Gespann am
Drehschemel): 25 Ankünfte, kein Kreis, aber `Ausscheren über dem Band 0,757 m` (limousine 687/444) — die Linse sieht die starre
Deichsel richtig, die Gegenprobe ist verworfen. Offen, Messname `gespann bogen`: entweder dreht die Deichsel am Drehschemel (Bild,
Instanz-Rad-Blatt und Verkehr EIN Maß) oder das Stadt-Gesetz legt Engen und Plätze mit dem Wagen seiner Zeit.

## Kopf 3 (auf main ff161c95) — die zwei Wände des Automaten 1.12. 14:57
- Basis: der ganze Diff von Kopf 2 (c14ec95b..a46efcdd) drei-weg auf main ff161c95 (die Mühle aus heil-19 ohne Konflikt); Plan ohne
  `technik` an 7 Saaten byte-gleich zu main ff161c95, GOLDEN 2 von 2, TECHNIK.graph 157 / 7.
- Wand 1 Paket → der Dreier `cloud-post/zeit-sprung-1-bild/dreier-dorf7-1320.png` (QUELLEN.txt): Referenz gebaeude-epoche #8 Ferme
  Saint-Gilles 1325 ↔ main (dorf 7 jahr 1320: 15 Bauten, 10 nach 1320) ↔ Kopf 3 (5 Bauten, 0 nach 1320); Prüfbühne, echter Renderer.
  Der Weg im Container: der freie Render-Takt ruht ab dem ersten Skript (wie gate:pruefbuehne-licht), gezeichnet wird nur der Schuss —
  sonst verliert swiftshader das Gerät (gemessen 3 Abstürze ↔ 0). Am Foto, im Spiel fehlend: die Hofform der Epoche (Langbau aus
  Bruchstein, 2 Geschosse, Walmdach, Hof und Vieh) — das Spiel baut 1320 schmale Häuser mit 3–4 Geschossen (Messname dreier hofform).
- Wand 2 Probe-Ruf → `[gpu-probe: gate:pruefbuehne-licht, gate:weltbild-frost:echt, gate:studio-begehen, gate:fachwerk-contract]`; der
  Einlass des Workflows (lokal gefahren) nimmt ihn an.
- Lokal an Kopf 3: gate:settlement 253 ✅ · 0 ❌ (906 s) · gate:fachwerk-contract GRÜN (143 s) · gate:studio-begehen GRÜN (271 s) ·
  gate:kreatur-leben GRÜN (45 s) · check:statik GRÜN (671 s). gate:pruefbuehne-licht ROT an S0 Himmel/Nacht — an main ff161c95
  dieselben Zahlen (swiftshader); gate:weltbild-frost:echt verlangt die echte GPU (unter swiftshader Boot 1097 s, Hänger) — beide
  richtet die Radeon. vor-schub 14 von 16 grün; rot an Kopf 3 UND an main ff161c95 allein mit
  denselben Zeilen: gate:chunk-satz (AWAIT nach 314–316 s) und gate:takt T18 (53 anders nach dem Pendeln, Täter _saatGeht).

## Nach Kopf 2 (Post 1.12. 13:03 und 13:45)
- Der Richter technik#2 (main ff161c95, GTX 1060: 0 von 100) las die Station ohne Leser (`K.nicht(2, { n: 0 })`, Zweig `punkte-maschine`
  850b37d55e909f1baa6708f4bbb0809cc8e18d77 unverändert seit a8fa6792). Der Stations-Kandidat ist auf 850b37d5 umgesetzt (`liste` ohne und
  mit ihm: Fehler 2, 36,5 s); er liest das Gesetz beim Namen — Vorhersage 157 Techniken · 7 Pfade · 50 Pfadfolgen → GRÜN.
- Der Dreier (Referenzfoto ↔ Spiel vorher ↔ Spiel nachher) ist in diesem Container nicht schießbar: der Welt-Blick des Repos
  (`node scripts/diag-blick.cjs`, swiftshader) verliert nach 601 s das WebGPU-Gerät („Device Lost“), ebenso die Sonde mit Same 7 in vier
  Jahren — das Bild kommt vom Gerät (GPU-Probe), Messname `dreier welt`.
- Offen als nächstes Buch: die Technik als DING in der Welt (Werkzeug, Maschine, Bau, Verfahren je Technik, Funktion von Jahr und
  Saat) — heute trägt die Welt die Technik nur als Stand des Plans und als Bauweise der Häuser (8 Techniken im Bild), Messname `technik.S3 dinge`.
- Täter-Zahl des Buchs (node, Kopf a46efcdd): **9 von 157 Techniken** zeigen auf ein Ding der Welt — alle über das Haus (`kulturTechnik`
  der 32 Kulturen: zimmerei, kalkmoertel, ziegelei, lehmbau, stahlbeton, stahlbau, kupfer; `TECHNIK.rolle`: eisen → schmiede, stahl → halle).
  Die Welt baut schon 199 Dinge in 18 Arten (174 `PRESETS` = spec/asset-contract/v1/golden/recipes.json, dazu 25 Pflanzen und Steine) —
  ungebunden an eine Technik: das Fahrzeug (8 Rezepte, die Epoche 0–5 von schlitten −5000 bis zukunft 2150, `vehicle-core.js:5962`), die
  Schmiede (23 Waffen und Werkzeuge), die Werkstatt-Stationen (esse, webstuhl, drehbank … `stamm/bau-vorlagen.js:1415`), die Ausstattung
  (brunnen, laterne …). Der Schnitt gehört an EINE Quelle: je Technik ihr Ding als Rezept eines Studios (Art + Rezept), nie ein neues Asset.

## Ehrlich offen (Grund · Messname)
- **Der Stand je Baujahr** (T6): 24 Bauten an Orten von 1950 tragen eine Technik, die am Ort erst nach ihrem Baujahr ankam. Grund: solange der Ort ohne Jahr die Gegenwart trägt (GOLDEN), bricht der Stand je Baujahr die Stetigkeit des Wachstums (W1 0,57); er fällt erst, wenn der Ort ohne Jahr ebenfalls je Baujahr baut — ein Vertrags-Akt am Golden mit Los-Versatz, nicht in diesem Kopf. Messname `T6 baujahr`.
- **WW1** (gate:settlement Teil WW): an main ROT (Tracht „tshirt“ am Ort von 1320, der Ort von 1935 „markt“ ohne Turm — `stamm/siedlung-bewohner.js`, das diese Bahn nur liest); am Kopf zusätzlich „weiler“ statt „dorf“ für 1320: der Ort ist am Jahr geschnitten (5 Häuser seit der Gründung), nicht mehr am Ende der Spanne (1412). Same 7 trägt keinen Kalk → in 1935 Gründerzeit, nie Moderne (`epocheImJahr(1935, 7)`).
- **mensch.zeit.spanne#2** zu 25 % (15 von 60 Halten verschieden): vor der Gründung des Orts (Chronik gr0 ≈ 1150–1400) trägt der Kern keine Vorgeschichte (Lager, Dorf ohne Metall) — Messname `spanne.S2 orte`. #3–#7: Station S3–S7 bleibt am Epochen-Auftrag (5 000 Halte ≈ 40 ms je Export über dem Deckel 60 s).
- **mensch.wirtschaft.technik#2**: Gesetz steht, Stations-Kandidat unter `cloud-post/zeit-sprung-1-station/` (Zweig `punkte-maschine`); Station nicht gefahren — Vorhersage node 157 Techniken · 7 Pfade · 50 Pfadfolgen · Streuung 0,693 → GRÜN. #3 (10³ sichtbare Dinge), #4 (Ausbreitung ↔ Handel), #5 (≥ 10 Pfade: heute 7), #6, #7 offen — Messname `technik.S3…S7`.
- **Die Flotte der Zeit** (technik#3, WIP 5434adac): die Kutsche des Jahrs fährt (Bild GRÜN an beiden Geräten), der Verkehr der Stadt steht im Kreis (`gate:verkehr-takt` 2 von 21 Ankünften) — Grund: die starre Deichsel schert im Bogen 1,6 m, Stadt-Gesetz und Engen rechnen 0,66 m. Messname `gespann bogen`.
- **mensch.zukunft.technik#1–#7**: der Graph trägt keine Technik jenseits der Gegenwart, die Stadt keine Bauart der Epoche „zukunft“ — Messname `zukunft.S1 dinge` (0).
- **leben.evolution.muster#1–#6**: kein Generations-Sprung — das Individuen-Gau rafft ≈ 25 Generationen in 24 s (≈ 1 200 s für 10³); das Gesetz gehört in leben-/tetrapoda-core, das saaten-sitzung-1 hält — Messname `muster.S1 generationen`.

## Status
ZWISCHENSTAND — Anspruch `karte2.mensch.wirtschaft.technik#2` (`cloud-post/zeit-sprung-1-station/ANSPRUCH.txt`); keine Station am Gerät gefahren.
