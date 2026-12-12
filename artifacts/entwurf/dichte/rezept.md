# Dichte — Buchen-Altbestand mit Hutewald-Erbe (Motiv: Urwald Sababurg, Oktober)

1. **Was Dichte zu Dichte macht:** Ein Bestand ist so dicht, wie der Raum für Kronen und Licht es zulässt. Je dicker die Bäume, desto weniger passen auf den Hektar (Reineke N ∝ D^−b). Das Laub, das sich dabei schließt, legt fest, wie viel Licht unten ankommt, wie weit man sieht und was am Boden noch wächst.

2. **Gesetze, gereiht nach Anteil am Bild** (Dreiecke und ms für die Szene, 1280×960, 2× überabgetastet)
- **Stammzahl und Stärke** · `derive` + `bestand`: SDI = Σ n_i (D_i/25)^1,789, n_i = n0·q^−i, dazu 11 Hute-Altbäume/ha. Quelle: Reineke 1933, Pretzsch & Biber 2005 (b = 1,789), de Liocourt 1898 (q 1,2–1,5). Ergebnis 608 Bäume/ha, G 41 m²/ha, Dq 29 cm. Kostet nichts, ist aber die Quelle jedes Stamms im Bild.
- **Röhrenmodell / da Vinci** · `baum` → `achse`: r_Kind = r0·√(W·f), r_nach = r0·√(W·(1−f)), also Σr² bleibt erhalten. Quelle: Shinozaki 1964, Eloy 2011. In der Szene 112 452 Gabeln, Fehler 7e−16. Holz insgesamt 2,02 M Dreiecke.
- **Höhe und Krone** · `naeslundHoehe`: h = 1,3 + (D/(1,2+0,285·D))³ (Näslund 1936; h100 = 34,6 m, Schober-Ertragstafel I.–II. Bonität). `kronenRadius`: r_k = 0,30·D^0,72 (Pretzsch 2014). Kronenlänge im Unterstand: kr = 0,52 + 0,3·Beschattung (Pretzsch 2009).
- **Laub / Blattfläche** · `bestandesLai`: LAI = 7·(1−e^(−3·SDIrel)) = 6,2 (Bréda 2003: Buche 6–8). Die Blattfläche eines Baums ist ∝ r_k². Ein Trieb wächst mit der Entfernung (s = d/11, höchstens 4), die Fläche bleibt dabei gleich (gebaut/Soll = 0,977). 315 k Triebe × 14 Dreiecke ≈ 4,4 M.
- **Licht unter dem Dach** · `lichtUnterDach` (TSL): I/I0 = e^(−k·LAI·Anteil über y), k = 0,45. Quelle: Monsi & Saeki 1953. Am Boden bleiben 6,2 % (Ellenberg nennt für Buchen-Hallenwald 2–5 %). Kostet einen exp je Pixel.
- **Luftlicht im Bestand** · `dunst` + Nebelfarbe: Anteil = 1 − e^(−β·r) mit β = 3,912/V und V = 0,55 km (Koschmieder 1924). Gestreut wird nur grün gefiltertes Dachlicht: mix(Dachlicht, Himmel, T(y)), nach Gates 1965.
- **Seneszenz** · `verfaerbung` + `laubFarbe`: f = 1/(1+e^(−(Tag−290)/7)). Jeder Baum hat seinen eigenen Termin (±6 Tage), Sonnenblätter verfärben 6 Tage früher. Verlauf: Chlorophyll baut ab, gelb bleibt, dann Braun durch Gerbstoffe. Quelle: Vitasse 2011. Am Tag 287 ist der Anteil 0,39.
- **Durchlicht der Blätter** · `emissiveNode` des Laubs: Farbe·(1,6; 1,9; 0,9)·Gegenlicht·T(y). Blätter transmittieren 10–20 % im Grün-Gelb (Gates 1965).
- **Rinde** · `rindeFarbe`, `relief`: Grünalgen auf der Wetterseite (n·W), Algen-Streifen in den Rinnen des Stammabflusses (bei Buche 10–20 % des Niederschlags, Levia & Frost 2003) und Moos am Stammfuß. Das Korn unter einem Pixel kommt als Oberflächengradient dazu (Mikkelsen 2010).
- **Hutewald-Zwiesel** · `baum` (offen): Gabel in 2,2–4,8 m Höhe mit 3–5 Stämmlingen, 17–34° geneigt, wenig Tropismus. Das ist Weide-Geschichte: Sababurg wurde bis in die 1860er beweidet.
- **Standraum** · `bestand.passt`: Mindestabstand 0,55·(r_k,i + r_k,j); unter fremder Krone gilt nur der Stammabstand. Clark-Evans R = 1,44 (Clark & Evans 1954).
- **Totholz** · `bestand`: ein Drittel steht, zwei Drittel liegen; 121 m³/ha (Christensen 2005: Mittel 130). Dazu Reisig mit 0,5 Stück/m², liegende Stämme dunkel und vermodert, Moos auf der Oberseite.
- **Sonnenflecken** · `sonnenFleck`: Anteil P = e^(−0,5·Ω·L/sin β) = 2,7 % mit Ω = 0,6 (Nilson 1971). Die Lücken liegen entlang des Sonnenstrahls projiziert.
- **Streu und Gelände** · `streuGeometrie`, `gelaende`: 1,3 Blattlagen Deckung bis 16 m (120 k Blätter × 16 Dreiecke), die Ränder eingerollt. Dazu Wurzel- und Streuhügel um dicke Stämme. Der Boden ist ein Polar-Gitter mit Ringabstand ∝ Entfernung (167 k Dreiecke).

3. **Formen** (eine andere Form ist ein anderer Wert in `PARAMETER` bzw. `ARTEN`)
- Arten auf der Erde: Buche, Eiche, Fichte und Kiefer stehen in der Tafel (Reineke-Steigung 1,59–1,79, LAI 3–9, Kegel- oder Kuppelhülle). Weitere Typen: Plenterwald (q 1,3), schlagweiser Altersklassenwald (enge Glocke statt de Liocourt, `qFaktor` → 1), Hutewald (`huteBaeume` 10–30), Urwald-Zerfallsphase (`totholz` bis 550, `sdiRel` 0,3).
- Andere Planeten: Die Kette trägt jede Lichtsammler-Konkurrenz. Für eine schwache, rote Sonne steigen k und LAImax (dunkle, breite Blätter); bei hoher Schwerkraft fallen `nasB`/hMax (Höhe ∝ g^−1/3 nach McMahon 1973). Die Selbstdurchforstung bleibt gleich (Yoda −3/2).
- `sdiRel` 0,1–1 (Long 1985): von Einzelbäumen bis zur Hallendichte. LAI, Lichtanteil und Sichtweite folgen. Szene: 0,72.
- `qFaktor` 1,2–1,8 (Meyer 1952): Anteil von Stangen zu Starkholz. Szene: 1,30.
- `huteBaeume` 0–40/ha mit `dHute` 50–150 cm: Zahl und Stärke der Zwiesel-Riesen. Szene: 11/ha ab 82 cm.
- `doy` 1–365 (Vitasse 2011): Laubaustrieb, Verfärbung, Laubfall. Szene: Tag 287, 39 % verfärbt.
- `totholz` 5–550 m³/ha (Christensen 2005). Szene: 120.
- `sichtweite` 0,1–50 km (Koschmieder 1924): Dunst. Szene: 0,55 km.
- `sonnenHoehe`/`sonnenAzimut` und `bewoelkung` (Spitters 1986): Sonnenflecken, Gegenlicht und der diffuse Anteil. Szene: 31°/196°, 0,72 diffus.

4. **Kosten:** 8,64 M Dreiecke und 14 Zeichen-Aufrufe (Holz 1 · Boden 1 · Laub 2 · Streu 1 · Hintergrund und Nachbearbeitung). Ein Bild dauert 9,3 ms bei 1280×960 und 16,7 ms bei 2560×1920 mit 4×MSAA (Median aus 8). Gerät: AMD RDNA 3 (Radeon), WebGPU, die Welt läuft daneben. Der Bau im Browser dauert 3,1 s.

5. **Was noch nicht stimmt:**
- Die Zwiesel-Stämmlinge laufen glatt und wurstförmig. Es fehlen Wülste an der Gabel, Druckzwiesel, Astnarben (Chinesenbärte) und Spannrückigkeit nach oben.
- Die Kronen der Hutebuche sind im Bild kaum zu lesen.
- Laub in der Ferne wirkt noch fiederartig: ein flacher Trieb mit 7 Blättern liest sich in 10–20 m wie ein Eschenblatt.
- Es gibt keinen Schatten von Stamm zu Stamm und kein Schattenbild der Krone. Licht kommt nur aus Beer-Lambert und dem Lückenmuster.
- Die Rinde liegt unter dem Foto: Moosfahnen und Flechten fehlen, und der Stammfuß hat keine echten Wurzelausläufer über der Streu.
- Am Boden fehlen grüne Verjüngungsinseln, Bucheckern-Hüllen und Pilze. Die Streu jenseits von 16 m ist nur noch Fläche im Shader.

6. **Kern in node:** `node -e "const s=require('fs').readFileSync('artifacts/entwurf/dichte/index.html','utf8');const K=new Function(s.split('// KERN-ANFANG')[1].split('// KERN-ENDE')[0]+';return{standard,lehren}')();console.log(K.lehren(K.standard()))"`. Für die Szene meldet `lehren(p)` 12 von 12 wahr.
