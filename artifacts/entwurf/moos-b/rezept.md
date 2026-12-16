# Moos — Rezept für den, der es in die Welt trägt

## 1. Was macht Moos zu Moos?
Ein wechselfeuchter Rasen aus Millionen einschichtiger Blättchen in 3/8-Spirale, der sein Wasser AUSSEN trägt: nass öffnet er sich und leuchtet im Gegenlicht, trocken schließt er sich, und über Jahre und Jahrtausende wächst er als Front normal zu seiner eigenen Oberfläche zu Polster, Rasen, Decke, Bult oder Bank.

## 2. Die Gesetze, nach Anteil am Bild
| # | was es tut | Funktion · Formel | Quelle | ART | THEMA | Kosten |
|---|---|---|---|---|---|---|
| 1 | Blatt in 3/8-Spirale, Winkel θ aus Nässe, Internodien gestreckt unter dem Scheitel | `build` · φ_j = j·3/8·2π, θ = θ_D + (θ_W−θ_D)·O, Δ = 0,22 l (1+1,2(1−f_L)) | Crandall-Stotler 1980; Glime Kap. 2 | Körper | Pflanze | 26 Dr./Blatt nah, ≤ 2,4 M Dr. |
| 2 | Durchscheinen der einschichtigen Blätter (Gegenlicht) | `zeichne` · MeshSSS, Dicke ∝ e^(−k·LAI(z)) | Barré-Brisebois 2011; Glime Kap. 9 | Stoff und Licht | Licht | ≈ 4–8 ms |
| 3 | Alter längs des Sprosses: Spitze hell → oliv → braun | `zeichne` · Farbe(alterJ / lebJahre), lebJahre = 1 + 0,35·l_mm | Glime Kap. 5 | Stoff und Licht | Pflanze | 0 |
| 4 | Großform: Kolonie aus 26 Gründern, Front v_Seite, Höhe aus Clymo-Torf, Superellipse | `zustandGruender`, `hoeheAus`, `profil` · R = R_cap(1−e^(−v a/R_cap)), h = (Σ hᵢ⁸)^(1/8) | Clymo 1984 *Phil Trans B* 303 | Feld des Bodens | Pflanze/Gelände | 96 800 Dr. (Körper) |
| 5 | Wasser: Regen (Poisson aus Saat), Tau, Trocknung τ, Öffnung in ~15 s | `wetter` · τ = 6 (w/8)(0,2456/VPD)(P/101,3)√(2,3/(u+0,3)) h, VPD aus Tetens | Tetens 1930; Li et al. 2024 (2–20 s) | Bewegung über t | Wetter und Luft | 0 (Uniform) |
| 6 | Sporophyt: Seta, Kapsel, Reife, Deckel je Jahrgang | `sporophyt` · glatt(0,06;0,5;c) … | Smith 2004 | Körper + Bewegung | Pflanze | 40–400 k Dr. |
| 7 | Seta im Wind: Kragträger f₁ und Nachgiebigkeit | `derive` · f₁ = (1/2π)√(3EI/((0,24μL+M)L³)) | Euler–Bernoulli | Bewegung über t | Wetter und Luft | 0 |
| 8 | Lichtschwund in der Tiefe des Rasens | `zeichne` · I = I₀ e^(−k LAI(z)), zSicht = 4/LAI-Dichte | Glime Kap. 9 | Stoff und Licht | Licht | 0 |
| 9 | Tropfen an Blattspitzen, Größe aus Kapillarlänge | `build` · l_c = √(γ/ρg) (2,7 mm Erde, 4,4 mm Mars) | Young–Laplace | Körper | Wasser | 6 000 × 80 Dr. |
| 10 | Glashaare (weißer Reif), Nebelfang | `build`/`zeichne` · Haarlänge × Licht | Pan et al. 2016 *Nat. Plants* 2:16076 | Körper | Pflanze | in Blatt |
| 11 | Knickhöhe freier Sprosse, max. lebende Säule | `derive` · H_c = 1,26 (E r²/(ρg))^(1/3) | Greenhill 1881 | Körper | Pflanze | 0 |
| 12 | Torf/Bank: zweischichtig, Setzung, Böschung | `torfHoehe` · H = v_k∫e^(−α_k a)(0,3+0,7e^(−a/300))da | Clymo 1984; Fenton 1980 (1,5–3,4 m / 5 350 a) | Feld des Bodens | Gelände (neu: lebendes Gelände) | 0 |
| 13 | Rote Pigmente in Sonne und Kälte | `derive` · pigment = f(Licht, T) | Bubier 1997 | Stoff und Licht | Pflanze | 0 |
| 14 | Spiralwuchs bei schwacher Schwere | `derive` · helix = 0,9(1−g/9,81) | Kern et al. 2005 *Planta* 221 | Körper | Pflanze (Himmelskörper) | 0 |
| 15 | Protonema der ersten Wochen | `build` · 0,6 mm/d · Knospen nach 25 d | Cove & Knight 1993 | Körper | Pflanze | ≤ 50 k Dr. |
| 16 | Etagen (sympodial, eine je Jahr), Sphagnum-Köpfchen und Faszikel | `build` · sym = glatt(42°,72°,Wuchswinkel), astAbst = 1/Verzweigung | Tamm 1953 | Körper | Pflanze | in Blatt/Hülle |

## 3. Ursachen und Typen
Ursachen (Bereich · Quelle · Bild · hängt an): `niederschlag` 30–4 000 mm/a (Mojave … Hoh) → Nässe, Zuwachs, Öffnung · Klima; `temperatur` −20…28 °C (Signy … Tropen) → Zuwachs, Zerfall, Pigment · Klima; `luftfeuchte` 15–100 % → Trocknung, Tau · Wetter; `licht` 1–100 % (Ellenberg) → Dichte, Internodien, Gold/Rot · Kronendach, Hang; `wind` 0–15 m/s → Trocknung, Seta-Schwingen · Wetter; `schwere` 1,62–9,81 m/s² → Tropfen, Knickhöhe, Spirale · Himmelskörper; `druck` 0,6–101,3 kPa → Diffusion D ∝ 1/P, Wachstum (Paul & Ferl 2006) · Himmelskörper/Höhe; Erbe (Glime, Smith 2004): `zuwachs` 0,5–60 mm/a, `aufrichtung` 0–85°, `verzweigung` 0–25/cm, `blattlaenge` 0,4–12 mm, `schlankheit` 1,5–14, `glashaar` 0–2,5 mm, `dichte` 1–150/cm², `seta` 0–80 mm, `fruchtrate` 0–0,6; dazu `t` (s seit Keimung, bis 1,6·10¹¹) und `saat`.
Typen (nur Stellungen): Hornzahnmoos (Ceratodon, Einstellung) · Kissenmoos (Grimmia, Glashaar 1,6) · Haarmützenmoos (Polytrichum, Blatt 9 mm, Seta 60) · Torfmoos (Sphagnum, Verzweigung 22, Bult 120 a) · Etagenmoos (Hylocomium, Wuchswinkel 72°) · Wüstenmoos (Syntrichia, 110 mm/a) · Moosbank (Chorisodontium, 5 350 a) · Mars-Gewächshaus (g 3,71, 25 kPa) · Mars-Oberfläche (0,6 kPa: wächst nicht — der Boden bleibt leer).
Vorkommen: auf jedem Kontinent, von 0 bis > 6 000 m, wo die Feuchte mindestens einige Stunden je Woche hält (Nässe-Anteil `nass` > ≈ 0,05); ≈ 12 700 Arten, seit ≈ 470 Ma (Goffinet & Shaw 2009). Zeit: Sekunden (Blätter öffnen 2–20 s) · Stunden (Trocknung τ) · Tage (Regen) · Jahre (Etage, Sporophyt, 1–60 mm/a) · Jahrtausende (Bank bis 3,4 m in 5 500 a).

## 4. Kosten (Radeon/Windows, Chrome-WebGPU, 1920×1080, GPU-Zeitstempel je Bild inkl. Schatten 2048² und Nachlauf; die Karte teilt sich das Studio mit einer laufenden Welt, daher Streuung ±30 %)
| Typ | Einstellung | Davor knien | Lupe | Dreiecke (inkl. Schatten) · Aufrufe |
|---|---|---|---|---|
| Hornzahnmoos | 26 ms | 12 ms | 18 ms | 3,5–5,2 M · 14 |
| Kissenmoos | 12 ms | 9 ms | 9 ms | 2,7–4,9 M · 15–24 |
| Haarmützenmoos | 18 ms | 24 ms | **46 ms** | 3,5–7,1 M · 13–22 |
| Torfmoos | 14 ms | 14 ms | 23 ms | 3,8–7,8 M · 12–20 |
| Etagenmoos | 10 ms | 9 ms | 23 ms | 3,7–6,8 M · 11–18 |
| Wüstenmoos | 14 ms | 13 ms | 12 ms | 0,4–2,0 M · 8–16 |
| Moosbank | 20 ms | 20 ms | 18 ms | 3,5–6,4 M · 8–12 |
| Mars-Gewächshaus | 6 ms | 7 ms | 10 ms | 3,2–5,9 M · 12–20 |
| Mars-Oberfläche | 29 ms | 33 ms | 29 ms | 0,2 M · 5 (Boden-Shader + Nachlauf) |
Aufnahme: 64 Teilbilder (Linse, Subpixel, Sonnenscheibe, Schatten 4096²), je Teilbild ≈ 30–60 ms GPU, nie > 0,3 s; Bau im Worker 0,1–0,6 s (Moosbank „Das Ganze“ 1,5 s in node).

## 5. Was noch nicht stimmt
- Bild: Hintergrund (Wald, Büsche) bleibt Kulisse aus Zylindern und Ballen — im Unschärfekreis glaubhaft, scharf nicht. Polsterkörper wirkt aus 0,5–1 m („Davor knien“, Etagen, Torf) als glatte Fläche: zwischen Hülle und Körper fehlt eine Zwischenstufe (Körper ohne Spross-Relief).
- Torfmoos: Köpfchen nah als vierkantige Hüllen, sobald das Blattbudget (2,4 M Dr.) von den vielen Astblättern verbraucht ist (Verzweigung > ≈ 15/cm).
- Etagenmoos: die Einstellung sieht in die Bögen hinein statt über sie; Moosbank: Torfwand dunkel, Oberfläche rotbraun ohne Glanz.
- Bewegung: Seta-Schwingung quasistatisch + Uniform-Schwingung, keine Kopplung Spross–Spross; Tropfen fallen nie.
- Studio: Wandzeit im verborgenen Fenster des Desktop-Browsers ≈ 0,5–0,8 s je Bild (Takt der Anwendung, nicht der Karte); die Zahl im HUD ist die GPU-Zeit. Haarmützen-Lupe 46 ms (< 30 B/s), Mars-Oberfläche ≈ 30 ms.
- Gesetz: `nass` ist ein Jahresmittel; Mars-Oberfläche (0,6 kPa) ergibt Φ = 0 (ehrlich: kein Wuchs); Peristom fehlt; Zellnetz nur im Stoff.

## 6. Der Kern in einer Zeile
`node -e "const h=require('fs').readFileSync('index.html','utf8');const K=new Function(h.slice(h.indexOf('// KERN-ANFANG'),h.indexOf('// KERN-ENDE'))+';return{PARAMETER,TYPEN,derive,feld,build,lehren}')();console.log(K.lehren(K.TYPEN.Hornzahnmoos).filter(l=>l.wahr).length)"` → `lehren(p)` meldet **23 von 23 wahr** (Werkzeug: `_werkzeug/kern-probe.cjs lehren`).

## 7. Übergabe
1. Die Welt ruft `feld(p,x,z)` → {hoehe, bewuchs, nass, torf, alter, protonema} in m; `build(p, naehe, true, auge?)` → {schichten[name, stoff, position/index oder vorlage+instanzMatrix, attrA/B], dreiecke, L}; `zeichne(bau, T, vorher?)` → THREE.Group (userData.werk, userData.U-Uniforms); `bewege(gruppe, p)` → {W, O, regen} und stellt die Uniforms auf `p.t`.
2. Nur Kulisse: Himmel, Sonne (`stelleLicht`, `sonnenstand`), ORT-Kulissen (Wald, Wüste, Mars, Antarktis), Boden-Shader, Nachlauf (DOF, Lichtbahnen, AgX), `einstellung` als Kamera-Rat.
3. Wo es von selbst steht: wo der Boden Halt gibt (Fels, Rohboden, Torf, Rinde) UND `nass` > 0,05 (Niederschlag > ≈ 100 mm/a oder Luftfeuchte > 60 %) UND T_Jahr > −15 °C UND Druck > 3 kPa UND Lichtgenuss 1–100 %; Torfmoos bei Niederschlag > 700 mm und RF > 90 %, Bank bei T < 0 °C über Jahrtausende. Ursachen aus der Welt: Klima → niederschlag/temperatur/luftfeuchte, Wetter → wind, Kronendach/Hang → licht, Himmelskörper → schwere/druck, Saat des Orts → saat, Welt-Uhr seit Besiedlung → t, Art der Kolonie → die Erbe-Ursachen.
4. Bruchstelle: `build` erwartet `auge` (Position, Richtung, fov, px, budget) für die Kosten am Schirm — ohne Auge baut es die ganze Kolonie bis zum Budget; die Welt muss ihr Auge je Ort übergeben, sonst kippt die Dreieckszahl (bis 7 M) oder die Nähe stimmt nicht.
5. Zweite Bruchstelle: Moosbank/Bult verändern das Gelände um bis zu 3,4 m — die Welt muss `feld().hoehe` als Gelände übernehmen, nicht als Gegenstand darauf stellen.
