# Aufzug — Rezept (Studio des Schöpfers, Abschluss 27.07.2026, vom Koordinator am 12.12. in die Entwurfs-Kette gelegt)

Quelle: `index.html` in diesem Ordner (= `aufzug.html` aus `artifacts/studios-eingang/aufzug-anatomie.zip`, 1 608 Zeilen, three r128, 75 Funktionen, 16 Tabellen). Der volle Bericht liegt nebenan als `abschluss.md`, die Prüfer in `pruef/`. Dieses Blatt nennt nur, was an der Quelle gezählt ist.

1. **Ein Satz:** Ein Aufzug ist eine Kabine, die in einem Schacht aus wenigen Maßen folgt und nach einem geschlossenen Fahrplan von Ruhe zu Ruhe fährt.

2. **Die Kette (dieselbe Bauform wie Motorrad und Flugkörper):**
   - `derive()` — alle abgeleiteten Maße; dieselbe Quelle baut und prüft.
   - `evalLehren` — 22 Lehren mit Band (pass · warn · fail), darunter `sitzT` (Rückluft der Kabine ÷ 50 mm Fahrspiel, Band 1,0–20,0).
   - `planFahrt` / `planEval` — der Fahrplan: die Spitze wird auf den Weg eingepasst (Trapez, sonst Dreieck ∛(D²J/4)), 7 Segmente ± Ruck, geschlossen ausgewertet; Endzustand auf 1e-16 m. · `AmaxEN`, `folgeSchritt`.
   - `buildGrund` → `buildSchacht` → `buildLobbys` / `buildLanding` → `buildFrame` → `buildJoints` → `buildPkg` → `buildSeile` → `buildKabine` → `buildCal` (die Maß-Lehren im Bild) → `rebuild`.
   - Der Betrieb: `dispatch` · `callFloor` · `updateLift` · `updateDoorsSM` · `startFangprobe` · `updateRopes`.
   - Gestalt ist Geometrie (21 Geometrie-Bauten), kein eigener Shader.

3. **Die Formen:** Personenlift · Homelift · Autoaufzug · Panorama · Bettenlift · Express; dazu Kulturen (`applyKultur`). Eine andere Form ist ein anderer Wert, kein neuer Bau.

4. **Die Prüfung (abschluss.md):** Prüfstand 76 von 76 · Baugate 60 von 60 · Fuzz 120 Episoden 0 Verstöße bei 1 072 485 Prüfungen · Tiefensitz-Gittersuche 2 062 368 Anlagen 0 stille Brüche · Stabilitätskarte 0 von 273 Zellen im Grenzzyklus. Die Prüfer laufen in node: `pruef/pruefstand_aufzug.mjs`, `pruef/baugate_aufzug.mjs`, `pruef/fuzz_fahrt.mjs`.

5. **Was im Bild noch nicht stimmt:** Der Raster ist flach beleuchtet, ohne Schatten — gebaut für Geometrie-Beweise, nicht für Schönheit. Ein Bild der Seite liegt nicht im Archiv.
