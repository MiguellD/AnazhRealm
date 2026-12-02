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
- Das erste Pendel der Sitzung (Radeon e53b3c8b und GTX 1050 5df6f682): 0 von 40 Bildern mit dem Pendel, jedes folgende im ersten Bild.
  An der GTX sonst im Band: Fall −4,36 … −4,18 %, Wurf −3,79 … −2,50 % (3,05 … 3,07 m/s im Bild), Pendel +0,26 / +0,31 / +0,28 %. Die
  Wurzel: das Pendel münzt seine Instanz-Gruppe neu, und der Satz der Bauten legt sie ohne Deckel in Raten — je Bild außerhalb des Takts
  EIN Stück von `BAU_SATZ_STUECK` 2 048 Ecken (stamm/siedlung-satz.js `_bauSatzRaten`). Schnitt: vor jedem Schuss des Warm-ups legt die
  Linse den Satz auf die Wahrheit seiner Gruppen (`_tickBauSatz` mit Deckel Infinity, der Weg, den der Kern für Linsen nennt), die Frist
  nur in Bildern (≤ 40); die Zeile trägt „im Bild ab Bild n“. Der Richter ist der Probe-Ruf dieses Kopfs (`gate:fall-bild:echt`).
- Am Kopf auf main 33b70d0e (GL, Holz voll, g 3,71): Fall 3,568 m/s² (−3,82 %), Wurf 3,573 m/s² (−3,69 %, 3,06 m/s im Bild); ohne Holz-Wahl
  fährt swiftshader das Holz „kienspan“, dort zeichnet keine Kiste. Das Bild der Szene (Probe f75e9454, Radeon) GRÜN: Wiese bei Sonne
  ≈ 11° und am Mittag — bei 11° ein blass lavendel-grauer Himmel mit Wolken unter der Bühne „sunny“, das Vorher von himmel#1.
- Wände am Kopf-Baum (main 33b70d0e + Kopf 3): check:statik RC 0 · format RC 0 · lint RC 0 · gate:welt-boot RC 0 · vor-schub 14 von 16 grün,
  die zwei Roten (gate:chunk-satz: die Seite stockt nach 300 s; gate:takt T18 Boot 1 164 · Pendeln 1 217) am sauberen main abb95ad5 gleich.
- Der Anspruch des Kopfs: `cloud-post/leser-rest-1-station/ANSPRUCH.txt` (karte2.planet.kosmos.eigengesetz#1), der Kandidat
  `kandidat-kosmos.diff` gegen die Station im Zweig `punkte-maschine` (S1: 20 Versuche Fall, Wurf, Pendel im Wechsel).

## Kopf 4 (2.12., 01:30 MEZ) — die Heilung von Kopf 3 und das Band des Richters von himmel#1 (gesammelt, Post an alle 23:52)

- Das Urteil über Kopf 3 de7aec75 (GTX 1050, probe-post/leser-rest-1/de7aec75.md im Zweig `koordination`): pruefbuehne-licht, profiband,
  webgl-probe GRÜN; fall-bild:echt 11 von 12 Versuchen GRÜN (Fall −4,21 … −2,53 %, Pendel +0,26 / +0,31 / +0,28 %, jedes ab Bild 1),
  ROT allein `pendel g -1.62` — „das Pendel erscheint nicht im Bild (40 Bilder nach dem Setzen)“. Der Satz auf der Wahrheit hob es nicht;
  die Betreffzeile von Kopf 3 („das erste Pendel jetzt im ersten Bild“) war falsch.
- Die Wurzel gemessen (Cloud-GL, Fall vor dem Pendel wie in der Wand): der Eintrag des ersten Pendels trägt 0 Instanz-Plätze — er steht
  KALT. Sein Exemplar backt die Foundry im Werker, platziert wird es im Takt (`_foundryRewarmColdTrees`); die Linse ruht den Loop, und der
  Ruf auch mit `menge` [Eintrag] wartete: die Terrain-zuerst-Regel (`_dekoWartet`) las `_frameChunksBuilt` des letzten Bilds vor der Ruhe,
  bei ruhendem Loop für immer gesetzt. Jedes folgende Pendel fand sein Exemplar gebacken und stand ab Bild 1.
- Der Schnitt (`__fallAusBild`): nach dem Setzen fragt die Linse nach DIESEM Eintrag, das Tor der Regel offen (in der Ruhe baut kein
  Chunk; derselbe Griff wie die Wand der Foundry-Verklemmung), Runde um Runde mit der Nachrichten-Runde des Werkers — im EINEN Warten
  (`__gebautNach`, Deckel 2 000 Runden, wirft beim Namen; die Warte-Wand nannte meine eigene Schleife zuerst beim Namen).
  Blind nennt die Zeile jetzt den Stand: kalt nach n Runden der Foundry, sonst je Gruppe Zahl und Stand in der Arena.
- Gemessen (Cloud-GL, swiftshader, Holz voll, Wiese, Fall g −1,62 vor dem Pendel): vorher 0 Instanz-Plätze, 40 Bilder blind („kalt nach
  600 Runden“) → nachher platziert nach 8 Runden, im Bild ab Bild 1, 12 Punkte (der Fall davor 8 Punkte, kein Fehler). Der volle Lauf `licht --fall` (Umstellen + drei Versuche) braucht in GL über 20 min und lief nicht; der
  Richter des Pendels ist die echte GPU im Ruf dieses Kopfs.
- Mein erster Schnitt im WIP 6ef27f94 (das Pendel nach dem Protokoll der Kiste 60 m unter dem Grund) traf die Wurzel nicht — in GL nach
  einem Fall blind wie vorher; er fiel in diesem Kopf.
- Die Cloud HAT einen WebGPU-Adapter (google/swiftshader über Vulkan, mit `indirect-first-instance`) — „die Cloud hat keinen
  WebGPU-Adapter“ (Kopf 3) war falsch; die Werkbank bootet dort, der GPU-Prozess stürzt im Boot ab (Ausnahme 0xffffffff, danach jede
  Pipeline „A valid external Instance reference no longer exists“) — darum misst die Leser-Bahn in der Cloud unter WebGL.
- himmel#1 — das Band des Richters: der Zenit gegen den gemessenen CIE-Normklarhimmel (Typ 12, Darula & Kittler 2002) statt Preetham,
  Shirley, Smits 1999; der Zenit aus dem Kegel 20° (dichtester Haufen, eine Wolke trägt das Maß nicht) statt der 5 × 5 Pixel der Mitte;
  Tv aus dem Durchlass der Sonne des Spiels. Der Name `klarZenitCd` bleibt — die Station liest ihn unverändert. Die GTX 1060 las am main
  1b51aec4 um Uhr 0,75 1 346 gegen 3 021 cd/m² (−1,17 EV); bei Sonne 12,54° gibt Darula & Kittler 686 … 952 cd/m² — dieselbe Lesung
  steht +0,50 … +0,97 EV über dem gemessenen Klarhimmel, zu HELL. GL: Uhr 0,25 und 0,75 je 1 142 / 1 141 cd/m², Tv 2,47 → +0,49 EV.
  Die Sprosse bleibt ROT, mit dem richtigen Vorzeichen; das Gesetz des Himmels trägt himmel-buch-1.
- Die Batterie von Kopf 3 (Lauf 46742658758): voll 7/18 ROT am geerbten Rot „Das Haus der Welt ist begehbar“ (W10 Spielgang, Fuß
  5.53/NaN; die Post an alle 22:26), voll 13/18 der Würfel-Schritt K6 (die Kette fährt ihn neu).
- hand#1 im selben Kopf (Post an alle 23:52: mehrere Sprossen in EINEM Kopf) — der Leser der Wirkung am Stoff (Verb `graben`,
  scripts/lib/haenger-linse.cjs `latenzAn`, Messplatz `gate:hand-wirkung:echt`, Stations-Kandidat
  cloud-post/leser-rest-1-station/kandidat-hand.diff). Drei Täter der LINSE beim Namen, das Spiel grub jedes Mal richtig (Spion an
  `tryMouseBreak`: ein Graben je Klick, aus `_verbTaste`, im Blick der eigenen Probe): (1) der Fang-Klick traf in 640 × 360 die
  eingeklappte Konsole (`#console` x 16–356 · y 113–250) — er sucht den ersten Punkt, an dem die Leinwand oben liegt, und JEDER Klick
  der Probe fällt dorthin (ein Klick daneben ist im Fang eine Drehung); (2) je Probe 0,55 rad (≈ 3,9 m bei 7 m), der Strahl traf den
  Rand der vorigen Grube → Plätze auf Ringen 7 · 15 · 23 m, ≥ 8 m auseinander; (3) die Ruhe der Probe davor trug in die nächste
  (`L.still` ≥ 8 vor dem Stellen) → die Ruhe zählt ab dem Stellen, für jedes Verb.
- Gemessen (Cloud-GL, Wiese, 6 Klicks): vorher 0 von 6 mit Fang („Ziel console-footer“) · danach Treffer 3,42 … 6,1 Zellen, 2 … 4 von
  6 ohne Grube im Bild → nachher 6 von 6 `graben`, 6 Edits, Treffer ≤ 0,05 Zellen, 0 ohne Bild; ROT allein p95 1 478 ms > 50 (eingabe
  1 011 ms: der Hauptfaden unter swiftshader) — der Richter der Zeit ist die GPU im Ruf dieses Kopfs.
- Der Kopf wartet gesammelt, bis der Koordinator „W10 heil“ postet (Post an alle 23:48, 23:52, 00:23, 00:48).

## eigengesetz#2 (WIP, 2.12. 02:00 MEZ) — zehn Welten, drei Konstanten, gelesen aus dem Bild

- Vorher (k2-kosmos S2 im Zweig `punkte-maschine` Blob 259c5607): das Gesetz der Welt trägt EINE Zahl, die ein Spieler fühlt — die
  Schwere (`ferne` −3,71); `drei` = 0 Welten mit ≥ 3 anderen Konstanten, und kein Leser sagt eine Konstante aus dem Bild voraus.
- Geschnitten (Spiel): zwei neue Konstanten des EINEN Gesetzes (`_weltGesetz`, stamm/speicher-welten.js, Wand 10⁻⁴–10 bzw. 1–10 000 h),
  je mit EINEM Leser im Spiel — `sonne` (Bestrahlung × Erde) in der Tönung des Lichts (`_dayNightComputeTint`, stamm/bild-himmel.js:
  das gerichtete Licht und die Tafeln des Himmels tragen sie), `kalender.tagStunden` im Kalender (`_kalender`, stamm/feld-leben.js:
  der Tag der Welt in Sekunden des Spiels, die Stunde bleibt ein Vierundzwanzigstel IHRES Tags). Zehn Körper des Sonnensystems
  als Welten des Ultiversums (stamm/daten.js, NASA Planetary Fact Sheet: Schwere, Bestrahlung 1/r², siderischer Tag): Mond, Merkur,
  Venus, Io, Europa, Ganymed, Kallisto, Titan, Triton, Pluto; `ferne` trägt Mars-Sonne 0,431 und Mars-Tag 24,66 h.
  An der Erde ist jeder neue Faktor 1 — die Erde liest byte-gleich.
- Offen und benannt: DIE LUFT DER KÖRPER — jeder Körper trägt die Luft der Erde (Dunst, Wolken, Regen, Wind); ein Gesetz des Drucks
  über alle vier wäre der Schnitt (meine Probe mit `rayleighTiefe` 10⁻⁶ ließ Wolken und blauen Dunst stehen, sie fiel). Der
  rückläufige Tag der Venus und der Winkel der Sonnenscheibe (sie trägt den Winkel der Erde) ebenso.
- Geschnitten (Leser, scripts/lib/licht-linsen.cjs, Familie der Licht-Linsen): `__fallAusBild` BLIND (ohne g — die Kiste fällt unter
  der Schwere, die die Welt trägt; der Schritt verdoppelt sich, bis sie ≥ 0,5 m fällt) · `__sonneAusBild` (die 18-%-Karte 3 m zur
  Sonne, die Blende gestuft, bis zwei Schüsse auf ±2 % gleich lesen: E = π L ÷ 0,18; dann der Gang der Sonnenscheibe in °/s, das
  Auge fest auf der Sonne) · `__gesetzAusBild` (das Gesetz einer Welt, `zurueck` stellt EINE Konstante auf die Erde) · das Urteil
  `gesetzUrteil` (Spearman-Rang je Konstante, Gegenlauf |ln m′ ÷ m Erde| < |ln m′ ÷ m Welt|, Umfang) mit `gesetzSelbsttest` 8 von 8
  (Mutanten: das Bild folgt der Erde → ROT; der Gegenlauf bleibt → ROT; ohne Erde → blind ROT; neun Welten → ROT; die Schwere
  vertauscht → ROT). Werkbank `licht --gesetz`, Wand `gate:gesetz-bild:echt`, Stations-Kandidat S2 in
  cloud-post/leser-rest-1-station/kandidat-kosmos.diff (gegen k2-kosmos im Zweig `punkte-maschine` Blob 259c5607, S1 neu darauf
  gesetzt; `sek` 40 → 60, die Wand der Leiter: an der GPU unbemessen, unter swiftshader kostet eine Welt 56 … 81 s).
- Der Messfehler beim Namen auf dem Weg: die erste Lesung der Erde nach dem Boot stand +11 % (100 340 lx, danach 90 376 · 90 725 ·
  90 491) — die Blende zählt erst, wenn zwei Schüsse gleich lesen.
- Gemessen (Cloud-GL, swiftshader, Holz voll, Wiese, Uhr 0,4; die Reihe läuft — Zwischenstand nach Erde + 4 Welten, je Welt 56 … 81 s):
  ferne Schwere −3,544 gegen −3,71 (−4,5 %) · Sonne 0,434 gegen 0,431 (+0,7 %) · Tag 25,5 gegen 24,66 h (+3,5 %); Mond −1,542 gegen
  −1,62 (−4,8 %) · 0,998 gegen 1 · 738 gegen 708,7 h (+4,1 %); Merkur −3,536 gegen −3,70 · 6,70 gegen 6,67 · 4 312 gegen 4 223 h;
  Venus −8,452 gegen −8,87 · 1,914 gegen 1,91 · 2 953 gegen 2 802 h (+5,4 %). Rang je Konstante über 5 Welten: Schwere 0,900 (Merkur und
  ferne liegen 0,01 m/s² auseinander, das Bild ordnet sie um 0,008 vertauscht) · Sonne 0,975 · Tag 1,000. Die Schwere steht durchweg
  −4,4 … −4,8 % — die Luft des Lösers (eigengesetz#1: −4,2 % je 17 m Fall), die Luft der Körper ist die der Erde (oben, offen).
  Der Gegenlauf und die übrigen sechs Welten stehen aus — die amtliche Reihe (`licht --gesetz`, 23 Lesungen) läuft seit 01:52 UTC mit
  dem Leser nach der Wand.
- Die Ein-Schreiber-Wand (check:statik, Teil 2) nannte drei Täter MEINER Linse beim Namen: der Gang schrieb die Welt-Uhr selbst
  (`spielZeit +=`, `spielZeit =`) → jetzt vor über `_weltUhrNimm`, zurück über die Geburt der Messung `_weltUhrNeu`; `ferne` trug
  `tagStunden: 24.66` neben dem Kalender → jetzt schreibt der EINE Körper-Schreiber `koerper(schwere, sonne, tagStunden, mehr)` alle
  elf Welten. Dazu der Gang in Vierer-Schritten (Erde 5 · 20 · 80 s), der Gegenlauf liest je nur seine Konstante (Fall · Karte · Gang).
  Danach check:statik RC 0 · lint RC 0 · format grün.
- Zwei Täter der Messung beim Namen (02:40–02:55 UTC): (1) `licht --gesetz` stand in GL 48 min im ersten Ruf nach dem `umstellen`
  der Wiese (die Seite blieb danach auf der Erde, Uhr 0,5 — derselbe Befund wie `licht --fall` in GL, Kopf 4); in der Cloud fährt
  die Reihe dieselbe Folge über `/eval` an der Werkbank, die auf der Wiese bootet — an der GPU ist das Kommando die Wand. (2) Der
  blinde Fall der Erde las ab Bild 8 einen Fleck von 1 238 px (ein Ding, das die Welt nach dem leeren Bild ins Bild streamt) statt
  der Kiste (33 … 47 px) → `ortImBild` nimmt jetzt nur Teile im Fenster ¼ … 4 × der ersten Lesung der Kiste (Fall, Wurf, blind).
- Die Reihe (Cloud-GL, frische Werkbank 02:55 UTC, Zwischenstand Erde + 9 Welten, je 55 … 70 s): die Schwere −3,5 … −4,8 % (die Luft
  des Lösers), die Sonne −0,3 … +0,7 %, der Tag −3,4 … +1,5 %; Rang über 10 Welten Schwere 1,000 · Sonne 0,997 · Tag 1,000. Der
  Aufschlag am Grund (Erde 1,90 m, Io 0,96 m über der Parabel) fällt jetzt aus dem Ausgleich (`freierFall`, Selbsttest 9 von 9), der
  blinde Fall bricht 3 m über dem Fuß ab.
- DIE REIHE GANZ (Cloud-GL, 02:55–03:15 UTC, 24 Lesungen, `gesetzUrteil`): **GRÜN** — ursache_rang 0,998 (Rang über 12 Welten mit der
  Erde: Schwere 1,000 · Sonne 0,998 · Tag 1,000), gegenlauf_pct 100 (10 von 10 weg: Schwere zurück → der Fall liest die Erde, ln-Abstand
  0,000 gegen 0,109 … 2,536 zur Welt; Sonne zurück → die Karte liest die Erde, 0,001 gegen 3,29 … 7,33; Tag zurück → der Gang liest die
  Erde, 0,000 … 0,005 gegen 1,28 … 5,17; der Mond fällt als Gegenlauf der Sonne aus, er trägt die Sonne der Erde), umfang 10, die
  größte Abweichung 4,9 % (Pluto Schwere). Je Welt (aus dem Bild gegen das Gesetz): ferne −4,5 / +0,9 / +1,0 % · Mond −4,8 / −0,1 / +1,0 ·
  Merkur −4,4 / +0,6 / +0,5 · Venus −4,7 / +0,4 / +0,9 · Io −3,9 / +0,4 / −3,7 · Europa −3,9 / +0,4 / +1,0 · Ganymed −4,0 / +0,4 / −3,7 ·
  Kallisto −3,5 / +0,4 / +1,1 · Titan −3,7 / +0,4 / +0,5 · Triton −4,2 / +0,8 / +4,8 · Pluto −4,9 / +0,4 / +3,8 % (Schwere / Sonne / Tag).
  Die Messungen: cloud-post/leser-rest-1-bild/gesetz-mess.jsonl. Der Richter ist die Station (Kandidat S2) und der Probe-Ruf
  `gate:gesetz-bild:echt` an der GPU.
- Das Bild (cloud-post/leser-rest-1-bild/welten-erde-merkur-pluto.jpg, Cloud-GL, Wiese, Uhr 0,4, dieselbe Pose): Erde · Merkur · Pluto.
  Mein Auge: Merkur blasser, der Himmel weißer (die Belichtung nimmt das Sechs-ein-Halbfache wie ein Auge), Pluto in Dämmerung —
  65 lx am Mittag, die „Pluto-Zeit“ der Erde kurz nach Sonnenuntergang. Über dem Spieler liegt in allen drei Bildern eine dunkle Platte,
  die kein Strahl der Szene trifft (Raycast 0,05 … 0,35 über der Mitte: der Himmel) — ein Befund der GL-Welt, nicht dieses Schnitts
  (sie steht im Erde-Bild gleich); das Bild-Buch sah die Wiese an der GPU ohne sie.
- Das Paar (Brief 06:47): cloud-post/leser-rest-1-bild/vorher-9cc72f3e.jpg ↔ welten-erde-merkur-pluto.jpg — je eine frische
  Werkbank (Cloud-GL, Wiese, Uhr 0,4, Blick 0,12 / 3,14, Erde · Merkur · Pluto in dieser Folge), main 9cc72f3e gegen diesen Kopf; main
  bekommt dasselbe Gesetz als Objekt, sein `_weltGesetz` liest nur die Schwere. Grauwert Himmel / Boden (0…255): Erde 148,6 / 77,9 ↔
  148,6 / 77,9 (mittlere Abweichung 0,02 — byte-nah gleich) · Merkur 149,4 / 77,9 ↔ 176,7 / 106,1 · Pluto 150,0 / 77,9 ↔ 45,3 / 19,5.
  Vorher standen alle drei im Licht der Erde; nachher blendet Merkur, und Pluto liegt in Dämmerung. Das erste Nachher-Bild (03:23)
  stand an einer Werkbank nach 24 Messungen und fiel gegen dieses gleiche Paar.
- Die GPU (radeon-890m, Probe von Kopf 4 a8fb4298, Lauf 46818914101): eigengesetz#2 GRÜN (`gate:gesetz-bild:echt` 235 s, EIGENGESETZ
  GRUEN, Gegenlauf 9 von 9 sichtbaren Zeilen weg, ln zur Erde ≤ 0,018 gegen ≥ 0,133 zur Welt) · eigengesetz#1 GRÜN (`gate:fall-bild:echt`
  158 s, Pendel +0,02 / +0,27 / +0,25 %, im Bild ab Bild 1) · `gate:pruefbuehne-licht` GRÜN 115 s · hand#1 ROT (`gate:hand-wirkung:echt`
  121 s): p95 207,3 ms > 50, Täter `kette` 112,6 ms im Median (Klick → der erste gezeichnete Millimeter der Grube, 3 Takte — der Umbau
  des Chunks im Werker), 2 von 20 Proben ohne Bewegung, 1 Probe `abbau` statt `graben` (der Strahl traf ein Werk), Treffer ≤ 0,2 Zellen.
  Das Rot ist meins (das Tor steht nur in diesem Zweig); es bleibt als Messplatz stehen, hand#1 offen beim Namen.

## Kopf 6 (2.12., 09:10 MEZ) — die Wassermühle liest ihren Strom an EINER Rad-Lage, und sie steht (Brief 07:51)

- Das Urteil über Kopf 5 4bdbacde: GPU-Probe radeon-890m GRÜN in 2 131 s (`gate:fall-bild:echt`, `gate:gesetz-bild:echt`,
  `gate:tag-achse:echt`, `gate:pruefbuehne-licht`, webgl-probe) · Batterie voll 16/18 ROT allein an der Mehrspieler-Wand — geerbt, nicht
  aus diesem Diff: dieselbe Zeile steht an vier Köpfen von main (Post an alle 08:00), ihr heilender Kopf mp-folge-3 geht nach main.
- Der Zwilling beim Namen (Brief 07:51): die Ufer-Suche las den Strom 6 m vor dem Platz (stamm/siedlung-ort.js `_hydroRiverAt(p.x + 6 * ux,
  …)`), das Rad steht 4,3 m davor (`radX` 4,3, fachwerk-core.js `muehleForm` Literal 4,3) — zwei Maße für EIN Rad.
- Geschnitten: EINE Rad-Lage im Mühlen-Gesetz (`MUEHLE_GESETZ.wasser.radLageM` 4,3, fachwerk-core.js), gelesen an allen drei Stellen
  (das Rad, die Welle und das Gerinne der Form · die Ufer-Suche · der Ort des Rads beim Setzen). Die Ufer-Suche fragt jetzt im Lauf
  die Wand (`frei("muehle_wasser", p, ry)`): bis heute nahm sie den ersten Platz mit Rad im Strom und fragte die Wand erst danach —
  fiel er, trug der Ort keine Wassermühle, der nächste Platz am Lauf blieb ungefragt.
- Der zweite Täter, der erst nach dem ersten Schnitt sichtbar wurde: JEDE Wassermühle der Welt stürzte. Die Statik der Welt (stamm/bau-buch.js
  `_supportPolygon`, `_loadPath`) nahm den Grund als min(boden, tiefstes Teil) — das Rad im Bett des Laufs (Unterkante −1,5 m) wurde
  die ganze Standfläche, der Schwerpunkt über dem Mühlhaus lag außerhalb: „kippt“ → `_werkSturzSchritt` → das Werk fällt. Schnitt: EINE
  Regel für beide Leser, `_kontaktGrund` — am gesetzten Werk ist es `boden`; was ihn berührt oder unter ihn reicht, steht im Grund.
- Gemessen (Cloud-GL, dieselben vier Orte N 0 · 40 · 80 · 120, je 200 Takte nach dem Setzen, `$S/t/muehle-ort.js`): vorher (main 9cc72f3e)
  4 Wassermühlen gesetzt, Rad im Strom 0 von 4, stehend 0 von 4 (alle vier gestürzt) → nachher 3 gesetzt, Rad im Strom 3 von 3, stehend
  3 von 3; Ort 120 trägt keine — dort steht kein Platz am Lauf, an dem das Mühlhaus auf dem Land steht (vorher setzte er eine Mühle, deren
  Rad auf dem Land lag). Die Ufer-Plätze mit Rad auf dem Land: 41,5 % → 0 %. Das Urteil der Statik über `muehle_wasser`: „kippt“ → „steht“
  (Rand 0,994 m; Wind 0,424, Turm 0,324 unverändert).
- Die Linsen (vorher ROT am Täter): `gate:koerper-kern` Teil M — M6 die Rad-Lage an einem zweiten Maß (eine Zahl statt `radLageM` an
  `_hydroRiverAt` oder am `radX`), M7 die Ufer-Suche fragt die Wand nicht; Selbsttest 85 von 85 (Mutanten `zweiMasse`, `uferOhneWand`).
  `gate:knick-euler` STAND — die drei Mühlen des Gesetzes stehen am Grund der Statik der Welt (Schwerpunkt über der Standfläche, nichts
  schwebend); gegen die Statik von main ROT „STAND muehle_wasser steht nicht am Grund: kippt“, Mutant `tiefstesTraegt` ROT.
- Das Bild (cloud-post/leser-rest-1-bild/muehle-referenz-vorher-nachher.jpg, Cloud-GL, Ort 0, dieselbe Pose am Ufer): das Referenzfoto
  (Walk Mill, unterschlächtiges Wasserrad, David Dixon, geograph.org.uk/p/3980028, CC BY-SA 2.0) ↔ vorher ↔ nachher. Mein Auge: vorher
  ein leeres Ufer — die Mühle ist gestürzt; nachher steht das Mühlhaus am Lauf, das Schaufelrad an seiner Giebelwand reicht zum Strom
  wie beim Vorbild (das Rad dicht an der Wand des Hauses, unten im Gerinne). Offen im Bild: die Wand des Hauses ist eine glatte graue
  Fläche, das Vorbild trägt Mauerwerk — das ist der Stoff der Mühle im Gesetzbuch, nicht dieser Schnitt.
- Der Richter: `diag-settlement` und `gate:kreatur-leben` (je Siedlung) · die Probe des Briefs „je Wassermühle eines Orts
  `_hydroRiverAt` an der Rad-Lage = wahr“ → 3 von 3.

## Übergabe (Ordnung 09:37, vor dem Konto-Wechsel)

- **Letzter Kopf:** `leser-rest-1` 4bdbacded8960fd52efa71c103b49f9a5a760794 (Vorprüfung 5 auf main 9cc72f3e: GPU-Probe radeon GRÜN 2 131 s ·
  Batterie voll 16/18 ROT allein an der geerbten Mehrspieler-Wand). Kopf 6 liegt ganz im WIP (`leser-rest-1-wip`, der Code der Entwurf
  auf 4bdbacde: fachwerk-core.js · stamm/siedlung-ort.js · stamm/bau-buch.js · spec/stamm/modul-karte.json · scripts/diag-koerper-kern.cjs ·
  scripts/diag-knick-euler.cjs); die Sonden und Reihen der Mühle in cloud-post/leser-rest-1-bild/muehle-probe/ (`muehle-reihe.sh` an einer
  Werkbank, `REIHE="0 40 80 120"`). Wände am Kopf 6: check:statik · format · lint · welt-boot · merge-tree grün, gate:koerper-kern 85/85,
  gate:knick-euler GRÜN, gate:fachwerk-contract GRÜN, R6 eigen 20 von 22 grün (u. a. gate:kreatur-leben 41 s, gate:settlement 897 s, diag-persistence 1 530 s); die zwei Roten:
  `diag-studio-begehen.cjs --selftest` fiel allein an der Klasse meines Läufers (CI_KLASSE cpu — der Schritt steht in check.yml auf der
  Karte), mit `CI_KLASSE=gpu` GRÜN; und das geerbte W10 unten. vor-schub: 14 Befehle grün von 16 — die zwei Roten am sauberen main im
  selben Wortlaut (gate:chunk-satz: die Seite stockt nach 300 s, ein Versprechen kehrt nie zurück; gate:takt T18 Boot 1 164 · Pendeln
  1 217), gate:werk-im-wasser GRÜN 198 s. Auf dem neuen main ea518a25 (W10 gelandet): merge-tree ohne Konflikt; am vereinten Baum
  gate:knick-euler GRÜN und die Gezeit (`diag-worker-dichte --gezeit --selftest`, main liest jetzt `_kalender().tagStunden`) GRÜN 89 s,
  gate:koerper-kern GRÜN 100 s, W10 (`diag-haus-welt --selftest --teil=1/2`) GRÜN 694 s — das geerbte Rot ist mit W10 gefallen.
  Befund am main: `gate:koerper-stand` ROT am vereinten Baum UND am sauberen main ea518a25 im selben Wortlaut — „K7 Aufbau: 409 Büschel
  neben dem Rand-Streifen (Soll ≥ 1000)“, „K7 Aufbau: 42 Pflanzen … (Soll ≥ 500)“, „K8 streu wiese: p95 3.3 cm (Soll ≤ 3)“, die Selbsttests
  „wiese“ und „ring“ blind; kein Rot dieses Kopfs (der Kopf berührt weder Wiese noch Streu).
  Geerbt beim Namen: `diag-haus-welt.cjs --selftest --teil=1/2` ROT (2) an W10 — „Anti-Clip-Hub: haus_renaissance lauf 1: Fuß 2.92 → 3.46 m“
  und „Spielgang: haus_renaissance@125° … 0 Schritte geklettert“; der Gegenlauf am sauberen main 9cc72f3e ROT (2) im selben Wortlaut
  (dieselben Füße, 1 455 s) — die Wand, die haus-gang-1 Kopf 2 heilt; die Selbsttests der Linse (20 Mutanten) feuern an beiden.
- **Offen:** himmel#1 ROT (+0,49 EV zu hell gegen den CIE-Klarhimmel bei Sonne 12°, Täter die Wolken bei Deckung 0, `HIMMEL_GESETZ` dens) ·
  hand#1 ROT an der GPU (p95 207,3 ms > 50, Täter `kette` 112,6 ms: der Umbau des Chunks im Werker, 3 Takte) · eigengesetz#1 und #2 an der
  GPU GRÜN, die Station nicht gefahren · die Luft der Körper (jeder Körper trägt die Luft der Erde) · die Wand der Mühle (glatt statt Mauerwerk).
- **Nächster Schnitt:** Kopf 6 als `Vorprüfung leser-rest-1 6` schieben, sobald W10 (haus-gang-1 Kopf 2) und mp-folge-3 Kopf 5 am main
  stehen (Ordnung 09:37 (2)) — vorher R6 eigen ganz, vor-schub, merge-tree auf dem neuen main; danach hand#1 am Täter `kette`.

## WIP auf main ea518a25 (Post an alle 12:21)

- **Geschnitten:** Kopf 6 (EINE Rad-Lage im Mühlen-Gesetz · die Ufer-Suche fragt die Wand · `_kontaktGrund`) gehoben auf main
  ea518a25, ohne Konflikt (die Mühlen-Dateien und beide Linsen sind am vereinten Baum byte-gleich mit dem Kopf).
- **Gemessen:** Wassermühlen stehend 0 von 4 → 3 von 3, Rad im Strom 0 von 4 → 3 von 3; am vereinten Baum gate:haus-welt Teil 1/2 GRÜN
  694 s (W10 heil), Teil 2/2 lief beim Konto-Wechsel (am Kopf 6 auf 9cc72f3e GRÜN 1 672 s); koerper-kern · knick-euler · Gezeit GRÜN; gate:koerper-stand ROT am sauberen main gleich.
- **Offen:** kein Vorprüf-Kopf bis „Mehrspieler heil“; hand#1 ROT (`kette`); himmel#1 ROT. Für himmel-buch-1 (Post 12:21 „S1 Leser
  fehlt“): der Leser der Himmels-Leuchtdichte in cd/m² steht am main — scripts/lib/licht-linsen.cjs `tagHimmel` (Zeile 1754) gegen
  `klarZenitCd` (1313), gerufen im Urteil der Tages-Kurve (Zeile 1840, die Zeilen mit `himmel`); das Band gegen den gemessenen
  CIE-Normklarhimmel (Darula & Kittler 2002, Kegel 20°) trägt Kopf 5 dieser Bahn (`KLAR.zenitCd`), noch nicht am main. Ein zweiter
  Leser wäre ein Zwilling.

## Stand

ZWISCHENSTAND · Karte 2 gebucht 181 von 1 718 · Kopf 6 (die EINE Rad-Lage, die Ufer-Suche fragt die Wand, die Wassermühle steht: 0 → 3 von 3) gesammelt auf Kopf 5 · Kopf 4 gesammelt mit eigengesetz#2 steht lokal, alle Wände grün (statik · format · lint · welt-boot · merge-tree; vor-schub 14 von 16, die zwei roten am sauberen main im selben Wortlaut) — der Schub wartet auf „W10 heil“ · eigengesetz#2 gesammelt im WIP (Cloud-GL GRÜN: Rang 0,998, Gegenlauf 100 %, 10 Welten; Richter die Station an der GPU) · beansprucht: karte2.planet.kosmos.eigengesetz#1 (Kopf 4 gesammelt: das erste Pendel stand kalt, die Foundry platziert es jetzt in der Ruhe der Linse; die GPU richtet im Ruf des Kopfs, wenn W10 heil ist); karte2.erleben.bild.flaeche#3 (buchbar 1); himmel#1 ROT beim Namen (+0,49 EV zu hell gegen den CIE-Klarhimmel bei Sonne 12°) — das Band im selben Kopf; hand#1 der Leser im selben Kopf (GL: Treffer ≤ 0,05 Zellen, die Zeit richtet die GPU) · Station nicht gefahren (der WebGPU-Adapter der Cloud, swiftshader, stürzt im Boot der Welt ab).
