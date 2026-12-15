# archiv — Rezept

## 1 Was das Archiv zum Archiv macht
Eine Säule von Bänken, unten alt, oben jung, die ein Fluss aufschneidet, sodass jede Bank als eigene Stufe zurückweicht — die Form IST die Abfolge der Härten.

## 2 Gesetze (nach Gewicht)
1. `derive` · Superposition (Steno 1669): Bänke unten → oben nach Alter; Mesozoikum abgetragen 70 → 20 Ma (Lucchitta 1972). Kosten: 0.
2. `derive.winkel` · Klippe/Hang nach Härte h und Aridität k: θ = hum + (arid − hum)·k, arid = 17° + 68°·h^1.6, hum = 19° + 21°·h, h wirkt mit √(g/9,81) (Ahnert 1960; Schumm & Chorley 1966). Kosten: 0.
3. `derive.R/Rinv` · Rückweichen je Bank: R(ζ) = Σ dᵢ/tan θᵢ — die Säule wird eine Treppe in der Horizontalen. Kosten: 0.
4. `feld` · S(x) = minᵢ [R(ζ_bett,i) + |x − cᵢ|] (Abstandsfeld zu jedem Gerinne, Chamfer 5×5 auf 2048², E = 34 km); ζ = R⁻¹(S). Kosten ≈ 1,2 s.
5. `netz` · Mäander + Seitencanyons bis Ordnung 3, Nordseite länger durch Einfallen (Huntoon 1990), Bettprofil z0 + Δz·u^1.2. Kosten: < 10 ms.
6. `derive` Einschnitt · Tiefe = 1480 m·min(1, (5,5 − epoche)/5,5) (Karlstrom 2008: Integration 5–6 Ma). Kosten: 0.
7. `formFn.rinnen` · Hangrinnen in (quer, Fall)-Koordinaten von ∇S, V-Profil (1 − |n|)³, Amplitude ∝ (1,25 − h) (Horton 1945). Kosten: Teil von `spalte`.
8. `formFn` Bankung · Fugen alle 0,9–2,3 m springen 0,7 m·(0,3 + h) zurück. Kosten: Teil von `spalte`.
9. `derive` Lebenszonen · Merriam 1890: Grenzen 1250 / 2240 / 2550 m, +122 m je Grad Süd (Hopkins 1920); Schneegrenze aus 6,5 K/km. Kosten: 0.
10. `sonne` · Deklination 23,44°·sin(2π(284+T)/365), Höhe/Azimut aus Breite und Stunde. Kosten: 0.
11. Luft (Schirm, TSL `luftweg`) · Rayleigh β = 5,8/13,5/33,1·10⁻⁶ m⁻¹, H = 8 km; Dunst-Mie 3,2·10⁻⁵·(0,55 + 0,9·wetter + 0,5·(1 − klima)), H = 1,9 km; Mars: Rayleigh ×0,012, H = 11,1 km, Staub-Mie rot-orange. Kosten ≈ 0,5 ms.
12. Krümmung · Abfall d²/2R (31,4 m auf 20 km) in jeder Weltlage. Kosten: 0.

## 3 Formen, Typen, Parameter
- Typ 0 Colorado (15 Formationen, Beus & Morales 2003; Vishnu 1750 Ma bis Dakota 95 Ma) · Typ 1 Zyklen-Archiv (Kalk-Ton-Silt-Sand je 405 ka, Walther 1894; Laskar 2004) · Typ 2 Mount Sharp (Grotzinger 2015).
- Bänke 6–24 m je Formation, Härte ±0,2 gestreut; Supai/Murray/Sulfat im Wechsel Klippe/Hang (±0,22).
- saat 1…2³¹ · planet 0/1 · breite −70…70 · hoeheUeberMeer 300…3500 m · klima 0…1 · neigung 0…3° · typ 0…2 · epoche 0…600 Ma · tagImJahr 1…365 · stunde 0…24 · wetter 0…1 · naehe 0…1 · blick 0…360°.
- Zeitskalen: Ablagerung 10⁸ a · Einschnitt 10⁶ a (269 m/Ma) · Rückweichen der Wand 10⁵ a · Sonne/Wolken Stunden.
- Vorkommen: Colorado-Plateau, Zion/Bryce (oberer Teil der Säule), Fish River, Valles Marineris/Gale auf dem Mars.

## 4 Szene (Grundbild, 1800 × 1161)
- 14,8 M Dreiecke Gelände (Strahlen-Spalten um die Kamera, Zeilen dort, wo der Grund ≥ 2 px auf dem Schirm wandert, ≤ 5200 Zeilen je Spalte) + Bewuchs als 2 Instanz-Aufrufe.
- 15 Zeichen-Aufrufe (inkl. Schatten 8192²). Bau 5,7 s in 8 Workern.
- 300–530 ms je Bild im verdeckten Browser-Fenster dieses Rechners (WebGPU, unbekannte GPU, verdeckt gedrosselt) — die Zahl ist kein Gerätewert.

## 5 Was noch falsch ist
- Der Vordergrund-Rand ist eine glatte Kaibab-Haut ohne Blöcke, Klüfte und Wacholder des Fotos; ein Kluft-Gesetz (Narr & Suppe 1991) riss Spalten-Streifen ins Netz und fiel wieder.
- Klippen tragen senkrechte Riefen der Spalten-Vernetzung statt Blockbruch; Terrassen sind zu regelmäßig (die Bänke folgen dem Feld zu treu).
- Schatten blau-dunkel ohne Rückstrahlung roter Wände; Kumuli flach, keine Monsun-Türme wie im Foto.
- Bewuchs nah (`naehe` ≥ 0,7) zeigt Ikosaeder-Klumpen; Nordrand-Wald liest sich aus der Ferne nicht.
- Reihen-Brüche: `tagImJahr` 20 bei `stunde` 17,85 → Sonne −10°, Bild schwarz (Nacht, nicht Winter). `epoche` ≥ 6: kein Canyon, die Kamera steht im Wald auf der Ebene. `saat` 11: Rand-zu-Rand 8,9 km (< 10 km NPS). `naehe` 0: Ebene außerhalb E = 34 km endet sichtbar.

## 6 Kern
`node -e "const t=require('fs').readFileSync('index.html','utf8'),m={};new Function('module',t.slice(t.indexOf('// KERN-ANFANG'),t.indexOf('// KERN-ENDE')))(m);const L=m.exports.lehren({});console.log(L.filter(l=>l.wahr).length+' von '+L.length)"`
lehren: 12 von 12 (Grundbild) · typ 1: 8 von 8 · typ 2 + Mars: 7 von 7 · saat 11: 11 von 12.
