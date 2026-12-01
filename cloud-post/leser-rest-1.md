# Stand-Blatt leser-rest-1 — der geeichte Bild-Leser (Leuchtdichte, Beleuchtungsstärke, Fall, Latenz aus dem Bild)

Basis main `c14ec95b995856778d3237dc3ad7c2e94dfad066` · Zweig `leser-rest-1` (WIP `leser-rest-1-wip`) · Start 1.12. 08:53 UTC

## Täter-Zahl (vor dem Schnitt, am Kopf c14ec95b)

- **Das k steht im Spiel:** die EINE Skala `EINHEIT_LX` = 16 090 (welt-licht.js:77: 1 Welt-Einheit = 16 090 lx bzw. cd/m²),
  das Szenen-Ziel hält L × k mit k = `renderer.toneMappingExposure` (stamm/bild-kosten.js:2290 `_vorBelichtung`), die Tonkurve
  ist geschlossen umkehrbar (welt-licht.js:120 `tonKurve`, Khronos PBR Neutral, am Tag `tonStufen` n = 0). Pixel → cd/m² =
  luma709(Tonkurve⁻¹(sRGB⁻¹(px))) ÷ k × 16 090.
- **Kein Leser nutzt es:** von 8 Aufnahmen des Ausgabe-Pfads in scripts/lib/licht-linsen.cjs wandelt **0** ein Pixel in cd/m²
  oder lx (`EINHEIT_LX` steht dort nur an Tafel-Rechnungen, Zeile 1021–1023, 1731). Die Tag-Achse (`tagKurve`,
  scripts/lib/licht-linsen.cjs:1121, Pixel-Schleife Zeile 1189) liest die Zeilen H/2 … H (Ego waagrecht: 0 Himmels-Pixel) und
  urteilt Stufen relativ zum Mittag, nie absolut. Die Umkehr der Tonkurve steht zweimal (`vor` Zeile 1143, `zurueck` Zeile 3655).
- **flaeche#3 — die Sache steht:** jedes Haus trägt seinen Tageslicht-Quotienten als Gesetz (fachwerk-core.js:8797 `raumLicht`,
  D = Σ Öffnung × 0,5 × Durchlass ÷ (Oberfläche × (1 − R²)) — die Lynes-Formel), der Wirt legt den Raum in den Himmel × D
  (stamm/stoff-dach.js:200, `_raumAmAuge` :249); gemessen im Bild wird E innen ÷ E außen nirgends (`_raumBlendeTakt`,
  stamm/bild-himmel.js:2398, steuert nur die Blende).
- **eigengesetz#1, hand#1:** offen in der Reihe nach himmel#1 und flaeche#3 (der Schnitt dort ist derselbe Bild-Leser: Ort im
  Bild je Bild → Fall-Beschleunigung; erstes Bild mit Wirkung am Stoff → Latenz).

## Plan (eine Zeile)

Chokepoint: EIN Photometer im Ausgabe-Pfad (`__photometer` in scripts/lib/licht-linsen.cjs, Familie der Tag-Achse) — die zwei
Umkehr-Zwillinge sterben in ihn; die Stationen himmel#1 / flaeche#3 rufen ihn (Kandidat unter `cloud-post/leser-rest-1-station/`).

## Geschnitten (WIP, 09:20 UTC)

- `photometer` (scripts/lib/licht-linsen.cjs, `window.__photometer`): Tonkurve Schritt für Schritt zurück (Weg zu Weiß, Schulter,
  Fuß hinter den Stufen n) → ÷ k × EINHEIT_LX = cd/m²; Bild-Weiß NaN. Beide Zwillinge tot (Tag-Achse `vor`, Kontakt `zurueck`).
  Täter-Zahl des Tag-Zwillings (Selbsttest, rein): Gras im Fuß +40,4 %, nachts (Stufen −2,17) Grau +10,4 %, Himmel +12,8 %, Gras +43,3 %.
- Tag-Achse: Zenit-Schuss je Uhr mit Sonne 10–60° (Median 5 × 5, Bloom aus, Kamera gehalten) + Trübung des Mediums; Urteil HIMMEL
  (Bahn, ±0,3 EV gegen Preetham/Shirley/Smits 1999 nach Karayel u. a. 1984) und EICHUNG (Wand, Karte π·L/0,18 gegen das Gesetz
  des Messers, ±0,15 EV). Selbsttest 82/82 (Mutanten: ohne ÷k → EICHUNG ROT 0,96 EV, ohne Zenit → HIMMEL blind ROT, ×2 → ROT 1,00 EV).
- Offen in der Reihe: der TLQ-Leser (flaeche#3), die Stations-Kandidaten, eigengesetz#1 / hand#1.

## Geschnitten (WIP, 10:05 UTC)

- `tageslichtQuotient` (`window.__tageslichtQuotient`): je Raum des Dach-Pools (Haus-Hülle, Erdgeschoss, höchstens 4) die
  18-%-Karte auf 0,85 m ohne Sonne (Richtlicht 0, `_raumSonneTakt(0, …)`), k gehalten → E innen = π·L/0,18 gegen E außen
  (Himmel waagrecht); Urteil `tlqUrteil` gegen ADF = D ÷ RAUM_LICHT.himmel × 0,9 (Littlefair 1988, BRE IP 15/88), Band ±30 %.
  Selbsttest 6/6 (Mutant „D allein“ −44 % → ROT, ohne Raum → TLQ blind ROT). Werkbank-Selbsttest licht 88/88.
- Stations-Kandidat `cloud-post/leser-rest-1-station/` (kandidat.diff + BEGRUENDUNG.txt): himmel S1 und flaeche S3 gemessen,
  S2 auf demselben Lauf. Wand 1: die Liste der Punkte-Maschine (Zweig punkte-maschine) genau zwei ROT gelaende.K2#1/#2 „Wand HAKEN“ (1976 Stationen).
- Cloud: WebGPU ohne Adapter (Absturz); die GL-Welt (WebGL2/swiftshader, gate:webgl-probe GRÜN) trägt die Mechanik — am Anlauf
  ohne Haus liest der TLQ-Leser beim Namen „kein Raum des Gesetzbuchs im Dach-Pool (0 Plätze)“. Am Dorf (Werkbank `umstellen --ort dorf`
  unter WebGL, 748 Takte, 8 Plätze) liest er 3 Räume in 129 s: Bild 25–27 % gegen ADF 5–7 % (+262 … +409 %) — die Probe zeigt, dass die
  Karte nicht im Bild steht (Mitten-Pixel braun 21/13/1, gleich bei w 0 / Gesetz / 1; `_raumAmAuge` null): der Fuß aus `_deckenMerk.y − 0,5`
  ist nicht der Boden des Raums. Offen beim Namen: der Boden des Raums aus dem Gesetzbuch statt der Hülle.

## Geschnitten (WIP, 10:35 UTC) — der TLQ-Leser liest den Raum

- Zwei Täter beim Namen (Probe am Dorf, Bild angesehen): `__seitenTakt` stellt die Kamera auf das Auge des Spielers zurück
  (−720,31 / 44,15 / −922,46 nach jedem Takt) — und der Fuß der Hülle (`_deckenMerk.y − 0,5`) lag 5,5 m unter dem Boden des Raums
  (Strahl: Boden 48,39, Decke 50,69). Schnitt: kein Takt im Leser, der Boden ist die erste Fläche nach oben unter der Decke, die Blende
  beim Licht des Raums bestellt (k × 0,25 ÷ Raum-Licht).
- Vorher ↔ nachher (dieselbe GL-Welt am Dorf, Mittag): 3 Räume +262 … +409 % (der Blick des Spielers, 5 376 lx) ↔ 2 Räume
  1,76 % gegen ADF 1,74 % (+1,4 %) und 7,03 % gegen 7,41 % (−5,1 %) → tlq_abw_pct 5,1, GRÜN. Selbsttest licht 88/88.
- Der Zenit der Tag-Achse in der GL-Welt (Dorf, Uhr 0,33, 273 s): Sonne 30,73°, Trübung T 2,84 — das Bild 3 354 cd/m² gegen den
  Klarhimmel 4 967 cd/m² (Preetham/Shirley/Smits 1999) → −0,57 EV, über ±0,3 EV: himmel#1 ROT beim Täter (der Himmel des Bilds ist
  dunkler als der gemessene klare Himmel gleicher Trübung). Mittag (Uhr 0,5, 756 s): Zenit 4 915 gegen 8 791 cd/m² (−0,84 EV); die EICHUNG
  bricht: die Karte im Bild 85 880 lx gegen das Gesetz des Messers 101 080 lx (−0,24 EV, Wand ±0,15). Offen mit Adresse: zuerst die Kette
  Bild ↔ Messer (`_waagrechtIrradianz`), dann die Leuchtdichte der Atmosphäre im Zenit.
- `zug.sh` (artifacts/profiband/werkzeug) steht in keinem lesbaren Zweig — `probe-tag` offen, beim Namen.

## Probe 15808f2d (GTX 1060, 12:17) — EICHUNG beim Namen, der Schnitt (WIP, 11:40 UTC)

- gate:pruefbuehne-licht GRÜN 53 s · gate:profiband GRÜN 97 s · gate:webgl-probe GRÜN 49 s · gate:tag-achse:echt ROT 151 s allein an
  der neuen Wand EICHUNG: genesis Karte 113 259 gegen den Messer 101 081 lx (+0,16 EV), wiese 112 975 gegen 100 993 lx (+0,16 EV).
- Täter: die Eichung las die Karte des ANKERS im Streifblick (2,5 m vor dem Auge, 0,6 m tiefer, 14° über ihrer Ebene) — dort trägt
  der Fresnel-Glanz den Himmel mit. GL, dieselbe Uhr 0,5: Streifblick 112 890 lx (+0,16 EV, wie die GTX) → von vorn (3 m zur Sonne,
  das Auge 0,75 m über der Karte senkrecht) 106 406 lx gegen 101 087 (+0,07 EV, im Band ±0,15; der Rest ist F0 0,04).
- Richtigstellung: die Cloud-Zahl „Eichung −0,24 EV“ (10:52) war die Zeilen-Folge der GL-Lesung (`readRenderTargetPixelsAsync` liefert
  unter WebGL die Zeilen von unten): der Pixel lag im Himmel (82/106/131, mit und ohne Karte gleich). Die Mitte 5 × 5 der neuen
  Eichung und des TLQ ist symmetrisch und trägt das nicht.
- Himmel an der GTX (Bahn, Auskunft): genesis Uhr 0,76 1 000 gegen 2 801 cd/m² (−1,49 EV), wiese Uhr 0,24 1 125 gegen 2 801 (−1,32 EV).

## Kopf 2 (12:05 UTC) — die EINE Quelle der Beleuchtungsstärke

- Die Quelle: `_waagrechtIrradianz` (stamm/bild-himmel.js; Sonne × Sinus × Sicht des Bilds + Himmel), die Belichtung des Spiels liest sie.
  In die Quelle fallen der Nachbau des Messers in der EICHUNG und der Cache-Griff `_himmelE` im E außen des TLQ
  (`grep -c "luma709(r._himmelE"` 3 → 1; der Rest ist `rref` des Kontakt-Schattens, ein Verhältnis ohne Schatten).
- EICHUNG von vorn: GTX +0,16 EV (Streifblick, genesis und wiese) ↔ GL Dorf +0,07 EV (106 401 gegen 101 080 lx, Sicht 1).
  Das Bildpaar liegt in `cloud-post/leser-rest-1-bild/` (eichung-vorher.png / eichung-nachher.png).
- TLQ aus der Quelle (GL Dorf, 74 s): haus_norwegisch #0 3,93 % gegen ADF 3,88 %, #1 2,33 % gegen 2,48 % → tlq_abw_pct 5,9, GRÜN.
- Eigene Wände: check:statik RC 0 (88/88), format ✅, lint 0 Fehler, gate:webgl-probe probeUrteil GRÜN.

## Wartezimmer (WIP, 12:22 UTC) — himmel#1 beim Täter: der Himmel des Bilds gegen seine EINE Quelle

- Halbkugel-Integral des Himmels im Bild: 5 Würfelseiten 96 × 96, Photometer je Pixel, L · cos θ · dΩ, 40 m über dem Dorf, Bloom aus.
  Gegen E Himmel der Quelle (`_waagrechtIrradianz` bei Richtlicht 0), GL-Werkbank:
  - Mittag (Sonne 55,8°): 20 963 lx gegen 20 068 lx (+0,06 EV).
  - Uhr 0,27 (Sonne 17,1°): 14 354 lx gegen 10 822 lx (+0,41 EV). Dasselbe ohne jede Geometrie (nur `himmel*` sichtbar) und ohne
    Wolke (14 631 lx): der Messer liest bei tiefer Sonne ein Viertel des gezeigten Himmels zu wenig.
- Zenit: mit Wolke ↔ ohne Wolke 6 558 ↔ 6 690 cd/m² (Mittag) und 1 724 ↔ 1 772 cd/m² (17°): die Wolke ist nicht der Täter.
- Gestalt: Dv/Lz im Bild 3,13 (Mittag) gegen Preetham T 2,84 3,37 und CIE-Klarhimmel 3,63 — die Gestalt stimmt. Das Niveau liegt
  unter Preetham: Zenit −0,39 EV (Mittag) und −1,11 EV (17°, Preetham 3 720 cd/m²). Preetham bei T 2,84 verlangt Dv 29 663 lx
  mittags; IES RP-21 (Klarhimmel, 0,8 + 15,5 · sin^0,5 α klx) misst 14 900 lx, das Bild trägt 20 963 lx.
- Offen beim Namen: (1) der Messer bei tiefer Sonne (Bestrahlungs-Tafel `__weltLicht.bestrahlung` gegen den gezeigten Himmel, +0,41 EV);
  (2) ob das Soll „gemessener Klarhimmel“ die Preetham-Anpassung bleibt — der Koordinator entscheidet, die Quellen stehen im Kopf.

## Stand

ZWISCHENSTAND · Karte 2 gebucht 175 von 1 718 · beansprucht: karte2.erleben.bild.flaeche#3 (buchbar 1; himmel#1 ROT beim Namen, eigengesetz#1 und hand#1 offen) · Station nicht gefahren (Cloud ohne WebGPU-Adapter).
