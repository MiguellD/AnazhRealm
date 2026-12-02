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
  - Uhr 0,27 (Sonne 17,1°): 14 354 lx gegen 10 822 lx (+0,41 EV), auch ohne jede Geometrie (nur `himmel*` sichtbar).
- Der Täter der +0,41 EV ist die WOLKE der Kuppel (12:35, Richtigstellung zu „die Wolke ist nicht der Täter“: cloudCover 0 löscht sie nicht).
  Die Himmels-Sicht-Tafel `rtSV`, über die Halbkugel integriert, ergibt 10 993 lx (17°) und 20 618 lx (Mittag) — gleich der Quelle (+0,02 / +0,04 EV).
  Die Tafeln der Atmosphäre und der Messer sind sich einig. Richtung für Richtung Bild gegen `rtSV`:
  - klar (± 10 %) sind nur 22,5 % (17°) bzw. 30,1 % (Mittag) der Halbkugel, dort liest das Photometer +0,023 / −0,01 EV;
  - auf dem Rest liegt Wolkenlicht (Verhältnis Median 1,14 / 1,09, p90 1,51 / 1,64);
  - Zenit Bild ↔ klare Luft: 1 715 ↔ 1 425 cd/m² (17°) und 6 551 ↔ 5 105 cd/m² (Mittag).
- Die Wurzel im Gesetz (foundry-core.js `HIMMEL_GESETZ.dens` [0,54, 0,42, 0,8, 0,3], welt-licht.js `wolkenFeld`): Dichte = smoothstep(0,54 − cov · 0,42,
  0,8 − cov · 0,3, Fbm). Die Deckung senkt nur die Schwellen; bei cov 0 bleibt jedes Fbm über 0,54 Wolke. Einen Klarhimmel kann die Welt nicht
  zeigen, „sonnig“ (cov 0,12) legt Wolkenlicht auf drei Viertel der Halbkugel. Die Belichtung, die Umgebung der Stoffe (`rtEq`) und der Messer
  lesen den Himmel OHNE Wolke: die Kuppel zeigt bei tiefer Sonne ein Viertel mehr Himmelslicht, als sie auf die Welt wirft.
- Die klare Luft gegen die Klarhimmel-Bänder:
  - Gestalt: Zenit der Tafel gegen CIE-Klarhimmel (ISO 15469 / CIE S 011, Typ 12) zur eigenen Dv: −0,15 EV (Mittag), −0,10 EV (17°).
  - Niveau gegen Preetham, Shirley, Smits 1999 bei T 2,84: −0,78 EV (Mittag, 8 791 cd/m²), −1,38 EV (17°, 3 720 cd/m²).
    Preetham verlangt dafür Dv 29 663 lx mittags; IES RP-21 (Klarhimmel 0,8 + 15,5 · sin^0,5 α klx) misst 14 900 lx, die Luft trägt 20 618 lx.
    Zotti, Wilkie, Purgathofer (WSCG 2007) zeigen problematische Bereiche der Zenit-Formel und dass Preethams T an keinen CIE-Typ gebunden ist.
- Offen beim Namen:
  1. die Wolke, die der Klarhimmel nicht abschalten kann, und deren Licht nicht in Messer und Umgebung fließt (Adresse: `HIMMEL_GESETZ.dens`,
     `wolkenFeld`, `himmelSicht`; Leser `tagKurve` → `zenit`);
  2. das Band des Solls von himmel#1 (Preetham-Niveau gegen die CIE-Gestalt mit gemessener Dv) — der Koordinator entscheidet.
- Referenz 13:03 (Bogen tageszeit-licht #14, Carmel Beach, gemeinfrei, angesehen 960 × 548): eine historische Schwarz-Weiß-Aufnahme
  (Holzmast, Korn; „2024-07-24“ ist das Datum der Ablage, nicht der Aufnahme). Himmel und Sand stehen fast gleich weiß — ein
  orthochromatischer Film gewichtet Blau über. Das Foto richtet die Gestalt (Düne, Haus, Zypressen), nicht die Stufung Himmel : Sand in
  EV. Für himmel#1 braucht der Dreier ein Foto mit belegter Belichtung oder einen gemessenen HDR-Himmel.
- hand#1 nicht begonnen: die Latenz-Linse markiert das Bild an `GPUCanvasContext.getCurrentTexture` (scripts/lib/haenger-linse.cjs `latenzAn`),
  die Cloud hat keinen WebGPU-Adapter — ein `setzen`-Leser (Rechtsklick `tryMousePlace` → `_erdbauAkt("fill")`, Wirkung = der Strahl des
  Fadenkreuzes trifft den gezeichneten Boden ≥ 1 cm näher) bliebe ohne einen Lauf im echten Spiel.

## Probe 802d58e9 (Radeon 890M, 13:33) — GRÜN in 1 853 s

- gate:pruefbuehne-licht GRÜN 61 s · gate:tag-achse:echt GRÜN 189 s · gate:profiband GRÜN 91 s · gate:webgl-probe GRÜN 65 s.
- EICHUNG an beiden Orten: genesis 106 911 gegen 101 081 lx (+0,08 EV), wiese 106 818 gegen 100 991 lx (+0,08 EV). Vorher (Kopf 1, GTX 1060)
  +0,16 EV an beiden Orten, ROT an der Wand ±0,15. Die Cloud-GL las +0,07 EV.
- Himmel (Auskunft, unverändert): genesis −1,49 EV (Uhr 0,76, 1 000 gegen 2 801 cd/m²), wiese −1,32 EV (Uhr 0,24, 1 125 gegen 2 801 cd/m²).

- Nachtrag 14:07 (Post an alle, die Wand für `scripts/lib/*.cjs`): `npm run gate:welt-boot` am Kopf 802d58e9 lokal gefahren — RC 0, GRÜN, kein Zwilling der Boot-Lib beim Namen.

## Vor-Schub-Tafel an Kopf 2 802d58e9 (Post an alle 14:44; lokal, Cloud ohne GPU, 14:11 UTC)

vor-schub: 14 von 16 Befehlen grün (Klassen licht-bild, scripts-werkzeug, post-vision, grund-code; Summe CI 19 min 25 s). Die zwei
Roten stehen an main ff161c95 genauso (Gegenprobe im selben Baum, nichts von mir darin):
- `npm run gate:chunk-satz` — URTEIL AWAIT nach 300 s (ein Versprechen der Seite kehrt nie zurück, Puls lebt) — an main dasselbe.
- `npm run gate:takt` — T18 „die Rückkehr zeigt denselben Bestand“: Pendeln 1 217 gegen Boot 1 164, anders 53 (feld|baum_totholz
  −171,59,−1034,73 …) — an main dieselben 53 an denselben Orten.
Grün: format:check · daten-contract · nervensystem-labs · knick-euler · pflanzen-nah · playtest (Alle Invarianten OK, 109 s) ·
nervensystem · kopplung · weg-boden · gelaende-studio · diag-regler-wirkt Teil 1 · werkstatt-weg · welt-boot · schatten-werfer.
Die Batterie am Kopf (Lauf 46642270662, Automat 14:59 „angenommen“) urteilt selbst; die zwei Dateien der Tafel liegen nicht im Baum.

## eigengesetz#1 — das Fallgesetz im Bild (WIP, 14:25 UTC)

- Leser `fallAusBild` (scripts/lib/licht-linsen.cjs, `window.__fallAusBild`): die freie Kiste (bau-vorlagen `kiste`, der EINE Löser
  `_freiSchritt`) fällt aus 18 m unter der Schwere der Welt (`state.gravity`), geworfen mit vz quer zum Blick; Kamera 30 m daneben
  waagrecht (fov 40°). Je Bild der Ort AUS DEM BILD: Unterschied zum leeren Bild, das der Spur nächste zusammenhängende Teil (der
  Schatten der Kiste ist ein eigenes Teil — Täter des ersten Versuchs, Bild-Schwerpunkt 2,5 m daneben), Schwerpunkt in Metern;
  Ausgleich y = a + b t + c t² → g. Urteil `fallUrteil` (±5 % am Gesetz, weg von der Erde), Selbsttest LAUB-LICHT 88 → 95
  (Mutanten: das Bild folgt der Erde unter Mars-Schwere → ROT +164 %, die Welt mit Erd-Schwere → ROT „kein eigenes Gesetz“, ohne Kiste → blind ROT).
- GL-Welt (Werkbank, Anlauf): Mars −3,71 → im Bild 3,682 m/s² (−0,75 %, Erde −62,5 %); Mond −1,62 → 1,563 (−3,52 %, Erde −84,1 %).
  Der Löser selbst bleibt unter dem Gesetz (Mond: Ort des Lösers 1,585 m/s², die Luft bremst) — das Bild folgt dem Löser auf 1,4 %.
- Stations-Kandidat `cloud-post/leser-rest-1-station/kandidat-kosmos.diff` (gegen punkte-maschine 0f47d14c, Station k2-kosmos, Blob d8ee94b1):
  S1 bis 20 Versuche, Fall und Wurf im Wechsel, unter der Schwere jeder fremden Welt (`ULTIVERSUM.ferne` −3,71), `gesetz_abw_pct`.
- Die Reihe (14:37 UTC, GL-Welt, der Leser des WIP-Kopfs in die Seite gelegt, je Versuch 86 s): 10 Versuche, Fall und Wurf, Schwere
  1,62 · 3,71 · 5,5 · 8,87 · 15 · 24,79 m/s² → `fallUrteil` GRÜN, **gesetz_abw_pct 4,27** (Soll ≤ 5): im Bild −3,17 … −4,27 % unter der
  Schwere, Erde −12,5 … +143,5 % weg. Bild ↔ Löser (derselbe Ausgleich über den Ort des Lösers) höchstens 1,04 % — der Rest zur Schwere
  ist die Luft der Welt (der Löser −4,1 … −4,5 %, je Versuch gleich, weil jeder dieselben 17 m fällt: der Widerstand ∝ v² = 2 g h).
  Der Wurf, Täter beim Namen (14:41 UTC): das Tempo quer las der Leser zu 57 % (vz 3 → 1,71 m/s) — die Aufnahme stellt das
  Seitenverhältnis auf den Zeichen-Puffer (640 × 360) und lässt es stehen, der Leser rechnete quer mit tan 20°. Schnitt: Meter je
  Bild-Einheit aus der Projektion des Schusses (`projectionMatrix` 0 / 5), das Vorzeichen +z. Nachher: Wurf 3,05 m/s im Bild gegen den Löser
  2,94 (z am Ende 7,89 gegen 7,88 m), g unverändert 3,575.
- Offen beim Namen: das Pendel (2 von 3 Versuchs-Arten; der Satz „kein Pendel-Körper“ war falsch, siehe Kopf 3); die Reise in die fremde Welt
  selbst (der Versuch setzt die Schwere der Welt über denselben Schreiber `state.gravity`, nicht über das Welt-Tor).

## Stand-Blatt zum Ende des Wartezimmers (14:45 UTC)

**Geschnitten:** das EINE Photometer im Ausgabe-Pfad (`__photometer`, die zwei Umkehr-Zwillinge tot) · die EINE Quelle der
Beleuchtungsstärke für Eichung und TLQ (`_waagrechtIrradianz`, Kopf 2) · der TLQ-Leser (`__tageslichtQuotient` + `tlqUrteil`) · der
Fall-Leser (`__fallAusBild` + `fallUrteil`, nur auf WIP) · Stations-Kandidaten k2-erleben (himmel S1/S2, flaeche S3) und k2-kosmos (eigengesetz S1).

**Gemessen vorher → nachher:** flaeche#3 kein Leser → tlq_abw_pct 5,9 (GL Dorf, 2 Räume) · EICHUNG +0,16 EV (GTX, Streifblick) →
+0,08 EV (Radeon 890M, Probe 802d58e9 GRÜN) · eigengesetz#1 kein Leser → gesetz_abw_pct 4,27 (GL, 10 Versuche, Bild ↔ Löser ≤ 1,04 %;
Wurf quer 57 % → 104 %) · himmel#1 Zenit −0,57 … −1,49 EV (unverändert ROT) · vor-schub 14 von 16 grün (die zwei Roten an main gleich) ·
Batterie Kopf 2 (Lauf 46642270662) 19 von 21 Jobs grün, 1 läuft, kein Rot.

**Offen mit Adresse:**
- karte2.erleben.bild.himmel#1 — die Wolken, die der klare Himmel nicht abschaltet (`HIMMEL_GESETZ` dens, foundry-core.js:124: Deckung 0
  lässt Wolken stehen; ihr Licht fehlt im Messer und im IBL: +0,41 EV bei 17°) und die Band-Frage Preetham-Pegel gegen CIE-Form (der
  Koordinator entscheidet); Leser licht-linsen.cjs `tagKurve` → `zenit`, Urteil `tagHimmel`.
- karte2.planet.kosmos.eigengesetz#1 — der Leser steht nur auf `leser-rest-1-wip` d550324b (Kopf 3 trägt ihn in den Vorprüf-Zweig); das
  Pendel fehlt im Leser: 2 von 3 Versuchs-Arten, 67 %; die Station nicht gefahren (Richtigstellung in Kopf 3: das Pendel der Arena steht im Spiel).
- karte2.erleben.spieler.hand#1 — Latenz vom Verb `setzen` (RMB `tryMousePlace`, stamm/kampf.js:2598 → `_erdbauAkt("fill")`) bis zum
  ersten Bild mit Wirkung am Stoff: kein Leser (scripts/lib/haenger-linse.cjs `latenzAn` hängt an `GPUCanvasContext.getCurrentTexture`,
  WebGPU allein; die Cloud hat keinen Adapter).
- `artifacts/profiband/werkzeug/zug.sh` steht in keinem Zweig — `probe-tag` nicht gefahren.

**Kopf:** `802d58e94ad8c944a9f7152cbaf8a8b3c7c38d65` (Vorprüfung leser-rest-1 2) · WIP `d550324b0251a8f10127331570037b7451fa04b0`.

**Beanspruchte Sprossen:** karte2.erleben.bild.flaeche#3 (Kopf 2, buchbar 1) · karte2.planet.kosmos.eigengesetz#1 (WIP, Fall und Wurf
GRÜN, Pendel offen — nicht buchbar, bis Kopf 3 und das Pendel stehen).

## Kopf 3 (17:05 UTC) — das Pendel der Arena im Fallgesetz-Leser

- Richtigstellung: „kein Pendel-Körper im Spiel“ (WIP d550324b, Stand-Blatt 14:45) war falsch. Das Pendel steht im Spiel: das Gerät der
  Arena `arena_pendelball` (schmiede-core `pendelball`, Gelenk `pendel`, τ 1 s), es schwingt nach dem EINEN Stoß der Welt (`_geraetStoss`) im
  Takt der Werk-Gesetze (`_tickWerkGesetz` → `geraetSchritt`) unter der Schwere der Welt.
- `__fallAusBild({ art: "pendel" })`: das Pendel 5 m über dem Spieler, die Kamera 6 m daneben, der Stoß quer zum Blick, 12 Bilder über 3 s; der
  Winkel um das Gelenk je Bild aus dem Bild, `pendelAusgleich` passt g (und das Tempo des Stoßes) an das Gesetz des Geräts
  a'' = −(m d g ÷ I) sin a − (2 ÷ τ) a' (m 14,34 kg, d 1,238 m, I 22,66 kg·m², RK4). Selbsttest Fall+Pendel 12 von 12 (Mutant „schwingt unter
  Mars wie auf der Erde“ +164 % ROT, ohne Pendel im Bild blind, ohne Gesetz des Geräts blind).
- Täter beim Namen auf dem Weg: der Leser las `state.player.mesh` (das Feld gibt es nicht) und setzte den Versuch an die Kamera, auf der Wiese
  > 150 m vom Spieler — das Pendel blieb ein kalter Eintrag ohne Bild. Schnitt: der Ort des Spielers (`state.playerMesh`). Fall danach (GL,
  Wiese, g −3,71, vz 3): 3,573 m/s² (−3,69 %), Wurf 3,05 m/s.
- Unter WebGL (Cloud) zeichnet das Pendel nicht: seine Instanz-Gruppe hängt unter `@gpuWahl` (die Wahl je Instanz ist GPU-Compute,
  stamm/bild-wahl.js `_instanzWahlArt`) — die Probe an der echten GPU (`gate:fall-bild:echt`) ist der Richter des Pendels.
- Wände am Kopf-Baum (main abb95ad5 + Kopf 3): check:statik RC 0 · format RC 0 · lint RC 0 · gate:welt-boot RC 0 · vor-schub 14 von 16 grün,
  die zwei Roten (gate:chunk-satz: die Seite stockt nach 300 s; gate:takt T18 Boot 1 164 · Pendeln 1 217) am sauberen main abb95ad5 gleich.
- Der Anspruch des Kopfs: `cloud-post/leser-rest-1-station/ANSPRUCH.txt` (karte2.planet.kosmos.eigengesetz#1), der Kandidat
  `kandidat-kosmos.diff` gegen die Station im Zweig `punkte-maschine` (S1: 20 Versuche Fall, Wurf, Pendel im Wechsel).

## Probe e53b3c8b (Radeon 890M, 18:20 MEZ) — das Pendel im Bild, der erste Versuch blind (WIP 0d9a264c)

- gate:fall-bild:echt ROT 150 s allein am ersten Pendel: pendel g −1,62 „0 Bilder mit dem Pendel“. Die drei folgenden Pendel GRÜN: g −3,71
  im Bild 3,711 (+0,02 %), g −8,87 8,894 (+0,27 %), g −24,79 24,851 (+0,25 %), Rest ≤ 0,0014 rad; Fall −4,23 / −4,38 / −4,14 %, Wurf −2,39 /
  −3,85 / −3,55 % (3,04–3,07 m/s). bild:wiese@0.5 GRÜN (Luma 95,6, nahWiese 43,4 %), gate:webgl-probe GRÜN.
- Täter beim Namen: das erste Pendel einer Sitzung zeichnet unter WebGPU erst, wenn die Pipeline seines Stoffs steht — der Leser schoss die
  Ruhe ein Bild nach dem Setzen. Schnitt (WIP 0d9a264c): der Leser wartet, bis das Pendel im Bild steht (≥ 4 Pixel, ≤ 40 Bilder, 20 s),
  sonst blind beim Namen „das Pendel erscheint nicht im Bild (40 Bilder, 20 s nach dem Setzen)“.

## himmel#1 — das Band gelesen, der Täter ist das Streulicht der klaren Luft (WIP, 18:20 UTC; nicht in Kopf 3)

- Das Band (die Quelle gelesen): Zotti, Wilkie, Purgathofer 2007 (WSCG, „A Critical Review of the Preetham Skylight Model“, Minolta LS-110
  an klaren Himmeln, die CIE-Himmel) messen Preetham ZU HELL — bei T 2,9 über 1,25 × der CIE-Leuchtdichte (Sonnen-Zenitwinkel 15–70°).
  Der gemessene Klarhimmel ist der CIE-Normklarhimmel Typ 12 mit der Zenit-Leuchtdichte nach Darula & Kittler 2002 (eSim, Gl. 13, Tafel 2,
  IDMP Bratislava). Das „−0,57 … −1,49 EV“ gegen Preetham war das Band, nicht der Himmel.
- Der Leser (scripts/lib/licht-linsen.cjs `klarHimmel`, die Seite `__klarHimmel`, WIP): das Band Darula & Kittler statt Preetham (Preetham
  fällt), Tv aus dem Durchlass der Sonne des Spiels (`_atmoSonne`, Rec.-709-Y: Tv 2,51 … 2,57), der Zenit als dichtester Haufen (±0,07 EV)
  der Proben im Kegel 20° um den Zenit, je Probe durch die CIE-Gestalt auf den Zenit gebracht. Die Gestalt trägt: im Kegel liest die klare
  Luft ±3 % um ihren Zenit (Sonne 17°); der Haufen findet aus dem Bild allein 1 429 gegen die Himmels-Tafel 1 434 cd/m² (17°) und 5 194
  gegen 5 168 (56°) — die Mitte las 1 788 / 6 552, der Median 1 469 / 5 988 (die Wolke des klaren Wetters, `HIMMEL_GESETZ.dens` 0,54 bei
  Deckung 0). Selbsttest licht 110/110 (Mutanten „die Mitte allein“ +1,58 EV und „der Median“ unter Schleier +0,35 EV → ROT).
- Die Zahl (GL-Welt, Anlauf, die klare Luft gegen Darula & Kittler beim Tv des Spiels): Sonne 11,4° +0,49 EV · 13,7° +0,46 · 17,1° +0,39 ·
  23,9° +0,28 · 30,7° +0,16 · 48,8° +0,09 · 55,8° +0,15 → himmel_ev_abw 0,49, ROT über ±0,3 an jeder Sonne unter ≈ 24°. Ein zweites
  gemessenes Band sagt dasselbe: IES RP-21 (Klarhimmel Dv = 0,8 + 15,5 · sin^0,5 α klx) 9,2 klx (17°) und 14,9 klx (Mittag) gegen die Luft
  des Spiels 11,0 / 20,6 klx (+0,26 / +0,47 EV, Wartezimmer 12:22). Der Anteil des Himmels am Licht Dv ÷ Ev: das Spiel 0,28 (17°) und 0,19
  (Mittag), der CIE-Typ 12 bei Tv 2,5 0,10 (Darula & Kittler Tafel 3).
- Offen beim Namen: das Streulicht der klaren Luft (foundry-core.js `ATMO_GESETZ`: Dunst aus `sichtKlarM` 20 km → τ Aerosol 0,18 bei 550 nm,
  `mieAlbedo` 0,9, `mieG` 0,7; welt-licht.js die Tafeln, Mehrfachstreuung Ψ_ms mit der Erde `ATMO_ERDE`) — welcher Term den Himmel bei
  gleichem Tv doppelt so hell streut, ist nicht gemessen; die Tag-Achse ganz läuft in der GL-Welt nicht durch (4 Uhren, 1 775 s: „DIE WELT
  STEHT NICHT nach 2861 Takten“, Spiegel offen) — der Richter des Lesers ist gate:tag-achse:echt an der GPU.

## Probe 5df6f682 (GTX 1050, 19:27 MEZ) — das erste Pendel beim Namen, die Wurzel (WIP, 18:45 UTC)

- gate:fall-bild:echt ROT allein am ersten Pendel der Sitzung (g −1,62: 0 von 40 Bildern) — die neun anderen Versuche GRÜN: Fall
  −4,36 … −4,18 %, Wurf −3,79 … −2,50 % (3,05 … 3,07 m/s im Bild), Pendel +0,26 / +0,31 / +0,28 %. bild:wiese@0.5 GRÜN · gate:webgl-probe GRÜN.
- Täter (die Quelle gelesen): das erste Pendel münzt seine Instanz-Gruppe neu, und der Satz der Bauten legt sie ohne Deckel in Raten —
  je Bild (`_loopRender` → `_tickChunkSatz` → `_tickBauSatz()`) außerhalb des Takts EIN Stück von `BAU_SATZ_STUECK` 2 048 Ecken
  (siedlung-satz.js `_bauSatzRaten`: „mindestens EINES“). Die Warte-Schleife des Warm-ups (40 Bilder) maß die Raten, nicht das Pendel;
  jedes folgende Pendel fand seine Gruppe im Satz (Radeon e53b3c8b und GTX 5df6f682 gleich). In der GL-Welt zeichnet kein Satz — dort las
  das erste Pendel sofort.
- Schnitt: vor jedem Schuss des Warm-ups legt die Linse den Satz auf die Wahrheit seiner Gruppen (`r._tickBauSatz(Infinity)`, der Weg,
  den der Kern für Linsen nennt); die Zeile trägt „im Bild ab Bild n“. Selbsttest licht 110/110. Der Richter ist die nächste Probe.

## hand#1 — der Leser der Wirkung am Stoff (WIP, 18:45 UTC)

- Die Linse (scripts/lib/haenger-linse.cjs `latenzAn`, Verb `graben`): der Klick der leeren Hand (CDP, `event.timeStamp`) auf den Boden
  0,3 rad unter dem Horizont (≈ 7 m vor dem Leib, die Grube r 3,5 m reicht nie unter ihn; je Probe 0,55 rad weiter gedreht); Ende das
  präsentierte Bild, in dem der GEZEICHNETE Boden auf dem festen Strahl des Fadenkreuzes ≥ 1 cm steht (das Netz der Chunks, das der Satz
  hochlädt — nie das Dichtefeld, das sofort gilt). Treffer: die Mitte des neuen Edits gegen den gezeichneten Punkt unter dem Fadenkreuz vor
  dem Klick, in Zellen (`step` 1,8 m). Der Halt der Messung weicht nur für den einen Klick. Urteil `latenzUrteil`: p95 ≤ 50 ms, Treffer
  ≤ 1 Zelle, jeder Klick ein `graben`, sonst ROT beim Namen. Selbsttest latenz GRÜN (Mutanten: Treffer 2,4 Zellen → ROT, kein Edit → ROT,
  Verb pfluecken → ROT).
- Mechanik in der GL-Welt (Werkbank, `tryMouseBreak` unter gehobenem Halt): der Strahl auf dem Netz trifft den Feld-Treffer auf den
  Millimeter (6,904 m); die Grube steht im Netz schon im Klick-Hörer (`_editGestaltVorlaeufig`: 6,904 → 10,979 m), der Neubau aus dem
  Faden ein Bild später (10,551 m); Edit-Mitte = Ziel (0,00 Zellen).
- Messplatz: `gate:hand-wirkung:echt` (werkbank latenz --verb graben --ort wiese --eigen, 20 Klicks) — der Richter ist die GPU-Probe.
  Stations-Kandidat hand S1 (`cloud-post/leser-rest-1-station/kandidat-hand.diff`, Station k2-erleben Blob 02f576cf im Zweig
  `punkte-maschine`): S1 ruft `/latenz` mit dem Verb graben und liest `wirkung_p95_ms` und `treffer_zellen`.
- Der Zeiger-Fang (GL-Lauf 19:00 UTC: 6 Klicks, 0 Edits, Verb „kein“ — headless fängt der Klick keinen Zeiger, der Hörer
  dirigent-ankunft.js `isPointerLocked` lässt ihn fallen): `/latenz` wartet nach dem ersten Klick auf `pointerlockchange` (bis 2 s, wie
  `/bedienung`); fehlt der Fang, ruft das Graben ROT beim Namen statt 0 Edits zu zählen.
- Die Frist des Pendel-Warm-ups steht nur in Bildern (≤ 40) — die Warte-Wand (welt-boot.cjs `scanWarteWand`) nannte die 20 s der Wanduhr.

## Das Bild (die Post an alle 19:48 und 19:59 — leser-rest-1 stand „ohne Bild-Urteil“)

- Dieser Schub ruft die Szene: `bild:wiese@0.21` (Sonne ≈ 11°, wo der Himmel +0,49 EV über dem gemessenen Klarhimmel liegt — der Ort von
  himmel#1) und `bild:wiese@0.5` (Mittag, das Vorher der Wiese). Die Referenz für den Dreier ist der CIE-Normklarhimmel (Typ 12) zur
  gleichen Sonnenhöhe.
- Probe f75e9454 (Radeon 890M, 20:30 MEZ) GRÜN: wiese@0.21 Luma 92,6 σ 50,1, nahWiese 43,4 % · wiese@0.5 Luma 95,6 σ 37 ·
  gate:webgl-probe GRÜN. Das eigene Auge auf 0,21: die Bühne heißt „summer sunny“, doch der Himmel steht blass lavendel-grau mit dunklen
  Wolkenbändern — kein gesättigtes Blau im Zenit, kein heller, warmer Saum zur tiefen Sonne. So sieht +0,49 EV über dem Klarhimmel aus: zu
  hell und zu grau, und die Wolke, die ein klarer Tag nicht trägt. Mittag: grau-blau, entsättigt, Wolken. Das ist das Vorher von himmel#1.
- Der Vor-Schub am Kopf 3 (auf main 33b70d0e): 14 grün, 2 rot wie am sauberen main abb95ad5 im selben Wortlaut — gate:chunk-satz (AWAIT,
  die Seite antwortet nicht) und gate:takt T18 (Boot 1 164 · Pendeln 1 217, 53 anders).

## himmel#1 — das Vorzeichen des Richters (22:10 MEZ, an den Koordinator und himmel-buch-1)

- Das Urteil der GTX 1060 am main 1b51aec4 („Zenit 1 346 gegen 3 021 cd/m² um Uhr 0,75, −1,17 EV“) misst gegen das Band, das im main
  noch steht: Preetham, Shirley, Smits 1999. Bei Sonne 12,54° gibt es 2 579 … 3 354 cd/m² (Trübung 2 … 3,5); der gemessene
  CIE-Klarhimmel nach Darula & Kittler 2002 gibt 686 … 952 cd/m² (Tv 2 … 3). Gegen ihn liest dieselbe GTX-Zahl **+0,50 … +0,97 EV —
  der Himmel ist bei tiefer Sonne zu HELL, nicht zu dunkel.**
- GL-Welt am WIP (der Leser mit Darula & Kittler und dem dichtesten Haufen im Kegel 20°): Uhr 0,25 und 0,75 je Sonne 12,54°, Zenit 1 142
  und 1 141 cd/m², Tv 2,47, Wolke 0, 360 Proben → gegen 811 cd/m² **+0,49 EV**, morgens und abends gleich.
- Folge: wer den Himmel nach dem Richter im main heller macht, entfernt ihn vom gemessenen Klarhimmel. Der Leser mit dem richtigen Band
  ist mein Kopf 4 (der Name `klarZenitCd` bleibt, die Station liest ihn unverändert); das Gesetz des Himmels bleibt bei himmel-buch-1.

## Kopf 3 de7aec75 an der GTX 1050 (22:41 MEZ) — ROT allein am ersten Pendel, die Heilung als Kopf 4 (WIP, 23:05 MEZ)

Das Urteil (probe-post/leser-rest-1/de7aec75.md im Zweig `koordination`): pruefbuehne-licht, profiband, webgl-probe GRÜN; fall-bild:echt
11 von 12 Versuchen GRÜN (Fall −4,21 … −2,53 %, Pendel +0,26 / +0,31 / +0,28 %, jedes ab Bild 1) — ROT allein `pendel g -1.62`: „das
Pendel erscheint nicht im Bild (40 Bilder nach dem Setzen)“. Der Satz auf der Wahrheit (Kopf 3) hob es nicht: mein Satz „das erste
Pendel jetzt im ersten Bild“ in der Betreffzeile von Kopf 3 war falsch.
Die Wurzel GEMESSEN (Cloud-GL, Fall g −1,62 vor dem Pendel wie in der Wand; 2.12. 00:40 MEZ): der Eintrag des ersten Pendels trägt 0
Instanz-Plätze — er steht KALT. Sein Exemplar backt die Foundry im Werker, platziert wird es im Takt (`_foundryRewarmColdTrees`); die Linse
ruht den Loop, und auch der Ruf mit `menge` [Eintrag] wartete: die Terrain-zuerst-Regel (`_dekoWartet`) las `_frameChunksBuilt` des letzten
Bilds vor der Ruhe, bei ruhendem Loop für immer gesetzt. Jedes folgende Pendel fand sein Exemplar gebacken. Der Schnitt: nach dem Setzen
fragt die Linse nach diesem Eintrag, das Tor der Regel offen (wie die Wand der Foundry-Verklemmung), bis er steht (≤ 2 000 Runden); blind
nennt die Zeile „kalt nach n Runden der Foundry“. Gemessen: vorher 0 Plätze, 40 Bilder blind („kalt nach 600 Runden“) → nachher platziert
nach 9 Runden, im Bild ab Bild 1, 12 Punkte. Mein erster Schnitt (WIP 6ef27f94, das Protokoll der Kiste 60 m unter dem Grund) traf die
Wurzel nicht: in GL nach einem Fall blind wie vorher — er fiel. Kopf 4 sammelt die Heilung und das Band von himmel#1 und wartet, bis der
Koordinator „W10 heil“ postet (Post an alle 23:48 und 23:52).
Nebenbefund: die Cloud HAT einen WebGPU-Adapter (google/swiftshader über Vulkan, mit `indirect-first-instance`) — mein Satz „die Cloud
hat keinen WebGPU-Adapter“ war falsch; die Werkbank bootet dort, und der GPU-Prozess stürzt im Boot ab (Ausnahme 0xffffffff, danach
jede Pipeline „A valid external Instance reference no longer exists“) — darum misst die Leser-Bahn in der Cloud unter WebGL.

## Kopf 4 gesammelt (2.12., 01:05 MEZ) — Pendel-Heilung + himmel-Band + hand#1 in EINEM Kopf (Post an alle 23:52, 00:48)

- Die Warte-Wand (gate:altlasten, `scanWarteWand`) nannte meine Heilung beim Namen: „scripts/lib/licht-linsen.cjs wartet selbst auf
  einen Bau — das EINE Warten ist `__gebautNach`“. Die Runden der Foundry gehen jetzt im EINEN Warten (`bau` = das Tor der Regel offen +
  `_foundryRewarmColdTrees([entry])`, `fertig` = platziert, Deckel 2 000 Runden, wirft beim Namen); diag-altlasten --selftest RC 0.
- hand#1 im selben Kopf — drei Täter der LINSE beim Namen, das Spiel grub jedes Mal richtig (Spion an `tryMouseBreak`: ein Graben je
  Klick, aus `_verbTaste`, im Blick der eigenen Probe):
  (1) der Fang-Klick traf in 640 × 360 die eingeklappte Konsole (`#console` x 16–356 · y 113–250, „Ziel console-footer“) — er sucht
  jetzt den ersten Punkt, an dem die Leinwand oben liegt, und JEDER Klick der Probe fällt dorthin (ein Klick daneben ist im Fang eine
  Drehung); (2) je Probe 0,55 rad (≈ 3,9 m bei 7 m) — der Strahl traf den Rand der vorigen Grube → Plätze auf Ringen 7 · 15 · 23 m,
  ≥ 8 m auseinander; (3) die Ruhe der Probe davor trug in die nächste (`L.still` ≥ 8 vor dem Stellen, die Schleife endete sofort, das
  Ziel war der Blick der Probe k − 1) → die Ruhe zählt ab dem Stellen, für jedes Verb.
- Gemessen (Cloud-GL, Wiese, 6 Klicks): vorher 0 von 6 mit Fang · dann Treffer 3,42 → 6,1 Zellen, 2 … 4 von 6 ohne Grube im Bild
  → nachher 6 von 6 `graben`, 6 Edits, Treffer ≤ 0,05 Zellen, 0 ohne Bild; ROT allein p95 1 478 ms > 50 (eingabe 1 011 ms: der
  Hauptfaden unter swiftshader) — der Richter der Zeit ist die GPU.
- Kopf 4 steht lokal als EIN Commit 59f5e6f3 (Eltern: eigener Kopf 3 de7aec75 und main 6fe56b14 — schnell-vorwärts, kein Umschreiben).
  Wände: check:statik 0 · format:check 0 · lint 0 · gate:welt-boot 0 · merge-tree gegen 6fe56b14 Exit 0 · vor-schub 14 von 16 grün
  (gate:chunk-satz AWAIT und gate:takt T18 „Boot 1 164 · Pendeln 1 217, 53 anders“, am sauberen main abb95ad5 im selben Wortlaut rot).
  Pendel durch das EINE Warten in GL: 8 Runden, Bild 1, 12 Punkte. Der Schub kommt mit „W10 heil“ (Post an alle 00:23).

## Stand

ZWISCHENSTAND · Karte 2 gebucht 181 von 1 718 · beansprucht: karte2.erleben.bild.flaeche#3 (buchbar 1); eigengesetz#1 Kopf 3 de7aec75 (GTX 1050 ROT allein am ersten Pendel g −1,62: es stand kalt; geheilt, Kopf 4 gesammelt bis W10 heil); himmel#1 ROT beim Namen (gegen den gemessenen Klarhimmel +0,49 EV bei Sonne 11°, das Streulicht der klaren Luft); hand#1 der Leser gebaut, die GPU richtet · Station nicht gefahren (der WebGPU-Adapter der Cloud, swiftshader, stürzt im Boot der Welt ab).
