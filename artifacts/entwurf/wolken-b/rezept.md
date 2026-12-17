# Rezept — Wolken (wolken-b)

## 1. Was macht eine Wolke zur Wolke?
Feuchte Luft, die über ihr Hebungskondensationsniveau gehoben wird, kondensiert dort auf einer Fläche zu Tröpfchen (σ ≈ 0,1 1/m), und dieses Medium streut das Sonnenlicht stark nach vorn: flache Basis, quellende, hell beschienene Kuppe, dunkler Bauch.

## 2. Die Gesetze (nach Anteil am Bild)
1. **Licht im Medium:** Einfachstreuung + Mehrfachstreuung als Oktaven + Zwei-Strom-Diffusion · `wk_wolke`: `S = E·max(Σₖ aᵏ·e^(−bᵏτ)·HG(μ,cᵏg), phMS/(1+0,1125τ))`, a=0,5 b=0,4 c=0,5 · Wrenninge et al. 2013; Bohren & Clothiaux 2006 (1−g=0,15) · Stoff und Licht · Licht · ~70 % der Werk-ms.
2. **Basis am LCL:** `derive` → `LCL = 125 m/K · (T0 − Td)` mit Magnus-Taupunkt `taupunkt` · Espy/Lawrence 2005 (122–125 m/K) · Medium · Wetter und Luft · 0 ms (Uniform).
3. **Zellen der Thermik:** `zelle(p,d,i,j,t)` → Mitte, Basis, Top, r, Regen, Alter; Abstand `λ = 1,8·zi`, Leben 10–40 min, Tiefe `D·s^0,6` (flach) bzw. `s^2` (tief) · Stull 1988; Zhao & Austin 2005; Plank 1969 · Körper + Bewegung über t · Wetter und Luft · Rasterbau 19 ms (CPU, nur bei Bau).
4. **Gewitter:** `sturm(p,d,I,J,t)` → Turm (Rt = 2200+80√CAPE m), Amboss am Dach `min(Gipfel, ztrop)`, leewärts elliptisch (Ra ≤ 20 km, 11 m/s), Überschießkuppel, Regen 6,5 m/s; Shader `wk_stuerme` · Houze 2014; Lilly 1988; Weisman & Klemp 1982 · Körper · Wetter und Luft · ~8 ms bei Sturm im Bild.
5. **Rand und Quellköpfe:** `wk_dichte`: Beulen zweier Oktaven (9 km, 1,7 km) verschieben die Hülle, Perlin-Worley 64³/32³ frisst nur den Rand an; Grenze als steile Stufe (Mischschicht 10–50 m) · Schneider/Horizon Zero Dawn 2015; Heus & Jonker 2008 · Stoff · Licht · in 1 enthalten.
6. **Extinktion aus der Mikrophysik:** `σ = 3·LWC/(2ρw r)`, r aus Twomey (N) · Twomey 1977 → 0,107 1/m bei N=350 · Medium · Wetter und Luft · 0 ms.
7. **Luftperspektive und gekrümmte Erde:** `wk_hoehe` h(t)=y0+t·dy+t²(1−dy²)/2R; Himmels-LUT 64×32 Einfachstreuung (`himmelBild`); Hülle und Marsch reichen bis √(2Rh_Auge)+√(2Rh_oben) · Bruneton 2008; Hillaire 2020 · Licht · Licht · 0,3 ms LUT bei Lichtwechsel.
8. **Eis:** Cirrus in Feldern (70 km) mit Fasern längs des Windes, Fallstreifen; Amboss σ = 3·IWC/(2ρi r) mit IWC bis 1 g/m³; 22°-Halo; Mammatus-Beutel · Heymsfield et al. 2017; Schultz et al. 2006 · Medium · Wetter und Luft · Eis ohne Lichtmarsch (τ ≤ 1).
9. **Tagesgang:** `aktiv(p,t)` Konvektion an aus Sonnenbahn (`sonnenbahn`, Breite, Jahrestag), Höhepunkt ~ 15 h · Stull 1988 Kap. 1 · Bewegung über t · Wetter und Luft · 0 ms.
10. **Schatten auf dem Boden:** `wk_schatten` aus derselben Dichte, Spalte zur Sonne · Feld des Bodens · Licht · ~1 ms.

## 3. Ursachen und Typen
| Ursache | Bereich · Quelle | ändert im Bild | hängt in der Welt an |
|---|---|---|---|
| T0, RH | −70…45 °C, 15–100 % · WMO | Basishöhe (LCL), Nebel | Klima, Stunde, Wasser/Wald |
| H | 0–500 W/m² · Stull 1988 | Thermik w*, Zellstärke | Boden-Albedo, Nässe, Tag |
| CAPE | 0–4000 J/kg · Weisman & Klemp | humilis → congestus → Cb | Wetterlage, Jahreszeit |
| zi | 0,2–17 km · Stull | Deckel, Zellabstand λ=1,8 zi | Hoch/Tief |
| ztrop | 6–18 km · Holton | Ambossdach | Breite |
| U, richtung, scherung | 0–40 m/s, 0–8 (m/s)/km | Zug, Straßen, Neigung, Amboss | Wetterlage |
| RHo | 0–100 % · Heymsfield 2017 | Cirrus-Bedeckung | Wetterlage |
| N | 30–2000 1/cm³ · Twomey | Tropfen, σ, Regen-Effizienz | Meer/Stadt/Industrie |
| staub, g, druck | AERONET; NASA | Dunst, Planet (Mars 3,71 / 6 hPa) | Himmelskörper |
| t, saat | s; ganzzahlig | Lebenslauf, Lage | Welt-Uhr, Saat |

Typen = Stellungen (TYPEN im Kern): Cumulus humilis · congestus · Cumulonimbus · Wolkenstraßen · Stratocumulus · Stratus/Hochnebel · Cirrus · Mars-Eiswolken.
Vorkommen: Cumulus über Land an ~ 40–60 % der Sommertage mittlerer Breiten, Cb-Häufigkeit am größten in den Tropen (≈ 2000 Gewitter gleichzeitig weltweit, WMO); Sc bedeckt ≈ 20 % der Ozeane (Wood 2012). Zeit: Fetzen in Sekunden, Zellen 10–60 min, Tagesgang, Jahreszeit über `jahrestag`.

## 4. Kosten (Studio, 1280×720, Wolken bei Skala 0,4 und 32 Schritten, RX-Karte geteilt mit laufender Welt)
Dreiecke des Werks: 12 (EIN Kasten) · Aufrufe gesamt 7–8 (Kulisse Gras 181 k Dreiecke).
GPU je Bild (gemessen im Reiter): Cumulus humilis 6,5 ms · Stratocumulus 27 ms · Cumulonimbus (Einstellung) 28 ms · über den Wolken 12 ms · Cirrus 14 ms · Segelflug congestus 29 ms.
Steht alles, zeichnet das Studio nach 48 Bildern Ausmittelung nichts mehr (0 ms). Aufnahme: Skala 1, 128 Schritte, über Bilder gemittelt, kein Bild > 0,3 s.

## 5. Was noch nicht stimmt
- Werk liegt mit 27–29 ms bei Cb/Sc/congestus über dem Ziel 8 ms (Lichtmarsch 5+1 Proben je Dichteprobe).
- Amboss: Oberseite zu glatt-hell und als Ellipse noch erkennbar; Sonnenuntergang färbt Ambosse kaum.
- Humilis aus der Nähe glatt, zu wenig Blumenkohl unter ~1 km Größe.
- Ansicht „In der Wolke“ steht fest im Raum, die Zellen ziehen weiter: das Auge ist meist nicht in einer Wolke.
- Mars: Himmel grau statt butterscotch (Staub-Absorption fehlt im Himmels-Gesetz), Boden grün.
- Unter Wolken auf der Ebene ein heller Spiegel-Schemen (Schattenfeld) — nicht geklärt.
- Keine Bilddateien im Ordner (siehe film/film.md).

## 6. Der Kern
`node -e "const s=require('fs').readFileSync('index.html','utf8').split('// KERN-ANFANG')[1].split('// KERN-ENDE')[0]; const K=new Function(s+';return {PARAMETER,derive,build,lehren}')(); const p={}; for(const k in K.PARAMETER)p[k]=K.PARAMETER[k].wert; console.log(K.lehren(p).filter(x=>x.wahr).length)"` → `lehren(p)` meldet 16 von 16 wahr.

## 7. Übergabe
- `feld(p,x,z)` → {hoehe, sonne, regen_mm_h, nass} am Boden; `build(p,auge)` → EIN Kasten (12 Dreiecke) + Zustand (Zellen-Raster n×n×8, ≤10 Stürme); `zeichne(bau,T)` → Gruppe mit Stoff (TSL/WGSL) und `userData.schatten(pos)`, `userData.licht(dir,E,…)`; `bewege(gruppe,p)` → neue Zellen nur bei |Δt| ≥ 0,5 s, sonst nur Wind-Uniform.
- Nur Kulisse: Gras, Feld-Voronoi des Bodens, Himmelskuppel, Sterne, Auto-Belichtung, Komposit-Pässe.
- Platz in der Welt: überall, wo T0−Td > 0 und H > 50 W/m² (Cumulus am Tag), CAPE > 1000 J/kg und zi ≥ ztrop (Gewitter), RH ≥ 97 % bei H < 30 W/m² (Nebel/Stratus), RHo > 45 % (Cirrus); Ursachen aus Klima (T0, RH), Boden-Buch (H aus Albedo/Nässe), Welt-Uhr (t), Wetterlage (CAPE, zi, Wind).
- Bruchstelle: Der Stoff rechnet die gekrümmte Höhe selbst (`wk_hoehe`) und braucht `ro` = Auge in Weltmetern; ein Welt-Ursprung, der ≠ Kern-Ursprung ist, verschiebt Zellen gegen Schatten.

## Zweite Runde (16.12., drei Ziele des Koordinators: vorher → jetzt im Bild)
- Scheiben von oben. Vorher: Türme und Amboss in waagrechten Tellern. Ursache gefunden: Der Zitter verschob nur den Startpunkt; nach dem Wachsen der Schritte (×6) lagen die Proben auf Kugelschalen um das Auge, und die Schalen schnitten jeden Turm in Scheiben. Mit q=128 verschwanden sie. Jetzt: Zitter je Schritt (Goldener-Schnitt-Folge), beim ersten Treffer nach Leere zurück und fein nachtasten, im Medium höchstens τ 1,5 je Schritt. Von oben stehen runde Quelltürme ohne Bänder; Turmprofil √(1−hf³) statt Zuckerhut.
- Kleine Wolken. Vorher: glatter Kiesel. Jetzt: dritte Beulen-Oktave (620 m) neben 9 km und 1,7 km, Feinrand (85 m) bis 10 km statt 6 km mit Stärke 0,34. humilis zeigt flache Basis, zwei bis drei Köpfe und einen ausgefransten Rand. Aus 3–5 km noch klein im Bild, Blumenkohl unter 100 m nicht geprüft.
- Preis. Gebaut: Sturm-Maske je Strahl (nur Stürme nahe am Grundriss des Strahls), Sprung durch leere Luft bis zur nächsten Schicht (C.z = Oberkante der Quellwolken), Budget 64 Proben im Medium (leere bis 160), kleine Beulen nicht im Lichtweg, 2 Lichtproben hinter der Vorderfläche (T < 0,25), dünner Amboss als Eis ohne Lichtmarsch. Gemessen „über den Wolken“ (Cb): Median ≈ 36 ms bei Streuung 18–46 ms (Karte geteilt mit der Welt). Ziel ≤ 12 ms NICHT erreicht. humilis 5 ms.

## Dritte Runde (16.12., Gestalt statt Ellipsen; gemessen am eigenen Bild, Lot von 12 km über einer Gruppe, Schwelle Helligkeit 180)
- Amboss. Vorher: weiße Scheibe, Rand ringsum gleich. Jetzt: Fahne, leewärts Breite ∝ √Weg, Umriss mit Lappen (Winkel-Obertöne je Sturm); Eisgehalt fällt e-fach je ⅓ Fahnenlänge (Ausfallen + Verdunsten), am Ende τ < 1, der Rand scheint durch; Fasern nur leewärts, luvwärts scharfer Rand; Oberseite mit Schwerewellen (200 m). Die Überschießkuppel hebt sich noch kaum ab (offen).
- Quellwolken. Vorher: ein Ei je Zelle, gleichmäßig gestreut. Jetzt: je Zelle 4 Blasen (ein reifer Kern, drei jüngere, Alter 0,55–0,95 der Höhe) auf EINER Basis; Blasenrand mit Obertönen k 3…33, Amplitude ∝ k^−1,15 (H = 0,65); Zellen in Gruppen mit Lücken (glattes Feld auf 4λ im Kern). Fraktale Dimension (Umfang–Fläche) D 1,26 → 1,35 (Ziel 1,35). Größen N(>A) ∝ A^−b: b 0,42 → 0,46, Ziel 0,8–1 NICHT erreicht (zu wenig kleine Wolken neben den Haufen; 26–33 Wolken im Bild, Zahl schwellenabhängig ±0,1).
- Schatten. Vorher: dunkle Ellipse mit harter Kante aus 4 Proben ohne Beulen. Jetzt: τ längs des Sonnenstrahls aus `wk_dichte` selbst (8 Proben mit Zitter), Gestalt und Durchlässigkeit der Wolke, auch Amboss und Cirrus werfen ihren dünnen Schatten.
- Preis: Cb Einstellung 20 ms, Cb über den Wolken 25,6 ms (vorher 36), humilis 9,5 ms (vorher 5). ≤ 12 ms NICHT erreicht außer humilis; die 4 Blasen kosten 16 Kreisprüfungen je Probe.
