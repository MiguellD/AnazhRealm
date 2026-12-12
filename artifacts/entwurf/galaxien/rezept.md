# Galaxien — Rezept

1. Eine Galaxie ist ein durch Gravitation gebundenes, rotierendes System aus Sternen, Gas und Staub. Ihr Licht ist Sternlicht nach Planck. Ihre Gestalt setzen Drehimpuls (Scheibe), Dichtewellen (Arme) und Staub, der das Licht rötet und schluckt.

## 2. Gesetze, nach Anteil am Bild
| # | Was es tut | Funktion · Formel | Quelle | Kosten |
|---|---|---|---|---|
| 1 | Licht und Staub entlang jedes Strahls | `march`: L += T·ε·(1−e^(−σΔs))/σ, T ·= e^(−σ_λΔs), 120/64/64 Schritte | Strahlungstransport, Emission + Absorption | Großteil der 92 ms/Sample |
| 2 | Scheibe: dünn, exponentiell, mit Rand | `MAP_FS` + `sech2`: ρ = e^(−R/Rd)·sech²(z/z0), Abbruch bei 3,7 Rd | Freeman 1970 (Rd 3–4 kpc) · van der Kruit & Searle 1981 · Pohlen & Trujillo 2006 | Karte 2048² einmal, 1 Abruf/Schritt |
| 3 | Arme als logarithmische Spirale (Dichtewelle) | `MAP_FS` psi: ψ = m·(φ − ln(R/R0)/tan i); Staub bei ψ+0,70, junge Sterne bei ψ−0,38 | Lin & Shu 1964 · Roberts 1969 (Staub-Stoß stromauf) · Kennicutt 1981 (i = 5–30° je Typ) | in der Karte |
| 4 | Staubrötung je Filter | `ccm`: A_λ/A_V = a(x)+b(x)/R_V, R_V = 3,1 → I 0,58 · V 0,99 · B 1,34 | Cardelli, Clayton & Mathis 1989 | 0 (CPU, einmal) |
| 5 | Klumpiges ISM in 3D | `noise3` + `march`: ρ_d ·= exp(σ g − σ²/2), σ = 0,85–1,27 | Padoan+ 1997, Federrath+ 2008: σ² = ln(1+b²M²), b = 0,4, M ≈ 5 | 1 Textur 64³, 2 Abrufe/Schritt |
| 6 | Kamera: Farbe aus Planck durch Filter, G2V = weiß | `camRaw`/`bbRGB`: c_k = ∫B_λ(T)·F_k(λ)dλ, F = I814·V555·B435 + Hα658 | Planck · HST/ACS-Filter (Sirianni+ 2005) | 0 (LUT 256) |
| 7 | Farbe der Sternpopulation | `bvT`: T = 4600·(1/(0,92(B−V)+1,7) + 1/(0,92(B−V)+0,62)) | Ballesteros 2012 · B−V je Typ: Roberts & Haynes 1994 | 0 |
| 8 | Bulge und Elliptische | `march` bul, `elliptical`: ρ ∝ x^(−p)·e^(−b_n x^(1/n)), I ∝ e^(−b_n((R/Re)^(1/n)−1)) | Sérsic 1963 · Prugniel & Simien 1997 · Ciotti & Bertin 1999 (b_n) | im Strahl / analytisch |
| 9 | Sternbildung: HII-Knoten, Haufen | `blobs`: L = 0,02/(1−0,98u) ⇒ dN/dL ∝ L^−2; `hiiRGB`: Case B, Hα/Hβ = 2,86 | Kennicutt, Edgar & Hodge 1989 · Osterbrock & Ferland 2006 | in der Karte |
| 10 | Balken mit Staubspuren | `MAP_FS` bar: ρ = (1−m²)², Spuren zur führenden Kante versetzt | Ferrers 1877 · Athanassoula 1992 | in der Karte |
| 11 | Streulicht am Staub | `march` J: ε_s = ω·σ_λ·J, ω = 0,6 | Draine 2003 (Albedo V) | im Strahl |
| 12 | Ferne Galaxien | `field`: SB ∝ (1+z)^−4, z aus Winkelgröße, gleiche Spiral-Phase | Tolman 1930 · Hubble-Deep-Field-Anblick | 18 Zellen/Pixel |
| 13 | Kugelsternhaufen um die Elliptische | `globulars`: Σ ∝ (1+(r/rc)²)^−1,25, log-normale LF σ = 1,3 mag, bimodale Farbe | Harris 1991 · Gebhardt & Kissler-Patig 1999 | 9 Zellen/Pixel |
| 14 | Sterne, PSF, Beugungsspikes | `stars`, `moffat`: I ∝ (1+(r/α)²)^−3; Spike ∝ 1/a², Breite ∝ λ | Moffat 1969 · Fraunhofer an der Spinne | 9 Zellen + 13 helle Sterne |
| 15 | Galaktischer Zirrus im Vordergrund | `cirrus`: schwache Reflexionsnebel, ridged fbm | Sandage 1976 | 11 Oktaven/Pixel |
| 16 | Entwickeln | FINAL_FS: f(I) = asinh(Q·I)/Q, Q = 5, Filmschulter, Bloom aus Mips | Lupton+ 2004 | < 2 ms |

## 3. Die Formen
Erde/Milchstraße und alle Welten sehen dieselben Gesetze; ein anderer Planet ändert nur Kamera (Filter, Atmosphäre, Spiegel-Spinne) und Vordergrund (Zirrus, Sternfeld). Typen nach Hubble/de Vaucouleurs: E0–E7 · S0 · Sa/Sb/Sc/Sd · SBa–SBd · Irr, dazu Kante-on, flockig, wechselwirkend. Jede Form ist ein Wert in `TYPES` (Taste 1–7: Sa Sb Sc SBb Sd S0 E), kein neuer Bau.

| Parameter | Bereich · Quelle | ändert im Bild | Szene (Hauptgalaxie Sb) |
|---|---|---|---|
| Pitch i | 5° (Sa) – 30° (Sd), Kennicutt 1981 | Wicklung der Arme | 19° |
| Armzahl m | 1–4, Grand Design 2 (Elmegreen 1987) | Symmetrie | 2 |
| Armkontrast / Flockigkeit | 0–1 / 0–1 (Elmegreen 1987, Klassen 1–12) | Grand Design ↔ flockig | 0,85 / 0,42 |
| B/T | 0,02 (Sd) – 0,5 (S0) – 1 (E), Simien & de Vaucouleurs 1986 | Größe des gelben Kerns | 0,20 |
| Sérsic n, Re | n 1–4 (Pseudo- vs. klassischer Bulge), Re 0,4–4 kpc | Kernschärfe | 2,4 · 1,05 kpc |
| Rd, z0, zDust | 1–6 kpc; z0 0,3–0,5; zDust ≈ 0,1 kpc (Xilouris+ 1999) | Größe, Dicke, Staubband | 3,4 · 0,40 · 0,07 |
| τV,0 face-on | 0,5–2 zentral (Xilouris+ 1999, Holwerda+ 2005) | Dunkelheit der Bahnen | 1,6 |
| Gas/SFR | 0 (E) – 1,3 (Sd) | blaue Arme, rosa HII | 0,75 |
| B−V alt/jung/Bulge | 0,5–0,95 / −0,2–0,3 | Farbe | 0,72 / −0,08 / 0,90 |
| Balken barL | 0 – 0,5 R25, Ferrers | Balken, gerade Staubspuren | 0 (SBb-Nachbar: 1,7 kpc) |
| Neigung | 0–90° (Taste ←/→) | face-on ↔ Kante | 61° (Nachbarn 38°, 87,6°) |
| Alter/Zeit | Musterdrehung Ωp (Leertaste) | Lage der Arme | ruhend |

## 4. Kosten
Ein Vollbild-Dreieck je Pass: 2 Zeichen-Aufrufe je Sample (Szene + Entwickeln) + Mip-Kette; einmalig 12 Aufrufe für drei Karten (2048², 512², 512²). Gemessen 92 ms je Sample bei 1920×1080 auf AMD Radeon 890M (iGPU, ANGLE/D3D11, Gerät geteilt mit einer laufenden Welt), 160 Samples ≈ 15 s bis zum fertigen Bild; danach rechnet die Seite nichts mehr (0 ms), bis sich Typ, Neigung oder Größe ändert. Einzelne Gesetze sind nicht getrennt gemessen.

## 5. Was im Bild noch nicht stimmt
- Staub: kleine Wolken lesen sich als Krümel; die langen, scharfkantigen Filamente und Federn echter Hubble-Bilder (M81, NGC 4414) fehlen. Grund: 2D-Karte × 1D-Höhe; echte 3D-Filamente kostet ein zweites Volumen.
- Arme wirken in der Sb-Form noch ringhaft und gleichmäßig; Gabelungen und Sporne fehlen.
- Keine aufgelösten Einzelsterne (Überriesen) in den Armen; die Arme sind glatt-flockig statt körnig.
- Kante-on: das Staubband glüht an den Rändern orange und blau — Streuung und Rötung sind dort zu stark für τ ≈ 4,5.
- Keine Gezeitenwechselwirkung zwischen den Gruppengalaxien (Brücken, Schweife), obwohl sie nahe stehen.
- Das Foto der Aufgabe (Belmar-Küste) lag nicht auf der Platte; verglichen wurde mit Hubble-Bildern aus dem Gedächtnis.
