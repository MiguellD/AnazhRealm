# Stand-Blatt saaten-sitzung-1 — ZWISCHENSTAND

Basis main c14ec95b995856778d3237dc3ad7c2e94dfad066 (kein Commit dazwischen an koerper-core.js, voxel-worker.js, planet-core.js, tetrapoda-core.js, stamm/siedlung-bewohner.js).

## Täter-Zahlen (vor dem Schnitt, node am Kopf c14ec95b)
- L4 `mensch.kopplung.leib#2`: das Genom ohne Epoche (die Station ruft `_rollHumanoidGenome(saat + ":" + p)`) → `_bewohnerJahre` (stamm/koerper-leib.js:89, E = {}) → `alterPyramide` (koerper-core.js:1757) wirft „ALTER: die Epoche ohne Jahr (fail-closed)“ an **200 von 200** Saaten (GTX: 197 von 200). Dazu: der Hautton ist `g.pick("skin", …)` (stamm/koerper-leib.js:47) — er liest keine Breite, r erwartet ≈ 0.
- L1 `leben.evolution.fremde-physik#1`: planet-core `planetPlan` würfelt g je Saat (planet-core.js:331) — 50 Saaten: **0,40–2,14 g_E** (3,93–21,02 m/s²); der Faden baut jeden Plan mit `PLANET_ERDE` (voxel-worker.js:1498/1502 `planetPlanVon(samen, undefined)`), die Welt setzt `state.gravity = WELT_GESETZ_ERDE.schwere` (stamm/feld-leben.js:1815). Die Station selbst (Zweig `punkte-maschine`, meisterkarte-quelle/punkte/stationen/k2-leben.js:8436 FP_AN) misst nur die geladene Saat.
- L2 `planet.kosmos.systeme#2`: das System je Stern steht schon im Gesetz (welt-licht.js:2175 `kosmosSystem`: Schneegrenze, Fels/Gas-/Eisriese, 8 Planeten der Heim-Saat) — im Bild sind sie Punkte des Sternfelds ohne `userData.skyOffset`, die Station zählt **0 Planeten** mit eigener Bahn.
- L3 `leben.oeko.netz#2`: `LEBENSRAUM_GESETZ.gattung` (tetrapoda-core.js:2072) trägt **4 Gattungen** (deer, fox, wolf, bear).

## Geschnitten (Kopf folgt)
- L4: `epochenAlter(jahr, u, rang, n, uJahr)` (koerper-core.js) — ohne genannte Epoche legt der Strom „epoche“ des Genoms das Jahr auf die Zeitachse der Tafel (1300 → 2000); `_bewohnerJahre` (stamm/koerper-leib.js) reicht ihn, wenn die Herkunft kein Feld `jahr` trägt; `jahr: undefined` bricht weiter laut.
- L4: der Hautton folgt der UV-Last der Herkunfts-Breite (`_hautTon`, `_herkunftBreite` in stamm/koerper-leib.js; Jablonski & Chaplin 2000, Relethford 1997) statt `g.pick("skin")`; ein Mensch ohne genannte Herkunft steht unter der Sonne der Welt (Anker, bis er antwortet die Bühne — derselbe Leser wie `_sonnenBahn`).
- Linse gate:mensch-zuege: die Probe der Haut (200 Herkunfts-Breiten 0–70°) und des Jahrs der Saat; Selbsttest „Haut aus der Palette gewürfelt“ → ROT an „Haut ↔ Breite“, „Genom ohne Jahr der Saat“ → ROT an „ohne Epoche warfen“. 11 s.

## Gemessen (vorher → nachher, gleiche Bedingung)
- L4 S2, node-Emulation der Station (cloud-post/saaten-sitzung-1-station/leib-s2-probe.cjs): 40 von 40 Würfe → 0 von 200; r 0,146 an der Station von heute → 0,851 mit dem Kandidaten (Soll ≥ 0,7).
- gate:mensch-zuege: Haut ↔ Breite r 0,948 · 0 Würfe ohne Epoche.

## Offen (Grund, Messname)
- L4 S2 braucht den Stations-Kandidaten (cloud-post/saaten-sitzung-1-station/, Basis Zweig `punkte-maschine` a8fa6792): die Station reicht dem Genom die Breite des Ankers nicht.
- L4 S5 (`groesseAbwCm`): die Station ruft das Genom ohne Epoche (`hoch()`), die Höhe folgt keinem Jahr. S6 (`kohaerent`): ein Panel-Maß (R11), keine Zahl des Spiels. S3/S4: kein Leser von Flachs/Wolle/Seide, kein Hafen.
- L1, L2, L3: noch nicht geschnitten.

## Status
ZWISCHENSTAND · Karte 2 gebucht 174 von 1 718 · beanspruchte Sprossen: noch keine.
