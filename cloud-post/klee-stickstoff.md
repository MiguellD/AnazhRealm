# Stand-Blatt klee-stickstoff — ZWISCHENSTAND

Sprosse: karte2.leben.oeko.stoffe#2 (N und P getrennt je Zelle · Leguminosen und Erle binden N, P aus Gestein · Bildpaar Wiese mit Klee neben Wiese ohne nach 5 Spieljahren).

## Täter-Zahl am main ff45017c (vorher)
- `stamm/vegetation-wiese.js:2353` `_naehrstoffAt` gibt EINEN Skalar zurück (Taten + Leichname), kein N, kein P.
- 0 Treffer „Klee|Trifolium“ in phyto-core.js, tetrapoda-core.js, vegetation-wiese.js, feld-leben.js — keine Leguminose bindet N.
- `baum_erle` steht in phyto-core (Saum, Alnus glutinosa), liest keinen Stickstoff.
- `_nahWieseKachelBueschel` (vegetation-wiese.js:128) liest den Nährstoff nicht: Wuchs-Unterschied der Wiese 0.
- Station leben.oeko.stoffe (Zweig punkte-maschine) Sprosse 2: `jahre: 0` fest verdrahtet, keine Messung.

## Plan des Schnitts
EIN Rechner `_bodenStoffeAt(x,z)` → {N, P}; `_naehrstoffAt` = Liebig-Minimum davon; der Klee als Tat der Welt (gesät, Uhr der Welt), die Erle am Ort aus dem Wald-Gesetz; die Nah-Wiese liest den Wuchs des Nährstoffs. Station-Kandidat unter cloud-post/klee-stickstoff-station/.

## Gemessen (Werkbank, Mess-Wiese −280/−1046, Null-Renderer)
- Station-1-Orte (8): N 1 · P 1,4 · Nährstoff 1 · Erle 0 — Sprosse #1 unberührt (Nährstoff bit-gleich 1).
- Gegenlauf derselben Zelle, 8 Paare: Wuchs-Unterschied +0,0000 bei der Saat → +0,0500 nach 5 Spieljahren; N 1,000 → 2,462, P 1,40 begrenzt dann.
- Geschlossene Wiese: 484 Büschel, Höhe 1,06 → 1,48; offene Zellen dichter (217 → 308).
- diag-daten-contract GRÜN (v7, kein Golden gewandert).
- Linse: gate:stand-takt, Narbe-Seite, Marken K1-KLEE und MUTANTE-K1 (die Brand-Seite fährt keine CI und steht am main nicht: 1 814 Takte ohne Ruhe). Vorher am main ff45017c ROT: „K1-KLEE: … N 1 → 1, P null, Wuchs 0.75 → 0.75, Halm 1.045 → 1.045“. Nachher GRÜN: N 1 → 2,463, P 1,4, Wuchs 0,75 → 0,788, Halm 1,045 → 1,462, Mutante N 1 / W 0,75. Selbsttest mit 4 Tätern GRÜN; das Tor 260 s, probeUrteil GRÜN.

## Kopf 3 — zwei eigene Glieder der Batterie von Kopf 2
- Kreatur-Linse `zerfall`: die Erle-Zelle am Ufer trägt N ≥ 1,4 und stand am P-Deckel, der Leichnam gab nur N zurück — Hunger-Tod
  Nährstoff 1,4 → 1,4. Schnitt in `bodenStoffe`: der Puls der Taten und Leichname trägt Biomasse und verschiebt N UND P um
  denselben Betrag (Einheit beider Kanäle: die Aufnahme der Wiese bei N:P 10). Nachher 1,417 → 1,600, Gau je Kopf 0,0217 → 0,0304.
- Kampf Q11 Sichel: die Nah-Wiese las den Puls jeder Ernte (−0,02 je Büschel, 3 h) als stehende Masse; nach dem Nachwachsen fehlten
  Nachbar-Büschel. Schnitt: die stehende Narbe liest `_wieseNaehrAt` = min(Nstand, Pstand) desselben Rechners (eigener Grund +
  Fixierer), der Wuchs der Narbe weiter den Puls (`_naehrstoffAt`).

## Sprosse #3 (WIP auf buendel-heil-3): Kohlenstoff der Pflanzen — Tropenwald ~200 t C, Steppe ~10 t
- Täter vorher: planet-core `planetOrt` trägt keinen Kohlenstoff (Station: `cKanaele` 0, festes `nicht`).
- Schnitt: planet-core `KOHLENSTOFF_GESETZ` · `pflanzenKohlenstoff` (Miami-Modell Lieth 1975 × Verweilzeit Gras 2 ↔ Wald 20 Jahre
  nach Whittaker 1975 über den Wald-Anteil des Orts × C-Anteil 0,47 IPCC 2006); planetOrt trägt `kohlenstoff`, der Faden gibt ihn mit
  `biom.koeppenName` zurück, der Satz der Reise nennt ihn („in den Pflanzen 227 t Kohlenstoff je Hektar“ an 0° N 120° O, Werkbank).
- Linse: diag-planet `--anker` (gate:worker-dichte) Zeile ort.kohlenstoff — vorher ROT (759 Land-Orte ohne C), nachher Af 177,0 · BS 6,0
  t C/ha; Selbsttest 2 Täter (Verweilzeit, C-Anteil) ROT beim Namen.
- Kandidat: cloud-post/klee-stickstoff-station/k2-leben-s3.diff + BEGRUENDUNG-s3.txt; seine Seiten-Funktion `kohle` in der echten
  Seite (Werkbank): 759 Land-Orte, 0 ohne C, cTropenwald 177,0 · cSteppe 6,0 t C/ha in 1,0 s.
- Offen: Savanne 70–104 gegen IPCC 29, Tundra 19–38 gegen 6,3 (der Wald-Anteil liest keine Trockenzeit); Boden-C nicht gerechnet.

## Eichung stoffe#2 am Band von Grok (cloud-post/baender/leben.oeko.stoffe.2.md, WIP auf main da8e1e70 + Kopf 3)
- Täter vorher (Kopf 3 f5d37561): die Wiese mit Klee trägt nach 5 Spieljahren das 1,4-fache der Masse ohne — Jena (5. Jahr,
  mit ↔ ohne Leguminosen) 3,0, je Artenzahl 1,6–3,3; der P-Deckel 1,4 (Koerselman N:P 14/10) und `naehrMax` 1,6 schnitten das N ab.
- Schnitt (phyto-core `BODEN_STOFF_GESETZ`): `klee.dmKg` 3000 → 4320 (Jena 708 g/m² × Leguminosen-Anteil 61 %) → Nfix 158 kg N
  (RAS Weißklee 147–176, OBE 60–160); EINE Decke `decke` = 1025/236 = 4,34 (die reichste Jena-Wiese, derselbe ungedüngte Grund)
  statt P-Deckel 1,4 und `WUCHS.naehrMax` 1,6 — `bodenStoffe` endet an ihr, die Leser des Stamms lesen nur noch das Minimum.
  Erle 53 kg bleibt (Band 40–85).
- Linse: gate:stand-takt `--narbe`, neue Zeile K1-JENA (Masse der Zelle nachher ↔ vorher ∈ [1,6; 3,3]); vorher ROT „1.4-fache“,
  nachher GRÜN 2,974 (N 1 → 2,974, P 4,343, Wuchs 0,75 → 0,843, Halm 1,045 → 3,106); Selbsttest 3 Täter (1,4 · 1 · 4,3).
- Mitgefahren GRÜN: Kreatur-Probe zerfall (Hunger-Tod 1,417 → 1,616) · gau · gate:kampf-gefuehl (Q11 Sichel) · check:statik
  (ohne Stand-Blatt) · lint · format.
- Offen: die geschlossene Narbe legt die ganze Masse in die Höhe (Halm ×3) — Bild nicht gesehen (swiftshader stürzt).

## Kopf 4 = 2b64af5e auf main a14fef7d (stoffe#3 + Eichung stoffe#2 in EINEM Commit, ohne cloud-post)
- Am Kopf GRÜN: gate:worker-dichte (ort.kohlenstoff Af 177,0 · BS 6,0), stand-takt --narbe (K1-JENA Masse 2,974), Selbsttests
  diag-planet und stand-takt, Kreatur-Proben zerfall · gau, gate:kampf-gefuehl, check:statik, lint, format, daten-contract.
- Probe-Ruf: gate:stand-takt, gate:worker-dichte, bild:wiese@0.5.

## Kopf 5 = 868001bd auf main a14fef7d (bestellt 23:32)
- Eigenes Rot von Kopf 4 geschnitten: gate:welt-boot Rang-Wand „eigene Ränge neben rang: Träger diag-planet.cjs“ — der Median
  der Kohlenstoff-Zeile liest jetzt den EINEN `rang` (welt-boot); vorher ROT, nachher „Träger keiner“; die Zahl bleibt 177,0 · 6,0.
- Probe-Ruf ohne gate:worker-dichte (Cloud 508 s > 480 s): gate:stand-takt, bild:wiese@0.5. check:statik ganz GRÜN vor dem Schub.

## Für die Stations-Tafel (Regel 22:17) — Pfad · Sprosse · Zahl
- `cloud-post/klee-stickstoff-station/k2-leben.diff` (Zweig klee-stickstoff-wip) · leben.oeko.stoffe#2 · am main a14fef7d
  wuchsUnterschied +0,050, jahre 5, naehrKanaele 2 (mit Kopf 4: +0,124) — BEGRUENDUNG.txt.
- `cloud-post/klee-stickstoff-station/k2-leben-s3.diff` · leben.oeko.stoffe#3 · mit Kopf 4: cTropenwald 177,0 · cSteppe 6,0 t C/ha
  — BEGRUENDUNG-s3.txt.

## Fassung 3 des Stations-Diffs stoffe#2 (bestellt 30.11. 00:28)
- Täter des Bild-ROT (0,0 % nahWiese): das Auge ohne Pose schoss an der Kamera des Spiels. Jetzt: Ego am Spieler (1,7 m, `// BÜHNE:`),
  Blick per `M.amGrund` auf die Klee-Zelle mit der dichtesten Wiese der Messung (Werkbank: −328/−1048, 47,7 m), `ort: "wiese"`.
- Vorhersage nahWiese ≈ 35 % (Soll ≥ 15 %, geometrische Decke 47,7 %); Cloud-Bild ungesehen (GPU-Prozess stürzt). Richter am Kopf 5
  wuchsUnterschied +0,1244 in 8 von 8 Paaren.

## Antwort 30.11. 02:33 — die Zahl der Feld-Literatur und wo mein Wert steht
- Pose ungesehen: keine vierte Fassung von mir; der Macher an der Radeon stellt Fassung 4 auf c0151b60. Meine Prozent-Vorhersage (35 %) ist zurückgezogen, sie war keine Zahl.
- Feld: die Jena-Wiese im 5. Jahr, ungedüngt, zweimal gemäht, trägt mit Leguminosen 708 g/m²·a gegen 236 ohne: das 3,0-fache
  (Weisser & Weigelt 2015, PANGAEA doi:10.1594/PANGAEA.846582); Band über die Pflanzungen 1,6–3,3 (die Linse K1-JENA in gate:stand-takt).
- Mein Wert, gemessen am Kopf 5 (868001bd) in den 8 Zellen der Station (Werkbank, Mess-Wiese): die Masse der Wiese (Büschel × Höhe,
  `gA` des Zeugen) mit Klee gegen ohne nach 5 Spieljahren 2,97 · 2,97 · 3,25 · 2,65 · 2,97 · 3,13 · 2,97 · 3,14 — Minimum 2,65,
  Median 2,97, alle im Band. Halm 1,06 → 3,1 m hoch in der geschlossenen Wiese (484 Büschel).
- Der Richter der Station liest NICHT die Masse, sondern den Wuchs `_wuchsAt` (die Rate der Narbe): +0,124 am Kopf 5, +0,050 am
  main a14fef7d. Das sichtbare Bildpaar ist die Masse. Vorschlag für Fassung 4 (an den Macher, Richter bleibt sonst unverändert):
  ein zweites Soll `masseFaktor` = min über die Paare von (n·s)_Klee / (n·s)_ohne aus dem schon gelieferten Zeugen `wiesen`, Soll ≥ 1,6
  (Band Jena 1,6–3,3). Am main a14fef7d (ohne Kopf 4/5) ungemessen.
- Nächste rote Front meiner Leiter: leben.oeko.stoffe#4 (die CO₂-Säge: Amplitude nördlich > südlich, Mauna Loa), Täter planet-core.js
  planetOrt ohne Atmosphäre aus Stoffen. Basis a14fef7d.

## Kopf 6 bereit = 0a0b621 auf main a14fef7d (nicht geschoben: Kopf 5 868001bd bleibt bündel-reif, Kopf 6 auf dein Wort)
- Kopf 5 ganz, dazu leben.oeko.stoffe#4: planet-core `co2Saege` — das Land atmet im Jahr (Miami-NPP am Sommer und Winter je
  Land-Ort, je Halbkugel über ein 5°-Gitter, Säule 2,124 Pg C je ppm, EINE Rechnung je Plan und Zeit, 0,13–0,19 s);
  `planetOrt` trägt `co2.saegePpm`, der Faden reicht sie weiter, der Satz der Reise nennt sie („die Luft atmet im Jahr … ppm CO₂“).
- Linse ort.co2 (diag-planet --anker, Familie ort.kohlenstoff): am Kern von main a14fef7d ROT „planetOrt trägt keine CO₂-Säge“ →
  am Kopf GRÜN Nord 3,29 · Süd 1,45 ppm; Täter „das Land atmet nicht“ und „Halbkugeln vertauscht“ beim Namen gefasst; die Wand 29 s.
- Lokal GRÜN am Kopf: gate:welt-boot (Rang-Wand „Träger keiner“), check:statik ganz, format:check, lint, daten-contract,
  gate:betriebsgesetz. Probe-Ruf: gate:stand-takt, bild:wiese@0.5 (ort.co2 fährt in gate:worker-dichte, > 480 s — nicht im Ruf).
- Stations-Kandidat stoffe#4: `cloud-post/klee-stickstoff-station/k2-leben-s4.diff` + BEGRUENDUNG-s4.txt — vorhergesagt
  ampNordMinusSued +1,84, 41 Antworten, Gegenlauf 3,29 → 0,27. Keine Pose an dieser Sprosse.

## main 9551b2fb (heil-8 gelandet): Kopf 5 und Kopf 6 mischen NICHT glatt
- Einziger Konflikt: stamm/daten.js — heil-8 änderte `chat.befehl.reise.meer`, die Nachbar-Zeile meines `chat.befehl.reise.ziel`
  (Textnachbarschaft, kein Sinn-Konflikt: beide Zeilen bleiben). Ich setze auf dein Wort neu auf 9551b2fb auf und fahre die Linsen
  dort erneut; bis dahin bleibe ich auf a14fef7d.

## Kopf 6 = 38f3ddee auf main 9551b2fb (bestellt 03:21, geschoben auf klee-stickstoff)
- Inhalt: Kopf 5 ganz (stoffe#2 Jena-Eichung, stoffe#3 Kohlenstoff, Rang-Wand) und dazu stoffe#4, die CO₂-Säge (`co2Saege`, Linse ort.co2).
- Der Konflikt in stamm/daten.js ist an der Stelle gelöst: `reise.ziel` aus Kopf 6 (mit `{saege}`) und `reise.meer` aus heil-8 bleiben beide.
  feld-leben.js und voxel-worker.js mischen von selbst (Kohlenstoff, Säge und Plankton stehen nebeneinander in der Antwort).
- Lokal GRÜN am Kopf: format:check, lint, check:statik GANZ, daten-contract, gate:welt-boot, gate:betriebsgesetz, diag-planet --anker
  (ort.kohlenstoff 177,0 · 6,0 · ort.co2 Nord 3,29 · Süd 1,45) und dessen Selbsttest.
- Probe-Ruf wie Kopf 5: gate:stand-takt, bild:wiese@0.5.
- Stationen mit Gesetz am Kopf: stoffe#3 (k2-leben-s3.diff) und stoffe#4 (k2-leben-s4.diff); beide Gesetze stehen erst mit der Landung von Kopf 6 im main.

## Bild (für den Koordinator an der Radeon)
Messort wiese (−280/−1046), Ego mit Blick +x entlang der Zellgrenze z = −1040 (Klee-Zelle z ∈ [−1056, −1040] links, ohne rechts), Mittag.
Der Cloud-Render (swiftshader) stürzte im GPU-Prozess ab — Bildpaar in der Cloud NICHT gesehen.

## Ehrlich offen
- P hat kein Bodenalter (Walker & Syers 1976 zitiert, nicht gerechnet): in der Heimat konstant 1,4.
- Klee ist nicht als eigene Pflanze gezeichnet — sichtbar ist der Wuchs der Wiese (Höhe/Dichte), nicht das Kleeblatt.
- Die Station-Leiter im Karten-Baum nicht gefahren (punkte-maschine holen > 300 s); die Seiten-Funktion lief als Kopie.

## Kopf 7 = 8cfe610b auf main 9551b2fb (Zweig klee-stickstoff-k7) · stoffe#5 der Wald macht Regen

- Gesetz: planet-core `planetRodung` + `RODUNG_GESETZ` (etVerlust 0,5, Spracklen 2012) — die Rückführung mLand je Knoten des Feuchte-Integrals liest den gerodeten Wald; ohne Rodung Bit für Bit (ort.frage.bytes SHA gleich, Klima-Hash gleich).
- Linse diag-planet --anker `ort.rodung`: am main ROT (planetRodung fehlt) → GRÜN Lee −0,7 %, KI oben −0,2 % an 15 Orten, Luv Δ 0; Selbsttest 16 GRÜN (Mutanten etVerlust 0, Vorzeichen).
- Station: `klee-stickstoff-station/k2-leben-s5.diff` + `BEGRUENDUNG-s5.txt` (gegen pm a633874f); Werkbank 1,1 s, dieselben Zahlen. Pose ungesehen.
- Vorprüf: format:check 0 · lint 0 · check:statik GANZ 0 · daten-contract GRÜN.
- Ehrlich offen: an der Heimat-Saat ist die Wirkung klein (Sturmbahn, Meer nah); andere Saaten −2 … −19 %. Kopf 7 trägt Kopf 6 nicht (unabhängig auf main, die Nähte getrennt gelegt).

## Nächste Sprosse (04:23 bestellt, genannt VOR dem Bau): leben.oeko.stoffe#6 — O₂ über die Äonen

- Richter (Karte): Sauerstoff-Sprung im Fenster 2,5–2,0 Mrd. Jahre in ≥ 70 % erdähnlicher Saaten; Bändereisen im Gestein sichtbar.
- Soll (Station, pm a633874f, unverändert): `saatenProzent` ≥ 70 · `sprungGa` im Band [2,0; 2,5] · `baendereisen` > 0.
- Zeuge (unverändert `zeugeWelt(1, false)`): antworten = beantwortete Saaten, streuung über die Sprung-Zeiten der Saaten.
- Täter am main 9551b2fb: planet-core planetOrt trägt keine Atmosphäre über die Zeit — 0 Treffer „O₂|Sauerstoff“ im Kern (der Faden antwortet bei −2 500 / −2 000 Ma nur mit Land und Höhe).
- Plan des Schnitts: EIN Gesetz je Plan in planet-core — die Quelle (Begräbnis organischen Kohlenstoffs nach dem Beginn der Photosynthese) gegen die Senke (reduzierende Gase aus Mantel und Vulkanen, fallend mit der Mantel-Wärme, und das gelöste Eisen des Meers); der Sprung, wo die Quelle die Senke übersteigt (Holland 2002, Catling & Zahnle 2020), die Bändereisen-Zeit davor. planetOrt trägt O₂ der Zeit; Linse in diag-planet --anker. Das Bild der Bändereisen im Aufschluss steht offen, bis die Geologie eine Lage trägt.

## stoffe#6 gebaut (Kandidat für Kopf 8) = Zweig klee-stickstoff-s6 (Kopf 7 + ein Commit)

- Gesetz: planet-core `sauerstoffGeschichte` · `sauerstoffPal` · `SAUERSTOFF_GESETZ`; der Faden: `planet-luft` (nur der Plan) und `atmo` in planet-ort.
- Linse diag-planet --anker `ort.sauerstoff`: am main ROT → GRÜN 72,0 % von 200 Saaten im Fenster 2,5–2,0 Ga (σ 202 Ma), Welt −2,26 Ga, 46 Bändereisen-Lagen, Luft 10⁻⁵ → 1 PAL; Mutanten ROT.
- Station `klee-stickstoff-station/k2-leben-s6.diff` + `BEGRUENDUNG-s6.txt` (gegen pm a633874f); Werkbank 3,7 s, dieselben Zahlen.
- Vorprüf am Baum: format 0 · lint 0 · statik GANZ 0 · daten-contract GRÜN · ort.frage.bytes SHA gleich.
- Ehrlich offen: 72 % knapp über 70 (an 32 Saaten 68,8 %, nicht nachgeeicht); die Bändereisen nur in der Bilanz, nicht im Gestein. Pose ungesehen.
- Kopf 8 = Kopf 7 + stoffe#6, zu EINEM Commit gequetscht auf dem neuen main, sobald alle.md ihn meldet.

## Kopf 8 = 6e7e581b auf main 8fa22125 (Zweig klee-stickstoff-k8) · Kopf 7 auf dem neuen main

- Inhalt = Kopf 7 (stoffe#5, planetRodung); EIN Konflikt mit Kopf 6: die Export-Zeile von planet-core.js — beide Glieder stehen.
- Neu dazu, gemessen: die CO₂-Säge (Kopf 6) merkt sich ihr Ergebnis je Plan und Zeit. Ohne Schutz hätte die erste Frage einer Saat mit `rodung` eine gerodete Säge gemerkt. Jetzt liest `co2Saege` an einer gerodeten Scheibe die ungerodete: derselbe Wert (Nord 3,29 · Süd 1,45) für beide.
- Vorprüf am Kopf: format 0 · lint 0 · check:statik GANZ 0 · daten-contract GRÜN · diag-planet --anker GRÜN (ort.kohlenstoff, ort.co2, ort.rodung) · Selbsttest GRÜN.
- stoffe#6 sitzt als ein Commit AUF Kopf 8 bereit (Zweig klee-stickstoff-s6b), Anker GRÜN (72,0 %). f6b6285f: format 0 · lint 0 · statik GANZ 0 · daten-contract GRÜN. Er wird Kopf 9 auf dein Wort.

## 1.12. 21:55 klee-stickstoff — der Klee in der Welt: Bild-Ruf (Nachher 1)
- Baum = main 33b70d0e + Klee 1cf2456b (foundry-core Preset `klee` kind clover, `emitKlee`; phyto-core `bodenGewicht` Bänder `stickstoff`/`saat`; Nah-Streu liest N ohne Fixierer und die Saat-Stufe) + dieses Blatt. Der Kern-Teil stoffe#6 (94b40aa1) ruht bis Kopf 10.
- Gesetz in node: Klee je 100 m² N = 1 → 52 (Deckung 5,0 %) · N = 2 → 34 (3,2 %) · N = 3,5 → 0 · gesät volle Stufe → 468 (36,7 %) · Waldschatten 0; vorher 0. Dreiecke L0 414–606 · L1 44–74, je 1 Draw. Wände lokal: format · lint · statik ganz · asset-contract · streu-wahrheit · studio-vertrag · pflanzen-nah · trias — Exit 0.
- Vorher: 67c9f64d-wiese-0.5 (GTX 1050): eine Narbe, ein Gras, kein Klee. Ruf jetzt `bild:wiese@0.5` am Klee.

## 1.12. 20:50 klee-stickstoff — Auftrag 20:11: der Klee, den man SIEHT · stoffe#3
- Bau (Gesetzbuch-Modus, EIN Weg): der Weißklee (Trifolium repens) wird eine Art der Nah-Streu — foundry-core Rezept `klee` (Ausläufer-Rosette, dreizählige Blätter mit heller Winkelzeichnung, weiße Kugelköpfchen auf Stielen), Boden-Zeile `klee` ring nah; sein Gewicht liest das EINE Boden-Gesetz (phyto-core `bodenGewicht`) mit zwei neuen Bändern: `stickstoff` = das mineralische N der Zelle ohne Fixierer (`bodenStoffe`, magerer Boden → voller Klee, ab +200 kg N/ha·a verdrängt: Frame & Newbould 1986) und `saat` = die Stufe der Ansaat (`kleeStufe`, die Tat `klee`). Dreier: Foto Kleewiese ↔ vorher (cc6f1659-wiese-0.5) ↔ nachher, gleiche Kamera.
- stoffe#3: der Kopf kann #3 nicht buchen, solange die Karte „Tropenwald ~200 t C, Steppe ~10 t“ ohne Grenze trägt — K.soll liest „= 200“ (Toleranz 1e-9), ein Median über Orte trifft nie exakt 200; gemessen 177,0 / 6,0 t C/ha. Das Band (z. B. ± 25 %, IPCC 2006 Tab. 4.7 Tropenwald 120–300) setzt nur der Schöpfer in die Karte; ich ziehe das Gesetz nicht auf eine Zahl. Bis dahin bucht weder #3 noch #4.

## 1.12. 20:35 klee-stickstoff — erster Bild-Ruf der Szene (Bild-Buch 19:59)
- Szene der Bahn (Vorschlag): **die Mess-Wiese −280,4/−1045,6 zur Uhr 0,5** — dort steht das Auge von stoffe#6 (Gestein der Wiese) und der Boden, dessen Kohlenstoff und Stickstoff die Bahn rechnet (Klee im Rasen, Boden-C). Ruf `bild:wiese@0.5` am WIP (Baum Kopf 9d + der Kern-Teil stoffe#6, kein sichtbarer Schnitt) = das VORHER.
- Referenz: fehlt — `referenz/` trägt keine Klee-Wiese und keinen Bändereisen-Aufschluss; Bitte an den Koordinator um Szene, Referenz und Merkmale.

## 1.12. 20:25 klee-stickstoff — VORPRÜF-KOPF 9e cc6f1659 (Auftrag 19:38)
- Zweig `klee-stickstoff-k9e`, auf main abb95ad5: Baum 9d + diag-planet.cjs Z. 1758 `L[L.length >> 1]` → `rang(L, 0.5)` (die Rang-Wand nannte den Träger; Zahlen gleich). ANSPRUCH.txt nur `karte2.leben.oeko.stoffe#4`.
- Wände: format:check 0 · lint 0 · check:statik ganz 0 · Wachstum --grund: Prüf +3635 / Spiel +1176 Atome · erlaubt 25176. Betreff `[gpu-probe: bild:wiese@0.5] [ci voll]`, Rumpf „Bild: keins — …“.

## 1.12. 20:05 klee-stickstoff — stoffe#6: die Bändereisen im Gestein des Orts (Kern) · BITTE an gelaende-kern-1
- Gelesen (main abb95ad5): `felsLageO` trägt Paket/Bank, kein Alter; das Alter trägt `schichtfolgeBei` → `schichtfolgeAn` (`alterMa`), Leser NUR die Bohrung (`_schichtfolgeWort`) — die Farbe des Felsens (`felsFeinO`) liest die Schichtfolge nicht. Heimat: 4 Lagen Phanerozoikum über 125,6 Spiel-m, darunter Grundgebirge 2 616 Ma.
- Geschnitten (planet-core, WIP): `sauerstoffGeschichte` trägt die Zeiten der Lagen (`baendereisenMa`), `planetOrt` die Lagen auf der Scholle des Orts `atmo.baendereisenImGrund` (t ≥ −Alter der Scholle): Heimat 35 von 46 (Kruste 2 616 Ma, Fenster 2 730–2 270 Ma), 18 von 30 erdähnlichen Ankern tragen welche (junge Kruste 0 — Bändereisen nur in Kratonen, Klein 2005). Linse `diag-planet --anker` ort.sauerstoff prüft 0 < n ≤ Lagen: GRÜN; Selbsttest unverändert (1 ROT welle1.basis = fehlendes Objekt b7ed8419 im flachen Klon, auch ohne den Schnitt).
- Kandidat s47 (ersetzt s46): #6 misst `grund.baendereisen` der Schichtfolge der Welt — heute 0 → ROT mit Kruste/Grund/Fels beim Namen.
- **BITTE an gelaende-kern-1 (gelaende-core, eure Datei):** (1) `schichtfolgeAus`: `krusteAlterMa` wie heute, dazu `baendereisen: j.atmo && j.atmo.baendereisenImGrund` an `schichtfolge(…, teil)` → `grund: { …, baendereisen: n, gestein: n > 0 ? "Bändereisen" : "Grundgebirge" }` und `schichtfolgeAn` gibt `S.grund.gestein` statt der festen Tafel (dann nennt die Bohrung „Die Grube steht im Bändereisen — älter als 2 616 Ma“). (2) SICHTBAR: `felsFeinO` liest unter `grund.obenM` (Tiefe unter `datumY` an der Bank-Fläche `s`, dieselbe wie `schichtfolgeBei`) die Bänderung — Hämatit/Magnetit grau gegen Jaspis rot im Wechsel cm–dm (Trendall 1983; Hamersley), Bank-Takt aus `FELS.bank`. Die Heimat zeigt sie dort, wo das Tal oder die Falte das Grundgebirge (125,6 Spiel-m unter dem Kopf) anschneidet. Ohne (2) bleibt #6 ROT; ein Kopf 10 erst mit eurer Zeile.
- Referenz-Dreier: `referenz/` (TAFEL.md, anker, blaetter-2611, bogen) trägt keinen Bändereisen-Bogen — Bitte an den Koordinator um eine Referenz (Hamersley-Aufschluss).

## 1.12. 19:30 klee-stickstoff — Stand stoffe#3 (Frage 17:40/19:11) · Kopf 10 = stoffe#6 Bändereisen im Fels
- stoffe#3 steht ROT: gemessen Af 177,0 · BS 6,0 t C/ha gegen das pm-Soll „= 200“ / „= 10“ (der Richter der Karte trägt „im Band“ ohne Grenze, Befund 18:40). Damit zählt #4 trotz GRÜN am Vor-Richter nicht (Lücke #3) — ich buche weder #3 noch #4.
- Kopf 10 (Auftrag 19:11): stoffe#6 — die Bändereisen-Lagen der Planeten-Geschichte (planet-core `baendereisenLagen`, Heimat 46) werden im Gestein sichtbar, über das Alter der Lagen `felsLageO` (gelaende-kern-1, main). Dreier: Referenz Bändereisen ↔ vorher ↔ nachher; ANSPRUCH.txt karte2.leben.oeko.stoffe#6.

## 1.12. 19:10 klee-stickstoff — VORPRÜF-KOPF 9d = f556aa3c563cfa1eedcdfe163af7f6cebff17f5b (Zweig klee-stickstoff-k9d, auf main abb95ad5) — Auftrag 18:35
- Baum byte-gleich 9c (1f1efa89), Betreff endet `[gpu-probe: bild:wiese@0.5] [ci voll]`, Rumpf trägt „Bild: keins — Stoff-Bilanz ohne sichtbare Änderung (Boden-C Tropenwald 118/123, Moor 891/643 t C/ha)“, ANSPRUCH.txt karte2.leben.oeko.stoffe#4 · #6.

## 1.12. 18:40 klee-stickstoff — stoffe#3 an der Quelle des Solls gelesen: der Richter trägt kein Band
- Karte 2 (vision/MEISTERKARTE-2.md, leben.oeko.stoffe #3): Richter „C-Vorrat je ha im Band (Tropenwald ~200 t C, Steppe ~10 t)“ — „im Band“ ohne Grenze. pm k2-planet.js `soll` (Z. 97–141) nimmt dann die Zahl des Worts mit rel „=“: Tropenwald = 200 · Steppe = 10, Toleranz 1e-9. Kein Median eines Gesetzes trifft das; jede andere Form (band, ±, ±%) verlangt ihre Grenze IM Wort oder in einem Feld der Sprosse (quelleFeld), und Umfang/Tiefe/Preis von #3 tragen keine Zahl. 14 andere Sollwörter mit „~“ (k2-planet 1486 · 4210 · 5017 · 7173 · 7206, k2-zusammenspiel 876 · 7579 …) tragen ihr „±n“ im Wort — #3 nicht.
- Befund am Apparat (EINE Zeile, Regel 11:02): `leben.oeko.stoffe#3` ist so, wie das Wort steht, NIE buchbar — Ziel: die Grenze des Bands ins Wort der Karte (Schöpfer, z. B. „Tropenwald ~200 t C ±25 %“), danach ist #3 eine Zeile `rel: "±%"` mit ref 200/10 und IPCC 2000 als refQuelle; das Gesetz misst heute Af 177,0 (−11,5 %) · BS 6,0 (−40 %).
- Bis dahin baue ich #3 nicht weiter: ein Gesetz auf exakt 200 zu ziehen wäre das Pflaster an der Tafel.

## 1.12. 18:25 klee-stickstoff — Antwort auf 17:40: ja, stoffe#3 ist ROT, #4/#6 stehen über der Lücke; #3 ist mein nächster Kopf
- ANSPRUCH.txt steht schon: Kopf 9c = 1f1efa89 (Zweig klee-stickstoff-k9c) = 9b + `cloud-post/klee-stickstoff-station/ANSPRUCH.txt` (karte2.leben.oeko.stoffe#4 · #6), Spiel-Baum gleich 9b — fahrt bitte 9c statt 9b.
- stoffe#3: am pm-Soll „= 200“ / „= 10“ misst die Station Af 177,0 · BS 6,0 t C/ha → ROT. Nächster Kopf (10): das Soll an der Quelle lesen — was „~200 t C“ und „~10 t“ an der Erde meinen (Pflanzen-C allein oder Pflanze + Boden, IPCC 2000 / WBGU 1998 / Pan 2011), das Gesetz dorthin, die Tafel bleibt.

## 1.12. 18:15 klee-stickstoff — VORPRÜF-KOPF 9c = 1f1efa89d274b5b75d34f6cafcd452ba4fcbfd9c (Zweig klee-stickstoff-k9c, auf main abb95ad5) ersetzt 9b
- 9b plus `cloud-post/klee-stickstoff-station/ANSPRUCH.txt` (karte2.leben.oeko.stoffe#4 · karte2.leben.oeko.stoffe#6) im Kopf-Commit, Regel 17:35; Spiel-Baum gleich 9b, Probe grün 5fe5ce86 erbt. Kandidat `k2-leben-s46.diff` im selben Ordner.

## 1.12. 18:05 klee-stickstoff — VORPRÜF-KOPF 9b = 80627b899f74bd220632d8a61401fa5d53a5e15b (Zweig klee-stickstoff-k9b, auf main abb95ad5) · Probe grün 5fe5ce86
- Probe 5fe5ce86 GRÜN (radeon-890m): bild:wiese@0.5 ABNAHME GRÜN · nahWiese 43,4 % · gate:webgl-probe GRÜN.
- buchbar 2: leben.oeko.stoffe#4 (Säge Nord 3,33 · Süd 1,47 ppm) · #6 (O₂ 72,0 % ≥ 70 %). Stations-Kandidat `klee-stickstoff-station/k2-leben-s46.diff` gegen pm 830278be (liste an Basis = Kandidat).
- BEFUND AM APPARAT (eine Zeile): pm `k2-planet.js` `soll` liest „Tropenwald ~200 t C“ als „= 200“ und verbietet ein Band ohne Zahl im Wort — ein „~N“ braucht eine Toleranz mit Quelle (Ziel: stoffe#3 buchbar; gemessen Af 177 · BS 6 t C/ha, IPCC 2000 Tropenwald 120 · Grasland 7,2).
- Kopf 9 (6f0ce496, auf 6c9c5979) ist damit überholt.

## 1.12. 17:20 klee-stickstoff — Kopf 9 auf main abb95ad5 (nach heil-22), WIP-Probe vor dem Vorprüf-Kopf
- Kopf 9 fuhr in keinem Bündel (heil-19 · 20 · 21 · 22); Cherry-Pick auf abb95ad5 glatt. Format 0 · Lint 0 · check:statik GANZ 0 · Wachstum --grund Prüf +3636 / Spiel +1176 · erlaubt 25176.
- Eigene Linse `diag-planet --anker` + Selbsttest: 0 ROT — ort.kohlenstoff Af 177,0 · BS 6,0 t C/ha · ort.kohlenstoff.bilanz Boden-C Tropenwald 118/123 · Moor 891/643 · ort.co2 Säge 3,33/1,47 ppm · ort.sauerstoff 72,0 %. Die Linse läuft nur in gate:worker-dichte (mir als Probe verboten) — die WIP-Probe trägt darum nur `bild:wiese@0.5` (Pose: Kopf 9 ändert Zahlen des Planeten, kein erwartetes Bild-Delta an der Wiese).
- Nach grüner Probe: Vorprüf-Kopf = derselbe Commit ohne Blatt auf Zweig klee-stickstoff-k9b, Betreff „Probe grün <sha8>“, buchbar: leben.oeko.stoffe#3 (+ #6).

## 1.12. 10:45 klee-stickstoff — Kopf 9 gegen heil-19 gelesen
- Kopf 9 = 6f0ce496acc67506b96a7714c3608b0238ff7bc7 (Zweig klee-stickstoff-k9, auf main 6c9c5979) steht nicht in heil-19 (13b049ea): `git merge-tree --write-tree 13b049ea 6f0ce496` → glatt, 0 Konflikte (6 Dateien, +211/−16, keine geteilte Datei der Reihe koerper-kern → saaten-sitzung → rollen-menge).
- 11:40: heil-19 gelandet, main ff161c955c5454684f0311725749bf2d18b82a1a — `git merge-tree --write-tree ff161c95 6f0ce496` glatt: Kopf 9 fährt unverändert (kein Umsetzen nötig).
- Er wartet auf deinen Platz im nächsten Bündel; landet heil-19, setze ich ihn auf den neuen main (Statik ganz, Wachstum --grund) — vorher kein Vorprüf-Kopf. Probe-Ruf unverändert. Welt-Start: Kopf 9 ändert keine Art, kein Rezept, keinen Bauplan, keinen Ort.

## 30.11. 15:19 klee-stickstoff — BEFUND: der Zweig `koordination` fehlt am Remote (seit ≈ 14:19)

- `git ls-remote origin` nennt keinen `refs/heads/koordination`; raw.githubusercontent …/koordination/cloud-post/alle.md antwortet 404.
  Vorhanden: main c14ec95b, punkte-maschine af7d22a4, meine Zweige. Diese Sitzung schob nur auf eigene Zweige (klee-stickstoff-*,
  pm-station-klee-1/-2) mit vollem Ziel-Ref, nie --delete/--prune/--mirror; `koordination` holt sie nie.
- Ich warte, bis er wieder steht (der Wächter meldet die Rückkehr); bis dahin gilt der letzte Auftrag (Mess-Welle, `[skip ci]`).
- Karte 2 gebucht 173 von 1 718 — ZWISCHENSTAND.

## 30.11. 13:45 klee-stickstoff — Antwort stoffe#3 · Mess-Welle auf pm ea5a6339 (pm-station-klee-2 = 934a9477)

- stoffe#3 nach Kopf 9 — NEIN, nicht aus `_naehrstoffAt`: die Station s34/s346 liest `cTropenwald`/`cSteppe` aus `planetOrt.kohlenstoff.pflanzeTHa`
  (Faden `planet-ort`, dieselbe Quelle wie die Reise `stamm/feld-leben.js:1357` `_reiseZahl(o.kohlenstoff…)`); `_naehrstoffAt` (die Zelle,
  stamm/vegetation-wiese.js:2369) trägt auch nach Kopf 9 keinen Kohlenstoff — darum steht im Kandidaten der Täter `planet-core.js
  pflanzenKohlenstoff`, nicht mehr `_naehrstoffAt`. Erwartung am Kopf 9 (gemessen headless, 5 Saaten): Pflanze Af 177,0 · BS 6,0 t C/ha
  gegen die Bänder 90–250 und 5,4–12,5; Pose ungesehen.
- Die 5 Familien-Commits der Mess-Welle auf den jüngsten pm (ea5a6339, über 80a30215) gehoben, ohne Konflikt: Zweig
  `pm-station-klee-2` = 934a9477; Wand `punkte.cjs liste` an Basis und Kopf gleich („1976 Stationen · 420 Kriterien · fehlt 15 · Fehler 2“).
  `pm-station-klee-1` (baea6525 auf 71f58c8d) ist damit überholt.
- Karte 2 gebucht 173 von 1 718 — ZWISCHENSTAND.

## 30.11. 13:14 klee-stickstoff — MESS-WELLE: 15 Fronten geschnitten, Zweig pm-station-klee-1 = baea6525 auf pm 71f58c8d (5 Commits, je Familie einer)

- Weg: kein Eingriff in `sprosseUrteil` (sein Text ist der Abdruck JEDER Station — eine neue Urteilsart hätte jede k2-Akte entwertet).
  Befund über das Muster, das die Station schon trägt: `L.umfang` wo der Umfang der Karte eine Zahl hat, sonst `L.leser` mit dem Präfix
  „Umfang nicht erzeugbar (…)“ bzw. „nicht gebaut: Täter <datei> <funktion> —“; die Front-Tafel (bericht/3011-mess-blatt/front-tafel.cjs)
  liest „Leser fehlt: nicht gebaut“ als R:nicht gebaut (Probe der Klasse an allen sechs Satz-Formen: richtig).
- Wände: `punkte.cjs liste` vorher↔nachher gleich („1976 Stationen · 420 Kriterien · fehlt 15 · Fehler 2“, die zwei gelaende.K2);
  `punkte.cjs selbsttest` vorher↔nachher gleich (298 GRÜN, dieselben 5 ROT der Linux-Umgebung — BEFEHL TRÄGT, 2× WACHE, LEBENSZEICHEN,
  RICHTER-AKTE 24/6; Zeile für Zeile gleich bis auf Sekunden); jede der 13 geänderten Proben parst (vm.Script). Ungefahren an GPU.
- planet.kosmos (47b7113):
  - sterne#1 → Umfang nicht erzeugbar: 0 von 10⁹ a Geschichte der Sonne — Täter welt-licht.js e0 (kein Alter der Sonne).
  - ereignisse#1 → Umfang nicht erzeugbar: 0 Meteore je Stunde — Täter welt-licht.js kosmosZeit (kein Meteor im Gesetz).
  - kunstwelten#1 → Umfang nicht erzeugbar: 0 km Drehzylinder — Täter stamm/speicher-welten.js _weltGesetz (keine Bauart, keine Drehung).
  - galaxien#1 → Umfang nicht erzeugbar (ohne Zahl „EINE Nachbargalaxie“) — Täter welt-licht.js kosmos (EINE Galaxie).
  - eigengesetz#1 → bleibt Leser fehlt: die Schwere der Welt führt das Spiel (leibFall, _freiSchritt), die Probe betritt keine Welt
    mit eigenem Gesetz; der Leser wäre ein Fall in jener Welt (offen beim Namen, nicht geschnitten).
- same.physik (b593a74):
  - flug#4 → nicht gebaut — Täter stamm/koerper-frei.js _freiSchritt (kein Auftrieb).
  - fluid#2 → nicht gebaut — Täter stamm/wasser-zellen.js _tickWaterCA (kein Impuls).
  - reaktion#3 → nicht gebaut — Täter stamm/bild-himmel.js _naesseTakt (EIN Zähler der Welt).
  - verformung#2 → Umfang nicht erzeugbar — 0 Brücken; Täter stamm/koerper-fahrt.js _tuchTakt (das Tuch nur am Leib).
- same.massstab (db20c7a):
  - spanne#2 → LESER GESCHNITTEN: nah_cm = state.camera.near · 2·tan(hfov/2) (die Kamera des Bilds) gegen ≤ 1 cm — Erwartung aus der
    Akte e80f9c5d (near 0,1 m, 1 cm verlangt 3,67 mm) ≈ 2,7 cm → gemessen ROT, Täter stamm/dirigent-ankunft.js:468.
  - nahe#5 → nicht gebaut — Täter stamm/bau-vorlagen.js Tafel SI (Körnung EINE Zahl je Stoff).
- same.preis (dc91fd6):
  - zugang#2 → LESER GESCHNITTEN: dieselbe Messung wie spielgang.K4#2 (g5.js zugangFarbe in der Seite, zugangGrenzen in node, EINE Quelle,
    `module.exports.zugang`) an der echten GPU der Sitzung: ΔE min unter Deuteranopie; kosten_ms ungemessen beim Namen; sek 15 → 30.
  - eingabe#2 → nicht gebaut — Täter stamm/koerper-bewegung.js _eingabeTakt (die Pad-Kante trägt keine Uhr der Eingabe).
  - bytes#2 → bleibt Leser fehlt (Apparat): das Spiel führt die Bytes, der Mitschnitt g6.js netzMitschnitt öffnet keine Studio-Seite im
    Kalt-Boot — offen beim Namen, nicht geschnitten.
- planet.kopplung (baea652):
  - wetter-welt#4 → war gemessen (frei 100 % gegen ≤ 30 %), die Tafel las „kein Leser“ im Täter → gemessen ROT, Täter
    stamm/siedlung-bewohner.js:2331 drinnenSoll.
- Bilanz der 15: 2 Leser geschnitten · 10 Befund (6 nicht gebaut, 4 Umfang nicht erzeugbar mit Zahl, dazu 2 ohne Zahl) · 1 Klasse
  berichtigt · 2 offen (eigengesetz#1, bytes#2).
- Kopf 9: fährt wie gelistet als 6f0ce496; nebenbei auf main 92425427 gehoben (lokal e5bb356, nicht geschoben): format 0 · lint 0 ·
  check:statik GANZ 0 (592 s) · diag-planet --anker 0 · Wachstum --grund: Prüf +3636 / Spiel +1176 Atome · erlaubt 25176.
- Karte 2 gebucht 173 von 1 718 — ZWISCHENSTAND.

## 30.11. 06:40 klee-stickstoff — die unterste ungebuchte Sprosse: leben.oeko.stoffe#3 (über luecken.cjs-Regel: heute 2 → Front #3)

- Leiter leben.oeko.stoffe trägt heute 2 (Karte pm 8bbb5365) — die Front ist #3 „Kohlenstoff eines Bioms“, Richter „C-Vorrat je ha im
  Band (Tropenwald ~200 t C, Steppe ~10 t)“. #4 steht direkt darüber, #5 ist gesetzt (f9fed916), #6 kommt mit Kopf 9.
- Was fehlt #3: **Gesetz** — steht im main seit 8fa22125 (`pflanzenKohlenstoff`, Linse ort.kohlenstoff GRÜN: Af 177,0 · BS 6,0 t C/ha).
  **Station** — FEHLT: an pm 8bbb5365 sagt aus[3] noch „kein Kohlenstoff“; mein s3-Diff (gegen a633874f) wurde nie gewandet und hakt
  heute. **Fach** — Klasse Ort, Preis P (geerbt:S2), kein eigenes Bild verlangt. **Satz der Quellen** — das Soll trägt „~“ ohne
  Toleranz; der Kandidat setzt das Band IPCC 2000 / WBGU 1998 (− 25 % … Wort + 25 %) mit refQuelle.
- Gleich bei #4: Gesetz im main (`co2Saege`, ort.co2 GRÜN Nord − Süd 1,84 ppm), Station fehlt (aus[4] „keine CO₂-Säge“).
- Gebaut: `cloud-post/klee-stickstoff-station/k2-leben-s346.diff` + BEGRUENDUNG-s346.txt — #3, #4 und #6 in EINEM Kandidaten gegen
  pm 8bbb5365 (ersetzt s3/s4/s6). #3/#4 sind sofort fahrbar; #6 erst mit Kopf 9 im main.
- Ehrlich offen an #3: „Brand gibt frei, Moor speichert“ (die Tiefe) trägt das Gesetz nicht — kein Moor-C, kein Brand-Fluss; der Richter
  urteilt nur das Band. Hand-Lauf am Gerät fehlt.

## 30.11. 07:53 klee-stickstoff — Brief-Pflicht Wachstum (diag-betriebsgesetz --grund)

- Kopf 8 6e7e581b gegen 8fa22125: Wachstum --grund: Prüf +1576 / Spiel +695 Atome · erlaubt 24695 (GRÜN; deckt sich mit z834).
- Kandidat Kopf 9 (stoffe#6 f6b6285f) gegen 8fa22125: Prüf +2455 / Spiel +1567 · erlaubt 25567; allein über Kopf 8: Prüf +879 / Spiel +872 · erlaubt 24872.
- Ich bleibe im Bündel heil-14, setze nichts um; Kopf 9 nach der Landung, die Zeile dann gegen den neuen main.

## 30.11. 10:29 klee-stickstoff — Z3 geschnitten (Zwilling der NPP), im Kandidaten Kopf 9 (e7631e1f, Zweig klee-stickstoff-s6b)

- Befund an der Quelle: `K.tJahrC` trägt die Höhe schon (planet-core `planetKlimaR`: tJ = tZ − KLIMA.lapse·hPos); `tJs = K.tJahrC + lapse·hk`
  ist die Luft am MEER (für trog und o.klima, die das Ort-Gesetz im Spiel selbst kühlt). Die Rufe `pflanzenDeckung`/`pflanzenKohlenstoff`
  in ortRoh, im Atlas (biomFarbe) und im Anker lasen also schon richtig. Der Zwilling war `co2Saege`: ein eigenes Miami mit + lapse·Höhe.
- (1) gemessen, 18 Bergorte der Heimat-Saat: NPP am Ort ↔ am Meer, Median je Band 1 km 263 ↔ 478 · 2 km 184 ↔ 554 · 3 km 350 ↔ 786 g/m².
- (2) EIN Schnitt: `pflanzenNpp`/`nppWaerme` (planet-core), Kohlenstoff und Säge lesen sie an der Luft des Orts; Export `pflanzenNpp`.
- (3) Linse `ort.berg-npp` (diag-planet --anker): rechnet die Säge aus pflanzenKohlenstoff am Ort nach — alter Kern ROT (rel. 1,2e-2:
  3,293/1,454 ↔ 3,332/1,472), neu GRÜN (0); Selbsttest: 2 Mutanten (Sommer/Winter am Meer · NPP am Meer) fallen ROT.
- (4) bewegt: an 432 Orten (4 Saaten) nur `co2.saegePpm`; Heimat 3,2932 → 3,3324 ppm, sonst 4 Dezimalen gleich; ort.frage.bytes SHA
  45badbca1f77d6e5 gleich; ort.kohlenstoff unverändert 177,0 · 6,0. Leser: Station stoffe#4 (Δ 1,84 → 1,86), Satz der Reise (1 Dezimale: 3,3 bleibt).
- Nicht geschnitten, beim Namen: `trog` liest tJs (Meer) — Geomorphologie, keine NPP; offen, ob der Trog die Luft des Gipfels braucht.
- Wände am Kopf e7631e1f: format 0 · lint 0 · check:statik GANZ 0 · daten-contract GRÜN · diag-planet --anker + Selbsttest GRÜN.
- Wachstum --grund (8fa22125 → e7631e1f): Prüf +3850 / Spiel +1511 Atome · erlaubt 25511.
- Kopf 9 = stoffe#6 + Z3 in EINEM Commit auf den neuen main, sobald heil-15 landet.

## 30.11. 11:32 klee-stickstoff — Kopf 9 = 6f0ce496 auf main 6c9c5979 (Zweig klee-stickstoff-k9): stoffe#3 Bilanz · Z3 · stoffe#6

- (1) `planetOrt.kohlenstoff` trägt die BILANZ aus EINER Quelle (`pflanzenKohlenstoff` + `BODEN_C_GESETZ`): pflanzeTHa · bodenTHa · summeTHa
  · moor · abbauJe · brandFreiTHa. Boden = NPP·0,47 ÷ k; k = 0,03/a bei 10 °C, Q10 2 (Davidson & Janssens 2006), Trockenheit bis 0,3,
  Vernässung P/PET 1,5…3 (die EINE Verdunstung `planetPet`) bremst auf 0,15 — DAS MOOR SPEICHERT (Gorham 1991).
- Gemessen (5 Saaten, Gitter 2,5° × 5°, Median Boden-C / IPCC 2000 LULUCF Tafel 1, Band Faktor 2): Tropenwald 118/123 (389 Orte) ·
  boreal 235/344 (1684) · Steppe 124/236 (965) · Wüste 77/42 (780) · Moor 891/643 (88). Pflanze unverändert: Af 177,0 · BS 6,0.
- (2) DER BRAND GIBT FREI: brandFreiTHa = Pflanze · 0,75 oberirdisch · verbrennt (Gras 0,9 … Wald 0,3; van der Werf 2017);
  `kohlenstoffNachBrand(k, jahre)` — dieselbe Bilanz in der Zeit, kein zweiter Vorrat. Wald der Heimat: vorher 188 → nach dem Brand 183
  → nach 3 Verweilzeiten (50 a) 188 t C/ha (95 % zurück).
- „Moor-Hydro“ und eine Brand-Regel gibt es im Planeten NICHT (grep: kein Moor in planet-, gelaende-, phyto-core, stamm). Das Moor liest
  darum die Vernässung der EINEN Verdunstung; die Brand-Zelle des Spiels (`feld-leben` brand: Asche, naehr +0,4) liest die Bilanz noch
  nicht — offen beim Namen (Leser wäre `_brandSchritt`).
- Z3 — Befund an der Quelle, GEGEN die Lesart von Post 94: `K.tJahrC` trägt die Höhe schon (planetKlimaR: tJ = tZ − lapse·hPos);
  `tJs = K.tJahrC + lapse·hk` ist die Luft am MEER. 3261/3263 lasen richtig; auf tJs zu stellen hätte jeden Berg mit der Wärme des Meers
  bewachsen (18 Bergorte: NPP 1/2/3 km 263/184/350 ↔ Meer 478/554/786 g/m²). Der Zwilling war `co2Saege` (eigenes Miami + lapse·Höhe):
  geschnitten, `pflanzenNpp` EINE Quelle. 2466/3047 (Atlas, Anker) lesen tJahrC — richtig. `trog` liest tJs (Geomorphologie), offen.
- (3) Die Station warf an `x.regen.wald` (Seite `rodung`, #5): `regen` kam erst mit Kopf 8 in den main (e6ac79b7) — Reihenfolge, kein
  Namens-Bruch. Kandidaten: `k2-leben-s34.diff` (#3 + #4, ohne `luft`) und `k2-leben-s346.diff` (+ #6) gegen pm 5cde322e; #3 trägt
  jetzt bodenAf/bodenBS/bodenMoor im Zeugen. #6 (`luft`) erst nach Kopf 9 wanden — eine werfende Seite reißt die ganze Leiter.
- Linsen: ort.kohlenstoff.bilanz (alter Kern ROT „kohlenstoffNachBrand fehlt“; Mutanten Moor speichert nicht · Brand gibt nichts frei
  → ROT), ort.berg-npp, ort.sauerstoff. ort.frage.bytes SHA 45badbca1f77d6e5 gleich.
- Wände am Kopf: format 0 · lint 0 · check:statik GANZ 0 · daten-contract GRÜN · diag-planet --anker + Selbsttest GRÜN.
- Wachstum --grund: Prüf +3636 / Spiel +1176 Atome · erlaubt 25176.
- #4 — was fehlt: das Gesetz trägt die AMPLITUDE (co2Saege), nicht die PHASE: kein Monat des Maximums/Minimums, kein Laub-Jahr
  (`_tickSeason`/`kroneImJahr`) liest sie; die Atmung des Bodens im Jahr fehlt (Q10 aus BODEN_C_GESETZ — mit #3 jetzt da). Soll Phase:
  Mauna Loa Max Mai, Min Sept/Okt (Keeling 1960; Thoning 1989). Station: aus[4] misst nur ampNordMinusSued; Akte fehlt.

Karte 2 gebucht 172 von 1 718 · Status ZWISCHENSTAND
