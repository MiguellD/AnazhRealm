# Stand-Blatt saaten-sitzung-1 — ZWISCHENSTAND

Basis main c14ec95b995856778d3237dc3ad7c2e94dfad066 (kein Commit dazwischen an koerper-core.js, voxel-worker.js, planet-core.js, tetrapoda-core.js, stamm/siedlung-bewohner.js).

## Täter-Zahlen (vor dem Schnitt, node am Kopf c14ec95b)
- L4 `mensch.kopplung.leib#2`: das Genom ohne Epoche (die Station ruft `_rollHumanoidGenome(saat + ":" + p)`) → `_bewohnerJahre` (stamm/koerper-leib.js:89, E = {}) → `alterPyramide` (koerper-core.js:1757) wirft „ALTER: die Epoche ohne Jahr (fail-closed)“ an **200 von 200** Saaten (GTX: 197 von 200). Dazu: der Hautton ist `g.pick("skin", …)` (stamm/koerper-leib.js:47) — er liest keine Breite, r erwartet ≈ 0.
- L1 `leben.evolution.fremde-physik#1`: planet-core `planetPlan` würfelt g je Saat (planet-core.js:331) — 50 Saaten: **0,40–2,14 g_E** (3,93–21,02 m/s²); der Faden baut jeden Plan mit `PLANET_ERDE` (voxel-worker.js:1498/1502 `planetPlanVon(samen, undefined)`), die Welt setzt `state.gravity = WELT_GESETZ_ERDE.schwere` (stamm/feld-leben.js:1815). Die Station selbst (Zweig `punkte-maschine`, meisterkarte-quelle/punkte/stationen/k2-leben.js:8436 FP_AN) misst nur die geladene Saat.
- L2 `planet.kosmos.systeme#2`: das System je Stern steht schon im Gesetz (welt-licht.js:2175 `kosmosSystem`: Schneegrenze, Fels/Gas-/Eisriese, 8 Planeten der Heim-Saat) — im Bild sind sie Punkte des Sternfelds ohne `userData.skyOffset`, die Station zählt **0 Planeten** mit eigener Bahn.
- L3 `leben.oeko.netz#2`: `LEBENSRAUM_GESETZ.gattung` (tetrapoda-core.js:2072) trägt **4 Gattungen** (deer, fox, wolf, bear).

## Status
ZWISCHENSTAND · Karte 2 gebucht 174 von 1 718 · beanspruchte Sprossen: noch keine.
