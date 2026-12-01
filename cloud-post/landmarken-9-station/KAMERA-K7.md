# landmarken-9 — Kamera-Laub K7 „Steig Kosten 7 m: 184 Meshes (Leib 167)" (30.11., Auftrag 09:09)

## Meshes je Stufe, 8fa22125 ↔ 639c9ddc (`--teile laub,steig`, wie die CI)

| Stufe | 2,1 m | 2000 m | 696,6 m | 69,9 m | 7 m | 2,1 m |
|---|---|---|---|---|---|---|
| 8fa22125 Meshes | 137 | 156 | 156 | 171 | 171 | 186 |
| 639c9ddc Meshes | 137 | 156 | 156 | 171 | 171 | 179 |
| davon Wolf | 23 | 43 | 43 | 58 | 58 | 67–73 |
| lebende Leiber | 3 | 6–7 | 7 | 7–9 | 9 | 11 |
| CI 639c9ddc (81 Chunks) | 149 | 159 | 169 | 169 | 184 | 167 |

Was wächst, sind die Wölfe: die Mess-Wiese gebiert während des Flugs. An der letzten Stufe faltet der Tier-Satz drei Leiber
(creature 9 → 6, tier-satz 0 → 4). Das ist Änderung der Welt, nie Höhe. bewohner-sohle 4 bewegt nichts davon: an beiden
Ständen steht dieselbe Reihe.

## Der Schnitt — Kopf 13 = landmarken-9-13 34052c68 (auf 639c9ddc)

- `werk()` trennt die Meshes unter `st.creatures` von der Welt.
- Die Welt urteilt gegen den Leib wie bisher. Die Kreaturen urteilen je lebendem Leib (Meshes und Dreiecke, Faktor 1,1).
- Selbsttest:
  - die wachsende Wiese bleibt grün;
  - „7 m: 12 Meshes je Kreatur" fällt;
  - ungezählte Leiber fallen.
- Nachher, 3 Läufe:
  - die Welt trägt 98–102 Meshes und 0,289–0,300 Mio. Dreiecke in jeder Höhe;
  - je Leib 11 → 5,3 Meshes;
  - K7 GRÜN 3 von 3.
- statik GRÜN 689 s.
- Wachstum --grund: Prüf +615 / Spiel +0 · erlaubt 24 000.
- Offen: lokal fiel K7 an keinem Stand rot (25 gegen 81 Chunks). Der Richter ist die CI.

## Kopf 12 = landmarken-9-12 5ea87a72

GPU-Probe GRÜN, Radeon 890M: gate:kampf-gefuehl 107 s · webgl-probe 58 s. Code-Check läuft.
