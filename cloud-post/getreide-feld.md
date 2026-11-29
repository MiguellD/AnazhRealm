# Stand-Blatt getreide-feld (ZWISCHENSTAND)

Sprosse: karte2.mensch.nahrung.frucht#1 (Umfang „1 Kulturpflanze auf 1 Acker“, Tiefe „Bestand in Reihen“).

Täter-Zahlen (main 6a96e908):
- Bestand: `stamm/siedlung-wege.js` `_ackerHalme` + `ACKER_KOERPER.halm` — 30 Blätter je 0,3-m-Kamm × 1,5 m = 67 Halme/m² (Soll Weizen 500–750 Ähren/m²).
- Hang: am Messort dorf liegen 8 von 10 Äckern über 18 % Gefälle (Median 42 %), Register `_stlWegeBuild` ohne Hang-Maß.

Schnitt (Vorprüfung 1): phyto-core `ACKER_GESETZ.bestand` (350 Körner × 0,8 Feldaufgang × 2 Bestockung = 560 Halme/m², Drillreihe 0,125 m),
`hangMax` 0,18, `ackerBestand`, `ackerHangTraegt`; Wirt: `_ackerHalme` baut die Strecke aus dem Gesetz (53 Pflanzen × 2 Halme + 2 Blätter
je 1,5 m Reihe), Drillreihen über die Kämme, fern gebündelt (1 Reihe bis 10 m, 2 bis 20 m, 4 bis 45 m — k-fach breit, EIN Pool);
`_ackerGefaelle` am Register; Linse gate:koerper-kern C4/C5 (ROT am alten Kern, Selbsttest 77/77).

Gemessen (Pose der Station, Acker −816,5/−1027,1, Hang 5 %): 71 Drillreihen, 852 Halm-Strecken, 90 312 Halme gezeichnet; am Messort dorf
stehen 3 von 10 Äckern (Hang 0,037 · 0,166 · 0,05), 7 fallen am Hang-Maß. gate:settlement grün (Erlebnis-Hebel: Äcker stehen).

Messort `acker` (spec/profiband/haushalt.json): Pose der Station S1, Ego 1,7 m, Blick auf die Mitte; Stand reif (Tag 137 nach Saat).

Vorprüfung 1 ad4732d6: Probe ROT nur an bild:acker („kein imBild“) — Vorprüfung 2 trägt imBild siedlung-frucht ≥ 15 % und das
Band h 70–130° (Fotos: reif 90°, grün 108–109°). Kandidat des Lesers „Reihen im Bildspektrum“: cloud-post/getreide-feld-station/.

Offen: Bild im Spiel (Wolke: der GPU-Prozess der Werkbank stürzt bei jedem Boot — die Radeon fährt `bild:acker@0.5`);
Leser „Reihen im Bildspektrum ≥ 3σ“ als Kandidat, nicht in der Station; BBCH-Station (frucht#2); fern > 45 m nur Kämme (flur#1/frucht#1).
