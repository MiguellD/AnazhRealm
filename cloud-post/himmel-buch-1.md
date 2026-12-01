# Stand-Blatt himmel-buch-1 — ZWISCHENSTAND

Basis: main abb95ad5953307d60c442740d59257d74d3b62dc (1.12., geprüft mit `git ls-remote`). Karte 2 gebucht 177 von 1 718.

## Täter-Zahlen (gemessen in node, `scripts/lib/welt-boot.cjs` fadenScope, VOR dem Schnitt)

- **sternhimmel#2** — `welt-licht.js:2309` `kosmosHimmel(kosmos("anazh-realm-seed"))`: n = 9 466 Sterne, `hell6` = 5 530 (mag ≤ 6,0),
  9 466 bis 6,5 (das Feld endet bei 6,5). Die Station liest `geometry.attributes.aMag` (k2-kosmos.js:275, Zweig `punkte-maschine`),
  `aMag` steht 0-mal in `stamm/bild-himmel.js` → sie zählt 0. Die Größenklassen liegen in `starField.userData.mags` (`stamm/bild-himmel.js:357`).
- **Band Zählkurve** — Yale Bright Star Catalogue 5. Ausgabe (Hoffleit & Warren 1991, Datei `bsc5.dat`, Harvard TDC), selbst gezählt:
  9 110 Einträge, 9 096 mit V; N(V ≤ 1) 15 · ≤ 2 50 · ≤ 3 174 · ≤ 4 518 · ≤ 5 1 630 · ≤ 6,0 5 080 · ≤ 6,5 8 404.
  **Die „~9 000“ der Sprosse ist die Zahl der Einträge bis zur Katalog-Grenze 6,5, nicht bis 6,0** (bis 6,0 sind es 5 080).
- Zählkurve des Felds gegen BSC5 an der Standard-Saat: ≤ 3 −12 % · ≤ 4 +15 % · ≤ 5 +10 % · ≤ 6 +9 % · ≤ 6,5 +13 % → größte Abweichung 15 %
  gegen Soll ≤ 10 %. Andere Saaten (andere Heim-Galaxie, gewollt): „erde“ +67 %, „abc“ ±10 %, „welt-1“ +102 %.
- **rückläufig** — `kosmosZeit(K, t)` 0…1 095 d, Länge der Planeten um die Bahn-Achse: alle 4 Gasriesen laufen rückläufig
  (Planet 4: mag −3,3, 294 von 1 095 Tagen rückläufig, 5 Wenden). Das Gesetz trägt es; ob das Feld es zeigt, misst der Kandidat.
- **gezeiten#2** — der Mond der Zeit läuft: `kosmosZeit(K, d).mond.dLaenge` 332° → 335° über 30 d (ein voller Umlauf, synodisch ≈ 29,8 d).
  Die Station ruft `mondRichtung(wi)` mit der Bühnen-Bahn (k2-planet.js:4058, Zweig `punkte-maschine`) und dreht nur `seasonPhase` →
  Spanne 0°. `GEZEIT` (`gelaende-core.js:10012`) rechnet aus den Stunden der Welt-Uhr: Springtide bei t = 0, 14,77 d, 29,53 d; der Neumond
  der Standard-Saat steht bei ≈ 2,6 d → die Springtide läuft dem Mond ≈ 2,6 d VORAUS statt 1–2 d nach (Alter der Gezeit). Zwei Uhren.
- **wolken#3** — `phyto-core.js:5385` `wetterAt` gibt ein Wort, 0 Gattungen; `stamm/bild-himmel.js:2113` `cloudCover` EINE Deckung.

## Schritte
1. Kopf 1: Stations-Kandidat sternhimmel#2 (`userData.mags`, Grenze 6,5 benannt, Zählkurve, rückläufig im Feld). — in Arbeit
2. Kopf 2: gezeiten#2 (Mond mit der Bahn der Welt, EINE Uhr: `GEZEIT` liest Mond und Sonne).
3. `wolken-core.js` + `worlds/wolken/` + Anschluss an `cloudCover`.

Status: ZWISCHENSTAND
