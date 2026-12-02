# reise#1 S1 am main 6fe56b14: die Lücke im Bild (OMEN, GTX 1060, 2.12. 02:08)

Die Station legt keine Bilder ab. Darum ist die Bahn S1 nachgefahren: Werkbank `umstellen --ort wiese --sicht ego`, `lauf 8 --ein 1 --wandern bahn --luecke 0.5`.
Der lokale Zeuge in lueckeRuhe hält je Paar das Gang- und das Ruhe-Bild fest (nur lokal, nicht committet; die Datei steht wieder auf HEAD).
Je Bild drei Felder: Gang | Ruhe an derselben Pose | Pixel mit Abweichung > 32 (rot), die Kachel des Maximums gelb.

- Dieser Lauf: 9 von 16 Bildern ganz. Im Stationslauf 01:36 waren es 1 von 16, Maximum 86,7 % an Kachel 7/5.
- Größte Lücke n8 (31,8 m): 16,8 % an Kachel 1/4. Aus der Mitte n9 (35,5 m): 16,3 % an Kachel 0/5.
- Je Bild Lücke % und Kachel: 1,3 6/3 · 0,2 · 5,5 1/4 · 6,4 1/4 · 0,1 · 0,4 · 0,3 · 16,8 1/4 · 16,3 0/5 · 4,2 0/4 · 0,1 · 10,8 1/4 · 0,3 · 0,4 · 0,1 · 13,3 7/5

**Urteil: KEIN echtes Loch.** Kein Himmel und keine Leere, wo Boden sein müsste. Rot sind nur Halme der Nah-Wiese im unteren Bilddrittel, die in Gang und
Ruhe anders stehen (Wind/Takt zwischen beiden Schüssen). Der Leser zählt bewegtes Gras als Lücke. Die Kacheln liegen alle im Gras am Boden (Zeile 3–5).
