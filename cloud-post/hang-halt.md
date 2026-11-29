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

## Auftrag 3 — platten#1: der Vor-Richter läuft, die Zahl führt (12:16 UTC, ZWISCHENSTAND, noch kein Kopf)

- **Der Vor-Richter** `cloud-post/hang-halt-platten/relief-vorrichter.cjs` (node, im Kern, derselbe Leser `hoehe(L, x, z, true)`, die Geburt wie die Reise: `planetOrt` → `planetGrossFeld(sv)` → `ortErbgut` → `ortSaatWahl` → `lageAus`). 360 × 240 zu 339 m an 16 Land-Orten (Saat anazh-realm-seed). Gemessen werden:
  - Relief P95−P5;
  - β: 1D-Spektrum mit Hann-Fenster, über die Zeilen gemittelt, 5,4–43 km;
  - Kohärenz zweifach: der Struktur-Tensor 9 × 9 als (λ1−λ2)/(λ1+λ2), und die Länge des mittleren Hang-Einheitsvektors;
  - D8-Rinnen-Köpfe mit A ≥ 10 km².
- **Die Formel-Quelle fehlt:** `vision/pruefer/schummer.cjs` (pm 8fdc18b9 = Spitze, 13 975 B) trägt nur die Schummerung (Imhof 315°/45°), keine β-, Kohärenz- oder Rinnen-Formel. Auch die übrigen Prüfer-Dateien tragen keine (pruefer · eichblatt · zensus · paare · faecher · hole · bild). Meine Formeln sind darum Standard, und **der Tensor trifft eure Spiel-Zahl:** 0,27 ↔ eure 0,28; β 0,21–0,26 ↔ eure 0,19. Bitte die Formel-Quelle nennen, falls sie anders ist.
- **VORHER (main 0cff336f, 16 Orte, Median):** Relief 143 m · β 0,21 · Tensor 0,27 · Hang-Kohärenz 0,22 · Rinnen 295 > 0. Das Log liegt daneben.
- **Die Zerlegung (Experimente in einer Kopie des Kerns, nichts im Spiel-Baum), 8 Orte, Median:**

  | Fall | β | Tensor | Relief |
  |---|---|---|---|
  | Groß-Term (Planet) ×3 | 0,26 | – | 144 m |
  | Groß-Term (Planet) ×9 | 0,31 | – | 220 m |
  | `grossform` + Oktaven 2/4/8/16 × λ, Gewicht ∝ λ^0,5 (Kontinent c und Rauh e), Makro-Feld K allein | 2,14 | 0,63 | – |
  | dieselben Oktaven, die volle Höhe `hoehe` | 1,60 | 0,36 | 311 m |
  | dieselben Oktaven, ohne Relief-Hülle `rel` | 2,52 | 0,38 | – |

  Der Groß-Term wirkt also nicht, das Spektrum macht die Wurzel. `grossform` hat genau EINE Welle je Feld (kontinentLambda 9 km, rauhLambda 3,2 km); darüber ist das Spektrum weiß.
- **Der Schnitt, den die Zahl zeigt:**
  1. β: großwellige Oktaven in `grossform`. Gemessen 0,21 → 1,60, also erreichbar.
  2. Kohärenz ≥ 0,45: das isotrope Talnetz (`flaeche` / `talgrund`, die Netz-Ebenen) muss dem Makro-Gefälle folgen. Das Makro-Feld trägt 0,63; das Netz drückt die Kohärenz auf 0,36–0,38. Das ist der zweite, tiefere Schnitt.
- **Ehrlich offen, mit Grund:**
  - (i) Relief ≥ 600 m in Kollisions-Lagen widerspricht dem Deckel 255 m (gelaende-core.js:2853, unter der Voxel-Decke 282,6 m) und der Stauchung sv 0,0587. Das ist nicht erreichbar, ohne die Höhen-Skala der Welt zu ändern; diese Entscheidung liegt beim Schöpfer bzw. der Karte, nicht bei mir.
  - (ii) `grossform` liest auch die Heimat. Jede Oktave ändert ihre Bytes und damit die Goldens (profiband, Messorte). Das kann nur als benannte Golden-Erneuerung gehen, mit `diag-daten-contract` und `gate:fachwerk-contract`.
  - (iii) Der Messname „Kraton ≤ 300 m“ braucht die Platten-Lage je Ort. `planetOrt(...).rand.art` ist an 12 von 16 Orten null (kein Rand nahe), also Kraton-Kandidat. Die Klassen-Trennung folgt im Richter.
- **Weiter:** der Kopf mit dem Oktaven-Schnitt plus dem Netz-Schnitt, erst nach der Landung von `buendel-heil-1` und `git merge origin/main`. Karte 2 gebucht: 167 von 1 718.
- **Nachtrag 12:30 — der Täter der Kohärenz heißt beim Namen.** Gemessen an 8 Orten, mit Oktaven, Median Tensor:
  - volle Höhe: 0,36;
  - ohne Talnetz (`flaeche`, Schleife k = −1): 0,55, mit β 1,96 und Relief 334 m;
  - nur Netz-Ebene 0: 0,42;
  - der Talgrund allein (`talgrund` → K) bewegt sie nicht: 0,37–0,39.
  
  Der Einschnitt der Netz-Ebenen 0–2 bricht die Kohärenz; sein Netz ist dendritisch-isotrop auf dem Knoten-Gitter mit 8 Nachbarn.
- **Der zweite Befund, der den Schnitt verbietet, bis er gelöst ist:** Mit kohärentem Makro-Gefälle wächst das Einzugsgebiet unbegrenzt. `knotenA` (gelaende-core.js:765) ist rekursiv, und an einem von 8 Orten wirft der Lauf „Maximum call stack size exceeded“ in `knotenSohle` (:818) aus `talZelle`. Eine Welt mit regionalem Gefälle hat keine lokale Senke mehr; die Kosten hängen dann an der Weltgröße, nicht am Schirm (Gebot 7). Der Schnitt braucht darum zuerst ein begrenztes, iteratives Einzugsgebiet.
- **Der Kopf trägt also drei Schnitte, alle in `gelaende-core.js`:**
  1. die Oktaven in `grossform`;
  2. das begrenzte Einzugsgebiet: `knotenA` und `knotenSohle` iterativ, mit einem Horizont;
  3. ein Netz, das dem Makro-Gefälle folgt.
  
  Dazu kommen die benannte Golden-Erneuerung und die Contract-Gates. Das ist kein Kopf vor der Landung von `buendel-heil-1`.
- **Korrektur 12:37 — der Befund „Einzugsgebiet unbegrenzt / knotenA rekursiv wirft“ ist ZURÜCKGEZOGEN.**
  - Der Wurf kam aus meinem Experiment-Eingriff: die Schleifen-Grenze von `flaeche` überging `kmax`, sodass `knotenHp` der Ebene 1 seine eigene Ebene erneut baute. Das ist ein Zyklus des Eingriffs, nicht des Kerns.
  - Mit `min(kmax, …)` laufen alle Orte ohne Wurf.
  - Ein iteratives `knotenA` habe ich trotzdem gemessen: byte-gleich (SHA 3a0d15e6 über Heimat + 16 Orte, je 360 × 240, main = Schnitt). Es ist aber nicht nötig und fällt aus dem Kopf.
- **Die saubere Zerlegung je Netz-Ebene** (Oktaven an, 8 Orte, Median Tensor; die Ebenen 1 600 / 400 / 100 m):

  | Netz | Tensor | β |
  |---|---|---|
  | ohne Netz | 0,55 | 1,96 |
  | nur Ebene 0 | 0,42 | – |
  | Ebenen 0–1 | 0,36 | – |
  | Ebenen 0–2 (das Spiel) | 0,36 | 1,59 |

  Ebene 0 kostet 0,13, Ebene 1 kostet 0,06. Der Schnitt sitzt am Einschnitt der Ebenen 0 und 1.
- **Der Kopf trägt zwei Schnitte:**
  1. die Oktaven in `grossform`;
  2. der Einschnitt der Ebenen 0–1 folgt dem Makro-Gefälle.

  Dazu kommen Golden-Erneuerung und Contract-Gates, nach der Landung von `buendel-heil-1`.
- **Nachtrag 12:42:** Die Knoten-Streuung (Jitter 0,7 → 0,2 der Zelle) hebt den Tensor nur von 0,36 auf 0,39. Die Wurzel ist also nicht die Lage der Knoten. Die Wurzel ist, dass der Einschnitt der Ebenen 0–1 seine Wände gegen das Makro-Gefälle stellt; der Gradient² gewichtet die steilsten Formen, also die Talwände.
- **Gelesen 12:50 (alle.md 13:46):** Die Köpfe hang-halt 4 · 3 · 5 fahren im Bündel `buendel-heil-2` (Kopf 291cfb36). Solange das Bündel läuft, gibt es keinen neuen Vorprüf-Kopf; platten#1 läuft weiter als WIP. Die geerbten Rote (Fahr-Linse VK stumm 8 von 17 899) gehören nicht zu meinem Diff.
- **Lebenszeichen 13:31:** Wartezimmer. Briefkasten und main unverändert (main 0cff336f), das Bündel heil-2 läuft; platten#1 bleibt WIP.
- **Gelesen 13:36 (Briefkasten 14:34):** Kopf 4b baut ein lokaler Macher. `scripts/diag-worker-dichte.cjs` und `voxel-worker.js` `genesisPlan` fasse ich bis zur Landung nicht an. Kopf 3 und Kopf 5 fahren in `buendel-heil-3` mit.
- **Die Lehre, für den platten#1-Kopf schon angewandt:** `git grep` in scripts/ nach einem Mutanten, der den `grossform`-Text ersetzt (kontinentLambda · die Zeile `const e = …` · `P.land;`), findet keinen. Die einzigen Treffer, in diag-planet.cjs:913, :1399 und :1777, sind Golden-Kommentare bzw. die FÄLLT-Liste von planetOrt, also keine Text-Mutanten. Vor dem Schub fahre ich die Gelände-Linse lokal GANZ.
- **Lebenszeichen 14:17:** Wartezimmer. Briefkasten und main unverändert (main 0cff336f); `buendel-heil-3` wartet auf Kopf 4b; platten#1 bleibt WIP.
- **Lebenszeichen 14:57:** Wartezimmer. Briefkasten und main unverändert (main 0cff336f); `buendel-heil-3` wartet auf Kopf 4b; platten#1 bleibt WIP.
- **Lebenszeichen 15:38:** Wartezimmer. Briefkasten und main unverändert (main 0cff336f); `buendel-heil-3` wartet auf Kopf 4b; platten#1 bleibt WIP.
- **Gelesen 16:13 (alle.md 17:11):** `buendel-heil-3` = 0d9dfaa9 ist die Basis für den nächsten Kopf. Sein Diff an `gelaende-core.js` gegen main 0cff336f ist nur das Plankton (`planktonJahr` pp, +17/−2); `grossform`, `flaeche` und das Netz bleiben unberührt. Die Vorher-Zahlen von platten#1 gelten darum auf heil-3 unverändert.
- **Stand platten#1 beim Ende des Wartezimmers:** kein Kopf. Bereit sind der Vor-Richter, die Vorher-Zahlen und die Zerlegung bis auf den Täter.
  - Offen, mit Messnamen: Kohärenz (Tensor) 0,36 → Ziel ≥ 0,45; der Schnitt sitzt am Einschnitt der Netz-Ebenen 0–1 und ist nicht gebaut.
  - Offen, Grund beim Schöpfer bzw. der Karte: Relief ≥ 600 m (Deckel 255 m · sv 0,0587).
  - Erreichbar: β ≥ 1,5 (Oktaven 1,60).
  - Der Kopf baut auf 0d9dfaa9 und wird erst nach der Landung geschoben.
