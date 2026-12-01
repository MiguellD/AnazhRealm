# Das Wald-Bild des Dreiers in dieser Wolke (ZWISCHENSTAND 1.12. 14:11)

- WebGPU (diag-blick --blick wald, LINSE_GPU=software): der GPU-Prozess stürzt (Device lost, „Instance dropped in popErrorScope“)
  — am nackten Kopf 16 d3944884 genauso (geerbt, nicht arten#3).
- WebGL2 (`waldbild.cjs`, __anazhForceWebGL, swiftshader): die Welt bootet in 70 s; am Wald-Ort −520,4/−1065,6 (Gesetz: 109 Darts
  binnen 25 m, Alter > 0 alle, Dichte-Kappe fd 1, kein Pflanz-Warten) steht nach 1 987 s (Kopf 16) bzw. 1 456 s (arten#3) kein Baum
  im 40-m-Umkreis: die Pflanz-Schlange wächst (Kopf 16: 2 341 Würfe, arten#3: 1 904) — `_pflanzGang` gibt ≤ 4 Würfe je Bild ab, das
  Bild kostet unter swiftshader Sekunden. Die Welt steht in 40 min nicht (`_weltSteht` false).
- Kosten-Spur: die Karten-Schlange trägt je Art dieselbe Karte mehrfach, auch gebacken (`g`) — Kopf 16 je 2×, arten#3 bis 6× je Saat-Art.
- Das Bild braucht die Karte (der Hardware-Adapter); hier offen beim Namen.
