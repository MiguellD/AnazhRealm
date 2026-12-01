# Stand-Blatt zeit-sprung-1 — ZWISCHENSTAND

Basis main c14ec95b995856778d3237dc3ad7c2e94dfad066 · Start 1.12. 08:54 UTC · Karte 2 gebucht 174 von 1 718.

## Täter-Zahl (node, Kopf c14ec95b, 0,9 s)
- `fachwerk-core.js:6280 epocheImJahr` über 60 Halte (−1000 … 1950, Schritt 50 J): 5 Epochen (mittelalter, hanse, barock, gruenderzeit, moderne), daraus `exportSettlement({seed 7, nH 12, epoche})` **3 verschiedene Orte** (die Radeon las am selben Kopf 3, die GTX @31ea3847 5). Alle 20 Halte vor 1320 tragen denselben Ort des Mittelalters.
- `fachwerk-core.js:5151 TECHNIK.graph`: **14 Techniken**, keine trägt ein Jahr — das Jahr ist keine Eingabe des Technik-Gesetzes; der Stand hängt nur an (Saat, Region).
- Die Station `mensch.wirtschaft.technik` S2–S5, S7 ruft `K.nicht(n, { n: 0 })` ohne Leser (Zweig `punkte-maschine`, `meisterkarte-quelle/punkte/stationen/k2-mensch-wirtschaft.js:851`): sie kann heute nicht grün lesen, gleich was die Welt trägt — Stations-Kandidat nötig.
- `mensch.zeit.spanne` S2 (Zweig `punkte-maschine`, `k2-mensch-zeit.js:85`) reicht dem Export nur `epoche: epocheImJahr(jahr)` — das Jahr selbst erreicht den Plan nie.

## Schnitt (in Arbeit)
Das Jahr wird die Eingabe EINES Technik-Gesetzes: der Graph wächst auf ≥ 10² Techniken in ≥ 5 Pfaden, je Technik ein Einführungsjahr als Funktion von (Saat, Region) (Band: Comin & Hobijn 2009, CHAT); der Stand einer Saat im Jahr j = die Techniken mit Einführungsjahr ≤ j; der Ort des Jahrs liest diesen Stand.

## Status
ZWISCHENSTAND — kein Anspruch, keine Station gefahren.
