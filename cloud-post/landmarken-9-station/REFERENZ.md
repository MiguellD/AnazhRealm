# landmarken-9 — die Referenz der Post 1.12. 13:03 gegen das Spiel (ZWISCHENSTAND)

Gemessen am Rezept (phyto-core `artAusSaat`, foundry-core) und am Nahbild der Werkstatt-Bühne (Kopf 16, `nah16/`, `nah16b/`).

| Referenz | Was das Foto/die Quelle trägt | Was das Spiel trägt (Zahl) | Urteil |
|---|---|---|---|
| pflanzen-baeume #7 Zypresse | Farjon 2005 'Stricta': 20–30 m, Krone 1–3 m breit vom Grund | `zypresse` hoeheM 22, `saeule` 0,055 → Krone 2,4 m ÷ 22 m = 0,11; Kronen-Fuß f0 2–8 % der Höhe (0,4–1,8 m) | im Band. Das Foto (Samaria) zeigt die WILDE Form (var. horizontalis, Krone ÷ Höhe ≈ 0,5), nicht die Säule: als Bild-Richter der Säule taugt es nicht |
| pflanzen-baeume #18 Agave americana | Rosette 20–30 (12–40) Blätter, Blatt 1–2 m × 15–25 cm (L ÷ B 6–10), blau-graugrün bereift | Rosetten-Gesetz `emitSukkulente`: 14–42 Blätter, L ÷ B 3–8 (`breite` 0,12–0,32); saat:8 Farbe 0x566A73 = (86, 106, 115) | Form im Band; die FARBE fehlt: dunkles Stahlblau statt bereiftem Graugrün (≈ 125, 150, 140) |
| pflanzen-baeume #8 Efeu | gelappt, ledrig, dunkel; Blatt 4–10 cm; geschlossene Decke auf der Stütze | `emitKletterer` saat:11 (lappen 0,72): 2–4 Triebe als Strang um die Stütze bis `reich` 0,60 der Höhe; Blatt-Länge = (1,2…3,2) × Trieblänge ÷ Blattzahl | die DECKE fehlt: ein Strang, keine Laub-Fläche |
| lebenslauf.2 #5 Rotbuche | Kuppel-Krone, glatte silbergraue Borke | (die Buche trägt der Tafel-Typ; arten#3 zieht sie nicht neu) | nicht in dieser Sprosse gemessen |
| dichte.1 #1 Sababurg Altbestand | grau-glatte Starkstämme, offener Boden mit Laubstreu, Lücken im Dach | Wald-Ort −520,4/−1065,6: vorher 5 Arten (tanne · eiche · birke · kiefer · totholz) je 25 m Umkreis, nachher 14 | der Dreier liegt bei Kopf 17 (`dreier-wald.png`) |

## Das nächste Teilsystem, beim Namen
- **Die Laub-Decke des Kletterers** (`emitKletterer`): das Blatt-Feld deckt die Stütze flächig (Efeu: Deckung der Stütze, Blatt 4–10 cm),
  statt 2–4 Triebe als Strang zu ziehen. Messname: Deckung der Stütze im Nahbild (Anteil Laub-Pixel über der Stützen-Silhouette).
- **Die Bereifung der Sukkulente** (die Wachsschicht der Agave, glauk): die Farbe des Blatts aus dem Merkmalsraum trägt das Wachs-Weiß
  (Albedo ↑, Sättigung ↓). Messname: Blatt-Farbe Y/Sättigung gegen das Band der bereiften Arten.
- Palme, Moos: keine Referenz in der Post (offen beim Koordinator).
