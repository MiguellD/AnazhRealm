# Stand-Blatt zeit-sprung-1 — ZWISCHENSTAND

Basis main 1b51aec46bbb55b889e6e186ae67c931dfc59ed5 (WIP; Start an c14ec95b 1.12. 08:54 UTC) · Karte 2 gebucht 177 von 1 718 (diese Bahn bucht 0, bis eine Station am Gerät grün liest).

## Die Szene (Bild-Buch 1.12. 19:59/20:00): Dorf und Hof um 1320 — Referenz Ferme Saint-Gilles, Elsass 1325
Urteil am Dreier von Kopf 3: das Gesetz stimmt (15 → 5 Bauten, 0 nach 1320), das Bild ist LEERER — schmale Fachwerk-Türme, die
Bockmühle so hoch wie die Häuser zwischen ihnen, kahle Ebene. Dazu im Spiel-Dorf (`bild:dorf@0.5`, markt-buch-1 a4b46692): ein
Holz-Turm von ≈ 6 Geschossen aus dem Fachwerkhaus, zwei gusseiserne Laternen und ein blaues Schild. Kopf 3 bekommt so keinen Stempel;
der nächste Kopf trägt die Merkmale (a) niedrig und breit, (b) Hof als Ensemble, (c) keine kahle Fläche, (d) Mühle 200–350 m außerhalb,
(e) nicht leerer als 1410, (f) Bild in Augenhöhe im echten Spiel. In Arbeit: die Messung je Merkmal am Gesetz (fachwerk DORF), dann der
Schnitt an der Wurzel; das Bild je 15 min über `[gpu-probe: bild:…]` im WIP.
Das Vorher (20:00 UTC): `bild:dorf@0.5` am WIP-Baum = Kopf 3 auf main 1b51aec4 (ohne Jahr byte-gleich zu main) — der Messort
`dorf` (Zelle −4,−4, Same 4291161376, 13 Häuser) in Augenhöhe am Platz.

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
