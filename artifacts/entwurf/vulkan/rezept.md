# Vulkane — Rezept

## 1 Was einen Vulkan macht
Ein Vulkan ist der Haufen, den gefoerdertes Magma um seinen Schlot baut. Viskositaet und Gas entscheiden, ob es als Strom fliesst, als Fontaene springt oder als Saeule explodiert; die Zeit danach verkrustet, zerschneidet und begruent ihn.

## 2 Gesetze nach Bildanteil
| Rang | Gesetz | Funktion | Formel | Quelle | Kosten |
|---|---|---|---|---|---|
| 1 | Bauform | `bau`, `profil` | h = H·(1−xᵏ)^(1/k), Krater-Schnitt am Wandwinkel | Wood 1980 Hco = 0,18 Wco; Karátson 2010 | 1 Gitter, Bau ≈ 0,8 s |
| 2 | Himmel und Luft | `himmel`, `luftperspektive` | Rayleigh + Mie, 24 Stuetzstellen, Erdschatten √(2h/R), Streiflicht √(πR/2H) | Bruneton 2008; Kasten & Young 1989 | je Pixel |
| 3 | Lavastrom | `lavaZustand`, `simVor` | Bingham-Zellautomat, h_y = τ₀/(ρ g sinα), Kruste C = 0,0779 √t[h] | Miyamoto & Sasaki 1997; Hon 1994 | 0,3–6 s CPU |
| 4 | Saeule und Schirm | `augenblick` (Ballen) | H = 2·V̇^0,241 km, MTT-Schirm | Mastin 2009; Woods & Kienle 1994 | 1400–2600 Ballen |
| 5 | Glut | `planck`, `krusteT`, `kernT`, `glutQuellen` | Planck, Risse ~ e^(−C/3,5 cm) → < 0,5 % nach Stunden | Keszthelyi & Denlinger 1996 | 8 Lichter |
| 6 | Fontaene und Fetzen | `augenblick` (Fetzen) | u = √(2gH), Ort am Gang lokalisiert, N = Q·t_Flug/V_Fetzen | Wilson 1980; Wylie 1999 | 7000–9000 Instanzen |
| 7 | Alter | `bau` (Rinnen), `gelaendeStoff` | Diffusion κ ≈ 5 m²/ka, Bewuchs nach Klima | Hooper & Sheridan 1998 | 0 |
| 8 | Planeten | `derive` | H ∝ 1/g, Kraterdichte N ∝ D⁻², Fluchtgeschw. | Plescia 2004; Pike 1977 | 0 |

## 3 Formen, Parameter
Arten im SELBEN Gesetz (`ARTEN`): schild (Mauna Loa, Szenenwert), schicht (Fuji), schlacke (Paricutin), spalte (Holuhraun), caldera (Crater Lake), kissen (Tiefsee); Planeten erde · mars · io · enceladus.
Wichtigste Parameter (alle per URL): `t` −1 d…1 Ma (Welt-Uhr), `rate` 0,1–2·10⁵ m³/s (Hawaii 10²–10³, Pinatubo 10⁵), `gas` 0,1–80 % (Basalt 0,3–1, Andesit 3–6), `magma` basalt…rhyolith/schwefel/wasser, `hoehe` 5–26 000 m, `radius` 30–330 000 m, `konkav` 0,4–2,5, `krater`, `laenge` (Spalte), `meer`, `see`, `stunde`, `tagImJahr`, `wetter`, `wind`, `abstand`, `naehe`, `nurWerk`.
`haengt` je Parameter steht im Kern (`PARAMETER`); Auftreten: Schild/Spalte effusiv auf Hotspot und Rift, Schicht explosiv an Subduktion, Kissen unter > 500 m Wasser (Head & Wilson 2003).

## 4 Kosten der Szene (dieses Geraet, Browser-Pane, WebGPU, 1920 px)
| Bild | Dreiecke | Aufrufe | ms/Bild | Bau |
|---|---|---|---|---|
| schild 6 h | 4,00 Mio | 7 | 26,3 | 3,5 s |
| schicht | 6,70 Mio | 7 | 24,3 | 1,8 s |
| schlacke | 4,03 Mio | 7 | 27,3 | 3,3 s |
| caldera | 1,50 Mio | 6 | 29,8 | 7,7 s (Strom-Sim) |
| mars | 2,60 Mio | 3 | 20,6 | 4,2 s |
`nurWerk`: 3 Gitter (≤ 12), userData.werk = true; Dreiecke fallen mit der Naehe (schild 706 @ 80 px → 64 676 @ 800 px; schlacke 1162 → 119 212).

## 5 Was noch falsch ist
- Kissen (09): der Haufen liest sich als zerknitterte Flaeche, die Kissenform ist im Bild nicht erkennbar.
- Io (11): der Schirm ist ein Schwarm facettierter Teilchen statt eines Schleiers mit Ring-Ablagerung; Enceladus-Strahlen sind im Gegenlicht unsichtbar (fiel aus der Reihe).
- Spaltennaht (01, 03): die Zellen-Treppe der Speisung zeichnet noch eine feine gestrichelte Linie.
- Mars (10): Gelaende grau statt ocker; Stempel-Hang 86° wird am Steilrand gemessen; der Himmel ist aus 53 km korrekt dunkel, wirkt aber leer.
- Schild-Flanke (01–04): ohne Kegel im Bild liest sich der Schild als Hang; Glutlawine (06) hebt sich vom Boden ab.
- Caldera-Bau braucht 7,7 s (Strom-Simulation ueber 30 Tage bei 4-m-Zellen).
- Stempel: `normalWorld` lieferte im Gelaende-Shader auf dem Mars NaN; umgangen durch die Ecken-Normale × modelWorldMatrix, Ursache nicht gefunden.

## 6 Kern
`node -e` mit dem Block zwischen `// KERN-ANFANG` und `// KERN-ENDE` (module.exports: PARAMETER, derive, build, lehren, zeichne) — lehren 18 von 18.

## 7 Die Haut des Stroms
Der Kern traegt dazu die Haut-Gesetze der frueheren Pahoehoe-Seite (HAUT, werte, krusteDicke, oberflaechenTemp, glut, lobusProfil, hulmeHoehe, bruchGroesse; Hon et al. 1994 C = 0,0779 sqrt(t[h]) m). Die Welt liest sie am Lavastrom (gelaende-core lavaP, lavaPlatteM; stamm/siedlung-wege). EINE Seite: artifacts/entwurf/vulkan.
