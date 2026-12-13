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

6. **Kern in node:** `node -e "const s=require('fs').readFileSync('artifacts/entwurf/dichte/index.html','utf8');const K=new Function(s.split('// KERN-ANFANG')[1].split('// KERN-ENDE')[0]+';return{standard,lehren}')();console.log(K.lehren(K.standard()))"`. Für die Szene meldet `lehren(p)` jetzt 15 von 15 wahr. Die Kosten liefert `K.kosten(p, naehe)`: `naehe` ist `{hoch, dreh, weit, kamera}`, die Rückgabe `{holz, laub, streu, boden, gesamt, aufrufe, sigma, einheiten}`.

## 7. Dichte 2: ein Gesetzbuch für alle Arten

**Die Arten sind Werte.** `ARTEN` hält Buche, Eiche, Fichte, Kiefer und Birke als Zeilen derselben Tabelle. Neuer Bau entsteht dadurch nicht. Die Werte sind Rinde, Blattform, Element- und Zweiglänge, Nadeljahrgänge, Quirl, Knick, Astbogen, Hängen und Vorhang, Zwiesel, Kronenverhältnis, Bänder für h100, G und Licht sowie Austrieb und Laubfall. `art2` und `anteil2` mischen eine zweite Art per Hash der Baum-Saat ein, ohne die Zufallsfolge zu verschieben. Daraus ist 04-bergmischwald entstanden.

| Gesetz | Funktion | Formel | Quelle (Zahl) | Kosten |
|---|---|---|---|---|
| Gleichaltriger Bestand | `dgAusAlter(a, alter)` | Chapman-Richards Dg = Dmax·(1−e^(−k·t))^c, N aus Reineke bei sdiRel | Ertragstafel Fichte (Wiedemann 1936/42, II. Ekl.: Dg 100 J. ≈ 38 cm), Kiefer (Schwappach: 120 J. ≈ 34 cm) | 0 |
| Pipe-Modell mit stillgelegten Röhren | `achse(…, duerr)` | Ein Totast nimmt dem Stamm kein W, seine Röhren bleiben im Holz | Shinozaki et al. 1964 | Totäste ≈ 0,3 M Holz je Fichtenbestand |
| Totastzone | `baum()` | Totäste von 1,8 m bis zum Kronenansatz, ein Drittel abgebrochen (0,12–0,37 m), sonst (0,3+2,6r)·Höhenanteil | Astreinigung Fichte: Totäste bleiben 10–30 Jahre stehen (Burger 1939) | — |
| Pixel-Nähe der Belaubung | `belauben()` | s = max(1, σ/(zweigL·px/m)); nah bei Element ≥ 7,8 px; fern bei s > 2,4+1,6u, stochastisch gemischt; Anzahl ∝ 1/s², sodass die Fläche erhalten bleibt | Kronenschale nach Ross 1981 (Boden 0,3) | Laub ≤ Budget − Holz − Boden |
| Budget-Bisektion | `build()` | σ wird halbiert, bis die Vorhersage aus 15 Kronenpunkten passt; danach σ ·= √(ist/rest)·1,04, bis ≤ 9 M | — | 5–11 Aufrufe je Art |
| Jahreslauf je Blatt | `laubAnteil`, `entfaltung` | Logistische Kurve für Austrieb und Fall; jedes Blatt hat eigene Tage; der Unterstand treibt 7–10 Tage früher aus | Augspurger 2008 (Unterstand-Vorsprung 6–13 Tage) | 0 |
| Nadeljahrgänge | `nadelZweig()` | Belaubter Anteil = Jahrgänge/(Jahrgänge+1); Maitrieb hell an der Zweigspitze | Fichte 5–7, Kiefer 2–3 Jahrgänge (Reich et al. 1996) | 0 |
| PAI im Jahreslauf | `derive()` | PAI = LAI·Anteil + WAI·(1−Anteil) | WAI Buche ≈ 0,7, Fichte ≈ 1,0 (Bréda 2003) | 0 |
| Lichtfarbe unter dem Dach | `gruenLicht` | Das Grün im Unterlicht steigt mit dem PAI | Endler 1993 (forest shade, grünlich) | 0 |
| Interzeption und Baumscheiben | `boden` (`H.krone`) | Schneetiefe = Freiland·(sKrone + (1−sKrone)·Abstand); sKrone 0,15 unter Nadel, 0,8 unter kahlem Laub | Hedstrom & Pomeroy 1998: bis 60 % des Neuschnees bleiben in Fichtenkronen | 0 (eine Vertex-Spur) |
| Schnee auf Nadeln | Shader | Weiß auf jeder fast waagrechten Zweigfläche, ∝ uSchnee | wie oben | 0 |
| Belichtung des Fotografen | Modul | 3,5·clamp((T_Szene/T_Kamera)^0,8, 0,15, 1,9); das Luftlicht skaliert mit 3,5/Belichtung | Ein Fichtenforst bleibt dunkel: Transmission 2–5 % gegen Buche 10 % im Sommer | 0 |
| Streudeckung | `streuGeometrie` | Buche 1,3, Eiche 1,0, Birke 0,45 Lagen; zum Rand kleiner | Cotrufo 2000 (Zersetzung Birke ≫ Buche) | Streu ≤ 22 % des Budgets |

**Kosten je Art** (Szene mit Standardblick, Budget 9 M, alle aus `kosten()`): Buche 5,84 M (vorher 8,64 M) · Eiche 3,89 M · Fichte-Plenter 7,87 M (vorher 452 M) · Kiefer 3,37 M (vorher 202 M) · Birke 3,19 M. Am teuersten ist der Tele fov 14 mit 7,97 M. Keine Adresse der Reihe überschreitet 7,97 M.

**Was noch nicht geht (offen, beim Namen):**
- **Das Dach von oben** (03, 06, 13): Die ferne Einheit bleibt ein Zweig. Eine Fläche mit Kronenspitzen fehlt. Ab etwa 40 m Höhe liest sich der Rand als Hecke. Der Schnitt dazu wäre eine Einheit „Kronenoberfläche" für s > 8, also die ganze Krone als Hülle mit Normalenrauschen.
- Die **Kiefernkrone** liest sich laubartig. Es fehlen die Nadelpinsel an den Triebenden (eine Einheit mit 2–3 Jahrgängen als Büschel). Die Kiefernborke wirkt nah wie Maserholz.
- ~~`lehren` rot bei Kiefer G, Birke G, Eiche h100 und der Laub-Vorhersage~~ → geheilt in Dichte 3 (§8): alle fünf Arten stehen bei 15/15.
- Der Auwald fehlt, weil Weide, Erle und Esche noch keine Zeilen in `ARTEN` haben. Hochwasser-Spülsaum und Bodenfeuchte fehlen ebenfalls.
- Bildzeit bei geteilter GPU: 11–24 ms für Buche, bei Spitzen in Fichte und Birke bis 1 s (gemessen bei laufender fremder Welt, kein reiner Wert).
- Die Austriebsfarbe der Birke ist zu schwach. Ein Sonnenfleck auf dem Schnee erscheint als weißes Oval.
- **Fichte Januar gegen Buche Oktober:** 02 ist ehrlich, aber noch nicht stärker. `bild.jpg` bleibt die Buchen-Szene, neu gerechnet mit dem neuen Kern.

## 8. Dichte 3: das Kronendach als Fläche, die ein Wald ist

**Der Wald ist eine Funktion des Orts.** Außerhalb des gebauten Bestandsquadrats rechnet `waldZelle(p, d, Wf, i, j)` jeden Baum aus einer Zelle. Die Zellen sind ein gejittertes Gitter mit c = √(10⁴/N_Oberschicht), der Hash kommt aus der Saat. Gespeichert wird kein Baum. Die Kamera bestimmt, welche Zellen gerechnet werden (Frustum, Pixelgröße).

| Gesetz | Funktion | Formel | Quelle (Zahl) | Kosten |
|---|---|---|---|---|
| Landschaft | `hangRoh`, `landschaft`, `hangHoehe` (in TSL gespiegelt) | Hang: G·tanh(T·auf/G). Der Grat G schwankt mit (1 + 0,22·sin + 0,12·sin) und bildet so Kuppen und Sättel. Gegenhang: 260·tanh(0,55·T·weich(z−tal)/260). Dazu Rinnen mit 40·T | Mittelgebirgshang 15–30° | 0 |
| Waldrand | `waldRand(p,x,z)` | Abstand zum Rand = min(seitlich, max(Hang, Gegenhang), Lichtung). Die Ränder sind fbm-rau, das Talband ist Wiese | — | 0 |
| Mischung in Gruppen | `rangTafel`, `rang`, `artAn` | Ein fbm-Feld, rang-gleichverteilt: Schwelle auf dem Rang = Flächenanteil. Klumpengröße je Art: Buche 0,16, Eiche 0,26, Fichte 0,05, Kiefer 0,3, Birke 0,13 | Bergmischwald: Buche truppweise (Pretzsch 2009) | 0 |
| Lücken | `lueckenAnteil`, `lueckeRang` | Einzelbaum-Lücken 3 %, Gruppenlücken 3,5 % + 12 %·max(0, 0,7 − sdiRel) | Lückenanteil im Buchen-Urwald 5–15 % (Kenderes 2009) | 0 |
| Trauf | `waldZelle` | Randbäume innerhalb von 14 m tragen tiefe, breite Kronen | Waldrand-Aufbau | 0 |
| Kronenkörper | `koerper(a, stufe)` + Shader | Drehkörper aus kronenMitte/huelleExp/kegel. Bei der Fichte bilden Etagen r·(0,88+0,12·(1−frac)) nur die Gestalt, die Normale folgt dem glatten Profil. Farbe nach demselben Jahreslaufgesetz wie das Blatt, Selbstschatten nach Profilhöhe | — | 3 Stufen nach Pixeln: > 40, > 12, > 2 px (·fK) |
| Kein Sprung | Vertex-Shader | Zwischen 2 und 3,5 px wächst der Körper aus dem Punkt (smoothstep). Unter 2 px trägt der Boden das Dach | — | 0 |
| Dach-Karte | `dachKarte(p,d,N)` → DataTexture | R = Wald, G = Anteil art2, B = Gruppenlücke. Der Boden mischt wF = 1 − smoothstep(2; 3,5; Kronen-px) | — | 384² bzw. 768² Byte |
| Schnee auf dem Kegel | Shader | Bei Nadelbäumen trägt jede Zweig-Etage Schnee, auch an steilen Flanken (Schwelle −0,05…0,55 auf n_y + Rauschen) | Hedstrom & Pomeroy 1998 | 0 |
| Luft über dem Dach | `uOffen`, `uHimmelOffen` | Über dem Dach streut das Himmelsblau statt des grünen Unterlichts | Koschmieder 1924 | 0 |
| Kiefern-Nadelpinsel | `nadelZweig` (Kiefer) | Am Astende ein Quirl aus Endtrieb + 3 Seitentrieben, Nadeln nur im äußeren Teil (u ≥ 0,45). Mittel/fern als Kränze aus Nadelbündeln im Nadelwinkel | Kiefer: 2–3 Jahrgänge, Nadeln am Triebende (Reich 1996) | Kiefer 2,45 M (vorher 2,26 M) |
| Birkenaustrieb | Farbe | Austriebsgrün (0,46; 0,64; 0,10), das hellste Grün des Waldes | — | 0 |
| Durchmesser-Rahmen der Art | `derive`: `dGrenze` | dMaxA = min(dMax, dGrenze), dHuteA = min(dHute, ¾·dMaxA). Buche 160, Eiche 250, Fichte 150, Kiefer 90, Birke 65 cm | Stärkste Kiefern und Birken in Mitteleuropa (Wiedemann 1943, Schwappach) | 0 |
| Eiche Höhe | `ARTEN.eiche.nasA` 1,9 → 1,6 | Mit h(60 cm) ≈ 27 m trifft die Eiche die Ertragstafel | Jüttner 1955, I. Bon. | 0 |
| Laub-Vorhersage | `PROBE` | Quadratur über das Kronen-Ellipsoid: 4 Höhen × (Achse + 2 Ringe à 4) = 36 Punkte, ρ = √(1−(2f−1)²). 1/ds² ist konvex, wenige Punkte nahe der Kamera verfälschen die Summe | — | Vorhersage/Bau: Fichte 0,70 → 0,79, Eiche 0,53 → 1,13, Buche 0,98 |

**Kosten** (alle aus `kosten(p, naehe)`, `naehe = {abstand, neigung}`): Ein ganzer Hang mit Gegenhang liegt im Bild bei ≤ 1,96 M (5 km 1,72 M, 1,5 km 1,88 M, 300 m 1,65 M, Gegenhang 900 m 1,59–1,96 M je Art). Aus 40 m über dem Dach sind es 0,34–0,50 M, am Stamm 8,06 M. Damit das Körperbudget (2 M − Boden) hält, wächst fK in Schritten von 1,12, bis die Körper passen. Die Buchen-Szene bleibt bei 6,29 M und 15/15. `lehren`: Buche, Eiche, Fichte, Kiefer und Birke stehen im Standard alle bei 15/15 (vorher 14, 14, 13, 14, 15).

**Was noch nicht stimmt (offen, beim Namen):**
- **Der Sprung 40 m → Stamm:** Der volle Bestand wird von innen gebaut und von oben nach dem 1D-Profil beleuchtet, er ist dann schwarz. Die Stufe 40 m zeigt deshalb nur Körper. Fehlen: ein Übergang Körper → belaubte Krone an derselben Stelle und ein Kronenlicht nach Kronenhöhe statt nach Bestandeshöhe.
- **Hang-Schattierung:** Körper und Dach-Karte werden nicht nach Sonnenstand am Hang schattiert. Der Gegenhang ist im Licht flach, der Sonnen-Azimut ändert ihn kaum.
- **Fernkörper sind facettig** (Stufe 2 bei 100–300 m vorn). `bild.jpg` bleibt die Buche: 32-bergwald-gegenhang ist die erste echte Landschaft, schlägt sie aber noch nicht.
- Das Kartenfeld endet seitlich bei ±0,7·wald. Aus 5 km sieht man den Rand als Wiese.
- Die Birke ist von oben zu schmal und zu kegelig. Am Kiefern-Gegenhang zeigt sich ein heller Streifen zwischen Wald und Wiese.
- Eiche gleichaltrig (`alter=160`): Clark-Evans 1,62–1,65 (Band ≤ 1,6), und mit Hutebäumen h100 20,4 statt 28,5. Beides war schon vor Dichte 3 rot.
- Der Auwald wartet, wie vom Koordinator gesetzt.
