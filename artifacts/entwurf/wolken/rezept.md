# Wolken — Rezept

1. **Was macht eine Wolke zur Wolke?** Gehobene Luft kühlt bis zur Sättigung ab, und ihr Wasserdampf kondensiert zu Milliarden Tröpfchen von etwa 10 µm. Sie streuen das Licht fast ohne Verlust, aber stark nach vorn, sodass die Wolke als weißer, nach innen diffuser Körper mit scharfem Rand vor dem blauen Himmel steht.

## 2. Gesetze (nach Anteil am Bild)
| Gesetz | Funktion · Formel | Quelle | Kosten |
|---|---|---|---|
| Gestalt: flache Basis im Kondensationsniveau, Kuppeln aus Auftrieb, Rand durch Einmischung | `cloud` · b = remap(PerlinWorley, 1−0.58·cov·prof(hn), 1)·Detail-Erosion; Basis = `lcl` z_b = 125 m/K·(T−T_d) | Espy-Formel; Schneider 2015 (Nubis), Tiling Perlin-Worley | 3D-Rauschen 128³+64³ einmal (≈1,0 s); 2 Fetches je Probe |
| Licht im Tröpfchennebel: Einfachstreuung + Diffusion | Schleife in `main` · S = E·[P(θ)·e^(−τ) + 0.95/π · 1/(1+¾(1−g)τ)], τ aus `lightOD` (7 Schritte, 25→1600 m) | Eddington-Zweistrom, konservativ (Bohren 1987); g = 0,878 gerechnet | ≈ 60 % der Bildzeit |
| Extinktion aus Mikrophysik | `sigmaOf`/`sigmaK` · σ = 1.5·LWC/(ρ_w·r), r = (3LWC/4πNρ_w)^⅓ ⇒ σ = K·z^⅔; LWC = f_ad·2 g m⁻³ km⁻¹·z | Twomey; adiab. LWC-Gradient ≈ 2 g m⁻³ km⁻¹ (Rogers & Yau) | 1 pow je Probe |
| Mie-Phase der Tröpfchen | `phaseMie`/`phaseParams` · (1−w)·HG(g_HG)+w·Draine(g_D,α), alle vier aus Durchmesser d (hier 18,2 µm) | Jendersie & d'Eon 2023, „An Approximate Mie Scattering Function“ | einmal je Pixel |
| Himmel: Rayleigh + Mie-Dunst + Ozon, Erdkrümmung | `FS_SKY` · L = ∫ T·(β_R e^(−h/8 km)P_R + β_M e^(−h/1,2 km)P_CS) dt; LUT 512×256 | Bruneton 2008, Hillaire 2020 (β_R = 5,8/13,6/33,1·10⁻⁶ m⁻¹) | 1 Aufruf bei Änderung |
| Luftlicht zwischen Auge und Wolke/Boden | `odAir` · L = L₀e^(−τ) + L_sky(1−e^(−τ))/(1−e^(−τ∞)) | Koschmieder; Sicht V = 3,912/β | 14+10 Schritte je Pixel |
| Himmels-/Bodenlicht in der Wolke | `ambV` = 1/(1+¾(1−g)τ_oben) · Himmelsmittel; Bodenlicht ∝ Albedo 0,10 | gleiche Eddington-Näherung | 3 billige Proben |
| Wolkenschatten am Boden | `cloudShadow` · e^(−∫σ ds) entlang der Sonne | Beer-Lambert | 7 Proben je Bodenpixel |

## 3. Formen und Parameter
Erde: Cumulus humilis · mediocris · congestus → Cumulonimbus (Eis-Amboss), Stratocumulus, Altocumulus, Altostratus, Nimbostratus, Cirrus/-stratus/-cumulus (Eis), Nebel, Lenticularis (Lee-Welle), Pyro- und Homogenitus (Kühlturm, Feuer), polare Stratosphärenwolken, leuchtende Nachtwolken (83 km). Andere Planeten: Venus — geschlossene H₂SO₄-Tröpfchendecke 48–70 km; Mars — H₂O-Eis-Cirren und CO₂-Eiswolken, Staub; Jupiter/Saturn — NH₃-Eis oben, NH₄SH, H₂O tiefer; Titan — Methan-Cumulus; Uranus/Neptun — CH₄-Eis. Gleich bleibt überall: Kondensation bei Übersättigung, Mie-Streuung an Teilchen ~ λ…100 λ, Gestalt aus Auftrieb gegen Schichtung.

| Parameter | Bereich (Quelle) | Was er im Bild ändert | Szene |
|---|---|---|---|
| T − T_d (→ Basis) | 0–25 K → 0–3 km (Espy) | Höhe der flachen Basis, Größe am Himmel | 11 K → 1 375 m |
| Mächtigkeit | 0,3 km (humilis) … 10 km (Cb) (WMO-Atlas) | Turmhöhe, Basis-Dunkelheit | 1 500 m |
| Bedeckung | 0–8 Achtel | Abstand und Zahl der Wolken | 0,52 ≈ 4/8 |
| Zellabstand | ≈ 2–3 × Grenzschichthöhe (Rayleigh-Bénard) | Rhythmus der Felder | 3,6 km |
| Tröpfchenzahl N | 50–100 cm⁻³ maritim, 200–1 000 kontinental (Twomey) | σ, Helligkeit, Phase (d) | 300 cm⁻³ |
| adiabatischer Anteil f_ad | 0,2–0,9 (Einmischung) | σ im Kern, Kontrast | 0,50 |
| Windscherung | 0–1 m Versatz je m | Neigung der Türme | 0,18 |
| Sonnenhöhe/Azimut | 0–90° | Farbe (`odJS`), Silberrand, Schatten | 21° / 56° |
| Dunst (Mie-Faktor) | 1–40 (Sicht 150 → 15 km) | Aureole, Horizont-Weiß | 8,5 → Sicht ≈ 76 km |
Andere Form = anderer Wert: Tafel `FORMS` im Kopf (humilis, mediocris, congestus, Stratocumulus, Altocumulus, maritim), Taste P.

## 4. Kosten
1 920×1 080: 2 Zeichen-Aufrufe, 2 Dreiecke je Bild (+1 Himmels-LUT bei Änderung, 193 einmal für das Rauschen); GPU 32–54 ms je Bild (Timer-Query) auf AMD Radeon 890M (D3D11/ANGLE), Gerät geteilt mit einer laufenden Welt. Das Standbild sammelt ≈ 170 gejitterte Bilder.

## 5. Was im Bild noch nicht stimmt
- Die nahe Wolke oben rechts ist von unten zu hell und zu weich; die Basis müsste dunkler grau sein, mit zerfasertem Rand.
- Die Wolken sind insgesamt eine Spur zu gleichmäßig weiß. Die Diffusion nach Eddington gilt für eine Schicht und überschätzt seitlich beleuchtete Ränder.
- Der Himmel rechnet die Mehrfachstreuung nur als Faktor 1,45, nicht als eigene LUT nach Hillaire.
- Der Boden bleibt die schwächste Fläche: die Äcker wirken zu sauber, der Waldrand ist zu dunkel und ohne einzelne Kronen; Dörfer fehlen in der Silhouette.
- Es gibt keine Lichtstrahlen (Crepuscular Rays) und keinen Schatten einer Wolke auf eine ferne Wolke.
- Die Wolken entstehen und vergehen nicht (Lebensdauer 15–30 min); sie ziehen nur mit dem Wind.
- Das FOTO (`abbruch-gundremmingen_01_t00002s.jpg`) lag nicht vor, der Ordner `bilder/` fehlt. Die Kühltürme (Hyperboloid, 160 m) stehen deshalb als Ortszitat nach Maß, nicht nach Bild, und liegen im Standbild (Blick 150°) hinter der Kamera.
