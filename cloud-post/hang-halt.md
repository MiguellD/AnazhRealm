# Stand-Blatt der Bahn hang-halt (Cloud, neue Sitzung ab 29.11. 09:14) — ZWISCHENSTAND

Die frühere Sitzung endete 06:13 (Kopf 2 cd45cb87 im main). Diese Sitzung trägt die Bahn weiter; Kopf 3 entsteht auf main db711ae0.

## Aufträge (Briefkasten 08:52 · 09:14 · 09:38 · 10:16)
1. Zwei rote Glieder beim Neuladen — IN ARBEIT, Wurzeln gefunden, Schnitt im Arbeitsbaum, Abnahme läuft:
   (a) Mehrspieler-Wand (e) „boden VERSCHIEDEN“ — Wurzel `genesisPlan` (voxel-worker.js) plant den Genesis-Ort auf der Lage des
       Fadens (eigener Erdbau, Edits, Stau) statt auf der Lage der Geburt: jeder Neu-Plan zieht den Ort um (main: 4b9e99ac →
       5a4f6978 → 3a02b730, 3 von 3 Läufen der Sonde, 1 von 1 der Linse; Kopf: 4b9e99ac stabil). Das Neuladen lässt den Erdbau
       des Orts fallen und legt einen anderen — der Grund unter einer Rutschung im Kreis ändert sich (B bis 2,93 m tiefer).
       Linse: gate:ankunft L0 „der Ort der Geburt“ (Selbsttest 5 Brüche ✅; am main ROT).
   (b) Fall-Wächter „(B2 Brücke Ego) RELOAD: 20 Edits“ — KEINE Reload-Wurzel: der CI-Befund (Job 141271839059) zeigt die Krone
       vor wie nach dem Akt bei 160,34 m (sonst +3,5 m) — die Probe las `voxelEdits.at(-1)` (den jüngsten Edit der WELT) als Kopf
       ihres Turms; ein Hang (`_hangRutscht`) im Warten auf den Fern-Ring stellte seinen Edit davor, die Krone fiel auf die Rutschung.
       Klasse 2 Stellen (Krone, BLIND je Klick) → `kopfAm(x, z)`, der Hang schreibt in jedem Lauf mit (gepflanzter Edit).
   Grok Z2 (Vorfeuchte): Mitte ↔ Ort bei ±2 km ΔFS ≤ 0,012 (Schwelle 0,05), „fest“ kippt nicht (FS ≥ 1,15) — kein Schnitt;
   der Pfad am Ort kostet 4,1 ms je neuer Zelle. Grok 1 (Akt „hang“ einseitig, (f) leben) — nicht geprüft, nicht dieses Glied.
2. OOM an karte2.leben.kopplung.leben-formt-planet#2 — offen
3. karte2.planet.geologie.platten#1 — offen, nach 1

Karte 2 gebucht 167 von 1 718 · Status ZWISCHENSTAND.
