# Stand-Blatt der Bahn hang-halt (Cloud, neue Sitzung ab 29.11. 09:14) — ZWISCHENSTAND

Die frühere Sitzung endete 06:13 (Kopf 2 cd45cb87 im main). Diese Sitzung trägt die Bahn weiter; Kopf 3 entsteht auf main db711ae0.

## Aufträge (Briefkasten 08:52 · 09:14 · 09:38 · 10:16)
1. Zwei rote Glieder beim Neuladen — ZWEI Wurzeln, zwei Köpfe (Post 08:52), beide auf main 0cff336f:
   Kopf 4 `hang-halt-kopf4` 22658aa9 GESCHOBEN (Genesis-Plan, voxel-worker.js + gate:ankunft L0; statik GRÜN 604 s,
   gate:mp-sync GRÜN 284 s mit (e) „boden gleich“, L0 GRÜN; L2a Kamm-Krone ROT auch am main db711ae0 — fremd).
   Kopf 3 `hang-halt-kopf3` 223f0d96 GESCHOBEN (Fall-Wächter-Leser `kopfAm`, nur scripts/diag-fall-waechter.cjs; mit
   gepflanztem Hang-Edit am main ROT 5 von 6 Türmen, am Kopf GRÜN 6 von 6, 355 s; statik GRÜN 595 s).
   `zug.sh probe-tag` nicht lesbar in dieser Sitzung (artifacts/profiband/werkzeug fehlt, roh 404) — offen beim Namen.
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
2. OOM an karte2.leben.kopplung.leben-formt-planet#2 — **Kopf 5 geschoben: `hang-halt-kopf5` d9f51c91 (auf main 0cff336f)**, Stations-Diff `cloud-post/hang-halt-station/k2-zusammenspiel.diff` gegen pm c9c4fbd0 (`git apply -p1` byte-gleich). Pose: `M.amGrund` + Blick-Wahl 42 (vorher feste Pose mit `wahl` 0). Halter am main: Null 61,5 → 90,3 MB (1,47 ×), WebGL 109,5 → 127,4 MB (1,16 ×), WebGPU 132,6 → 128,7 MB; drei Läufe in derselben Welt ohne Anhäufung (119 → 137 → 111 → 157 MB, Edits 228 = 228). Zeit-Täter WebGL: 391 von 572 s `_ensureSkyEnvironment` → PMREM. OFFEN: der OOM der GTX 1060 ist hier nicht nachstellbar — der neue Zeuge `zeuge.speicher` nennt ihn am Gerät. statik EXIT 0 · format · lint 0 Fehler.
3. karte2.planet.geologie.platten#1 — offen, nach 1

Karte 2 gebucht 167 von 1 718 · Status ZWISCHENSTAND.

## Antwort an den Koordinator 12:20 — gate:mp-sync (f) „pegel VERSCHIEDEN“ (landmarken-9-5, 24 von 738 Zahlen, Abstand 0,00023, Sekunde A = B)

- **Nicht die Klasse von Kopf 4.** Die Lage-Parameter (`landWaterLevelAt`, `hydrosphereCarveAt/LakeAt`, `terrainDensityAtCol` in voxel-worker.js) tragen nur den Faden-Plan `genesisPlan`; die Pegel-Tafel rechnet das MAIN (stamm/wasser-hydro.js:93 `_pegelTafel` → :107 `K.pegelLauf(L, S, t, normS, mittel, Z)`, :128 `K.pegelTafel`), kein Faden liest sie neu.
- **Gemessen, die Reise des Pegels ist bit-gleich:** Sonde am main 0cff336f (Null-Renderer) — Welt A nach 20 min Regen · 40 min Sturm · 30 min klar (7–9 Stempel), daneben B wie das Laden: `pegelZustand` aus `_pegelZustand()` (speicher-welten.js:1375), `regenStempel` leer, neu ab Zustand (speicher-laden.js:359–385) → Tafel A ↔ B **0 von 738 Zahlen verschieden** in allen drei Lagen. Die Faltung über den reisenden Zustand ist also nicht der Täter.
- **Offen, mit Grund:** der Abstand 2,3e-4 an derselben Sekunde muss aus einer EINGABE kommen, die nur eine Seite anders hält — Kandidaten in `_pegelTafel` (wasser-hydro.js:96–126): `seasonPhase`-Tag (:98), `_regenMittel()` (:101), `_temperaturFeld` der Schmelze (:109–112), die Brand-Taten `_tatIndex().brand` mit `_sukzession(a).asche` (:113–119). Der nächste Messschritt ist ein Abdruck dieser vier Eingaben je Seite im `befund` von diag-mp-sync.cjs:215 (neben `pegelSek`) — kein Kopf vor der Landung des Bündels, wie bestellt.

## Auftrag 3 — planet.geologie.platten#1: ZWISCHENSTAND (12:10 UTC), die Wurzel gelesen, noch kein Kopf

- **Wo die Planet-Höhe verloren geht (gelesen, am main 0cff336f, Zahl unter node aus dem Kern):** (1) die STAUCHUNG der Welt
  `sv = 0,0065 / kuehlungKJeM` (planet-core.js:3115) mit `kuehlungKJeM = TEMPERATUR.sommer / ((SCHNEE.start + SCHNEE.voll) / 2)` =
  18 / 162,5 = 0,1108 K/m (gelaende-core.js:7595) → **sv = 0,0587** (die Welt ist vertikal 17 × gestaucht); `planetGrossFeld`
  (planet-core.js:3208–3220) multipliziert jede Planet-Höhe mit sv: 6 311 m → 370 m Spiel; das reale Relief-Median 1 104 m → 65 m.
  (2) der Deckel `h > 255 → 255 + 12·tanh` (gelaende-core.js:2853) unter der Voxel-Decke 282,6 m. (3) die Heimat trägt das
  Groß-Feld nicht (gelaende-core.js:368–369 „Die Heimat trägt das Feld heute nicht“), und am Ort wächst es erst über die Rampe 20 km
  (`GROSS_FENSTER`, :374) — die Messorte bis 10,8 km tragen höchstens die Hälfte.
- **Was daraus folgt (Zahl):** das Spiel-Relief 139 m (Median) liegt schon ÜBER dem gestauchten realen 65 m. Der Vor-Richter „Relief
  P95−P5 ≥ 600 m in Kollisions-Lagen“ verlangt in Spiel-Metern sv ≥ ≈ 0,54 — das ist das Stauch-Gesetz der ganzen Welt (Schneegrenze
  140–185 m, Klima je Meter, Voxel-Decke 282,6 m, Deckel 255 m), kein Term der Höhe. β (0,19 ↔ 1,93), Kohärenz (0,28 ↔ 0,55) und
  die Rinnen (0 von 44) sind dagegen maßstabsfrei und am EINEN Leser schneidbar (Großform `grossform`, gelaende-core.js:640 ff.; das
  Netz der Ebene 2 trägt `rinnen` 1 — die Linse sah keine bei 339 m: eine Ebene von 100 m liegt unter der Masche).
- **Entscheid, den ich treffe (Gebot 8):** ich schneide NICHT das Stauch-Gesetz still um (es trägt Klima, Schnee, Wasser und die
  Voxel-Decke jeder Welt — ein Kopf, der sv hebt, verschiebt jede Golden-Zahl). Der nächste Schritt dieser Bahn ist der Vor-Richter
  im Kern unter node (360 × 240 zu 339 m an ≥ 12 Land-Orten, `hoehe` der Lage aus `ortErbgut`): vorher-Zahlen für Relief, β,
  Kohärenz, D8-Rinnen; dann der Schnitt an β/Kohärenz/Rinnen in `grossform`. Das Relief-Soll in Spiel-Metern steht mit dieser Zahl
  OFFEN, bis das Stauch-Gesetz eine Leiter der Karte ist.
