# Stand-Blatt zeit-sprung-1 — ZWISCHENSTAND

Basis main c14ec95b995856778d3237dc3ad7c2e94dfad066 · Start 1.12. 08:54 UTC · Karte 2 gebucht 174 von 1 718 (diese Bahn bucht 0, bis eine Station am Gerät grün liest).

## Täter-Zahl (node, Kopf c14ec95b, 0,9 s)
- `fachwerk-core.js:6280 epocheImJahr` über 60 Halte (−1000 … 1950, Schritt 50 J): 5 Epochen (mittelalter, hanse, barock, gruenderzeit, moderne), daraus `exportSettlement({seed 7, nH 12, epoche})` **3 verschiedene Orte** (die Radeon las am selben Kopf 3, die GTX @31ea3847 5). Alle 20 Halte vor 1320 tragen denselben Ort des Mittelalters.
- `fachwerk-core.js:5151 TECHNIK.graph`: **14 Techniken**, keine trägt ein Jahr — das Jahr ist keine Eingabe des Technik-Gesetzes; der Stand hängt nur an (Saat, Region).
- Die Station `mensch.wirtschaft.technik` S2–S5, S7 ruft `K.nicht(n, { n: 0 })` ohne Leser (Zweig `punkte-maschine`, `meisterkarte-quelle/punkte/stationen/k2-mensch-wirtschaft.js:851`): sie kann heute nicht grün lesen, gleich was die Welt trägt — Stations-Kandidat nötig.
- `mensch.zeit.spanne` S2 (Zweig `punkte-maschine`, `meisterkarte-quelle/punkte/stationen/k2-mensch-zeit.js:85`) reicht dem Export nur `epoche: epocheImJahr(jahr)` — das Jahr selbst erreicht den Plan nie.

## Schnitt
- `fachwerk-core.js` TECHNIK.graph: 14 → **157 Techniken in 7 Pfaden** (bau 20 · metall 20 · energie 24 · verkehr 25 · nahrung 14 · stoff 18 · wissen 36), je Technik `jahr` (die Front) und `pfad`; Sand → Chip lückenlos (quarz → reinstsilizium → schaltkreis → mikroprozessor → smartphone).
- `technikLag` + `technikStand(samen, region, vorkommen, graph, jahr)`: je Technik ihr Jahr am Ort = Front + Übernahme lognormal (Comin & Hobijn 2008, CHAT, 166 Länder: Mittel 47 J, Streuung 39 J; je Hälfte der Varianz Pfad und Technik), nie vor Vorgänger + 1; ohne Jahr der Front ein lauter Bruch. Rückgabe `jahre`.
- DORF: jeder Bau trägt den Stand SEINES Baujahrs (`standBei`), die Epoche des Orts den Stand am Jahr des Schnitts; der Plan trägt `technik.jahr`/`.jahre`. `epocheImJahr(j, samen)` liest denselben Stand (kein zweiter Epochen-Wähler); der Akt mit Jahr (`stamm/siedlung-ort.js` `_dorfAkt`) reicht Same UND Jahr in den Plan.
- Nach Kopf 1 (1719d73b, GPU-Probe Radeon GRÜN 1 007 s): die Pfade nach den Sektoren der CHAT-Tafel (Comin & Hobijn 2009) — 7 → **11 Pfade** (nachricht 8 · elektronik 7 · medizin 6 · chemie 8 aus wissen und stoff; die neuen hinten in `PFADE`, die Übernahme der übrigen Techniken byte-gleich); Linse T7 DIE KETTEN.
- Linse gate:settlement Teil T4–T6 (`technikJahrGang`, `--nur-t`) mit zwei Mutanten in derselben Familie.

## Gemessen
- 60 Halte Same 7 → **3 → 15 Orte** (Same 11: 14, Same 42: 13); Stand am Ort 43 Techniken (1200) → 72 (1950). Teil T GRÜN in 22,4 s: T4 157/7/0 Brüche · T5 Verzögerung Mittel 50,8 J (Band 35–80), 50 Pfadfolgen, Streuung 0,69 · T6 15 Orte, 0 Bauten vor ihrer Technik.
- T7 (Kopf 2): 11 Pfade mit lückenloser Kette bis zum Gestein (Soll ≥ 10), Sand → Chip im Pfad elektronik lückenlos (smartphone ← 32 Ahnen); T5 danach 51,7 J / 50 Pfadfolgen / 0,70, T6 15 Orte.
- Selbsttest Teil T: „jede Saat lebt an der Front“ → ROT in T5 ✅ · „der Bau ohne Baujahr“ → ROT in T6 (11 Bauten vor ihrer Technik: stahlbau 3, stahlbeton 8) ✅.
- Abdruck 240 Pläne (60 Saaten × 12/60 Häuser × 2 Epochen): 20 verschieden (8,3 %, die Bauten jünger als ihre Technik am Ort), 102,8 s → 107,1 s.
- gate:settlement Teil WW (Browser, `--nur-ww`, 28 s): an main c14ec95b ROT in WW1, WW2, WW3 (Wachstum 1412 → 1922, die alten Häuser 0,714, 0 neue Häuser im Ring); am Kopf ROT nur noch WW1 — WW2 GRÜN (1320 → 1396, Häuser 5 → 12, die alten 1,0), WW3 GRÜN (7 neue Häuser, Median 50,7 m vom Haus < 92,5 m vom Ort), WW4 GRÜN.

## Ehrlich offen (Grund · Messname)
- **WW1** (gate:settlement Teil WW): an main ROT (Tracht „tshirt“ am Ort von 1320, der Ort von 1935 „markt“ ohne Turm — `stamm/siedlung-bewohner.js`, das diese Bahn nur liest); am Kopf zusätzlich „weiler“ statt „dorf“ für 1320: der Ort ist am Jahr geschnitten (5 Häuser seit der Gründung), nicht mehr am Ende der Spanne (1412). Same 7 trägt keinen Kalk → in 1935 Gründerzeit, nie Moderne (`epocheImJahr(1935, 7)`).
- **mensch.zeit.spanne#2** zu 25 % (15 von 60 Halten verschieden): vor der Gründung des Orts (Chronik gr0 ≈ 1150–1400) trägt der Kern keine Vorgeschichte (Lager, Dorf ohne Metall) — Messname `spanne.S2 orte`. #3–#7: Station S3–S7 bleibt am Epochen-Auftrag (5 000 Halte ≈ 40 ms je Export über dem Deckel 60 s).
- **mensch.wirtschaft.technik#2**: Gesetz steht, Stations-Kandidat unter `cloud-post/zeit-sprung-1-station/` (Zweig `punkte-maschine`); Station nicht gefahren — Vorhersage node 157 Techniken · 7 Pfade · 50 Pfadfolgen · Streuung 0,693 → GRÜN. #3 (10³ sichtbare Dinge), #4 (Ausbreitung ↔ Handel), #5 im Kandidaten gelesen (S5: 11 Pfade · kette 11 · Sand → Chip lückenlos → Vorhersage GRÜN, Station nicht gefahren), #6, #7 offen — Messname `technik.S3…S7`.
- **mensch.zukunft.technik#1–#7**: der Graph trägt keine Technik jenseits der Gegenwart, die Stadt keine Bauart der Epoche „zukunft“ — Messname `zukunft.S1 dinge` (0).
- **leben.evolution.muster#1–#6**: kein Generations-Sprung — das Individuen-Gau rafft ≈ 25 Generationen in 24 s (≈ 1 200 s für 10³); das Gesetz gehört in leben-/tetrapoda-core, das saaten-sitzung-1 hält — Messname `muster.S1 generationen`.

## Status
ZWISCHENSTAND — kein Anspruch; keine Station am Gerät gefahren.
