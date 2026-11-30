# landmarken-9 — gate:kampf-gefuehl Posten (a2) „luv-witterung" (30.11., Auftrag 09:09)

## (1) Gelesen am main 639c9ddc

- Lokal 8 Läufe: 1 rot (Wind 1,16 m/s gegen σ 0,54), 7 grün (Wind 1,09–1,16 m/s). CI: Job 141652065383 (Wind 1,06 / σ 0,53, hetzen 340).

## (2) Der EINE Leser der Witterung

- koerper-seele `_scentAt`: Wind am Ort der Quelle `_rauchWindAt(src.x, src.z, simZeit, SCENT.hoeheM)`, σ = √(σ0² + (i·u)²), Luv = 0 bei u > σ.
- Die Probe (`JAEGER_WINDAB`) liest dieselbe Quelle. KEIN Zwilling der Wind-Quelle.
- Die Wurzel ist die Lage des Wolfs: die Probe setzt ihn im Luv dem Spieler zugewandt, dann wandert er frei. Instrumentiert (Takt 221):
  Grund „witterung 0,575 ≥ 0,535", Wolf (−1,12; −9,08), sein Posten (−3,81; −17,17), Spieler (−1,4; −11,67), Wind (0,46; 0,89) mit 1,16 m/s.
  Er ging 8,6 m am Spieler vorbei in die Fahne windab und fand ihn dort, wie das Gesetz es will.

## (3) Der Schnitt (scripts/lib/kampf-proben.cjs + scripts/diag-kampf-gefuehl.cjs)

- Die Probe hält den Wolf je Takt auf seinem Posten (wie `halte` den Spieler). `drift` = seine weiteste Lage vom Posten nach einem Takt.
- Die Wand: `drift > 0,5 m` ist ROT „luv-lage" beim Namen. Selbsttest: der Gang vom 30.11. (drift 8,6 m) fällt.
- Mutante (Schnitt ohne das Halten): ROT luv-lage, drift 25,56 m.
- Nachher 12 Läufe: (a2) 12 von 12 grün, drift 0,04 m, 600 von 600 Takten „–", 0 Ansprünge.

## Zweites Rot an einer ANDEREN Zeile (wörtlich)

Nachher-Lauf 2 von 12: „LF Posten 5 (Nachbesserung 2 — biss-reh: 4 Bisse aus 6 Ansprüngen auf ein stehendes Reh (Soll ≥ 5 von 6) —
{"1.6":{"anspruenge":3,"bisse":1},"1.3":{"anspruenge":3,"bisse":3}}". In 23 anderen Logs immer 3/3 + 3/3. T24 Reh ist ein eigener Teil
(eigener Wolf, eigenes Reh, Rücksetzen je Versuch). In Messung: 8 Läufe am main ↔ 8 mit dem Schnitt, die Rate von „1.6".
