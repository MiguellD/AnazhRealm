# Motorrad — Rezept (Studio des Schöpfers vom 25.10.2026, vom Koordinator am 12.12. in die Entwurfs-Kette gelegt)

Quelle: `index.html` in diesem Ordner (= `motorrad_fixed.html` aus `artifacts/studios-eingang/motorrad-anatomie.zip`, 1 516 Zeilen, three r128, 56 Funktionen, 14 Tabellen). Dieses Blatt nennt nur, was an der Quelle gezählt ist; die Formeln stehen in den genannten Funktionen.

1. **Ein Satz:** Ein Motorrad ist ein Rahmen aus benannten Hardpoints, dessen Maße aus wenigen Parametern folgen und dessen Teile sich über den ganzen Federweg nie berühren.

2. **Die Kette (dieselbe Bauform wie Aufzug und Flugkörper):**
   - Tabellen: `PARAMS` · `PRESETS` (Gattungen) · `CULTURES` / `CULT` (Kulturen) · `LEHREN` · `TRAVF` · `PAINTS` · `FAHR`.
   - `deriveM(P)` — alle abgeleiteten Maße aus den Parametern · `deriveLanes` — die Bahnen quer zur Fahrt (Reifen, Kette, Arm, Topf).
   - `evalLehren(P, D)` — jede Lehre `L.fn(P, D)` gegen ihr Band `[lo, hi]`: pass · warn (bis 18 % der Bandbreite außerhalb) · fail.
   - `hardpointsM(D, P)` — A_F, A_R, SK_B, SK_T, PIVOT, HECK, SITZ, TANK_F, TANK_R, MOT.
   - `buildFrame` → `buildJoints` → `buildFront` / `buildRear` / `motoWheel` → `buildPackage` (Motor, `zylBank`) → `buildSkin` → `buildFahrer` → `buildCalipers` (die Maß-Lehren im Bild) → `rebuild`.
   - `federung` — die Federung als Kinematik · `bikePhys` / `updateVehicle` — die Testfahrt.
   - Gestalt ist Geometrie (18 Geometrie-Bauten), 1 Shader.

3. **Die Formen:** 25 Kombinationen aus Gattung × Kultur (im Bericht genannt: Supersport, Naked, Café, Adventure, Cruiser × Rosso, Eisen …); eine andere Form ist ein anderer Wert in `PRESETS` / `CULTURES`, kein neuer Bau. Gesetz aus dem Bericht: `twin = (cruiser || cafe) && !cult.einarm` (ein Einarm fährt Zentralfederbein).

4. **Die Prüfung (BENCHMARK.md, nebenan):** 18 Abstands-Regeln über 5 Posen des Federwegs, alle 25 Kombinationen 0 Schnitt / 0 Kontakt; engste Stelle 4,59 mm (Adventure × Eisen, Auspuff × Gabelrohr, Bremsnick; Gesetz 4 mm, Entwurfs-Abstand 6 mm).

5. **Was im Bild noch nicht stimmt:** `bild.jpg` ist eine Anatomie-Ansicht (Rahmen, Rad, Federbein), kein Foto-Bild — Stoff und Licht sind flach. Das Studio trägt die FORM, nicht den Stoff.

6. **An der Linie:** `vehicle-core.js` kennt kein `einspurAbleiten`; der Kern-Stand vom 16.11. liegt ungelandet im Zweig `w28-motorrad-kern` (05aae9ef12, 588 Zeilen in vehicle-core.js, Einspur-Fahrt tan φ = v²/(g r)).
