# Sprache — Rezept

**1. Was macht Sprache zu Sprache?** Ein Luftstrom wird an der Glottis von selbst schwingenden Stimmlippen zerhackt oder an einer Enge turbulent, und ein beweglicher Schlauch filtert diese Quelle Laut für Laut zu Formanten um; die Szene zeigt den Kehlkopf, der „Sprache“ [ˈʃpʁaːxə] sagt, und der Lautsprecher spielt genau diese Zahlen ab.

**2. Gesetze, geordnet nach ihrem Anteil am Bild** (EINE Quelle: `synth()` rechnet Ton und Bewegung, der Shader liest dieselben Arrays)
1. **Selbstschwingung der Stimmlippen** — Zwei-Massen-Modell: m₁ẍ₁ = l·d₁·P₁ − r₁ẋ₁ − k₁x₁ − k_c(x₁−x₂) (+ Stoßfeder 3k bei a<0); in `synth`. Quelle: Ishizaka & Flanagan 1972, Steinecke & Herzel 1995 (m₁ 0,125 g, k₁ 80 kdyn/cm, d₁ 0,25 cm). Mann: F0 122 Hz im aː, Frau 260 Hz, Kind 306 Hz. Kosten: 1,15 s Ton in ≈ 0,4 s JS beim Laden, 0 Dreiecke.
2. **Bernoulli an zwei Engen in Reihe** — U = √(2P_s/ρ) / √(1/a_g² + 1/a_c²), P₁ = P_c + (P_s−P_c)(1−(a_min/a₁)²); in `synth`. Quelle: Stevens 1998 „Acoustic Phonetics“ Kap. 2. Folge im Bild: beim p-Verschluss staut der Mundraumdruck, die Glottis verstummt von selbst. Fluss im aː 0–655 cm³/s.
3. **Glottis-Geometrie aus den Massen** — Randkante e(s) = x₀(s) + x₂·(π/2)sin(πs), V-förmige Abduktion x₀ = 2·a_b/(2l)·s, untere Lippe aus x₁ (Schleimhautwelle als Konvergenz/Divergenz); `halfGap`, `H`. Quelle: HSV-Aufnahmen, Glottisflächen-Kurve (GAW) nach Deliyski 2008. Kosten: 1 Vollbild-Dreieck, Höhenfeld-Strahlengang ≤ 260 Schritte.
4. **Gesten** — jeder Artikulator ist eine kritisch gedämpfte Feder zum Lautziel: v̈ = ω²(z−v) − 2ωv̇, ω Kehlkopf 2π·5,5, Zunge 2π·9, Lippen 2π·13, mit Vorgriff 8–60 ms (Koartikulation); in `synth`. Quelle: Saltzman & Munhall 1989 (Task Dynamics). Im Bild: die Glottis öffnet sich für ʃ p x auf 0,47 cm² und schließt sich für ʁ aː ə.
5. **Ansatzrohr** — Kelly-Lochbaum-Röhre, Streuung k = (A_i−A_{i+1})/(A_i+A_{i+1}), je Abtastwert ein Segment (N = L·88 kHz/c); `rohr` + `synth`. Quelle: Kelly & Lochbaum 1962, Flächen nach Story 1996/Fant 1960. Gemessen (Impulsantwort): ə 550/1640/2620 Hz (Soll 500/1500/2500 für 17,5 cm), aː 830/1370 Hz (deutsches aː ♂ ≈ 750/1300). Kosten ≈ 44 Segmente × 100 k Schritte.
6. **Turbulenz** — Quelle nur wo Re = 2U/(ν√(πA)) > Re_c = 1800 (Flanagan 1972), Stärke ∝ U³/A^2,5 (Stevens 1971), Spektrum fällt über 2 kHz; in `synth`. Pegel gemessen: ʃ −6 dB unter aː, Rauschabstand im aː 24 dB.
7. **Abstrahlung** — Schalldruck ∝ dU_Lippe/dt; in `synth`. Lippen zu → kein Schall.
8. **Licht des Endoskops** — zwei Lichtleiter neben der Optik (zwei Glanzpunkte), Abstandsgesetz E = I·cos⁴θ/r², GGX-Glanz eines Wasserfilms (F₀ 0,022, n 1,34), rot weiter tragende Unterhautstreuung (Wrap 0,6/0,24/0,14), Höhenfeld-Verdeckung; `brdf`, `main`. Kosten: 18 Höhenfeld-Proben je Pixel für AO + Krümmung.
9. **Schleimfaden** — Volumen bleibt: r = r₀√(L₀/L), reißt bei r < 0,03 mm (Plateau-Rayleigh), bildet sich bei Kontakt neu; Vorberechnung in `synth`, Bild `sdStrand`. Im aː hält er (er dünnt im Takt), im ʃ reißt er und die Tropfen ziehen sich zurück.
10. **Sensor und Optik** — Schrotrauschen ∝ √Signal, Tonnenverzeichnung −0,11 r², Farbquerfehler, Bloom aus Mip-Stufen, ACES; `fsPost`.
11. **Gefäße** — Höhenlinien eines verwirbelten Rauschfelds, auf der Stimmlippe längs gestreckt; `vessel`. Kein Gesetz, eine Näherung.

**3. Die Formen und ihre Parameter** (jede Form ist ein Wert in `SPRECHER`/`GASE`/`LAUT`, kein neuer Bau; Tasten 1 2 3, G)
- **Arten**: menschlicher Kehlkopf (Quelle an der Glottis); Vögel: Syrinx mit zwei unabhängigen Quellen an der Bronchengabel (Suthers 1990) — dasselbe Gesetz zweimal; Zahnwale: phonische Lippen in der Nase, Bartenwale: Kehlkopf-Kissen (Elemans 2024); Grillen/Fische: Stridulation statt Strömung. Auf anderen Planeten zählen Gas, Dichte und Schallgeschwindigkeit: im Mars-Gas (6 hPa) wäre der Lungendruck von 8 cmH₂O größer als der Umgebungsdruck, eine Stimme nach diesem Gesetz unmöglich; auf Titan (N₂, 1,5 bar) klänge sie fast wie auf der Erde.
- **Stimmlippenlänge l** 0,65 (Kind) – 1,0 (Frau) – 1,4 cm (Mann) (Titze 1994) → Größe der Glottis, Tonhöhe. Szene: 1,4.
- **Spannung Q** 0,76–2,0 (m/Q^1,5, k·Q^0,5) → F0 122 / 260 / 306 Hz. Szene: Mann, 118–135 Hz mit Betonungsgipfel im aː.
- **Lungendruck P_s** 3–20 cmH₂O, Sprechen 5–10 (Titze) → Lautstärke, Amplitude der Randkante. Szene: 8,4.
- **Rohrlänge L** 11,5–17,5 cm (Fitch & Giedd 1999) → alle Formanten ∝ c/L. Szene: 17,5.
- **Gas**: Luft c 353 m/s ρ 1,14 kg/m³; Heliox 80/20 c 653 m/s ρ 0,38 (Formanten ×1,85: ə 1020/3040 Hz gemessen, F0 bleibt); SF₆ c 139 m/s ρ 5,74 (Formanten ×0,39); Titan-N₂ c 359 m/s ρ 1,63 — jeweils auf 37 °C im Körper. Szene: Luft.
- **Laut** (Abduktion a_b 0,035–0,9 cm², Enge Ort/Fläche, Lippen) → was die Glottis tut und welcher Klang entsteht. Szene: aː bei 437,5 ms, Glottis in der Öffnungsphase, Schleimfaden gespannt.
- **Zeit**: Alter senkt die Spannung (Presbyphonie, F0 ♂ steigt, ♀ sinkt, Lin 2001), Tageszeit/Hydratation ändert die Schleimviskosität (hier r_min, r₀). Szene: jung, gut befeuchtet.
- **Gleich bleibt** in jeder Form: Quelle × Filter × Abstrahlung, Selbstschwingung durch Bernoulli + Trägheit, Turbulenz erst über Re_c.

**4. Kosten der Szene** — 2 Dreiecke (2 Vollbild-Dreiecke, Szene + Nachbearbeitung), 2 Zeichen-Aufrufe + 1 Mipmap-Erzeugung je Bild. AMD Radeon 890M (integriert, Gerät geteilt mit einer laufenden Welt), 1920×1080: 39 ms bei voller Auflösung, 20 ms bei Szenen-Maßstab 0,8 (Vorgabe, passt sich an). Ton: 1,15 s in ≈ 0,4 s JS beim Laden (Mann/Luft), dann frei.

**5. Was im Bild noch nicht stimmt**
- Die Anatomie ist zu glatt: kein Epithel-Mikrorelief im Maßstab 0,1 mm, die Formen wirken wie feuchter Ton statt Schleimhaut; die Recessus piriformes sind zu hell und zu wenig tief.
- Die Stimmlippe trägt ein zu regelmäßiges Streifenmuster; die Schleimhautwelle läuft nur als Höhenbeule, nicht als wandernde Glanzlinie über die Oberfläche.
- Die Schleimbläschen lesen sich als Punkte, nicht als klare Tropfen mit Brechung; der Faden ist zu dünn, um im Standbild aufzufallen.
- Höhenfeld: keine Überhänge (Taschenfalte über dem Ventrikel, untere Lippe bei Divergenz), keine echten Schatten, keine Zwischenreflexion zwischen roten Wänden.
- Ton: das ʁ ist mit −15 dB zu leise, das x mit 0 dB zu laut; beim Kind verstummt das ə vor dem Ende (Schwellendruck); kein Lippen-Burst als Druckentladung (quasistatisch).
- Die Gefäße sind Rauschen, kein Wachstumsgesetz.
