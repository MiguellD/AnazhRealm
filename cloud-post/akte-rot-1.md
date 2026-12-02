# Stand-Blatt akte-rot-1 — ZWISCHENSTAND

Basis: main 9cc72f3e55806bb06b32d0ad8a4d1929460f91f5 (V18.546.488; umgesetzt von cc9b0ed3 über 6fe56b14, je ohne Konflikt); die
Akten der GTX 1060 lasen main 33b70d0e und 1b51aec4.
Vier Köpfe, je ein glatter Commit, in der Reihenfolge des Briefkastens: spanne#2 · flaeche#1+#2 · geistspiel#2 · zugang#2.
Station-Kandidaten (Diff gegen Zweig `punkte-maschine` ad7a0c42, `git apply --check` grün) und BEGRUENDUNG in `cloud-post/akte-rot-1-station/`.

## Täter-Zahlen (Akten der GTX 1060)
1. `karte2.same.massstab.spanne#2` · ROT · kleinste Bildbreite der Welt-Kamera 27,283 cm (Soll ≤ 1) — die Nah-Ebene 0,1 m fest
   (`stamm/dirigent-ankunft.js`), Tiefe depth24plus ungekehrt.
2. `karte2.erleben.bild.flaeche#1` · ROT, keine Akte (1b51aec4) — die Tafel ohne Gras/Erde, Fels stumm, der Halbschatten ohne Richter.
3. `karte2.erleben.bild.flaeche#2` · UNGEMESSEN — S2 warf „keine Siedlung in der Welt der Sitzung“.
4. `karte2.mensch.sport.geistspiel#2` · ROT · Umfang 4 Tische (Soll ≥ 10), ρ 0,5357 (Soll ≥ 0,6) — `SPIEL_GESETZ.arten.brett.tische: 4`.
5. `karte2.same.preis.zugang#2` · UNGEMESSEN — `kosten_ms` ohne Zahl (Soll ≤ 0,1), ΔE min 15,59 erfüllt.

## Geschnitten
- Kopf 1 spanne#2: die umgekehrte Tiefe (depth32float) an der EINEN Stelle des Renderers, die Nah-Ebene ein Getter nah = fern/10⁹
  (der Setzer wirft „NAH-EBENE“), die Klasse der Roh-Tiefen-Leser umgestellt (Himmel 0, `_istWelt`, Feld-March, Panorama, TRAA,
  Kaskaden-Frustum `_kaskadenFrustum`, Karten-Sonne); die zwei Linsen, die eine Tiefen-Scheibe schnitten (Albedo-Sicht, Karte gegen
  Gestalt), schneiden sie an einem eigenen Auge. Rechnung an der Wiese: 27,283 → ≈ 0,0023 cm. Der EINE Leser der Linsen-Tiefe
  (`spiegelDaten`, scripts/lib/abnahme-urteil.cjs: Kennung, Himmel, Punkt, Spiegel) liest umgekehrt die gerade Form derselben Kamera
  (Nah-Ebene fern/Spanne.gerade, wie der Resolve) — e850f10f (Radeon) las nahWiese 0,0 % (vorher 43,4 %) bei voller Wiese im Bild:
  die Kennung `kennZaehl` zählt „ohne Teil ferner“, umgekehrt wird ferner kleiner.
- Kopf 1, der Täter der Bänder im Dorf: three r184 `viewZToPerspectiveDepth` ist NUR die gerade Form (am Vendor gelesen; sie fragt
  den Renderer nicht, `perspectiveDepthToViewZ` schon), und der Tiefen-Versatz (polygonOffset → depthBias) geht roh durch.
  Halbiert an der Radeon, je EIN `bild:dorf@0.34`: main 463f3e9c sauber · Kopf 1 bbc852ad Bänder · Kopf 1 mit Nah-Ebene ≥ 0,1 m
  20282977 Bänder — also die FORM, nicht die Spanne. Rufer: der Fern-Ring schrieb seine Fragment-Tiefe gerade und lag vor der Welt
  (`stamm/gelaende-fern.js`), der TRAA-Resolve las die Vortiefe gerade gegen die umgekehrte Projektion davor (`stamm/bild-kosten.js`
  ×2), das Wasser rückte mit +1 nach VORN statt nach hinten. Schnitt: EIN Glied `_tiefeAusSicht` (wählt die Vendor-Form nach
  `_tiefeUm`) und EIN Glied `_tiefeVersatz` (Vorzeichen der Form) in `stamm/bild-tiefe.js`; alle vier Rufer und der Feld-March
  (vorher eine eigene Formel) laufen hindurch. Linse: die Tiefen-Form-Wand in gate:altlasten nennt jeden Ruf daneben mit Datei
  und Zeile, Selbsttest 6 Fälle; der Stamm wird dort jetzt EINMAL gelesen (Quelltext-Ratsche 10 → 3).
- Kopf flaeche#1+#2: die Tafel trägt `gras` und `erde` (Welt ohne Labor, die Linse sucht die Stelle im Register des Spiels); der
  Halbschatten ist EINE Zahl: `SCHATTEN_KASKADE.sonneTan` = 2·tan(HIMMEL.sonneWinkelGrad/2), 0,533° → 0,009303 (vorher Hand-Zahl 0,00925
  neben der Scheibe 0,53°). Keine Bodenfarbe geändert — das Bild springt nicht.
- Kopf geistspiel#2: Tische = min(⌊Spielwillige/2⌋, Fläche ÷ 10 m², FIDE C.01), Schärfe = 1,6 · Übung — node 4 → 8–20 Tische, ρ 0,52–0,92.
- Kopf zugang#2: das Spiel führt die GPU-Zeit seines Ausgabe-Quads je Farbsicht-Art aus den Zeitstempeln des Renderers
  (`_ausgabeZeitHaken`/`_ausgabeZeitLesen`, `state.zugangKosten`), die Station liest sie.

## Gemessen
- Richter flaeche#1 (Kandidat der Station G3, Zweig `punkte-maschine`): Proben 11/11 — die GTX-Messung von 1b51aec4 fällt ROT „Gras keine Zeile der Tafel“, Erde am
  Gesetz 0,0741 ROT, fünf Mutanten ROT. diag-albedo-tafel SELBSTTEST 18/18. gate:koerper-kern grün (lokal). Atlas-Ratsche grün.
- Vorhersage GTX 1060 je Fläche (die Zahl kommt aus der Probe gate:albedo-tafel / der Station): Fels 0,2387 (Δ +0,039 ✅),
  Holz 0,0813 ✅, Haut 0,0580 ✅, Gras ≈ 0,20–0,26 (offen), ERDE ≈ 0,074–0,09 gegen 0,17 → ROT: das Gesetz `PORTAL_GROUND.dirt`
  0x5c4a33 ist feuchter Humus (Munsell 10YR 3/2); der Kommentar von `ACKER_KOERPER.erdeFeucht` nennt trockenen Oberboden ~0,2 — ein
  Widerspruch im Gesetz, offen benannt, nicht in diesem Kopf geschnitten. Der Schnitt liegt gerechnet bereit: `dirt` 0x886e4e
  (gleiche Farbart, linear × 2,28 → Y 0,169, trockener nackter Boden; Munsell 10YR 5/3). Er heilt beide Leser: die Erde der
  Tafel 0,074 → 0,169 (Soll 0,17 ± 0,05) und den Acker `erdeFeucht` 0,62 × 0,169 = 0,105 (sein Kommentar: frische Scholle ≈ 0,12;
  heute 0,046). Kein Golden trägt die Farbe (spec/golden/v1 ohne Palette). Er hebt die Wege im Bild um + 129 % Leuchtdichte — gegen
  die Order 21:56 „Erde darf im Bild nicht springen“; darum steht er hier zur Freigabe, nicht im Kopf.
- Vorhersage flaeche#2: dorf 13 Häuser → ≈ 4 000–9 000 m² < 10⁴ (S2 UMFANG mit Zahl statt Wurf); stadt-voll 295 Häuser →
  ≈ 4·10⁴–10⁵ m² < 10⁶ (S4 UMFANG). Dauer + 90–150 s. flaeche#1: + 60–90 s.
- flaeche#3 (Tageslicht-Quotient) hat seinen Leser in der Station (`__tageslichtQuotient`, `tlqUrteil`) und lief nie: Vorhersage
  Bild D·(1 + g), g 0,60 (GTX, Mittag) gegen Littlefair D ÷ 0,5 · 0,9 → ≈ −11 % im Band ±30 %; die Akte kommt mit dem Kopf flaeche.
- geistspiel#2 nachgefahren (node, die Station wörtlich, 12 Saaten): großer Kreis (n 140, 19–20 Tische) ρ 0,49–0,69, Mittel
  ≈ 0,59 — an stadt-voll eher ROT am ρ, der Umfang GRÜN. Die Grenze ist die Stichprobe der Station (100 Partien, ≈ 3,6 je
  Spieler; der Stärkere gewinnt ≈ 70 % der entschiedenen, wie ≈ 230 Elo Abstand): 200 Partien heben ρ auf 0,56–0,78, dann fällt
  der Schwächste in 6 von 18 Saaten unter Elo 800. Schärfe 1,2–2,5 hebt ρ nicht (über 1,6 wächst das Remis). Kein Regler gedreht.

## Bilder (`cloud-post/akte-rot-1-bild/`)
- wiese@0.5 vorher (b0ad7ca6, Radeon 890M) ↔ nachher 71b7a08d (alle vier Köpfe, GTX 1060 — das Gerät der Akte, Abnahme GRÜN):
  Gras bis an die Linse, nichts abgeschnitten, keine Bänder; nahWiese 43,4 % (≥ 15 %) — e850f10f las 0,0 % vor dem Schnitt am
  Leser der Linsen-Tiefe, main 43,4 %: der Leser liest umgekehrt wieder dieselbe Wiese. Referenzen als Adresse + Lizenz.
- dorf@0.34 (Paar übereinander: `dorf-0.34-paar.jpg`) vorher main 6fe56b14 (OMEN) ↔ nachher efeb2057 (alle vier Köpfe mit dem Tiefen-Form-Schnitt, Radeon 890M, Abnahme
  GRÜN, bauSatz 17,1 %): KEINE Bänder — mittlere |ΔLuma| gegen main 1,04, Pixel mit |Δ| > 20: 0,87 % (das Bänder-Bild bbc852ad:
  6,5 %). Der Laternen-Schatten am Fuß scharf, zur Spitze weich.
  gipfel-blick fällt (Post an alle 22:50: der Messort ist verdeckt, an jedem Kopf rot).

## Übergabe (2.12. 09:40, Ordnung 09:37)
- Letzter Kopf: d723a6700c1d15de4bd12d0c1f42d4dea38cf7a8 (Kopf 5, auf main 9cc72f3e) — GPU-Probe GTX 1060 GRÜN 5 von 5; Batterie ROT nur an W10
  und Mehrspieler-Wand (e), beide geerbt (Gegen-Lauf am main oben); darüber der Text-Kopf 368c5c29 [skip ci]. Gegen main e524140b
  merge-tree 0 mit dem Treiber `merge=register` (je Klon `npm run setup:merge`), Atlas, Quelltext-Wand und Altlasten-Selbsttest grün.
- Offen: Erde ROT am Gesetz (Schnitt `dirt` 0x886e4e wartet auf die Freigabe des Bildsprungs) · geistspiel#2 ρ ≈ 0,59 gegen 0,6
  (Grenze die Stichprobe der Station, 100 Partien) · zugang#2 ohne GPU-Zahl bis zur Station · flaeche#2 als Kandidat k2-erleben.diff.
- Nächster Schnitt: sobald W10 (haus-gang-1) und mp-folge-3 am main stehen, Kopf 6 = derselbe Baum auf dem neuen main (Konflikt nur
  `spec/stamm/modul-karte.json`, der Treiber löst ihn); danach der Erde-Schnitt, wenn freigegeben.

## Offen
- Kopf 5 d723a670: GPU-Probe GTX 1060 GRÜN (5 von 5). Zwei Rots der Batterie sind geerbt, Gegen-Lauf am main 9cc72f3e (Lauf 46808767749):
  voll 7/18 W10 „Das Haus der Welt ist begehbar“ — am main ROT mit derselben Signatur (haus_renaissance@125°, Fuß 3,28/NaN, 0 Schritte
  geklettert; Job 143213498873); voll 16/18 Mehrspieler-Wand „(e) Reload … boden VERSCHIEDEN, 12 von 100 Edit-Stellen“ — das benannte
  Rennen am main (Wurzel `_bestandGauSteht`, Heiler mp-folge-3). Der Diff fasst weder `scripts/lib/gegenstelle.cjs` noch gate:haus-welt an.
- Erde ROT am Gesetz (s. o., der Schnitt 0x886e4e wartet auf die Freigabe des Bildsprungs); Kopf zugang#2 ohne GPU-Zahl bis zur Probe; die lokale Welt läuft in diesem Container nicht (swiftshader:
  Absturz des GPU-Prozesses auch am unveränderten main 1b51aec4).

Karte 2 gebucht 183 von 1 718 · Status ZWISCHENSTAND
