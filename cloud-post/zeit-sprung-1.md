# Stand-Blatt zeit-sprung-1 — ZWISCHENSTAND

Basis main c14ec95b995856778d3237dc3ad7c2e94dfad066 · Start 1.12. 08:54 UTC · Karte 2 gebucht 174 von 1 718.

## Täter-Zahl (node, Kopf c14ec95b, 0,9 s)
- `fachwerk-core.js:6280 epocheImJahr` über 60 Halte (−1000 … 1950, Schritt 50 J): 5 Epochen (mittelalter, hanse, barock, gruenderzeit, moderne), daraus `exportSettlement({seed 7, nH 12, epoche})` **3 verschiedene Orte** (die Radeon las am selben Kopf 3, die GTX @31ea3847 5). Alle 20 Halte vor 1320 tragen denselben Ort des Mittelalters.
- `fachwerk-core.js:5151 TECHNIK.graph`: **14 Techniken**, keine trägt ein Jahr — das Jahr ist keine Eingabe des Technik-Gesetzes; der Stand hängt nur an (Saat, Region).
- Die Station `mensch.wirtschaft.technik` S2–S5, S7 ruft `K.nicht(n, { n: 0 })` ohne Leser (Zweig `punkte-maschine`, `meisterkarte-quelle/punkte/stationen/k2-mensch-wirtschaft.js:851`): sie kann heute nicht grün lesen, gleich was die Welt trägt — Stations-Kandidat nötig.
- `mensch.zeit.spanne` S2 (Zweig `punkte-maschine`, `k2-mensch-zeit.js:85`) reicht dem Export nur `epoche: epocheImJahr(jahr)` — das Jahr selbst erreicht den Plan nie.

## Schnitt (in Arbeit, WIP 2)
- `fachwerk-core.js` TECHNIK.graph: 14 → **157 Techniken in 7 Pfaden** (bau 20 · metall 20 · energie 24 · verkehr 25 · nahrung 14 · stoff 18 · wissen 36), je Technik `jahr` (die Front) und `pfad`; Sand → Chip lückenlos (quarz → reinstsilizium → schaltkreis → mikroprozessor).
- `technikStand(samen, region, vorkommen, graph, jahr)`: je Technik ihr Jahr am Ort = Front + Übernahme lognormal (Comin & Hobijn 2008: Mittel 47 J, Streuung 39 J; je Hälfte Pfad und Technik), nie vor Vorgänger + 1. Kraftwerk an 50 Saaten: Verzögerung P10/P50/P90 = 16/47/105 J.
- DORF: jeder Bau trägt den Stand SEINES Baujahrs (`standBei`), die Epoche des Orts den Stand am Jahr des Schnitts; `epocheImJahr(j, samen)` liest denselben Stand; der Akt `spawn_village` mit Jahr reicht das Jahr in den Plan (`stamm/siedlung-ort.js`).
- Gemessen: 60 Halte Same 7 → **3 → 15 Orte** (Same 11: 14, Same 42: 13); der Stand am Ort 43 Techniken (1200) → 72 (1950). gate:settlement Teil T GRÜN (25 s).
- Offen: die 45 Halte vor der Gründung des Orts (Chronik gr0 ≈ 1150–1400) tragen einen Ort — die Vorgeschichte (Lager, Dorf ohne Metall) fehlt: spanne#2 zu 25 % (15 von 60).
Das Jahr wird die Eingabe EINES Technik-Gesetzes: der Graph wächst auf ≥ 10² Techniken in ≥ 5 Pfaden, je Technik ein Einführungsjahr als Funktion von (Saat, Region) (Band: Comin & Hobijn 2009, CHAT); der Stand einer Saat im Jahr j = die Techniken mit Einführungsjahr ≤ j; der Ort des Jahrs liest diesen Stand.

## Status
ZWISCHENSTAND — kein Anspruch, keine Station gefahren.
