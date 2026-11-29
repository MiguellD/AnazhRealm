# Stand-Blatt getreide-feld (ZWISCHENSTAND)

Sprosse: karte2.mensch.nahrung.frucht#1 (Umfang „1 Kulturpflanze auf 1 Acker“, Tiefe „Bestand in Reihen“).

Täter-Zahlen (main 6a96e908):
- Bestand: `stamm/siedlung-wege.js` `_ackerHalme` + `ACKER_KOERPER.halm` — 30 Blätter je 0,3-m-Kamm × 1,5 m = 67 Halme/m² (Soll Weizen 500–750 Ähren/m²).
- Hang: am Messort dorf liegen 8 von 10 Äckern über 18 % Gefälle (Median 42 %), Register `_stlWegeBuild` ohne Hang-Maß.

Schnitt (Vorprüfung 1/2): phyto-core `ACKER_GESETZ.bestand` (350 Körner × 0,8 Feldaufgang × 2 Bestockung = 560 Halme/m², Drillreihe 0,125 m),
`hangMax` 0,18, `ackerBestand`, `ackerHangTraegt`; Wirt: `_ackerHalme` baut die Strecke aus dem Gesetz, Drillreihen über die Kämme, fern
gebündelt (1 Reihe bis 10 m, 2 bis 20 m, 4 bis 45 m — k-fach breit, EIN Pool); das Gefälle am Register (seit Vorprüfung 5 gelaende-core `ackerGefaelle`); Linse gate:koerper-kern C4/C5.

Vorprüfung 4 (auf 520bf4fa, dem Kopf 3 des Koordinators):
- Täter des Probe-ROT am e0300346 (GTX 1050, bild:acker „kein gezeichnetes Objekt“ siedlung-frucht): `_ackerKoerperTakt` und
  `_bestandBildTakt` drosselten an der Bild-Uhr `_bildZeit`, die die Bühne hält (`uhrHalten`, T 12,5 s) — nach dem Sprung vom Anlauf an
  den Acker baute der Takt nie neu. Werkbank unter gehaltener Uhr: Halm-Pool 0 → 728 Strecken sichtbar. Beide zählen jetzt an der Welt-Uhr
  `state.spielZeit`. Linse gate:altlasten (Zwillings-Wand, Muster „Takt an der Bild-Uhr“): ROT am alten Stamm an beiden Gliedern, Selbsttest.
- Die Bewohner arbeiten nur auf Äckern, die liegen: `_ackerLiegt` (EIN Urteil für Register und Tagesplan), koerper `tagesOrte(…, feldLiegt)`;
  Linse gate:koerper-kern C6 (Mutante „phantom“, ROT am alten Kern „Orte der Äcker [0, 1]“), Selbsttest 78/78.

Vorprüfung 5 (auf main 0318bc05, über Kopf 4 2b2ffd1b — Probe GRÜN radeon-890m):
- Der Plan legt den Acker: fachwerk-core `ortPlan` Schritt 5 über gelaende-core `ortCtx.ackerLiegt` (`ACKER_LAND.hangMax` 0,18,
  `ackerGefaelle`, `ackerHangTraegt` — das Maß zog aus phyto-core in den Grund). Ein liegender Acker bleibt byte-gleich, einer am
  Steilhang rückt in 4-m-Schritten bis 24 m frei von Grundriss, Platz, Weg, Zaun, Brunnen, Stand, Hof-Baum; sonst `felderGefallen`.
  Linse gate:settlement Teil AH (Mutante „Acker bleibt, wo das Layout ihn legte“ ROT beim Namen); koerper-kern C5 liest gelaende-core.
- Am Messort dorf (Werkbank, 3 000 Takte, gleich an Kopf 4 und 5): liegend 3 / 530 m² → 7 / 1 332 m²; 4 gerückt (4–26 m), 3
  gefallen (529 m²); der Acker des Messorts acker (−817/−1027, Gefälle 0,05) bleibt am Ort. Einzelne Lagen: Station-BEGRUENDUNG.

Gemessen am Messort dorf bis Kopf 4 (Plan 10 Äcker, 1 861 m²): main malt 10 / 1 861 m², der Kopf 3 / 530 m² (−72 %) — das Register legt die 7 am
Steilhang NICHT neu, es lässt sie fallen. Tris an der Pose der Station (Acker −816,5/−1027,1): main siedlung-frucht 761 × 60 = 45 660,
Kopf 727 × 424 = 308 248 (+ Kämme 4 566 → 2 262); Draw-Calls 2 → 2, kein Schatten-Pass. Die Kosten trägt der Kreis `nahM` 90 m ums Auge
und das Band 10/20/45 m, nie die Zahl der Äcker der Welt.

Für den Koordinator: Messort `acker` (spec/profiband/haushalt.json), Ego 1,7 m, Blick auf die Mitte des Ackers; die Bühne stellt Mittag
(Uhr 0,5), Sonne und Sommer (Phase 0,375 = Tag 137 nach der Frühlings-Saat: Vollreife, 0,85 m, Deckung 0,8).

Offen:
- 3 von 10 Äckern am Messort dorf fallen (kein tragender, freier Grund in 24 m) — Messname `felderGefallen`.
- Bild im Spiel aus der Wolke: der GPU-Prozess der Werkbank stürzt bei jedem Boot — die Probe fährt `bild:acker@0.5`.
- Leser „Reihen im Bildspektrum ≥ 3σ“ als Kandidat (cloud-post/getreide-feld-station/), nicht in der Station; BBCH-Station (frucht#2).
- Tris am Messort acker 308 k → 529 k (der gerückte Acker −813/−1045 steht im Kreis ums Auge) gegen das Profi-Band p95 ≤ 33 ms an der GTX 1050: ungemessen.
